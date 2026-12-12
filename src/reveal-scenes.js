import { reviseOptions } from './apartment.js';
import { estimateLayout, purchaseTotal } from './walk-estimates.js';

const layouts = reviseOptions(['current', 'underbed'].map(key => ({ key, parts: [], tv: [74, 12.3, 45.3, 10] })));

function scene(id, room, label, title, before, after, bearing, alt, copy) {
  const proposal = layouts.find(item => item.key === after);
  const cost = purchaseTotal(estimateLayout(proposal));
  return { id, room, label, title, before, after, bearing, alt, copy, cost,
    image: `assets/interiors/${id}.webp`, plan: `index.html#layout=${after}&access=1` };
}

export const scenes = [
  scene('studio', 'bedroom2', 'Bedroom 2 · A', 'Blue hour', 'bedroom-2-current', 'bedroom-2-desk-swap', .62,
    'Blue wall above the desk, bed across the window and a lamp on the white dresser opposite.',
    'Try this first. Leave the bed across the window and swap the desk and dresser. The blue wall frames the work area. Tuck the chair in and check that the monitor cord reaches along the wall.'),
  scene('cart', 'bedroom2', 'Bedroom 2 · B', 'Clay & linen', 'bedroom-2-current', 'bedroom-2-desk-cart', .62,
    'Rust stripes on the bed and a small white rolling cart beside the dresser.',
    'Keep the desk swap and give headphones and chargers a home on a three-tier RÅSKOG. Tape out 15 × 11 inches beside the dresser, then open every drawer and walk through the entry.'),
  scene('bedroom2', 'bedroom2', 'Bedroom 2 · C', 'The long view', 'bedroom-2-current', 'bedroom-2-tucked', .62,
    'Sage wall and bed running lengthwise, with the dresser by the window and desk near the door.',
    'Turn the bed along the sage wall and leave the desk by the door. The model shows only about 5 inches between the AC and headboard. Check that gap, the bedding and the drawer pull before moving the bed.'),
  scene('windowdesk', 'bedroom2', 'Bedroom 2 · D', 'Honey light', 'bedroom-2-current', 'bedroom-2-window-desk', .62,
    'Golden checked bed along the right wall with the desk by the window on the left.',
    'Put the desk beside the window for daylight and turn the bed along the right wall. The chair nearly fills the 21-inch gap between the desk and bed. Test the chair and drawers before committing.'),
  scene('entrydesk', 'bedroom2', 'Bedroom 2 · E', 'Plum study', 'bedroom-2-current', 'bedroom-2-entry-desk', -.68,
    'Plum headboard wall, window on the left and workstation facing the entry wall on the right.',
    'Turn the desk toward the entry wall and flip the bed to put the pillows on the right. There are about 42 inches from desk to bed before the chair goes in. Check glare and door swing.'),
  scene('doorchest', 'bedroom2', 'Bedroom 2 · F', 'Sea glass', 'bedroom-2-current', 'bedroom-2-door-chest', -.69,
    'Looking from the bed toward a white dresser and lamp beside the door, with a desk to the left.',
    'Keep the bed and desk where they are. Shift the dresser and lamp beside the door to open up the left wall. The model leaves about 6 inches to the opening. Check trim, door swing and drawer access.'),
  scene('living', 'living', 'Living room', 'The open house', 'living-current', 'living-open-host', .79,
    'Olive sectional with two small tray tables, a round woven pouf and a glowing window lamp.',
    'Move the coffee table out of the center. Two tray tables keep drinks within reach, a woven pouf gives guests another seat, and a globe lamp lights the windows.'),
  scene('kitchen', 'kitchen', 'Kitchen', 'A clear counter', 'kitchen-current', 'kitchen-prep', -2.03,
    'Warm light over a compact white galley kitchen with a tray of jars beside the sink.',
    'Move the jars onto a tray beside the sink to free the worktop by the stove. Reuse a tray you own. The kitchen was only partly captured, so try the faucet and open both appliances before settling on a spot.'),
  scene('bath', 'bath', 'Bathroom', 'Bamboo & blue', 'bath-current', 'bath-bamboo', 2.36,
    'Louvered bamboo cabinet over the toilet with folded towels against soft blue tile.',
    'A louvered bamboo cabinet puts towels and toiletries above the tank. Check the 24½ × 9 inch footprint, tank lid lift, shutoff access and wall attachment before ordering.'),
  scene('bedroom', 'bedroom', 'Bedroom 1', 'Walnut at dusk', 'current', 'bedroom-twin-dark-oak', -.58,
    'Dark oak chests, slatted headboard and a striped rust throw behind the low white cubes.',
    'Trade the oak dresser for nine drawers in two dark oak chests. The low cubes stay at the foot. Move the hamper and check the AC. The TV is a sightline preview only.'),
];
