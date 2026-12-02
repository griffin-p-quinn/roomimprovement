import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { closet, scanPlace } from './apartment.js';

const inch = 0.0254;
const unit = (n) => n * inch;
const material = (color, roughness = .75) => new THREE.MeshStandardMaterial({ color, roughness, side: THREE.DoubleSide });

function box(parent, width, height, depth, x, y, z, finish) {
  const shape = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), finish);
  shape.position.set(x, y, z);
  parent.add(shape);
  return shape;
}

export function interactiveGroup(name) {
  const group = new THREE.Group();
  group.name = name;
  return group;
}

export function placePivot(group) {
  const center = new THREE.Box3().setFromObject(group).getCenter(new THREE.Vector3());
  for (const mesh of group.children) mesh.position.sub(center);
  group.position.copy(center);
  group.userData.home = center.clone();
  group.traverse((o) => { if (o.isMesh) o.userData.item = group.name; });
}

export function tvPedestal([u,v,h,yaw]) {
  const stand = interactiveGroup('Floor TV stand');
  const carbon = material('#303332', .38);
  const pole = material('#292c2b', .57);
  box(stand, unit(21.7), unit(.45), unit(15), unit(u), unit(.24), unit(8.8), carbon);
  box(stand, unit(3.2), unit(h + 1.6), unit(1.75), unit(u), unit((h+1.6)/2), unit(6.7), pole);
  box(stand, unit(16), unit(2.2), unit(.7), unit(u), unit(h), unit(v-1.4), pole).rotation.y = THREE.MathUtils.degToRad(yaw);
  const screen = interactiveGroup('TV & support');
  const cabinet = new THREE.Group();
  cabinet.position.set(unit(u), unit(h), unit(v));
  cabinet.rotation.y = THREE.MathUtils.degToRad(yaw);
  box(cabinet, unit(34.5), unit(20.1), unit(1.45), 0, 0, 0, carbon);
  box(cabinet, unit(33.4), unit(19), unit(.17), 0, 0, unit(.8), material('#202a2a', .23));
  screen.add(cabinet);
  return [stand, screen];
}

export function windowBedroom(root, option) {
  const [u, v] = option.turn.path.at(-1);
  const center = ([x,z,w,d]) => [x+w/2, z+d/2];
  const moves = [
    ['Bed', [95.2,79], [u,v], 90],
    ['Desk & monitors', [31.75,13], center(option.turn.desk), -90],
    ['Desk chair', [33.935,41.045], center(option.turn.chair), -90],
    ['Existing oak dresser', [81.1,9.55], center(option.turn.oak), 90],
    ['Laundry hamper', [44,102.5], center(option.turn.hamper), 0],
  ];
  for (const [name, source, target, degrees] of moves) {
    const item = root.getObjectByName(name);
    if (!item) continue;
    const axis = new THREE.Vector3(0,1,0);
    const yaw = THREE.MathUtils.degToRad(degrees);
    item.position.sub(new THREE.Vector3(unit(source[0]),0,unit(source[1]))).applyAxisAngle(axis,yaw);
    item.position.add(new THREE.Vector3(unit(target[0]),0,unit(target[1])));
    item.rotation.y = yaw;
    item.userData.home.copy(item.position);
    item.userData.yaw = yaw;
  }
  const [x,z,h] = option.tv;
  const tv = interactiveGroup('TV & support');
  const dark = material('#242b29', .52);
  box(tv, unit(34.5), unit(20.1), unit(1.45), unit(x), unit(h), unit(z), dark);
  box(tv, unit(33.4), unit(19), unit(.18), unit(x), unit(h), unit(z-.8), material('#202728', .24));
  box(tv, unit(8), unit(6), unit(.5), unit(x), unit(h), unit(108.95), dark);
  box(tv, unit(2.1), unit(1.8), unit(3.5), unit(x), unit(h), unit(107.15), dark);
  placePivot(tv);
  root.add(tv);
}

