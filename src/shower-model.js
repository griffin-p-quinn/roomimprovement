import { bath } from './common-measurements.js';

// Only product metadata comes from manufacturers and retailers. Width, cone,
// droplet size and velocity are art direction for a repeatable visual comparison.
export const heads = [
  {
    id: 'current', name: 'Current head', price: '$0', mode: 'Narrow jets', tag: 'Try first',
    copy: 'Start here and tip the spray lower if the head swivels. Keep the same aim when comparing heads. A soft setting can still hit your face.',
    fit: 'The existing head is unidentified. The 8 cm disc and 174 cm outlet height come from the apartment model. Actual angle, pressure and flow are unknown.',
    radius: .040, spread: 5, speed: 5.5, streak: .052, count: 42,
  },
  {
    id: 'delta', name: 'Delta FeatherRain', price: '$204.87', mode: 'FeatherRain', tag: 'Our pick',
    sku: '55913-PR', gpm: 1.75, store: 'Lowe’s',
    url: 'https://www.lowes.com/pd/Delta-Delta-4-Setting-Hand-Shower-with-Wall-Mount-featuring-FeatherRain-Spray-Lumicoat-Chrome/5021414639',
    spec: 'https://media.deltafaucet.com/SpecSheet/DSP-B-55913%20Rev%20A.pdf',
    copy: 'Soft microdroplets for Pippi, full spray for rinsing, plus massage and pause. The adjustable holder is the reason I’d choose this one for a shared shower.',
    fit: 'Wall bracket, 60–82 in hose, 4½ in face. The holder pivots 35° forward to 5° back relative to its mount. Verify the outlet fitting, mounting permission and backing before buying.',
    radius: .057, spread: 14, speed: 3.8, streak: .013, count: 126,
  },
  {
    id: 'waterpik', name: 'Waterpik PowerPulse', price: '$69.99', mode: 'Mist', tag: 'Value',
    sku: 'QTL-965MEP', gpm: 1.8, store: 'Home Depot',
    url: 'https://www.homedepot.com/p/338549827',
    spec: 'https://www.homedepot.com/b/Bath-Bathroom-Faucets-Shower-Heads-Handheld-Shower-Heads/Waterpik/Mist/8-Spray/N-5yc1vZbrdjZ1llZ1z0ugydZ1z250pw',
    copy: 'The least expensive handheld here. Home Depot lists mist among its eight settings. Try that first and save the massage setting for sore shoulders.',
    fit: 'Matte black. Check the included bracket, connector and tilt range against the existing arm. Confirm the mist setting on the box. Mist may feel cooler than full spray.',
    radius: .052, spread: 21, speed: 3.3, streak: .008, count: 164,
  },
  {
    id: 'hansgrohe', name: 'Raindance Select S', price: '$313 list', mode: 'PowderRain', tag: 'Premium',
    sku: '04905000', gpm: 1.75, store: 'hansgrohe USA',
    url: 'https://www.hansgrohe-usa.com/articledetail-raindance-select-s-handshower-set-120-3-jet-powderrain-1-75-gpm-04905000',
    copy: 'PowderRain uses fine droplets for a quiet, soft rinse. Switch to Rain for hair or Whirl for a rotating spray. Worth considering if you both like the push-button controls.',
    fit: 'Chrome set with holder, 63 in hose and G ½ connection. Confirm outlet compatibility and holder placement. No evidence that the higher price buys a gentler rinse than Delta.',
    radius: .060, spread: 17, speed: 3.65, streak: .010, count: 148,
  },
];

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
