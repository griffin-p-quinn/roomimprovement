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
  tall: product('STORKLINTA tall 6-drawer dresser', 'IKEA', '$229.99', '27½ × 18⅞ × 47¼ in · 6.8 ft³', 'Anchor as specified. Fits beside the existing oak dresser along the window wall without blocking the open bifold closet door.', ikea('storklinta-6-drawer-dresser-white-anchor-unlock-function-10559281')),
  wide: product('STORKLINTA wide 6-drawer dresser', 'IKEA', '$249.99', '55⅛ × 18⅞ × 29½ in · 8.4 ft³', 'Anchor as specified. Requires moving the 8-cube shelf away from the window wall to keep desk + PC clearance.', ikea('storklinta-6-drawer-dresser-white-anchor-unlock-function-60561248')),
  slim: product('STORKLINTA slim 5-drawer dresser', 'IKEA', '$179.99', '15¾ × 18⅞ × 47¼ in · 3.6 ft³', 'Anchor as specified. Moving the oak dresser to the foot of the bed narrows the chair approach—verify both paths first.', ikea('storklinta-5-drawer-dresser-white-anchor-unlock-function-20559285')),
  costway: product('Costway four-drawer dresser', 'Target', '$114.99', '32 × 16 × 30 in', 'Limited upgrade by itself. Most of the storage gain depends on bins fitting under the bed. Check the AC manual, wall anchor, and drawer reach.', target(85349524)),
  media: product('Furinno Classic TV bench (up to 43-in TVs)', 'Walmart', '$62.96', '38.7 × 11.7 × 23.7 in', 'Check the TV and pedestal footprint against the bench load rating. Pairs with the tall chest beside it along the window wall.', walmart(2277849587)),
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
  bambooOtt: product('Costway Bamboo Louvered Over-the-Toilet Cabinet', 'Target', '$79.99', '24½ × 9 × 67 in · 32½ in tank clearance', 'Freestanding natural bamboo frame with louvered double doors, open lower shelf, and adjustable rear crossbar—zero drilling into blue tile.', target(87512284)),
  slattedOtt: product('Beachcrest Home Doniphan White Slatted Cabinet', 'Wayfair', '$73.99', '21⅝ × 7⅜ × 67 in · 36¼ in tank clearance', 'Ultra-slim 7⅜ in white slatted double-door freestanding space saver with crown molding and generous 36¼ in tank clearance.', 'https://www.wayfair.com/storage-organization/pdp/beachcrest-home-doniphan-freestanding-over-the-toilet-storage-w003072642.html'),
  industrialOtt: product('17 Stories Agassiz Metal & Wood Over-the-Toilet Rack', 'Wayfair', '$69.99', '23¾ × 9⅜ × 68 in · 35 in tank clearance', 'Airy matte-black steel frame with warm rustic brown shelves and wire basket lets blue wall tile show through cleanly.', 'https://www.wayfair.com/storage-organization/pdp/17-stories-agassiz-metal-adjustable-freestanding-over-the-toilet-storage-w100040512.html'),
  espressoOtt: product('Yaheetech Espresso Over-the-Toilet Cabinet', 'Target', '$71.99', '25 × 9 × 65¾ in · 33 in tank clearance', 'Rich espresso shaker double doors with adjustable inner shelf and full-width lower open cubby, standing cleanly on the floor.', 'https://www.target.com/p/yaheetech-over-the-toilet-bathroom-cabinet-with-adjustable-shelf/-/A-88274234'),
  skinnyTower: product('Brightroom 4-Drawer Dark Gray Skinny Tower', 'Target', '$22.00', '8⅜ × 14¼ × 31¾ in', 'Waterproof matte dark-gray 4-drawer freestanding floor tower that tucks against the back tile wall beside the shower curb clear of the toilet and vanity.', 'https://www.target.com/p/4-drawer-skinny-tower-dark-gray-brightroom/-/A-83640808'),
  amerlifeFluted: product('AMERLIFE Fluted 5-Drawer Walnut Chest', 'Target', '$219.99', '33⅛ × 15¾ × 48 in', 'Tall 5-drawer fluted dark walnut chest—3 in narrower than your oak dresser so you keep generous breathing room beside the standing desk and 8-cube shelf.', 'https://www.target.com/p/amerlife-fluted-5-drawer-modern-chest-dresser-with-pine-handles-rounded-corners-anti-tip-48-tall-wood-storage-organizer-dark-walnut/-/A-1007578351'),
  tonstad4: product('IKEA TONSTAD 4-Drawer Dresser', 'IKEA', '$379.99', '32¼ × 18½ × 35⅜ in · 4.0 ft³', 'Brushed brown-stained oak veneer with soft-closing drawers and solid oak knobs—3¾ in narrower than your oak dresser with comfortable low height for wall-mounted TV viewing.', ikea('tonstad-4-drawer-dresser-brown-stained-oak-veneer-00614612')),
  storklintaDark: product('IKEA STORKLINTA 6-Drawer Tall Dresser, Dark Oak', 'IKEA', '$249.99', '27½ × 18⅞ × 47¼ in · 6.8 ft³', 'Dark brown oak-effect 6-drawer chest delivering more storage (6.8 ft³) than the current oak dresser in 8½ in less width, staying completely clear of the AC unit and desk.', ikea('storklinta-6-drawer-dresser-dark-brown-oak-effect-anchor-unlock-function-70559278')),
  darinBlack: product('Wade Logan Darin 5-Drawer Black Oak Chest', 'Wayfair', '$219.99', '31⅜ × 15⅝ × 47¼ in', 'Slim architectural black oak 5-drawer chest with minimalist pulls—leaves wide floor breathing room on the window wall.', 'https://www.wayfair.com/furniture/pdp/wade-logan-darin-313-w-5-drawer-wood-dresser-w008606990.html'),
  astridSlim: product('Ebern Designs Astrid Slim 6-Drawer Chest', 'Wayfair', '$209.99', '19¾ × 16½ × 50 in', 'Under-20-inch-wide dark espresso 6-drawer tower that slips neatly beside your existing oak dresser.', 'https://www.wayfair.com/furniture/pdp/ebern-designs-astrid-simplistic-6-drawer-1975w-x-50h-x-165d-lingerie-chest-w005417183.html'),
  flutedConsole: product('Ebern Designs Stanton 55" Fluted Walnut TV Console', 'Wayfair', '$197.99', '55 × 15¾ × 23¼ in', 'Light walnut TV media stand with vertical fluted cabinet doors, open center shelves, and 6¼ in mid-century legs.', 'https://www.wayfair.com/furniture/pdp/ebern-designs-stanton-55-light-walnut-fluted-tv-stand-w114561777.html'),
  liftTable: product('39" Walnut Lift-Top Coffee Table', 'Target', '$179.99', '39⅜ × 18⅞ × 15 in', 'Mid-century walnut coffee table with hidden interior compartment and lower shelf that keeps walkways open.', 'https://www.target.com/p/39-walnut-lift-top-coffee-table-with-hidden-storage-compartment-and-shelf-mid-century-modern-wood-desk-for-living-room-apartment-office-dorm/-/A-1012413266'),
  arcLamp: product('Brightech Logan Brass & Marble Arc Lamp', 'Target', '$149.99', '44 × 17 × 76 in', 'Heavy black marble base tucks beside the sectional while its antiqued brass arc suspends a 17 in drum shade overhead.', 'https://www.target.com/p/brightech-logan-mid-century-includes-led-light-bulb-marble-base-arc-floor-lamp-antiqued-brass/-/A-92357045'),
  stallShoe: product('IKEA STÄLL 4-Compartment Oak Shoe Cabinet', 'IKEA', '$179.99', '37¾ × 6¾ × 35⅜ in', 'Ultra-shallow 6¾ in oak veneer cabinet hugs the entry wall and conceals shoes behind grain-matched tilt drawers.', ikea('stall-shoe-cabinet-with-4-compartments-oak-veneer-40530229')),
  swivelChair: product('Studio McGee Cream & Brass Swivel Chair', 'Target', '$380.00', '29¼ × 27¼ × 29½ in', 'Compact 360° barrel swivel chair in textured cream upholstery with an antique brass plinth base.', 'https://www.target.com/p/upholstered-swivel-accent-chair-with-antique-brass-base-cream-threshold-designed-with-studio-mcgee/-/A-94921713'),
};

