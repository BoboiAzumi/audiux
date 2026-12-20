import * as ort from "onnxruntime-web"
import { MODEL_URL } from "../utils/constants";

export async function createSession() {
    ort.env.wasm.numThreads = Math.min(4, navigator.hardwareConcurrency || 1);
    ort.env.wasm.proxy = import.meta.env.ORT_PROXY ?? true;

    return ort.InferenceSession.create(
        MODEL_URL,
        {
            executionProviders: ["wasm", "webgpu", "cpu"]
        }
    )
}