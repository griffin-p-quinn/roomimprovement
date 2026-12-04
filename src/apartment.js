import windowStudy from './window-layout.json' with { type: 'json' };

const ikea = (slug) => `https://www.ikea.com/us/en/p/${slug}/`;
const walmart = (id) => `https://www.walmart.com/ip/${id}`;
const target = (id) => `https://www.target.com/p/-/A-${id}`;

const product = (name, store, price, size, detail, url) => ({ name, store, price, size, detail, url });

export const products = {
  bins: product('Sterilite 28-qt under-bed bin', 'Walmart', '$5.98 each', '23 × 16⅝ × 5⅞ in', 'Buy one first. Check for at least 6⅛ in of rail clearance and a clear pull path past the support legs. Four cost $23.92.', walmart(8870703312)),
  organizer: product('PURRPINGLA hanging organizer', 'IKEA', '$21.99', '8⅝ × 13⅜ × 31½ in', 'Optional inside the closet. Use it for folded clothes if the rod has 9 in of spare width and enough depth behind the closed doors.', ikea('purrpingla-hanging-storage-6-compartments-textile-beige-90612265')),
  mount: product('Insignia full-motion TV wall mount', 'Best Buy', '$39.99', '19–55 in TVs · up to 65 lb', 'Proposed for this layout. Confirm VESA 75 × 75 to 400 × 400 mm, TV weight, and a verified wood stud or solid concrete location. Check swivel space and AC airflow.', 'https://www.bestbuy.com/product/insignia-full-motion-tv-wall-mount-for-most-19-55-tvs-up-to-65-lbs-extends-16-black/J2FPJK9WF6'),
  chairs: product('FRÖSVI folding chair, black', 'IKEA', '$35 each', '17⅜ × 20⅛ × 30⅜ in', 'Preassembled solid beech. IKEA lists $28 each for Family members through Dec 21, 2026, while supply lasts. Try one at each end of the round table so the side routes stay clear. Fold the doorway-side chair between uses.', ikea('froesvi-folding-chair-black-10534318')),
  bambooOtt: product('Costway Bamboo Louvered Over-the-Toilet Cabinet', 'Target', '$79.99', '24½ × 9 × 67 in · 32½ in tank clearance', 'Freestanding natural bamboo frame with louvered double doors, open lower shelf, and adjustable rear crossbar—zero drilling into blue tile.', target(87512284)),
  slattedOtt: product('Beachcrest Home Doniphan White Slatted Cabinet', 'Wayfair', '$73.99', '21⅝ × 7⅜ × 67 in · 36¼ in tank clearance', 'Ultra-slim 7⅜ in white slatted double-door freestanding space saver with crown molding and generous 36¼ in tank clearance.', 'https://www.wayfair.com/storage-organization/pdp/beachcrest-home-doniphan-freestanding-over-the-toilet-storage-w003072642.html'),
  skinnyTower: product('Brightroom 4-Drawer Dark Gray Skinny Tower', 'Target', '$22.00', '8⅜ × 14¼ × 31¾ in', 'Waterproof matte dark-gray 4-drawer freestanding floor tower that tucks against the back tile wall beside the shower curb clear of the toilet and vanity.', 'https://www.target.com/p/4-drawer-skinny-tower-dark-gray-brightroom/-/A-83640808'),
  amerlifeFluted: product('AMERLIFE Fluted 5-Drawer Walnut Chest', 'Target', '$219.99', '33⅛ × 15¾ × 48 in', 'Tall 5-drawer fluted dark walnut chest—3 in narrower than your oak dresser so you keep generous breathing room beside the standing desk and 8-cube shelf.', 'https://www.target.com/p/amerlife-fluted-5-drawer-modern-chest-dresser-with-pine-handles-rounded-corners-anti-tip-48-tall-wood-storage-organizer-dark-walnut/-/A-1007578351'),
  tonstad4: product('IKEA TONSTAD 4-Drawer Dresser', 'IKEA', '$379.99', '32¼ × 18½ × 35⅜ in · 4.0 ft³', 'Brushed brown-stained oak veneer with soft-closing drawers and solid oak knobs—3¾ in narrower than your oak dresser with comfortable low height for wall-mounted TV viewing.', ikea('tonstad-4-drawer-dresser-brown-stained-oak-veneer-00614612')),
  tonstadNightstand: product('IKEA TONSTAD Nightstand, Brown Oak', 'IKEA', '$149.99', '15¾ × 15¾ × 23¼ in', 'Brushed brown-stained oak veneer bedside table with smooth-running drawer and open shelf—matches the TONSTAD 4-drawer dresser beside your headboard.', ikea('tonstad-nightstand-brown-stained-oak-veneer-40489319')),
  storklintaDark: product('IKEA STORKLINTA 6-Drawer Tall Dresser, Dark Oak', 'IKEA', '$249.99', '27½ × 18⅞ × 47¼ in · 6.8 ft³', 'Dark brown oak-effect 6-drawer chest delivering more storage (6.8 ft³) than the current oak dresser in 8½ in less width, staying completely clear of the AC unit and desk.', ikea('storklinta-6-drawer-dresser-dark-brown-oak-effect-anchor-unlock-function-70559278')),
  arcLamp: product('Brightech Logan Brass & Marble Arc Lamp', 'Target', '$149.99', '44 × 17 × 76 in', 'Heavy black marble base tucks beside the sectional while its antiqued brass arc suspends a 17 in drum shade overhead.', 'https://www.target.com/p/brightech-logan-mid-century-includes-led-light-bulb-marble-base-arc-floor-lamp-antiqued-brass/-/A-92357045'),
  stallShoe: product('IKEA STÄLL 4-Compartment Oak Shoe Cabinet', 'IKEA', '$179.99', '37¾ × 6¾ × 35⅜ in', 'Ultra-shallow 6¾ in oak veneer cabinet hugs the entry wall and conceals shoes behind grain-matched tilt drawers.', ikea('stall-shoe-cabinet-with-4-compartments-oak-veneer-40530229')),
  swivelChair: product('Studio McGee Cream & Brass Swivel Chair', 'Target', '$380.00', '29¼ × 27¼ × 29½ in', 'Compact 360° barrel swivel chair in textured cream upholstery with an antique brass plinth base.', 'https://www.target.com/p/upholstered-swivel-accent-chair-with-antique-brass-base-cream-threshold-designed-with-studio-mcgee/-/A-94921713'),
  sofaConsole: product('Plank+Beam Contour 46" Walnut Sofa Console', 'Target', '$199.00', '46¼ × 12 × 32 in', 'Solid knot-free pine in walnut stain with curved corners—tucks flush behind the floating west half of your sectional for Feng Shui backing, warm lamp light, and drink space.', 'https://www.target.com/p/plank-beam-contour-solid-wood-console-table-46-walnut/-/A-90184428'),
  billyWalnut: product('IKEA BILLY Bookcase, Brown Walnut', 'IKEA', '$89.00', '31½ × 11 × 79½ in', 'Tall walnut-effect bookcase slips cleanly into the open alcove between the entry door and TV stand for books, decor, and greenery while keeping your coffee table untouched.', ikea('billy-bookcase-brown-walnut-effect-50508652')),
  crosleyLiam: product('Crosley Liam Walnut Vinyl Record Stand', 'Target', '$199.99', '28½ × 15¾ × 35⅞ in', 'Mid-century walnut turntable cabinet with four LP partitions (holds up to 240 records) that anchors the open South alcove beside the existing TV stand.', 'https://www.target.com/p/crosley-liam-medium-vinyl-record-storage-stand-walnut/-/A-89736852'),
  lovbacken: product('IKEA LÖVBACKEN Mid-Century Side Table', 'IKEA', '$69.99', '30⅜ × 15⅜ × 20⅛ in', 'Iconic leaf-shaped warm brown veneer accent table with brass-tipped splayed legs—gives the swivel chair and west sectional arm a dedicated drink surface.', ikea('loevbacken-side-table-medium-brown-80270125')),
};