export const regions = {
  bedroom: { label: 'Bedroom', initial: 'window-bed', steps: ['Overview', 'Doorway', 'From the bed', 'Desk nook', 'Storage', 'AC wall', 'Closet', 'Overhead'], scan: 'scan' },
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
    'Existing fabric drawer tower': [31.8, 63.0, 13.2, 13.5],
    'Existing 8-cube shelf': [31.8, 77.5, 15.4, 30.4],
    'Laundry hamper': [1.0, 26.0, 17.0, 11.7],
  },
  wide: {
    ...BASE_BEDROOM_OVERRIDE,
    'TV & support': [63.5, 1.5, 32.2, 14.9],
    'Existing fabric drawer tower': [31.8, 63.0, 13.2, 13.5],
    'Existing 8-cube shelf': [31.8, 77.5, 15.4, 30.4],
    'Laundry hamper': [1.0, 26.0, 17.0, 11.7],
  },
  media: {
    ...BASE_BEDROOM_OVERRIDE,
    'Furinno Classic 43-inch TV stand': [60.8, 1.3, 38.7, 11.7],
    'TV & support': [65.5, 1.3, 29.2, 20.2],
    'IKEA STORKLINTA tall six-drawer': [99.8, 1.3, 27.5, 18.9],
    'Existing fabric drawer tower': [31.8, 63.0, 13.2, 13.5],
    'Existing 8-cube shelf': [31.8, 77.5, 15.4, 30.4],
    'Laundry hamper': [1.0, 26.0, 17.0, 11.7],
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
    'Laundry hamper': [80.5, 1.5, 17.0, 11.7],
  },
  'storage-bed': {
    Bed: [61.2, 22.2, 66.6, 86.9],
    'Under-bed bins': [74.5, 34.0, 39.2, 71.4],
    'Gaming PC tower': [0.8, 3.2, 9.2, 19.2],
    'Desk & monitors': [10.8, 1.0, 49.5, 24.0],
    'Desk chair': [30.1, 17.6, 26.0, 24.4],
    'Existing 8-cube shelf': [31.6, 77.5, 15.4, 30.4],
    'Existing fabric drawer tower': [47.4, 94.9, 13.5, 13.2],
    'Laundry hamper': [31.6, 64.5, 17.0, 11.7],
  },
  'swap-walls': {
    Bed: [40.8, 0.0, 87.0, 66.6],
    'Sauder River Ranch': [3.0, 1.5, 31.7, 18.3],
    'Existing 8-cube shelf': [31.8, 77.5, 15.4, 30.4],
    'Existing fabric drawer tower': [48.0, 95.5, 13.5, 13.2],
    'Gaming PC tower': [70.2, 89.5, 9.2, 19.2],
    'TV & support': [48.0, 91.5, 31.0, 17.4],
    'Desk & monitors': [80.0, 86.1, 49.5, 23.5],
    'Desk chair': [91.8, 67.1, 26.0, 25.0],
    'Laundry hamper': [124.2, 67.2, 11.7, 17.0],
  },
  'desk-in-back': {
    Bed: [34.0, 22.8, 66.6, 86.9],
    'Existing fabric drawer tower': [113.0, 2.0, 13.5, 13.2],
    'Laundry hamper': [101.2, 19.5, 11.7, 17.0],
    'Gaming PC tower': [118.0, 16.0, 9.2, 19.2],
    'Existing 8-cube shelf': [120.5, 40.0, 15.4, 30.4],
    'Desk & monitors': [104.1, 89.8, 31.5, 19.7],
    'Desk chair': [106.8, 70.8, 26.0, 24.4],
  },
  'dresser-fluted': {
    ...BASE_BEDROOM_OVERRIDE,
    'AMERLIFE Fluted 5-Drawer': [64.5, 1.3, 33.1, 15.7],
    'TV & support': [63.9, 1.5, 34.2, 11.0],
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
  'dresser-black': {
    ...BASE_BEDROOM_OVERRIDE,
    'Wade Logan Darin 5-Drawer': [64.5, 1.3, 31.3, 15.6],
    'TV & support': [63.1, 1.5, 34.2, 11.0],
  },
  'dresser-slim': {
    ...BASE_BEDROOM_OVERRIDE,
    'Astrid Slim 6-Drawer': [102.5, 1.3, 19.75, 16.5],
    'Existing fabric drawer tower': [31.8, 63.0, 13.2, 13.5],
    'Existing 8-cube shelf': [31.8, 77.5, 15.4, 30.4],
    'Laundry hamper': [1.0, 26.0, 17.0, 11.7],
    'TV & support': [63.4, 6.8, 34.2, 11.0],
  },
};

