// On-device background removal with U2NetP. Returns a transparent PNG cropped to the garment.
const S = 320, MEAN = [0.485, 0.456, 0.406], STD = [0.229, 0.224, 0.225];
const canvas = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: w, height: h });

export async function removeBackground(file: Blob): Promise<Blob> {
  const ort = await import('onnxruntime-web/wasm');
  ort.env.wasm.numThreads = 1;
  const url = URL.createObjectURL(file), img = new Image(); img.src = url;
  await img.decode().finally(() => URL.revokeObjectURL(url));
  const fit = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * fit), h = Math.round(img.naturalHeight * fit);
  const full = canvas(w, h), fx = full.getContext('2d')!;
  fx.drawImage(img, 0, 0, w, h);
  const small = canvas(S, S), sx = small.getContext('2d')!;
  sx.drawImage(full, 0, 0, S, S);
  const px = sx.getImageData(0, 0, S, S).data;
  const max = px.reduce((m, v, i) => i % 4 < 3 && v > m ? v : m, 1);
  const input = new Float32Array(3 * S * S);
  for (let i = 0; i < S * S; i++) for (let c = 0; c < 3; c++)
    input[c * S * S + i] = (px[i * 4 + c] / max - MEAN[c]) / STD[c];

  const session = await ort.InferenceSession.create(`${import.meta.env.BASE_URL}models/u2netp.onnx`);
  const result = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, S, S]) });
  const out = result[session.outputNames[0]].data as Float32Array;
  await session.release();
  let lo = Infinity, hi = -Infinity;
  for (const v of out) { if (v < lo) lo = v; if (v > hi) hi = v; }
  const mask = sx.createImageData(S, S);
  for (let i = 0; i < out.length; i++) mask.data[i * 4 + 3] = 255 * (out[i] - lo) / (hi - lo || 1);
  sx.putImageData(mask, 0, 0);
  fx.globalCompositeOperation = 'destination-in';
  fx.drawImage(small, 0, 0, w, h);

  const a = fx.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[(y * w + x) * 4 + 3] > 40) {
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  if (x1 <= x0 || y1 <= y0) throw new Error('No garment found');
  const cut = canvas(x1 - x0 + 1, y1 - y0 + 1);
  cut.getContext('2d')!.drawImage(full, -x0, -y0);
  return new Promise((res, rej) => cut.toBlob(b => b ? res(b) : rej(new Error('Out of memory')), 'image/png'));
}