export const regions = {
  bedroom: { label: 'Bedroom', initial: 'dresser-fluted', steps: ['Overview', 'Doorway', 'From the bed', 'Desk nook', 'Storage', 'AC wall', 'Closet', 'Overhead'], scan: 'scan' },
  living: { label: 'Living room', initial: 'living-feng-shui', steps: ['Overview', 'Round table', 'Sofa', 'TV wall', 'Windows', 'Coffee table', 'Overhead'], scan: 'living-scan' },
  bath: { label: 'Bathroom', initial: 'bath-bamboo', steps: ['Overview', 'Doorway', 'Over the toilet', 'Shower', 'Overhead'], scan: 'bath-scan' },
};

export const closet = { u: 16, v: 77, width: 28, height: 78, reserve: [16, 76, 20, 30] };

const hamper = { name: 'Hamper', mesh: 'Laundry hamper', bounds: [31.6, 96.7, 17, 11.7], type: 'hamper' };
export const pedestal = { name: 'Floor stand', mesh: 'Floor TV stand', bounds: [66.9, 1.3, 21.7, 15], type: 'stand', product: 'stand' };

const pcTower = { name: 'PC tower', mesh: 'Gaming PC tower', bounds: [0.8, 3.2, 9.2, 19.2], type: 'desk' };

