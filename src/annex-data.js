export const kitchenPlan = {
  west: -.02, east: 1.13, back: 2.62, landing: 2.075,
  counterFace: .64, counterStart: .82, counterHeight: .909,
  fridgeFace: .59, fridgeStart: .11, fridgeEnd: .81,
  stoveStart: .91, stoveEnd: 1.49,
};

export const annexRooms = {
  bedroom2: { label: 'Bedroom 2', origin: [.07, 6.08, -1.285], x: [0, 2.44], z: [0, 3.46] },
  kitchen: { label: 'Kitchen', origin: [1.52, -3.43, -1.275], x: [kitchenPlan.west, kitchenPlan.east], z: [0, kitchenPlan.back] },
};

export const annexOptions = [
  {
    room: 'bedroom2', key: 'bedroom-2-current', name: 'Scan baseline', badge: 'Current layout',
    description: 'The bed runs across the window end, with the desk and chair opposite the dresser. The window AC and main furniture are reconstructed from the scan.',
    stats: [['~8 ft × 10 ft 3 in', 'Main room'], ['~30 in', 'Entry opening']],
    note: 'The scan partly covered the entry recess and door. The furniture sizes and doorway are approximate.',
  },
  {
    room: 'bedroom2', key: 'bedroom-2-tucked', name: 'Turn the bed lengthwise', badge: '$0 rearrangement',
    description: 'Turn the bed along the side wall, leaving a gap at the window end for the AC. Move the dresser and lamp opposite the bed and tuck the chair under the desk.',
    stats: [['$0', 'New purchases'], ['5', 'Pieces repositioned']],
    note: 'The model leaves about 9½ in between the headboard and window wall, with about 5 in in front of the AC. Measure the actual AC projection and check bedding, chair and drawer clearance before moving the bed.',
  },
  {
    room: 'bedroom2', key: 'bedroom-2-desk-swap', name: 'Swap the desk and dresser', badge: '$0 rearrangement',
    description: 'Put the desk, monitor and chair on the entry side of the room and move the dresser and its lamp to the opposite wall. The bed stays put and the middle stays available for getting dressed.',
    stats: [['$0', 'New purchases'], ['2', 'Zones swapped']],
    note: 'Check outlet reach and keep the desk cord against the wall. The door and closet recess were partly captured.',
  },
  {
    room: 'bedroom2', key: 'bedroom-2-desk-cart', name: 'Desk swap with a rolling cart', badge: 'Small storage addition',
    description: 'Keep the desk swap and park a small three-tier cart against the dresser wall. Use it for headphones, chargers and supplies to free up the desktop. It rolls over when you need it.',
    stats: [['$29.99', 'One new piece'], ['15 × 11 in', 'Cart footprint']],
    note: 'Try the desk swap first. Check that the dresser drawers and entry route stay clear with the cart parked.',
    shopping: [{ id: 'raskog', mesh: 'RÅSKOG utility cart', label: 'Small RÅSKOG utility cart', quantity: 1 }],
    bomTotal: 2999,
  },
  {
    room: 'bedroom2', key: 'bedroom-2-window-desk', name: 'Desk by the window', badge: '$0 rearrangement',
    description: 'Turn the bed along the right wall with its foot toward the window. Move the desk to the left of the AC and keep the dresser by the door.',
    stats: [['~21 in', 'Desk to bed'], ['~22 in', 'Dresser to bed']],
    note: 'The chair nearly fills the gap. Test sitting down, turning and opening drawers before moving the bed. Check the AC and bedding.',
  },
  {
    room: 'bedroom2', key: 'bedroom-2-entry-desk', name: 'Desk on the entry wall', badge: '$0 rearrangement',
    description: 'Turn the desk to face the entry wall. Flip the bed so the pillows sit against the right wall and the monitor faces away from the doorway.',
    stats: [['~42 in', 'Desk to bed'], ['~16 in', 'Door opening to desk']],
    note: 'Check door swing, monitor glare and the space behind the chair when seated. The entry recess was partly captured.',
  },
  {
    room: 'bedroom2', key: 'bedroom-2-door-chest', name: 'Dresser beside the door', badge: '$0 rearrangement',
    description: 'Leave the bed and workstation in place. Rotate the dresser onto the entry wall with its drawers facing the window. That opens the left wall from the door to the bed.',
    stats: [['~6 in', 'Opening to dresser'], ['2', 'Pieces moved']],
    note: 'Check door trim, swing and adjacent closet access. Tuck the chair under the desk before opening the dresser drawers.',
  },
  {
    room: 'kitchen', key: 'kitchen-current', name: 'Scan baseline', badge: 'Partial capture',
    description: 'From the living room, the fridge is on your left. The stove sits in the same run as the lower cupboards and worktop, which turn the far corner into the sink return.',
    stats: [['~7 ft', 'Visible aisle length'], ['0', 'Additions']],
    note: 'Newer scan sections suggest roughly 28–29 in along parts of the aisle. The 3D kitchen uses the earlier, narrower estimate. Verify handles and both open appliances before adding anything.',
  },
  {
    room: 'kitchen', key: 'kitchen-prep', name: 'Open up the prep counter', badge: 'Reuse the room',
    description: 'Move the small counter items from the stove-side prep area to a tray on the sink return. The L counter and cooking zone stay usable.',
    stats: [['0', 'Added floor pieces'], ['1', 'Tray to reuse']],
    note: 'Try an existing shallow tray. Keep the sink and fridge door clear.',
  },
].map((option) => ({ ...option,
  group: annexRooms[option.room].label,
  shopping: option.shopping || [],
  customGlyph: true,
  fengShui: option.room === 'bedroom2' ? {
    verdict: 'Keep the middle of the room open from the doorway to the bed.',
    command: option.key === 'bedroom-2-window-desk'
      ? 'The headboard sits near the entry. Check the route around the bed and the window-end chair.'
      : option.key === 'bedroom-2-tucked'
      ? 'The headboard faces the entry from the window end. Leave space for the AC and keep its grille clear of bedding.'
      : 'The headboard rests against the side wall. Use warm light at the dresser to soften the approach to the bed.',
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
