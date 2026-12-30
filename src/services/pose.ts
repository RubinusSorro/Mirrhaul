import { useEffect, useState, type RefObject } from 'react';
import type { Keypoint, PoseDetector } from '@tensorflow-models/pose-detection';

let loading: Promise<PoseDetector> | undefined; // one detector, reused across mirror visits
let step = ''; // shown on screen: a phone has no console to read
const load = () => loading ??= (async () => {
  step = 'downloading libraries';
  const [tf, poses] = await Promise.all([import('@tensorflow/tfjs-core'),
    import('@tensorflow-models/pose-detection'), import('@tensorflow/tfjs-backend-webgl')]);
  step = 'starting graphics';
  if (!await tf.setBackend('webgl')) throw new Error('WebGL is unavailable');
  await tf.ready();
  step = 'downloading the model';
  return poses.createDetector(poses.SupportedModels.MoveNet, {
    modelType: poses.movenet.modelType.SINGLEPOSE_LIGHTNING,
    modelUrl: `${import.meta.env.BASE_URL}models/movenet-lightning.json`,
    enableSmoothing: true, // the library's One Euro filter
  });
})().catch(e => { loading = undefined; throw e; });

export function usePose(video: RefObject<HTMLVideoElement>, active: boolean) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [points, setPoints] = useState<Keypoint[]>([]);
  const [fps, setFps] = useState<number>();
  const [attempt, setAttempt] = useState(0);
  const [detail, setDetail] = useState('');

  useEffect(() => {
    if (!active) return;
    let stopped = false, frame = 0, count = 0, since = 0;
    let ready = false;
    const fail = (why: string) => { if (!stopped) { setDetail(`${why} (while ${step})`); setStatus('failed'); } };
    const watch = setInterval(() => !ready && setDetail(step), 500);
    const limit = setTimeout(() => { if (!ready) { fail('Timed out after 60 seconds'); stopped = true; loading = undefined; } }, 60000);
    load().then(detector => {
      step = 'reading the first frame';
      const tick = async () => {
        const v = video.current;
        try {
          if (v?.videoWidth) {
            const found = await detector.estimatePoses(v);
            if (stopped) return;
            ready = true; setStatus('ready'); setPoints(found[0]?.keypoints ?? []);
            const now = performance.now();
            if (!since) since = now; else count++;
            if (now - since >= 1000) { setFps(Math.round(count * 1000 / (now - since))); count = 0; since = now; }
          }
          if (!stopped) frame = requestAnimationFrame(tick);
        } catch (e) { console.error(e); fail(String(e)); }
      };
      tick();
    }).catch(e => { console.error(e); fail(String(e)); });
    return () => { stopped = true; clearInterval(watch); clearTimeout(limit); cancelAnimationFrame(frame); setPoints([]); setFps(undefined); };
  }, [active, attempt, video]);

  return { status, detail, points, fps, retry: () => { setStatus('loading'); setAttempt(n => n + 1); } };
}
