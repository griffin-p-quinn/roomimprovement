import { products } from './apartment.js';
import { heads } from './shower-model.js';

// An offer belongs to one retailer and one variant. The installed head has no listing.
export function showerOffer(head, amazon = false) {
  if (amazon && head.asin) {
    return { ...head, id: head.id + '-amazon', store: 'Amazon', url: 'https://www.amazon.com/dp/' + head.asin };
  }
  return head;
}

export const listings = { ...products };
for (const head of heads.slice(1)) {
  for (const offer of head.asin ? [head, showerOffer(head, true)] : [head]) {
    listings[offer.id] = { ...offer, shower: head.id };
  }
}
