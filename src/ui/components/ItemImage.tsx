import { useUrl } from '../hooks/useUrl';
import type { Item } from '../../domain/types';

// An item's photo. Its size comes from the element around it.
export function ItemImage({ item }: { item: Item }) {
  return <img src={useUrl(item.image)} alt="" />;
}
