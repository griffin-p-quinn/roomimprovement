import { bath } from './common-measurements.js';

// The existing fixture's markings come from the resident. Nozzle sampling,
// cone, droplet size and velocity are illustrative, independent of rated GPM.
export const heads = [
  {
    id: 'current', name: 'Symmons 2.5 GPM', price: '$0', mode: 'Narrow jets', tag: 'Current', gpm: 2.5,
    copy: 'Try angling the head down if it swivels. Keep that aim while switching heads to compare the spray patterns.',
    fit: 'A112.18.1 is a plumbing standard shared by many models. The exact Symmons model, pressure and spray are unknown. The 8 cm face and 174 cm height are apartment model estimates.',
    url: 'https://www.symmons.com/download_asset/?id=352SH_3_Installation_Guide', store: 'Example Symmons markings',
    radius: .040, spread: 5, speed: 5.5, streak: .052, count: 42,
  },
  {
    id: 'attune', name: 'Moen Attune', price: '$15.79', mode: 'Full Coverage Light', tag: 'Best value',
    sku: '218W0SRN', gpm: 1.75, store: 'Walmart', ratings: '4.5 / 5 · 144 Walmart ratings',
    url: 'https://www.walmart.com/ip/245059571', asin: 'B09WT5NVH6',
    spec: 'https://assets.moen.com/shared/docs/product-specifications/218w0sp.pdf',
    copy: 'Start with Full Coverage Light. Eight settings let you switch to a stronger rinse without changing heads. Compare the Walmart and Amazon offers for this finish.',
    fit: '4 in face in brushed nickel. Sold and shipped by Walmart. The chrome version has a separate listing price.',
    radius: .0508, spread: 13, speed: 4.25, streak: .026, count: 84,
  },
  {
    id: 'elegante', name: 'Aqua Elegante', price: '$30.95', mode: 'Soothing Mist', tag: 'Best mist',
    sku: 'Massage & Mist · Chrome', gpm: 1.8, store: 'Walmart', ratings: '4.8 / 5 · 22 Walmart ratings',
    url: 'https://www.walmart.com/ip/18402171936',
    spec: 'https://aquaelegante.com/collections/shower-heads',
    copy: 'A swivel ball joint, dedicated mist and a mixed spray make this a good fit for a short stall. Try the mix if mist alone takes too long to rinse shampoo.',
    fit: 'Choose the 1.8 GPM version. Sold by Aqua Elegante on Walmart Marketplace. The listing showed free shipping separately from Walmart+.',
    radius: .052, spread: 18, speed: 3.5, streak: .009, count: 154,
  },
  {
    id: 'mainstays', name: 'Mainstays 3½″', price: '$13.88', mode: 'Full spray', tag: 'Compact',
    sku: '401798099 · Matte black', gpm: 1.8, store: 'Walmart', ratings: '4.6 / 5 · 485 Walmart ratings',
    url: 'https://www.walmart.com/ip/401798099',
    copy: 'Compact six-setting head. Try the full spray. The other settings lean toward power and massage, so I’d favor the Moen for its light setting.',
    fit: 'Sold and shipped by Walmart. No dedicated mist setting listed.',
    radius: .04445, spread: 9, speed: 4.8, streak: .037, count: 62, dark: true,
  },
  {
    id: 'large', name: 'Mainstays 5.8″', price: '$19.97', mode: 'Full spray', tag: 'Large face',
    sku: '430253160 · Chrome', gpm: 1.8, store: 'Walmart', ratings: '4.3 / 5 · 673 Walmart ratings',
    url: 'https://www.walmart.com/ip/430253160',
    copy: 'A larger face for broad coverage. A wide pattern can still catch your eyes in a small stall. Six settings, including full spray, power, massage and pause.',
    fit: 'Sold and shipped by Walmart. Check the larger rim can tilt clear of the wall.',
    radius: .07366, spread: 10, speed: 4.75, streak: .033, count: 98,
  },
  {
    id: 'seven', name: 'Delta 75705', price: '$19.97', mode: 'Full spray', tag: 'Seven sprays',
    sku: '75705', gpm: 1.75, store: 'Walmart', ratings: '4.6 / 5 · 489 Walmart ratings',
    url: 'https://www.walmart.com/ip/5670465020', spec: 'https://www.deltafaucet.com/bathroom/product/75705.html',
    copy: 'Choose full spray for everyday use and shampoo rinse for hair. A flexible choice if the household wants several settings, but there’s no dedicated mist.',
    fit: 'Chrome. Sold and shipped by Walmart. Pause leaves a trickle.',
    radius: .056, spread: 11, speed: 4.75, streak: .035, count: 81,
  },
  {
    id: 'sparkpod', name: 'SparkPod 6″', price: '$24.05*', mode: 'Rainfall', tag: 'Rain',
    sku: 'B074PR4FRT · Chrome', gpm: 1.8, store: 'Amazon',
    url: 'https://www.amazon.com/dp/B074PR4FRT', spec: 'https://manuals.plus/asin/B074PR4FRT',
    tracker: 'https://snipbucks.com/deal/671B3F7F',
    ratings: '4.6 / 5 · 61,694 reviews via SnipBucks',
    copy: 'A wide 6 in disc and swivel for a rainfall pattern. It’s marketed for strong spray, so I’d favor a model with a gentler setting for Pippi.',
    fit: 'Verify the selected seller and 1.8 GPM configuration.',
    radius: .0762, spread: 7, speed: 4.95, streak: .042, count: 103,
  },
  {
    id: 'aquacare', name: 'AquaCare 6″', price: 'Check price', mode: 'Soft Mist', tag: 'Mist option',
    sku: 'HL85010CPABB', gpm: 1.8, store: 'Amazon',
    url: 'https://www.amazon.com/dp/B0CFBMSGF5', spec: 'https://manuals.plus/asin/B0CFBMSGF5',
    copy: 'Six settings including Soft Mist and Wide Rain. Consider this if the 1.8 GPM version costs less than the Aqua Elegante.',
    fit: 'Check the live Amazon price, rating and seller. The specific spray settings come from the model guide.',
    radius: .0762, spread: 16, speed: 3.55, streak: .010, count: 148,
  },
  {
    id: 'forte', name: 'Kohler Forté', price: 'Check price', mode: 'Silk Spray', tag: 'Three sprays',
    sku: '22169-G-CP', gpm: 1.75, store: 'Amazon',
    url: 'https://www.amazon.com/dp/B07MDXF3XG',
    spec: 'https://resources.kohler.com/webassets/kpna/catalog/pdf/en/K-22169-G_spec.pdf',
    tracker: 'https://snipbucks.com/deal/97A1F56E',
    ratings: '4.4 / 5 · 1,116 reviews via SnipBucks',
    copy: 'Silk Spray is a dense rinse. You also get full coverage and a pulsating massage. Worth comparing with the Moen if it’s on sale.',
    fit: 'Look for the 1.75 GPM chrome model. A previous deal appeared around $35. Check the current price before choosing it.',
    radius: .070, spread: 12, speed: 4.1, streak: .019, count: 120,
  },
  {
    id: 'revive', name: 'Waterpik Revive', price: '$43.10', mode: 'Mist', tag: 'Pivot ball',
    sku: 'YAD-733HE', gpm: 1.8, store: 'Home Depot',
    url: 'https://www.homedepot.com/p/338549920',
    spec: 'https://s3.amazonaws.com/cdn.nathosp.com/downloads/Waterpik_YAD73H_SpecSheet.pdf',
    copy: 'Seven spray settings with mist and a metal pivot. More expensive than the Aqua Elegante, with only four reviews on this listing.',
    fit: '4¾ in chrome face. Check the pivot range on your existing arm.',
    radius: .0603, spread: 19, speed: 3.45, streak: .010, count: 152,
  },
  {
    id: 'spectra', name: 'Spectra+ Fixed', price: '$60.99', mode: 'Sensitive', tag: 'Upgrade',
    sku: '9038074.002', gpm: 1.8, store: 'Home Depot', ratings: '4.2 / 5 · 25 Home Depot reviews',
    url: 'https://www.homedepot.com/p/303403934',
    spec: 'https://www.americanstandard-us.com/products/spectra-fixed-7-inch-1-8-gpm-6-8-l-min-fixed-showerhead',
    copy: 'American Standard’s Sensitive setting is a fine, gentle spray. The swivel gives you a second way to avoid a direct blast. Try Drench for rinsing.',
    fit: '7 in chrome face with metal ball joint. Check wall clearance through the desired tilt range.',
    radius: .0889, spread: 13, speed: 3.95, streak: .015, count: 133,
  },
  {
    id: 'hand', handheld: true, name: 'Moen Attune handheld', price: '$24.98', mode: 'Full Coverage Light', tag: 'Best for aiming',
    sku: '218H0', gpm: 1.75, store: 'Walmart',
    url: 'https://www.walmart.com/ip/973782220', spec: 'https://assets.moen.com/shared/docs/product-specifications/218h0sp.pdf',
    copy: 'Hold it below eye level for a directed rinse. A rotating ring selects light coverage, regular coverage, rinse, downpour and two massage settings.',
    fit: 'Chrome, 4 in face, 60 in metal hose and bracket. Check the shower arm thread, caddy and hose path before buying.',
    radius: .0508, spread: 13, speed: 4.25, streak: .026, count: 84,
  },
  {
    id: 'engage', handheld: true, name: 'Moen Engage Magnetix', price: '$35.13', mode: 'Full spray', tag: 'Magnetic dock',
    sku: '26100EP', gpm: 1.75, store: 'Home Depot',
    url: 'https://www.homedepot.com/p/337258794', spec: 'https://www.moen.com/products/26100ep',
    copy: 'Choose this for one-handed magnetic docking. The six settings include full spray and massage. No dedicated mist is listed.',
    fit: 'Chrome with a 60 in hose and included magnetic holder. Check clearance above and behind the shower arm. The magnetic joint is between the handle and dock.',
    radius: .04445, spread: 11, speed: 4.55, streak: .029, count: 69,
  },
  {
    id: 'delta', handheld: true, name: 'Delta FeatherRain', price: '$204.87', mode: 'FeatherRain', tag: 'Soft spray',
    sku: '55913-PR', gpm: 1.75, store: 'Lowe’s',
    url: 'https://www.lowes.com/pd/Delta-Delta-4-Setting-Hand-Shower-with-Wall-Mount-featuring-FeatherRain-Spray-Lumicoat-Chrome/5021414639',
    spec: 'https://media.deltafaucet.com/SpecSheet/DSP-B-55913%20Rev%20A.pdf',
    copy: 'Soft microdroplets for Pippi, full spray for rinsing, plus massage and pause. The adjustable holder is the reason I’d choose this one for a shared shower.',
    fit: 'Wall bracket, 60–82 in hose, 4½ in face. The holder pivots 35° forward to 5° back relative to its mount. Verify the outlet fitting, mounting permission and backing before buying.',
    radius: .057, spread: 14, speed: 3.8, streak: .013, count: 126,
  },
  {
    id: 'waterpik', handheld: true, dark: true, name: 'Waterpik PowerPulse', price: '$69.99', mode: 'Mist', tag: 'Value',
    sku: 'QTL-965MEP', gpm: 1.8, store: 'Home Depot',
    url: 'https://www.homedepot.com/p/338549827',
    spec: 'https://www.homedepot.com/b/Bath-Bathroom-Faucets-Shower-Heads-Handheld-Shower-Heads/Waterpik/Mist/8-Spray/N-5yc1vZbrdjZ1llZ1z0ugydZ1z250pw',
    copy: 'Home Depot lists mist among its eight settings. Try that first and save the massage setting for sore shoulders.',
    fit: 'Matte black. Check the included bracket, connector and tilt range against the existing arm. Confirm the mist setting on the box. Mist may feel cooler than full spray.',
    radius: .0603, spread: 21, speed: 3.3, streak: .008, count: 164,
  },
  {
    id: 'hansgrohe', handheld: true, name: 'Raindance Select S', price: '$313 list', mode: 'PowderRain', tag: 'Premium',
    sku: '04905000', gpm: 1.75, store: 'hansgrohe USA',
    url: 'https://www.hansgrohe-usa.com/articledetail-raindance-select-s-handshower-set-120-3-jet-powderrain-1-75-gpm-04905000',
    copy: 'PowderRain uses fine droplets for a quiet, soft rinse. Switch to Rain for hair or Whirl for a rotating spray. Worth considering if you both like the push-button controls.',
    fit: 'Chrome set with holder, 63 in hose and G ½ connection. Confirm outlet compatibility and holder placement. No evidence that the higher price buys a gentler rinse than Delta.',
    radius: .060, spread: 17, speed: 3.65, streak: .010, count: 148,
  },
];