const BASE_BEDROOM_OVERRIDE = {
  'Gaming PC tower': [0.8, 3.2, 9.2, 19.2],
  'Desk & monitors': [10.8, 1.0, 49.5, 24.0],
  'Desk chair': [30.1, 17.6, 26.0, 24.4],
  'Existing 8-cube shelf': [112.3, 0.5, 15.4, 30.4],
  'Existing fabric drawer tower': [113.5, 31.8, 13.2, 13.5],
  'Laundry hamper': [31.6, 96.7, 17.0, 11.7],
};

export const BEDROOM_LAYOUT_OVERRIDES = {
  current: {
    ...BASE_BEDROOM_OVERRIDE,
    'TV & support': [63.4, 6.8, 34.2, 11.0],
  },
  'bedroom-suite': {
    ...BASE_BEDROOM_OVERRIDE,
    'IKEA TONSTAD 4-Drawer': [64.5, 1.3, 32.25, 18.5],
    'IKEA TONSTAD Nightstand': [112.0, 29.0, 15.75, 15.75],
    'Existing fabric drawer tower': [31.8, 63.0, 13.2, 13.5],
    'Existing 8-cube shelf': [31.8, 77.5, 15.4, 30.4],
    'Laundry hamper': [1.0, 26.0, 17.0, 11.7],
    'TV & support': [63.5, 1.5, 34.2, 11.0],
    'Under-bed bins': [59.3, 48.3, 71.4, 39.2],
  },
  'dresser-fluted': {
    ...BASE_BEDROOM_OVERRIDE,
    'AMERLIFE Fluted 5-Drawer': [64.5, 1.3, 33.1, 15.7],
    'TV & support': [63.9, 1.5, 34.2, 11.0],
    'Under-bed bins': [59.3, 48.3, 71.4, 39.2],
  },
  'dresser-tonstad': {
    ...BASE_BEDROOM_OVERRIDE,
    'IKEA TONSTAD 4-Drawer': [64.5, 1.3, 32.25, 18.5],
    'TV & support': [63.5, 1.5, 34.2, 11.0],
  },
  'dresser-storklinta': {
    ...BASE_BEDROOM_OVERRIDE,
    'IKEA STORKLINTA 6-Drawer Dark': [65.0, 1.3, 27.5, 18.9],
    'TV & support': [61.7, 1.5, 34.2, 11.0],
  },
};

export const BEDROOM_LAYOUT_YAWS = {};

const link = (mesh, id, label) => ({ mesh, id, label });
const bins = link('Under-bed bins', 'bins', 'Under-bed bins');
const mount = link('TV & support', 'mount', 'Proposed wall mount');
const previous = 'The Blender images show the earlier study. The interactive layout has the updated hamper, closet and TV details.';

const fs = (score, verdict, command, elements, wins, cures) => ({ score, verdict, command, elements, wins, cures });

const windowLayout = {
  key: 'window-bed', room: 'bedroom', base: 'current', name: 'Between the windows', group: 'Rearrangements', badge: 'Bed turn · ☯ 5.4',
  description: 'Center the existing bed’s headboard between the two windows and turn the full desk into the far window nook. Move the oak dresser to the entry-side wall.',
  stats: [['3.9 in', 'Tightest wall margin during the turn'], ['19.4 in', 'Bed frame to desk edge'], ['1.8 in', 'Bed frame to tucked chair'], ['23.2 in', 'At the foot of the bed']],
  note: 'The frame can turn in the cleared model. The chair blocks through-passage on the desk side and can hit the bed when pulled back. The bed enters the closet’s 20 in planning reserve. Test both in place, plus AC airflow and the entry door near the moved dresser.',
  renderKey: 'window-bed', renderNote: 'Blender views of the scan-aligned reconstruction. TV mounting and the remodeled closet-door swing are estimates.',
  shopping: [mount], turn: windowStudy, tvType: 'opposite-wall', tv: windowStudy.tv,
  fengShui: fs(
    5.4,
    'Headboard straddles two North windows and the AC sleeve while the desk turns your back directly toward the entry door.',
    'Weak Command Position · Back of TITAN chair faces doorway & AC draft hangs above pillows.',
    [
      { name: 'Wood', state: 'Balanced' },
      { name: 'Fire', state: 'Low' },
      { name: 'Earth', state: 'Moderate' },
      { name: 'Metal', state: 'Strong' },
      { name: 'Water', state: 'Excess' },
    ],
    ['Clean entry wall line with relocated oak dresser', 'Direct center sightline to wall-mounted TV'],
    ['Draw blackout curtains behind headboard every night', 'Add a small convex monitor mirror to see the entry door']
  ),
};

