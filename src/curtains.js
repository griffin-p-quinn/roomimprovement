import * as T from 'three';

// Inches from the reconstructed Bedroom 1 shell. The middle opening contains
// the AC and is intentionally excluded from all fabric and shade trials.
const inch = .0254;
const openings = [
  {wall:'window-wall', center:30.25, width:31.5, sill:43, name:'Desk'},
  {wall:'head-wall', center:80, width:32, sill:49, name:'Headboard'},
];
export const treatments = {
  blinds: 'Existing blinds',
  tied: 'Tied back',
  closed: 'Drawn closed',
  portable: 'Suction panel',
  schottis: 'Pleated shade',
  allesin: 'Phone shade',
};
export const treatmentNote = {
  tied: 'Two short pairs in front of the blinds. Allow about 3½″ from the wall in this model. Check slat tilt, monitor clearance and trim support.',
  closed: 'Both pairs drawn. The AC window still admits light. Test the 3½″ projected depth behind the screens.',
  portable: 'Headboard trial behind raised blinds. Check accessible glass, pane compatibility and space for excess fabric. Remove by day.',
  schottis: 'Headboard trial with a cut-to-fit shade behind the raised blinds. Check for a flat approved adhesive strip. Removal can lift paint.',
  allesin: 'Headboard trial with a Bluetooth roller. Confirm free jamb space and projection past the tilted slats. Order to measured size.',
};
export const normalizeTreatment = value => Object.hasOwn(treatments, value) ? value : 'blinds';
export function drapeImage(sceneId) {
  return sceneId === 'bedroom' ? 'interiors/oak-curtains.webp' :
    sceneId === 'wide' ? 'interiors/wide-curtains.webp' : null;
}

function cloth(w, bottom, side, tied) {
  const geo = new T.PlaneGeometry(1,1,80,42);
  const v = geo.attributes.position;
  // Each panel fans away from the tie. Gathered folds narrow at the brass band.
  for (let i=0; i<v.count; i++) {
    const u = v.getX(i)+.5, t = .5-v.getY(i);
    const spread = Math.pow(Math.abs(t-.62)/.62, .86);
    const width = tied ? 3.1 + 8.6*spread : w/2+1.3;
    const ripple = Math.sin(u*Math.PI*10 + t*.5);
    const x = side*(w/2+.7 - u*width);
    const y = 88.5 - (88.5-bottom)*t + .14*ripple*t;
    const z = 2.75 + ripple*(tied ? .20+.25*spread : .44) + .10*Math.sin(6*t) + side*.055;
    v.setXYZ(i,x*inch,y*inch,z*inch);
  }
  geo.computeVertexNormals();
  const m = new T.Mesh(geo,new T.MeshStandardMaterial({ color:0x96745a, side:T.DoubleSide, roughness:1 }));
  m.name = 'Linen curtain';
  m.receiveShadow = true;
  m.castShadow = true;
  return m;
}

function block(group,w,h,d,x,y,z,color) {
  const mesh = new T.Mesh(new T.BoxGeometry(w*inch,h*inch,d*inch),new T.MeshStandardMaterial({color}));
  mesh.position.set(x*inch,y*inch,z*inch);
  group.add(mesh);
  return mesh;
}

function makeTreatment(opening, mode) {
  const {width:w, sill, center} = opening;
  const group = new T.Group();
  group.name = opening.name + ' · ' + treatments[mode];
  group.userData.nonObstacle = true;
  if (opening.wall === 'head-wall') {
    group.rotation.y = -Math.PI/2;
    group.position.set(136.4*inch,0,center*inch);
  } else group.position.x = center*inch;
  if (mode === 'tied' || mode === 'closed') {
    for (const side of [-1,1]) {
      const bottom = sill+1;
      group.add(cloth(w,bottom,side,mode === 'tied'));
      if (mode === 'tied') {
        const band = new T.Mesh(new T.CylinderGeometry(.049,.049,.029,32),
          new T.MeshStandardMaterial({color:0xd8a155,roughness:.36,metalness:.32}));
        band.scale.z = .31;
        band.position.set(side*(w/2-.85)*inch,(88.5-(88.5-bottom)*.62)*inch,2.75*inch);
        band.name = 'Magnetic tie';
        group.add(band);
      }
    }
  } else if (mode === 'allesin') {
    block(group,w+1,2.5,2.2,0,89,2.6,0xeae4dc);
    block(group,w+.5,87.8-sill,.09,0,(87.8+sill)/2,3,0xb9a88e);
    block(group,w+.5,.65,.6,0,sill+.4,3,0xefebe3);
  } else {
    // Reconstruct the raised slat stack separately so it stays in front of
    // the opaque panel. The glass, casing and neighboring blinds don't move.
    const folded = mode === 'schottis';
    const shade = block(group,w-1,87-sill,.08,0,(87+sill)/2,1.48,folded?0x504c4b:0x29272c);
    shade.name = 'Headboard shade';
    if (folded) for(let i=1;i<37;i++) block(group,w-1,.08,.13,0,sill+i,1.56,0x302e2d);
    for(let i=0;i<8;i++) block(group,w-1,.29,.9,0,87.55-i*.36,1.95,0xf4efe5);
    if (!folded) for (const side of [-1,1]) for(const y of [sill+1.5,83]) {
      const cup = new T.Mesh(new T.CircleGeometry(.018,24),new T.MeshStandardMaterial({color:0x706c69}));
      cup.position.set(side*(w/2-1.8)*inch,y*inch,1.58*inch);
      group.add(cup);
    }
  }
  return group;
}

const cache = new WeakMap();
export function fitTreatments(walls, value) {
  const mode = normalizeTreatment(value);
  const curtains = mode === 'tied' || mode === 'closed';
  for (const opening of openings) {
    const wall = walls.get(opening.wall);
    if (!wall) continue;
    const head = opening.wall === 'head-wall';
    if (head) for (const obj of wall.children) {
      if (obj.userData.finish === 'Off-white vinyl blinds') obj.visible = !['schottis','portable'].includes(mode);
    }
    if (!cache.has(wall)) cache.set(wall,new Map());
    const group = cache.get(wall);
    if ((curtains || (head && mode !== 'blinds')) && !group.has(mode)) {
      const view = makeTreatment(opening,mode);
      group.set(mode,view);
      wall.add(view);
    }
    for (const [name,view] of group) view.visible = name === mode;
  }
}
