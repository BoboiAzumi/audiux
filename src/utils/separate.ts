import { makeWeight } from "./make-weight";
import { normalize } from "./normalize";
import { padded } from "./padded";
import { sumSources } from "./sum-sources";
import { istftChannel, stftCAC } from "./dsp";
import { FB, MUSIC_IDX, SEG, SPEC_SIZE, STRIDE, T, TIME_SIZE, VOCAL_IDX } from "./constants";
import * as ort from "onnxruntime-web";

export async function separate(session: ort.InferenceSession, [L, R]: [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>], onProgress: (progress: number) => {}) {
    const N = L.length;
    const { mean, std } = normalize(L, R);
    const weight = makeWeight();
    const [inMix, inSpec] = session.inputNames;

    const vocals = [new Float32Array(N), new Float32Array(N)];
    const music = [new Float32Array(N), new Float32Array(N)];
    const weightSum = new Float32Array(N);

    for (let off = 0; off < N; off += STRIDE) {
        const valid = Math.min(SEG, N - off);
        const seg = [padded(L, off, valid), padded(R, off, valid)];

        const mix = new Float32Array(2 * SEG);
        mix.set(seg[0]);
        mix.set(seg[1], SEG);

        const result = await session.run({
            [inMix]: new ort.Tensor("float32", mix, [1, 2, SEG]),
            [inSpec]: new ort.Tensor("float32", stftCAC(seg), [1, 4, FB, T]),
        });

        const outs = Object.values(result);
        const freq = (outs.find((o: any) => o.dims.length === 5) as any).data;
        const time = (outs.find((o: any) => o.dims.length === 4) as any).data;

        const vFreq = sumSources(freq, VOCAL_IDX, SPEC_SIZE);
        const mFreq = sumSources(freq, MUSIC_IDX, SPEC_SIZE);
        const vTime = sumSources(time, VOCAL_IDX, TIME_SIZE);
        const mTime = sumSources(time, MUSIC_IDX, TIME_SIZE);

        for (let c = 0; c < 2; c++) {
            const v = istftChannel(vFreq, c);
            const m = istftChannel(mFreq, c);
            for (let i = 0; i < valid; i++) {
                vocals[c][off + i] += (v[i] + vTime[c * SEG + i]) * weight[i];
                music[c][off + i] += (m[i] + mTime[c * SEG + i]) * weight[i];
            }
        }
        for (let i = 0; i < valid; i++) weightSum[off + i] += weight[i];

        onProgress(Math.min(100, Math.round(((off + valid) / N) * 100)));
        if (off + SEG >= N) break;
    }

    for (const stem of [vocals, music]) {
        for (const ch of stem) {
            for (let i = 0; i < N; i++) ch[i] = (ch[i] / weightSum[i]) * std + mean;
        }
    }
    return { vocals, music };
}