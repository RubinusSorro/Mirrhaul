// Opens the phone's share sheet. Call straight from a tap. False means offer a download instead.
export async function shareImage(image: Blob, name: string): Promise<boolean> {
  const file = new File([image], name, { type: 'image/png' });
  try {
    if (!navigator.canShare?.({ files: [file] })) return false;
    await navigator.share({ files: [file] });
    return true;
  } catch { return false; }
}
