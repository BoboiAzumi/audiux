import { SEG } from "./constants";

export function padded(src: Float32Array, off: number, valid: number) {
    const out = new Float32Array(SEG);
    out.set(src.subarray(off, off + valid));
    return out;
}