import type { ItemType } from '../../domain/types';
import type { Draft } from '../../domain/draft';
import s from '../styles/AddItem.module.css';

// Points that still apply after a type or sleeve change are kept.
export function ItemFields({ draft, onChange }: { draft: Draft; onChange: (d: Draft) => void }) {
  const options = <T extends string>(label: string, value: T | undefined, list: [T, string][], set: (v: T) => void) => (
    <fieldset className={s.options}><legend>{label}</legend>
      {list.map(([v, text]) => <button key={v} aria-pressed={value === v} onClick={() => set(v)}>{text}</button>)}
    </fieldset>);
  return (<>
    {options<ItemType>('Type', draft.type, [['top', 'Top'], ['pants', 'Long Pants'], ['jorts', 'Jorts']], type => onChange({ ...draft, type }))}
    {draft.type === 'top' && options<'short' | 'long'>('Sleeve length', draft.sleeve, [['short', 'Short'], ['long', 'Long']], sleeve => {
      if (sleeve === draft.sleeve) return;
      const points = { ...draft.points }; delete points.leftCuff; delete points.rightCuff; // cuffs move with sleeve length
      onChange({ ...draft, sleeve, points });
    })}
    <label className={s.name}>Name (optional)
      <input value={draft.name} maxLength={40} onChange={e => onChange({ ...draft, name: e.target.value })} />
    </label>
  </>);
}
