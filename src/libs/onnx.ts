import * as ort from "onnxruntime-web"

export async function createSession(modelData: Uint8Array) {
    ort.env.wasm.numThreads = Math.min(4, navigator.hardwareConcurrency || 1);
    ort.env.wasm.proxy = false;

    return ort.InferenceSession.create(
        modelData,
        {
            executionProviders: ["webgpu", "webgl", "webnn", "wasm", "cpu"],
            graphOptimizationLevel: "all",
        }
    )
}
