export function normalize(
    L: Float32Array<ArrayBuffer>,
    R: Float32Array<ArrayBuffer>
) {
    const n = L.length
    let mean = 0;

    for (let i = 0; i < n; i++) {
        mean += (L[i] + R[i]) / 2;
    }

    mean = mean / n

    let sq = 0;
    for (let i = 0; i < n; i++) {
        const d = (L[i] + R[i]) / 2 - mean;
        sq += d * d;
    }

    const std = Math.sqrt(sq / (n - 1)) || 1;

    for (let i = 0; i < n; i++) {
        L[i] = (L[i] - mean) / std;
        R[i] = (R[i] - mean) / std
    }

    return { mean, std }
}