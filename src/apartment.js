import windowStudy from './window-layout.json' with { type: 'json' };

const ikea = (slug) => `https://www.ikea.com/us/en/p/${slug}/`;
const walmart = (id) => `https://www.walmart.com/ip/${id}`;
const target = (id) => `https://www.target.com/p/-/A-${id}`;

const product = (name, store, price, size, detail, url) => ({ name, store, price, size, detail, url });

export const products = {
  bins: product('Sterilite 28-qt under-bed bin', 'Walmart', '$5.98 each', '23 × 16⅝ × 5⅞ in', 'Buy one first. Check for at least 6⅛ in of rail clearance and a clear pull path past the support legs. Four cost $23.92.', walmart(8870703312)),
  organizer: product('PURRPINGLA hanging organizer', 'IKEA', '$21.99', '8⅝ × 13⅜ × 31½ in', 'Optional inside the closet. Use it for folded clothes if the rod has 9 in of spare width and enough depth behind the closed doors.', ikea('purrpingla-hanging-storage-6-compartments-textile-beige-90612265')),
  stand: product('FITUEYES freestanding TV stand', 'Walmart', '$64.99', '32–65 in TVs · up to 66 lb', 'Verify the TV model, weight, bolt depth, and VESA pattern (100 × 100 to 600 × 400 mm). Confirm base dimensions for the black, no-shelf variant. The model reserves roughly 22 × 15 in.', walmart(5301228788)),
  mount: product('Insignia full-motion TV wall mount', 'Best Buy', '$39.99', '19–55 in TVs · up to 65 lb', 'Proposed for this layout. Confirm VESA 75 × 75 to 400 × 400 mm, TV weight, and a verified wood stud or solid concrete location. Check swivel space and AC airflow.', 'https://www.bestbuy.com/product/insignia-full-motion-tv-wall-mount-for-most-19-55-tvs-up-to-65-lbs-extends-16-black/J2FPJK9WF6'),
  tall: product('STORKLINTA tall 6-drawer dresser', 'IKEA', '$229.99', '27½ × 18⅞ × 47¼ in · 6.8 ft³', 'Anchor as specified. The illustrated position overlaps the closet clearance reserve. Skip this placement.', ikea('storklinta-6-drawer-dresser-white-anchor-unlock-function-10559281')),
  wide: product('STORKLINTA wide 6-drawer dresser', 'IKEA', '$249.99', '55⅛ × 18⅞ × 29½ in · 8.4 ft³', 'Anchor as specified. The dresser needs a new spot for the cube shelf. The shelf position shown conflicts with the closet access reserve.', ikea('storklinta-6-drawer-dresser-white-anchor-unlock-function-60561248')),
  slim: product('STORKLINTA slim 5-drawer dresser', 'IKEA', '$179.99', '15¾ × 18⅞ × 47¼ in · 3.6 ft³', 'Anchor as specified. The oak dresser at the foot restricts the approach. Test the chair and walking path before buying.', ikea('storklinta-5-drawer-dresser-white-anchor-unlock-function-20559285')),
  costway: product('Costway four-drawer dresser', 'Target', '$114.99', '32 × 16 × 30 in', 'Limited upgrade by itself. Most of the storage gain depends on bins fitting under the bed. Check the AC manual, wall anchor, and drawer reach.', target(85349524)),
  media: product('Furinno Classic 43-in TV bench', 'Walmart', '$62.96', '38.7 × 11.7 × 23.7 in', 'Check the TV and any pedestal against the bench rating and top footprint. The tall chest placement paired with this bench conflicts with the closet reserve.', walmart(2277849587)),
  bed: product('Braud queen lift-up storage bed', 'Wayfair', '$219.99 previously shown', '63 × 82.3 × 12.2 in', 'Check the current price for the queen cream variant. Rotate your current bed as a trial. Confirm room at the closet, mattress weight and size, lift access, and interior storage depth.', 'https://www.wayfair.com/furniture/pdp/ebern-designs-braud-upholstered-hydraulic-lift-up-storage-bed-without-headboard-xklz1072.html?piid=106358502%2C112842774'),
  sauder: product('Sauder River Ranch four-drawer chest', 'Target', '$187.99', '31.73 × 17.87 × 42.13 in', 'Metal runners and safety stops. Full usable drawer volume is unverified. Try the rearrangement with furniture you already own and check the door and chair routes.', target(86278969)),
  greenport: product('Greenport five-drawer chest', 'Grain Wood Furniture', '$499.00', '34 × 18 × 51¼ in', 'Solid pine construction. The compact desk layout constrains the route to the bed. Try repositioning the oak before paying for this chest.', 'https://grainwoodfurniture.com/products/greenport-5-drawer-chest'),
  desk: product('ALISENED compact computer desk', 'Walmart', '$62.99 in black', '31½ × 19.7 in footprint', 'One-monitor workstation as shown. Confirm the shelf load rating and usable desktop depth before replacing the standing desk.', walmart(19896157914)),
  tray: product('Threshold grooved wood tray', 'Target', '$30.00', '18 × 12 × 1½ in', 'Keep the coffee table and gather remotes, coasters, and small items in one spot. Clear the tabletop before setting the tray down.', target(94685951)),
  throw: product('PAVILIA knit throw in emerald', 'Target', '$20.09', '50 × 60 in', 'Optional washable accent for the existing sectional. The 3D preview shows it folded over the near seat.', target(89437296)),
  ottoman: product('Better Homes & Gardens hinged storage ottoman', 'Walmart', '$62.00', '30 × 14.7 × 16.5 in', 'Rubberwood frame and legs, gray polyester, and a hinged lid. Walmart lists a 200 lb seat limit. Use the compartment for throws and accessories. Interior volume is unverified.', walmart(5480502212)),
  chairs: product('FRÖSVI folding chair, black', 'IKEA', '$35 each', '17⅜ × 20⅛ × 30⅜ in', 'Preassembled solid beech. IKEA lists $28 each for Family members through Dec 21, 2026, while supply lasts. Try one at each end of the round table so the side routes stay clear. Fold the doorway-side chair between uses.', ikea('froesvi-folding-chair-black-10534318')),
  shelves: product('FRÖSJÖN freestanding over-the-toilet shelf, black', 'IKEA', '$59.99', '25⅝ × 11¾ × 61⅜ in', 'Freestanding powder-coated steel frame standing on the floor with open shelves starting above the toilet tank—no drilling into the blue tile. Confirm leg clearance between the vanity and back wall, shutoff valve access, and tank-lid lift.', ikea('froesjoen-over-the-toilet-shelf-black-60574905')),
  bathCabinet: product('Threshold wood space-saver etagere', 'Target', '$120.00', '24½ × 9¾ × 62½ in · 34 in tank clearance', 'Freestanding floor-standing unit with a two-door closed cabinet above an open lower shelf—no wall mounting required. Inner leg clearance is 19½ in; verify width between the vanity, baseboard heater, and water line before buying.', target(78589305)),
  caddy: product('TISKEN suction shower basket', 'IKEA', '$8.99', '11¼ in long', 'Choose a smooth, nonporous tile or glass spot without grout under the suction cups. IKEA marks this item Last chance. Verify availability before ordering.', ikea('tisken-basket-with-suction-cup-white-40381253')),
  hooks: product('TISKEN suction hooks', 'IKEA', '$4.99 / 2', '1¾ in high', 'Use for lightweight bath items on a smooth compatible surface. Check the listing load limit and actual wall finish before applying.', ikea('tisken-hook-with-suction-cup-white-70381275')),
  cart: product('VESKEN slim bathroom cart', 'IKEA', '$17.99', '21¼ × 7⅛ × 28 in', 'Conditional. Tape out at least 22 × 8 in and check the door, fixture access, and walking space with the door fully open.', ikea('vesken-cart-white-00471222')),
};

