import { living } from './common-measurements.js';

export const livingRefreshPriceDate = 'Dec 7, 2026';

function item(name, sku, cents, size, detail, slug) {
  return {
    name, sku, cents, size, detail, store: 'IKEA',
    price: usd(cents),
    priceDate: livingRefreshPriceDate,
    url: `https://www.ikea.com/us/en/p/${slug}/`,
  };
}

export const usd = (cents) => new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD',
}).format(cents / 100);

export const livingRefreshProducts = {
  drona: item('DRÖNA fabric box, dark gray', '005.084.52', 499, '13 × 15 × 13 in',
    'Use two lower cubes for remotes, controllers and loose cables. Measure the clear width, height and depth first. Keep powered devices in open, ventilated cubes.',
    'droena-box-dark-gray-00508452'),
  humlemott: item('HUMLEMOTT knit throw, red-brown', '406.181.42', 2499, '51 × 67 in unfolded',
    'Drape it over the chaise to bring out the warm wood tones. Reuse a throw you already like if you have one.',
    'humlemott-throw-red-brown-40618142'),
  roedalm: item('RÖDALM frame, walnut effect', '705.489.06', 1999, '16¾ × 20¾ × 1¼ in outside',
    'Frame a photo, concert print or map that means something to you. Takes a 12 × 16 in print with the mat or 16 × 20 in without. Use hardware suited to your wall.',
    'roedalm-frame-walnut-effect-70548906'),
  solhetta: item('SOLHETTA warm-white LED, two-pack', '705.914.76', 249, 'E26 · 2700 K · 450 lm',
    'One pack supplies the lamp and a spare. Check your existing lamp for an E26 socket. This is an ambient light level.',
    'solhetta-led-bulb-e26-450-lumen-globe-opal-70591476'),
  fado: item('FADO white glass globe lamp', '700.963.77', 2999, 'Ø10 × 9 in high',
    'Add it to the window bar and keep the lamp on the round table. Leave room to use the surface and keep the cord behind the bar. The bulb is a separate BOM line.',
    'fado-table-lamp-white-70096377'),
  mulig: { ...item('MULIG clothes rack, white', '601.794.34', 999, '39 × 18⅛ × 59⅞ in',
    'Freestanding. IKEA lists a 44 lb maximum load. Check the full hanging depth and the longest garment on its hanger. Fold suit pants over the bar of a suit hanger.',
    'mulig-clothes-rack-white-60179434'), priceDate: 'Dec 13, 2026' },
  dropFront: {
    name: 'Large Drop-Front Shoe Box, black', store: 'The Container Store', sku: '10077737',
    size: '11 × 14⅜ × 7¼ in', cents: 1199, price: '$11.99 each', priceDate: 'Dec 13, 2026',
    detail: 'Budget uses the regular single-box price. Check black, Large, SKU 10077737. Allow space in front for each door to drop down.',
    url: 'https://www.containerstore.com/s/storage/drop_front-shoe-boxes/1d?productId=11019063&skuId=10077737',
  },
  grejig: item('GREJIG folding shoe rack, gray', '206.200.61', 499, '22⅞ × 10⅝ × 6¾ in',
    'Use your own rack if it fits with shoes on it. This low rack holds three everyday pairs. First open the door fully, lift the vacuum off its dock, and make sure you can reach the plugs.',
    'grejig-shoe-rack-gray-20620061'),
  kalkstuff: item('KALKSTUFF cable holders, three-pack', '305.730.21', 399, '3 × 1 × 1 in',
    'Stick a holder to the TV organizer, where it is easy to reach. Check the cable diameter. Adhesive can mark paint, so use the furniture surface.',
    'kalkstuff-cable-holder-set-of-3-white-30573021'),
};

export const entryRack = { x: -.65, widthIn: 22.875, depthIn: 10.625, heightIn: 6.75 };
export const shiftedCoffee = { x: .59, y: -2.265 };
const currentGapIn = .98 * (living.sofa.seatFront - (living.coffee.y + living.coffee.depth / 2)) / .0254;
const shiftedGapIn = .98 * (living.sofa.seatFront - (shiftedCoffee.y + living.coffee.depth / 2)) / .0254;

