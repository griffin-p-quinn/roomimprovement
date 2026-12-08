export const CUBE_SHELF = { longIn: 58, shortIn: 30.4, depthIn: 15.4, outerIn: 1.45, dividerIn: .65 };
export const LIVING_TV_SHELF_NAME = 'Existing 8-cube TV organizer';

// Raw Polycam coordinates in meters. Bath dimensions beyond the threshold are estimates from photos.
export const living = {
  floor: { west: -1.92, north: 2.64, east: 2.54, south: -3.46, jogY: -.43, hallEast: 1.0 },
  floorZ: -1.24,
  windows: [[-2.32, -1.43], [-.49, .33], [.35, 1.23]],
  sofa: { west: -.40, east: 2.53, north: -.55, south: -2.42, inside: 1.53, seatFront: -1.60 },
  round: { x: -.30, y: 1.62, diameter: .82, height: .75 },
  coffee: { x: .67, y: -2.155, width: 1.25, depth: .75 },
  tv: { x: .81, y: -3.23, width: 1.25, height: .75 },
  tvShelf: { y: -3.22, width: CUBE_SHELF.longIn * .0254, height: CUBE_SHELF.shortIn * .0254, depth: CUBE_SHELF.depthIn * .0254 },
  northDoors: [[-1.72, -1.00], [.16, .92]],
  closet: { y1: .96, y2: 2.02 },
};

export const livingEntry = {
  swingWest: -1.86,
  swingEast: -.99,
  swingDepth: .87,
  dockX: -.23,
};

export const bath = {
  floorZ: -1.28,
  threshold: [[1.04,.095],[1.77,.045],[1.85,.135],[1.73,.31],[1.04,.65]],
  envelope: { entry: 1.025, back: 2.48, vanityWall: .055, aisleLeft: 1.52, showerWall: 2.32, height: 2.26 },
  door: { x: 1.025, y: 1.48, width: .68, height: 2.03, inwardYaw: 1.44 },
  vanity: { x: 1.37, y: .295, width: .61, depth: .48, height: .84 },
  toilet: { x: 2.02, y: .42 },
  shower: { xStart: 1.66, xEnd: 2.48, yStart: 1.52, yEnd: 2.32 },
};
