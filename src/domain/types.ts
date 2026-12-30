export type ItemType = 'top' | 'pants' | 'jorts';
export type Point = { x: number; y: number }; // 0 to 1, relative to image
export interface Item {
  id: string;
  name?: string;
  type: ItemType;
  sleeve?: 'short' | 'long'; // tops only (approved addition to the TDD)
  image: Blob;
  anchors: Record<string, Point>;
  createdAt: number;
}
export interface ToBuyEntry { id: string; itemId: string; storeUrl?: string; createdAt: number }
export interface Landmark { x: number; y: number; score?: number } // a body joint in video pixels
