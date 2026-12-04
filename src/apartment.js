import windowStudy from './window-layout.json' with { type: 'json' };

const ikea = (slug) => `https://www.ikea.com/us/en/p/${slug}/`;
const walmart = (id) => `https://www.walmart.com/ip/${id}`;
const target = (id) => `https://www.target.com/p/-/A-${id}`;

const product = (name, store, price, size, detail, url) => ({ name, store, price, size, detail, url });

export const products = {
  bins: product('Sterilite 28-qt under-bed bin', 'Walmart', '$5.98 each', '23 × 16⅝ × 5⅞ in', 'Buy one first. Check for at least 6⅛ in of rail clearance and a clear pull path past the support legs. Four cost $23.92.', walmart(8870703312)),
  organizer: product('PURRPINGLA hanging organizer', 'IKEA', '$21.99', '8⅝ × 13⅜ × 31½ in', 'Optional inside the closet. Use it for folded clothes if the rod has 9 in of spare width and enough depth behind the closed doors.', ikea('purrpingla-hanging-storage-6-compartments-textile-beige-90612265')),
  stand: product('FITUEYES swivel floor TV stand', 'Walmart', '$64.99', '21.7 × 15 in base · 32–65 in TVs', 'Freestanding stand with a TV bracket. Confirm your TV’s VESA pattern (100 × 100 to 600 × 400 mm) and 66 lb weight limit. Tape out the base and check the screen and AC with the TV swiveled toward the bed.', walmart(5301228788)),
  bestaFrame: product('IKEA BESTÅ TV unit, black-brown', 'IKEA', '$90.00', '47¼ × 15¾ × 25¼ in', 'Use the 25¼-in-tall TV frame with the doors, hinges and shelves in this layout. IKEA rates the top for up to 35 lb and recommends a TV up to 45 in. Check the actual TV and its feet and follow the cabinet assembly instructions.', ikea('besta-tv-unit-black-brown-50566034')),
  bestaDoors: product('IKEA LAPPVIKEN door, black-brown', 'IKEA', '$20.00 each', '23½ × 25⅛ in', 'Two full-height doors, one on each side. Each door needs a two-hinge pack.', ikea('lappviken-door-black-brown-80291670')),
  bestaHinges: product('IKEA BESTÅ push-open hinges', 'IKEA', '$15.00 per pair', '2 hinges per pack', 'Use two packs for the two doors.', ikea('besta-soft-closing-push-open-hinge-80261258')),
  bestaShelves: product('IKEA BESTÅ shelf, black-brown', 'IKEA', '$15.00 each', '22 × 14⅛ in', 'Use one shelf per side to make four compartments for folded clothes.', ikea('besta-shelf-black-brown-40295528')),
  nysjoen: product('IKEA NYSJÖN high cabinet', 'IKEA', '$119.99', '11¾ × 10⅝ × 74¾ in', 'Shallow closed shelving for folded clothes, linens and small baskets. Confirm the entry door swing and an anchoring point on the short wall beyond the desk.', ikea('nysjoen-high-cabinet-white-20470815')),
  chairs: product('FRÖSVI folding chair, black', 'IKEA', '$35 each', '17⅜ × 20⅛ × 30⅜ in', 'Preassembled solid beech. IKEA lists $28 each for Family members through Dec 21, 2026, while supply lasts. Try one at each end of the round table so the side routes stay clear. Fold the doorway-side chair between uses.', ikea('froesvi-folding-chair-black-10534318')),
  gunde: product('GUNDE folding chair, black', 'IKEA', '$14.99 each', '16⅛ × 17¾ × 30¾ in', 'The smallest footprint in the comparison. The seat is 14⅝ in wide. IKEA Family price is $11.99 each Dec 1–21, 2026, while supplies last.', ikea('gunde-folding-chair-black-00217797')),
  vihals: product('VIHALS folding chair, green', 'IKEA', '$25 each', '16⅞ × 18½ × 31½ in', 'Shaped, wipe-clean seat. Its 17¾-in seat height is about 12 in below your tabletop. IKEA Family price is $20 each Dec 1–21, 2026, while supplies last.', ikea('vihals-folding-chair-green-00592752')),
  upholsteredFrosvi: product('FRÖSVI upholstered folding chair, white/light gray', 'IKEA', '$50 each', '16⅞ × 19¼ × 30¾ in', 'Padded seat and back with a solid beech frame and an 18⅞-in seat height. IKEA Family price is $40 each Dec 1–21, 2026, while supplies last.', ikea('froesvi-folding-chair-white-knisa-light-gray-50534335')),
  paddedChairs: product('Mainstays padded folding chairs, set of two', 'Walmart', '$54.96 per pair', '18½ × 18½ × 30.1 in listed overall size', 'Fabric-padded seats and backs with black steel frames. The listing gives conflicting seat widths and depths, so the cushion shape is based on the product photos. The listed 16-in seat height is about 13½ in below your tabletop.', walmart(14184670404)),
  sandsbergChair: product('SANDSBERG stackable dining chair, black', 'IKEA', '$15 each', '15⅜ × 18½ × 30⅜ in', 'Steel legs and a wipe-clean seat and back. IKEA Family price is $12 each Dec 1–21, 2026, while supplies last.', ikea('sandsberg-chair-black-30605423')),
  haugaChair: product('HAUGA solid pine dining chair, white', 'IKEA', '$45 each', '15¾ × 19¼ × 34¼ in', 'A traditional white ladder-back chair with a 17¾-in seat height. IKEA Family price is $36 each Dec 1–21, 2026, while supplies last.', ikea('hauga-chair-white-10576718')),
  teodoresChair: product('TEODORES stackable dining chair, black', 'IKEA', '$55 each', '18⅛ × 21¼ × 31½ in', 'A shaped, wipe-clean seat on a steel frame. IKEA Family price is $44 each Dec 1–21, 2026, while supplies last.', ikea('teodores-chair-black-80530623')),
  raskog: product('RÅSKOG small utility cart, white', 'IKEA', '$29.99', '15 × 11 × 24 in', 'Use the small size. Three steel trays for cables, headphones and desk supplies. Lock the casters when it is parked.', ikea('raskog-utility-cart-white-00586789')),
  joule: product('GDFStudio Joule storage accent chair, white/walnut', 'Target', '$139.99', '26.6 × 31.9 × 28.3 in', 'White corduroy seat and back, solid wood arms, and a hidden compartment beneath the 15-in-high seat. Target lists a 250 lb capacity.', target(1010831116)),
  kuggis: product('KUGGIS box with bamboo lid', 'IKEA', '$19.99 each', '10¼ × 13¾ × 6 in', 'Measure one cubby’s clear opening and depth. Use the boxes for cables, controllers and remotes, and leave ventilated space for powered electronics.', ikea('kuggis-box-with-lid-white-bamboo-s39561288')),
  tiskenBasket: product('TISKEN suction shower basket', 'IKEA', '$8.99', '11 × 6¾ × 6¾ in', 'Mount inside the shower on flat, smooth tile. Keep suction cups off grout lines and follow IKEA’s load limit.', ikea('tisken-basket-with-suction-cup-white-40381253')),
  tiskenHooks: product('TISKEN suction hooks', 'IKEA', '$4.99 per pair', '2 hooks', 'For a light washcloth or hand towel on smooth wall tile near the vanity.', ikea('tisken-hook-with-suction-cup-white-70381275')),
  enudden: product('ENUDDEN over-door towel hooks', 'IKEA', '$9.99', '13¾ × 5⅛ in · 1½-in door thickness', 'Slip the rack over the bathroom door for hand towels and a robe. Confirm the thickness and top gap, then check the door fully closes and opens with towels on the hooks.', ikea('enudden-hanger-for-door-white-60251665')),
  bambooOtt: product('Costway Bamboo Louvered Over-the-Toilet Cabinet', 'Target', '$79.99', '24½ × 9 × 67 in', 'Bamboo cabinet with louvered doors and an open shelf. Check the tank lid, shutoff and anchor location against the assembly instructions.', target(87512284)),
  slattedOtt: product('Beachcrest Home Doniphan White Slatted Cabinet', 'Wayfair', '$72.99', '22.4 × 7.4 × 66.9 in', 'A shallow freestanding cabinet with slatted doors and a tip-over restraint. Measure tank height and check access to the water shutoff.', 'https://www.wayfair.com/storage-organization/pdp/beachcrest-home-doniphan-216-w-x-67-h-x-74-d-free-standing-over-the-toilet-storage-w003072642.html?piid=497039139'),
  froesjoen: product('IKEA FRÖSJÖN over-the-toilet shelves', 'IKEA', '$59.99', '25⅝ × 11¾ × 61⅜ in', 'Three open steel shelves. Confirm tank and shutoff clearance and follow the wall anchoring instructions.', ikea('froesjoen-over-the-toilet-shelf-black-60574905')),
  storklintaDark: product('IKEA STORKLINTA 6-Drawer Tall Dresser, Dark Oak', 'IKEA', '$249.99', '27½ × 18⅞ × 47¼ in · 6.8 ft³', 'Dark brown oak-effect 6-drawer chest delivering more storage (6.8 ft³) than the current oak dresser in 8½ in less width, staying completely clear of the AC unit and desk.', ikea('storklinta-6-drawer-dresser-dark-brown-oak-effect-anchor-unlock-function-70559278')),
  brimnesWardrobe: product('IKEA BRIMNES 2-Door Wardrobe, Black', 'IKEA', '$199.99', '30¾ × 19⅝ × 74¾ in', 'Adds a clothes rail and shelf. Check door swing and an anchor point in the alcove before ordering.', ikea('brimnes-wardrobe-with-2-doors-black-40576137')),
  arcLamp: product('Brightech Logan Brass & Marble Arc Lamp', 'Target', '$149.99', '44 × 17 × 76 in', 'Heavy black marble base tucks beside the sectional while its antiqued brass arc suspends a 17 in drum shade overhead.', 'https://www.target.com/p/brightech-logan-mid-century-includes-led-light-bulb-marble-base-arc-floor-lamp-antiqued-brass/-/A-92357045'),
  stallShoe: product('IKEA STÄLL 4-Compartment Oak Shoe Cabinet', 'IKEA', '$179.99', '37¾ × 6¾ × 35⅜ in', 'Ultra-shallow 6¾ in oak veneer cabinet hugs the entry wall and conceals shoes behind grain-matched tilt drawers.', ikea('stall-shoe-cabinet-with-4-compartments-oak-veneer-40530229')),
  swivelChair: product('Studio McGee Cream & Brass Swivel Chair', 'Target', '$380.00', '29¼ × 27¼ × 29½ in', 'Compact 360° barrel swivel chair in textured cream upholstery with an antique brass plinth base.', 'https://www.target.com/p/upholstered-swivel-accent-chair-with-antique-brass-base-cream-threshold-designed-with-studio-mcgee/-/A-94921713'),
  sofaConsole: product('Plank+Beam Contour 46" Walnut Sofa Console', 'Plank+Beam', '$199.00', '46¼ × 12 × 32 in', 'Walnut-stained solid pine with curved corners. Fits behind the exposed side of the sectional in the model.', 'https://plankandbeam.com/products/contour-console-table-46?variant=43977084436642'),
  billyWalnut: product('IKEA BILLY Bookcase, Brown Walnut', 'IKEA', '$89.00', '31½ × 11 × 79½ in', 'A tall walnut-effect bookcase for books, decor, and greenery in the alcove between the entry door and the cube organizer.', ikea('billy-bookcase-brown-walnut-effect-50508652')),
  crosleyLiam: product('Crosley Liam Walnut Record Player Stand', 'Crosley', '$249.00', '28 × 15¾ × 36¼ in', 'Walnut-finish stand with a turntable surface, an open component shelf and storage for up to 120 records.', 'https://www.crosleyradio.com/products/liam-record-player-stand-cf1125'),
};