export const BEDROOM_LAYOUT_YAWS = {
  split: { 'Existing oak dresser': 180 },
  'storage-bed': { Bed: -90, 'Existing fabric drawer tower': -90 },
  'swap-walls': { 'Desk & monitors': 180, 'Gaming PC tower': 180, 'Desk chair': 180, 'Existing fabric drawer tower': 0, 'Existing 8-cube shelf': 0 },
  'add-tall': { 'IKEA STORKLINTA tall six-drawer': 180 },
  media: { 'IKEA STORKLINTA tall six-drawer': 180 },
  'desk-in-back': { 'Desk chair': 180, 'Existing fabric drawer tower': 90, 'Existing 8-cube shelf': 0 },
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
  current: { name: 'Current bedroom', description: 'The gaming PC tower sits on the floor between the left desk leg and wall, with a small gap between the right desk leg and the 36-in oak dresser.', note: 'Use Closet to see the estimated two-panel door swing, and notice how tight the window wall is once you account for the PC tower + standing desk + 8-cube shelf.', tvType: 'existing' },
  underbed: { badge: 'Start here', description: 'Keep the oak dresser and its TV stand. Add low bins for seasonal clothes and leave the closet approach free of new furniture.', note: 'Buy one bin and check its pull path first. Keep the hamper movable and park it clear of the door when opening the closet.', tvType: 'existing', shopping: [bins, organizer] },
  'remove-oak': { name: 'Remove oak + floor stand', badge: 'Oak-free trial', description: 'Replace the oak with a freestanding TV stand and use low bins under the existing bed. This keeps new cabinets away from the closet.', stats: [['$88.91','Stand + four bins'], ['~22 × 15 in','Modeled stand base'], ['−3.1 to −0.3 ft³','Estimated net storage vs. oak']], note: 'This frees floor area but can reduce clothing storage. Check TV compatibility, the stand base, AC airflow, and bin fit before removing the dresser.', tvType: 'floor', base: 'underbed', renderKey: null, shopping: [stand, bins, organizer] },
  'add-tall': { badge: 'Clear of closet door', description: 'The tall chest fits beside the oak dresser along the window wall, leaving both the closet door and hamper clear.', note: 'Anchor as specified and verify AC airflow along the window wall. Every item clears the open bifold door.', tvType: 'existing', shopping: [tall] },
  wide: { badge: 'Tight fit · Verify width', description: 'A 55⅛-in wide dresser requires moving the 8-cube shelf away from the window wall; measure your exact desk + PC span carefully first.', note: 'Wide double dressers crowd the 128-in window wall once the PC tower and desk are accounted for. Prefer the 27½–33⅛ in tall dressers under the Dressers filter unless relocating the cube shelf.', shopping: [link('IKEA STORKLINTA wide six-drawer', 'wide', 'Wide dresser'), mount] },
  medium: { shopping: [link('Costway JZ10095 four-drawer chest', 'costway', 'Shallow dresser'), bins, mount] },
  media: { badge: 'Clear of closet door', note: 'The tall chest sits beside the TV bench along the window wall with full drawer clearance while every door swing stays clear.', shopping: [link('Furinno Classic 43-inch TV stand', 'media', 'TV bench'), tall] },
  split: { badge: 'Tight access', note: 'The relocated oak sits just outside the open closet door while leaving room along the foot of the bed.', shopping: [link('IKEA STORKLINTA slim five-drawer', 'slim', 'Slim dresser'), mount] },
  'storage-bed': {
    name: 'Turn bed + under-bed bins',
    badge: 'Existing frame + bins',
    base: 'underbed',
    replacesOak: true,
    tvType: 'floor',
    renderKey: null,
    description: 'Rotate your existing bedframe 90° and add low rolling bins in the open clearance already underneath it—no new storage bed needed.',
    stats: [['$88.91', 'Stand + four bins'], ['27 in', 'Space at bed foot'], ['Existing frame', 'Uses under-bed clearance']],
    note: 'Uses the open clearance under your current bedframe instead of replacing it with a storage bed. Check mattress orientation, closet door swing, and pull paths for the bins.',
    shopping: [bins, stand],
  },
  'swap-walls': { badge: 'Trial with what you own', note: 'Shifting the desk clear of the open closet door keeps both entry and closet routes passable before buying a replacement chest.', shopping: [link('Sauder River Ranch', 'sauder', 'Walnut chest'), mount] },
  'desk-in-back': { badge: 'Tight access', note: 'Pulling the bed slightly west keeps the compact rear desk, rotated cube shelf, and closet door clear of collisions.', shopping: [link('Grain Wood Furniture Greenport', 'greenport', 'Pine chest'), link('Desk & monitors', 'desk', 'Compact desk'), mount] },
};

