import { annexOptions } from './annex-data.js';
import { annexViewpoints } from './annex.js';
import { livingRefreshOptions, livingRefreshProducts } from './living-refresh.js';
import windowStudy from './window-layout.json' with { type: 'json' };

const ikea = (slug) => `https://www.ikea.com/us/en/p/${slug}/`;
const walmart = (id) => `https://www.walmart.com/ip/${id}`;
const target = (id) => `https://www.target.com/p/-/A-${id}`;

const product = (name, store, price, size, detail, url) => ({
  name, store, price, size, detail, url, cents: Math.round(Number.parseFloat(price.slice(1)) * 100),
});

export const products = {
  ...livingRefreshProducts,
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
  paddedChairs: product('Mainstays padded folding chairs, set of two', 'Walmart', '$49.97 per pair', '18½ × 18½ × 30.1 in listed overall size', 'Fabric-padded seats and backs with black steel frames. The listing gives conflicting seat widths and depths, so the cushion shape is based on the product photos. The listed 16-in seat height is about 13½ in below your tabletop.', walmart(14184670404)),
  sandsbergChair: product('SANDSBERG stackable dining chair, black', 'IKEA', '$15 each', '15⅜ × 18½ × 30⅜ in', 'Steel legs and a wipe-clean seat and back. IKEA Family price is $12 each Dec 1–21, 2026, while supplies last.', ikea('sandsberg-chair-black-30605423')),
  haugaChair: product('HAUGA solid pine dining chair, white', 'IKEA', '$45 each', '15¾ × 19¼ × 34¼ in', 'A traditional white ladder-back chair with a 17¾-in seat height. IKEA Family price is $36 each Dec 1–21, 2026, while supplies last.', ikea('hauga-chair-white-10576718')),
  teodoresChair: product('TEODORES stackable dining chair, black', 'IKEA', '$55 each', '18⅛ × 21¼ × 31½ in', 'A shaped, wipe-clean seat on a steel frame. IKEA Family price is $44 each Dec 1–21, 2026, while supplies last.', ikea('teodores-chair-black-80530623')),
  raskog: { ...product('RÅSKOG small utility cart, white', 'IKEA', '$29.99', '15 × 11 × 24 in', 'Use the small size. Three steel trays for cables, headphones and desk supplies. Lock the casters when it is parked.', ikea('raskog-utility-cart-white-00586789')), cents: 2999, sku: '005.867.89' },
  kuggis: product('KUGGIS box with bamboo lid', 'IKEA', '$19.99 each', '10¼ × 13¾ × 6 in', 'Measure one cubby’s clear opening and depth. Use the boxes for cables, controllers and remotes, and leave ventilated space for powered electronics.', ikea('kuggis-box-with-lid-white-bamboo-s39561288')),
  tiskenBasket: product('TISKEN suction shower basket', 'IKEA', '$8.99', '11 × 6¾ × 6¾ in', 'Mount inside the shower on flat, smooth tile. Keep suction cups off grout lines and follow IKEA’s load limit.', ikea('tisken-basket-with-suction-cup-white-40381253')),
  tiskenHooks: product('TISKEN suction hooks', 'IKEA', '$4.99 per pair', '2 hooks', 'For a light washcloth or hand towel on smooth wall tile near the vanity.', ikea('tisken-hook-with-suction-cup-white-70381275')),
  enudden: product('ENUDDEN over-door towel hooks', 'IKEA', '$9.99', '13¾ × 5⅛ in · 1½-in door thickness', 'Slip the rack over the bathroom door for hand towels and a robe. Confirm the thickness and top gap, then check the door fully closes and opens with towels on the hooks.', ikea('enudden-hanger-for-door-white-60251665')),
  bambooOtt: product('Costway Bamboo Louvered Over-the-Toilet Cabinet', 'Target', '$84.99', '24½ × 9 × 67 in', 'Bamboo cabinet with louvered doors and an open shelf. Check the tank lid, shutoff and anchor location against the assembly instructions.', target(87512284)),
  slattedOtt: product('Beachcrest Home Doniphan White Slatted Cabinet', 'Wayfair', '$72.99', '22.4 × 7.4 × 66.9 in', 'A shallow freestanding cabinet with slatted doors and a tip-over restraint. Measure tank height and check access to the water shutoff.', 'https://www.wayfair.com/storage-organization/pdp/beachcrest-home-doniphan-216-w-x-67-h-x-74-d-free-standing-over-the-toilet-storage-w003072642.html?piid=497039139'),
  froesjoen: product('IKEA FRÖSJÖN over-the-toilet shelves', 'IKEA', '$59.99', '25⅝ × 11¾ × 61⅜ in', 'Three open steel shelves. Confirm tank and shutoff clearance and follow the wall anchoring instructions.', ikea('froesjoen-over-the-toilet-shelf-black-60574905')),
  storklintaDark: product('IKEA STORKLINTA 6-Drawer Tall Dresser, Dark Oak', 'IKEA', '$249.99', '27½ × 18⅞ × 47¼ in · 6.8 ft³', 'Dark brown oak-effect 6-drawer chest delivering 6.8 ft³ of closed drawers beside your existing oak dresser when the desk and dresser slide left along the North wall.', ikea('storklinta-6-drawer-dresser-dark-brown-oak-effect-anchor-unlock-function-70559278')),
  brimnesWardrobe: product('IKEA BRIMNES 2-Door Wardrobe, White', 'IKEA', '$199.99', '30¾ × 19⅝ × 74¾ in', 'White 2-door wardrobe with clothes rail and top shelf. Sliding the desk and existing oak dresser left opens a 17.0-in clear bay ahead of the wardrobe so both 15⅜-in doors open 90°+ while keeping all your oak drawers.', ikea('brimnes-wardrobe-with-2-doors-white-30574799')),
  mackapaerRack: product('IKEA MACKAPÄR Coat Rack & Shoe Storage Unit, White', 'IKEA', '$79.99', '30¾ × 12⅝ × 78¾ in', 'Slim open white steel coat rail with two bottom shoe shelves and side hooks ($79.99). Only 12⅝ in deep with zero swinging doors—drops straight into the open NE corner beside your unmoved oak dresser (15.9 in clear gap).', ikea('mackapaer-coat-rack-with-shoe-storage-unit-white-50530988')),
  kleppstadWardrobe: product('IKEA KLEPPSTAD 2-Door Wardrobe, White', 'IKEA', '$149.99', '31¼ × 21⅝ × 69¼ in', 'Budget-friendly crisp white 2-door wardrobe ($149.99) with a full-width clothes rail and top shelf. Pairs cleanly with the compact white STORKLINTA 3-drawer chest in a bright white matching suite.', ikea('kleppstad-wardrobe-with-2-doors-white-90586803')),
  storklinta3White: product('IKEA STORKLINTA 3-Drawer Dresser, White', 'IKEA', '$129.99', '27½ × 18⅞ × 29½ in', 'Compact 3-drawer white chest that replaces the wider oak dresser under the TV to keep closed folded-clothes storage while opening 22.5 in of clear door swing for a NE wardrobe.', ikea('storklinta-3-drawer-dresser-white-anchor-unlock-function-00559291')),
  storklinta6Wide: product('IKEA STORKLINTA 6-Drawer Dresser, White (wide low)', 'IKEA', '$249.99', '55⅛ × 18⅞ × 29½ in · ~8.5 ft³', 'Wide low 6-drawer white dresser (2 columns × 3 drawers) that replaces the oak chest with ~8.5 ft³ of closed storage while clearing 2.5 in beneath the 32-in window AC intake.', ikea('storklinta-6-drawer-dresser-white-anchor-unlock-function-80559305')),
  storklinta3Dark: product('IKEA STORKLINTA 3-Drawer Dresser, Dark Oak', 'IKEA', '$129.99', '27½ × 18⅞ × 29½ in', 'Low 3-drawer dark oak-effect chest that replaces the oak dresser beneath the TV and pairs with the tall 6-drawer dark oak chest in a unified 9-drawer suite.', ikea('storklinta-3-drawer-dresser-dark-brown-oak-effect-anchor-unlock-function-60559288')),
  storklinta4White: product('IKEA STORKLINTA 4-Drawer Dresser, White', 'IKEA', '$179.99', '27½ × 18⅞ × 38¼ in', 'Mid-height 4-drawer white chest that replaces the oak dresser at 27½ in wide, adding a fourth drawer under the TV while leaving 24.5 in clear for a NE wardrobe.', ikea('storklinta-4-drawer-dresser-white-anchor-unlock-function-80559287')),
  ivarCabinet: product('IKEA IVAR 2-Door Cabinet, Pine', 'IKEA', '$90.00', '31½ × 11¾ × 32⅝ in', 'Solid unfinished pine 2-door cabinet only 11¾ in deep. Replaces the oak dresser to widen the front-of-bed walkway while supporting the TV feet cleanly on top.', ikea('ivar-cabinet-pine-40033763')),
  kyrreStool: product('KYRRE birch bentwood stool', 'IKEA', '$19.99 each', '16½ × 18¾ × 17¾ in', 'Lightweight triangular three-legged birch stool that slides completely underneath the 32-in round table when not in use, keeping the hall route completely open.', ikea('kyrre-stool-birch-60416925')),
  tobiasChair: product('TOBIAS clear cantilever chair', 'IKEA', '$115 each', '21⅝ × 22 × 32¼ in', 'Transparent polycarbonate shell on a springy chrome-plated tubular steel frame. Visually disappears in the narrow hallway nook while letting daylight pass right through.', ikea('tobias-chair-clear-chrome-plated-80349671')),
  odgerChair: product('ODGER sculpted shell chair, anthracite', 'IKEA', '$125 each', '17¾ × 20⅛ × 31⅞ in', 'Curved wood-plastic composite seat and wrap-around backrest on four splayed legs. Slim 17¾-in width tucks cleanly across the round table without crowding either bedroom doorway.', ikea('odger-chair-anthracite-50457313')),
  lisaboChair: product('LISABO curved-back ash chair', 'IKEA', '$80 each', '18 × 20 × 31½ in', 'Clear-lacquered ash veneer seat with a softly curved birch backrest that echoes the warm oak floors and round table legs.', ikea('lisabo-chair-ash-00457235')),
  nilsoveChair: product('NILSOVE woven rattan armchair, white', 'IKEA', '$119.99 each', '22½ × 22½ × 32¼ in', 'Hand-woven natural rattan and bamboo bucket seat with integrated armrests on white steel legs. Angled on the living-room side of the table for a relaxed bistro corner.', ikea('nilsove-chair-with-armrests-rattan-white-50434312')),
  perjohanStool: product('PERJOHAN pine storage stool', 'IKEA', '$49.99 each', '19¼ × 11 × 17¾ in', 'Compact solid-pine backless bench seat with a handy under-seat cubby shelf. At 11 in deep, two slide right against the table base with zero doorway protrusion.', ikea('perjohan-stool-with-storage-pine-80485338')),
  gladomTable: product('GLADOM removable tray table, black', 'IKEA', '$19.99 each', '17½ in Ø × 20⅝ in', 'Featherweight matte-black steel round side table with a lift-off serving tray top. Easy to carry over to the chaise or tuck beside a reading spot.', ikea('gladom-tray-table-black-50411990')),
  alsedaPouf: product('ALSEDA woven banana-fiber pouf', 'IKEA', '$64.99', '23⅝ in Ø × 7 in', 'Low hand-woven natural banana-fiber floor cushion that adds casual extra guest seating or an ottoman footrest right on the living room rug.', ikea('alseda-stool-banana-fiber-20033919')),
  lautersLamp: product('LAUTERS tripod floor lamp, ash/white', 'IKEA', '$79.99', '24 in Ø × 53 in', 'Solid-ash tripod floor lamp with a warm textured white shade tucked cleanly behind the sectional sofa to cast soft evening reading light.', ikea('lauters-floor-lamp-ash-white-00405048')),
};

