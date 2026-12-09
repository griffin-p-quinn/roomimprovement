import { annexOptions } from './annex-data.js';
import { livingRefreshOptions } from './living-refresh.js';

export const rooms = {
  bedroom2: {
    title: 'Bedroom 2', floor: '02', posters: ['bedroom', 'bedroom-after', 'bedroom'],
    layouts: ['bedroom-2-current', 'bedroom-2-tucked', 'bedroom-2-desk-cart']
      .map((key) => annexOptions.find((option) => option.key === key)),
    pieces: [
      ['Bed', 'Bed', 'Check the headboard against the window AC after rotating the bed.'],
      ['Dresser', 'Dresser', 'Allow room in front for the drawers and for someone to stand there.'],
      ['Desk chair', 'Chair', 'The chair can tuck partway in. Compare the remaining path beside it.'],
    ],
  },
  living: {
    title: 'Living room', floor: '01', posters: ['living', 'shifted', 'living'],
    layouts: [
      { key: 'living-current', name: 'Current living room', shopping: [], stats: [['~7 in', 'Sofa-to-table gap']],
        description: 'The measured reconstruction of the entry and seating area.', note: 'Verify smaller furnishings in person.' },
      ...['living-open-center', 'living-warm-reset'].map((key) => livingRefreshOptions.find((option) => option.key === key)),
    ],
    pieces: [
      ['Coffee table', 'Coffee table', 'Moving the table trades room at the TV for a wider gap at the sofa.'],
      ['Sectional sofa', 'Sectional', 'Keep the hall end open so you can reach the seating from the entry.'],
      ['Living room TV', 'Screen', 'Check the view from the chaise and the route in front of the TV.'],
    ],
  },
};
