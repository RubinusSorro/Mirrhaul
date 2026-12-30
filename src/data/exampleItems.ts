// MOCK DATA: example garments drawn as flat shapes. Replace with the db module later.
import type { Item } from '../domain/types';
const shapes = {
  tee: 'M95 90L125 75Q150 98 175 75L205 90L262 145L232 180L215 165V285H85V165L68 180L38 145Z',
  long: 'M105 80L135 65Q150 85 165 65L195 80L225 110L262 290L232 298L200 170V300H100V170L68 298L38 290L75 110Z',
  pants: 'M105 50H195L215 350H170L150 130L130 350H85Z',
  jorts: 'M95 110H205L228 285H163L150 190L137 285H72Z',
};
const image = (shape: keyof typeof shapes, fill: string) => new Blob(
  [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="300" height="400"><path d="${shapes[shape]}" fill="${fill}" stroke="#00000030" stroke-width="2"/></svg>`],
  { type: 'image/svg+xml' });
export const exampleItems: Item[] = [
  { id: '1', name: 'Boxy tee', type: 'top', sleeve: 'short', image: image('tee', '#f1f0ec'), anchors: { leftShoulder: { x: 0.683, y: 0.238 }, rightShoulder: { x: 0.317, y: 0.238 }, leftCuff: { x: 0.823, y: 0.405 }, rightCuff: { x: 0.177, y: 0.405 }, leftHemCorner: { x: 0.717, y: 0.713 }, rightHemCorner: { x: 0.283, y: 0.713 } }, createdAt: 4 },
  { id: '2', name: 'Washed flannel', type: 'top', sleeve: 'long', image: image('long', '#56606b'), anchors: { leftShoulder: { x: 0.65, y: 0.2 }, rightShoulder: { x: 0.35, y: 0.2 }, leftElbow: { x: 0.76, y: 0.475 }, rightElbow: { x: 0.24, y: 0.475 }, leftCuff: { x: 0.823, y: 0.735 }, rightCuff: { x: 0.177, y: 0.735 }, leftHemCorner: { x: 0.667, y: 0.75 }, rightHemCorner: { x: 0.333, y: 0.75 } }, createdAt: 3 },
  { id: '3', name: 'Wide trousers', type: 'pants', image: image('pants', '#242528'), anchors: { leftWaist: { x: 0.65, y: 0.125 }, rightWaist: { x: 0.35, y: 0.125 }, leftLegHem: { x: 0.642, y: 0.875 }, rightLegHem: { x: 0.358, y: 0.875 } }, createdAt: 2 },
  { id: '4', type: 'jorts', image: image('jorts', '#7d93ad'), anchors: { leftWaist: { x: 0.683, y: 0.275 }, rightWaist: { x: 0.317, y: 0.275 }, leftLegHem: { x: 0.652, y: 0.713 }, rightLegHem: { x: 0.348, y: 0.713 } }, createdAt: 1 },
];
