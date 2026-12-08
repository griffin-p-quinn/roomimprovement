export const annexRooms = {
  bedroom2: { label: 'Bedroom 2', origin: [.07, 6.08, -1.285], x: [0, 2.44], z: [0, 3.46] },
  kitchen: { label: 'Kitchen', origin: [1.52, -3.43, -1.275], x: [-.45, 1.02], z: [0, 2.62] },
};

export const annexOptions = [
  {
    room: 'bedroom2', key: 'bedroom-2-current', name: 'Scan baseline', badge: 'Current layout',
    description: 'The bed runs across the window end, with the desk and chair opposite the dresser. The window AC and main furniture are reconstructed from the scan.',
    stats: [['~8 ft × 10 ft 3 in', 'Main room'], ['~30 in', 'Entry opening']],
    note: 'The scan partly covered the entry recess and door. The furniture sizes and doorway are approximate.',
  },
  {
    room: 'bedroom2', key: 'bedroom-2-tucked', name: 'Clear the desk aisle', badge: 'Reuse the room',
    description: 'Tuck the desk chair farther under the desk when it is idle and move the rug toward the bed. The central path stays open from the doorway to the bed.',
    stats: [['0', 'New purchases'], ['2', 'Pieces repositioned']],
    note: 'Check that the actual chair arms pass under the desktop. The desk, bed and AC are shown in their observed positions.',
  },
  {
    room: 'kitchen', key: 'kitchen-current', name: 'Scan baseline', badge: 'Partial capture',
    description: 'The scan shows a narrow aisle and the sink-end cupboards. The fridge and prep cabinet are simple volumes based on the visible layout.',
    stats: [['~7 ft', 'Visible aisle length'], ['0', 'Additions']],
    note: 'Parts of the side walls and appliances were missing in the scan. Measure the real cabinet, fridge and door clearances before ordering anything.',
  },
  {
    room: 'kitchen', key: 'kitchen-prep', name: 'Open up the prep counter', badge: 'Reuse the room',
    description: 'Group small items on one tray beside the sink and leave the main counter open for prep. Everything stays on the counter.',
    stats: [['0', 'Added floor pieces'], ['1', 'Tray to reuse']],
    note: 'Try an existing shallow tray. Keep the sink and fridge door clear.',
  },
].map((option) => ({ ...option,
  group: annexRooms[option.room].label,
  shopping: [],
  customGlyph: true,
  fengShui: option.room === 'bedroom2' ? {
    verdict: 'Keep the middle of the room open from the doorway to the bed.',
    command: 'The headboard rests against the side wall. Use warm light at the dresser to soften the approach to the bed.',
    elements: [{ name: 'Wood', state: 'Desk and headboard' }, { name: 'Fire', state: 'Dresser lamp' },
      { name: 'Earth', state: 'Rug and linens' }, { name: 'Metal', state: 'Desk frame' }, { name: 'Water', state: 'Open aisle' }],
    wins: ['Grouping furnishings along the walls leaves a clear center.'],
    cures: ['Tuck in the desk chair when it is idle.'],
  } : {
    verdict: 'Keep the narrow aisle and the space in front of the sink open.',
    command: 'Group daily items beside the sink so the working surface has a clear landing area.',
    elements: [{ name: 'Wood', state: 'Wood floor' }, { name: 'Fire', state: 'Cooking area' },
      { name: 'Earth', state: 'Counter surface' }, { name: 'Metal', state: 'Appliance finishes' }, { name: 'Water', state: 'Sink' }],
    wins: ['The small tray uses an existing counter.'],
    cures: ['Measure the swing of every appliance that opens into the aisle.'],
  } }));
