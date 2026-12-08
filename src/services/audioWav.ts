/**
 * Encodes Float32 PCM audio chunks into a standard 16kHz mono 16-bit PCM WAV Blob.
 * Universal audio/wav format guarantees 100% compatibility with Gemini Developer API
 * and native playback on iPadOS / iOS Safari without MediaRecorder MP4 container issues.
 */

export function downsampleFloat32(
  input: Float32Array,
  inputSampleRate: number,
  targetSampleRate = 16000
): Float32Array {
  if (targetSampleRate >= inputSampleRate || input.length === 0) {
    return input;
  }
  const ratio = inputSampleRate / targetSampleRate;
  const outputLength = Math.max(1, Math.round(input.length / ratio));
  const result = new Float32Array(outputLength);
  let outIdx = 0;
  let inIdx = 0;

  while (outIdx < outputLength) {
    const nextInIdx = Math.min(input.length, Math.round((outIdx + 1) * ratio));
    let sum = 0;
    let count = 0;
    for (let i = inIdx; i < nextInIdx; i++) {
      sum += input[i];
      count++;
    }
    result[outIdx] = count > 0 ? sum / count : 0;
    outIdx++;
    inIdx = nextInIdx;
  }
  return result;
}

export function encodePcmChunksToWavBlob(
  chunks: Float32Array[],
  inputSampleRate: number,
  targetSampleRate = 16000
): Blob {
  const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
  const merged = new Float32Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.length;
  }

  const resampled = downsampleFloat32(merged, inputSampleRate, targetSampleRate);
  const actualRate = targetSampleRate >= inputSampleRate ? Math.round(inputSampleRate) : targetSampleRate;
  const numSamples = resampled.length;
  const pcmByteLength = numSamples * 2;
  const buffer = new ArrayBuffer(44 + pcmByteLength);
  const view = new DataView(buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + pcmByteLength, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM fmt chunk size
  view.setUint16(20, 1, true); // Linear PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, actualRate, true);
  view.setUint32(28, actualRate * 2, true); // ByteRate
  view.setUint16(32, 2, true); // BlockAlign
  view.setUint16(34, 16, true); // BitsPerSample
  writeAscii(view, 36, 'data');
  view.setUint32(40, pcmByteLength, true);

  let pos = 44;
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, resampled[i]));
    view.setInt16(pos, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    pos += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

export async function tryDecodeBlobToWav(blob: Blob, targetSampleRate = 16000): Promise<Blob | null> {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    const ctx = new AudioCtx();
    try {
      const arrayBuf = await blob.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
      const channelData = decoded.getChannelData(0);
      return encodePcmChunksToWavBlob([channelData], decoded.sampleRate, targetSampleRate);
    } finally {
      ctx.close().catch(() => {});
    }
  } catch {
    return null;
  }
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}