const proposedDressers = [
  {
    key: 'dresser-fluted', base: 'current', name: 'Fluted walnut 5-drawer', group: 'Dressers', badge: '33⅛" · Replaces oak',
    description: 'Replace the 36-in oak dresser with a narrower 33⅛-in fluted dark walnut 5-drawer chest and mount the TV above it—keeps a generous gap to the desk leg and cube shelf.',
    stats: [['$219.99', 'Target chest price'], ['33⅛ × 15¾ in', 'Compact footprint'], ['14.7 in', 'Clear gap to cube shelf']],
    note: 'Leaves ~4.2 in from desk edge (5.2 in from desk leg) and 14.7 in clear before the 8-cube shelf—verify AC clearance along the window wall.',
    tvType: 'wall-window', replacesOak: true, dresserH: 48.0, dresserId: 'amerlifeFluted',
    shopping: [link('AMERLIFE Fluted 5-Drawer', 'amerlifeFluted', 'AMERLIFE fluted 5-drawer chest'), mount],
  },
  {
    key: 'dresser-tonstad', base: 'current', name: 'TONSTAD oak 4-drawer', group: 'Dressers', badge: '32¼" · Low TV',
    description: 'Swap in IKEA’s brushed brown-stained oak TONSTAD 4-drawer dresser (3¾ in narrower than current oak) at an easy-viewing 35⅜ in height for the wall-mounted TV.',
    stats: [['$379.99', 'IKEA dresser'], ['32¼ × 18½ in', 'Compact footprint'], ['15.5 in', 'Clear gap to cube shelf']],
    note: 'Matches the existing oak height neighborhood while giving you 4.2 in beside the desk and 15½ in open wall space before the cube shelf.',
    tvType: 'wall-window', replacesOak: true, dresserH: 35.38, dresserId: 'tonstad4',
    shopping: [link('IKEA TONSTAD 4-Drawer', 'tonstad4', 'IKEA TONSTAD 4-drawer oak'), mount],
  },
  {
    key: 'dresser-storklinta', base: 'current', name: 'STORKLINTA dark 6-drawer', group: 'Dressers', badge: '27½" · Most storage',
    description: 'Trade the 36-in oak dresser for a 27½-in-wide tall 6-drawer dark oak chest that beats the oak dresser vertically (6.8 ft³) in 8½ in less width.',
    stats: [['$249.99', 'IKEA 6-drawer'], ['27½ × 18⅞ in', '8½ in narrower'], ['19.8 in', 'Clear gap to cube shelf']],
    note: 'Saves 8½ in of precious wall span while jumping to 6.8 ft³ capacity; clears both desk leg (5.7 in) and 8-cube shelf (19.8 in) comfortably.',
    tvType: 'wall-window', replacesOak: true, dresserH: 47.25, dresserId: 'storklintaDark',
    shopping: [link('IKEA STORKLINTA 6-Drawer Dark', 'storklintaDark', 'STORKLINTA tall dark oak chest'), mount],
  },
  {
    key: 'dresser-black', base: 'current', name: 'Darin black 5-drawer', group: 'Dressers', badge: '31⅜" · Slim dark oak',
    description: 'Replace the wide oak unit with a slim 31⅜-in matte black oak 5-drawer chest to open relaxed breathing room on both sides.',
    stats: [['$219.99', 'Chest price'], ['31⅜ × 15⅝ in', 'Slim base'], ['16.5 in', 'Clear gap to cube shelf']],
    note: 'Leaves ~4.2 in beside the desk and 16½ in open wall before the cube shelf; mount the TV neatly above the 47¼ in top.',
    tvType: 'wall-window', replacesOak: true, dresserH: 47.2, dresserId: 'darinBlack',
    shopping: [link('Wade Logan Darin 5-Drawer', 'darinBlack', 'Darin black oak 5-drawer chest'), mount],
  },
  {
    key: 'dresser-slim', base: 'current', name: 'Astrid espresso tower', group: 'Dressers', badge: '19¾" · Keeps oak',
    description: 'Keep your existing oak dresser and TV in place and slip a 19¾-in-wide espresso 6-drawer tower beside it.',
    stats: [['$209.99', 'Tower price'], ['19¾ × 16½ in', 'Tower footprint'], ['50 in', 'Vertical storage']],
    note: 'Relocates the 8-cube shelf & hamper near the closet while adding 6 extra drawers with zero wall mounting.',
    tvType: 'existing', dresserId: 'astridSlim',
    shopping: [link('Astrid Slim 6-Drawer', 'astridSlim', 'Astrid slim 6-drawer chest')],
  },
];