export const regions = {
  bedroom: { label: 'Bedroom', initial: 'window-bed', steps: ['Overview', 'Doorway', 'From the bed', 'Desk nook', 'Storage', 'AC wall', 'Closet', 'Overhead'], scan: 'scan' },
  living: { label: 'Living room', initial: 'living-seating', steps: ['Overview', 'Round table', 'Sofa', 'TV wall', 'Windows', 'Coffee table', 'Overhead'], scan: 'living-scan' },
  bath: { label: 'Bathroom', initial: 'bath-shelves', steps: ['Overview', 'Doorway', 'Over the toilet', 'Shower', 'Overhead'], scan: 'bath-scan' },
};

export const closet = { u: 16, v: 77, width: 28, height: 78, reserve: [16, 76, 20, 30] };

const hamper = { name: 'Hamper', mesh: 'Laundry hamper', bounds: [31.6, 96.7, 17, 11.7], type: 'hamper' };
export const pedestal = { name: 'Floor stand', mesh: 'Floor TV stand', bounds: [66.9, 1.3, 21.7, 15], type: 'stand', product: 'stand' };

const BASE_BEDROOM_OVERRIDE = {
  'Desk chair': [32.0, 26.0, 22.1, 19.1],
  'Existing 8-cube shelf': [112.3, 0.5, 15.4, 30.4],
  'Existing fabric drawer tower': [113.5, 31.8, 13.2, 13.5],
  'Laundry hamper': [31.6, 96.7, 17.0, 11.7],
};

