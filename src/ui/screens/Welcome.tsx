import logo from '../assets/mirrhaul-logo.png';
import s from '../styles/Intro.module.css';

export function Welcome({ onContinue }: { onContinue: () => void }) {
  return (
    <main className={s.screen}>
      <h1 className={s.logo}><img src={logo} alt="MIRRHAUL" /></h1>
      <div className={s.intro}>
        <p className={s.lead}>Try the haul before you go.</p>
        <p>See a top and a bottom on yourself in a live mirror, then decide what’s worth a store visit.</p>
        <button onClick={onContinue}>Continue</button>
        <small>No account needed. Your photos stay on this phone.</small>
      </div>
    </main>
  );
}
