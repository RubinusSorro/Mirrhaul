import { useState } from 'react';
import { useUrl } from '../hooks/useUrl';
import { shareImage } from '../../services/share';
import s from '../styles/Screens.module.css';
import c from '../styles/Catalog.module.css';

export function Preview({ shot, onRetake, onDone }: { shot: Blob; onRetake: () => void; onDone: () => void }) {
  const url = useUrl(shot);
  const [download, setDownload] = useState(false);
  const [message, setMessage] = useState('');
  const save = async () => {
    if (await shareImage(shot, `mirrhaul-${Date.now()}.png`)) return;
    setDownload(true); setMessage('Sharing was cancelled or isn’t available. You can download instead.');
  };
  return (
    <div className={s.mirror}>
      <div className={s.bar}><button onClick={onDone}>Done</button></div>
      <div className={s.view}><img className={s.shot} src={url} alt="Your snapshot" /></div>
      {message && <p className={s.hint} role="status">{message}</p>}
      <div className={s.controls}>
        {download && <a className={s.download} href={url} download="mirrhaul.png">Download</a>}
        <div><button onClick={onRetake}>Retake</button><button className={c.primary} onClick={save}>Save</button></div>
      </div>
    </div>
  );
}