export const groups = {
  'Top picks': ['hand', 'attune', 'elegante'],
  'Walmart+': ['mainstays', 'attune', 'hand', 'large', 'seven'],
  'Amazon': ['forte', 'sparkpod', 'aquacare', 'attune'],
  'More fixed': ['elegante', 'revive', 'spectra'],
  'Handhelds': ['hand', 'engage', 'waterpik', 'delta', 'hansgrohe'],
};

export function ratedUse(head) {
  return { gallons: head.gpm * 10, reduction: Math.round(100 * (1 - head.gpm / heads[0].gpm)) };
}

export const depth = bath.shower.yEnd - bath.shower.yStart;
export const width = bath.shower.xEnd - bath.shower.xStart;
export const outlet = .155;
export const defaults = { angle: 30, distance: 32, height: 165, mount: 174 };

const radians = angle => angle * Math.PI / 180;
export function point(ray, t) {
  return [ray.x + ray.vx*t, ray.y + ray.vy*t - 4.905*t*t, ray.z + ray.vz*t];
}

// The camera looks through a removed side wall. X runs from the fixture
// toward the curtain, Z across the stall, Y vertically in metres.
export function simulate(head, controls) {
  const aim = radians(controls.angle);
  const face = outlet + controls.distance/100;
  const eye = controls.height/100 - .15;
  const rays = [];
  for (let i = 0; i < head.count; i++) {
    const a = i * 2.39996323; // golden-angle pattern across the disc
    const r = Math.sqrt((i+.5)/head.count);
    const u = r*Math.cos(a), v = r*Math.sin(a);
    const pitch = aim - radians(head.spread)*u;
    const yaw = radians(head.spread)*v;
    const speed = head.speed*(.95+.05*Math.cos(7*i));
    const ray = {
      // Decouple emission timing from the angle used to place each nozzle.
      phase: (Math.sin((i+1)*91.717)*19287.23 % 1 + 1) % 1,
      x: outlet + Math.sin(aim)*u*head.radius*.86,
      y: controls.mount/100 + Math.cos(aim)*u*head.radius*.86,
      z: v*head.radius*.86,
      vx: speed*Math.cos(pitch)*Math.cos(yaw),
      vy: -speed*Math.sin(pitch), vz: speed*Math.cos(pitch)*Math.sin(yaw),
    };
    for (let step=1; step<500; step++) {
      const t = step*.002;
      const [x,y,z] = point(ray,t);
      const skull = ((x-face-.096)/.105)**2 + ((y-eye)/.119)**2 + (z/.101)**2;
      const torso = ((x-face-.102)/.126)**2 + (z/.207)**2;
      if (skull <= 1) ray.hit = y > eye+.079 ? 'hair' : 'face';
      else if (y < eye-.105 && y > .76 && torso <= 1) ray.hit = 'jacket';
      else if (y <= 0 || x>=depth || Math.abs(z)>=width/2) ray.hit = 'stall';
      if (ray.hit) { ray.end = t; break; }
    }
    rays.push(ray);
  }
  return rays;
}
