// Reads a cutout's transparency and hands the outline to the detector.
import { detectPoints } from '../domain/detectPoints';
import type { Item } from '../domain/types';

export function detectFromImage(img: HTMLImageElement, type: Item['type'], sleeve: Item['sleeve']) {
  const fit = 240 / Math.max(img.naturalWidth, img.naturalHeight);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.naturalWidth * fit); canvas.height = Math.round(img.naturalHeight * fit);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return detectPoints((x, y) => data[(y * canvas.width + x) * 4 + 3] > 128, canvas.width, canvas.height, type, sleeve);
}
