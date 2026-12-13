import { reviseOptions } from './apartment.js';
import { estimateLayout, purchaseTotal } from './walk-estimates.js';

const layouts = reviseOptions(['current', 'underbed'].map(key => ({ key, parts: [], tv: [74, 12.3, 45.3, 10] })));

function scene(id, room, label, title, before, after, bearing, alt, copy) {
  const proposal = layouts.find(item => item.key === after);
  const cost = purchaseTotal(estimateLayout(proposal));
  return { id, room, label, title, before, after, bearing, alt, copy, cost,
    image: `assets/interiors/${({ bath: 'bamboo', bedroom: 'oak-day' })[id] || id}.webp`, plan: `index.html#layout=${after}&access=1` };
}

export const scenes = [
  scene('studio', 'bedroom2', 'Bedroom 2 · A', 'Blue hour', 'bedroom-2-current', 'bedroom-2-desk-swap', .62,
    'Blue backdrop above the desk, bed across the window and a lamp on the white dresser opposite.',
    'Try this first. Leave the bed across the window and swap the desk and dresser. Use a blue desk mat to echo the concept with the existing paint. Tuck the chair in and check that the monitor cord reaches along the wall.'),
  scene('cart', 'bedroom2', 'Bedroom 2 · B', 'Clay & linen', 'bedroom-2-current', 'bedroom-2-desk-cart', .62,
    'Rust stripes on the bed and a small white rolling cart beside the dresser.',
    'Keep the desk swap and give headphones and chargers a home on a three-tier RÅSKOG. Tape out 15 × 11 inches beside the dresser, then open every drawer and walk through the entry.'),
  scene('bedroom2', 'bedroom2', 'Bedroom 2 · C', 'The long view', 'bedroom-2-current', 'bedroom-2-tucked', .62,
    'Sage wall and bed running lengthwise, with the dresser by the window and desk near the door.',
    'Turn the bed along the long wall and leave the desk by the door. The model shows only about 5 inches between the AC and headboard. Check that gap, the bedding and the drawer pull before moving the bed.'),
  scene('windowdesk', 'bedroom2', 'Bedroom 2 · D', 'Honey light', 'bedroom-2-current', 'bedroom-2-window-desk', .62,
    'Golden checked bed along the right wall with the desk by the window on the left.',
    'Put the desk beside the window for daylight and turn the bed along the right wall. The chair nearly fills the 21-inch gap between the desk and bed. Test the chair and drawers before committing.'),
  scene('entrydesk', 'bedroom2', 'Bedroom 2 · E', 'Plum study', 'bedroom-2-current', 'bedroom-2-entry-desk', -.68,
    'Plum headboard wall, window on the left and workstation facing the entry wall on the right.',
    'Turn the desk toward the entry wall and flip the bed to put the pillows on the right. There are about 42 inches from desk to bed before the chair goes in. Check glare and door swing.'),
  scene('doorchest', 'bedroom2', 'Bedroom 2 · F', 'Sea glass', 'bedroom-2-current', 'bedroom-2-door-chest', -.69,
    'Looking from the bed toward a white dresser and lamp beside the door, with a desk to the left.',
    'Keep the bed and desk where they are. Shift the dresser and lamp beside the door to open up the left wall. The model leaves about 6 inches to the opening. Check trim, door swing and drawer access.'),
  scene('boxes', 'living', 'Living room · Entry', 'Behind closed doors', 'living-current', 'living-entry-boxes', 1.47,
    'Two black drop-front shoe boxes beneath the coat hooks, between the vacuum and front door.',
    'Keep the coat hooks. Two floor boxes hide daily shoes without wall fixings. Leave room to lower each door and test the front door with the vacuum docked.'),
  scene('entry', 'living', 'Living room · Entry', 'Shoes & coats', 'living-current', 'living-entry-rack', 1.47,
    'Slim wire shoe rack under a jacket and scarf, with the door to its right.',
    'Try the rack you already have first. The GREJIG leaves only about half an inch by the vacuum base in the model. Test with your widest shoes.'),
  scene('rail', 'living', 'Living room · Hall', 'The suit rail', 'living-current', 'living-suit-rail', -1.89,
    'A white freestanding clothes rail between the bedroom doors, with the racing desk to the left.',
    'Swap the round table and lamp for a freestanding rail. Hang shirts on slim hangers and use shaped hangers for suit jackets. Check the loaded depth and both doorways.'),
  scene('living', 'living', 'Living room', 'The open house', 'living-current', 'living-open-host', .79,
    'Olive sectional with two small tray tables, a round woven pouf and a glowing window lamp.',
    'Move the coffee table out of the center. Two tray tables keep drinks within reach, a woven pouf gives guests another seat, and a globe lamp lights the windows.'),
  scene('kitchen', 'kitchen', 'Kitchen', 'A clear counter', 'kitchen-current', 'kitchen-prep', -2.03,
    'Warm light over a compact white galley kitchen with a tray of jars beside the sink.',
    'Move the jars onto a tray beside the sink to free the worktop by the stove. Reuse a tray you own. The kitchen was only partly captured, so try the faucet and open both appliances before settling on a spot.'),
  scene('white', 'bath', 'Bathroom · White', 'White on blue', 'bath-current', 'bath-slatted', 2.36,
    'From the doorway the vanity is on the right, the toilet and white slatted cabinet beyond it, with the towel bar and heater ahead.',
    'White picks up the vanity and leaves the tile as the main color. At 7.4 inches deep, this is the shallower closed option. Check tank access and permission for the tip restraint.'),
  scene('bath', 'bath', 'Bathroom · Bamboo', 'Bamboo & blue', 'bath-current', 'bath-bamboo', 2.36,
    'Bamboo louvers beyond the vanity on the right, towel bar on the wall ahead.',
    'Bamboo warms up the blue tile. Check the 24½ × 9 inch footprint, outlet clearance, tank lid and wall restraint.'),
  scene('shelves', 'bath', 'Bathroom · Open', 'Open shelves', 'bath-current', 'bath-shelves', 2.36,
    'Dark open shelving above the toilet beyond the right-hand vanity. The towel bar and heater face the door.',
    'The open frame shows more tile. Baskets keep bottles together. Confirm the wall attachment and clearance for the heater and shutoff.'),
  scene('bedroom', 'bedroom', 'Bedroom 1 · Oak', 'Dark oak & linen', 'current', 'bedroom-twin-dark-oak', -.58,
    'Two dark oak chests, olive bedding, an amber lamp and a faded mural through the left window. The corner AC and blinds stay in place.',
    'Keep the walls white. Try a rust throw over olive bedding, woven baskets and a warm lamp beside a leaning print. Both new chests require approved anchoring. Use the same accents on the current dresser for a hole-free version.'),
  scene('wide', 'bedroom', 'Bedroom 1 · White', 'Wide in white', 'current', 'bedroom-storklinta-wide', -.58,
    'Low white dresser with two banks of drawers below the left windows. The tall chest is gone.',
    'The low top leaves an estimated 2½ inches below the AC. Check the unit’s actual clearance requirements and wall anchoring. The drawer calculator counts bins separately.'),
];
