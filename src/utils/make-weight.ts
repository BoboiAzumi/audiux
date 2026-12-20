import { SEG } from "./constants";

export function makeWeight() {
    const w = new Float32Array(SEG);
    const half = SEG >> 1;
    for (let i = 0; i < half; i++) w[i] = (i + 1) / half;
    for (let i = half; i < SEG; i++) w[i] = (SEG - i) / half;
    return w;
}