export const BEDROOM_LAYOUT_OVERRIDES = {
  current: {
    ...BASE_BEDROOM_OVERRIDE,
    'TV & support': [63.4, 6.8, 34.2, 11.0],
  },
  underbed: {
    ...BASE_BEDROOM_OVERRIDE,
    'TV & support': [63.4, 6.8, 34.2, 11.0],
    'Under-bed bins': [59.3, 48.3, 71.4, 39.2],
  },
  'remove-oak': {
    ...BASE_BEDROOM_OVERRIDE,
    'Under-bed bins': [59.3, 48.3, 71.4, 39.2],
  },
  'add-tall': {
    ...BASE_BEDROOM_OVERRIDE,
    'TV & support': [63.4, 6.8, 34.2, 11.0],
    'IKEA STORKLINTA tall six-drawer': [99.8, 1.3, 27.5, 18.9],
    'Existing 8-cube shelf': [31.8, 77.5, 15.4, 30.4],
    'Laundry hamper': [31.8, 64.5, 17.0, 11.7],
  },
  wide: {
    ...BASE_BEDROOM_OVERRIDE,
    'TV & support': [63.5, 1.5, 32.2, 14.9],
    'Existing 8-cube shelf': [31.8, 77.5, 15.4, 30.4],
    'Laundry hamper': [31.8, 64.5, 17.0, 11.7],
  },
  media: {
    ...BASE_BEDROOM_OVERRIDE,
    'Furinno Classic 43-inch TV stand': [63.2, 1.3, 38.7, 11.7],
    'TV & support': [68.0, 1.3, 29.2, 20.2],
    'IKEA STORKLINTA tall six-drawer': [108.5, 1.3, 18.9, 27.5],
    'Existing 8-cube shelf': [31.8, 77.5, 15.4, 30.4],
    'Laundry hamper': [31.8, 64.5, 17.0, 11.7],
  },
  medium: {
    ...BASE_BEDROOM_OVERRIDE,
    'TV & support': [63.5, 1.5, 32.2, 14.9],
    'Under-bed bins': [59.3, 48.3, 71.4, 39.2],
  },
  split: {
    ...BASE_BEDROOM_OVERRIDE,
    'Existing oak dresser': [31.4, 72.0, 17.0, 36.0],
    'TV & support': [63.5, 1.5, 32.2, 14.9],
    'Laundry hamper': [81.5, 1.5, 17.0, 11.7],
  },
  'storage-bed': {
    'Desk chair': [32.0, 26.0, 22.1, 19.1],
    'Existing 8-cube shelf': [31.6, 77.5, 15.4, 30.4],
    'Existing fabric drawer tower': [48.0, 94.9, 13.5, 13.2],
    'Laundry hamper': [31.6, 64.5, 17.0, 11.7],
  },
  'swap-walls': {
    Bed: [39.4, 0.6, 87.0, 66.6],
    'Sauder River Ranch': [3.0, 1.5, 31.7, 18.3],
    'Existing 8-cube shelf': [3.0, 24.5, 30.4, 15.4],
    'Desk & monitors': [32.0, 84.4, 60.5, 24.0],
    'Desk chair': [95.0, 69.0, 22.1, 19.1],
    'TV & support': [93.5, 91.0, 31.0, 17.4],
    'Existing fabric drawer tower': [94.0, 94.5, 13.5, 13.2],
    'Laundry hamper': [118.5, 70.0, 17.0, 11.7],
  },
  'desk-in-back': {
    Bed: [33.2, 22.8, 66.6, 86.9],
    'Existing fabric drawer tower': [113.0, 2.0, 13.5, 13.2],
    'Laundry hamper': [109.5, 18.5, 17.0, 11.7],
    'Existing 8-cube shelf': [103.5, 42.0, 30.4, 15.4],
    'Desk chair': [108.8, 67.0, 22.1, 19.1],
  },
};

