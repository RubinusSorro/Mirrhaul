import { useEffect } from 'react';
import { logoPaths, logoViewBox } from '../components/logoPaths';
import logo from '../assets/mirrhaul-logo.png';
import s from '../styles/Intro.module.css';

// Draws each letter's outline, then reveals the official logo over it. Tap to skip.
export function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(onDone, still ? 900 : 2800);
    return () => clearTimeout(t);
  }, []);
  return (
    <main className={s.screen} onClick={onDone}>
      <div className={s.logo}>
        <svg viewBox={logoViewBox} aria-hidden="true">
          {logoPaths.map((d, i) => <path key={i} d={d} pathLength={1} style={{ animationDelay: `${i * 0.1}s` }} />)}
        </svg>
        <img className={s.reveal} src={logo} alt="MIRRHAUL" />
      </div>
    </main>
  );
}
