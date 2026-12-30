import { useEffect, useRef, useState } from 'react';
import { createOutfitRenderer } from '../../services/outfitRenderer';
import type { Item, Landmark } from '../../domain/types';
import s from '../styles/Screens.module.css';

interface Props { items: Item[]; pose: Landmark[]; width: number; height: number }

// Mounts the renderer's canvas over the video, so both crop and mirror alike.
export function OutfitLayer({ items, pose, width, height }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const update = useRef<(p: Landmark[]) => void>();
  const [error, setError] = useState('');

  useEffect(() => {
    let stopped = false, cleanup = () => {};
    createOutfitRenderer(items, width, height).then(renderer => {
      if (stopped) return renderer.destroy();
      renderer.canvas.className = s.video;
      host.current!.appendChild(renderer.canvas);
      update.current = renderer.update;
      cleanup = renderer.destroy;
    }).catch(e => { console.error(e); if (!stopped) setError(String(e.message ?? e)); });
    return () => { stopped = true; update.current = undefined; cleanup(); };
  }, [...items, width, height]);

  useEffect(() => { update.current?.(pose); }, [pose]);

  return <><div ref={host} />{error && <p className={s.warn} role="alert">{error}</p>}</>;
}
