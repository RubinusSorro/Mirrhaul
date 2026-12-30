import { useEffect, useState } from 'react';
import { Catalog } from '../ui/screens/Catalog';
import { AddItem } from '../ui/screens/AddItem';
import { EditItem } from '../ui/screens/EditItem';
import { Outfit } from '../ui/screens/Outfit';
import { Mirror } from '../ui/screens/Mirror';
import { Preview } from '../ui/screens/Preview';
import { ToBuy } from '../ui/screens/ToBuy';
import { useWardrobe } from '../state/useWardrobe';
import { type Mode, type Picked, modeFor } from '../domain/outfit';
import s from '../ui/styles/Catalog.module.css';

type Screen = 'catalog' | 'add' | 'outfit' | 'mirror' | 'preview' | 'tobuy';

export default function App() {
  const wardrobe = useWardrobe();
  const { items, toBuy, status } = wardrobe;
  const [picked, setPicked] = useState<Picked>({});
  const [screen, setScreen] = useState<Screen>('catalog');
  const [editing, setEditing] = useState<string>();
  const [shot, setShot] = useState<Blob>();
  const [chosen, setChosen] = useState<Mode>();
  const [toast, setToast] = useState('');
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const failed = () => setToast('That change was not saved');
  const view = status !== 'ready' ? status : items.length ? 'ready' : 'empty';

  const editItem = items.find(i => i.id === editing);
  const top = items.find(i => i.id === picked.top && i.type === 'top');
  const bottom = items.find(i => i.id === picked.bottom && i.type !== 'top');
  const home = () => setScreen('catalog');
  const mode = modeFor(chosen, top, bottom);
  const wornTop = mode === 'bottom' ? undefined : top, wornBottom = mode === 'top' ? undefined : bottom;
  const ready = mode === 'full' ? !!top && !!bottom : !!(wornTop || wornBottom);
  const remove = (id: string) => wardrobe.deleteItem(id).then(() => { setEditing(undefined); setToast('Item deleted'); }, failed);
  const onCatalog = screen === 'catalog' && !editItem;
  const showNav = onCatalog || screen === 'tobuy';

  return (
    <div className={s.app}>
      {editItem && <EditItem item={editItem} onClose={() => setEditing(undefined)} onDelete={() => remove(editItem.id)}
        onSave={next => wardrobe.saveItem(next).then(() => { setEditing(undefined); setToast('Changes saved'); })} />}
      {screen === 'add' && <AddItem onClose={home}
        onSave={item => wardrobe.saveItem(item).then(() => { home(); setToast('Item saved'); })} />}
      {/* Catalog stays mounted so its filter survives navigation */}
      <div style={{ display: onCatalog ? 'contents' : 'none' }}>
        <Catalog items={items} toBuy={toBuy} view={view} picked={picked} setPicked={setPicked}
          onRetry={wardrobe.load} onDelete={remove} onEdit={setEditing}
          onAdd={() => setScreen('add')} onContinue={() => setScreen('outfit')}
          onAddToBuy={(itemId, storeUrl) => wardrobe.addToBuy(itemId, storeUrl).then(() => setToast('Added to To-Buy'), failed)} />
      </div>
      {screen === 'outfit' && <Outfit top={top} bottom={bottom} mode={mode} onMode={setChosen} onBack={home} onMirror={() => setScreen('mirror')} />}
      {screen === 'mirror' && ready && <Mirror top={wornTop} bottom={wornBottom}
        onExit={() => setScreen('outfit')} onCapture={b => { setShot(b); setScreen('preview'); }} />}
      {screen === 'preview' && shot && <Preview shot={shot}
        onRetake={() => setScreen('mirror')} onDone={() => setScreen('outfit')} />}
      {screen === 'tobuy' && <ToBuy items={items} entries={toBuy} onBrowse={home}
        onLink={(id, url) => wardrobe.setStoreUrl(id, url).catch(failed)}
        onRemove={id => wardrobe.removeToBuy(id).catch(failed)} />}
      <div className={s.toast} role="status">{toast}</div>
      {showNav && <nav className={s.nav}>
        <button aria-current={screen === 'catalog' ? 'page' : undefined} onClick={home}>Catalog</button>
        <button onClick={() => setScreen('add')}>Add</button>
        <button aria-current={screen === 'tobuy' ? 'page' : undefined} onClick={() => setScreen('tobuy')}>To-Buy</button>
      </nav>}
    </div>
  );
}