export const regions = {
  bedroom: { label: 'Bedroom', initial: 'bedroom-add-cabinet', steps: ['Overview', 'Doorway', 'From the bed', 'Desk nook', 'Storage', 'AC wall', 'Closet', 'Overhead'], scan: 'scan' },
  living: { label: 'Living room', initial: 'living-feng-shui', steps: ['Overview', 'Round table', 'Sofa', 'TV wall', 'Windows', 'Coffee table', 'Overhead'], scan: 'living-scan' },
  bath: { label: 'Bathroom', initial: 'bath-bamboo', steps: ['Overview', 'Doorway', 'Over the toilet', 'Shower', 'Overhead'], scan: 'bath-scan' },
};

export const closet = { u: 16, v: 77, width: 28, height: 78, reserve: [16, 76, 20, 30] };

const hamper = { name: 'Hamper', mesh: 'Laundry hamper', bounds: [31.6, 96.7, 17, 11.7], type: 'hamper' };

const pcTower = { name: 'PC tower', mesh: 'Gaming PC tower', bounds: [0.8, 3.2, 9.2, 19.2], type: 'desk' };

export const BEDSIDE_DRAWER = { name: 'Existing fabric drawer tower', width: 12, depth: 13.23 };
const bedsideDrawerBounds = (u, midV) => [u, midV - BEDSIDE_DRAWER.width / 2, BEDSIDE_DRAWER.depth, BEDSIDE_DRAWER.width];
const currentBedsideDrawer = bedsideDrawerBounds(113.5, 38.55);
const rightWallBedsideDrawer = bedsideDrawerBounds(113.5, 7.75);
const windowBedsideDrawer = bedsideDrawerBounds(113.77, 39.35);
const bedsideDrawerSweep = ([u, v, , width], travel = 14) => [u - travel, v, travel, width];

const BASE_BEDROOM_OVERRIDE = {
  'Gaming PC tower': [0.8, 3.2, 9.2, 19.2],
  'Desk & monitors': [10.8, 1.0, 49.5, 24.0],
  'Desk chair': [30.1, 17.6, 26.0, 24.4],
  'Existing 8-cube shelf': [112.3, 0.5, 15.4, 30.4],
  [BEDSIDE_DRAWER.name]: currentBedsideDrawer,
  'Laundry hamper': [31.6, 96.7, 17.0, 11.7],
};

export const FLOOR_STAND_SIZE = [21.7, 15];
export const TV_STORAGE = { name: 'BESTÅ TV storage', bounds: [51.3, 1.3, 47.25, 16.5], height: 25.25 };
export const NARROW_STORAGE = { name: 'NYSJÖN tall cabinet', bounds: [0.7, 27.65, 10.625, 11.75], height: 74.75 };
export const DESK_CART = { name: 'RÅSKOG small cart', bounds: [.7, 26.2, 11, 15], height: 24 };
export const RIGHT_WALL_BED = [68.5, 27, 59, 82.4];
const RIGHT_WALL_TV = [1.7, 6.8, 34.2, 11];
const BEDROOM_FLOOR_TV = [72.3, 8, 47, 33];
const existingTvBounds = {
  ...BASE_BEDROOM_OVERRIDE,
  'TV & support': [63.4, 6.8, 34.2, 11.0],
};
const footShelfBounds = {
  ...BASE_BEDROOM_OVERRIDE,
  'Desk chair': [30.1, 14.0, 26.0, 24.4],
  'Existing 8-cube shelf': [33.5, 51.0, 15.4, 58.0],
  'Laundry hamper': [1.0, 26.0, 17.0, 11.7],
  'Under-bed bins': [59.3, 48.3, 71.4, 39.2],
};
const uprightFootBounds = {
  ...footShelfBounds,
  'Desk chair': [30.1, 15.0, 26.0, 24.4],
  'Existing 8-cube shelf': [33.5, 78.5, 15.4, 30.4],
};

