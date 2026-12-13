import { products } from './apartment.js';
import { heads } from './shower-model.js';

// An offer belongs to one retailer and one variant. The installed head has no listing.
export function showerOffer(head, amazon = false) {
  if (amazon && head.asin) {
    return { ...head, id: head.id + '-amazon', store: 'Amazon', url: 'https://www.amazon.com/dp/' + head.asin };
  }
  return head;
}

// Optional window treatments are tracked individually, outside furniture totals.
export const windowOffers = {
  portable: { name: 'Hoovy On the Go suction blackout curtain · Black', store: 'Target', url: 'https://www.target.com/p/-/A-92327503' },
  schottis: { name: 'SCHOTTIS blackout pleated blind', store: 'IKEA', url: 'https://www.ikea.com/us/en/p/schottis-black-out-pleated-blind-dark-gray-10431377/' },
  dunflaeta: { name: 'DUNFLÄTA magnetic tie-back', store: 'IKEA', url: 'https://www.ikea.com/us/en/p/dunflaeta-magnetic-curtain-tie-back-off-white-tassel-90620034/' },
  allesin: { name: 'Motorized outside-mount no-drill shade · Beige linen 31 × 64 in', store: 'Allesin', url: 'https://allesin.com/products/allesin-outside-mount-no-drill-motorized-roller-shades?variant=49853495312641' },
  sleepout: { name: 'Portable Blackout 3.0 · Gray', store: 'Sleepout', url: 'https://sleepoutcurtains.com/products/the-sleepout-curtain?variant=46742791323903' },
  blindTilt: { name: 'Blind Tilt · 1 pack', store: 'SwitchBot', url: 'https://us.switch-bot.com/products/switchbot-blind-tilt?variant=44186643857641' },
};

export const extras = {
  closetDouble: { name: 'ClosetMaid adjustable double hang rod · Nickel', store: 'Target', url: 'https://www.target.com/p/-/A-86314161' },
  frameSmall: { name: 'RÖDALM walnut frame · 8 × 10 in', store: 'IKEA', url: 'https://www.ikea.com/us/en/p/roedalm-frame-walnut-effect-90548892/' },
  alfta: { name: 'ALFTA adhesive picture hooks · Two pack', store: 'IKEA', url: 'https://www.ikea.com/us/en/p/alfta-adhesive-hook-for-frame-white-50382841/' },
};
export const listings = { ...products, ...windowOffers, ...extras };
for (const head of heads.slice(1)) {
  for (const offer of head.asin ? [head, showerOffer(head, true)] : [head]) {
    listings[offer.id] = { ...offer, shower: head.id };
  }
}
