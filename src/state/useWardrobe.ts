// The saved items and To-Buy list. Screens change them only through here.
import { useEffect, useState } from 'react';
import * as db from '../data/db';
import type { Item, ToBuyEntry } from '../domain/types';

export function useWardrobe() {
  const [items, setItems] = useState<Item[]>([]);
  const [toBuy, setToBuy] = useState<ToBuyEntry[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  const load = () => {
    setStatus('loading');
    db.loadAll().then(d => { setItems(d.items); setToBuy(d.toBuy); setStatus('ready'); })
      .catch(e => { console.error(e); setStatus('error'); });
  };
  useEffect(() => { load(); navigator.storage?.persist?.(); }, []);

  // Each change is written first, so the screen never shows something that wasn't saved.
  const saveItem = async (item: Item) => {
    await db.putItem(item);
    setItems(x => [item, ...x.filter(i => i.id !== item.id)].sort((a, b) => b.createdAt - a.createdAt));
  };
  const deleteItem = async (id: string) => {
    await db.deleteItem(id);
    setItems(x => x.filter(i => i.id !== id));
    setToBuy(x => x.filter(e => e.itemId !== id));
  };
  const addToBuy = async (itemId: string, storeUrl?: string) => {
    const entry = { id: `${Date.now()}`, itemId, storeUrl, createdAt: Date.now() };
    await db.putToBuy(entry);
    setToBuy(x => [...x, entry]);
  };
  const setStoreUrl = async (id: string, storeUrl?: string) => {
    const next = { ...toBuy.find(e => e.id === id)!, storeUrl };
    await db.putToBuy(next);
    setToBuy(x => x.map(e => e.id === id ? next : e));
  };
  const removeToBuy = async (id: string) => {
    await db.deleteToBuy(id);
    setToBuy(x => x.filter(e => e.id !== id));
  };

  return { items, toBuy, status, load, saveItem, deleteItem, addToBuy, setStoreUrl, removeToBuy };
}