export const BEDROOM_LAYOUT_OVERRIDES = {
  current: existingTvBounds,
  'window-bed': { [BEDSIDE_DRAWER.name]: windowBedsideDrawer },
  underbed: { ...existingTvBounds, 'Under-bed bins': footShelfBounds['Under-bed bins'] },
  'bedroom-add-cabinet': { ...existingTvBounds, [NARROW_STORAGE.name]: NARROW_STORAGE.bounds },
  'bedroom-cart': { ...existingTvBounds, [DESK_CART.name]: DESK_CART.bounds },
  'bedroom-cube-lids': existingTvBounds,
  'bedroom-right-wall': {
    ...existingTvBounds,
    Bed: RIGHT_WALL_BED,
    'Desk & monitors': [39, 1, 49.5, 24],
    'Desk chair': [38.2, 17.6, 26, 24.4],
    'Gaming PC tower': [90, 2.9, 9.34, 19.38],
    'Existing oak dresser': [1.4, 1.3, 36, 16.5],
    'TV & support': RIGHT_WALL_TV,
    'Existing 8-cube shelf': [37.6, 93.2, 30.4, 15.4],
    [BEDSIDE_DRAWER.name]: rightWallBedsideDrawer,
    'Laundry hamper': [32, 46, 11.7, 17],
  },
  'bedroom-cube-media': {
    ...BASE_BEDROOM_OVERRIDE,
    'Desk & monitors': [0.5, 1, 49.5, 24],
    'Gaming PC tower': [14, 2.9, 9.34, 19.38],
    'Desk chair': [27, 16, 26.16, 24.42],
    'TV & support': [53.6, 5.5, 34.14, 10.98],
    [TV_STORAGE.name]: TV_STORAGE.bounds,
  },
  'bedroom-cube-trial': { ...footShelfBounds, 'TV & support': existingTvBounds['TV & support'] },
  'dresser-storklinta': {
    ...uprightFootBounds,
    'IKEA STORKLINTA 6-Drawer Dark': [108.5, 1.3, 18.875, 27.5],
  },
  'bedroom-wardrobe': {
    ...uprightFootBounds,
    'IKEA BRIMNES 2-Door Wardrobe': [108.0, 0.5, 19.625, 30.75],
  },
};

export const BEDROOM_LAYOUT_YAWS = {
  'dresser-storklinta': { 'IKEA STORKLINTA 6-Drawer Dark': -90 },
  'bedroom-right-wall': { Bed: -90, 'Existing 8-cube shelf': -90 },
};

const link = (mesh, id, label) => ({ mesh, id, label });
const bins = link('Under-bed bins', 'bins', 'Under-bed bins');
const floorStand = link('Floor TV stand', 'stand', 'FITUEYES swivel floor TV stand');
const previous = 'The Blender images show the earlier study. The interactive layout has the updated hamper, closet and TV details.';

const fs = (verdict, command, elements, wins, cures) => ({ verdict, command, elements, wins, cures });

const windowLayout = {
  key: 'window-bed', room: 'bedroom', base: 'current', name: 'Between the windows', group: 'Rearrangements', badge: 'Bed turn',
  description: 'Center the existing bed’s headboard between the two North windows and turn the full desk into the far window nook. Move the oak dresser to the West entry wall.',
  stats: [['3.9 in', 'Tightest wall margin during the turn'], ['19.4 in', 'Bed frame to desk edge'], ['1.8 in', 'Bed frame to tucked chair'], ['23.2 in', 'At the foot of the bed']],
  note: 'Turning the bed onto the window wall puts the AC above the pillows, leaves 1.8 in beside the tucked chair, and brings the bed into the closet’s 20 in planning reserve.',
  renderKey: null, customGlyph: true, renderNote: 'Live 3D reconstruction with a floor stand.',
  shopping: [floorStand], turn: windowStudy, tvType: 'floor', tv: [66, 99.4, 47, 180, 180],
  fengShui: fs(
    'Pulls pillows off the auspicious due-East Wood wall (Zhen) onto the cool North window + AC wall (Kan) while turning the desk chair back directly toward the West doorway.',
    'Weak Command Position · Back of TITAN chair faces doorway & AC draft hangs above pillows.',
    [
      { name: 'Wood', state: 'Balanced' },
      { name: 'Fire', state: 'Low' },
      { name: 'Earth', state: 'Moderate' },
      { name: 'Metal', state: 'Strong' },
      { name: 'Water', state: 'Excess' },
    ],
    ['Clean West entry wall line with relocated oak dresser', 'Direct center sightline to South-wall TV'],
    ['Draw blackout curtains behind headboard every night', 'Add a small convex monitor mirror to see the entry door']
  ),
};

const bedroomUpdates = {
  current: {
    name: 'Current bedroom',
    badge: 'Baseline',
    description: 'Your headboard points roughly east, based on your reading. The wall directions in this study use that orientation.',
    note: 'The bedside fabric drawers are modeled at about 12 in wide. The oak drawers are estimated at 4–5.4 ft³. The cube shelf and space under the bed also count toward existing storage.',
    tvType: 'existing',
    fengShui: fs(
      'True-compass win: sleeping head due East feeds health/growth (Zhen Wood) while North windows give monitors soft, glare-free daylight. Held back by the 58" vertical cube corner and cool North-wall lack of warm light.',
      'Good Bed Flow · Head due East toward South/North solid flank; left monitor mirror covers West door.',
      [
        { name: 'Wood', state: 'Strong East' },
        { name: 'Fire', state: 'Low South' },
        { name: 'Earth', state: 'Low' },
        { name: 'Metal', state: 'Strong' },
        { name: 'Water', state: 'Strong North' },
      ],
      ['East-facing headboard and a diagonal view toward the entry', 'The window wall gives the desk daylight', 'Oatmeal blackout drapes + lidded bamboo hamper + pothos already cure key Qi leaks'],
      ['Keep the opening to the closet clear', 'Use warm evening lighting near the desk']
    ),
  },
};

const footShelfSweeps = [[21, 51, 12.5, 58], bedsideDrawerSweep(currentBedsideDrawer)];
const uprightFootSweeps = [[21, 78.5, 12.5, 30.4], footShelfSweeps[1]];
const existingStorageSweeps = [[63.1, 17.8, 36, 12], [99.8, .5, 12.5, 30.4], footShelfSweeps[1]];