const livingCurrent = { key: 'living-current', room: 'living', name: 'Current living room', group: 'Reference', description: 'The sectional faces the solid TV wall, with the windows on the adjacent long wall. The common area also includes the round table by the hall.', stats: [['~113 × 72 in','Sectional footprint'],['~32 in','Round table diameter']], note: 'Footprints are approximate from the scan. Use the TV wall and Round table views to check the corrected orientation.', shopping: [] };
const livingFengShui = {
  key: 'living-feng-shui',
  room: 'living',
  name: 'Feng Shui balanced lounge',
  group: 'Feng Shui',
  badge: 'Feng Shui Pick',
  description: 'Combine the 5 highest-scoring Feng Shui upgrades—brass arc lamp (Fire), cream swivel chair (Social embrace), walnut lift-top table (+5 in clearance), fluted walnut TV console (Wood), and slim oak shoe cabinet (clean Ming Tang)—with warm terracotta accents and a snake plant.',
  stats: [['$1,087.96', '5-piece Feng Shui combo'], ['25 in', 'Entry lane past STÄLL'], ['5 elements', 'Wood · Fire · Earth · Metal · Water']],
  note: 'Replacing the 49-in coffee table with the 39-in walnut lift-top table lets the brass swivel chair tuck 5 in east (widening the entry lane past STÄLL to ~25 in), while shifting the rug 7 in west anchors the lounge island.',
  shopping: [
    link('Brass arc floor lamp', 'arcLamp', 'Brightech Logan arc lamp'),
    link('Cream swivel chair', 'swivelChair', 'Studio McGee swivel chair'),
    link('Lift-top coffee table', 'liftTable', 'Walnut lift-top coffee table'),
    link('Walnut TV console', 'flutedConsole', '55" fluted walnut TV stand'),
    link('STÄLL oak shoe cabinet', 'stallShoe', 'IKEA STÄLL oak shoe cabinet'),
  ],
};
const livingSeating = { key: 'living-seating', room: 'living', name: 'Chairs at the round table', group: 'Dining nook', description: 'Keep the sectional and TV where they are. Add two folding chairs at opposite ends of the existing round table, along the long axis of the hall.', stats: [['~32 in','Existing round table diameter'],['$70','Pair at regular price'],['17⅜ in','Width of one chair']], note: 'Start with one chair. Keep the doorway-side chair folded when it isn’t needed, and tape out the pullback space before setting up both.', shopping: [link('Round-table chairs','chairs','FRÖSVI folding chairs')] };
const livingReset = { key: 'living-reset', room: 'living', name: 'Coffee table tray + throw', group: 'Small upgrades', badge: 'Start here', description: 'Keep the sectional, table and rug. Give remotes and small items one place to land. Add a throw if you want a change in texture.', stats: [['$30', 'First purchase'], ['$50.09', 'Tray and optional throw'], ['0 in', 'Added floor footprint']], note: 'The tray and folded throw are approximate placements on the captured furniture. Clear the table and the route beside the sectional before adding anything.', shopping: [link('Wood tray', 'tray', 'Coffee-table tray'), link('Knit throw', 'throw', 'Optional knit throw')] };
const livingOttoman = { key: 'living-ottoman', room: 'living', name: 'Storage ottoman', group: 'Furniture swap', badge: 'Replaces coffee table', description: 'Put a compact, hinged ottoman on the rug in the coffee table’s spot. It stores blankets and doubles as a footrest.', stats: [['$62', 'Ottoman list price'], ['30 × 14.7 in', 'Ottoman footprint']], note: 'Test lid access from the sofa. The padded top is best for feet and a removable tray.', shopping: [link('Storage ottoman','ottoman','Hinged ottoman'), link('Wood tray','tray','Optional removable tray')] };
const livingConsole = { key: 'living-console', room: 'living', name: 'Fluted walnut TV console', group: 'Furniture swap', badge: 'South TV wall', description: 'Replace the plain white stand beneath the TV with a 55-in light walnut fluted console on mid-century legs.', stats: [['$197.99', 'Console price'], ['55 × 15¾ in', 'Console footprint'], ['23¼ in', 'Height']], note: 'Includes dual fluted side cabinets, open center media shelves, and rear cable cutouts for clean cord management.', shopping: [link('Walnut TV console', 'flutedConsole', '55" fluted walnut TV stand')] };
const livingLiftTable = { key: 'living-lift-table', room: 'living', name: 'Walnut lift-top coffee table', group: 'Furniture swap', badge: 'Hidden storage', description: 'Swap in a slimmer 39⅜-in walnut lift-top coffee table with an enclosed storage compartment and lower display shelf.', stats: [['$179.99', 'Table price'], ['39⅜ × 18⅞ in', 'Slimmer footprint'], ['15 in', 'Closed height']], note: 'Slim 18⅞ in depth widens the path around the chaise while doubling as a lift-top laptop desk.', shopping: [link('Lift-top coffee table', 'liftTable', 'Walnut lift-top coffee table'), link('Wood tray', 'tray', 'Optional wood tray')] };
const livingArcLamp = { key: 'living-arc-lamp', room: 'living', name: 'Brass & marble arc lamp', group: 'Lighting & accents', badge: 'No hardwiring', description: 'Tuck a black marble base beside the sectional’s window corner and sweep an antiqued brass arc shade over the lounge.', stats: [['$149.99', 'Lamp price'], ['76 in', 'Overhead height'], ['44 in', 'Horizontal reach']], note: 'Weighted marble base clears the bar table and sectional arm while illuminating both sofa and coffee table.', shopping: [link('Brass arc floor lamp', 'arcLamp', 'Brightech Logan arc lamp')] };
const livingShoeCab = { key: 'living-shoe-cab', room: 'living', name: 'STÄLL oak entryway shoe cabinet', group: 'Entry storage', badge: 'Ultra-slim 6¾ in', description: 'Line the west wall beside the entry with an IKEA STÄLL 4-compartment oak veneer shoe cabinet at only 6¾ in deep.', stats: [['$179.99', 'Cabinet price'], ['37¾ × 6¾ in', 'Slim depth'], ['16+ pairs', 'Flip compartments']], note: 'Front legs sit clear of baseboards so the back rests flush against the west wall without crowding the entry path.', shopping: [link('STÄLL oak shoe cabinet', 'stallShoe', 'IKEA STÄLL oak shoe cabinet')] };
const livingSwivel = { key: 'living-swivel', room: 'living', name: 'Cream & brass swivel chair', group: 'Seating', badge: 'Conversation corner', description: 'Add a compact 29¼-in cream barrel swivel chair with an antique brass plinth in the open lounge corner.', stats: [['$380.00', 'Chair price'], ['29¼ × 27¼ in', 'Compact footprint'], ['360°', 'Swivel base']], note: 'Pivots cleanly between sectional conversation and the TV wall with generous clearance around the coffee table.', shopping: [link('Cream swivel chair', 'swivelChair', 'Studio McGee swivel chair')] };