const link = (mesh, id, label) => ({ mesh, id, label });
const bins = link('Under-bed bins', 'bins', 'Under-bed bins');
const organizer = link(null, 'organizer', 'Optional closet organizer');
const stand = link('Floor TV stand', 'stand', 'Freestanding TV stand');
const mount = link('TV & support', 'mount', 'Proposed wall mount');
const tall = link('IKEA STORKLINTA tall six-drawer', 'tall', 'Tall chest');
const previous = 'The Blender images show the earlier study. The interactive layout has the updated hamper, closet and TV details.';

const windowLayout = {
  key: 'window-bed', room: 'bedroom', base: 'current', name: 'Between the windows', group: 'Rearrangements', badge: 'Bed rotated 90°',
  description: 'Center the existing bed’s headboard between the two windows and turn the full desk into the far window nook. Move the oak dresser to the entry-side wall.',
  stats: [['3.9 in', 'Tightest wall margin during the turn'], ['19.4 in', 'Bed frame to desk edge'], ['1.8 in', 'Bed frame to tucked chair'], ['23.2 in', 'At the foot of the bed']],
  note: 'The frame can turn in the cleared model. The chair blocks through-passage on the desk side and can hit the bed when pulled back. The bed enters the closet’s 20 in planning reserve. Test both in place, plus AC airflow and the entry door near the moved dresser.',
  renderKey: 'window-bed', renderNote: 'Blender views of the scan-aligned reconstruction. TV mounting and the remodeled closet-door swing are estimates.',
  shopping: [mount], turn: windowStudy, tvType: 'opposite-wall', tv: windowStudy.tv,
};