const bedroomUpdates = {
  current: {
    name: 'Current bedroom',
    badge: 'Baseline · ☯ 6.8',
    description: 'Baseline room with your existing oak dresser, standing desk, Gaming PC tower, 8-cube shelf, and fabric drawer tower.',
    note: 'Use Closet to inspect the two-panel swing. Upgrading just the 36-in oak dresser unlocks wall-gap breathing room, warm Wood/Fire balance, and wall-mounted TV alignment.',
    tvType: 'existing',
    fengShui: fs(
      6.8,
      'Strong Yin/Yang desk-sleep split and open central lane, held back slightly by wide oak dresser pinch and cool matte-black tech dominance.',
      'Good Bed Flow · Desk faces North window with 52" TITAN shield; left monitor mirror fixes door blind spot.',
      [
        { name: 'Wood', state: 'Moderate' },
        { name: 'Fire', state: 'Warm lamp' },
        { name: 'Earth', state: 'Low' },
        { name: 'Metal', state: 'Strong' },
        { name: 'Water', state: 'Strong' },
      ],
      ['Zero closet or entry conflicts & 31.7 in walkway', 'Oatmeal blackout drapes + lidded bamboo hamper + pothos already cure main Qi leaks'],
      ['Swap the 36" oak dresser for a 27.5–33.1" fluted walnut or TONSTAD chest', 'Keep lidded hamper parked at [31.6, 96.7] clear of AC']
    ),
  },
};

