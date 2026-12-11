import { reviseOptions } from './apartment.js';

const options = reviseOptions([
  { key: 'current', parts: [], tv: [63.4, 6.8, 34.2, 11.0] },
  { key: 'underbed', parts: [], tv: [63.4, 6.8, 34.2, 11.0] },
]);

const byKey = (key) => options.find((option) => option.key === key);

export const rooms = {
  bedroom: {
    title: 'My bedroom',
    floor: '01',
    posters: ['bedroom', 'bedroom-after', 'bedroom-after', 'bedroom', 'bedroom-after'],
    layouts: [
      'current',
      'bedroom-storklinta-wide',
      'bedroom-storklinta4-brimnes',
      'bedroom-ivar-slim',
      'bedroom-twin-dark-oak',
    ].map(byKey),
    pieces: [
      ['Bed', 'Bed', 'Headboard sits on the East wall, leaving the North windows and closet bay clear.'],
      ['Desk & monitors', 'Desk & monitors', 'Sliding the standing desk into the NW corner frees space along the North wall.'],
      ['Desk chair', 'Chair', 'Check the clearance between the tucked chair and the horizontal cube shelf.'],
    ],
  },
  bath: {
    title: 'Bathroom',
    floor: '02',
    posters: ['stack-bath-current', 'stack-bath-bamboo'],
    layouts: ['bath-current', 'bath-bamboo'].map(byKey),
    pieces: [
      ['Vanity', 'Vanity', 'The vanity sits beside the door.'],
      ['Toilet', 'Toilet', 'Compare the space above the tank with and without the cabinet.'],
      ['Shower enclosure', 'Shower', 'Keep the route from the door to the shower clear.'],
    ],
  },
  living: {
    title: 'Living room',
    floor: '03',
    posters: ['living', 'shifted', 'reading', 'shifted', 'living'],
    layouts: [
      'living-bistro-lounge',
      'living-open-host',
      'living-reading-corner',
      'living-open-center',
      'living-warm-reset',
    ].map(byKey),
    pieces: [
      ['Sectional sofa', 'Sectional', 'Keep the hall end open so you can reach the seating from the entry.'],
      ['Round hall table', 'Round table', 'Pair compact chairs or tuck-under stools to keep both bedroom doorways clear.'],
      ['Living room TV', 'Screen', 'Check the view from the chaise and the route in front of the TV.'],
    ],
  },
};
