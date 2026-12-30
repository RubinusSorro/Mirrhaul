// All IndexedDB access.
import Dexie, { type Table } from 'dexie';
import { exampleItems } from './exampleItems';
import type { Item, ToBuyEntry } from '../domain/types';

const db = new Dexie('mirrhaul') as Dexie & { items: Table<Item, string>; toBuy: Table<ToBuyEntry, string> };
db.version(1).stores({ items: 'id, type', toBuy: 'id, itemId' });
db.on('populate', tx => { tx.table('items').bulkAdd(exampleItems); }); // example garments, first run only

export const loadAll = async () => ({
  items: (await db.items.toArray()).sort((a, b) => b.createdAt - a.createdAt),
  toBuy: await db.toBuy.toArray(),
});
export const putItem = (i: Item) => db.items.put(i);
export const deleteItem = (id: string) => db.transaction('rw', db.items, db.toBuy, async () => {
  await db.items.delete(id); await db.toBuy.where('itemId').equals(id).delete();
});
export const putToBuy = (e: ToBuyEntry) => db.toBuy.put(e);
export const deleteToBuy = (id: string) => db.toBuy.delete(id);
