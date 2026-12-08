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
    'Replace the lamp on the round table if you want softer light. Keep the globe inboard from the edge and run its cord to the wall. The bulb is a separate BOM line.',
    'fado-table-lamp-white-70096377'),
  grejig: item('GREJIG folding shoe rack, gray', '206.200.61', 499, '22⅞ × 10⅝ × 6¾ in',
    'Use your own rack if it fits with shoes on it. This low rack holds three everyday pairs. First open the door fully, lift the vacuum off its dock, and make sure you can reach the plugs.',
    'grejig-shoe-rack-gray-20620061'),
  gladom: item('GLADOM tray table, white', '703.378.19', 1999, 'Ø17½ × 20⅝ in high',
    'The removable tray is useful for drinks and remotes. Try living without the big table for a few days before ordering. This can also park on the rug when you want the seating gap open.',
    'gladom-tray-table-white-70337819'),
};

export const entryRack = { x: -.65, widthIn: 22.875, depthIn: 10.625, heightIn: 6.75 };
export const refreshTray = { x: .67, y: -2.27, diameterIn: 17.5, heightIn: 20.625 };
const currentGapIn = .98 * (living.sofa.seatFront - (living.coffee.y + living.coffee.depth / 2)) / .0254;
const trayGapIn = .98 * (living.sofa.seatFront - refreshTray.y) / .0254 - refreshTray.diameterIn / 2;

const starterBOM = [
  { id: 'drona', mesh: 'DRÖNA box 1', label: 'DRÖNA fabric box', quantity: 2 },
  { id: 'humlemott', mesh: 'HUMLEMOTT throw', label: 'HUMLEMOTT knit throw', quantity: 1 },
  { id: 'roedalm', mesh: 'RÖDALM wall frame', label: 'RÖDALM frame', quantity: 1 },
  { id: 'solhetta', label: 'SOLHETTA warm bulb pack', quantity: 1 },
];

export const livingRefreshOptions = [
  {
    key: 'living-warm-reset', name: 'Warm reset', badge: 'Start here',
    description: 'Keep the green sectional, rug and wood table. Add a rust throw, one personal print, two fabric bins in the TV cubbies and warm light from the lamp you already own.',
    note: 'Keep daily shoes on the existing rack and move overflow into the closet if there is room. Route cords along the wall. Keep the front-door swing and baseboard heater clear.',
    stats: [['0', 'New floor pieces'], ['2', 'Concealed cubbies'], ['2700 K', 'Warm bulb']],
    shopping: starterBOM,
  },
  {
    key: 'living-evening-glow', name: 'Soft evening light', badge: 'Layer the light',
    description: 'The warm reset plus a frosted globe in place of the shaded lamp on the round table. It lights the darker end of the room and leaves the window wall and floor free.',
    note: 'Try the warm bulb in your existing lamp first. Put the globe toward the wall side of the round table and route the cord to an outlet along the wall.',
    stats: [['0', 'New floor pieces'], ['10 in', 'Globe diameter'], ['450 lm', 'Ambient bulb']],
    shopping: [...starterBOM, { id: 'fado', mesh: 'FADO globe lamp', label: 'FADO globe lamp', quantity: 1 }],
  },
  {
    key: 'living-open-center', name: 'Open the coffee zone', badge: 'More room to move',
    description: 'The warm reset with a small round tray table in place of the rectangular coffee table. The curved edge and smaller footprint make the seating area easier to move through.',
    note: 'Tape out the round table first. The gap shown is from the main sofa seat edge to the table, at the table centerline. Check your actual sofa and table before buying.',
    stats: [[`~${Math.round(currentGapIn)} → ${Math.round(trayGapIn)} in`, 'Sofa-to-table gap'], ['17½ in', 'Round table diameter'], ['1 for 1', 'Table swap']],
    shopping: [...starterBOM, { id: 'gladom', mesh: 'GLADOM tray table', label: 'GLADOM tray table', quantity: 1 }],
  },
  {
    key: 'living-entry-rack', name: 'Small rack under the hooks', badge: 'Tape out first',
    description: 'Try a low rack for daily shoes in the pocket under the fixed coat hooks. The vacuum stays on its dock. The router moves into an open cubby, and cords follow the wall. The dashed arc marks the approximate door swing.',
    note: 'Tape out 23 × 11 in before moving anything. Open the front door fully, hang your longest coat, lift the vacuum straight off the dock, and check access to the outlet and router cables. Keep the current rack by the window if any of those tests fail.',
    stats: [['~25 in', 'Modeled between swing and vacuum base'], ['~½ in', 'Modeled gap at vacuum base'], ['3 pairs', 'Daily shoes']],
    shopping: [{ id: 'grejig', mesh: 'GREJIG entry shoe rack', label: 'GREJIG rack if needed', quantity: 1 }],
  },
].map((option) => ({
  ...option,
  room: 'living',
  group: 'Small refreshes',
  bomTotal: option.shopping.reduce((sum, line) => sum + livingRefreshProducts[line.id].cents * line.quantity, 0),
  fengShui: {
    verdict: option.key === 'living-entry-rack'
      ? 'Give everyday shoes a place to land and leave the path from the front door open.'
      : 'Let the entry breathe and make the seating feel grounded with the rug, fabric and warm lamplight.',
    command: 'The chaise is backed by a wall, and the main seats have an angled view of the front door. Keep the open end of the sectional clear for the hall route.',
    elements: [
      { name: 'Wood', state: option.key === 'living-entry-rack' ? 'Existing wood furniture' : 'Existing wood and walnut frame' },
      { name: 'Fire', state: option.key === 'living-entry-rack' ? 'Existing lamp' : 'Warm lamplight' },
      { name: 'Earth', state: option.key === 'living-entry-rack' ? 'Woven rug' : 'Rust throw and woven rug' },
      { name: 'Metal', state: 'Existing bar frame' },
      { name: 'Water', state: 'Open circulation' },
    ],
    wins: ['Keep the front door, kitchen and hall connected by an open route.',
      option.key === 'living-entry-rack' ? 'Move loose cords off the walking route.' : 'Give the eye a second place to land with a single piece of personal art.'],
    cures: ['Keep outlets and heater accessible.', 'Keep the entry mat flat and tuck the stools under the bar between uses.'],
  },
}));
