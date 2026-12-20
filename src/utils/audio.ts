import { SR } from "./constants"

export async function decodeFile(file: File) {
    const ctx = new AudioContext({ sampleRate: SR });

    try {
        const buffer = await ctx.decodeAudioData(await file.arrayBuffer());
        const left = buffer.getChannelData(0);
        const right = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : left;

        return [left, right];
    }
    finally {
        await ctx.close()
    }
}

export function downloadWav(name: string, [L, R]: [Float32Array, Float32Array]) {
    const n = L.length;
    let peak = 1;
    for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));

    const buf = new ArrayBuffer(44 + n * 4);
    const v = new DataView(buf);
    const tag = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));

    tag(0, "RIFF"); v.setUint32(4, 36 + n * 4, true);
    tag(8, "WAVE"); tag(12, "fmt ");
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 2, true);
    v.setUint32(24, SR, true);
    v.setUint32(28, SR * 4, true);
    v.setUint16(32, 4, true);
    v.setUint16(34, 16, true);
    tag(36, "data"); v.setUint32(40, n * 4, true);

    let o = 44;
    for (let i = 0; i < n; i++) {
        v.setInt16(o, Math.round((L[i] / peak) * 32767), true); o += 2;
        v.setInt16(o, Math.round((R[i] / peak) * 32767), true); o += 2;
    }

    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
}