const starterBOM = [
  { id: 'drona', mesh: 'DRÖNA box 1', label: 'DRÖNA fabric box', quantity: 2 },
  { id: 'humlemott', mesh: 'HUMLEMOTT throw', label: 'HUMLEMOTT knit throw', quantity: 1 },
  { id: 'roedalm', mesh: 'RÖDALM wall frame', label: 'RÖDALM frame', quantity: 1 },
  { id: 'solhetta', label: 'SOLHETTA warm bulb pack', quantity: 1 },
];

const refreshes = [
  {
    key: 'living-open-center', name: 'Shift the coffee table', badge: 'Use what you have',
    description: 'Slide the existing coffee table about 2½ inches toward the TV and a few inches away from the chaise. Keep the sofa, table and rug, and tuck the stools farther under the window bar.',
    note: 'Check the front of the TV stand and the kitchen approach after moving it. Expect about 13 in on each side. Undo the shift if the TV side gets cramped.',
    stats: [['~' + Math.round(currentGapIn) + ' → ' + Math.round(shiftedGapIn) + ' in', 'Sofa-to-table gap'], ['$0', 'Rearrangement only']],
    shopping: [],
  },
  {
    key: 'living-clear-cords', name: 'Clear the entry cords', badge: 'Keep the shoe rack',
    description: 'Leave the shoe rack and vacuum where they are. Move the router to an open TV cubby and route its loose cords behind the organizer.',
    note: 'Check that the router has airflow and its existing cables reach. Use a clip on the furniture, or reuse ties you already have.',
    stats: [['0', 'New floor pieces'], ['1', 'Open cubby for router']],
    shopping: [{ id: 'kalkstuff', mesh: 'Cable holder', label: 'KALKSTUFF cable holders', quantity: 1 }],
  },
  {
    key: 'living-warm-reset', name: 'Warm reset', badge: 'Start here',
    description: 'Keep the green sectional, rug and wood table. Add a rust throw, one personal print, two fabric bins in the TV cubbies and warm light from the lamp you already own.',
    note: 'Keep daily shoes on the existing rack and move overflow into the closet if there is room. Route cords along the wall. Keep the front-door swing and baseboard heater clear.',
    stats: [['0', 'New floor pieces'], ['2', 'Concealed cubbies'], ['2700 K', 'Warm bulb']],
    shopping: starterBOM,
  },
  {
    key: 'living-evening-glow', name: 'Add a lamp to the window bar', badge: 'One small addition',
    description: 'Add a frosted globe at the end of the bar, keeping the existing round-table lamp. The two pools of light make the seating area and hall feel warmer without needing a floor lamp.',
    note: 'Leave the window and heater clear. Run the cord behind the bar to a wall outlet.',
    stats: [['0', 'New floor pieces'], ['10 in', 'Globe diameter'], ['450 lm', 'Ambient bulb']],
    shopping: [starterBOM[3], { id: 'fado', mesh: 'FADO globe lamp', label: 'FADO globe lamp', quantity: 1 }],
  },
  {
    key: 'living-suit-rail', name: 'A rail for shirts & suits', badge: 'Freestanding · no holes',
    description: 'Move the round hall table and lamp out of the room. Center a white MULIG rail on the short wall between the two bedroom doors. Use shaped hangers for suit jackets and fold trousers over their bars.',
    note: 'The wall is about 44¾ in between openings before trim. Tape out 39 × 24 in including shoulders. Check both door swings, closet access, the route past the racing desk and the longest suit on a hanger. Keep under 44 lb.',
    stats: [['39 in', 'Rack width, including posts'], ['~24 in', 'Allow for loaded hangers'], ['~6 suits', 'At 5 in each with room at ends']],
    shopping: [{ id: 'mulig', mesh: 'MULIG clothes rack', label: 'MULIG garment rack', quantity: 1 }],
  },
  {
    key: 'living-entry-boxes', name: 'Drop-front shoe storage', badge: 'No new holes',
    description: 'Use the existing hooks for jackets. Set two black shoe boxes side by side below them, each with its own drop-down door. Keep the vacuum dock and tuck the router into an open cubby.',
    note: 'Tape out 22 × 14⅜ in plus room to lower the fronts. Check the door at full swing, the outlet and vacuum removal. Budget uses the regular price. Check the large black variant before ordering.',
    stats: [['22 in', 'Two boxes side by side'], ['14⅜ in', 'Depth when closed'], ['2 pairs', 'One per door']],
    shopping: [{ id: 'dropFront', mesh: 'Drop-front shoe boxes', label: 'Large drop-front shoe box', quantity: 2 }],
  },
  {
    key: 'living-entry-rack', name: 'Small rack under the hooks', badge: 'Tape out first',
    description: 'Try a low rack for daily shoes in the pocket under the fixed coat hooks. The vacuum stays on its dock. The router moves into an open cubby, and cords follow the wall. The dashed arc marks the approximate door swing.',
    note: 'Tape out 23 × 11 in before moving anything. Open the front door fully, hang your longest coat, lift the vacuum straight off the dock, and check access to the outlet and router cables. Keep the current rack by the window if any of those tests fail.',
    stats: [['~25 in', 'Modeled between swing and vacuum base'], ['~½ in', 'Modeled gap at vacuum base'], ['3 pairs', 'Daily shoes']],
    shopping: [{ id: 'grejig', mesh: 'GREJIG entry shoe rack', label: 'GREJIG rack if needed', quantity: 1 }],
  },
];

