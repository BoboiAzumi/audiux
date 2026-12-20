import FFT from "fft.js";
import { FB, HOP, NFFT, SEG, T } from "./constants";

const PAD = (HOP / 2) * 3;
const SCALE = Math.sqrt(NFFT);

const fft = new FFT(NFFT);
const hann = Float32Array.from(
    { length: NFFT },
    (_, n) => 0.5 - 0.5 * Math.cos((2 * Math.PI * n) / NFFT)
);

export function reflectPad(
    x: Float32Array<ArrayBuffer>,
    left: number,
    right: number
) {
    const n = x.length
    let out = new Float32Array(n + left + right);
    out.set(x, left);

    for (let i = 0; i < left; i++) {
        out[left - i] = x[i];
    }

    for (let i = 0; i < right; i++) {
        out[left + n - 1 + i] = x[n - 1 - i];
    }

    return out;
}

export function stftCAC(channels: Float32Array<ArrayBuffer>[]) {
    const out = new Float32Array(4 * FB * T);
    const spec = fft.createComplexArray();
    const frame = new Float32Array(NFFT);

    channels.forEach((x, ch) => {
        let p = reflectPad(x, PAD, PAD + T * HOP - x.length);
        p = reflectPad(p, NFFT / 2, NFFT / 2);

        for (let t = 0; t < T; t++) {
            const start = (t + 2) * HOP;

            for (let n = 0; n < NFFT; n++) {
                frame[n] = p[start + n] * hann[n];
            }

            fft.realTransform(spec, frame);

            for (let f = 0; f < FB; f++) {
                out[((ch * 2) * FB + f) * T + t] = spec[2 * f] / SCALE;
                out[((ch * 2 + 1) * FB + f) * T + t] = spec[2 * f + 1] / SCALE;
            }
        }
    });

    return out;
}

export function istftChannel(freq: Float32Array<ArrayBuffer>, ch: number) {
    const frames = T + 4;
    const total = (frames - 1) * HOP + NFFT;
    const signal = new Float32Array(total);
    const envelope = new Float32Array(total);
    const spec = fft.createComplexArray();
    const res = fft.createComplexArray();
    const start = NFFT / 2 + PAD;
    const out = new Float32Array(SEG);

    for (let j = 0; j < frames; j++) {
        spec.fill(0);
        const t = j - 2;
        if (t >= 0 && t < T) {
            for (let f = 0; f < FB; f++) {
                spec[2 * f] = freq[((ch * 2) * FB + f) * T + t] * SCALE;
                spec[2 * f + 1] = freq[((ch * 2 + 1) * FB + f) * T + t] * SCALE;
            }
        }
        fft.completeSpectrum(spec);
        fft.inverseTransform(res, spec);

        for (let n = 0; n < NFFT; n++) {
            signal[j * HOP + n] += res[2 * n] * hann[n];
            envelope[j * HOP + n] += hann[n] * hann[n];
        }
    }

    for (let i = 0; i < SEG; i++) {
        out[i] = signal[start + i] / Math.max(envelope[start + i], 1e-11);
    }
    return out;
}