const proposedDressers = [
  {
    key: 'dresser-fluted', base: 'underbed', name: 'Fluted walnut + under-bed bins', group: 'Dressers', badge: '#1 Finalist · ☯ 8.9',
    description: 'Only replaces your current oak dresser: swap in a 33⅛-in rounded-corner fluted dark walnut 5-drawer chest, wall-mount the TV above it, and tuck 4 low rolling bins in the clearance already under your bedframe.',
    stats: [['$283.90', 'Chest + mount + bins'], ['33⅛ × 15¾ in', '3 in narrower footprint'], ['14.7 in', 'Open gap to cube shelf']],
    note: 'Keeps your bed, desk, PC, chair, 8-cube shelf, fabric tower, and hamper exactly where they work best—zero extra shuffling.',
    tvType: 'wall-window', replacesOak: true, dresserH: 48.0, dresserId: 'amerlifeFluted',
    shopping: [link('AMERLIFE Fluted 5-Drawer', 'amerlifeFluted', 'AMERLIFE fluted 5-drawer chest'), mount, bins],
    fengShui: fs(
      8.9,
      '#1 Bedroom Finalist: vertical fluted walnut feeds Wood, reddish timber warms Fire, rounded corners soften bedside corners, and matte pulls echo TITAN stealth gold.',
      'Restorative NW/SE Zoning · Keeps full open center aisle, 0° centered TV, and closed under-bed linen storage.',
      [
        { name: 'Wood', state: 'Strong' },
        { name: 'Fire', state: 'Balanced' },
        { name: 'Earth', state: 'Grounded' },
        { name: 'Metal', state: 'Balanced' },
        { name: 'Water', state: 'Calmed' },
      ],
      ['Only replaces the oak dresser—nothing else discarded or cramped', 'Rounded corners eliminate Sha Qi pointing toward the bed', 'Warm walnut + blackout drapes + pothos balance matte-black TITAN & PC'],
      ['Keep under-bed bins limited to soft linens/seasonal clothes (no heavy metal clutter)', 'Close blackout drapes at dusk over the East window behind headboard']
    ),
  },
  {
    key: 'bedroom-suite', base: 'underbed', name: 'TONSTAD dresser + nightstand', group: 'Dressers', badge: 'Full suite · ☯ 8.7',
    description: 'Replaces only the oak dresser while upgrading bedside grounding: matched brown-oak TONSTAD 4-drawer dresser + wall-mounted TV + matching TONSTAD bedside nightstand beside your pillows + 4 under-bed bins.',
    stats: [['$593.89', '4-part brown oak suite'], ['32¼ in', 'Narrower main dresser'], ['15¾ in', 'Matched nightstand + drawer']],
    note: 'Keeps your bed, desk, PC, chair, 8-cube shelf, fabric tower, and hamper—shifts the cubes/tower gently clear of the new bedside table with zero collisions.',
    tvType: 'wall-window', replacesOak: true, replacesFabric: false, dresserH: 35.38, dresserId: 'tonstad4',
    shopping: [
      link('IKEA TONSTAD 4-Drawer', 'tonstad4', 'IKEA TONSTAD 4-drawer oak'),
      link('IKEA TONSTAD Nightstand', 'tonstadNightstand', 'TONSTAD oak nightstand'),
      mount,
      bins,
    ],
    fengShui: fs(
      8.7,
      'Strong bedside Earth grounding: a waist-high brown oak nightstand + warm ceramic bedside lamp anchor sleep Qi on the right pillow flank.',
      'Grounded Bedside Sanctuary · Bedside drawer conceals charging cords; low 35⅜" dresser preserves breathable window-wall openness.',
      [
        { name: 'Wood', state: 'Strong' },
        { name: 'Fire', state: 'Warm lamp' },
        { name: 'Earth', state: 'Strong' },
        { name: 'Metal', state: 'Balanced' },
        { name: 'Water', state: 'Balanced' },
      ],
      ['Dedicated bedside lamp brings comforting 2700K Fire right by the bed', 'Low 35⅜" dresser eliminates tall visual looming opposite pillows', 'All existing storage pieces stay in use'],
      ['Coil phone charger inside nightstand cubby overnight', 'Latch bifold closet doors when working at the desk']
    ),
  },
  {
    key: 'dresser-tonstad', base: 'current', name: 'TONSTAD oak 4-drawer', group: 'Dressers', badge: 'Low TV · ☯ 8.6',
    description: 'Clean single swap of the 36-in oak dresser for IKEA’s brushed brown-stained oak TONSTAD 4-drawer chest (3¾ in narrower) at an easy eye-level 35⅜ in height beneath a wall-mounted TV.',
    stats: [['$419.98', 'TONSTAD + wall mount'], ['32¼ × 18½ in', '3¾ in narrower'], ['15.5 in', 'Gap to 8-cube shelf']],
    note: 'Easiest one-for-one replacement if you love low sightlines and want zero shuffling anywhere else in the room.',
    tvType: 'wall-window', replacesOak: true, dresserH: 35.38, dresserId: 'tonstad4',
    shopping: [link('IKEA TONSTAD 4-Drawer', 'tonstad4', 'IKEA TONSTAD 4-drawer oak'), mount],
    fengShui: fs(
      8.6,
      'Best low-profile Earth grounding: brushed brown oak matches floor & desk timber while opening 15.5 in of calm breathing space beside the cube shelf.',
      'Zero Lofty Pressure · Eye-level TV centers comfortably opposite the bed without towering over the AC wall.',
      [
        { name: 'Wood', state: 'Strong' },
        { name: 'Fire', state: 'Balanced' },
        { name: 'Earth', state: 'Strong' },
        { name: 'Metal', state: 'Balanced' },
        { name: 'Water', state: 'Calmed' },
      ],
      ['Natural oak grain harmonizes desk, floor, and dresser', '15.5 in clear wall pier before cube shelf prevents crowded Qi'],
      ['Add 4 low under-bed bins later if seasonal drawer volume is needed', 'Set a small amber lamp or ceramic dish on top']
    ),
  },
  {
    key: 'dresser-storklinta', base: 'current', name: 'STORKLINTA dark 6-drawer', group: 'Dressers', badge: 'Max 6.8 ft³ · ☯ 8.4',
    description: 'Replaces the oak dresser with IKEA’s narrower 27½-in dark oak 6-drawer STORKLINTA—jumping to 6.8 ft³ of clothing storage while opening nearly 20 in of wall breathing room.',
    stats: [['$289.98', 'Chest + wall mount'], ['27½ × 18⅞ in', '8½ in narrower'], ['19.8 in', 'Gap to 8-cube shelf']],
    note: 'Best storage-per-square-foot swap if you want maximum drawer volume without touching your desk, bed, cube shelf, or fabric tower.',
    tvType: 'wall-window', replacesOak: true, dresserH: 47.25, dresserId: 'storklintaDark',
    shopping: [link('IKEA STORKLINTA 6-Drawer Dark', 'storklintaDark', 'STORKLINTA tall dark oak chest'), mount],
    fengShui: fs(
      8.4,
      'Highest storage-to-footprint ratio: frees 19.8 in next to the 8-cube shelf so window-wall Qi circulates effortlessly around the AC.',
      'Uncluttered Channel · Dark brown wood tones anchor the central pier cleanly without jet-black Water glare.',
      [
        { name: 'Wood', state: 'Strong' },
        { name: 'Fire', state: 'Low' },
        { name: 'Earth', state: 'Moderate' },
        { name: 'Metal', state: 'Balanced' },
        { name: 'Water', state: 'Balanced' },
      ],
      ['Largest drawer capacity (6.8 ft³) at the smallest wall width (27½ in)', 'Generous 5.7 in clearance to desk leg and 19.8 in to cubes'],
      ['Place a round terracotta bowl or trailing plant on top to soften the 47¼" upper edge', 'Mount 80° hinge doorstop behind entry door']
    ),
  },
];

