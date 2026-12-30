import { useEffect, useState } from 'react';
import { Sheet } from '../components/Sheet';
import { ItemFields } from '../components/ItemFields';
import { PointEditor } from '../components/PointEditor';
import { useUrl } from '../hooks/useUrl';
import { removeBackground } from '../../services/removeBg';
import type { Item } from '../../domain/types';
import { type Draft, specsFor, complete, toFields } from '../../domain/draft';
import c from '../styles/Catalog.module.css';
import s from '../styles/AddItem.module.css';

type Step = 'photo' | 'removing' | 'cutout' | 'details' | 'points';
const titles: Record<Step, string> = { photo: 'Add item', removing: 'Cutout', cutout: 'Cutout', details: 'Details', points: 'Mark points' };
const back: Partial<Record<Step, Step>> = { removing: 'photo', cutout: 'photo', details: 'cutout', points: 'details' };

export function AddItem({ onClose, onSave }: { onClose: () => void; onSave: (i: Item) => Promise<unknown> }) {
  const [step, setStep] = useState<Step>('photo');
  const [file, setFile] = useState<File>();
  const [draft, setDraft] = useState<Draft>({ name: '', points: {} });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [cutout, setCutout] = useState<Blob>();
  const url = useUrl(cutout);
  const specs = specsFor(draft);
  const ready = specs.length > 0;
  const go = (to: Step) => { setError(''); setStep(to); };

  useEffect(() => {
    if (step !== 'removing') return;
    let stopped = false;
    removeBackground(file!).then(blob => { if (!stopped) { setCutout(blob); go('cutout'); } })
      .catch(e => { console.error(e); if (!stopped) { setError(`Couldn’t remove the background (${e.message}). Try a smaller or clearer photo.`); setStep('photo'); } });
    return () => { stopped = true; };
  }, [step, file]);

  const save = () => {
    setError(''); setSaving(true);
    onSave({ id: `${Date.now()}`, ...toFields(draft), image: cutout!, createdAt: Date.now() })
      .catch(() => { setSaving(false); setError('The item was not saved. Your phone’s storage may be full.'); });
  };

  const choose = (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) return setError('That file isn’t an image. Choose a photo.');
    setFile(f); setDraft(d => ({ ...d, points: {} })); go('removing');
  };

  return (<>
    <header className={s.top}>
      <button disabled={!back[step] || saving} onClick={() => go(back[step]!)}>Back</button>
      <h1>{titles[step]}</h1>
      <button disabled={saving} onClick={() => file ? setLeaving(true) : onClose()}>Close</button>
    </header>
    <main className={c.main}>
      {error && <p role="alert" className={s.error}>{error}</p>}

      {step === 'photo' && <>
        <label className={s.drop}>
          <strong>Choose photo</strong>
          <span>Use a front-facing shot that shows the whole garment.</span>
          <input type="file" accept="image/*" onChange={e => { choose(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
      </>}

      {step === 'removing' && <div className={c.state} role="status"><span className={s.spinner} />Removing background</div>}

      {step === 'cutout' && <>
        <div className={`${s.stage} ${s.checker}`}><img src={url} alt="Your item" /></div>
        <p className={s.note}>Check that no edges are lost. If they are, try a photo with a plainer background.</p>
        <button className={`${c.primary} ${s.wide}`} onClick={() => go('details')}>Use this cutout</button>
        <button className={s.wide} onClick={() => go('photo')}>Choose another photo</button>
      </>}

      {step === 'details' && <>
        <ItemFields draft={draft} onChange={setDraft} />
        <button className={`${c.primary} ${s.wide}`} disabled={!ready} onClick={() => go('points')}>Mark points</button>
      </>}

      {step === 'points' && url && <>
        <PointEditor src={url} specs={specs} points={draft.points} onChange={points => setDraft({ ...draft, points })} />
        <button className={`${c.primary} ${s.wide}`} disabled={saving || !complete(draft)}
          onClick={save}>{saving ? 'Saving…' : 'Save item'}</button>
      </>}
    </main>
    {leaving && <Sheet title="Discard this item?" onClose={() => setLeaving(false)}>
      <p>The photo, details and points will be lost.</p>
      <button className={c.destroy} onClick={onClose}>Discard item</button>
    </Sheet>}
  </>);
}