const bedroomUpdates = {
  current: { name: 'Current bedroom', description: 'The TV sits on its stand on the oak dresser. The laundry hamper sits at the foot of the bed.', note: 'Use Closet to see the estimated two-panel door swing. Confirm which side it folds toward and how far it projects.', tvType: 'existing' },
  underbed: { badge: 'Start here', description: 'Keep the oak dresser and its TV stand. Add low bins for seasonal clothes and leave the closet approach free of new furniture.', note: 'Buy one bin and check its pull path first. Keep the hamper movable and park it clear of the door when opening the closet.', tvType: 'existing', shopping: [bins, organizer] },
  'remove-oak': { name: 'Remove oak + floor stand', badge: 'Oak-free trial', description: 'Replace the oak with a freestanding TV stand and use low bins under the existing bed. This keeps new cabinets away from the closet.', stats: [['$88.91','Stand + four bins'], ['~22 × 15 in','Modeled stand base'], ['−3.1 to −0.3 ft³','Estimated net storage vs. oak']], note: 'This frees floor area but can reduce clothing storage. Check TV compatibility, the stand base, AC airflow, and bin fit before removing the dresser.', tvType: 'floor', base: 'underbed', renderKey: null, shopping: [stand, bins, organizer] },
  'add-tall': { badge: 'Clear of closet door', description: 'The tall chest fits beside the oak dresser along the window wall, leaving both the closet door and hamper clear.', note: 'Anchor as specified and verify AC airflow along the window wall. Every item clears the open bifold door.', tvType: 'existing', shopping: [tall] },
  wide: { badge: 'Clear of closet door', description: 'A wider dresser adds drawer space along the AC wall while the relocated cube shelf stands clear beside the open closet door.', note: 'Verify AC clearance above the wide dresser and wall-mount spacing before buying.', shopping: [link('IKEA STORKLINTA wide six-drawer', 'wide', 'Wide dresser'), mount] },
  medium: { shopping: [link('Costway JZ10095 four-drawer chest', 'costway', 'Shallow dresser'), bins, mount] },
  media: { badge: 'Clear of closet door', note: 'The rotated tall chest tucks at the window-wall corner while the TV bench and relocated cube shelf clear every door swing.', shopping: [link('Furinno Classic 43-inch TV stand', 'media', 'TV bench'), tall] },
  split: { badge: 'Tight access', note: 'The relocated oak sits just outside the open closet door while leaving room along the foot of the bed.', shopping: [link('IKEA STORKLINTA slim five-drawer', 'slim', 'Slim dresser'), mount] },
  'storage-bed': { badge: 'Test the rotation', tvType: 'floor', renderKey: null, note: 'Trial the bed rotation using your existing frame first; both the relocated cube shelf and hamper clear the open closet door.', shopping: [link('Bed', 'bed', 'Lift-up frame'), stand] },
  'swap-walls': { badge: 'Trial with what you own', note: 'Shifting the desk clear of the open closet door keeps both entry and closet routes passable before buying a replacement chest.', shopping: [link('Sauder River Ranch', 'sauder', 'Walnut chest'), mount] },
  'desk-in-back': { badge: 'Tight access', note: 'Pulling the bed slightly west keeps the compact rear desk, rotated cube shelf, and closet door clear of collisions.', shopping: [link('Grain Wood Furniture Greenport', 'greenport', 'Pine chest'), link('Desk & monitors', 'desk', 'Compact desk'), mount] },
};

