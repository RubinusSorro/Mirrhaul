import { useState } from 'react';
import { Sheet } from '../components/Sheet';
import { ItemImage } from '../components/ItemImage';
import type { Item, ItemType, ToBuyEntry } from '../../domain/types';
import type { Picked } from '../../domain/outfit';
import { isStoreUrl } from '../../domain/storeUrl';
import s from '../styles/Catalog.module.css';

export type ViewState = 'ready' | 'loading' | 'empty' | 'error';
const labels: Record<ItemType, string> = { top: 'Top', pants: 'Long Pants', jorts: 'Jorts' };
const filters = [['all', 'All'], ['top', 'Tops'], ['pants', 'Long Pants'], ['jorts', 'Jorts']] as const;
const title = (i: Item) => i.name || labels[i.type];
const detail = (i: Item) => i.type === 'top' ? `Top, ${i.sleeve} sleeve` : labels[i.type];

interface Props {
  items: Item[]; toBuy: ToBuyEntry[]; view: ViewState;
  onRetry: () => void; onDelete: (id: string) => void;
  onAddToBuy: (itemId: string, storeUrl?: string) => void; picked: Picked; setPicked: (f: (p: Picked) => Picked) => void;
  onAdd: () => void; onContinue: () => void; onEdit: (id: string) => void;
}

export function Catalog({ items, toBuy, view, onRetry, onDelete, onAddToBuy, picked, setPicked, onAdd, onContinue, onEdit }: Props) {
  const [filter, setFilter] = useState<(typeof filters)[number][0]>('all');
  const [sheet, setSheet] = useState<{ id: string; mode: 'menu' | 'buy' | 'delete' }>();
  const [link, setLink] = useState('');
  const [linkError, setLinkError] = useState(false);

  const all = view === 'empty' ? [] : items;
  const shown = all.filter(i => filter === 'all' || i.type === filter);
  const top = all.find(i => i.id === picked.top && i.type === 'top');
  const bottom = all.find(i => i.id === picked.bottom && i.type !== 'top');
  const active = all.find(i => i.id === sheet?.id);
  const close = () => { setSheet(undefined); setLink(''); setLinkError(false); };

  const pick = (i: Item) => {
    const slot = i.type === 'top' ? 'top' : 'bottom';
    setPicked(p => ({ ...p, [slot]: p[slot] === i.id ? undefined : i.id }));
  };
  const saveToBuy = () => {
    const url = link.trim();
    if (url && !isStoreUrl(url)) return setLinkError(true);
    onAddToBuy(sheet!.id, url || undefined); close();
  };

  return (<>
    <main className={s.main}>
      <header className={s.header}>
        <h1>Catalog</h1>
        {view === 'ready' && <span>{all.length} {all.length === 1 ? 'item' : 'items'}</span>}
      </header>

      {view === 'loading' ? (
        <div className={s.grid} aria-busy="true" aria-label="Loading items">
          {[1, 2, 3, 4].map(n => <div key={n} className={s.skeleton} />)}
        </div>
      ) : view === 'error' ? (
        <div className={s.state} role="alert">
          <h2>Couldn’t load your items</h2><p>Try loading the catalog again.</p>
          <button className={s.primary} onClick={onRetry}>Retry</button>
        </div>
      ) : all.length === 0 ? (
        <div className={s.state}>
          <h2>No items yet</h2><p>Add a photo of a top or bottom you’re considering.</p>
          <button className={s.primary} onClick={() => onAdd()}>Add your first item</button>
        </div>
      ) : (<>
        <div className={s.filters} role="group" aria-label="Filter by type">
          {filters.map(([key, name]) =>
            <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{name}</button>)}
        </div>
        {shown.length === 0 && <div className={s.state}><p>Nothing in this category yet.</p></div>}
        <ul className={s.grid}>
          {shown.map(i => (
            <li key={i.id} className={s.card}>
              <button className={s.pick} aria-pressed={top?.id === i.id || bottom?.id === i.id} onClick={() => pick(i)}>
                <span className={s.photo}><ItemImage item={i} /></span>
                <strong>{title(i)}</strong><small>{detail(i)}</small>
              </button>
              <button className={s.more} aria-label={`Options for ${title(i)}`} onClick={() => setSheet({ id: i.id, mode: 'menu' })}>⋯</button>
            </li>))}
        </ul>
      </>)}
    </main>

    {view === 'ready' && (top || bottom) && (
      <div className={s.tray}>
        {([['Top', top], ['Bottom', bottom]] as const).map(([slot, i]) =>
          <div key={slot} className={s.slot}>{i ? <ItemImage item={i} /> : null}<span>{i ? '' : slot}</span></div>)}
        <button className={s.primary} onClick={() => onContinue()}>Continue</button>
      </div>
    )}

    {active && sheet && (
      <Sheet key={sheet.mode} onClose={close}
        title={sheet.mode === 'delete' ? `Delete ${title(active)}?` : sheet.mode === 'buy' ? 'Add to To-Buy' : title(active)}>
        {sheet.mode === 'menu' && <>
          <button onClick={() => { close(); onEdit(active.id); }}>Edit</button>
          {toBuy.some(e => e.itemId === active.id)
            ? <button disabled>On your To-Buy list</button>
            : <button onClick={() => setSheet({ id: active.id, mode: 'buy' })}>Add to To-Buy</button>}
          <button className={s.danger} onClick={() => setSheet({ id: active.id, mode: 'delete' })}>Delete</button>
        </>}
        {sheet.mode === 'buy' && <>
          <label>Store link (optional)
            <input type="url" inputMode="url" placeholder="https://" value={link}
              aria-invalid={linkError} onChange={e => { setLink(e.target.value); setLinkError(false); }} />
          </label>
          {linkError && <p role="alert" className={s.danger}>Enter a link starting with http:// or https://</p>}
          <button className={s.primary} onClick={saveToBuy}>Add to To-Buy</button>
        </>}
        {sheet.mode === 'delete' && <>
          <p>This removes the item and its To-Buy entry, if it has one.</p>
          <button className={s.destroy} onClick={() => { onDelete(active.id); close(); }}>Delete item</button>
        </>}
      </Sheet>
    )}
  </>);
}
