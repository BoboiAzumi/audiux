export const SR = 44100;
export const NFFT = 4096;
export const HOP = 1024;

export const FB = NFFT / 2;
export const SEG = SR * 7.8;
export const T = Math.ceil(SEG / HOP);

export const SOURCES = ["drums", "bass", "other", "vocals"];
export const MODEL_URL = "/models/htdemucs.onnx"

export const OVERLAP = 0.25;
export const STRIDE = Math.floor(SEG * (1 - OVERLAP));
export const SPEC_SIZE = 4 * FB * T;
export const TIME_SIZE = 2 * SEG;
export const VOCAL_IDX = [SOURCES.indexOf("vocals")];
export const MUSIC_IDX = SOURCES.map((_, i) => i).filter((i) => !VOCAL_IDX.includes(i));