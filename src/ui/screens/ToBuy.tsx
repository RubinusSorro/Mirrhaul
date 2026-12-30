import { useState } from 'react';
import { Sheet } from '../components/Sheet';
import { ItemImage } from '../components/ItemImage';
import type { Item, ToBuyEntry } from '../../domain/types';
import { isStoreUrl } from '../../domain/storeUrl';
import c from '../styles/Catalog.module.css';
import s from '../styles/Screens.module.css';

const names = { top: 'Top', pants: 'Long Pants', jorts: 'Jorts' };
interface Props { items: Item[]; entries: ToBuyEntry[]; onBrowse: () => void;
  onLink: (id: string, url?: string) => void; onRemove: (id: string) => void }

export function ToBuy({ items, entries, onBrowse, onLink, onRemove }: Props) {
  const [sheet, setSheet] = useState<{ id: string; mode: 'link' | 'remove' }>();
  const [link, setLink] = useState('');
  const [bad, setBad] = useState(false);
  const save = () => {
    const url = link.trim();
    if (url && !isStoreUrl(url)) return setBad(true);
    onLink(sheet!.id, url || undefined); setSheet(undefined);
  };
  return (
    <main className={c.main}>
      <header className={c.header}><h1>To-Buy</h1></header>
      {!entries.length ? <div className={c.state}><h2>Nothing to buy yet</h2><p>Add items from the Catalog’s ⋯ menu.</p>
          <button className={c.primary} onClick={onBrowse}>Browse Catalog</button></div>
      : entries.map(e => {
        const item = items.find(i => i.id === e.itemId);
        if (!item) return null;
        return <section key={e.id} className={s.entry}>
          <div className={s.thumb}><ItemImage item={item} /></div>
          <div><strong>{item.name || names[item.type]}</strong><small>{names[item.type]}</small>
            <div className={s.actions}>
              {e.storeUrl && <a href={e.storeUrl} target="_blank" rel="noopener noreferrer">Open link</a>}
              <button onClick={() => { setLink(e.storeUrl ?? ''); setBad(false); setSheet({ id: e.id, mode: 'link' }); }}>{e.storeUrl ? 'Edit link' : 'Add link'}</button>
              <button className={c.danger} onClick={() => setSheet({ id: e.id, mode: 'remove' })}>Remove</button>
            </div></div>
        </section>;
      })}
      {sheet && <Sheet key={sheet.mode} title={sheet.mode === 'link' ? 'Store link' : 'Remove from To-Buy?'} onClose={() => setSheet(undefined)}>
        {sheet.mode === 'link' ? <>
          <label>Store link (optional)<input type="url" value={link} placeholder="https://" onChange={e => { setLink(e.target.value); setBad(false); }} /></label>
          {bad && <p role="alert" className={c.danger}>Enter a link starting with http:// or https://</p>}
          <button className={c.primary} onClick={save}>Save link</button>
        </> : <>
          <p>The item stays in your Catalog.</p>
          <button className={c.destroy} onClick={() => { onRemove(sheet.id); setSheet(undefined); }}>Remove</button>
        </>}
      </Sheet>}
    </main>
  );
}