export function livingObjects(key) {
  const tray = interactiveGroup('Wood tray');
  const trayBody = new THREE.Group();
  trayBody.position.set(...scanPlace(.69, -2.25, -.822));
  trayBody.rotation.y = -.12;
  tray.add(trayBody);
  const wood = material('#92613d');
  const edge = material('#a97a51');
  const w = unit(12), d = unit(18), h = unit(1.5), lip = unit(.42);
  box(trayBody, w, unit(.34), d, 0, unit(.17), 0, wood);
  for (const side of [-1, 1]) {
    box(trayBody, w, h, lip, 0, h/2, side*(d-lip)/2, edge);
    box(trayBody, lip, h, d-2*lip, side*(w-lip)/2, h/2, 0, edge);
  }

  if (key === 'living-ottoman') {
    const ottoman = interactiveGroup('Storage ottoman');
    const frame = new THREE.Group();
    frame.position.set(...scanPlace(.67, -2.18, -1.245));
    ottoman.add(frame);
    const textile = material('#77766e', .93);
    const padded = material('#8d8a80', .96);
    const woodFoot = material('#674a39');
    box(frame, unit(14.7), unit(11.6), unit(30), 0, unit(8.7), 0, textile);
    box(frame, unit(14.7), unit(1.95), unit(30), 0, unit(15.52), 0, padded);
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      box(frame, unit(1.9), unit(3), unit(1.9), unit(5.25*x), unit(1.5), unit(12.3*z), woodFoot);
    }
    trayBody.position.copy(frame.position);
    trayBody.position.y += unit(16.5);
    trayBody.position.z += unit(1.3);
    trayBody.rotation.y = 0;
    return [ottoman, tray];
  }

  const throwBlanket = interactiveGroup('Knit throw');
  const cloth = new THREE.PlaneGeometry(.49, .57, 32, 32);
  cloth.rotateX(-Math.PI/2);
  const vertices = cloth.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i), z = vertices.getZ(i);
    const drape = Math.max(0, .10 - x - .23) * 1.3;
    vertices.setY(i, .018 + .009 * Math.cos(z*103 + 3*x) + .006 * Math.cos(x*42) - drape);
  }
  cloth.computeVertexNormals();
  const folded = new THREE.Mesh(cloth, material('#3f7b65', .98));
  folded.position.set(...scanPlace(1.79, -2.18, -.823));
  folded.rotation.y = .14;
  const fringe = material('#64937e');
  for (let i = 0; i < 23; i++) {
    const z = -.272 + i*.024;
    const strand = box(folded, .044, .003, .005, -.259, -.13, z, fringe);
    strand.rotation.z = .8 + .12*Math.sin(i);
  }
  throwBlanket.add(folded);
  return [tray, throwBlanket];
}

export function modeledLiving() {
  const root = new THREE.Group();
  const pine = material('#8f6442');
  const plaster = material('#e1dbcc');
  const trim = material('#f2ede1');
  const green = material('#31493e');
  const upholstery = material('#3e5345', .94);
  const isTable = new THREE.Group();
  const part = (parent, w, h, d, raw, mat, radius = 0) => {
    if (!radius) return box(parent, w,h,d,...scanPlace(...raw),mat);
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,radius),mat);
    mesh.position.set(...scanPlace(...raw));
    parent.add(mesh);
    return mesh;
  };
  part(root, 3.64,.055,4.54,[.40,-1.60,-1.252],pine);
  for (let i=0;i<22;i++) {
    const wood = material(i%3===0 ? '#946b49' : (i%3===1 ? '#845c3c' : '#a07553'));
    part(root, 3.60,.014,.201,[-1.74+i*.205,-1.60,-1.218],wood);
  }
  part(root, 2.11,.013,3.02,[.78,-2.05,-1.205],material('#b9ad93'));
  part(root, 1.98,.015,2.89,[.78,-2.05,-1.202],material('#c6bda5'));
  const side = part(root, 2.9,2.16,.075,[2.75,-1.75,-.14],plaster);
  const end = part(root,.075,2.16,3.30,[-.17,-3.42,-.14],plaster);
  part(root,2.9,.08,.085,[2.70,-1.75,-1.16],trim);
  part(root,.085,.08,3.30,[-.17,-3.38,-1.16],trim);
  for (const x of [-1.10,.08]) {
    part(root,.038,1.12,.76,[x,-3.37,.16],trim,.012);
    part(root,.040,1.01,.65,[x,-3.33,.16],material('#bdcbc4',.35));
    part(root,.045,.043,.72,[x,-3.30,.18],trim);
  }
  part(root,2.12,.29,.89,[2.10,-1.52,-1.06],green,.052);
  part(root,2.12,.52,.22,[2.46,-1.52,-.88],green,.045);
  for (const y of [-.86,-1.52,-2.19]) {
    part(root,.646,.14,.66,[1.98,y,-.846],upholstery,.041);
    part(root,.623,.36,.16,[2.31,y,-.65],upholstery,.053);
  }
  part(root,.85,.29,1.27,[1.32,-.83,-1.065],green,.045);
  part(root,.82,.14,1.16,[1.34,-.83,-.844],upholstery,.051);
  part(root,.19,.42,.84,[2.09,-2.53,-.93],green,.051);
  part(root,.22,.53,1.85,[1.66,-.39,-.91],green,.059);
  for (const x of [1.45,2.27]) {
    const pillow = part(root,.105,.34,.34,[x,-.55,-.63],material('#b7af95'),.045);
    pillow.rotation.z = -.23;
  }
  part(root,.31,.45,1.14,[.85,-3.13,-.99],pine,.026);
  part(root,.059,.58,1.04,[.85,-3.10,-.46],material('#242b28',.30),.016);
  part(isTable,.735,.04,1.24,[.67,-2.18,-.863],material('#b38456'),.014);
  for (const x of [.12,1.22]) for (const y of [-1.87,-2.49]) part(isTable,.046,.322,.046,[x,y,-1.036],pine);
  root.add(isTable);
  return { root, side, end, table: isTable };
}

