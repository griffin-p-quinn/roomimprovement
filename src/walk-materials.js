import * as THREE from 'three';

function painter(width, height, paint, repeat = true) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'), width, height);
  const map = new THREE.CanvasTexture(canvas);
  if (repeat) map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function randomSource() {
  let seed = 203;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function apartmentSurfaces() {
  const grain = painter(256, 256, (ctx, width, height) => {
    const random = randomSource();
    const palette = ['#b8885e', '#b2835c', '#ba8e67', '#ab7a53', '#b88e68', '#b07f57', '#ba8962', '#ae815a'];
    for (let row = 0; row < palette.length; row++) {
      const y = row * height / palette.length;
      ctx.fillStyle = palette[row];
      ctx.fillRect(0, y, width, 32);
      ctx.fillStyle = 'rgba(55,31,19,.25)';
      ctx.fillRect(0, y, width, 1);
      const seam = (row * 79 + 31) % width;
      ctx.fillRect(seam, y, 1, 32);
      ctx.fillStyle = 'rgba(237,179,114,.18)';
      ctx.fillRect(0, y + 1, width, 1);
      for (let i = 0; i < 39; i++) {
        const off = y + random() * 30 + 1;
        ctx.strokeStyle = random() > .58 ? 'rgba(75,37,18,.12)' : 'rgba(239,189,130,.12)';
        ctx.lineWidth = .4 + random() * .65;
        ctx.beginPath();
        ctx.moveTo(0, off);
        ctx.bezierCurveTo(width * .26, off + (random() - .5) * 6,
          width * .72, off + (random() - .5) * 5, width, off);
        ctx.stroke();
      }
    }
  });

  const fabric = painter(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#e7e3dd';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 4) {
      ctx.fillStyle = i % 8 ? '#f3f0e9' : '#d4d0c8';
      ctx.fillRect(i, 0, 1, h);
      ctx.fillStyle = '#bfbab036';
      ctx.fillRect(0, i, w, 1);
    }
  });

  const ceramic = painter(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#8d9088';
    ctx.fillRect(0, 0, w, h);
    for (let j = 0; j < 4; j++) for (let i = -1; i < 4; i++) {
      const x = i * 44 + (j % 2 ? 22 : 0);
      ctx.fillStyle = ['#bfc5bd', '#cdd3ca', '#c2c7bf'][((i + 4) * 3 + j) % 3];
      ctx.fillRect(x + 1, j * 32 + 1, 42, 30);
      ctx.fillStyle = '#efefe96a';
      ctx.fillRect(x + 2, j * 32 + 2, 41, 1);
    }
  });

  const print = painter(128, 160, (ctx, w, h) => {
    ctx.fillStyle = '#dfd3b8';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#839589';
    ctx.fillRect(11, 12, 106, 130);
    ctx.fillStyle = '#d5b18b';
    ctx.beginPath();
    ctx.ellipse(79, 62, 19, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#52675e';
    ctx.beginPath();
    ctx.moveTo(11, 115);
    ctx.bezierCurveTo(52, 72, 74, 129, 117, 84);
    ctx.lineTo(117, 142);
    ctx.lineTo(11, 142);
    ctx.fill();
    ctx.fillStyle = '#d5bc98';
    ctx.fillRect(11, 128, 106, 14);
  }, false);

  const shadow = painter(64, 64, (ctx, w, h) => {
    const radial = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    radial.addColorStop(0, '#19140fd9');
    radial.addColorStop(.47, '#19140f86');
    radial.addColorStop(1, '#19140f00');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, w, h);
  }, false);

  // Let the still renderer use the existing surface detail as a shallow relief map.
  grain.userData.photoBump = .012;
  fabric.userData.photoBump = .004;
  ceramic.userData.photoBump = .010;

  return {
    floor: new THREE.MeshStandardMaterial({ color: '#ded2bd', map: grain, roughness: .61 }),
    oak: new THREE.MeshStandardMaterial({ color: '#c7a17c', map: grain, roughness: .58 }),
    fabric, ceramic, print,
    shadow: new THREE.MeshBasicMaterial({ map: shadow, transparent: true, opacity: .66, depthWrite: false }),
  };
}

export function projectSurface(geometry, kind) {
  const positions = geometry.attributes.position;
  const normals = geometry.attributes.normal;
  const uv = geometry.attributes.uv;
  // Keep the floor grain aligned across board and threshold meshes.
  if (kind === 'floor') {
    for (let i = 0; i < positions.count; i++) uv.setXY(i, positions.getX(i) / 1.57, positions.getZ(i) / 1.04);
    return;
  }
  for (let i = 0; i < positions.count; i++) {
    const face = Math.abs(normals.getZ(i)) > Math.abs(normals.getX(i));
    uv.setXY(i, (face ? positions.getX(i) : positions.getZ(i)) * 2.65, positions.getY(i) * 2.65);
  }
}

export function floorContact(material, x, y, z, width, depth) {
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
  shadow.position.set(x, y, z);
  shadow.rotation.x = -Math.PI / 2;
  shadow.renderOrder = 2;
  return shadow;
}
