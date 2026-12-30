import { ItemImage } from '../components/ItemImage';
import type { Item } from '../../domain/types';
import type { Mode } from '../../domain/outfit';
import c from '../styles/Catalog.module.css';
import a from '../styles/AddItem.module.css';
import s from '../styles/Screens.module.css';

const modes = [['full', 'Full outfit'], ['top', 'Top only'], ['bottom', 'Bottom only']] as const;
// Until one is chosen, the mode follows what has been picked.
export const modeFor = (chosen: Mode | undefined, top?: Item, bottom?: Item): Mode =>
  chosen ?? (top && !bottom ? 'top' : bottom && !top ? 'bottom' : 'full');

interface Props { top?: Item; bottom?: Item; mode: Mode; onMode: (m: Mode) => void; onBack: () => void; onMirror: () => void }

export function Outfit({ top, bottom, mode, onMode, onBack, onMirror }: Props) {
  const slots = ([['Top', top, 'top'], ['Bottom', bottom, 'bottom']] as const).filter(x => mode === 'full' || mode === x[2]);
  return (<>
    <header className={a.top}><button onClick={onBack}>Back</button><h1>Outfit</h1><span /></header>
    <main className={c.main}>
      <div className={a.options} role="group" aria-label="What to try on">
        {modes.map(([m, label]) => <button key={m} aria-pressed={mode === m} onClick={() => onMode(m)}>{label}</button>)}
      </div>
      {slots.map(([slot, i]) =>
        <section key={slot} className={s.row}>
          <div className={s.thumb}>{i && <ItemImage item={i} />}</div>
          <div><small>{slot}</small><strong>{i ? i.name || slot : 'Not selected'}</strong></div>
          <button onClick={onBack}>{i ? 'Change' : 'Choose'}</button>
        </section>)}
      <button className={`${c.primary} ${a.wide}`} disabled={slots.some(x => !x[1])} onClick={onMirror}>Open mirror</button>
    </main>
  </>);
}
