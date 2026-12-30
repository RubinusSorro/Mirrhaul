import { useState } from 'react';
import { Sheet } from '../components/Sheet';
import { ItemFields } from '../components/ItemFields';
import { PointEditor } from '../components/PointEditor';
import { useUrl } from '../hooks/useUrl';
import type { Item } from '../../domain/types';
import { type Draft, specsFor, complete, toFields } from '../../domain/draft';
import c from '../styles/Catalog.module.css';
import s from '../styles/AddItem.module.css';

interface Props { item: Item; onClose: () => void; onSave: (i: Item) => Promise<unknown>; onDelete: () => void }

export function EditItem({ item, onClose, onSave, onDelete }: Props) {
  const [initial] = useState<Draft>(() => ({ type: item.type, sleeve: item.sleeve, name: item.name ?? '', points: item.anchors }));
  const [draft, setDraft] = useState(initial);
  const [tab, setTab] = useState<'details' | 'points'>('details');
  const [sheet, setSheet] = useState<'discard' | 'delete'>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const url = useUrl(item.image);
  const specs = specsFor(draft);
  const missing = specs.filter(([k]) => !draft.points[k]).length;
  const changed = JSON.stringify(draft) !== JSON.stringify(initial);

  const save = () => {
    setError(''); setSaving(true);
    onSave({ ...item, ...toFields(draft) })
      .catch(() => { setSaving(false); setError('The changes were not saved. Your work is still here, so try again.'); });
  };

  return (<>
    <header className={s.top}>
      <button disabled={saving} onClick={() => changed ? setSheet('discard') : onClose()}>Close</button>
      <h1>Edit item</h1><span />
    </header>
    <main className={c.main}>
      {error && <p role="alert" className={s.error}>{error}</p>}
      <div className={s.options} role="group" aria-label="Section">
        <button aria-pressed={tab === 'details'} onClick={() => setTab('details')}>Details</button>
        <button aria-pressed={tab === 'points'} disabled={!specs.length} onClick={() => setTab('points')}>Points</button>
      </div>
      {tab === 'details'
        ? <ItemFields draft={draft} onChange={setDraft} />
        : url && <PointEditor src={url} specs={specs} points={draft.points} onChange={points => setDraft({ ...draft, points })} />}
      {missing > 0 && <p className={s.note}>{missing} {missing === 1 ? 'point' : 'points'} still to place.</p>}
      <button className={`${c.primary} ${s.wide}`} disabled={saving || !changed || !complete(draft)}
        onClick={save}>{saving ? 'Saving…' : 'Save changes'}</button>
      <button className={`${c.danger} ${s.wide}`} disabled={saving} onClick={() => setSheet('delete')}>Delete item</button>
    </main>
    {sheet && <Sheet key={sheet} title={sheet === 'delete' ? 'Delete this item?' : 'Discard changes?'} onClose={() => setSheet(undefined)}>
      <p>{sheet === 'delete' ? 'This removes the item and its To-Buy entry, if it has one.' : 'Your edits will be lost.'}</p>
      <button className={c.destroy} onClick={sheet === 'delete' ? onDelete : onClose}>{sheet === 'delete' ? 'Delete item' : 'Discard changes'}</button>
    </Sheet>}
  </>);
}