const livingCurrent = { key: 'living-current', room: 'living', name: 'Current living room', group: 'Reference', description: 'The sectional faces the solid TV wall, with the windows on the adjacent long wall. The common area also includes the round table by the hall.', stats: [['~113 × 72 in','Sectional footprint'],['~32 in','Round table diameter']], note: 'Footprints are approximate from the scan. Use the TV wall and Round table views to check the corrected orientation.', shopping: [] };
const livingSeating = { key: 'living-seating', room: 'living', name: 'Chairs at the round table', group: 'Dining nook', description: 'Keep the sectional and TV where they are. Add two folding chairs at opposite ends of the existing round table, along the long axis of the hall.', stats: [['~32 in','Existing round table diameter'],['$70','Pair at regular price'],['17⅜ in','Width of one chair']], note: 'Start with one chair. Keep the doorway-side chair folded when it isn’t needed, and tape out the pullback space before setting up both.', shopping: [link('Round-table chairs','chairs','FRÖSVI folding chairs')] };
const livingReset = { key: 'living-reset', room: 'living', name: 'Reset the coffee table', group: 'Small upgrades', badge: 'Start here', description: 'Keep the sectional, table and rug. Give remotes and small items one place to land. Add a throw if you want a change in texture.', stats: [['$30', 'First purchase'], ['$50.09', 'Tray and optional throw'], ['0 in', 'Added floor footprint']], note: 'The tray and folded throw are approximate placements on the captured furniture. Clear the table and the route beside the sectional before adding anything.', shopping: [link('Wood tray', 'tray', 'Coffee-table tray'), link('Knit throw', 'throw', 'Optional knit throw')] };
const livingOttoman = { key: 'living-ottoman', room: 'living', name: 'Trade table for storage', group: 'Furniture swap', description: 'Put a compact, hinged ottoman on the rug in the coffee table’s spot. It stores blankets and doubles as a footrest.', stats: [['$62', 'Ottoman list price'], ['30 × 14.7 in', 'Ottoman footprint']], note: 'Test lid access from the sofa. The padded top is best for feet and a removable tray.', shopping: [link('Storage ottoman','ottoman','Hinged ottoman'), link('Wood tray','tray','Optional removable tray')] };
const bathCurrent = { key: 'bath-current', room: 'bath', name: 'Current bathroom', group: 'Reference', description: 'Blue tile, vanity beside the door, toilet on the same wall, and a curtained shower opposite.', stats: [], note: 'The scan supplies the threshold. The photos establish fixture order and finishes. Interior dimensions are estimates.', shopping: [] };
const bathShelves = { key: 'bath-shelves', room: 'bath', name: 'Open shelves over the toilet', group: 'Floor-standing', badge: 'Recommended', description: 'A freestanding matte-black steel shelf stands on the floor and starts its shelves above the tank—zero drilling into the blue tile.', stats: [['$59.99', 'FRÖSJÖN floor rack'], ['25⅝ in', 'Frame width'], ['61⅜ in', 'Total height']], note: 'Fixture locations follow the photos. Verify floor leg width between the vanity and baseboard heater, water shutoff access, and tank-lid lift before buying.', shopping: [link('Over-toilet shelves','shelves','FRÖSJÖN floor shelf')] };
const bathCabinet = { key: 'bath-cabinet', room: 'bath', name: 'Closed storage above the toilet', group: 'Floor-standing', description: 'A freestanding floor-standing etagere hides toiletries behind two doors above the toilet tank, with an open lower shelf and no tile drilling.', stats: [['$120','Threshold etagere'],['34 in','Floor-to-shelf height'],['24½ in','Frame width']], note: 'Verify leg clearance around the toilet base, baseboard heater, and water line. Doors open above the tank without touching the vanity mirror.', shopping: [link('Floor-standing cabinet','bathCabinet','Threshold space saver')] };
const bathWall = { key: 'bath-wall', room: 'bath', name: 'Shower and towel accessories', group: 'Small upgrades', badge: 'Check the surface', description: 'The shower already has a shelf. Use a suction basket only if you need another place for bottles.', stats: [['$13.98', 'Basket + hook pack'], ['0 in', 'Added floor footprint']], note: 'Choose mounting spots on a compatible smooth surface and check the load limits. The tile joints can interfere with suction.', shopping: [link('Shower basket', 'caddy', 'Shower basket'), link('Suction hooks', 'hooks', 'Suction hooks')] };
const bathCart = { key: 'bath-cart', room: 'bath', name: 'Try a slim cart', group: 'Floor storage', badge: 'Measure first', description: 'A narrow rolling cart could hold towels and refills in an unused slot.', stats: [['$17.99', 'Cart list price'], ['21¼ × 7⅛ in', 'Cart footprint']], note: 'A cart could take useful floor space in this bath. Buy only if the taped footprint clears the door and fixtures.', shopping: [link(null, 'cart', 'Slim cart')] };

function intersects(a, b) {
  return a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
}