export function bathProducts(key) {
  const ceramic = material('#e7e8df',.52);
  const metal = material('#717c72',.35);
  const tray = (parent, w,d,y,x = 0) => {
    box(parent,w,.015,d,x,y,0,ceramic);
    for (const s of [-1,1]) {
      box(parent,w,.046,.009,x,y+.021,s*d/2,ceramic);
      box(parent,.009,.046,d,x+s*w/2,y+.021,0,ceramic);
    }
  };
  if (key === 'bath-cart') {
    const cart = interactiveGroup('Bath cart');
    for (const y of [.095,.37,.68]) tray(cart,.538,.18,y);
    for (const x of [-.258,.258]) for (const z of [-.075,.075]) {
      box(cart,.014,.653,.015,x,.36,z,ceramic);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.021,.021,.015,16),metal);
      wheel.rotation.z = Math.PI/2;
      wheel.position.set(x,.024,z);
      cart.add(wheel);
    }
    return [cart];
  }
  const caddy = interactiveGroup('Shower basket');
  tray(caddy,.286,.14,.22,-.17);
  for (const x of [-.255,-.085]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(.032,.032,.015,24),ceramic);
    cup.rotation.x = Math.PI/2;
    cup.position.set(x,.33,-.077);
    caddy.add(cup);
    box(caddy,.017,.11,.016,x,.276,-.067,ceramic);
  }
  const hooks = interactiveGroup('Suction hooks');
  for (const x of [.128,.235]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.017,24),ceramic);
    cup.rotation.x = Math.PI/2;
    cup.position.set(x,.263,-.047);
    hooks.add(cup);
    box(hooks,.016,.029,.022,x,.249,-.034,ceramic);
    box(hooks,.016,.018,.021,x,.243,-.020,ceramic);
  }
  return [caddy,hooks];
}

export function makeCloset() {
  const root = new THREE.Group();
  const hinge = new THREE.Group();
  const fold = new THREE.Group();
  const panel = material('#e5dfd2');
  const trim = material('#c6bda9');
  const knob = material('#9d8155', .4);
  const { u, v, width, height, reserve } = closet;
  const leaf = unit(width/2);
  hinge.position.set(unit(u+.5), 0, unit(v+width));
  root.add(hinge);
  fold.position.z = -leaf;
  hinge.add(fold);
  for (const half of [hinge, fold]) {
    box(half, unit(1.12), unit(height-1), leaf-.005, 0, unit(height/2+.25), -leaf/2, panel);
    for (const z of [-.035, -leaf+.035]) box(half, unit(.16), unit(height-8), .007, unit(.62), unit(height/2), z, trim);
  }
  const handle = new THREE.Mesh(new THREE.SphereGeometry(.015, 12, 8), knob);
  handle.position.set(unit(1), unit(38), -.06);
  fold.add(handle);

  const [ru, rv, rw, rd] = reserve;
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(unit(rw), unit(rd)), new THREE.MeshBasicMaterial({ color: '#db892f', transparent:true, opacity:.24, depthWrite:false, side: THREE.DoubleSide }));
  pad.rotation.x = -Math.PI/2;
  pad.position.set(unit(ru+rw/2), unit(.2), unit(rv+rd/2));
  const perimeter = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([[ru,rv],[ru+rw,rv],[ru+rw,rv+rd],[ru,rv+rd]].map(([x,z]) => new THREE.Vector3(unit(x),unit(.24),unit(z)))), new THREE.LineBasicMaterial({ color:'#cc7526' }));
  root.add(pad, perimeter);
  return { root, hinge, fold, pad, perimeter };
}

