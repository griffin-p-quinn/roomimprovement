import windowStudy from './window-layout.json' with { type: 'json' };

const ikea = (slug) => `https://www.ikea.com/us/en/p/${slug}/`;
const walmart = (id) => `https://www.walmart.com/ip/${id}`;
const target = (id) => `https://www.target.com/p/-/A-${id}`;

const product = (name, store, price, size, detail, url) => ({ name, store, price, size, detail, url });

export const products = {
  bins: product('Sterilite 28-qt under-bed bin', 'Walmart', '$5.98 each', '23 × 16⅝ × 5⅞ in', 'Buy one first. Check for at least 6⅛ in of rail clearance and a clear pull path past the support legs. Four cost $23.92.', walmart(8870703312)),
  organizer: product('PURRPINGLA hanging organizer', 'IKEA', '$21.99', '8⅝ × 13⅜ × 31½ in', 'Optional inside the closet. Use it for folded clothes if the rod has 9 in of spare width and enough depth behind the closed doors.', ikea('purrpingla-hanging-storage-6-compartments-textile-beige-90612265')),
  mount: product('Insignia full-motion TV wall mount', 'Best Buy', '$39.99', '19–55 in TVs · up to 65 lb', 'Proposed for this layout. Confirm VESA 75 × 75 to 400 × 400 mm, TV weight, and a verified wood stud or solid concrete location. Check swivel space and AC airflow.', 'https://www.bestbuy.com/product/insignia-full-motion-tv-wall-mount-for-most-19-55-tvs-up-to-65-lbs-extends-16-black/J2FPJK9WF6/sku/6671017'),
  chairs: product('FRÖSVI folding chair, black', 'IKEA', '$35 each', '17⅜ × 20⅛ × 30⅜ in', 'Preassembled solid beech. IKEA lists $28 each for Family members through Dec 21, 2026, while supply lasts. Try one at each end of the round table so the side routes stay clear. Fold the doorway-side chair between uses.', ikea('froesvi-folding-chair-black-10534318')),
  bambooOtt: product('Costway Bamboo Louvered Over-the-Toilet Cabinet', 'Target', '$79.99', '24½ × 9 × 67 in', 'Bamboo cabinet with louvered doors and an open shelf. Check the tank lid, shutoff and anchor location against the assembly instructions.', target(87512284)),
  slattedOtt: product('Beachcrest Home Doniphan White Slatted Cabinet', 'Wayfair', '$72.99', '22.4 × 7.4 × 66.9 in', 'A shallow freestanding cabinet with slatted doors and a tip-over restraint. Measure tank height and check access to the water shutoff.', 'https://www.wayfair.com/storage-organization/pdp/beachcrest-home-doniphan-216-w-x-67-h-x-74-d-free-standing-over-the-toilet-storage-w003072642.html?piid=497039139'),
  skinnyTower: product('Brightroom 4-Drawer Dark Gray Skinny Tower', 'Target', '$22.00', '8⅜ × 14¼ × 31¾ in', 'Waterproof matte dark-gray 4-drawer freestanding floor tower that tucks against the back tile wall beside the shower curb clear of the toilet and vanity.', 'https://www.target.com/p/4-drawer-skinny-tower-dark-gray-brightroom/-/A-83640808'),
  amerlifeFluted: product('AMERLIFE Fluted 5-Drawer Walnut Chest', 'Target', '$219.99', '33⅛ × 15¾ × 48 in', 'Tall 5-drawer fluted dark walnut chest—3 in narrower than your oak dresser so you keep generous breathing room beside the standing desk and 8-cube shelf.', 'https://www.target.com/p/amerlife-fluted-5-drawer-modern-chest-dresser-with-pine-handles-rounded-corners-anti-tip-48-tall-wood-storage-organizer-dark-walnut/-/A-1007578351'),
  tonstad6Wide: product('IKEA TONSTAD 6-Drawer Wide Dresser, Brown Oak', 'IKEA', '$499.99', '47¼ × 18½ × 35⅜ in · 6.8 ft³', 'Brown-stained oak veneer with six soft-close drawers. IKEA lists 9⅝ in of drawer pull-out. Check the wall anchor location and room to stand in front of an open drawer.', ikea('tonstad-6-drawer-dresser-brown-stained-oak-veneer-10614621')),
  tonstad4: product('IKEA TONSTAD 4-Drawer Dresser', 'IKEA', '$379.99', '32¼ × 18½ × 35⅜ in · 4.0 ft³', 'Brushed brown-stained oak veneer with soft-closing drawers and solid oak knobs—3¾ in narrower than your oak dresser with comfortable low height for wall-mounted TV viewing.', ikea('tonstad-4-drawer-dresser-brown-stained-oak-veneer-00614612')),
  tonstadNightstand: product('IKEA TONSTAD Nightstand, Brown Oak', 'IKEA', '$149.99', '15¾ × 15¾ × 23¼ in', 'Brushed brown-stained oak veneer bedside table with smooth-running drawer and open shelf—matches the TONSTAD series beside your headboard.', ikea('tonstad-nightstand-brown-stained-oak-veneer-40489319')),
  storklintaDark: product('IKEA STORKLINTA 6-Drawer Tall Dresser, Dark Oak', 'IKEA', '$249.99', '27½ × 18⅞ × 47¼ in · 6.8 ft³', 'Dark brown oak-effect 6-drawer chest delivering more storage (6.8 ft³) than the current oak dresser in 8½ in less width, staying completely clear of the AC unit and desk.', ikea('storklinta-6-drawer-dresser-dark-brown-oak-effect-anchor-unlock-function-70559278')),
  brimnesWardrobe: product('IKEA BRIMNES 2-Door Wardrobe, Black', 'IKEA', '$199.99', '30¾ × 19⅝ × 74¾ in', 'Adds a clothes rail and shelf. Check door swing and an anchor point in the alcove before ordering.', ikea('brimnes-wardrobe-with-2-doors-black-40576137')),
  arstidLamp: product('IKEA ÅRSTID Brass & White Floor Lamp', 'IKEA', '$89.99', '11 in base · 14 in shade · 61 in tall', 'Brass floor lamp with a fabric shade. Add a warm E26 bulb for evening light by the dresser.', ikea('arstid-floor-lamp-brass-white-60321324')),
  arcLamp: product('Brightech Logan Brass & Marble Arc Lamp', 'Target', '$149.99', '44 × 17 × 76 in', 'Heavy black marble base tucks beside the sectional while its antiqued brass arc suspends a 17 in drum shade overhead.', 'https://www.target.com/p/brightech-logan-mid-century-includes-led-light-bulb-marble-base-arc-floor-lamp-antiqued-brass/-/A-92357045'),
  stallShoe: product('IKEA STÄLL 4-Compartment Oak Shoe Cabinet', 'IKEA', '$179.99', '37¾ × 6¾ × 35⅜ in', 'Ultra-shallow 6¾ in oak veneer cabinet hugs the entry wall and conceals shoes behind grain-matched tilt drawers.', ikea('stall-shoe-cabinet-with-4-compartments-oak-veneer-40530229')),
  swivelChair: product('Studio McGee Cream & Brass Swivel Chair', 'Target', '$380.00', '29¼ × 27¼ × 29½ in', 'Compact 360° barrel swivel chair in textured cream upholstery with an antique brass plinth base.', 'https://www.target.com/p/upholstered-swivel-accent-chair-with-antique-brass-base-cream-threshold-designed-with-studio-mcgee/-/A-94921713'),
  sofaConsole: product('Plank+Beam Contour 46" Walnut Sofa Console', 'Plank+Beam', '$199.00', '46¼ × 12 × 32 in', 'Walnut-stained solid pine with curved corners. Fits behind the exposed side of the sectional in the model.', 'https://plankandbeam.com/products/contour-console-table-46?variant=43977084436642'),
  billyWalnut: product('IKEA BILLY Bookcase, Brown Walnut', 'IKEA', '$89.00', '31½ × 11 × 79½ in', 'Tall walnut-effect bookcase slips cleanly into the open alcove between the entry door and TV stand for books, decor, and greenery while keeping your coffee table untouched.', ikea('billy-bookcase-brown-walnut-effect-50508652')),
  crosleyLiam: product('Crosley Liam Walnut Record Player Stand', 'Crosley', '$249.00', '28 × 15¾ × 36¼ in', 'Walnut-finish stand with a turntable surface, an open component shelf and storage for up to 120 records.', 'https://www.crosleyradio.com/products/liam-record-player-stand-cf1125'),
};