const bathCurrent = { key: 'bath-current', room: 'bath', name: 'Current bathroom', group: 'Reference', description: 'Blue tile, vanity beside the door, toilet on the same wall, and a curtained shower opposite.', stats: [], note: 'The scan supplies the threshold. The photos establish fixture order and finishes. Interior dimensions are estimates.', shopping: [] };
const bathShelves = { key: 'bath-shelves', room: 'bath', name: 'Open shelves over the toilet', group: 'Over-toilet', badge: 'Open metal frame', description: 'A freestanding matte-black steel shelf stands on the floor and starts its shelves above the tank—zero drilling into the blue tile.', stats: [['$59.99', 'FRÖSJÖN floor rack'], ['25⅝ in', 'Frame width'], ['61⅜ in', 'Total height']], note: 'Fixture locations follow the photos. Verify floor leg width between the vanity and baseboard heater, water shutoff access, and tank-lid lift before buying.', shopping: [link('Over-toilet shelves','shelves','FRÖSJÖN floor shelf')] };
const bathCabinet = { key: 'bath-cabinet', room: 'bath', name: 'Closed storage above the toilet', group: 'Over-toilet', description: 'A freestanding floor-standing etagere hides toiletries behind two doors above the toilet tank, with an open lower shelf and no tile drilling.', stats: [['$120','Threshold etagere'],['34 in','Floor-to-shelf height'],['24½ in','Frame width']], note: 'Verify leg clearance around the toilet base, baseboard heater, and water line. Doors open above the tank without touching the vanity mirror.', shopping: [link('Floor-standing cabinet','bathCabinet','Threshold space saver')] };
const bathBamboo = { key: 'bath-bamboo', room: 'bath', name: 'Bamboo louvered cabinet', group: 'Over-toilet', badge: 'Feng Shui Pick', description: 'Warm varnished bamboo over-the-toilet cabinet with louvered double doors and open lower shelf, zero tile drilling.', stats: [['$79.99', 'Costway bamboo'], ['32½ in', 'Tank clearance'], ['24½ × 9 in', 'Footprint']], note: 'Natural bamboo Wood/Earth balances the blue tile’s strong Water element, louvered doors hide drain clutter, and the adjustable rear crossbar clears baseboard heat and shutoffs.', shopping: [link('Bamboo over-toilet cabinet', 'bambooOtt', 'Costway bamboo cabinet')] };
const bathSlatted = { key: 'bath-slatted', room: 'bath', name: 'White slatted narrow cabinet', group: 'Over-toilet', badge: 'Ultra-slim 7⅜ in', description: 'Beachcrest Doniphan painted white slatted cabinet hugs the back wall at just 7⅜ in deep with 36¼ in tank clearance.', stats: [['$73.99', 'Doniphan slatted'], ['36¼ in', 'Tank clearance'], ['21⅝ × 7⅜ in', 'Slim footprint']], note: 'Compact 21⅝ in width leaves generous elbow room beside both the vanity and baseboard heater.', shopping: [link('White slatted cabinet', 'slattedOtt', 'Doniphan white slatted cabinet')] };
const bathIndustrial = { key: 'bath-industrial', room: 'bath', name: 'Black steel + rustic wood rack', group: 'Over-toilet', badge: 'Airy open frame', description: '17 Stories black tubular steel over-the-toilet rack with warm rustic wood shelves and wire drying basket.', stats: [['$69.99', 'Agassiz rack'], ['35 in', 'Tank clearance'], ['23¾ × 9⅜ in', 'Footprint']], note: 'Open steel uprights keep the blue wall tile visible so the small bath feels larger.', shopping: [link('Industrial wood & metal rack', 'industrialOtt', '17 Stories Agassiz rack')] };
const bathEspresso = { key: 'bath-espresso', room: 'bath', name: 'Espresso shaker cabinet + cubby', group: 'Over-toilet', badge: 'Rich contrast', description: 'Yaheetech dark espresso shaker cabinet with double doors above a full-width open lower cubby.', stats: [['$71.99', 'Yaheetech espresso'], ['33 in', 'Tank clearance'], ['25 × 9 in', 'Footprint']], note: 'Freestanding floor frame contrasts with blue tile while keeping extra towels hidden behind shaker doors.', shopping: [link('Espresso over-toilet cabinet', 'espressoOtt', 'Yaheetech espresso cabinet')] };
const bathTower = { key: 'bath-tower', room: 'bath', name: 'Skinny 4-drawer floor tower', group: 'Beside-shower', badge: 'Fits 8⅜ in gap', description: 'Waterproof dark-gray 4-drawer Brightroom skinny tower tucked against the back blue-tile wall beside the shower curb, clear of the toilet and door.', stats: [['$22.00', 'Brightroom tower'], ['8⅜ × 14¼ in', 'Narrow footprint'], ['31¾ in', 'Counter height']], note: 'Sits cleanly between the baseboard heater and shower pocket wall—can pair with any over-the-toilet shelf.', shopping: [link('Dark gray skinny tower', 'skinnyTower', 'Brightroom 4-drawer tower')] };
const bathWall = { key: 'bath-wall', room: 'bath', name: 'Shower and towel accessories', group: 'Small upgrades', badge: 'Check the surface', description: 'The shower already has a shelf. Use a suction basket only if you need another place for bottles.', stats: [['$13.98', 'Basket + hook pack'], ['0 in', 'Added floor footprint']], note: 'Choose mounting spots on a compatible smooth surface and check the load limits. The tile joints can interfere with suction.', shopping: [link('Shower basket', 'caddy', 'Shower basket'), link('Suction hooks', 'hooks', 'Suction hooks')] };
const bathCart = { key: 'bath-cart', room: 'bath', name: 'Try a slim cart', group: 'Beside-shower', badge: 'Measure first', description: 'A narrow rolling cart could hold towels and refills in an unused slot.', stats: [['$17.99', 'Cart list price'], ['21¼ × 7⅛ in', 'Cart footprint']], note: 'A cart could take useful floor space in this bath. Buy only if the taped footprint clears the door and fixtures.', shopping: [link(null, 'cart', 'Slim cart')] };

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
  const dresserSeeds = proposedDressers.map((d) => ({
    ...baseline,
    renderKey: null,
    customGlyph: true,
    renderNote: 'Live 3D furniture proposal in the reconstructed bedroom shell.',
    ...d,
    parts: baseline.parts
      .filter((pt) => !d.replacesOak || pt.name !== 'Oak dresser')
      .concat([{
        name: d.shopping[0].mesh.split(' ').slice(0, 2).join(' '),
        mesh: d.shopping[0].mesh,
        bounds: BEDROOM_LAYOUT_OVERRIDES[d.key][d.shopping[0].mesh],
        type: d.key === 'dresser-black' ? 'dark-storage' : 'storage',
        product: d.dresserId,
      }]),
  }));
  const intro = ['current', 'underbed', 'remove-oak'];
  const ordered = [study, ...intro.map((key) => source.find((p) => p.key === key)), ...source.filter((p) => !intro.includes(p.key)), ...dresserSeeds];
  return [...ordered.map((raw) => {
    const update = bedroomUpdates[raw.key];
    const p = { room: 'bedroom', renderKey: raw.key, renderNote: previous, shopping: [], ...raw, ...update };
    if (p.key === 'remove-oak') {
      p.parts = underbed.parts.filter(({ name }) => name !== 'Oak dresser');
      p.sweeps = underbed.sweeps.filter(([u, v]) => u !== 63.1 || v !== 17.8);
    }
    p.parts = [...p.parts, ...(p.turn ? [] : [hamper, pcTower])].map((part) => ({ ...part }));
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
      if (overrides?.[part.mesh] && part.type !== 'bin') part.bounds = [...overrides[part.mesh]];
      part.product = p.shopping.find(({ mesh }) => mesh === part.mesh)?.id;
    }
    const activeHamper = p.parts.find((part) => part.type === 'hamper');
    p.closetConflicts = p.parts.filter(({ bounds, type }) => !['hamper', 'bin'].includes(type) && intersects(bounds, closet.reserve)).map(({ name }) => name);
    p.hamperConflicts = activeHamper
      ? p.parts.filter((part) => !['hamper', 'bin'].includes(part.type) && part !== activeHamper && intersects(part.bounds, activeHamper.bounds)).map(({ name }) => name)
      : [];
    return p;
  }), livingCurrent, livingFengShui, livingSeating, livingReset, livingOttoman, livingConsole, livingLiftTable, livingArcLamp, livingShoeCab, livingSwivel,
  bathCurrent, bathBamboo, bathShelves, bathCabinet, bathSlatted, bathIndustrial, bathEspresso, bathTower, bathWall, bathCart];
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
