import { makeWeight } from "./make-weight";
import { normalize } from "./normalize";
import { sumSources } from "./sum-sources";
import { istftChannel, stftCAC } from "./dsp";
import { FB, MUSIC_IDX, SEG, SPEC_SIZE, STRIDE, T, TIME_SIZE, VOCAL_IDX } from "./constants";
import * as ort from "onnxruntime-web";

export async function separate(session: ort.InferenceSession, [L, R]: [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>], onProgress: (progress: number) => void) {
    const N = L.length;
    const { mean, std } = normalize(L, R);
    const weight = makeWeight();
    const [inMix, inSpec] = session.inputNames;

    const vocals = [new Float32Array(N), new Float32Array(N)];
    const music = [new Float32Array(N), new Float32Array(N)];
    const weightSum = new Float32Array(N);

    const segL = new Float32Array(SEG);
    const segR = new Float32Array(SEG);
    const mix = new Float32Array(2 * SEG);
    const specIn = new Float32Array(4 * FB * T);
    const vFreq = new Float32Array(SPEC_SIZE);
    const mFreq = new Float32Array(SPEC_SIZE);
    const vTime = new Float32Array(TIME_SIZE);
    const mTime = new Float32Array(TIME_SIZE);
    const vOut = new Float32Array(SEG);
    const mOut = new Float32Array(SEG);
    const seg = [segL, segR];

    for (let off = 0; off < N; off += STRIDE) {
        const valid = Math.min(SEG, N - off);
        segL.fill(0); segR.fill(0);
        segL.set(L.subarray(off, off + valid));
        segR.set(R.subarray(off, off + valid));
        mix.set(segL);
        mix.set(segR, SEG);
        stftCAC(seg, specIn);

        const inMixInput = new ort.Tensor("float32", mix, [1, 2, SEG]);
        const inSpecInput = new ort.Tensor("float32", specIn, [1, 4, FB, T]);

        const result: ort.InferenceSession.ReturnType = await session.run({
            [inMix]: inMixInput,
            [inSpec]: inSpecInput,
        });

        inMixInput.dispose();
        inSpecInput.dispose();

        const outs = Object.values(result);
        const freq = (outs.find((o: any) => o.dims.length === 5) as any).data;
        const time = (outs.find((o: any) => o.dims.length === 4) as any).data;

        sumSources(freq, VOCAL_IDX, SPEC_SIZE, vFreq);
        sumSources(freq, MUSIC_IDX, SPEC_SIZE, mFreq);
        sumSources(time, VOCAL_IDX, TIME_SIZE, vTime);
        sumSources(time, MUSIC_IDX, TIME_SIZE, mTime);

        for (const out of outs) {
            out.dispose();
        }

        for (let c = 0; c < 2; c++) {
            istftChannel(vFreq, c, vOut);
            istftChannel(mFreq, c, mOut);
            for (let i = 0; i < valid; i++) {
                vocals[c][off + i] += (vOut[i] + vTime[c * SEG + i]) * weight[i];
                music[c][off + i] += (mOut[i] + mTime[c * SEG + i]) * weight[i];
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