export function swingCloset(model, amount) {
  model.hinge.rotation.y = -amount * Math.PI*.46;
  model.fold.rotation.y = amount * Math.PI*.92;
}

const bedTurns = new Map([['storage-bed', -90], ['desk-in-back', -90], ['window-bed', 90]]);
const cubeTurns = new Map([['storage-bed', 90], ['swap-walls', 90], ['wide', 90]]);
const fabricTurns = new Map([['storage-bed', 90], ['swap-walls', 90], ['desk-in-back', 90]]);

function angle(layout, name) {
  switch (name) {
    case 'Bed': return bedTurns.get(layout.key) ?? 0;
    case 'Desk & monitors': return layout.key === 'window-bed' ? -90 : (layout.key === 'swap-walls' ? 180 : 0);
    case 'Desk chair': return layout.key === 'window-bed' ? -90 : (['swap-walls','desk-in-back'].includes(layout.key) ? 180 : 0);
    case 'Existing 8-cube shelf': return cubeTurns.get(layout.key) ?? 0;
    case 'Existing fabric drawer tower': return fabricTurns.get(layout.key) ?? 0;
    case 'Existing oak dresser': return ['split','window-bed'].includes(layout.key) ? 90 : 0;
    case 'TV & support': return layout.tv?.[3] ?? 0;
    default: return 0;
  }
}

function identity(layout, name) {
  if (name === 'Bed' && layout.key === 'storage-bed') return 'Lift-up bed';
  if (name === 'Desk & monitors' && layout.key === 'desk-in-back') return 'Compact desk';
  return name;
}

export function animateSwitch(oldModel, newModel, oldLayout, newLayout, now) {
  const outgoing = new THREE.Group();
  const tracks = [];
  const lookup = new Map(oldModel?.root.children.map((item) => [identity(oldLayout, item.name), item]));
  for (const item of newModel.root.children) {
    const id = identity(newLayout, item.name);
    const old = lookup.get(id);
    lookup.delete(id);
    const end = item.userData.home;
    if (old) {
      const start = old.userData.home;
      const yaw = THREE.MathUtils.degToRad(angle(oldLayout, old.name) - angle(newLayout, item.name));
      if (start.distanceTo(end) > .012 || Math.abs(yaw) > .01) tracks.push({ item, start, end, yaw, from: 1, to: 1 });
    } else {
      const start = end.clone().add(new THREE.Vector3(0,.12,0));
      tracks.push({ item, start, end, yaw: 0, from: .01, to: 1 });
    }
  }
  for (const old of lookup.values()) {
    const item = old.clone();
    const start = old.userData.home;
    outgoing.add(item);
    tracks.push({ item, start, end: start.clone().add(new THREE.Vector3(0,.08,0)), yaw: 0, from: 1, to: .01 });
  }
  return { outgoing, tracks, now };
}

export function playSwitch(move, timestamp, immediate = false) {
  const fraction = immediate ? 1 : THREE.MathUtils.clamp((timestamp - move.now)/760, 0, 1);
  const smooth = fraction*fraction*(3-2*fraction);
  for (const { item, start, end, yaw, from, to } of move.tracks) {
    const entering = from < to;
    const t = from === to ? smooth : THREE.MathUtils.clamp((smooth - (entering ? .31 : 0)) * 1.5, 0, 1);
    item.position.lerpVectors(start, end, t);
    item.rotation.y = (item.userData.yaw || 0) + yaw*(1-t);
    item.scale.setScalar(THREE.MathUtils.lerp(from, to, t));
  }
  if (fraction === 1) move.outgoing.removeFromParent();
  return fraction === 1;
}