const bedroomProposals = [
  {
    key: 'bedroom-right-wall', base: 'current', name: 'Headboard on the right wall', group: 'Rearrangements', badge: 'Keeps all existing storage',
    description: 'Turn the bed 90° so the headboard meets the long wall on your right as you enter. Move the oak dresser and TV together to the left end of the window wall. Slide the desk along that wall and move the cube shelf, fabric drawers and hamper.',
    stats: [['~25 in', 'Left bedside aisle beside the hamper'], ['~2 in', 'Foot of the bed to the desk where they overlap'], ['$0', 'Reuses the existing bed, storage and TV feet']],
    sweeps: [[1.4, 17.8, 36, 14], [37.6, 80.7, 30.4, 12.5], bedsideDrawerSweep(rightWallBedsideDrawer)],
    note: 'Use the left side to reach the bed. Tuck the duvet at the foot and by the cube shelf. The 2-in gap to the desk is too small to pass through, and the TV sits off-center from the pillows.',
    tvType: 'existing', customTv: [18.8, 11, 49, 0], shopping: [],
    fengShui: fs(
      'The headboard rests against the solid wall, roughly south. The entry stays visible from the open side of the bed.',
      'The left bedside aisle links the door, closet and desk.',
      [{ name: 'Wood', state: 'Oak storage' }, { name: 'Fire', state: 'South headboard' }, { name: 'Earth', state: 'Solid wall' }, { name: 'Metal', state: 'Desk frame' }, { name: 'Water', state: 'Window side' }],
      ['Keeps the bed clear of the air conditioner above the windows', 'Keeps the oak dresser, eight cubes and fabric drawers'],
      ['Keep the closet approach and the left side of the bed clear']
    ),
  },
  {
    key: 'bedroom-add-cabinet', base: 'current', name: 'Keep the TV and add slim closed storage', group: 'Dressers', badge: 'Adds storage without replacing furniture',
    description: 'Keep the oak dresser, TV, cube shelf and fabric drawers. Add a 10⅝-in-deep closed cabinet along the short wall beside the desk.',
    stats: [['+3–3½ ft³', 'Estimated new shelf space'], ['$119.99', 'Tall cabinet'], ['10⅝ in', 'Depth off the wall']],
    sweeps: [...existingStorageSweeps, [11.325, 27.65, 11.75, 11.75]],
    note: 'Tape out the cabinet with the entry door wide open. Roll the chair normally and test the cabinet door. Check that there is a suitable anchoring point and that your folded items fit the shallow shelves.',
    tvType: 'existing', shopping: [link(NARROW_STORAGE.name, 'nysjoen', 'NYSJÖN tall cabinet')],
    fengShui: bedroomUpdates.current.fengShui,
  },
  {
    key: 'underbed', base: 'underbed', name: 'Keep the TV setup + under-bed bins', group: 'Creative', badge: 'Keep the TV as is',
    description: 'Leave the TV, oak dresser and cube shelf where they are. Add up to four low bins for clothes you use less often.',
    stats: [['+2.3–3.7 ft³', 'Estimated gain if there is room for four bins'], ['$23.92', 'Four bins'], ['6⅛ in', 'Suggested rail clearance']],
    note: 'Try one bin first to check the rail, support legs and storage already under the bed. These are easiest to use for seasonal clothes or spare bedding.',
    tvType: 'existing', shopping: [bins],
    fengShui: bedroomUpdates.current.fengShui,
  },
  {
    key: 'bedroom-cart', base: 'current', name: 'Rolling storage beside the desk', group: 'Creative', badge: 'Three trays in an 11-in depth',
    description: 'Park the small RÅSKOG against the short wall between the desk and the doorway. Use it for headphones, cables and desk supplies so the dresser stays available for clothes.',
    stats: [['$29.99', 'Small RÅSKOG'], ['11 × 15 in', 'Parked footprint'], ['3', 'Open trays']],
    sweeps: existingStorageSweeps,
    note: 'The cart parks just above the door swing in the plan. Check where your door stop and trim actually land, then roll the cart out to reach the lower trays.',
    tvType: 'existing', shopping: [link(DESK_CART.name, 'raskog', 'Small RÅSKOG utility cart')],
    fengShui: bedroomUpdates.current.fengShui,
  },
  {
    key: 'bedroom-cube-lids', base: 'current', name: 'Lidded storage in the bedroom cubes', group: 'Creative', badge: 'Uses two open cubes',
    description: 'Fill the two open cubbies in your organizer with shallow white boxes and bamboo lids. Use them for belts, small folded items and accessories you want to keep out of sight.',
    stats: [['$39.98', 'Two KUGGIS boxes with lids'], ['10¼ × 13¾ × 6 in', 'Each box'], ['0 in', 'Added floor depth']],
    sweeps: existingStorageSweeps,
    note: 'Measure the inside of one cubby. Pull the box forward to lift the lid. The six existing fabric bins stay in use.',
    tvType: 'existing', shopping: [link(null, 'kuggis', 'KUGGIS lidded boxes')],
    fengShui: bedroomUpdates.current.fengShui,
  },
  {
    key: 'bedroom-cube-media', base: 'current', name: 'TV cabinet with closed clothes storage', group: 'Dressers', badge: 'TV and folded clothes share one footprint',
    description: 'Replace the oak dresser with a low, two-door BESTÅ TV unit. Reuse the TV’s current feet. Shift the full desk about 10 in left and tuck the PC beneath it. The cubes and fabric drawers stay in place.',
    stats: [['+1.6–3.5 ft³', 'Estimated net closed storage if shelves hold clothes'], ['$190', 'TV frame, two doors, two hinge packs and two shelves'], ['~7 in', 'Modeled gap from cabinet top to lower AC intake']],
    sweeps: [[51.3, 17.8, 47.25, 23.5], ...existingStorageSweeps.slice(1)],
    note: 'Closed shelf space is estimated at 7–7½ ft³ before electronics. Roll the chair slightly back and then left to open the cabinet doors. Tape the footprints and check the TV’s weight and feet, AC airflow and PC vents.',
    tvType: 'existing', customTv: [70.67, 10.99, 36.2, 10], tvSurface: TV_STORAGE.height, replacesOak: true,
    shopping: [link(TV_STORAGE.name, 'bestaFrame', 'BESTÅ tall TV frame'), link(null, 'bestaDoors', '2 × LAPPVIKEN doors'), link(null, 'bestaHinges', '2 × BESTÅ hinge packs'), link(null, 'bestaShelves', '2 × BESTÅ shelves')],
    fengShui: fs(
      'A low cabinet gives the TV and clothes one place along the window wall.',
      'The bed and desk keep their current orientation.',
      [{ name: 'Wood', state: 'Balanced' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Grounded' }, { name: 'Metal', state: 'Strong' }, { name: 'Water', state: 'Balanced' }],
      ['Keeps the two existing organizers', 'The TV sits on the clothes cabinet'],
      ['Check that the TV clears the edge of your monitor and the AC']
    ),
  },
  {
    key: 'dresser-storklinta', base: 'current', name: 'STORKLINTA 6-drawer + floor TV stand', group: 'Dressers', badge: 'Closet access needs a fit check',
    description: 'Set the TV on a floor stand where the oak dresser was. Turn the 27½-in STORKLINTA to face into the room from the corner and place the cube shelf upright at the foot of the bed.',
    stats: [['+1.4–2.8 ft³', 'Estimated net drawer gain after removing oak'], ['$314.98', 'Dresser and floor stand'], ['10⅞ in', 'Published drawer pull-out']],
    sweeps: [...uprightFootSweeps, [97.6, 1.3, 10.875, 27.5]],
    note: 'The upright shelf leaves a route to the bed, but the model still flags the closet approach as blocked. Test the shelf with the closet open before committing to this layout.',
    tvType: 'floor', tv: BEDROOM_FLOOR_TV, replacesOak: true,
    shopping: [link('IKEA STORKLINTA 6-Drawer Dark', 'storklintaDark', 'STORKLINTA tall dark oak chest'), floorStand],
    fengShui: fs(
      'The taller chest sits beside the window instead of between the desk and bed.',
      'Drawers face the bedroom aisle.',
      [{ name: 'Wood', state: 'Strong' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Grounded' }, { name: 'Metal', state: 'Balanced' }, { name: 'Water', state: 'Balanced' }],
      ['Keeps the bed and standing desk in place', 'Adds six closed drawers and keeps all eight cubes'],
      ['Leave space to stand in front of an open drawer', 'Check access to the AC and closet']
    ),
  },
  {
    key: 'bedroom-wardrobe', base: 'underbed', name: 'BRIMNES wardrobe + floor TV stand', group: 'Creative', badge: 'Trades drawers for hanging space',
    description: 'Replace the oak dresser with a BRIMNES clothes rail and shelf in the corner. Move the upright cube shelf to the foot of the bed and use it with under-bed bins for folded clothes.',
    stats: [['−4–5.4 ft³', 'Estimated drawer storage removed'], ['+1 rail', 'New hanging space'], ['$288.90', 'Wardrobe, floor stand and four bins']],
    sweeps: [...uprightFootSweeps, [92.6, 0.5, 15.4, 30.75]],
    note: 'The model still flags the closet approach beside the upright cube shelf as blocked. Check the closet access, wardrobe door swing and anchor point before committing to this layout.',
    tvType: 'floor', tv: BEDROOM_FLOOR_TV, replacesOak: true,
    shopping: [link('IKEA BRIMNES 2-Door Wardrobe', 'brimnesWardrobe', 'BRIMNES 2-door wardrobe'), floorStand, bins],
    fengShui: fs(
      'Closed hanging storage concentrates clothing in one corner and leaves the TV freestanding.',
      'Wardrobe doors face the bedroom aisle.',
      [{ name: 'Wood', state: 'Structured' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Grounded' }, { name: 'Metal', state: 'Strong' }, { name: 'Water', state: 'Balanced' }],
      ['Adds a second clothes rail and a shelf', 'Keeps the bed, desk and existing cube organizer'],
      ['Check how much folded storage you need', 'Leave room to stand in front of the wardrobe doors']
    ),
  },
  {
    key: 'bedroom-cube-trial', base: 'underbed', name: 'Horizontal cube shelf at the foot', group: 'Rearrangements', badge: 'Tight entry route',
    description: 'Compare the cube shelf on its side at the foot of the bed. Its 58-in length extends across the normal approach from the door.',
    stats: [['58 in', 'Shelf length'], ['30.4 in', 'Shelf height on its side']],
    sweeps: [existingStorageSweeps[0], ...footShelfSweeps],
    note: 'This position blocks the modeled route to the bed even after pulling the chair back. Try the upright placement in the dresser and wardrobe options to free the approach.',
    tvType: 'existing', horizontalCube: true, shopping: [bins],
    fengShui: bedroomUpdates.current.fengShui,
  },
];

const livingFengShui = {
  key: 'living-feng-shui',
  room: 'living',
  name: 'Complete creative lounge',
  group: 'Feng Shui',
  badge: 'Feng Shui Pick',
  description: 'Keep the sectional, coffee table, and TV on its cube organizer. Add a walnut console behind the sofa, an overhead brass arc lamp, a cream swivel chair, a walnut record stand, and a STÄLL shoe cabinet.',
  stats: [['$1,157.98', '5 furniture and lighting additions'], ['0 removed', 'Keeps existing furniture'], ['5 elements', 'Wood · Fire · Earth · Metal · Water']],
  note: 'The record stand goes in the alcove to the left of the TV organizer.',
  shopping: [
    link('Walnut sofa console table', 'sofaConsole', 'Plank+Beam 46" sofa console'),
    link('Brass arc floor lamp', 'arcLamp', 'Brightech Logan arc lamp'),
    link('Cream swivel chair', 'swivelChair', 'Studio McGee swivel chair'),
    link('Walnut vinyl record stand', 'crosleyLiam', 'Crosley Liam record stand'),
    link('STÄLL oak shoe cabinet', 'stallShoe', 'IKEA STÄLL oak shoe cabinet'),
  ],
  fengShui: fs(
    'Gives the floating sectional solid waist-level walnut backing, anchors the west arm with a U-shaped conversation bowl, and cleans the entry Ming Tang.',
    'Complete Conversation Embrace · Behind-sofa console shields exposed couch back while arc lamp brings sky-high Fire energy.',
    [
      { name: 'Wood', state: 'Strong' },
      { name: 'Fire', state: 'Restored' },
      { name: 'Earth', state: 'Strong' },
      { name: 'Metal', state: 'Balanced' },
      { name: 'Water', state: 'Balanced' },
    ],
    ['Plank+Beam walnut console behind sofa cures the unbacked hallway edge', 'Brass arc lamp + swivel chair complete a welcoming U-shaped social circle', 'STÄLL oak cabinet hides entry shoes at just 6¾ in depth'],
    ['Raise middle window blind to match flanking windows for balanced Yang light', 'Store folding dining chairs in hall coat closet between guests']
  ),
};

const livingReadingLounge = {
  key: 'living-reading-lounge',
  room: 'living',
  name: 'Bookcase + console + arc lamp',
  group: 'Creative add-ons',
  badge: '$438',
  description: 'Keep the coffee table and TV on its cube organizer. Add a tall walnut BILLY bookcase in the alcove, a console with a table lamp behind the sofa, and a brass arc floor lamp.',
  stats: [['$437.99', '3-piece creative bundle'], ['79½ in', 'Tall walnut bookcase'], ['32 in', 'Flush sofa console height']],
  note: 'The bookcase uses the wall pocket between the entry door and the TV organizer.',
  shopping: [
    link('BILLY walnut bookcase', 'billyWalnut', 'IKEA BILLY brown walnut'),
    link('Walnut sofa console table', 'sofaConsole', 'Plank+Beam 46" sofa console'),
    link('Brass arc floor lamp', 'arcLamp', 'Brightech Logan arc lamp'),
  ],
  fengShui: fs(
    'Vertical Wood energy from the walnut BILLY bookcase lifts energy in the dark entry corner while double lighting cures the Fire deficit.',
    'Protected Couch Back + Lit Corner · Dual walnut pieces tie the green sectional to natural oak flooring.',
    [
      { name: 'Wood', state: 'Strong' },
      { name: 'Fire', state: 'Strong' },
      { name: 'Earth', state: 'Moderate' },
      { name: 'Metal', state: 'Balanced' },
      { name: 'Water', state: 'Calmed' },
    ],
    ['Keeps the coffee table, TV organizer, and sectional in place', 'Behind-sofa console adds surface space for drinks without crowding legroom'],
    ['Leave bottom shelf light and airy; anchor BILLY cleanly to drywall studs', 'Drape warm terracotta throw across chaise end']
  ),
};

const livingVinylNook = {
  key: 'living-vinyl-nook',
  room: 'living',
  name: 'Vinyl stand + swivel chair',
  group: 'Creative add-ons',
  badge: '$629',
  description: 'Add a walnut record player stand beside the TV and a cream swivel chair in the lounge corner. The existing sectional and coffee table stay in place.',
  stats: [['$629.00', 'Record stand and chair'], ['120 LPs', 'Published record storage'], ['28 in', 'Record stand width']],
  note: 'Pairs rich walnut turntable warmth and a live snake plant with 360° social seating—without swapping out your current coffee table.',
  shopping: [
    link('Walnut vinyl record stand', 'crosleyLiam', 'Crosley Liam record stand'),
    link('Cream swivel chair', 'swivelChair', 'Studio McGee swivel chair'),
  ],
  fengShui: fs(
    'The curved swivel chair softens the lounge corner and can face the sectional or the turntable.',
    'Social Audio Hub · Turntable music + live greenery activate joyful Fire & Wood along the South wall.',
    [
      { name: 'Wood', state: 'Strong' },
      { name: 'Fire', state: 'Moderate' },
      { name: 'Earth', state: 'Strong' },
      { name: 'Metal', state: 'Balanced' },
      { name: 'Water', state: 'Balanced' },
    ],
    ['A 28 in turntable stand fits in the modeled 42 in alcove', 'The swivel chair gives the listening area a seat without moving the sectional'],
    ['Add a warm plug-in sconce or salt lamp on the record cabinet for extra Fire', 'Keep walkway clear past the west sofa arm']
  ),
};

const livingEntryBack = {
  key: 'living-entry-back',
  room: 'living',
  name: 'Entry cabinet + sofa console',
  group: 'Creative add-ons',
  badge: '$379',
  description: 'Targeted two-piece architecture upgrade under $380: line the bare entry wall with the 6¾-in ultra-slim STÄLL shoe cabinet and anchor the exposed back of your green sectional with the Plank+Beam walnut console table.',
  stats: [['$378.99', 'Highest ROI pair'], ['6¾ in', 'Entry cabinet depth'], ['46¼ in', 'Sofa console width']],
  note: 'Leaves the entire lounge floor untouched while hiding entry clutter and fixing the uncomfortable exposed back behind the couch.',
  shopping: [
    link('STÄLL oak shoe cabinet', 'stallShoe', 'IKEA STÄLL oak shoe cabinet'),
    link('Walnut sofa console table', 'sofaConsole', 'Plank+Beam 46" sofa console'),
  ],
  fengShui: fs(
    'Cures the two sharpest entry & flow leaks in one move: declutters the front threshold (Ming Tang) and gives the sofa a protective wooden Tortoise backing.',
    'Strongest Low-Profile Fix · Opens hall sightlines while adding concealed shoe storage + behind-couch console lamp.',
    [
      { name: 'Wood', state: 'Strong' },
      { name: 'Fire', state: 'Warm lamp' },
      { name: 'Earth', state: 'Moderate' },
      { name: 'Metal', state: 'Balanced' },
      { name: 'Water', state: 'Calmed' },
    ],
    ['Conceals 16+ pairs of shoes at less than 7 in of wall projection', 'Warm ceramic lamp on the console brings eye-level evening glow'],
    ['Keep top of STÄLL clean below window sill height', 'Add a narrow catchall tray on console for keys/mail']
  ),
};

const livingSeating = {
  key: 'living-seating', room: 'living', name: 'Chairs at the round table', group: 'Dining nook', badge: '$70',
  description: 'Add two compact solid-beech folding chairs at opposite ends of the existing round table along the hall.',
  stats: [['$56','IKEA Family pair, Dec 1–21, 2026'],['$70','Pair at regular price'],['17⅜ in','Width of one chair']],
  note: 'Use the sofa-side chair for everyday seating. Unfold the doorway-side chair for meals, then put it away to free up the hall near the bedrooms.',
  shopping: [link('Round-table chairs','chairs','FRÖSVI folding chairs')],
  fengShui: fs(
    'Turns an empty surface into a social Wood-element dining nook—just fold the north doorway-side chair between meals to avoid pinching hall flow.',
    'Functional Dining Activation · Needs light touch around north bedroom doors.',
    [
      { name: 'Wood', state: 'Strong' },
      { name: 'Fire', state: 'Low' },
      { name: 'Earth', state: 'Moderate' },
      { name: 'Metal', state: 'Balanced' },
      { name: 'Water', state: 'Balanced' },
    ],
    ['Affordable $70 upgrade makes the round table usable for two', 'Solid beech warms white table and hall trim'],
    ['Fold the north chair into the hall closet when not eating (clears 3.1" pinch)', 'Upgrade round table bulb to 2700K warm white']
  ),
};

export const DINING_CHAIRS = {
  'living-seating': { width: 17.375, depth: 20.125, height: 30.375, seat: 18.125, seatWidth: 15, seatDepth: 13 },
  'living-dining-gunde': { width: 16.125, depth: 17.75, height: 30.75, seat: 17.75, seatWidth: 14.625, seatDepth: 13.375 },
  'living-dining-vihals': { width: 16.875, depth: 18.5, height: 31.5, seat: 17.75, seatWidth: 15.375, seatDepth: 16.125 },
  'living-dining-padded': { width: 18.5, depth: 18.5, height: 30.1, seat: 16, seatWidth: 15.75, seatDepth: 14.75 },
  'living-dining-upholstered': { width: 16.875, depth: 19.25, height: 30.75, seat: 18.875, seatWidth: 15, seatDepth: 14.125 },
  'living-dining-sandsberg': { width: 15.375, depth: 18.5, height: 30.375, seat: 17.75, seatWidth: 15.375, seatDepth: 13.375, fixed: true },
  'living-dining-hauga': { width: 15.75, depth: 19.25, height: 34.25, seat: 17.75, seatWidth: 15.75, seatDepth: 16.125, fixed: true },
  'living-dining-teodores': { width: 18.125, depth: 21.25, height: 31.5, seat: 17.75, seatWidth: 15.75, seatDepth: 14.625, fixed: true },
};

const fixedDiningChairs = [
  {
    key: 'living-dining-sandsberg', name: 'SANDSBERG dining chairs', badge: 'Lowest-cost fixed chair',
    description: 'Two black steel-and-plastic dining chairs with permanent legs. The narrow footprint fits the round table, and the pair stacks if you ever want the floor space back.',
    stats: [['$24', 'IKEA Family pair, Dec 1–21, 2026'], ['$30', 'Pair at regular price'], ['15⅜ × 18½ in', 'Footprint per chair']],
    shopping: [link('Round-table chairs', 'sandsbergChair', 'SANDSBERG dining chairs')],
  },
  {
    key: 'living-dining-hauga', name: 'HAUGA solid pine dining chairs', badge: 'Wood ladder backs',
    description: 'Two white pine chairs with ladder backs. The 15¾-in width suits the small table, and the white finish picks up the tabletop.',
    stats: [['$72', 'IKEA Family pair, Dec 1–21, 2026'], ['$90', 'Pair at regular price'], ['15¾ × 19¼ in', 'Footprint per chair']],
    shopping: [link('Round-table chairs', 'haugaChair', 'HAUGA dining chairs')],
  },
  {
    key: 'living-dining-teodores', name: 'TEODORES dining chairs', badge: 'Shaped seat',
    description: 'Two fixed-frame chairs with curved seats and backs. The chairs are wider and deeper than SANDSBERG and stack when you need extra floor space.',
    stats: [['$88', 'IKEA Family pair, Dec 1–21, 2026'], ['$110', 'Pair at regular price'], ['18⅛ × 21¼ in', 'Footprint per chair']],
    shopping: [link('Round-table chairs', 'teodoresChair', 'TEODORES dining chairs')],
  },
].map((option) => ({
  room: 'living', group: 'Dining nook',
  note: 'Leave both chairs set up across the sides of the table. This leaves the two bedroom doorways clear behind it.',
  fengShui: fs('The round table becomes an everyday place to sit.', 'Both chairs face the table across its sides.',
    [{ name: 'Wood', state: 'Dining nook' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Stable seating' }, { name: 'Metal', state: 'Balanced' }, { name: 'Water', state: 'Balanced' }],
    ['Leaves the doorway side of the table clear'], ['Tuck chairs up to the table between meals']),
  ...option,
}));

const diningAlternatives = [
  {
    key: 'living-dining-gunde', name: 'GUNDE folding chairs', badge: 'Smallest and cheapest',
    description: 'Two compact black folding chairs for the round table. GUNDE is the easiest pair to carry and store, with a 14⅝ in seat.',
    stats: [['$23.98', 'IKEA Family pair, Dec 1–21, 2026'], ['$29.98', 'Pair at regular price'], ['16⅛ × 17¾ in', 'Open footprint per chair']],
    shopping: [link('Round-table chairs', 'gunde', 'GUNDE folding chairs')],
  },
  {
    key: 'living-dining-vihals', name: 'VIHALS folding chairs', badge: 'Shaped seat',
    description: 'Shaped, wipe-clean chairs in muted green to pick up the sectional color. The seats are ¾ in wider and 2¾ in deeper than GUNDE’s.',
    stats: [['$40', 'IKEA Family pair, Dec 1–21, 2026'], ['$50', 'Pair at regular price'], ['16⅞ × 18½ in', 'Open footprint per chair']],
    shopping: [link('Round-table chairs', 'vihals', 'VIHALS folding chairs')],
  },
  {
    key: 'living-dining-padded', name: 'Mainstays padded folding chairs', badge: 'Padded seat and back',
    description: 'Two padded steel folding chairs for longer dinners. The manufacturer’s listed 16 in seat height gives a lower seat at your round table.',
    stats: [['$54.96', 'Walmart listing for two'], ['18½ × 18½ in', 'Published open footprint per chair'], ['~13½ in', 'Seat to tabletop']],
    shopping: [link('Round-table chairs', 'paddedChairs', 'Mainstays padded pair')],
  },
  {
    key: 'living-dining-upholstered', name: 'Upholstered FRÖSVI folding chairs', badge: 'Higher padded seat',
    description: 'Light-gray padded seats and backs on white beech frames. The 18⅞ in seat height gives a more upright dining position at your round table.',
    stats: [['$80', 'IKEA Family pair, Dec 1–21, 2026'], ['$100', 'Pair at regular price'], ['16⅞ × 19¼ in', 'Open footprint per chair']],
    shopping: [link('Round-table chairs', 'upholsteredFrosvi', 'FRÖSVI upholstered pair')],
  },
].map((option) => ({ ...livingSeating, ...option }));

const livingStorageChair = {
  key: 'living-storage-chair', room: 'living', name: 'Accent chair with hidden storage', group: 'Creative add-ons', badge: 'Storage under the seat',
  description: 'A white corduroy armchair with walnut-finish wood arms sits at the window end of the coffee table. Lift the seat to store a throw, magazines or small essentials.',
  stats: [['$139.99', 'Target listed price'], ['26.6 × 31.9 in', 'Chair footprint'], ['15 in', 'Seat height']],
  note: 'The chair faces the seating area and leaves a route along the window wall.',
  shopping: [link('Joule storage accent chair', 'joule', 'GDFStudio Joule storage chair')],
  fengShui: fs('The extra seat faces the conversation area.', 'Storage sits below the cushion.',
    [{ name: 'Wood', state: 'Walnut finish' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Textured fabric' }, { name: 'Metal', state: 'Balanced' }, { name: 'Water', state: 'Balanced' }],
    ['Provides a backed seat and keeps throws nearby'], ['Keep the window-side passage clear']),
};

const livingMediaBoxes = {
  key: 'living-media-boxes', room: 'living', name: 'Lidded storage in the TV cubes', group: 'Creative add-ons', badge: 'Uses the eight cubes',
  description: 'Use two white KUGGIS boxes with bamboo lids in the bottom row of your existing TV organizer. Store controllers, remotes and cables. Leave other cubes open for electronics or display.',
  stats: [['$39.98', 'Two boxes with lids'], ['10¼ × 13¾ × 6 in', 'Each box'], ['0 in', 'Added floor depth']],
  note: 'Measure the clear opening and usable depth in one of your actual cubes before ordering.',
  shopping: [link('TV cubby boxes', 'kuggis', 'KUGGIS lidded boxes')],
  fengShui: fs('The bamboo lids pick up the warm tones in the coffee table.', 'Small items live below the TV.',
    [{ name: 'Wood', state: 'Bamboo lids' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Concealed storage' }, { name: 'Metal', state: 'Balanced' }, { name: 'Water', state: 'Balanced' }],
    ['Keeps small items together in furniture you already own'], ['Keep powered devices in ventilated cubes']),
};

const livingCurrent = {
  key: 'living-current', room: 'living', name: 'Current living room', group: 'Reference', badge: 'Baseline',
  description: 'The TV rests on the same 8-cube organizer as the bedroom, turned horizontally. The room also has a green chaise sectional, wood coffee table, round hall table, and tall bar table with stools.',
  stats: [['~113 × 72 in','Sectional footprint'],['~32 in','Round table diameter']],
  note: 'All creative add-ons keep the TV and its eight storage cubes in place.',
  shopping: [],
  fengShui: fs(
    'Good sofa orientation facing the South TV wall, but the west sofa back floats exposed in the hall and entry shoes/dark corners dampen Qi.',
    'Solid Core · Exposed Couch Back & Starved Overhead Warm Light.',
    [
      { name: 'Wood', state: 'Moderate' },
      { name: 'Fire', state: 'Starved' },
      { name: 'Earth', state: 'Moderate' },
      { name: 'Metal', state: 'Strong' },
      { name: 'Water', state: 'Moderate' },
    ],
    ['Eastern half of sectional enjoys strong wall backing toward TV'],
    ['Add a console behind the sofa, an arc lamp, or STÄLL shoe storage without removing any existing furniture']
  ),
};

const bathBamboo = {
  key: 'bath-bamboo', room: 'bath', name: 'Bamboo louvered cabinet', group: 'Over-toilet', badge: 'Feng Shui Pick',
  description: 'Bamboo over-the-toilet cabinet with louvered doors and an open lower shelf.',
  stats: [['$79.99', 'Costway bamboo'], ['~32½ in', 'Modeled tank clearance'], ['24½ × 9 in', 'Footprint']],
  note: 'Natural bamboo Wood/Earth balances the blue tile’s strong Water element, louvered doors hide drain clutter, and the adjustable rear crossbar clears baseboard heat and shutoffs.',
  shopping: [link('Bamboo over-toilet cabinet', 'bambooOtt', 'Costway bamboo cabinet')],
  fengShui: fs(
    'Natural golden bamboo drains excessive blue-tile Water (Water feeds Wood), while louvered doors conceal clutter cleanly.',
    'Clean Threshold Sightline · Keeps 28.5 in toilet-to-shower legroom clear.',
    [
      { name: 'Wood', state: 'Restored' },
      { name: 'Fire', state: 'Warm' },
      { name: 'Earth', state: 'Grounded' },
      { name: 'Metal', state: 'Balanced' },
      { name: 'Water', state: 'Tamed' },
    ],
    ['Natural bamboo warms up the blue tile', 'Louvered doors conceal bottles', 'The storage sits above the tank and preserves the floor aisle'],
    ['Always keep the toilet lid closed and bathroom door latched', 'Use oatmeal/terracotta cotton bath mat & small terracotta pothos']
  ),
};

const bathShelves = {
  key: 'bath-shelves', room: 'bath', name: 'Open shelves over the toilet', group: 'Over-toilet', badge: 'Three open shelves',
  description: 'The FRÖSJÖN rack stores towels and bathroom supplies above the toilet, leaving the shower entrance clear.',
  stats: [['$59.99', 'IKEA FRÖSJÖN'], ['3', 'Open shelves'], ['25⅝ × 11¾ in', 'Listed outer footprint']],
  note: 'Measure the toilet tank, shutoff and lower brace together before ordering. IKEA requires a wall anchor.',
  shopping: [link('Over-toilet shelves', 'froesjoen', 'IKEA FRÖSJÖN shelves')],
  fengShui: fs(
    'The slim frame keeps sightlines open. Matching baskets can keep small items together.',
    'Towels and supplies stay within reach of the vanity.',
    [{ name: 'Wood', state: 'Low' }, { name: 'Fire', state: 'Warm' }, { name: 'Earth', state: 'Balanced' }, { name: 'Metal', state: 'Strong' }, { name: 'Water', state: 'Balanced' }],
    ['Leaves the shower entry and curtain clear', 'Three shelves lift supplies off the vanity'],
    ['Use the lowest shelf for items you reach for daily']
  ),
};

const bathSlatted = {
  key: 'bath-slatted', room: 'bath', name: 'White slatted narrow cabinet', group: 'Over-toilet', badge: 'Slim 7⅜"',
  description: 'The white slatted Doniphan is 7.4 in deep. The model leaves about 36¼ in below the lower shelf.',
  stats: [['$72.99', 'Doniphan slatted'], ['~36¼ in', 'Modeled tank clearance'], ['22.4 × 7.4 in', 'Listed outer footprint']],
  note: 'Measure the tank lid, shutoff and heater against the cabinet footprint and follow the included restraint instructions.',
  shopping: [link('White slatted cabinet', 'slattedOtt', 'Doniphan white slatted cabinet')],
  fengShui: fs(
    'Best spatial ease: ultra-slim 7⅜" depth minimizes overhead overhang while concealing bottles cleanly behind slatted doors.',
    'Airy Over-Tank Clearance · Generous 36¼" lift clears tall tank lids effortlessly.',
    [
      { name: 'Wood', state: 'Low' },
      { name: 'Fire', state: 'Warm soap' },
      { name: 'Earth', state: 'Moderate' },
      { name: 'Metal', state: 'Strong' },
      { name: 'Water', state: 'Controlled' },
    ],
    ['Slimmest projection off back wall (only 7⅜ in deep)', 'Wide side clearance from both vanity & heater'],
    ['Add a small bamboo tray or woven basket on the open shelf since white leans Metal']
  ),
};

const bathWall = {
  key: 'bath-wall', room: 'bath', name: 'Shower basket + towel hooks', group: 'Wall & door', badge: 'No floor furniture',
  description: 'Put a suction basket inside the shower and two light-duty hooks on the dry wall by the vanity. This uses wall space and keeps the curtain and floor aisle free.',
  stats: [['$13.98', 'Basket and two hooks'], ['11 × 6¾ in', 'Basket footprint']],
  note: 'Test suction on a flat section of your actual shower wall and keep the basket and hooks off any grout lines.',
  shopping: [link('Shower basket', 'tiskenBasket', 'TISKEN shower basket'), link('Suction hooks', 'tiskenHooks', 'TISKEN hooks')],
  fengShui: fs('Daily products are stored inside the shower.', 'The open aisle leads directly from the door.',
    [{ name: 'Wood', state: 'Low' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Clear aisle' }, { name: 'Metal', state: 'Balanced' }, { name: 'Water', state: 'Shower storage' }],
    ['Separates wet shower bottles and dry towels'], ['Use the hooks for light items within their listed load limit']),
};

const bathDoorHooks = {
  key: 'bath-door-hooks', room: 'bath', name: 'Towels behind the bathroom door', group: 'Wall & door', badge: 'No floor furniture',
  description: 'A slim over-door hook rack gives a towel and robe a place away from the shower curtain. The toilet, vanity and shower entry stay clear.',
  stats: [['$9.99', 'IKEA ENUDDEN'], ['13¾ in', 'Rack width'], ['1½ in', 'Listed door thickness']],
  note: 'Check the gap above the door when it shuts and how far it opens with a towel hanging.',
  shopping: [link('Over-door towel rack', 'enudden', 'ENUDDEN towel hooks')],
  fengShui: fs('The door carries bulky textiles out of the aisle.', 'Towels are within reach on the dry side.',
    [{ name: 'Wood', state: 'Low' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Clear floor' }, { name: 'Metal', state: 'White steel' }, { name: 'Water', state: 'Balanced' }],
    ['Leaves the shower threshold open'], ['Hang only what fits comfortably behind the open door']),
};

const bathCurrent = {
  key: 'bath-current', room: 'bath', name: 'Current bathroom', group: 'Reference', badge: 'Baseline',
  description: 'Blue tile walls & mosaic floor, white shaker vanity beside the door, closed toilet, and shower pocket.',
  stats: [['28.5 in', 'Toilet-to-shower clearance'], ['0 in', 'Over-toilet storage']],
  note: 'Dimensions beyond the threshold are estimates from photos. Over-the-toilet vertical storage adds essential capacity with zero floor footprint.',
  shopping: [],
  fengShui: fs(
    'Extreme Water + Metal dominance: blue wall and floor tiles + drains + zero closed tall storage overloads Yin water energy.',
    'Adequate Legroom (28.5") · Cramped vanity ledge attracts daily bottle clutter.',
    [
      { name: 'Wood', state: 'Absent' },
      { name: 'Fire', state: 'Low' },
      { name: 'Earth', state: 'Low' },
      { name: 'Metal', state: 'Strong' },
      { name: 'Water', state: 'Extreme' },
    ],
    ['28.5" aisle gives comfortable knee room and clean shower curtain line'],
    ['Add cost-effective Costway Bamboo Cabinet to feed Water → Wood', 'Use warm 2700K vanity bulbs & closed toilet lid']
  ),
};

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
  if (windowStudy.pc) movedParts.push({ ...pcTower, bounds: windowStudy.pc });
  const study = {
    ...windowLayout, parts: movedParts,
    sweeps: [[16.8, 3, 12, 36], [99.3, 1, 13, 30.4], bedsideDrawerSweep(windowBedsideDrawer, 11)],
  };
  const proposals = bedroomProposals.map((d) => {
    const seed = d.base === 'underbed' ? underbed : baseline;
    const overrides = BEDROOM_LAYOUT_OVERRIDES[d.key] || {};
    const added = [];
    for (const s of d.shopping) {
      if (!overrides[s.mesh] || s.mesh === 'Under-bed bins') continue;
      added.push({
        name: s.mesh.replace(/^IKEA\s+/, '').split(' ').slice(0, 2).join(' '),
        mesh: s.mesh,
        bounds: overrides[s.mesh],
        type: 'storage',
        product: s.id,
      });
    }
    return {
      ...seed,
      renderKey: null,
      customGlyph: true,
      renderNote: 'Live 3D furniture proposal in the reconstructed bedroom shell.',
      ...d,
      parts: seed.parts
        .filter((pt) => (!d.replacesOak || pt.name !== 'Oak dresser') && (!d.replacesFabric || pt.name !== 'Fabric chest'))
        .concat(added),
    };
  });
  const ordered = [
    ...proposals,
    baseline,
    study,
  ].filter(Boolean);
  return [...ordered.map((raw) => {
    const update = bedroomUpdates[raw.key];
    const p = { room: 'bedroom', renderKey: raw.key, renderNote: previous, shopping: [], ...raw, ...update };
    p.parts = [...p.parts, ...(p.turn ? [] : [hamper, pcTower])].map((part) => ({ ...part }));
    if (p.tvType === 'existing') p.tv = p.customTv || baseline.tv;
    if (p.tvType === 'floor') {
      const [x, z, , , baseYaw = 0] = p.tv;
      const [width, depth] = FLOOR_STAND_SIZE;
      const offset = baseYaw === 180 ? -2.5 : 2.5;
      p.parts.push({ name: 'Floor stand', mesh: floorStand.mesh, bounds: [x - width / 2, z + offset - depth / 2, width, depth], type: 'stand' });
    }
    const meshMap = {
      Bed: 'Bed', Desk: 'Desk & monitors', Chair: 'Desk chair', Cubes: 'Existing 8-cube shelf',
      'Fabric chest': BEDSIDE_DRAWER.name, 'Oak dresser': 'Existing oak dresser', Bin: 'Under-bed bins',
      'Drawer chest': p.shopping[0]?.mesh,
    };
    const overrides = BEDROOM_LAYOUT_OVERRIDES[p.key];
    for (const part of p.parts) {
      part.mesh ||= meshMap[part.name];
      if (overrides?.[part.mesh] && part.type !== 'bin') part.bounds = [...overrides[part.mesh]];
      part.product = p.shopping.find(({ mesh }) => mesh === part.mesh)?.id;
    }
    const activeHamper = p.parts.find((part) => part.type === 'hamper');
    p.closetConflicts = p.parts.filter(({ bounds, type }) => !['hamper', 'bin'].includes(type) && intersects(bounds, closet.reserve)).map(({ name }) => name);
    p.hamperConflicts = activeHamper
      ? p.parts.filter((part) => !['hamper', 'bin'].includes(part.type) && part !== activeHamper && intersects(part.bounds, activeHamper.bounds)).map(({ name }) => name)
      : [];
    return p;
  }), livingFengShui, livingReadingLounge, livingVinylNook, livingEntryBack, livingStorageChair, livingMediaBoxes,
  ...fixedDiningChairs, ...diningAlternatives, livingSeating, livingCurrent,
  bathBamboo, bathShelves, bathSlatted, bathWall, bathDoorHooks, bathCurrent];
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
    pose([1.74 - 2.85*fit, 1.15 + 3.15*fit, -.15 + 3.80*fit], [1.78, 1.15, -.40], 46),
    pose([.58, 1.12, .12], [2.12, .85, -.38], 63),
    pose([.96, 1.15, .12], [2.02, .26, -.12], 64),
    pose([1.84, .82, .12], [2.08, 1.92, -.26], 64),
    pose([1.76, 1.22, 3.25*fit], [1.76, 1.221, -1.08], 44),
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