export const regions = {
  bedroom: { label: 'Bedroom', initial: 'current', steps: ['Overview', 'Doorway', 'From the bed', 'Desk nook', 'Storage', 'AC wall', 'Closet', 'Overhead'], scan: 'scan' },
  bedroom2: { label: 'Bedroom 2', initial: 'bedroom-2-current', steps: ['Overview', 'Window', 'Overhead'] },
  kitchen: { label: 'Kitchen', initial: 'kitchen-current', steps: ['Overview', 'From doorway', 'From sink', 'Overhead'] },
  living: { label: 'Living room', initial: 'living-open-center', steps: ['Overview', 'Round table', 'Sofa', 'TV wall', 'Windows', 'Coffee table', 'Overhead', 'Entry'], scan: 'living-scan' },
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
  'Laundry hamper': [3.5, 26.0, 17.0, 11.7],
  'Under-bed bins': [59.3, 48.3, 71.4, 39.2],
};
const uprightFootBounds = {
  ...footShelfBounds,
  'Desk chair': [30.1, 15.0, 26.0, 24.4],
  'Existing 8-cube shelf': [33.5, 78.5, 15.4, 30.4],
};
const shiftedOakFootBounds = {
  ...footShelfBounds,
  'Desk & monitors': [0.5, 1.0, 49.5, 24.0],
  'Gaming PC tower': [14.0, 2.9, 9.34, 19.38],
  'Desk chair': [27.0, 16.0, 26.16, 24.42],
  'Existing oak dresser': [56.0, 1.3, 36.0, 16.5],
  'TV & support': [56.9, 6.8, 34.2, 11.0],
};
const shiftedLeftFootBounds = {
  ...footShelfBounds,
  'Desk & monitors': [0.5, 1.0, 49.5, 24.0],
  'Gaming PC tower': [14.0, 2.9, 9.34, 19.38],
  'Desk chair': [27.0, 16.0, 26.16, 24.42],
};

export const BEDROOM_LAYOUT_OVERRIDES = {
  current: {
    ...footShelfBounds,
    'TV & support': existingTvBounds['TV & support'],
  },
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
  'dresser-storklinta': {
    ...shiftedOakFootBounds,
    'IKEA STORKLINTA 6-Drawer Dark': [108.5, 1.3, 18.875, 27.5],
  },
  'bedroom-wardrobe': {
    ...shiftedOakFootBounds,
    'IKEA BRIMNES 2-Door Wardrobe': [108.0, 0.5, 19.625, 30.75],
  },
  'bedroom-wardrobe-upright': {
    ...shiftedOakFootBounds,
    'Existing 8-cube shelf': [33.5, 78.5, 15.4, 30.4],
    'IKEA BRIMNES 2-Door Wardrobe': [108.0, 0.5, 19.625, 30.75],
  },
  'bedroom-mackapaer-oak': {
    ...footShelfBounds,
    'TV & support': existingTvBounds['TV & support'],
    'IKEA MACKAPÄR Coat & Hanger Rack': [115.0, 0.5, 12.625, 30.75],
  },
  'bedroom-kleppstad-storklinta': {
    ...shiftedOakFootBounds,
    'IKEA STORKLINTA 3-Drawer White': [56.0, 1.3, 27.5, 18.875],
    'TV & support': [52.7, 6.8, 34.2, 11.0],
    'IKEA KLEPPSTAD 2-Door Wardrobe': [106.0, 0.5, 21.625, 31.25],
  },
  'bedroom-storklinta-wide': {
    ...shiftedLeftFootBounds,
    'IKEA STORKLINTA 6-Drawer Wide': [53.5, 1.3, 55.125, 18.875],
    'TV & support': [53.8, 6.8, 34.2, 11.0],
  },
  'bedroom-twin-dark-oak': {
    ...shiftedLeftFootBounds,
    'IKEA STORKLINTA 3-Drawer Dark': [56.0, 1.3, 27.5, 18.875],
    'TV & support': [52.7, 6.8, 34.2, 11.0],
    'IKEA STORKLINTA 6-Drawer Dark': [108.5, 1.3, 18.875, 27.5],
  },
  'bedroom-storklinta4-brimnes': {
    ...shiftedLeftFootBounds,
    'IKEA STORKLINTA 4-Drawer White': [56.0, 1.3, 27.5, 18.875],
    'TV & support': [52.7, 6.8, 34.2, 11.0],
    'IKEA BRIMNES 2-Door Wardrobe': [108.0, 0.5, 19.625, 30.75],
  },
  'bedroom-ivar-slim': {
    ...shiftedLeftFootBounds,
    'IKEA IVAR 2-Door Cabinet': [55.0, 1.3, 31.5, 11.75],
    'TV & support': [53.6, 1.6, 34.2, 11.0],
    'IKEA MACKAPÄR Coat & Hanger Rack': [115.0, 0.5, 12.625, 30.75],
  },
  'bedroom-besta-mackapaer': {
    ...footShelfBounds,
    'Desk & monitors': [0.5, 1, 49.5, 24],
    'Gaming PC tower': [14, 2.9, 9.34, 19.38],
    'Desk chair': [27, 16, 26.16, 24.42],
    'TV & support': [53.6, 5.5, 34.14, 10.98],
    [TV_STORAGE.name]: TV_STORAGE.bounds,
    'IKEA MACKAPÄR Coat & Hanger Rack': [115.0, 0.5, 12.625, 30.75],
  },
};

