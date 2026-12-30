import { useRef, type PointerEvent } from 'react';
import type { Spec } from '../../domain/pointSpecs';
import { detectFromImage } from '../../services/pointDetection';
import type { Point } from '../../domain/types';
import s from '../styles/AddItem.module.css';

const outline = {
  short: 'M32 16L42 10Q50 18 58 10L68 16L94 34L84 46L68 36V88H32V36L16 46L6 34Z',
  long: 'M32 16L42 10Q50 18 58 10L68 16L84 42L95 76L84 80L68 46V88H32V46L16 80L5 76L16 42Z',
  bottom: 'M32 10H68L76 90H60L50 40L40 90H24Z',
};

interface Props { src: string; specs: Spec[]; points: Record<string, Point>; onChange: (p: Record<string, Point>) => void }

export function PointEditor({ src, specs, points, onChange }: Props) {
  const drag = useRef<string>();
  const image = useRef<HTMLImageElement>(null);
  const next = specs.find(([k]) => !points[k]);
  const placed = specs.filter(([k]) => points[k]);
  const at = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const clamp = (n: number) => Math.min(1, Math.max(0, n));
    return { r, p: { x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height) } };
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    const { r, p } = at(e);
    const dist = (k: string) => Math.hypot((points[k].x - p.x) * r.width, (points[k].y - p.y) * r.height);
    const near = placed.map(([k]) => k).filter(k => dist(k) < 22).sort((a, b) => dist(a) - dist(b))[0];
    drag.current = near ?? next?.[0];
    if (!drag.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!near) onChange({ ...points, [drag.current]: p });
  };
  const sleeve = specs.length === 8 ? 'long' : 'short';
  const detect = () => detectFromImage(image.current!, specs.length === 4 ? 'pants' : 'top', sleeve);
  // Fill in whatever is missing when the photo appears. Points already placed are kept.
  const fill = () => { if (next) onChange({ ...detect(), ...points }); };
  const type = specs.length === 4 ? 'bottom' : specs.length === 8 ? 'long' : 'short';
  return (<>
    <div className={s.guide}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path d={outline[type]} />
        {next && <circle cx={next[2]} cy={next[3]} r="6" />}
      </svg>
      <p role="status"><strong>{next ? `Tap ${next[1]}` : 'Check the points'}</strong>
        <small>{placed.length} of {specs.length}. Drag any point that is off.</small></p>
    </div>
    <div className={s.stage} onPointerDown={down}
      onPointerMove={e => drag.current && onChange({ ...points, [drag.current]: at(e).p })}
      onPointerUp={() => { drag.current = undefined; }} onPointerCancel={() => { drag.current = undefined; }}>
      <img ref={image} src={src} onLoad={fill} alt="Garment to mark" draggable={false} />
      {placed.map(([k]) => <i key={k} className={s.point} style={{ left: `${points[k].x * 100}%`, top: `${points[k].y * 100}%` }} />)}
    </div>
    <div className={s.row}>
      <button onClick={() => onChange(detect())}>Auto-place</button>
      <button disabled={!placed.length} onClick={() => {
        const rest = { ...points }; delete rest[placed[placed.length - 1][0]]; onChange(rest);
      }}>Undo</button>
      <button disabled={!placed.length} onClick={() => onChange({})}>Clear</button>
    </div>
  </>);
}
