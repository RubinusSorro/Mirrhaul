import { useEffect, useRef, type ReactNode } from 'react';
import s from '../styles/Catalog.module.css';
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className={s.sheet} aria-label={title} onCancel={onClose}
      onClick={e => e.target === ref.current && onClose()}>
      <div className={s.sheetBody}><h2>{title}</h2>{children}
        <button className={s.quiet} onClick={onClose}>Cancel</button>
      </div>
    </dialog>
  );
}