export const BEDROOM_LAYOUT_YAWS = {
  'dresser-storklinta': { 'IKEA STORKLINTA 6-Drawer Dark': -90 },
  'bedroom-twin-dark-oak': { 'IKEA STORKLINTA 6-Drawer Dark': -90 },
  'bedroom-right-wall': { Bed: -90, 'Existing 8-cube shelf': -90 },
};

const link = (mesh, id, label, quantity) => ({ mesh, id, label, quantity });
const bins = link('Under-bed bins', 'bins', 'Under-bed bins', 4);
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

const footShelfSweeps = [[21, 51, 12.5, 58], bedsideDrawerSweep(currentBedsideDrawer)];
const uprightFootSweeps = [[21, 78.5, 12.5, 30.4], footShelfSweeps[1]];
const existingStorageSweeps = [[63.1, 17.8, 36, 12], [99.8, .5, 12.5, 30.4], footShelfSweeps[1]];

const bedroomUpdates = {
  current: {
    name: 'Current bedroom',
    badge: 'Horizontal 8-cube at bed foot',
    description: 'Your current setup places the 8-cube organizer horizontally (58 in long × 30.4 in tall) at the foot of the bed, leaving the NE corner beyond the oak dresser open (28.9 × 40 in to the corner).',
    stats: [['58 in', 'Horizontal 8-cube at bed foot'], ['28.9 in', 'Open NE corner beside oak'], ['4.0–5.4 ft³', 'Estimated oak drawers']],
    sweeps: [existingStorageSweeps[0], ...footShelfSweeps],
    note: 'The 58-in horizontal 8-cube closes off the foot-of-bed squeeze gap near the closet, while freeing the NE corner. With the oak dresser still in place, a white BRIMNES 2-door wardrobe fits physically in that NE corner (108.0..127.6 in), but leaves only an 8.9-in gap to the oak dresser—cramping the window-side wardrobe door.',
    tvType: 'existing',
    horizontalCube: true,
    fengShui: fs(
      'True-compass win: sleeping head due East feeds health/growth (Zhen Wood) while North windows give monitors soft, glare-free daylight. Placing the 8-cube horizontally at the bed foot removes the 58" vertical blade from the NE corner and frees a 29-in alcove.',
      'Good Bed Flow · Head due East toward solid flank; walk around the desk side of the horizontal cubes.',
      [
        { name: 'Wood', state: 'Strong East' },
        { name: 'Fire', state: 'Low South' },
        { name: 'Earth', state: 'Low' },
        { name: 'Metal', state: 'Strong' },
        { name: 'Water', state: 'Strong North' },
      ],
      ['Opens up the back-right NE corner beside the oak dresser', 'Low 30.4-in horizontal cube keeps sightlines airy across the bed'],
      ['Keep the desk chair tucked when walking past the cubes', 'Use warm evening lighting near the desk']
    ),
  },
};

