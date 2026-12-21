import * as ort from "onnxruntime-web";
import { createSession } from "../libs/onnx";
import { separate } from "../utils/separate";

export type WorkerRequest =
    | { type: 'init', modelBytes: Uint8Array<ArrayBuffer> }
    | { type: 'separate'; id: number; left: Float32Array<ArrayBuffer>; right: Float32Array<ArrayBuffer> };

export type WorkerResponse =
    | { type: 'init-done' }
    | { type: 'init-error'; message: string }
    | { type: 'progress'; id: number; value: number }
    | {
        type: 'done';
        id: number;
        vocals: [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>];
        music: [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>];
    }
    | { type: 'error'; id: number, message: string };

let session: ort.InferenceSession | null = null;

if (self.name !== 'em-pthread' && self.name !== 'ort-wasm-proxy-worker') {
    self.addEventListener('message', async (event: MessageEvent<WorkerRequest>) => {
        const msg = event.data

        if (msg.type == 'init') {
            if (!session) {
                try {
                    session = await createSession(msg.modelBytes);
                    postMessage({ type: 'init-done' });
                }
                catch (e) {
                    postMessage({
                        type: 'init-error',
                        message: e instanceof Error ? e.message : 'Unexpected errors'
                    });
                }
                return;
            }
            postMessage({
                type: 'init-error',
                message: 'session sudah diinisialisasi'
            });
            return;
        }

        if (msg.type == 'separate' && session) {
            try {
                const out = await separate(session, [msg.left, msg.right], (progress: number) => {
                    postMessage({
                        type: 'progress',
                        id: msg.id,
                        value: progress
                    })
                })

                const vL = out.vocals[0];
                const vR = out.vocals[1];
                const mL = out.music[0];
                const mR = out.music[1];

                postMessage({
                    type: 'done',
                    id: msg.id,
                    vocals: [vL, vR],
                    music: [mL, mR]
                }, {
                    transfer: [vL.buffer, vR.buffer, mL.buffer, mR.buffer]
                })
            }
            catch (e) {
                postMessage({
                    type: 'error',
                    id: msg.id,
                    message: e instanceof Error ? e.message : "Unexpected error"
                })
            }
        }
    })
}