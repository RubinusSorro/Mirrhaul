import { useEffect, useRef, useState } from 'react';
import { OutfitLayer } from '../components/OutfitLayer';
import { useCountdown } from '../hooks/useCountdown';
import { useCamera } from '../../services/camera';
import { usePose } from '../../services/pose';
import { captureFrame } from '../../services/capture';
import type { Item } from '../../domain/types';
import { neededJoints } from '../../domain/outfit';
import s from '../styles/Screens.module.css';

const body = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]; // MoveNet: shoulders down to ankles
const problems = {
  denied: ['Camera access is off', 'Allow the camera for this site in Brave, and for Brave in iPhone Settings, then try again.'],
  insecure: ['Camera needs a secure link', 'Open the app with an https address, then try again.'],
  failed: ['The camera didn’t start', 'Close other apps using the camera, then try again.'],
};
const timers = [3, 5, 10];
interface Props { top?: Item; bottom?: Item; onExit: () => void; onCapture: (shot: Blob) => void }

export function Mirror({ top, bottom, onExit, onCapture }: Props) {
  const [dots, setDots] = useState(false);
  const view = useRef<HTMLDivElement>(null);
  const [timer, setTimer] = useState(3);
  const [left, setLeft] = useCountdown(() => capture());
  const { videoRef, status, retry } = useCamera();
  const pose = usePose(videoRef, status === 'live');
  const live = status === 'live' && pose.status === 'ready';
  const capture = () => {
    captureFrame(videoRef.current!, view.current!).then(shot => shot && onCapture(shot));
  };
  const needed = neededJoints(top, bottom);
  const worn = [bottom, top].filter((i): i is Item => !!i); // bottom drawn first
  const seen = (i: number) => (pose.points[i]?.score ?? 0) > 0.3;
  const size = videoRef.current;
  useEffect(() => { if (!live) setLeft(undefined); }, [live]); // cancels the countdown if the camera stops

  return (
    <div className={s.mirror}>
      <div className={s.bar}><button onClick={onExit}>Exit</button>
        <button aria-pressed={dots} onClick={() => setDots(!dots)}>{dots ? 'Hide stats' : 'Stats'}</button>
        <span className={s.fps}>{dots && live && pose.fps !== undefined ? `${pose.fps} fps` : ''}</span></div>
      {/* The video stays mounted so the stream has somewhere to attach */}
      <div className={s.view} ref={view}>
        <video ref={videoRef} className={s.video} autoPlay muted playsInline />
        {live && size && <OutfitLayer items={worn} pose={pose.points} width={size.videoWidth} height={size.videoHeight} />}
        {live && dots && size && <svg className={s.video} viewBox={`0 0 ${size.videoWidth} ${size.videoHeight}`} preserveAspectRatio="xMidYMid slice">
          {body.filter(seen).map(i => <circle key={i} className={s.dot} cx={pose.points[i].x} cy={pose.points[i].y} r={size.videoWidth / 70} />)}
        </svg>}
        {(status !== 'live' || pose.status === 'failed') && <div className={s.message} role="alert">
          {status !== 'live' && status !== 'starting' ? <>
            <h2>{problems[status][0]}</h2><p>{problems[status][1]}</p>
            <button onClick={retry}>Retry</button></>
          : pose.status === 'failed' ? <>
            <h2>Tracking didn’t start</h2><p>{pose.detail}</p>
            <button onClick={pose.retry}>Retry</button></>
          : <p>Starting camera…</p>}
        </div>}
      </div>
      {status === 'live' && pose.status === 'loading' && <p className={s.hint} role="status">Loading tracking: {pose.detail || 'starting'}…</p>}
      {live && !needed.every(seen) && <p className={s.hint} role="status">Step back so your whole outfit is in view.</p>}
      {left !== undefined && left > 0 && <div className={s.count} role="status">{left}</div>}
      <div className={s.controls}>
        <div className={s.timers} role="group" aria-label="Timer">{timers.map(t =>
          <button key={t} aria-pressed={timer === t} disabled={left !== undefined} onClick={() => setTimer(t)}>{t}s</button>)}</div>
        <button className={s.shutter} disabled={!live}
          onClick={() => setLeft(left === undefined ? timer : undefined)}>{left === undefined ? 'Take snapshot' : 'Cancel timer'}</button>
      </div>
    </div>
  );
}
