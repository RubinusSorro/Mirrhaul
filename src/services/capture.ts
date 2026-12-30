// One frame of video and clothes, cropped like the screen and mirrored to match it.
export function captureFrame(video: HTMLVideoElement, view: HTMLElement): Promise<Blob | null> {
  const scale = Math.max(view.clientWidth / video.videoWidth, view.clientHeight / video.videoHeight);
  const sw = view.clientWidth / scale, sh = view.clientHeight / scale;
  const shot = Object.assign(document.createElement('canvas'), { width: Math.round(sw), height: Math.round(sh) });
  const ctx = shot.getContext('2d')!;
  ctx.translate(shot.width, 0); ctx.scale(-1, 1);
  for (const layer of [video, view.querySelector('canvas')])
    if (layer) ctx.drawImage(layer, (video.videoWidth - sw) / 2, (video.videoHeight - sh) / 2, sw, sh, 0, 0, shot.width, shot.height);
  return new Promise(resolve => shot.toBlob(resolve, 'image/png'));
}