export function reviseOptions(source) {
  const baseline = source.find(({ key }) => key === 'current');
  const underbed = source.find(({ key }) => key === 'underbed');
  const [u, v] = windowStudy.path.at(-1);
  const bed = [u-windowStudy.width/2, v-windowStudy.length/2, windowStudy.width, windowStudy.length];
  const positioned = { Bed: bed, Desk: windowStudy.desk, Chair: windowStudy.chair, 'Oak dresser': windowStudy.oak };
  const movedParts = baseline.parts.map((part) => ({ ...part, bounds: positioned[part.name] || part.bounds }));
  movedParts.push({ ...hamper, bounds: windowStudy.hamper });
  const study = {
    ...windowLayout, parts: movedParts,
    sweeps: [[17.8, 3, 12, 36], [99.3, 1, 13, 30.4], [101, 32.6, 11, 13.5]],
  };
  const intro = ['current', 'underbed', 'remove-oak'];
  const ordered = [study, ...intro.map((key) => source.find((p) => p.key === key)), ...source.filter((p) => !intro.includes(p.key))];
  return [...ordered.map((raw) => {
    const update = bedroomUpdates[raw.key];
    const p = { room: 'bedroom', renderKey: raw.key, renderNote: previous, shopping: [], ...raw, ...update };
    if (p.key === 'remove-oak') {
      p.parts = underbed.parts.filter(({ name }) => name !== 'Oak dresser');
      p.sweeps = underbed.sweeps.filter(([u, v]) => u !== 63.1 || v !== 17.8);
    }
    p.parts = [...p.parts, ...(p.turn ? [] : [hamper])].map((part) => ({ ...part }));
    if (p.tvType === 'existing') p.tv = baseline.tv;
    if (p.tvType === 'floor') {
      p.tv = [77.75, 9.4, 43, 34];
      p.parts.push(pedestal);
    }
    const meshMap = {
      Bed: 'Bed', Desk: 'Desk & monitors', Chair: 'Desk chair', Cubes: 'Existing 8-cube shelf',
      'Fabric chest': 'Existing fabric drawer tower', 'Oak dresser': 'Existing oak dresser', Bin: 'Under-bed bins',
      'Tall chest': tall.mesh, 'Slim chest': bedroomUpdates.split.shopping[0].mesh, 'Wide dresser': bedroomUpdates.wide.shopping[0].mesh,
      Costway: bedroomUpdates.medium.shopping[0].mesh, 'TV stand': bedroomUpdates.media.shopping[0].mesh,
      'Drawer chest': p.shopping[0]?.mesh,
    };
    const overrides = BEDROOM_LAYOUT_OVERRIDES[p.key];
    for (const part of p.parts) {
      part.mesh ||= meshMap[part.name];
      if (overrides?.[part.mesh]) part.bounds = [...overrides[part.mesh]];
      part.product = p.shopping.find(({ mesh }) => mesh === part.mesh)?.id;
    }
    p.closetConflicts = p.parts.filter(({ bounds, type }) => !['hamper', 'bin'].includes(type) && intersects(bounds, closet.reserve)).map(({ name }) => name);
    p.hamperConflicts = p.parts.filter(({ bounds, type }) => !['hamper', 'bin'].includes(type) && intersects(bounds, hamper.bounds)).map(({ name }) => name);
    return p;
  }), livingSeating, livingReset, livingOttoman, livingCurrent, bathShelves, bathCabinet, bathCurrent, bathWall, bathCart];
}

export const scanPlace = (x, y, z) => [0.98 * (y - 2.70), 0.98 * (z + 1.23), 0.98 * (x + 2.97)];

export function commonViewpoints(room, aspect) {
  const fit = Math.max(1, 1.12 / aspect);
  const pose = (eye, target, fov) => [scanPlace(...eye), scanPlace(...target), fov];
  if (room === 'living') return [
    pose([.10+4.8*fit, -.35+4.25*fit, .18+5.35*fit], [.39, -.44, -.64], 50),
    pose([.72,.08,.24], [-.30,1.88,-.52], 62),
    pose([.13,-3.08,.22], [1.03,-1.13,-.63], 59),
    pose([-.12,-.93,.12], [.45,-3.34,-.32], 60),
    pose([.76,-.08,.18], [-1.89,.10,-.16], 66),
    pose([-.57,-2.14,.16], [.72,-2.18,-.78], 53),
    pose([.39,-.43,6.55*fit], [.39,-.427,-.84], 52),
  ];
  return [
    pose([1.74-2.20*fit,.82+2.75*fit,-.38+3.10*fit], [1.76,.78,-.44], 45),
    pose([.64,.42,.14], [2.10,.48,-.38], 63),
    pose([.92,.54,.12], [2.02,.26,-.12], 66),
    pose([2.06,.42,.12], [2.06,1.34,-.26], 66),
    pose([1.76,.84,2.85*fit], [1.76,.841,-1.08], 42),
  ];
}

export function bathroomScanViewpoints() {
  const pose = (eye, target, fov) => [scanPlace(...eye), scanPlace(...target), fov];
  return [
    pose([.27,.38,.02],[1.74,.23,-.49],66),
    pose([.65,.37,-.20],[1.50,.36,-.88],65),
    pose([.70,.35,-.10],[1.82,.23,-.62],62),
    pose([.82,.55,-.06],[1.52,.28,-.82],62),
    pose([1.48,.35,2.30],[1.48,.351,-1.05],47),
  ];
}