export const regions = {
  bedroom: { label: 'Bedroom', initial: 'bedroom-cube-foot-wide', steps: ['Overview', 'Doorway', 'From the bed', 'Desk nook', 'Storage', 'AC wall', 'Closet', 'Overhead'], scan: 'scan' },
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

// The bracket sits on the modeled solid pier (u = 46–79.5 in), left of the AC.
const BEDROOM_WALL_TV = [53.5, 0.1, 34.5, 4.8];

export const BEDROOM_LAYOUT_OVERRIDES = {
  current: {
    ...BASE_BEDROOM_OVERRIDE,
    'TV & support': [63.4, 6.8, 34.2, 11.0],
  },
  'bedroom-cube-foot-wide': {
    ...BASE_BEDROOM_OVERRIDE,
    'Desk chair': [30.1, 14.0, 26.0, 24.4],
    'Existing 8-cube shelf': [33.5, 51.0, 15.4, 58.0],
    'IKEA TONSTAD 6-Drawer Wide': [64.5, 1.3, 47.25, 18.5],
    'IKEA ÅRSTID Brass Floor Lamp': [115.5, 4.0, 11.0, 11.0],
    'Laundry hamper': [1.0, 26.0, 17.0, 11.7],
    'TV & support': BEDROOM_WALL_TV,
    'Under-bed bins': [59.3, 48.3, 71.4, 39.2],
  },
  'bedroom-cube-media': {
    ...BASE_BEDROOM_OVERRIDE,
    'Existing 8-cube shelf': [64.5, 1.0, 58.0, 15.4],
    'IKEA TONSTAD Nightstand': [112.0, 29.5, 15.75, 15.75],
    'Existing fabric drawer tower': [31.8, 62.0, 13.2, 13.5],
    'Laundry hamper': [31.6, 96.7, 17.0, 11.7],
    'TV & support': BEDROOM_WALL_TV,
    'Under-bed bins': [59.3, 48.3, 71.4, 39.2],
  },
  'bedroom-wardrobe': {
    ...BASE_BEDROOM_OVERRIDE,
    'Desk chair': [30.1, 14.0, 26.0, 24.4],
    'Existing 8-cube shelf': [33.5, 51.0, 15.4, 58.0],
    'IKEA BRIMNES 2-Door Wardrobe': [108.0, 0.5, 19.6, 30.75],
    'IKEA STORKLINTA 6-Drawer Dark': [62.5, 1.3, 27.5, 18.9],
    'Existing fabric drawer tower': [113.5, 31.8, 13.2, 13.5],
    'Laundry hamper': [1.0, 26.0, 17.0, 11.7],
    'TV & support': BEDROOM_WALL_TV,
  },
  'bedroom-suite': {
    ...BASE_BEDROOM_OVERRIDE,
    'IKEA TONSTAD 4-Drawer': [64.5, 1.3, 32.25, 18.5],
    'IKEA TONSTAD Nightstand': [112.0, 29.0, 15.75, 15.75],
    'Existing fabric drawer tower': [31.8, 62.0, 13.2, 13.5],
    'Existing 8-cube shelf': [31.8, 77.5, 15.4, 30.4],
    'Laundry hamper': [1.0, 26.0, 17.0, 11.7],
    'TV & support': BEDROOM_WALL_TV,
    'Under-bed bins': [59.3, 48.3, 71.4, 39.2],
  },
  'dresser-fluted': {
    ...BASE_BEDROOM_OVERRIDE,
    'AMERLIFE Fluted 5-Drawer': [64.5, 1.3, 33.1, 15.7],
    'TV & support': BEDROOM_WALL_TV,
    'Under-bed bins': [59.3, 48.3, 71.4, 39.2],
  },
  'dresser-storklinta': {
    ...BASE_BEDROOM_OVERRIDE,
    'IKEA STORKLINTA 6-Drawer Dark': [65.0, 1.3, 27.5, 18.9],
    'TV & support': BEDROOM_WALL_TV,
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
  description: 'Center the existing bed’s headboard between the two North windows and turn the full desk into the far window nook. Move the oak dresser to the West entry wall.',
  stats: [['3.9 in', 'Tightest wall margin during the turn'], ['19.4 in', 'Bed frame to desk edge'], ['1.8 in', 'Bed frame to tucked chair'], ['23.2 in', 'At the foot of the bed']],
  note: 'Turning the bed onto the window wall puts the AC above the pillows, leaves 1.8 in beside the tucked chair, and brings the bed into the closet’s 20 in planning reserve.',
  renderKey: 'window-bed', renderNote: 'Blender views of the scan-aligned reconstruction. TV mounting and the remodeled closet-door swing are estimates.',
  shopping: [mount], turn: windowStudy, tvType: 'opposite-wall', tv: windowStudy.tv,
  fengShui: fs(
    5.4,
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
    badge: 'Baseline · ☯ 6.8',
    description: 'Your headboard points roughly east, based on your reading. The wall directions in this study use that orientation.',
    note: 'Keeping the headboard due East is already strong Feng Shui. Replacing the 36-in oak dresser—or flipping your 8-cube unit horizontally—unlocks cleaner flow and warm Fire light.',
    tvType: 'existing',
    fengShui: fs(
      6.8,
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
      ['Flip the 8-cube unit horizontally on its side to erase the 58" vertical corner near your pillows', 'Add warm 2700K lamp light to balance zero South windows']
    ),
  },
};

const proposedDressers = [
  {
    key: 'bedroom-cube-foot-wide', base: 'underbed', name: 'Horizontal 8-cube shelf + 47" dresser', group: 'Creative', badge: 'Wide Dresser · ☯ 9.2',
    description: 'Try the existing 8-cube organizer on its side at the foot of the bed. The dresser wall then has room in the model for a 47¼-in TONSTAD, a wall-mounted TV, and a floor lamp.',
    stats: [['$653.89', 'Dresser, lamp, mount and bins at regular prices'], ['9⅝ in', 'Published TONSTAD drawer pull-out'], ['6.8 ft³', 'Published TONSTAD drawer capacity']],
    sweeps: [[64.5, 19.8, 47.25, 14.0], [21.0, 51.0, 12.5, 58.0], [99.5, 31.8, 14.0, 13.5]],
    note: 'Try the cube shelf at the foot of the bed first. Tape out the dresser and a fully open drawer, then pull back the desk chair and walk from the door to the bed and closet. Check the TV anchor point and AC access before ordering.',
    tvType: 'wall-window', horizontalCube: 'foot-bench', replacesOak: true, dresserH: 35.38, dresserId: 'tonstad6Wide',
    shopping: [
      link('IKEA TONSTAD 6-Drawer Wide', 'tonstad6Wide', 'TONSTAD 6-drawer wide oak'),
      link('IKEA ÅRSTID Brass Floor Lamp', 'arstidLamp', 'ÅRSTID brass floor lamp'),
      mount,
      bins,
    ],
    fengShui: fs(
      9.2,
      '#1 True-Compass Layout: removes the towering 58" cube corner from beside your pillows, creates a grounded 30⅜" foot-of-bed anchor facing East, and brings tall warm Fire light to the windowless NE bedroom corner.',
      'Textbook East-Headboard Sanctuary · Footboard credenza separates West entry threshold from restful East sleep zone.',
      [
        { name: 'Wood', state: 'East Thrive' },
        { name: 'Fire', state: 'ÅRSTID 2700K' },
        { name: 'Earth', state: 'Grounded' },
        { name: 'Metal', state: 'Brass Warm' },
        { name: 'Water', state: 'North Calmed' },
      ],
      ['Reuses the 8-cube organizer at the foot of the bed', 'Six drawers provide 6.8 ft³ of published storage', 'The floor lamp adds warm evening light'],
      ['Use felt pads under the horizontal cube panel to protect the floor', 'Check clearance around the installed AC before choosing the dresser position']
    ),
  },
  {
    key: 'bedroom-cube-media', base: 'underbed', name: 'Horizontal 8-cube TV console + nightstand', group: 'Creative', badge: '$236 Budget · ☯ 9.1',
    description: 'Turn the 8-cube organizer into a low TV console. Move the fabric tower by the entry and test whether cubes, four under-bed bins, and a closet organizer can hold everything from the oak dresser.',
    stats: [['$235.89', 'Nightstand, mount, four bins and closet organizer'], ['30⅜ in tall', 'Cube shelf directly on the floor'], ['2¼ in', 'Estimated gap below the AC sleeve']],
    sweeps: [[64.5, 16.4, 58.0, 12.5], [98.0, 29.5, 14.0, 15.75], [17.8, 62.0, 14.0, 13.5]],
    note: 'Keep the cube shelf at floor height and check the AC’s intake and service access in place. Try one under-bed bin for rail clearance, then test the complete clothing transfer before removing the dresser.',
    tvType: 'wall-window', horizontalCube: 'north-wall', replacesOak: true, dresserH: 30.4, dresserId: 'tonstadNightstand',
    shopping: [
      link('IKEA TONSTAD Nightstand', 'tonstadNightstand', 'TONSTAD oak nightstand'),
      mount,
      bins,
      link('PURRPINGLA hanging organizer', 'organizer', 'PURRPINGLA closet organizer'),
    ],
    fengShui: fs(
      9.1,
      'Highest open airiness score: dropping the North-wall storage line from 58" to a crisp 30⅜" horizontal credenza floods the due-East bed with open space while a glowing TONSTAD bedside lamp warms the headboard flank.',
      'The low shelf keeps the view from the bed open. The gap below the AC sleeve is estimated.',
      [
        { name: 'Wood', state: 'East Flow' },
        { name: 'Fire', state: 'Bedside Lamp' },
        { name: 'Earth', state: 'Low Console' },
        { name: 'Metal', state: 'Balanced' },
        { name: 'Water', state: 'AC Cleared' },
      ],
      ['The console reuses all eight cubes', 'Low storage leaves the upper wall open', 'The nightstand makes room for a bedside light'],
      ['Use the fabric bins for frequently worn clothes', 'Check the closet rod space and bin capacity before choosing this layout']
    ),
  },
  {
    key: 'bedroom-wardrobe', base: 'current', name: '2-door hanging wardrobe + foot-of-bed shelf', group: 'Creative', badge: 'More Hanging Space · ☯ 8.6',
    description: 'Add a second clothes rail in the 30¾-in BRIMNES wardrobe. Pair it with a 27½-in STORKLINTA chest under the wall TV and reuse the cube shelf at the foot of the bed.',
    stats: [['$489.97', 'Wardrobe, chest and mount'], ['74¾ in tall', 'Second hanging clothes rail'], ['~2⅝ in', 'Modeled gap between open door and chest']],
    sweeps: [[62.5, 20.2, 27.5, 14.0], [92.6, 0.5, 15.4, 30.75], [21.0, 51.0, 12.5, 58.0], [99.5, 31.8, 14.0, 13.5]],
    note: 'Tape out the wardrobe and its full door swing next to the new chest. Verify wall anchoring for both pieces, plus clearance to open the chest drawers and reach the window and AC.',
    tvType: 'wall-window', horizontalCube: 'foot-bench', replacesOak: true, dresserH: 47.25, dresserId: 'brimnesWardrobe',
    shopping: [
      link('IKEA BRIMNES 2-Door Wardrobe', 'brimnesWardrobe', 'BRIMNES 2-door wardrobe'),
      link('IKEA STORKLINTA 6-Drawer Dark', 'storklintaDark', 'STORKLINTA tall dark oak chest'),
      mount,
    ],
    fengShui: fs(
      8.6,
      'Maximizes closed vertical clothing containment: turning the wardrobe doors West keeps mirror-free dark wood facing the center rather than loomed head-on toward pillows, while the footboard bench anchors East bed Qi.',
      'Full Double-Closet Zoning · Keeps AC completely unblocked and keeps every piece of clothing behind solid doors.',
      [
        { name: 'Wood', state: 'Structured' },
        { name: 'Fire', state: 'Low' },
        { name: 'Earth', state: 'Grounded' },
        { name: 'Metal', state: 'Strong' },
        { name: 'Water', state: 'Controlled' },
      ],
      ['Adds a second full hanging wardrobe bar + shelves for coats & button-downs', 'Horizontal 8-cube footboard + STORKLINTA 6-drawer cover all folded storage', 'Wardrobe sits on solid wall clear of North AC & East window'],
      ['Add a warm plug-in fabric lamp or salt lamp atop STORKLINTA to soften black BRIMNES Water/Metal weight', 'Anchor tall 74¾" BRIMNES cleanly to studs at the top rail']
    ),
  },
  {
    key: 'dresser-fluted', base: 'underbed', name: 'Fluted walnut + under-bed bins', group: 'Dressers', badge: 'Zero-Shuffle · ☯ 8.9',
    description: 'Least-effort single swap: only replace the oak dresser with a 33⅛-in rounded-corner fluted dark walnut 5-drawer chest, wall-mount the TV above it, and tuck 4 low rolling bins in the clearance already under your bedframe.',
    stats: [['$283.90', 'Chest + mount + bins'], ['33⅛ × 15¾ in', '3 in narrower footprint'], ['14.7 in', 'Open gap to cube shelf']],
    note: 'Swap the dresser, test one bin under the bed, and verify the TV mount’s anchor point on the pier between the windows.',
    tvType: 'wall-window', replacesOak: true, dresserH: 48.0, dresserId: 'amerlifeFluted',
    shopping: [link('AMERLIFE Fluted 5-Drawer', 'amerlifeFluted', 'AMERLIFE fluted 5-drawer chest'), mount, bins],
    fengShui: fs(
      8.9,
      'Best single-swap upgrade: vertical fluted walnut strengthens East/SE Wood growth, warm walnut tone supplies needed Fire against the cool North wall, and rounded corners cure bedside Sha Qi.',
      'Restorative East-West Zoning · Keeps full open center aisle, 0° centered TV, and closed under-bed linen storage.',
      [
        { name: 'Wood', state: 'Strong' },
        { name: 'Fire', state: 'Balanced' },
        { name: 'Earth', state: 'Grounded' },
        { name: 'Metal', state: 'Balanced' },
        { name: 'Water', state: 'Calmed' },
      ],
      ['Only replaces the oak dresser—nothing else moved or discarded', 'Rounded corners eliminate sharp Sha Qi aimed toward the East headboard', 'Warm walnut + oatmeal blackout drapes + pothos balance matte-black TITAN & PC'],
      ['Keep under-bed bins limited to soft linens/seasonal clothes (no heavy metal clutter)', 'Close East blackout drapes at dusk before sunrise heat']
    ),
  },
  {
    key: 'bedroom-suite', base: 'underbed', name: 'TONSTAD dresser + nightstand', group: 'Dressers', badge: 'Oak Suite · ☯ 8.7',
    description: 'Matched brown-oak IKEA suite: replace the oak dresser with TONSTAD 4-drawer + wall-mounted TV + matching TONSTAD bedside nightstand beside your East pillows + 4 under-bed bins.',
    stats: [['$593.89', '4-part brown oak suite'], ['32¼ in', 'Narrower main dresser'], ['15¾ in', 'Matched nightstand + drawer']],
    note: 'How to do it: Remove the 36" oak dresser, tuck the fabric tower cleanly at [31.8, 62.0] and cubes at [31.8, 77.5], then set the matched TONSTAD dresser + bedside nightstand.',
    tvType: 'wall-window', replacesOak: true, replacesFabric: false, dresserH: 35.38, dresserId: 'tonstad4',
    shopping: [
      link('IKEA TONSTAD 4-Drawer', 'tonstad4', 'IKEA TONSTAD 4-drawer oak'),
      link('IKEA TONSTAD Nightstand', 'tonstadNightstand', 'TONSTAD oak nightstand'),
      mount,
      bins,
    ],
    fengShui: fs(
      8.7,
      'Strong bedside Earth grounding: a waist-high brown oak nightstand + warm 2700K lamp anchor the due-East sleep corner while keeping all existing storage in use.',
      'Grounded Bedside Sanctuary · Bedside drawer conceals charging cords; low 35⅜" dresser preserves breathable North window openness.',
      [
        { name: 'Wood', state: 'Strong' },
        { name: 'Fire', state: 'Warm lamp' },
        { name: 'Earth', state: 'Strong' },
        { name: 'Metal', state: 'Balanced' },
        { name: 'Water', state: 'Balanced' },
      ],
      ['Dedicated bedside lamp brings comforting 2700K Fire right by the East headboard', 'Low 35⅜" dresser eliminates tall visual looming opposite pillows', 'All existing storage pieces stay in use'],
      ['Coil phone charger inside nightstand cubby overnight', 'Latch bifold closet doors when working at the North desk']
    ),
  },
  {
    key: 'dresser-storklinta', base: 'current', name: 'STORKLINTA dark 6-drawer', group: 'Dressers', badge: 'Compact 27½" · ☯ 8.4',
    description: 'Compact max-capacity single swap: replace the oak dresser with IKEA’s narrower 27½-in dark oak 6-drawer STORKLINTA—jumping to 6.8 ft³ of clothing storage while opening nearly 20 in of North-wall breathing room.',
    stats: [['$289.98', 'Chest + wall mount'], ['27½ × 18⅞ in', '8½ in narrower'], ['19.8 in', 'Gap to 8-cube shelf']],
    note: 'How to do it: Direct 1-for-1 swap in the North-wall pier if you want maximum drawer volume (6.8 ft³) without touching your bed, desk, cube shelf, or fabric tower.',
    tvType: 'wall-window', replacesOak: true, dresserH: 47.25, dresserId: 'storklintaDark',
    shopping: [link('IKEA STORKLINTA 6-Drawer Dark', 'storklintaDark', 'STORKLINTA tall dark oak chest'), mount],
    fengShui: fs(
      8.4,
      'Highest single-chest storage-to-width ratio: frees 19.8 in on the North wall so Air & Light flow cleanly past the AC sleeve without touching desk or cubes.',
      'Uncluttered North Pier · Dark brown oak anchors the central pier cleanly without harsh jet-black Water glare.',
      [
        { name: 'Wood', state: 'Strong' },
        { name: 'Fire', state: 'Low' },
        { name: 'Earth', state: 'Moderate' },
        { name: 'Metal', state: 'Balanced' },
        { name: 'Water', state: 'Balanced' },
      ],
      ['Largest drawer capacity (6.8 ft³) in just 27½ in of width', 'Generous 5.7 in clearance to desk leg and 19.8 in to cubes'],
      ['Place a round terracotta bowl or trailing plant on top to soften the 47¼" upper edge', 'Mount 80° hinge doorstop behind West entry door']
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
  stats: [['$1,157.98', '5 furniture and lighting additions'], ['0 removed', 'Keeps existing furniture'], ['5 elements', 'Wood · Fire · Earth · Metal · Water']],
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
  name: 'Vinyl stand + swivel chair',
  group: 'Creative add-ons',
  badge: '$629 · ☯ 8.7',
  description: 'Add a walnut record player stand beside the TV and a cream swivel chair in the lounge corner. The existing sectional and coffee table stay in place.',
  stats: [['$629.00', 'Record stand and chair'], ['120 LPs', 'Published record storage'], ['28 in', 'Record stand width']],
  note: 'Pairs rich walnut turntable warmth and a live snake plant with 360° social seating—without swapping out your current coffee table.',
  shopping: [
    link('Walnut vinyl record stand', 'crosleyLiam', 'Crosley Liam record stand'),
    link('Cream swivel chair', 'swivelChair', 'Studio McGee swivel chair'),
  ],
  fengShui: fs(
    8.7,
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
  description: 'Bamboo over-the-toilet cabinet with louvered doors and an open lower shelf.',
  stats: [['$79.99', 'Costway bamboo'], ['~32½ in', 'Modeled tank clearance'], ['24½ × 9 in', 'Footprint']],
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
    ['Natural bamboo warms up the blue tile', 'Louvered doors conceal bottles', 'The storage sits above the tank and preserves the floor aisle'],
    ['Always keep the toilet lid closed and bathroom door latched', 'Use oatmeal/terracotta cotton bath mat & small terracotta pothos']
  ),
};

const bathCombo = {
  key: 'bath-combo', room: 'bath', name: 'Bamboo cabinet + skinny tower', group: 'Max storage', badge: '$102 · ☯ 8.9',
  description: 'Pair the louvered bamboo over-toilet cabinet with the waterproof 8⅜-in 4-drawer floor tower beside the shower curb for complete closed bathroom storage.',
  stats: [['$101.99', '2-piece bath suite'], ['4 drawers', 'Slim floor tower'], ['8⅜ in', 'Floor tower width']],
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
  description: 'The white slatted Doniphan is 7.4 in deep. The model leaves about 36¼ in below the lower shelf.',
  stats: [['$72.99', 'Doniphan slatted'], ['~36¼ in', 'Modeled tank clearance'], ['22.4 × 7.4 in', 'Listed outer footprint']],
  note: 'Measure the tank lid, shutoff and heater against the cabinet footprint and follow the included restraint instructions.',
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
    const overrides = BEDROOM_LAYOUT_OVERRIDES[d.key] || {};
    const added = [];
    for (const s of d.shopping) {
      if (!overrides[s.mesh] || s.mesh === 'TV & support' || s.mesh === 'Under-bed bins') continue;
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
