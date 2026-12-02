// Raw Polycam coordinates in meters. Bath dimensions beyond the threshold are estimates from photos.
export const living = {
  floor: { west: -1.92, north: 2.64, east: 2.54, south: -3.46, jogY: -.43, hallEast: 1.0 },
  floorZ: -1.24,
  windows: [[-2.32, -1.43], [-.49, .33], [.35, 1.23]],
  sofa: { west: -.40, east: 2.53, north: -.55, south: -2.42, inside: 1.53, seatFront: -1.60 },
  round: { x: -.30, y: 1.82, diameter: .82, height: .75 },
  coffee: { x: .67, y: -2.155, width: 1.25, depth: .75 },
  tv: { x: .81, y: -3.23, z: -.126, width: 1.25, height: .75 },
};

export const bath = {
  floorZ: -1.28,
  threshold: [[1.04,.095],[1.77,.045],[1.85,.135],[1.73,.31],[1.04,.65]],
  envelope: { entry: 1.025, back: 2.46, vanityWall: .055, showerWall: 1.60, height: 2.23 },
  door: { x: 1.02, y: .708, width: .615, height: 2.03, inwardYaw: 1.56 },
  vanity: { x: 1.37, y: .30, width: .62, depth: .485, height: .845 },
  toilet: { x: 2.11, y: .473 },
  shower: { y: 1.27, depth: .69 },
};