const livingFengShui = {
  key: 'living-feng-shui',
  room: 'living',
  name: 'Complete creative lounge',
  group: 'Feng Shui',
  badge: 'Feng Shui Pick · ☯ 9.3',
  description: 'Keep your sofa, coffee table, and white TV stand untouched—surround them with 5 zero-clutter additions: walnut console table behind the sofa, brass arc lamp overhead, cream barrel swivel, walnut vinyl record cabinet, STÄLL entry shoe cabinet, terracotta throw, and snake plant.',
  stats: [['$1,107.97', '5 creative add-ons'], ['0 removed', 'Keeps existing furniture'], ['5 elements', 'Wood · Fire · Earth · Metal · Water']],
  note: 'Every piece slips into open dead space: behind the floating sectional back, southwest entry wall, open corner, and south alcove left of the TV stand.',
  shopping: [
    link('Walnut sofa console table', 'sofaConsole', 'Plank+Beam 46" sofa console'),
    link('Brass arc floor lamp', 'arcLamp', 'Brightech Logan arc lamp'),
    link('Cream swivel chair', 'swivelChair', 'Studio McGee swivel chair'),
    link('Walnut vinyl record stand', 'crosleyLiam', 'Crosley Liam record stand'),
    link('STÄLL oak shoe cabinet', 'stallShoe', 'IKEA STÄLL oak shoe cabinet'),
  ],
  fengShui: fs(
    9.3,
    '#1 Living Room Design: gives the floating sectional solid waist-level walnut backing, anchors the west arm with a U-shaped conversation bowl, and cleans the entry Ming Tang.',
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
  badge: '$438 · ☯ 8.9',
  description: 'Turn the empty South alcove and sofa back into a warm reading lounge—keeping your coffee table and TV stand in place while adding an 80-in walnut BILLY bookcase, behind-sofa console with table lamp, and overhead brass arc floor lamp.',
  stats: [['$437.99', '3-piece creative bundle'], ['79½ in', 'Tall walnut bookcase'], ['32 in', 'Flush sofa console height']],
  note: 'Uses the 42-in wall pocket between the entry door and TV stand for books and framed art while illuminating the dark lounge corner.',
  shopping: [
    link('BILLY walnut bookcase', 'billyWalnut', 'IKEA BILLY brown walnut'),
    link('Walnut sofa console table', 'sofaConsole', 'Plank+Beam 46" sofa console'),
    link('Brass arc floor lamp', 'arcLamp', 'Brightech Logan arc lamp'),
  ],
  fengShui: fs(
    8.9,
    'Vertical Wood energy from the walnut BILLY bookcase lifts energy in the dark entry corner while double lighting cures the Fire deficit.',
    'Protected Couch Back + Lit Corner · Dual walnut pieces tie the green sectional to natural oak flooring.',
    [
      { name: 'Wood', state: 'Strong' },
      { name: 'Fire', state: 'Strong' },
      { name: 'Earth', state: 'Moderate' },
      { name: 'Metal', state: 'Balanced' },
      { name: 'Water', state: 'Calmed' },
    ],
    ['Zero disruption to coffee table, TV stand, or main sectional layout', 'Behind-sofa console adds surface space for drinks without crowding legroom'],
    ['Leave bottom shelf light and airy; anchor BILLY cleanly to drywall studs', 'Drape warm terracotta throw across chaise end']
  ),
};

const livingVinylNook = {
  key: 'living-vinyl-nook',
  room: 'living',
  name: 'Vinyl stand + swivel + side table',
  group: 'Creative add-ons',
  badge: '$650 · ☯ 8.7',
  description: 'Music-and-conversation upgrade keeping every existing piece untouched: slip a Crosley walnut vinyl cabinet beside the TV stand, add the cream barrel swivel in the lounge corner, and pair an iconic leaf-shaped LÖVBACKEN side table beside the west sofa arm.',
  stats: [['$649.98', '3-piece vinyl lounge'], ['240 LPs', 'Crosley LP storage'], ['30⅜ in', 'Leaf side table']],
  note: 'Pairs rich walnut turntable warmth and a live snake plant with 360° social seating—without swapping out your current coffee table.',
  shopping: [
    link('Walnut vinyl record stand', 'crosleyLiam', 'Crosley Liam record stand'),
    link('Cream swivel chair', 'swivelChair', 'Studio McGee swivel chair'),
    link('LÖVBACKEN side table', 'lovbacken', 'IKEA LÖVBACKEN side table'),
  ],
  fengShui: fs(
    8.7,
    'Curved silhouettes everywhere: barrel swivel + rounded-leaf LÖVBACKEN table soften rigid architectural angles and encourage smooth Chi circulation.',
    'Social Audio Hub · Turntable music + live greenery activate joyful Fire & Wood along the South wall.',
    [
      { name: 'Wood', state: 'Strong' },
      { name: 'Fire', state: 'Moderate' },
      { name: 'Earth', state: 'Strong' },
      { name: 'Metal', state: 'Balanced' },
      { name: 'Water', state: 'Balanced' },
    ],
    ['28.5" turntable stand fills an unused 42" South alcove cleanly', 'Brass-tipped LÖVBACKEN table adds convenient drink space beside both swivel & sofa'],
    ['Add a warm plug-in sconce or salt lamp on the record cabinet for extra Fire', 'Keep walkway clear past the west sofa arm']
  ),
};

const livingEntryBack = {
  key: 'living-entry-back',
  room: 'living',
  name: 'Entry cabinet + sofa console',
  group: 'Creative add-ons',
  badge: '$379 · ☯ 8.5',
  description: 'Targeted two-piece architecture upgrade under $380: line the bare entry wall with the 6¾-in ultra-slim STÄLL shoe cabinet and anchor the exposed back of your green sectional with the Plank+Beam walnut console table.',
  stats: [['$378.99', 'Highest ROI pair'], ['6¾ in', 'Entry cabinet depth'], ['46¼ in', 'Sofa console width']],
  note: 'Leaves the entire lounge floor untouched while hiding entry clutter and fixing the uncomfortable exposed back behind the couch.',
  shopping: [
    link('STÄLL oak shoe cabinet', 'stallShoe', 'IKEA STÄLL oak shoe cabinet'),
    link('Walnut sofa console table', 'sofaConsole', 'Plank+Beam 46" sofa console'),
  ],
  fengShui: fs(
    8.5,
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
  key: 'living-seating', room: 'living', name: 'Chairs at the round table', group: 'Dining nook', badge: '$70 · ☯ 7.0',
  description: 'Keep the sectional, coffee table, and TV stand untouched. Add two compact solid-beech folding chairs at opposite ends of the existing round table along the hall.',
  stats: [['~32 in','Existing round table diameter'],['$70','Pair at regular price'],['17⅜ in','Width of one chair']],
  note: 'Start with one chair. Keep the doorway-side chair folded in the coat closet when not dining so the north wall route stays wide open.',
  shopping: [link('Round-table chairs','chairs','FRÖSVI folding chairs')],
  fengShui: fs(
    7.0,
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

const livingCurrent = {
  key: 'living-current', room: 'living', name: 'Current living room', group: 'Reference', badge: 'Baseline · ☯ 5.5',
  description: 'Your baseline layout: green chaise sectional, wood coffee table, white TV stand, round hall table, and tall bar table with stools.',
  stats: [['~113 × 72 in','Sectional footprint'],['~32 in','Round table diameter']],
  note: 'All creative add-on options keep your existing coffee table, sectional, and TV stand—using only open corners and wall space around them.',
  shopping: [],
  fengShui: fs(
    5.5,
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
  key: 'bath-bamboo', room: 'bath', name: 'Bamboo louvered cabinet', group: 'Over-toilet', badge: 'Feng Shui Pick · ☯ 9.2',
  description: 'Warm varnished bamboo over-the-toilet cabinet with louvered double doors and open lower shelf, zero tile drilling.',
  stats: [['$79.99', 'Costway bamboo'], ['32½ in', 'Tank clearance'], ['24½ × 9 in', 'Footprint']],
  note: 'Natural bamboo Wood/Earth balances the blue tile’s strong Water element, louvered doors hide drain clutter, and the adjustable rear crossbar clears baseboard heat and shutoffs.',
  shopping: [link('Bamboo over-toilet cabinet', 'bambooOtt', 'Costway bamboo cabinet')],
  fengShui: fs(
    9.2,
    '#1 Bathroom Remedy: natural golden bamboo drains excessive blue-tile Water (Water feeds Wood), while louvered doors conceal clutter cleanly.',
    'Clean Threshold Sightline · Keeps 28.5 in toilet-to-shower legroom clear.',
    [
      { name: 'Wood', state: 'Restored' },
      { name: 'Fire', state: 'Warm' },
      { name: 'Earth', state: 'Grounded' },
      { name: 'Metal', state: 'Balanced' },
      { name: 'Water', state: 'Tamed' },
    ],
    ['Warm Wood & golden Earth neutralize cold blue ceramic glare', 'Louvered doors conceal bottles while letting shower steam breathe', 'Zero tile drilling & adjustable crossbar clears baseboard heat'],
    ['Always keep the toilet lid closed and bathroom door latched', 'Use oatmeal/terracotta cotton bath mat & small terracotta pothos']
  ),
};

const bathCombo = {
  key: 'bath-combo', room: 'bath', name: 'Bamboo cabinet + skinny tower', group: 'Max storage', badge: '$102 · ☯ 8.9',
  description: 'Pair the louvered bamboo over-toilet cabinet with the waterproof 8⅜-in 4-drawer floor tower beside the shower curb for complete closed bathroom storage.',
  stats: [['$101.99', '2-piece bath suite'], ['6 closed', 'Drawers + cabinet doors'], ['0 drilling', 'Freestanding install']],
  note: 'Combines vertical over-toilet towel storage with four slim pull drawers right beside the shower and vanity.',
  shopping: [link('Bamboo over-toilet cabinet', 'bambooOtt', 'Costway bamboo cabinet'), link('Dark gray skinny tower', 'skinnyTower', 'Brightroom 4-drawer tower')],
  fengShui: fs(
    8.9,
    'Best maximum closed storage: bamboo overhead softens Water excess while the dark skinny tower tucks invisibly into the dead heater-to-shower pocket.',
    'Clutter-Free Surfaces · Vanity top stays completely clear.',
    [
      { name: 'Wood', state: 'Strong' },
      { name: 'Fire', state: 'Warm' },
      { name: 'Earth', state: 'Grounded' },
      { name: 'Metal', state: 'Balanced' },
      { name: 'Water', state: 'Controlled' },
    ],
    ['Zero visible counter clutter across vanity and tank', 'Leaves full 28.5 in shower legroom & clear door swing'],
    ['Keep top of skinny tower clear or set one warm rolled towel on top', 'Keep toilet lid closed']
  ),
};

const bathSlatted = {
  key: 'bath-slatted', room: 'bath', name: 'White slatted narrow cabinet', group: 'Over-toilet', badge: 'Slim 7⅜" · ☯ 8.1',
  description: 'Beachcrest Doniphan painted white slatted cabinet hugs the back wall at just 7⅜ in deep with 36¼ in tank clearance.',
  stats: [['$73.99', 'Doniphan slatted'], ['36¼ in', 'Tank clearance'], ['21⅝ × 7⅜ in', 'Slim footprint']],
  note: 'Compact 21⅝ in width leaves generous elbow room beside both the vanity and baseboard heater.',
  shopping: [link('White slatted cabinet', 'slattedOtt', 'Doniphan white slatted cabinet')],
  fengShui: fs(
    8.1,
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

const bathCurrent = {
  key: 'bath-current', room: 'bath', name: 'Current bathroom', group: 'Reference', badge: 'Baseline · ☯ 4.0',
  description: 'Blue tile walls & mosaic floor, white shaker vanity beside the door, closed toilet, and shower pocket.',
  stats: [['28.5 in', 'Toilet-to-shower clearance'], ['0 in', 'Over-toilet storage']],
  note: 'Dimensions beyond the threshold are estimates from photos. Over-the-toilet vertical storage adds essential capacity with zero floor footprint.',
  shopping: [],
  fengShui: fs(
    4.0,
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
    ['Add cost-effective Costway Bamboo Cabinet (+5.2 Feng Shui boost!) to feed Water → Wood', 'Use warm 2700K vanity bulbs & closed toilet lid']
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
    sweeps: [[16.8, 3, 12, 36], [99.3, 1, 13, 30.4], [103, 32.6, 11, 13.5]],
  };
  const dresserSeeds = proposedDressers.map((d) => {
    const seed = d.base === 'underbed' ? underbed : baseline;
    const added = [{
      name: d.shopping[0].mesh.split(' ').slice(0, 2).join(' '),
      mesh: d.shopping[0].mesh,
      bounds: BEDROOM_LAYOUT_OVERRIDES[d.key][d.shopping[0].mesh],
      type: 'storage',
      product: d.dresserId,
    }];
    if (d.key === 'bedroom-suite') {
      added.push({
        name: 'Nightstand',
        mesh: 'IKEA TONSTAD Nightstand',
        bounds: BEDROOM_LAYOUT_OVERRIDES['bedroom-suite']['IKEA TONSTAD Nightstand'],
        type: 'storage',
        product: 'tonstadNightstand',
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
    ...dresserSeeds,
    baseline,
    study,
  ].filter(Boolean);
  return [...ordered.map((raw) => {
    const update = bedroomUpdates[raw.key];
    const p = { room: 'bedroom', renderKey: raw.key, renderNote: previous, shopping: [], ...raw, ...update };
    p.parts = [...p.parts, ...(p.turn ? [] : [hamper, pcTower])].map((part) => ({ ...part }));
    if (p.tvType === 'existing') p.tv = baseline.tv;
    const meshMap = {
      Bed: 'Bed', Desk: 'Desk & monitors', Chair: 'Desk chair', Cubes: 'Existing 8-cube shelf',
      'Fabric chest': 'Existing fabric drawer tower', 'Oak dresser': 'Existing oak dresser', Bin: 'Under-bed bins',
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
  }), livingFengShui, livingReadingLounge, livingVinylNook, livingEntryBack, livingSeating, livingCurrent,
  bathBamboo, bathCombo, bathSlatted, bathCurrent];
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
