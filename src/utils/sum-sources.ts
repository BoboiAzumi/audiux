export function sumSources(data: Float32Array, indices: number[], size: number) {
    const out = new Float32Array(size);
    for (const s of indices) {
        const base = s * size;
        for (let i = 0; i < size; i++) out[i] += data[base + i];
    }
    return out;
}