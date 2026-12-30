// Draws garments with PixiJS on a canvas the size of the video, bent to fit the body.
import { bodyPoints, createWarp, pieces, sourcePoints } from '../domain/garment';
import type { Item, Landmark } from '../domain/types';

const COLS = 20, ROWS = 26;

export async function createOutfitRenderer(items: Item[], width: number, height: number) {
  const { Application, Mesh, MeshGeometry, Texture } = await import('pixi.js');
  await import('pixi.js/unsafe-eval'); // lets PixiJS run under the content security policy
  const app = new Application();
  await app.init({ width, height, backgroundAlpha: 0, antialias: true, autoStart: false, preserveDrawingBuffer: true, preference: 'webgl' });
  const destroy = () => app.destroy(true, { children: true, texture: true, textureSource: true });
  try {
    const draw: ((p: Landmark[]) => void)[] = [];
    for (const item of items) {
      const url = URL.createObjectURL(item.image);
      const img = new Image(); img.src = url;
      await img.decode().finally(() => URL.revokeObjectURL(url));
      const fit = 1024 / Math.max(img.naturalWidth, img.naturalHeight);
      const art = document.createElement('canvas');
      art.width = Math.round(img.naturalWidth * fit); art.height = Math.round(img.naturalHeight * fit);
      const ctx = art.getContext('2d')!;
      ctx.drawImage(img, 0, 0, art.width, art.height);
      ctx.globalCompositeOperation = 'source-atop';
      const shade = ctx.createLinearGradient(0, 0, art.width, 0);
      [[0, 0.2], [0.3, 0], [0.7, 0], [1, 0.2]].forEach(([at, a]) => shade.addColorStop(at, `rgba(0,0,0,${a})`));
      ctx.fillStyle = shade; ctx.fillRect(0, 0, art.width, art.height);
      const src = sourcePoints(item, art.width, art.height);
      if (!src) throw new Error('An item has no marked points. Edit it to add them.');

      const uvs = new Float32Array((COLS + 1) * (ROWS + 1) * 2), rest = new Float32Array(uvs.length);
      const indices: number[] = [];
      for (let y = 0, i = 0; y <= ROWS; y++) for (let x = 0; x <= COLS; x++, i += 2) {
        uvs[i] = x / COLS; uvs[i + 1] = y / ROWS;
        rest[i] = uvs[i] * art.width; rest[i + 1] = uvs[i + 1] * art.height;
        if (x < COLS && y < ROWS) {
          const a = y * (COLS + 1) + x, b = a + COLS + 1;
          indices.push(a, a + 1, b, a + 1, b + 1, b);
        }
      }
  for (const piece of pieces(item, src)) {
      let skin = art;
      if (piece.keep) {
        skin = Object.assign(document.createElement('canvas'), { width: art.width, height: art.height });
        const sx = skin.getContext('2d')!;
        sx.drawImage(art, 0, 0);
        const data = sx.getImageData(0, 0, art.width, art.height);
        for (let y = 0; y < art.height; y++) for (let x = 0; x < art.width; x++)
          if (!piece.keep([x, y])) data.data[(y * art.width + x) * 4 + 3] = 0;
        sx.putImageData(data, 0, 0);
      }
      const geometry = new MeshGeometry({ positions: rest.slice(), uvs, indices: new Uint32Array(indices) });
      const mesh = new Mesh({ geometry, texture: Texture.from(skin) });
      mesh.visible = false;
      app.stage.addChild(mesh);
      const warp = createWarp(src, rest, item.type, piece.only), out = rest.slice();
      draw.push(p => {
        const body = bodyPoints(p, item, src);
        mesh.visible = !!body; // hidden when the needed joints are out of view
        if (body) { warp(body, out); geometry.positions = out; geometry.getBuffer('aPosition').update(); }
      });
      }
    }
    return {
      canvas: app.canvas,
      update: (p: Landmark[]) => { draw.forEach(d => d(p)); app.render(); },
      destroy,
    };
  } catch (e) { destroy(); throw e; }
}
