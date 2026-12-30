import { useEffect, useRef, useState } from 'react';

export type CameraStatus = 'starting' | 'live' | 'denied' | 'insecure' | 'failed';

// Front camera only. Frames stay on the device: nothing is recorded or sent.
export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<CameraStatus>('starting');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let stream: MediaStream | undefined, lock: WakeLockSentinel | undefined, run = 0;
    const stop = () => {
      run++;
      stream?.getTracks().forEach(t => t.stop()); stream = undefined;
      lock?.release().catch(() => {}); lock = undefined;
    };
    const start = async () => {
      stop();
      const mine = run;
      setStatus('starting');
      if (!navigator.mediaDevices?.getUserMedia) return setStatus('insecure');
      try {
        const next = await navigator.mediaDevices.getUserMedia({
          audio: false, video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } });
        if (mine !== run) return next.getTracks().forEach(t => t.stop()); // left while waiting
        stream = next;
        next.getVideoTracks()[0].onended = () => { if (mine === run) setStatus('failed'); };
        const video = videoRef.current!;
        video.srcObject = next;
        await video.play();
        if (mine !== run) return;
        setStatus('live');
        const held = await navigator.wakeLock?.request('screen').catch(() => undefined);
        if (mine !== run) held?.release(); else lock = held;
      } catch (e) {
        if (mine !== run) return;
        setStatus((e as DOMException).name === 'NotAllowedError' ? 'denied' : 'failed');
      }
    };
    const onVisibility = () => { if (document.hidden) { stop(); setStatus('starting'); } else start(); };
    document.addEventListener('visibilitychange', onVisibility);
    start();
    return () => { document.removeEventListener('visibilitychange', onVisibility); stop(); };
  }, [attempt]);

  return { videoRef, status, retry: () => setAttempt(n => n + 1) };
}
