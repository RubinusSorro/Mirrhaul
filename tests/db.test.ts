import 'fake-indexeddb/auto';
import { expect, it } from 'vitest';
import * as db from '../src/data/db';

it('seeds the examples once, then adds, edits and deletes with the To-Buy entry', async () => {
  expect((await db.loadAll()).items).toHaveLength(4);
  await db.putItem({ id: 'x', type: 'top', sleeve: 'short', image: new Blob(['img']), anchors: {}, createdAt: 99 });
  await db.putToBuy({ id: 'e', itemId: 'x', createdAt: 1 });
  const added = (await db.loadAll()).items[0];
  expect(added.id).toBe('x'); // newest first
  expect(await added.image.text()).toBe('img');
  await db.putItem({ ...added, name: 'Renamed' });
  expect((await db.loadAll()).items[0].name).toBe('Renamed');
  await db.deleteItem('x');
  const after = await db.loadAll();
  expect(after.items).toHaveLength(4);
  expect(after.toBuy).toHaveLength(0);
});