export const bedroomProposals = [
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
    tvType: 'existing', shopping: [link(null, 'kuggis', 'KUGGIS lidded boxes', 2)],
    fengShui: bedroomUpdates.current.fengShui,
  },
  {
    key: 'bedroom-cube-media', base: 'current', name: 'TV cabinet with closed clothes storage', group: 'Dressers', badge: 'TV and folded clothes share one footprint',
    description: 'Replace the oak dresser with a low, two-door BESTÅ TV unit. Reuse the TV’s current feet. Shift the full desk about 10 in left and tuck the PC beneath it. The cubes and fabric drawers stay in place.',
    stats: [['+1.6–3.5 ft³', 'Estimated net closed storage if shelves hold clothes'], ['$190', 'TV frame, two doors, two hinge packs and two shelves'], ['~7 in', 'Modeled gap from cabinet top to lower AC intake']],
    sweeps: [[51.3, 17.8, 47.25, 23.5], ...existingStorageSweeps.slice(1)],
    note: 'Closed shelf space is estimated at 7–7½ ft³ before electronics. Roll the chair slightly back and then left to open the cabinet doors. Tape the footprints and check the TV’s weight and feet, AC airflow and PC vents.',
    tvType: 'existing', customTv: [70.67, 10.99, 36.2, 10], tvSurface: TV_STORAGE.height, replacesOak: true,
    shopping: [link(TV_STORAGE.name, 'bestaFrame', 'BESTÅ tall TV frame'), link(null, 'bestaDoors', 'LAPPVIKEN doors', 2), link(null, 'bestaHinges', 'BESTÅ hinge packs', 2), link(null, 'bestaShelves', 'BESTÅ shelves', 2)],
    fengShui: fs(
      'A low cabinet gives the TV and clothes one place along the window wall.',
      'The bed and desk keep their current orientation.',
      [{ name: 'Wood', state: 'Balanced' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Grounded' }, { name: 'Metal', state: 'Strong' }, { name: 'Water', state: 'Balanced' }],
      ['Keeps the two existing organizers', 'The TV sits on the clothes cabinet'],
      ['Check that the TV clears the edge of your monitor and the AC']
    ),
  },
  {
    key: 'bedroom-wardrobe', base: 'underbed', name: 'White BRIMNES wardrobe + keep oak dresser', group: 'Creative', badge: 'Keeps oak drawers · 16.0 in door gap',
    description: 'Slide your desk and oak dresser ~7–10 in left along the North wall so the white BRIMNES 2-door wardrobe ($195) fits in the NE corner with 16.0 in of clear front swing—keeping both your existing drawers and your horizontal 8-cube at the bed foot.',
    stats: [['$199.99', 'White BRIMNES (305.747.99)'], ['16.0 in', 'Clear BRIMNES door swing'], ['+1 rail', 'Hanger rail + keeps oak drawers']],
    sweeps: [[56.0, 17.8, 36.0, 12.0], ...footShelfSweeps, [92.6, 0.5, 15.4, 30.75]],
    note: 'Without shifting the oak dresser left, the wardrobe leaves only an 8.9-in squeeze gap beside the oak chest. Shifting the desk to the NW corner and the oak dresser to u = 56.0–92.0 in opens full 90°+ door swing while keeping every drawer.',
    tvType: 'existing', customTv: [65.7, 11.0, 36.2, 10], horizontalCube: true,
    shopping: [link('IKEA BRIMNES 2-Door Wardrobe', 'brimnesWardrobe', 'BRIMNES 2-door wardrobe (white)'), bins],
    fengShui: fs(
      'Crisp white closed hanging storage brightens the NE corner while preserving warm oak drawer Grounding and your airy horizontal foot shelf.',
      'Full 16.0-in Wardrobe Bay · Desk and oak shift left in one clean North-wall line.',
      [{ name: 'Wood', state: 'Structured' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Grounded' }, { name: 'Metal', state: 'Bright white' }, { name: 'Water', state: 'Balanced' }],
      ['Adds full closed hanging rail & top shelf without sacrificing oak drawers', '16.0-in clear gap lets both 15⅜-in BRIMNES doors open past 90°'],
      ['Keep the desk chair tucked slightly to preserve the bed-foot passage', 'Anchor BRIMNES directly into the east/NE stud wall']
    ),
  },
  {
    key: 'bedroom-wardrobe-upright', base: 'underbed', name: 'White BRIMNES + keep oak (upright cubes)', group: 'Creative', badge: 'Keeps oak + opens bed aisle',
    description: 'Same shifted North-wall desk and oak dresser with the white BRIMNES 2-door wardrobe ($195), plus turning the 8-cube organizer upright at the foot of the bed to open a wider walk-around path near the closet.',
    stats: [['$199.99', 'White BRIMNES (305.747.99)'], ['16.0 in', 'Clear BRIMNES door swing'], ['+1 rail', 'Full hanging + oak drawers']],
    sweeps: [[56.0, 17.8, 36.0, 12.0], ...uprightFootSweeps, [92.6, 0.5, 15.4, 30.75]],
    note: 'Turning the 8-cube upright trades one lower cubby tier height for clearer walking flow between the foot of the bed, desk chair, and closet while keeping all oak drawers.',
    tvType: 'existing', customTv: [65.7, 11.0, 36.2, 10],
    shopping: [link('IKEA BRIMNES 2-Door Wardrobe', 'brimnesWardrobe', 'BRIMNES 2-door wardrobe (white)'), bins],
    fengShui: fs(
      'Combines full closed NE hanging storage, preserved oak drawers, and an open aisle beside the foot of the bed.',
      'Full Wardrobe Swing · Upright cube frees bed-foot circulation.',
      [{ name: 'Wood', state: 'Balanced' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Grounded' }, { name: 'Metal', state: 'Bright white' }, { name: 'Water', state: 'Balanced' }],
      ['Keeps all existing drawers with full 90°+ BRIMNES door clearance', 'Wider walking room beside the desk and closet'],
      ['Anchor both the upright 8-cube and BRIMNES wardrobe to the wall']
    ),
  },
  {
    key: 'bedroom-mackapaer-oak', base: 'underbed', name: 'MACKAPÄR hanger rack + keep oak', group: 'Creative', badge: 'Zero furniture moving · $79.99',
    description: 'Leave your desk, PC, oak dresser, TV, and horizontal 8-cube untouched. Drop IKEA’s slim 12⅝-in deep open white MACKAPÄR coat & shoe rack ($79.99) into the open NE corner with zero swinging doors.',
    stats: [['$79.99', 'IKEA MACKAPÄR (505.309.88)'], ['15.9 in', 'Clear gap beside oak dresser'], ['12⅝ in', 'Ultra-slim depth · zero doors']],
    sweeps: [existingStorageSweeps[0], ...footShelfSweeps],
    note: 'Best lowest-effort hanger option: requires moving nothing you already own. Open steel garment bar keeps everyday jackets and shirts wrinkle-free right above two shoe shelves.',
    tvType: 'existing', horizontalCube: true,
    shopping: [link('IKEA MACKAPÄR Coat & Hanger Rack', 'mackapaerRack', 'MACKAPÄR coat & shoe rack (white)'), bins],
    fengShui: fs(
      'Lightweight open white steel frame adds instant hanging capacity in the NE corner with zero door-clash clutter or heavy visual bulk.',
      'Drop-In Zero-Move Solution · 15.9-in gap cleanly separates oak drawers from open hangers.',
      [{ name: 'Wood', state: 'Balanced' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Grounded' }, { name: 'Metal', state: 'Light white' }, { name: 'Water', state: 'Balanced' }],
      ['Zero need to shift desk, monitors, PC, or oak dresser', 'Zero swinging doors to collide with the oak chest'],
      ['Use matching wooden hangers so open clothes read calm and tidy']
    ),
  },
  {
    key: 'bedroom-kleppstad-storklinta', base: 'underbed', name: 'White KLEPPSTAD wardrobe + STORKLINTA 3-drawer', group: 'Creative', badge: 'Matching white suite · 22.5 in swing',
    description: 'Swap the bulky oak chest for a crisp white 3-drawer STORKLINTA dresser ($149.99) under the TV and add a matching white KLEPPSTAD 2-door wardrobe ($149.99) in the NE corner—22.5 in clear ahead of its doors.',
    stats: [['$279.98', 'KLEPPSTAD + STORKLINTA 3-drawer'], ['22.5 in', 'Clear KLEPPSTAD door swing'], ['3 drawers', 'Closed drawers + full rail']],
    sweeps: [[56.0, 20.175, 27.5, 11.0], ...footShelfSweeps, [90.4, 0.5, 15.6, 31.25]],
    note: 'Replaces the oak chest with another closed dresser (never a bare stand) while brightening the North wall in a cohesive matte white pair with generous 22.5-in door clearance.',
    tvType: 'existing', customTv: [61.5, 11.0, 36.2, 10], tvSurface: 29.5, tvSupport: 'IKEA STORKLINTA 3-Drawer White', replacesOak: true, horizontalCube: true,
    shopping: [link('IKEA STORKLINTA 3-Drawer White', 'storklinta3White', 'STORKLINTA 3-drawer chest (white)'), link('IKEA KLEPPSTAD 2-Door Wardrobe', 'kleppstadWardrobe', 'KLEPPSTAD 2-door wardrobe (white)'), bins],
    fengShui: fs(
      'Unifies the North wall in bright white Earth + Metal while preserving closed TV-wall drawer storage and adding generous hanger capacity.',
      'Matching White Dresser + Wardrobe · Keeps drawers under TV with 22.5-in door swing.',
      [{ name: 'Wood', state: 'Balanced' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Grounded' }, { name: 'Metal', state: 'Bright white' }, { name: 'Water', state: 'Balanced' }],
      ['Preserves closed drawers right beneath the TV', '22.5-in gap gives wide, effortless KLEPPSTAD door swing'],
      ['Anchor both white pieces to the stud wall']
    ),
  },
  {
    key: 'dresser-storklinta', base: 'current', name: 'Keep oak dresser + add STORKLINTA 6-drawer', group: 'Dressers', badge: 'Maximum drawers · +6.8 ft³',
    description: 'Slide your desk and existing oak dresser left and add a 6-drawer dark-oak STORKLINTA tall chest ($249.99) in the open NE corner—keeping every oak drawer while more than doubling your closed drawer capacity.',
    stats: [['+6.8 ft³', 'Net added closed drawer space'], ['16.5 in', 'Clear gap ahead of 6-drawer'], ['6 + oak', 'Total closed drawers']],
    sweeps: [[56.0, 17.8, 36.0, 12.0], ...footShelfSweeps, [97.6, 1.3, 10.875, 27.5]],
    note: 'Gives you maximum folded-clothes capacity without replacing or losing your oak dresser, while keeping your horizontal 8-cube at the bed foot.',
    tvType: 'existing', customTv: [65.7, 11.0, 36.2, 10], horizontalCube: true,
    shopping: [link('IKEA STORKLINTA 6-Drawer Dark', 'storklintaDark', 'STORKLINTA tall dark oak chest')],
    fengShui: fs(
      'Stacks extra dark-oak Earth + Wood drawer storage cleanly into the NE corner while keeping the TV oak chest intact.',
      'Doubled Closed Drawers · Drawers pull freely into a 16.5-in bay.',
      [{ name: 'Wood', state: 'Strong' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Grounded' }, { name: 'Metal', state: 'Balanced' }, { name: 'Water', state: 'Balanced' }],
      ['More than doubles closed drawer storage while keeping the oak dresser', 'Keeps the 8-cube horizontal at the foot of the bed'],
      ['Check top drawer reach beside the window before anchoring']
    ),
  },
  {
    key: 'bedroom-storklinta-wide', base: 'underbed', name: 'Wide low 6-drawer dresser (replaces oak)', group: 'Dressers', badge: '~8.5 ft³ · clears 32-in AC intake',
    description: 'Replace the oak dresser with a wide 55⅛-in white STORKLINTA 6-drawer chest ($249.99) along the North wall, sliding the desk left to u = 0.5 in while keeping your horizontal 8-cube at the bed foot.',
    stats: [['$249.99', 'STORKLINTA 6-drawer wide (white)'], ['~8.5 ft³', 'Closed 2×3 drawer volume'], ['2.5 in', 'Clear gap below 32-in AC intake']],
    sweeps: [[53.5, 20.175, 55.125, 11.0], ...footShelfSweeps],
    note: 'At 29½ in tall, the wide 6-drawer top stays 2.5 in below the 32-in AC unit while centering the TV cleanly west of the AC face and staying clear of the desk chair.',
    tvType: 'existing', customTv: [70.9, 11.0, 36.2, 10], tvSurface: 29.5, tvSupport: 'IKEA STORKLINTA 6-Drawer Wide', replacesOak: true, horizontalCube: true,
    shopping: [link('IKEA STORKLINTA 6-Drawer Wide', 'storklinta6Wide', 'STORKLINTA 6-drawer wide dresser (white)'), bins],
    fengShui: fs(
      'A long, low white Earth chest anchors the entire North wall beneath the TV and windows without towering into the AC stream.',
      'Unified North-Wall Line · Six drawers open straight forward into a wide clear bay.',
      [{ name: 'Wood', state: 'Balanced' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Grounded' }, { name: 'Metal', state: 'Bright white' }, { name: 'Water', state: 'Balanced' }],
      ['Delivers ~8.5 ft³ of closed drawers in one seamless piece', 'Stays 2.5 in below the window AC intake'],
      ['Anchor the wide chest to North wall studs with the included safety kit']
    ),
  },
  {
    key: 'bedroom-twin-dark-oak', base: 'current', name: 'Dark-oak 9-drawer suite (replaces oak)', group: 'Dressers', badge: 'Matching 9 drawers · 25-in bay',
    description: 'Replace the oak dresser with a matching dark-oak STORKLINTA 3-drawer chest ($129.99) under the TV plus a 6-drawer tall dark-oak STORKLINTA chest ($249.99) in the NE corner—nine coordinated drawers with a 25.0-in clear bay.',
    stats: [['$379.98', 'STORKLINTA 3- + 6-drawer dark oak'], ['9 drawers', 'Matched dark-oak storage suite'], ['25.0 in', 'Clear gap ahead of 6-drawer']],
    sweeps: [[56.0, 20.175, 27.5, 11.0], ...footShelfSweeps, [97.625, 1.3, 10.875, 27.5]],
    note: 'Pairs a 29½-in low TV chest with a 47¼-in tall chest rotated against the East wall, keeping the TV clear of the AC while opening a full 25-in drawer-pull bay.',
    tvType: 'existing', customTv: [69.8, 11.0, 36.2, 10], tvSurface: 29.5, tvSupport: 'IKEA STORKLINTA 3-Drawer Dark', replacesOak: true, horizontalCube: true,
    shopping: [link('IKEA STORKLINTA 3-Drawer Dark', 'storklinta3Dark', 'STORKLINTA 3-drawer chest (dark oak)'), link('IKEA STORKLINTA 6-Drawer Dark', 'storklintaDark', 'STORKLINTA tall dark oak chest')],
    fengShui: fs(
      'Rich dark-oak Wood + Earth tones unify both corners of the North wall while framing an airy 25-in alcove beside the window.',
      'Matched 9-Drawer Suite · Both drawer banks open cleanly with zero overlap.',
      [{ name: 'Wood', state: 'Strong' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Grounded' }, { name: 'Metal', state: 'Balanced' }, { name: 'Water', state: 'Balanced' }],
      ['Nine matching closed drawers replace the lone oak chest cleanly', 'Generous 25.0-in clear bay in front of the tall chest'],
      ['Secure both dark-oak dressers to the wall studs']
    ),
  },
  {
    key: 'bedroom-storklinta4-brimnes', base: 'underbed', name: '4-drawer chest + BRIMNES wardrobe (replaces oak)', group: 'Dressers', badge: '4 drawers + hanging · 24.5-in swing',
    description: 'Swap the oak dresser for a taller 4-drawer white STORKLINTA chest ($179.99) under the TV and pair it with a white BRIMNES 2-door wardrobe ($199.99) in the NE corner with 24.5 in of clear door swing.',
    stats: [['$379.98', 'STORKLINTA 4-drawer + BRIMNES'], ['24.5 in', 'Clear BRIMNES door swing'], ['4 + rail', 'Closed drawers + full hanging']],
    sweeps: [[56.0, 20.175, 27.5, 11.0], ...footShelfSweeps, [92.6, 0.5, 15.4, 30.75]],
    note: 'Adds a fourth closed drawer under the TV compared to the 3-drawer chest (raising the TV screen to 38¼ in) while giving the BRIMNES wardrobe 24.5 in of effortless door clearance.',
    tvType: 'existing', customTv: [69.8, 11.0, 44.9, 10], tvSurface: 38.25, tvSupport: 'IKEA STORKLINTA 4-Drawer White', replacesOak: true, horizontalCube: true,
    shopping: [link('IKEA STORKLINTA 4-Drawer White', 'storklinta4White', 'STORKLINTA 4-drawer chest (white)'), link('IKEA BRIMNES 2-Door Wardrobe', 'brimnesWardrobe', 'BRIMNES 2-door wardrobe (white)'), bins],
    fengShui: fs(
      'Crisp white matching suite balances vertical hanging storage in the NE corner with four grounded drawers beneath the TV.',
      'Elevated Sightline + Full Swing · 24.5-in wardrobe bay opens past 90°.',
      [{ name: 'Wood', state: 'Balanced' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Grounded' }, { name: 'Metal', state: 'Bright white' }, { name: 'Water', state: 'Balanced' }],
      ['Extra fourth drawer under the TV plus full closed hanging rail', '24.5-in clearance keeps both BRIMNES doors completely unobstructed'],
      ['Confirm comfortable eye level from bed with the TV at 38¼ in', 'Anchor both white units into wall studs']
    ),
  },
  {
    key: 'bedroom-ivar-slim', base: 'underbed', name: 'Ultra-slim 11¾″ IVAR cabinet + MACKAPÄR rack', group: 'Dressers', badge: 'Shallowest footprint · $169.99',
    description: 'Replace the oak dresser with IKEA’s 11¾-in deep solid-pine IVAR 2-door cabinet ($90.00) under the TV and drop a slim 12⅝-in MACKAPÄR coat & shoe rack ($79.99) into the NE corner—recovering nearly 5 in of aisle depth.',
    stats: [['$169.99', 'IVAR cabinet + MACKAPÄR rack'], ['11¾ in', 'Ultra-slim North-wall cabinet depth'], ['28.5 in', 'Clear gap to NE hanger rack']],
    sweeps: [[55.0, 13.05, 31.5, 15.75], ...footShelfSweeps],
    note: 'At 11¾ in deep and 31½ in wide, the pine IVAR cabinet supports the TV feet with 11 in of margin to spare while opening the widest front-of-bed aisle of any closed-storage option.',
    tvType: 'existing', customTv: [70.7, 7.1, 39.3, 10], tvSurface: 32.625, tvSupport: 'IKEA IVAR 2-Door Cabinet', replacesOak: true, horizontalCube: true,
    shopping: [link('IKEA IVAR 2-Door Cabinet', 'ivarCabinet', 'IVAR 2-door pine cabinet'), link('IKEA MACKAPÄR Coat & Hanger Rack', 'mackapaerRack', 'MACKAPÄR coat & shoe rack (white)'), bins],
    fengShui: fs(
      'Natural unfinished pine Wood warms the North wall while trimming nearly 5 in of depth to let bedroom energy flow freely around the bed foot.',
      'Ultra-Slim Passage · Shallow 11¾-in profile maximizes open floor breathing room.',
      [{ name: 'Wood', state: 'Warm pine' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Light' }, { name: 'Metal', state: 'Light white' }, { name: 'Water', state: 'Balanced' }],
      ['Recovers ~5 in of clear walkway in front of the TV wall', 'Adds open coat hanging and shoe shelves in the NE corner for $169.99'],
      ['Anchor the shallow IVAR cabinet securely to the wall before placing the TV', 'Seal or wax raw pine if you want stain resistance']
    ),
  },
  {
    key: 'bedroom-besta-mackapaer', base: 'underbed', name: 'Low BESTÅ TV cabinet + MACKAPÄR hanger rack', group: 'Creative', badge: 'TV storage + coat rail · $269.99',
    description: 'Pair the low black-brown BESTÅ 2-door TV cabinet ($190) with a slim white MACKAPÄR coat & shoe rack ($79.99) in the NE corner—replacing the oak dresser while keeping your horizontal 8-cube at the bed foot.',
    stats: [['$269.99', 'BESTÅ bundle + MACKAPÄR rack'], ['16.45 in', 'Clear gap beside BESTÅ'], ['~7 in', 'Clear gap below 32-in AC intake']],
    sweeps: [[51.3, 17.8, 47.25, 23.5], ...footShelfSweeps],
    note: 'Combines enclosed shelved BESTÅ storage directly under the TV with open MACKAPÄR hanging in the NE corner. Roll the desk chair 2 in left and 1 in back to swing the left BESTÅ door wide open.',
    tvType: 'existing', customTv: [70.67, 10.99, 36.2, 10], tvSurface: TV_STORAGE.height, tvSupport: 'BESTÅ TV storage', replacesOak: true, horizontalCube: true,
    shopping: [
      link(TV_STORAGE.name, 'bestaFrame', 'BESTÅ tall TV frame'),
      link(null, 'bestaDoors', 'LAPPVIKEN doors', 2),
      link(null, 'bestaHinges', 'BESTÅ hinge packs', 2),
      link(null, 'bestaShelves', 'BESTÅ shelves', 2),
      link('IKEA MACKAPÄR Coat & Hanger Rack', 'mackapaerRack', 'MACKAPÄR coat & shoe rack (white)'),
      bins,
    ],
    fengShui: fs(
      'Grounds the TV on a wide, low black-brown cabinet while lifting coats and everyday shoes onto a light open steel rack in the NE alcove.',
      'Balanced Mixed Storage · Enclosed folded shelves + open vertical hanging.',
      [{ name: 'Wood', state: 'Balanced' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Grounded' }, { name: 'Metal', state: 'Light white' }, { name: 'Water', state: 'Balanced' }],
      ['Combines 4 closed BESTÅ compartments with an open NE coat & shoe rack', 'Stays ~7 in clear below the window AC unit'],
      ['Roll the chair slightly left when opening the left LAPPVIKEN door', 'Verify TV weight (<=35 lb) on the BESTÅ top panel']
    ),
  },
];

const livingSeating = {
  key: 'living-seating', room: 'living', name: 'Chairs at the round table', group: 'Dining nook', badge: '$70',
  description: 'Add two compact solid-beech folding chairs at opposite ends of the existing round table along the hall.',
  stats: [['$56','IKEA Family pair, Dec 1–21, 2026'],['$70','Pair at regular price'],['17⅜ in','Width of one chair']],
  note: 'Use the sofa-side chair for everyday seating. Unfold the doorway-side chair for meals, then put it away to free up the hall near the bedrooms.',
  shopping: [link('Round-table chairs','chairs','FRÖSVI folding chairs', 2)],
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
  'living-dining-odger': { width: 17.75, depth: 20.125, height: 31.875, seat: 16.875, seatWidth: 17.75, seatDepth: 16.125, fixed: true },
  'living-dining-lisabo': { width: 18, depth: 20, height: 31.5, seat: 18.125, seatWidth: 17.375, seatDepth: 15.75, fixed: true },
  'living-dining-tobias': { width: 21.625, depth: 22, height: 32.25, seat: 17.375, seatWidth: 18.875, seatDepth: 18.125, fixed: true, tuck: .11 },
  'living-dining-perjohan': { width: 19.25, depth: 11, height: 17.75, seat: 17.75, seatWidth: 19.25, seatDepth: 11, fixed: true },
};

const designerDiningChairs = [
  {
    key: 'living-dining-odger', name: 'ODGER sculpted shell chairs', badge: 'Warm matte shell · pair',
    previewImage: 'previews/living-dining-odger.jpg',
    renderNote: 'Concept preview showing sculpted anthracite ODGER shell chairs flanking the white round Eiffel table.',
    description: 'Two sculpted anthracite wood-composite shell chairs with a supportive wrap-around curve and four splayed legs. Slim 17¾-in seats flank the table cleanly without pinching the hall.',
    stats: [['$250', 'Pair ($125 each)'], ['17¾ × 20⅛ in', 'Footprint per chair'], ['16⅞ in', 'Seat height']],
    shopping: [link('Round-table chairs', 'odgerChair', 'ODGER anthracite chairs', 2)],
    fengShui: fs(
      'Gentle organic curves soften the hall junction while anthracite anchors the white tabletop and beech legs.',
      'Clean E–W Bistro Flank · Keeps both north bedroom doorways open.',
      [
        { name: 'Wood', state: 'Composite warmth' },
        { name: 'Fire', state: 'Low' },
        { name: 'Earth', state: 'Grounded form' },
        { name: 'Metal', state: 'Balanced' },
        { name: 'Water', state: 'Clear flow' },
      ],
      ['Rounded bowl backrest hugs naturally without blocky bulk', 'Matches the TV console hardware and window bar frame'],
      ['Keep seats pushed toward the table edge between meals']
    ),
  },
  {
    key: 'living-dining-lisabo', name: 'LISABO curved-back ash chairs', badge: 'Warm ash bentwood',
    previewImage: 'previews/living-dining-lisabo.jpg',
    renderNote: 'Concept preview showing natural-ash LISABO bentwood cafe chairs around the white round table.',
    description: 'Two Scandinavian ash-veneer dining chairs with wide curved bentwood backrests and splayed tapered legs. Ties the existing coffee table and oak floorboards into the hall nook.',
    stats: [['$160', 'Pair ($80 each)'], ['18 × 20 in', 'Footprint per chair'], ['18⅛ in', 'Seat height']],
    shopping: [link('Round-table chairs', 'lisaboChair', 'LISABO ash chairs', 2)],
    fengShui: fs(
      'Adds strong, warm Wood energy and soft steam-bent curves to break up the hallway rectangle.',
      'Warm Scandinavian Bistro · Natural ash echoes oak floor and beech table legs.',
      [
        { name: 'Wood', state: 'Strong & warm' },
        { name: 'Fire', state: 'Soft warmth' },
        { name: 'Earth', state: 'Balanced' },
        { name: 'Metal', state: 'Balanced' },
        { name: 'Water', state: 'Unobstructed' },
      ],
      ['Lightweight solid birch frame is easy to pull out daily', 'Curved ash backrest softens sharp corridor lines'],
      ['Swap the tabletop lamp bulb to 2700K to deepen the ash glow at night']
    ),
  },
  {
    key: 'living-dining-tobias', name: 'TOBIAS clear acrylic chairs', badge: 'Visually open · chrome',
    previewImage: 'previews/living-dining-tobias.jpg',
    renderNote: 'Concept preview showing transparent polycarbonate TOBIAS cantilever chairs with chrome legs.',
    description: 'Two transparent polycarbonate cantilever chairs on gleaming chrome tubular frames. Because light passes straight through the shells, the narrow hallway stays airy and open.',
    stats: [['$230', 'Pair ($115 each)'], ['21⅝ × 22 in', 'Cantilever stance'], ['17⅜ in', 'Seat height']],
    shopping: [link('Round-table chairs', 'tobiasChair', 'TOBIAS clear chairs', 2)],
    fengShui: fs(
      'Transparent shells keep visual sightlines wide open from the sofa through the hallway doors.',
      'Zero Visual Mass · Polished chrome lifts dim hallway corners.',
      [
        { name: 'Wood', state: 'Balanced' },
        { name: 'Fire', state: 'Light-reflecting' },
        { name: 'Earth', state: 'Balanced' },
        { name: 'Metal', state: 'Chrome frame' },
        { name: 'Water', state: 'Flow-preserving' },
      ],
      ['See-through seats make a compact apartment look noticeably larger', 'Springy cantilever bounce feels comfortable for laptop sessions'],
      ['Add a felt pad under the chrome rails to protect the oak floor']
    ),
  },
  {
    key: 'living-dining-perjohan', name: 'PERJOHAN pine storage stools', badge: 'Under-seat storage · 11"',
    previewImage: 'previews/living-dining-perjohan.jpg',
    renderNote: 'Concept preview showing solid-pine PERJOHAN stools with open under-seat storage trays.',
    description: 'Two compact 11-in deep solid-pine stools with open under-seat storage shelves and integrated carry handles. Shallow enough to live permanently beside the round table.',
    stats: [['$99.98', 'Pair ($49.99 each)'], ['19¼ × 11 in', 'Ultra-slim footprint'], ['2×', 'Open cubby shelves']],
    shopping: [link('Round-table chairs', 'perjohanStool', 'PERJOHAN storage stools', 2)],
    fengShui: fs(
      'Backless low silhouette removes shoulder-height clutter while warm knotty pine grounds the hallway entry.',
      'Compact Utility Seating · Stashes mail or laptop sleeves cleanly off the tabletop.',
      [
        { name: 'Wood', state: 'Solid pine' },
        { name: 'Fire', state: 'Warm grain' },
        { name: 'Earth', state: 'Grounded storage' },
        { name: 'Metal', state: 'Balanced' },
        { name: 'Water', state: 'Wide hall path' },
      ],
      ['Only 11 in deep so neither hallway route feels squeezed', 'Built-in lower shelf holds laptops, placemats, or bags'],
      ['Keep the carry-handle slot facing up for quick grab-and-go repositioning']
    ),
  },
].map((option) => ({
  room: 'living', group: 'Dining nook',
  note: 'Set across the east and west sides of the table so both north bedroom doors and the living-room pass-through remain open.',
  ...option,
}));

const specialRoundSeating = [
  {
    key: 'living-dining-kyrre', room: 'living', group: 'Dining nook', name: 'KYRRE trio tuck-under stools', badge: 'Seats 3 · tucks under',
    previewImage: 'previews/living-dining-kyrre.jpg',
    renderNote: 'Concept preview showing three birch KYRRE three-legged bentwood stools tucked around the round table.',
    description: 'Arrange three triangular birch bentwood stools around the south, west, and east edges of the 32-in round table. They slide nearly flush under the white tabletop for 3-person dining with zero hall pinch.',
    stats: [['$59.97', 'Trio ($19.99 each)'], ['3 seats', 'Tucked under rim'], ['17¾ in', 'Stool height']],
    note: 'Stools rotate neatly between the splayed beech Eiffel legs; stack all three in a corner in seconds if you need full party clearance.',
    shopping: [link('Round-table chairs', 'kyrreStool', 'KYRRE birch stools', 3)],
    fengShui: fs(
      'Eliminates tall chair backs near the two bedroom doors so energy flows smoothly from the living room to both bedrooms.',
      'Zero Backrest Wall-Break · Seats three without protruding into either door swing.',
      [
        { name: 'Wood', state: 'Birch veneer trio' },
        { name: 'Fire', state: 'Social 3-seat' },
        { name: 'Earth', state: 'Balanced' },
        { name: 'Metal', state: 'Light' },
        { name: 'Water', state: 'Unbroken path' },
      ],
      ['Lowest-cost 3-seat upgrade under $60 total', 'All three stools stack into one small cylinder when stowed'],
      ['Keep the north side toward the doors completely stool-free']
    ),
  },
  {
    key: 'living-dining-nilsove', room: 'living', group: 'Dining nook', name: 'NILSOVE angled rattan bistro corner', badge: 'Bistro lounge · cafe angle',
    previewImage: 'previews/living-dining-nilsove.jpg',
    renderNote: 'Concept preview showing woven rattan NILSOVE armchairs angled on the living-room side like a Paris bistro.',
    description: 'Instead of opposing stiff dining chairs, angle two hand-woven rattan armchairs along the southwest and southeast arc facing the living room and window daylight like a Paris café booth.',
    stats: [['$239.98', 'Pair ($119.99 each)'], ['Cafe arc', 'Angled SE & SW'], ['Armrests', 'Lounge-ready']],
    note: 'Placing both armchairs on the living-room side leaves both north bedroom doors 100% unobstructed while turning the corner into an inviting morning coffee perch.',
    shopping: [link('Round-table chairs', 'nilsoveChair', 'NILSOVE rattan armchairs', 2)],
    fengShui: fs(
      'Rattan weave adds rich organic Earth + Wood texture while seating you facing diagonally into the bright living space.',
      'Café Command Angle · Users sit supported with full sightline of the entry and windows.',
      [
        { name: 'Wood', state: 'Woven bamboo' },
        { name: 'Fire', state: 'Warm café vibe' },
        { name: 'Earth', state: 'Textured basketry' },
        { name: 'Metal', state: 'Crisp white legs' },
        { name: 'Water', state: 'Open north doors' },
      ],
      ['Armrests turn the hallway table into a cozy coffee & laptop perch', 'Natural cane weave softens the stark white walls and metal racing frame'],
      ['Keep the small table lamp on the north quadrant to light both seats evenly']
    ),
  },
];

const livingSetups = [
  {
    key: 'living-bistro-lounge', room: 'living', group: 'Room setups', name: 'Warm bistro & globe lounge', badge: 'Complete curated look',
    previewImage: 'previews/living-bistro-lounge.jpg',
    renderNote: 'Complete curated living room setup pairing anthracite ODGER dining chairs with warm throw, print, globe lamp, and opened center.',
    description: 'A cohesive apartment-wide upgrade: sculptured anthracite ODGER chairs at the round table, the coffee table shifted forward for wide chaise legroom, a terracotta throw, walnut wall art, concealed TV bins, and a frosted FADO globe lamp on the window bar.',
    stats: [['$337.44', 'Full room bundle'], ['~16 in', 'Sofa-to-table gap'], ['2700 K', 'Layered warm lamps']],
    note: 'Confirm the bar cord reaches the west wall outlet safely and keep daily clutter in the two concealed DRÖNA TV cubes.',
    shopping: [
      link('Round-table chairs', 'odgerChair', 'ODGER anthracite chairs', 2),
      link('FADO globe lamp', 'fado', 'FADO window bar lamp'),
      link('HUMLEMOTT throw', 'humlemott', 'HUMLEMOTT knit throw'),
      link('RÖDALM wall frame', 'roedalm', 'RÖDALM walnut frame'),
      link('DRÖNA box 1', 'drona', 'DRÖNA TV boxes', 2),
      { id: 'solhetta', label: 'SOLHETTA warm bulb pack', quantity: 1 },
    ],
    fengShui: fs(
      'Balances all five elements in one move: terracotta Fire, ash/walnut Wood, anthracite Metal/Earth at the bistro table, and widened sofa circulation.',
      'Full Living Harmony · Heated focal lounge paired with an everyday two-seat dining nook.',
      [
        { name: 'Wood', state: 'Frames & composite' },
        { name: 'Fire', state: 'Layered 2700K glow' },
        { name: 'Earth', state: 'Grounded & decluttered' },
        { name: 'Metal', state: 'Anthracite & bar' },
        { name: 'Water', state: '16-in center flow' },
      ],
      ['Unifies the dark charcoal accents across TV wall, window bar, and bistro nook', 'Widens the main sofa walkway by ~9 in'],
      ['Dim or turn off ceiling glare in evenings and rely on the round-table + bar globe lamps']
    ),
  },
  {
    key: 'living-open-host', room: 'living', group: 'Room setups', name: 'Open-floor hosting & floor pouf', badge: 'No bulky coffee table',
    previewImage: 'previews/living-open-host.jpg',
    renderNote: 'Open-floor hosting setup swapping the large coffee table for dual black GLADOM tray tables, ALSEDA floor pouf, FADO bar glow, and KYRRE stools.',
    description: 'Clears the tight center rug by replacing the bulky 49-in wood coffee table with two movable black GLADOM tray side tables and a woven ALSEDA pouf, plus a bar globe lamp and three stackable KYRRE stools around the round table.',
    stats: [['$197.42', 'Full hosting bundle'], ['5 seats', '3 stools + pouf + sofa'], ['+8 ft²', 'Freed center rug']],
    note: 'Store the existing wood coffee table or move it elsewhere if trialing this open rug layout; both GLADOM tables tuck to the walls in seconds.',
    shopping: [
      link('Round-table chairs', 'kyrreStool', 'KYRRE birch stools', 3),
      link('GLADOM center tray table', 'gladomTable', 'GLADOM serving tray table'),
      link('GLADOM side tray table', 'gladomTable', 'GLADOM chaise side table'),
      link('ALSEDA woven pouf', 'alsedaPouf', 'ALSEDA banana-fiber pouf'),
      link('FADO globe lamp', 'fado', 'FADO window bar lamp'),
      { id: 'solhetta', label: 'SOLHETTA warm bulb pack', quantity: 1 },
    ],
    fengShui: fs(
      'Removes the heavy rectangular Wood barrier blocking the chaise legroom, letting entry-to-hall qi glide freely across the tan woven rug.',
      'Peak Open Circulation · Flexible modular tables + organic woven floor seating.',
      [
        { name: 'Wood', state: 'Birch stools & fiber' },
        { name: 'Fire', state: 'Globe accent glow' },
        { name: 'Earth', state: 'Open rug & pouf' },
        { name: 'Metal', state: 'Slim tray tables' },
        { name: 'Water', state: 'Wide open center' },
      ],
      ['Adds casual pouf seating for guests plus 3 tucked dining stools', 'Zero shin-bumping edges between the sectional and TV shelf'],
      ['Lift the GLADOM tray tops directly to carry snacks from the kitchen counter']
    ),
  },
  {
    key: 'living-reading-corner', room: 'living', group: 'Room setups', name: 'Scandi tripod lamp & café nook', badge: 'Reading corner + ash chairs',
    previewImage: 'previews/living-reading-corner.jpg',
    renderNote: 'Scandinavian reading-corner setup pairing a LAUTERS ash tripod floor lamp, black GLADOM side tray table, and curved LISABO ash cafe chairs.',
    description: 'Turns the open west end of the green sectional into a warm reading corner anchored by a tall ash LAUTERS tripod floor lamp behind the sofa, a black GLADOM coffee side table within arm’s reach, and natural-ash LISABO chairs at the round table.',
    stats: [['$317.43', 'Full Scandi bundle'], ['53 in', 'LAUTERS lamp height'], ['~16 in', 'Sofa-to-table gap']],
    note: 'Tuck the tripod lamp legs neatly behind the sofa back so the hall pass-through beside the hall closet stays wide open.',
    shopping: [
      link('Round-table chairs', 'lisaboChair', 'LISABO ash chairs', 2),
      link('LAUTERS floor lamp', 'lautersLamp', 'LAUTERS ash tripod lamp'),
      link('GLADOM side tray table', 'gladomTable', 'GLADOM side drink table'),
      link('HUMLEMOTT throw', 'humlemott', 'HUMLEMOTT knit throw'),
      link('RÖDALM wall frame', 'roedalm', 'RÖDALM walnut frame'),
      link('DRÖNA box 1', 'drona', 'DRÖNA TV boxes', 2),
      { id: 'solhetta', label: 'SOLHETTA warm bulb pack', quantity: 1 },
    ],
    fengShui: fs(
      'Guards the exposed hall-side end of the sectional with a tall ash tripod light pillar, anchoring the sofa while repeating warm wood grain toward the round table.',
      'Anchored Sofa End · Balances exposed hall corner with warm vertical Fire + Wood.',
      [
        { name: 'Wood', state: 'Strong ash & walnut' },
        { name: 'Fire', state: 'Tall reading glow' },
        { name: 'Earth', state: 'Woven rug & throw' },
        { name: 'Metal', state: 'Slim tray stand' },
        { name: 'Water', state: 'Protected sofa corner' },
      ],
      ['Brings overhead-free warm reading light right to the west sofa cushion', 'Gives drinks a dedicated perch right beside the arm without crossing the coffee table'],
      ['Route the LAUTERS cord cleanly along the sofa baseboard away from the hall route']
    ),
  },
];

const fixedDiningChairs = [
  {
    key: 'living-dining-sandsberg', name: 'SANDSBERG dining chairs', badge: 'Lowest-cost fixed chair',
    description: 'Two black steel-and-plastic dining chairs with permanent legs. The narrow footprint fits the round table, and the pair stacks if you ever want the floor space back.',
    stats: [['$24', 'IKEA Family pair, Dec 1–21, 2026'], ['$30', 'Pair at regular price'], ['15⅜ × 18½ in', 'Footprint per chair']],
    shopping: [link('Round-table chairs', 'sandsbergChair', 'SANDSBERG dining chairs', 2)],
  },
  {
    key: 'living-dining-hauga', name: 'HAUGA solid pine dining chairs', badge: 'Wood ladder backs',
    description: 'Two white pine chairs with ladder backs. The 15¾-in width suits the small table, and the white finish picks up the tabletop.',
    stats: [['$72', 'IKEA Family pair, Dec 1–21, 2026'], ['$90', 'Pair at regular price'], ['15¾ × 19¼ in', 'Footprint per chair']],
    shopping: [link('Round-table chairs', 'haugaChair', 'HAUGA dining chairs', 2)],
  },
  {
    key: 'living-dining-teodores', name: 'TEODORES dining chairs', badge: 'Shaped seat',
    description: 'Two fixed-frame chairs with curved seats and backs. The chairs are wider and deeper than SANDSBERG and stack when you need extra floor space.',
    stats: [['$88', 'IKEA Family pair, Dec 1–21, 2026'], ['$110', 'Pair at regular price'], ['18⅛ × 21¼ in', 'Footprint per chair']],
    shopping: [link('Round-table chairs', 'teodoresChair', 'TEODORES dining chairs', 2)],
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
    shopping: [link('Round-table chairs', 'gunde', 'GUNDE folding chairs', 2)],
  },
  {
    key: 'living-dining-vihals', name: 'VIHALS folding chairs', badge: 'Shaped seat',
    description: 'Shaped, wipe-clean chairs in muted green to pick up the sectional color. The seats are ¾ in wider and 2¾ in deeper than GUNDE’s.',
    stats: [['$40', 'IKEA Family pair, Dec 1–21, 2026'], ['$50', 'Pair at regular price'], ['16⅞ × 18½ in', 'Open footprint per chair']],
    shopping: [link('Round-table chairs', 'vihals', 'VIHALS folding chairs', 2)],
  },
  {
    key: 'living-dining-padded', name: 'Mainstays padded folding chairs', badge: 'Padded seat and back',
    description: 'Two padded steel folding chairs for longer dinners. The manufacturer’s listed 16 in seat height gives a lower seat at your round table.',
    stats: [['$49.97', 'Walmart listing for two'], ['18½ × 18½ in', 'Published open footprint per chair'], ['~13½ in', 'Seat to tabletop']],
    shopping: [link('Round-table chairs', 'paddedChairs', 'Mainstays padded pair')],
  },
  {
    key: 'living-dining-upholstered', name: 'Upholstered FRÖSVI folding chairs', badge: 'Higher padded seat',
    description: 'Light-gray padded seats and backs on white beech frames. The 18⅞ in seat height gives a more upright dining position at your round table.',
    stats: [['$80', 'IKEA Family pair, Dec 1–21, 2026'], ['$100', 'Pair at regular price'], ['16⅞ × 19¼ in', 'Open footprint per chair']],
    shopping: [link('Round-table chairs', 'upholsteredFrosvi', 'FRÖSVI upholstered chairs', 2)],
  },
].map((option) => ({ ...livingSeating, ...option }));

const livingMediaBoxes = {
  key: 'living-media-boxes', room: 'living', name: 'Lidded storage in the TV cubes', group: 'Creative add-ons', badge: 'Uses the eight cubes',
  description: 'Use two white KUGGIS boxes with bamboo lids in the bottom row of your existing TV organizer. Store controllers, remotes and cables. Leave other cubes open for electronics or display.',
  stats: [['$39.98', 'Two boxes with lids'], ['10¼ × 13¾ × 6 in', 'Each box'], ['0 in', 'Added floor depth']],
  note: 'Measure the clear opening and usable depth in one of your actual cubes before ordering.',
  shopping: [link('TV cubby boxes', 'kuggis', 'KUGGIS lidded boxes', 2)],
  fengShui: fs('The bamboo lids pick up the warm tones in the coffee table.', 'Small items live below the TV.',
    [{ name: 'Wood', state: 'Bamboo lids' }, { name: 'Fire', state: 'Low' }, { name: 'Earth', state: 'Concealed storage' }, { name: 'Metal', state: 'Balanced' }, { name: 'Water', state: 'Balanced' }],
    ['Keeps small items together in furniture you already own'], ['Keep powered devices in ventilated cubes']),
};

const livingCurrent = {
  key: 'living-current', room: 'living', name: 'Current living room', group: 'Reference', badge: 'Baseline',
  description: 'Scan geometry and photo placements show the green chaise sectional, wood coffee table, TV cubbies, window bar and stools, entry storage, and the hall-side tables.',
  stats: [['~113 × 72 in','Sectional footprint'],['~32 in','Round table diameter']],
  note: 'The shell and large furniture use scan measurements. Smaller pieces and placements are estimated from the photos. Open Freeform to move or rotate them.',
  shopping: [],
  fengShui: fs(
    'The long sofa faces the TV wall and has an angled view of the front door.',
    'The chaise side has wall backing. The hall-side end of the sofa is open.',
    [
      { name: 'Wood', state: 'Table and floor' },
      { name: 'Fire', state: 'Existing lamp' },
      { name: 'Earth', state: 'Rug and upholstery' },
      { name: 'Metal', state: 'Bar and stools' },
      { name: 'Water', state: 'Entry-to-hall route' },
    ],
    ['The main furniture leaves a route along the window side.'],
    ['Keep shoes and cords out of the route and keep the heater clear.']
  ),
};

const bathBamboo = {
  key: 'bath-bamboo', room: 'bath', name: 'Bamboo louvered cabinet', group: 'Over-toilet', badge: 'Feng Shui Pick',
  description: 'Bamboo over-the-toilet cabinet with louvered doors and an open lower shelf.',
  stats: [['$84.99', 'Costway bamboo'], ['~32½ in', 'Modeled tank clearance'], ['24½ × 9 in', 'Footprint']],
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
    baseline,
    ...proposals,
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
  }), ...livingSetups, ...designerDiningChairs, ...specialRoundSeating,
  ...livingRefreshOptions, livingCurrent, livingMediaBoxes,
  ...fixedDiningChairs, ...diningAlternatives, livingSeating,
  bathBamboo, bathShelves, bathSlatted, bathWall, bathDoorHooks, bathCurrent, ...annexOptions];
}

export const scanPlace = (x, y, z) => [0.98 * (y - 2.70), 0.98 * (z + 1.23), 0.98 * (x + 2.97)];

export function commonViewpoints(room, aspect) {
  if (room === 'bedroom2' || room === 'kitchen') return annexViewpoints(room, aspect);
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
    pose([-.86,-1.18,.16], [-.62,-3.32,-.59], 62),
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
