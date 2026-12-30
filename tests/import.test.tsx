// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { AddItem } from '../src/ui/screens/AddItem';
import * as db from '../src/data/db';

vi.mock('../src/services/removeBg', () => ({ removeBackground: async () => new Blob(['cut']) }));
URL.createObjectURL = () => 'blob:test';
URL.revokeObjectURL = () => {};
HTMLElement.prototype.setPointerCapture = () => {};
afterEach(cleanup);
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const pick = (file: File) => fireEvent.change(document.querySelector('input[type=file]')!, { target: { files: [file] } });

it('imports a photo, tags it, marks its points and saves it', async () => {
  const onSave = vi.fn(db.putItem);
  render(<AddItem onClose={() => {}} onSave={onSave} />);
  pick(new File(['photo'], 'tee.jpg', { type: 'image/jpeg' }));
  await screen.findByRole('button', { name: 'Use this cutout' });
  click('Use this cutout'); click('Top'); click('Short'); click('Mark points');
  const stage = (await screen.findByAltText('Garment to mark')).parentElement!;
  stage.getBoundingClientRect = () => ({ left: 0, top: 0, width: 300, height: 400 }) as DOMRect;
  for (const [x, y] of [[200, 90], [100, 90], [250, 160], [50, 160], [215, 285], [85, 285]]) {
    fireEvent(stage, new MouseEvent('pointerdown', { bubbles: true, clientX: x, clientY: y }));
    fireEvent(stage, new MouseEvent('pointerup', { bubbles: true }));
  }
  click('Save item');
  await waitFor(() => expect(onSave).toHaveBeenCalled());
  const saved = (await db.loadAll()).items.find(i => i.id === onSave.mock.calls[0][0].id)!;
  expect(saved).toMatchObject({ type: 'top', sleeve: 'short' });
  expect(Object.keys(saved.anchors)).toHaveLength(6);
});

it('refuses a file that is not an image', () => {
  render(<AddItem onClose={() => {}} onSave={vi.fn()} />);
  pick(new File(['x'], 'notes.txt', { type: 'text/plain' }));
  expect(screen.getByRole('alert').textContent).toContain('isn’t an image');
});