const rail = refreshes.find(o => o.key === 'living-suit-rail');
const combined = refreshes.filter(o => o.key.startsWith('living-entry-')).map(entry => ({
  key: entry.key + '-rail',
  name: entry.key.endsWith('boxes') ? 'Closed shoes + suit rail' : 'Shoe rack + suit rail',
  badge: 'Entry & hall · no holes',
  description: entry.description + ' ' + rail.description,
  note: entry.note + ' ' + rail.note,
  stats: [entry.stats[2], ...rail.stats.slice(1)],
  shopping: [...entry.shopping, ...rail.shopping],
}));

export const livingRefreshOptions = [...refreshes, ...combined].map((option) => ({
  ...option,
  room: 'living',
  group: 'Small refreshes',
  bomTotal: option.shopping.reduce((sum, line) => sum + livingRefreshProducts[line.id].cents * line.quantity, 0),
  fengShui: {
    verdict: option.key.endsWith('-rail') ? 'Group dress clothes between the doors and keep the paths to both bedrooms clear.' : (option.key.startsWith('living-entry-') || option.key === 'living-clear-cords')
      ? 'Give everyday shoes a place to land and leave the path from the front door open.'
      : 'Let the entry breathe and make the seating feel grounded with the rug, fabric and warm lamplight.',
    command: 'The chaise is backed by a wall, and the main seats have an angled view of the front door. Keep the open end of the sectional clear for the hall route.',
    elements: [
      { name: 'Wood', state: 'Existing wood furniture' },
      { name: 'Fire', state: option.key.endsWith('-rail') ? 'Hall lamp moved' : option.key.startsWith('living-entry-') ? 'Existing lamp' : 'Warm lamplight' },
      { name: 'Earth', state: 'Woven rug' },
      { name: 'Metal', state: 'Existing bar frame' },
      { name: 'Water', state: 'Open circulation' },
    ],
    wins: ['Keep the front door, kitchen and hall connected by an open route.',
      (option.key.startsWith('living-entry-') || option.key === 'living-clear-cords') ? 'Move loose cords off the walking route.' : 'Keep the approach to the sofa open.'],
    cures: ['Keep outlets and heater accessible.', 'Keep the entry mat flat and tuck the stools under the bar between uses.'],
  },
}));
