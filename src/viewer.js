import { treatments, normalizeTreatment, treatmentNote, fitTreatments, drapeImage } from './curtains.js';
import { showBuying } from './buying.js';
import { compareScene } from './render-comparison.js';
import { mountStorage } from './storage.js';
import { roomAdvice } from './room-advice.js';
import { furnitureAccessPanel } from './access-panel.js';
import { scenes } from './reveal-scenes.js';
import '@material/web/button/filled-button.js';
import '@material/web/button/filled-tonal-button.js';
import '@material/web/button/outlined-button.js';
import '@material/web/iconbutton/outlined-icon-button.js';
import '@material/web/tabs/tabs.js';
import '@material/web/tabs/primary-tab.js';
import '@material/web/chips/chip-set.js';
import '@material/web/chips/filter-chip.js';
import '@material/web/labs/card/outlined-card.js';
import '@material/web/switch/switch.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { bathroomScanViewpoints, closet, commonViewpoints, products, regions, reviseOptions, scanPlace } from './apartment.js';
import { annexRooms } from './annex-data.js';
import { annexScene, annexWorld, cutawayAnnex } from './annex.js';
import { usd } from './living-refresh.js';
import { createBedroomComparison, layoutFitNote } from './layout-comparison.js';
import { getPriceHistory, renderPriceHistoryChart, sparklineSvg } from './price-history.js';
import { assemblyRange, estimateLayout, purchaseTotal, unitPrice } from './walk-estimates.js';
import { animateSwitch, bathProducts, livingFurnishings, livingObjects, makeCloset, modeledBathroom, modeledLiving, placePivot, playSwitch, swingCloset } from './furniture.js';
import { CATALOG_PRESETS, EDITOR_FINISHES, INCH, clampToRoom, cloneRoomToFreeform, createFreeformFurniture, deserializeFreeformItems, getRoomSpace, makeFreeformId, rebuildFreeformGeometry, serializeFreeformItems, uniqueItemName } from './editor.js';
import { buildBoundsOverlay, computeSceneBoxes, detectCollisions } from './collisions.js';
import { buildPathRibbon, buildSceneColliders, createHumanRig, evaluateHumanHitboxes, getHumanScenarios, planHumanSimulation, poseHumanAt, sweepHumanTimeline } from './human.js';
import { bath, living } from './common-measurements.js';
import { array, bedroomLayoutModel, geometry, makeModel, payload } from './room-model.js';
import { applyTexturedMaterial, apartmentSurfaces, classifyMaterialSurface, projectSurface } from './walk-materials.js';

const $ = (id) => document.getElementById(id);
const all = (query) => [...document.querySelectorAll(query)];
const data = window.roomData;
const published = document.documentElement.dataset.published === 'true';
const options = reviseOptions(data.options).map(option => {
  const render = scenes.find(scene => scene.after === option.key);
  return { ...option, estimate: estimateLayout(option),
    ...(render && { previewImage: render.image.slice('assets/'.length), render }) };
});
const original = options.find(({ key }) => key === 'current');
const assets = new URL('assets/', document.baseURI);
const asset = (name) => {
  const embedded = $(`image-${name}`);
  return embedded ? `data:image/webp;base64,${embedded.textContent}` : new URL(name, assets).href;
};
const inches = 0.0254;
const world = (u, v, z) => [u * inches, z * inches, v * inches];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobileMedia = window.matchMedia('(max-width: 720px)');
const state = { selected: options.find(({ key }) => key === regions.bedroom.initial), filter: 'All', tab: '3d', mode: 'layout', step: 0, render: 'elevated', cutaway: true, showBounds: false, humanOn: false, humanScenario: 'entry-to-bed', humanHeight: 72, humanShimmy: 'normal', humanHitboxes: false, humanPlaying: true, humanT: 0, overlay: false, pointSize: 3, closetOpen: true, animate: true, turn: null, editorActive: false, editorRoom: 'bedroom', editorMode: 'translate', editorSnap: true, editorSelectedId: null };
const room = () => (state.editorActive ? state.editorRoom : state.selected.room);
const navTab = () => (state.editorActive ? 'freeform' : state.selected.room);
let treatment = normalizeTreatment(new URLSearchParams(location.hash.slice(1)).get('curtains'));
const curtainStep = regions.bedroom.steps.indexOf('Curtains');
const steps = () => state.selected.key.endsWith('-rail') && !state.editorActive
  ? regions.living.steps.map((label,i) => i === 1 ? 'Suit rail' : label) : regions[room()].steps;
const showBedroomComparison = createBedroomComparison(options.filter((item) => item.room === 'bedroom'), () => state.selected, (option) => {
  if (state.filter !== 'All' && state.filter !== option.group) {
    state.filter = 'All';
    showRoomNav();
    layoutList();
  }
  select(option);
  if (state.tab !== '3d') setTab('3d');
});
const EDITOR_STORAGE_KEY = 'apartment-study-freeform-v1';
const THEME_KEY = 'apartment-study-theme';

function applyTheme(polarity) {
  const dark = polarity === 'dark';
  document.documentElement.dataset.polarity = dark ? 'dark' : 'light';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = dark ? '#101f1a' : '#f3f5eb';
  $('theme-toggle')?.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
}

try {
  const savedTheme = localStorage.getItem(THEME_KEY);
  applyTheme(savedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
} catch {
  applyTheme('light');
}

const models = new Map();
const annexShells = new Map();
const building = new Map();
const roomScans = new Map();
const shellWalls = new Map();
const editorRoots = new Map();
const editorHistory = Object.fromEntries(Object.keys(regions).map((key) => [key, { undo: [], redo: [] }]));
const scanWalls = ['', 'bed-wall', 'head-wall', 'entry-wall', 'window-wall', 'ceiling', 'coffee-table'];
let shell, scans, ghost, ghostKey, scene, camera, renderer, controls, transformControls, closetModel, livingRoom, bathroom, keyLight, boundsOverlay, surfaces;
const colliderCache = new Map();
let editorMutationRev = 0;
let humanRig = null, humanPath = null, humanSim = null, humanColliders = null, humanSweep = null, humanLastTime = 0;
let lastHumanEvalT = -1, lastHumanEvalMs = 0, needsRender = true, lastClosetAngle = 1;
let flight, requested = 0, firstView = true, gpuError = false, selectedMesh = null, highlight;
let pointerStart, presented, movement, activeProduct, productTrigger, planHit;
let gizmoDragging = false, lastGizmoDragTime = 0, dragStartSnapshot = null;
let doorAngle = 1;
let jumpToFurnitureAccess = new URLSearchParams(location.hash.slice(1)).get('access') === '1';
const accessPanel = furnitureAccessPanel($('furniture-access'), (geometryChanged) => {
  if (geometryChanged) {
    colliderCache.clear();
    updateBoundsOverlay();
    if (state.humanOn) rebuildHuman();
  }
  invalidate(geometryChanged);
});

function updateFurnitureAccess() {
  const roomId = room();
  const root = activeRoot();
  if (!scene || !root || state.editorActive || state.mode !== 'layout' || state.tab !== '3d' || movement) {
    accessPanel.update(null);
    return;
  }
  const fixed = roomId === 'bath' ? [bathroom?.root] : [];
  const kitchen = roomId === 'kitchen' ? annexShells.get('kitchen') : null;
  if (kitchen) fixed.push(kitchen.shell.getObjectByName('Connected L cabinets and counter'));
  const blockers = kitchen
    ? ['Range built into the counter run', 'Aisle wall'].map((name) => kitchen.shell.getObjectByName(name)).filter(Boolean)
      .map((item) => ({ name: item.name, box: new THREE.Box3().setFromObject(item) }))
    : [];
  const getEntries = () => computeSceneBoxes(roomId, root, { closetOpen: state.closetOpen }).concat(blockers);
  const rackContacts = () => detectCollisions(roomId, getEntries())
    .filter(({ a, b }) => a === 'Drying rack' || b === 'Drying rack')
    .map(({ a, b }) => a === 'Drying rack' ? b : a);
  accessPanel.update({ room: roomId, root, fixed, getEntries, rackContacts, scene });
  if (previewWide && state.selected.key === 'bedroom-storklinta-wide') {
    previewWide = false;
    const menu = $('furniture-access').querySelector('select');
    const row = [...menu.options].find(o => o.textContent === 'Wide white drawers');
    if (row) {
      $('furniture-access').open = true;
      menu.value = row.value;
      menu.dispatchEvent(new Event('change'));
      if (!mobileMedia.matches) $('furniture-access').scrollIntoView({ block:'nearest' });
    }
  }
  if (jumpToFurnitureAccess) {
    jumpToFurnitureAccess = false;
    const details = $('furniture-access');
    details.open = true;
    requestAnimationFrame(() => details.scrollIntoView({ block: 'center' }));
  }
}

function applyRealTextures(root, roomId = '') {
  if (!root || !surfaces) return;
  root.updateMatrixWorld(true);
  const cache = new Map();
  const box = new THREE.Box3();
  const size = new THREE.Vector3();
  const floorY = roomId === 'living' ? -.009 : roomId === 'bedroom2' ? -.054 : roomId === 'kitchen' ? -.044 : roomId === 'bath' ? -.049 : 0;
  root.traverse((obj) => {
    if (!obj.isMesh || Array.isArray(obj.material) || obj.userData.textured) return;
    box.setFromObject(obj);
    box.getSize(size);
    const kind = classifyMaterialSurface(obj, obj.material, size, floorY, roomId);
    if (!kind) return;
    obj.material = applyTexturedMaterial(obj.material, kind, surfaces, cache);
    if (obj.geometry.userData.uvProjected) obj.geometry = obj.geometry.clone();
    projectSurface(obj.geometry, kind, obj.matrixWorld);
    obj.geometry.userData.uvProjected = true;
    obj.userData.textured = true;
  });
}

function activeRoot() {
  return state.editorActive ? editorRoots.get(state.editorRoom) : models.get(state.selected.key)?.root;
}

async function layoutModel(key) {
  if (models.has(key)) return models.get(key);
  if (building.has(key)) return building.get(key);
  const option = options.find((p) => p.key === key);
  const build = (async () => {
    const bedroom = option.room === 'bedroom';
    let root, bed;
    if (bedroom) {
      ({ root, bed } = await bedroomLayoutModel(option));
    } else {
      root = new THREE.Group();
      if (option.room in annexRooms) {
        const parts = annexScene(option.room, key);
        root = parts.furniture;
        if (!annexShells.has(option.room)) {
          parts.shell.visible = false;
          applyRealTextures(parts.shell, option.room);
          annexShells.set(option.room, parts);
          scene.add(parts.shell);
        }
      }
      if (option.room === 'living') {
        root.add(...livingFurnishings(key), ...livingObjects(key));
      }
      if (option.room === 'bath') {
        const bathItems = bathProducts(key);
        if (bathItems.length) root.add(...bathItems);
      }
    }
    if (!bedroom) root.children.forEach(placePivot);
    applyRealTextures(root, option.room);
    root.visible = false;
    scene.add(root);
    const result = { root, bed };
    models.set(key, result);
    return result;
  })();
  building.set(key, build);
  try { return await build; } finally { building.delete(key); }
}

function buildScan(d) {
  const mesh = new THREE.Group();
  const points = new THREE.Group();
  const meshGroups = new Map();
  const pointGroups = new Map();
  for (let i = 0; i < scanWalls.length; i++) {
    meshGroups.set(i, new THREE.Group());
    pointGroups.set(i, new THREE.Group());
    mesh.add(meshGroups.get(i));
    points.add(pointGroups.get(i));
  }
  const loader = new THREE.TextureLoader();
  for (const part of d.parts) {
    const map = loader.load(`data:image/jpeg;base64,${part.texture}`, () => draw());
    map.colorSpace = THREE.SRGBColorSpace;
    map.flipY = false;
    map.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 6);
    const material = new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, toneMapped: false });
    for (const [key, indices] of Object.entries(part.layers)) {
      const geo = geometry(part.positions, indices);
      geo.setAttribute('uv', new THREE.BufferAttribute(array(part.uv, Float32Array), 2));
      meshGroups.get(Number(key)).add(new THREE.Mesh(geo, material));
    }
  }
  const pointMaterial = new THREE.PointsMaterial({ size: pointRadius(), vertexColors: true, toneMapped: false });
  const lut = Float32Array.from({ length: 256 }, (_, i) => new THREE.Color().setRGB(i / 255, 0, 0, THREE.SRGBColorSpace).r);
  for (const [key, [pos, color]] of Object.entries(d.cloud)) {
    const geo = geometry(pos);
    geo.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(array(color, Uint8Array), (i) => lut[i]), 3));
    pointGroups.get(Number(key)).add(new THREE.Points(geo, pointMaterial));
  }
  mesh.visible = points.visible = false;
  scene.add(mesh, points);
  return { mesh, points, meshGroups, pointGroups, pointMaterial, count: d.count };
}

function buildGhost(key, model) {
  if (ghostKey === key) return;
  if (ghost) {
    ghost.traverse((o) => { if (o.isMesh) o.material.dispose(); });
    ghost.removeFromParent();
  }
  ghost = model.root.clone(true);
  ghostKey = key;
  ghost.traverse((o) => {
    if (!o.isMesh) return;
    const color = o.material.color.clone().lerp(new THREE.Color('#9de2bd'), 0.45);
    o.material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, depthTest: false, depthWrite: false, toneMapped: false });
    o.renderOrder = 3;
  });
  scene.add(ghost);
}

function pointRadius() { return 0.008 + 0.006 * state.pointSize; }

function updateLightingForRoom(currentRoom) {
  if (!keyLight) return;
  const presets = {
    bedroom: { target: [1.75, 0.4, 1.38], pos: [-0.2, 5.4, 4.4], span: 3.4 },
    living: { target: [-2.6, 0.2, 3.3], pos: [-6.4, 5.8, 6.2], span: 5.2 },
    bath: { target: [-2.2, 0.2, 4.6], pos: [-3.9, 4.6, 2.4], span: 2.5 },
  };
  if (currentRoom in annexRooms) {
    const { x, z } = annexRooms[currentRoom];
    const target = annexWorld(currentRoom, (x[0] + x[1]) / 2, .4, (z[0] + z[1]) / 2);
    presets[currentRoom] = { target, pos: [target[0] - 2.4, 5.4, target[2] - 2.1], span: 3 };
  }
  const cfg = presets[currentRoom] || presets.bedroom;
  keyLight.target.position.set(...cfg.target);
  keyLight.target.updateMatrixWorld();
  keyLight.position.set(...cfg.pos);
  keyLight.shadow.camera.left = -cfg.span;
  keyLight.shadow.camera.right = cfg.span;
  keyLight.shadow.camera.top = cfg.span;
  keyLight.shadow.camera.bottom = -cfg.span;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 16;
  keyLight.shadow.camera.updateProjectionMatrix();
}

function init3D() {
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (error) {
    gpuError = true;
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  surfaces = apartmentSurfaces(() => invalidate());
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  for (const tex of [surfaces.print, ...Object.values(surfaces.maps || {})]) {
    if (tex) tex.anisotropy = maxAniso;
  }
  $('viewport').append(renderer.domElement);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(45, 1, 0.028, 40);
  camera.position.set(4.6, 3.8, 4.8);
  const hemisphere = new THREE.HemisphereLight('#f4f9fc', '#5b5145', 1.45);
  keyLight = new THREE.DirectionalLight('#fff2da', 1.85);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0006;
  keyLight.shadow.normalBias = 0.018;
  const fill = new THREE.DirectionalLight('#c9dff0', 0.72);
  fill.position.set(4.6, 2.7, -3.2);
  scene.add(hemisphere, keyLight, keyLight.target, fill);
  updateLightingForRoom(room());
  controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(1.71, 0.42, 1.35);
  controls.minDistance = 0.33;
  controls.maxDistance = 10;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.enableDamping = true;
  controls.dampingFactor = 0.14;
  controls.enablePan = true;
  controls.update();
  controls.addEventListener('start', () => { flight = null; needsRender = true; });
  controls.addEventListener('change', () => { needsRender = true; });
  transformControls = new TransformControls(camera, renderer.domElement);
  const gizmoHelper = transformControls.getHelper();
  gizmoHelper.visible = false;
  transformControls.enabled = false;
  scene.add(gizmoHelper);
  transformControls.addEventListener('change', () => { needsRender = true; });
  transformControls.addEventListener('dragging-changed', (e) => {
    gizmoDragging = Boolean(e.value);
    controls.enabled = !e.value;
    if (!e.value) lastGizmoDragTime = performance.now();
  });
  transformControls.addEventListener('mouseDown', () => {
    if (!state.editorActive) return;
    dragStartSnapshot = JSON.stringify(serializeFreeformItems(editorRoots.get(state.editorRoom), state.editorRoom));
  });
  transformControls.addEventListener('mouseUp', () => {
    if (!state.editorActive) return;
    const after = JSON.stringify(serializeFreeformItems(editorRoots.get(state.editorRoom), state.editorRoom));
    if (dragStartSnapshot && dragStartSnapshot !== after) {
      pushEditorUndo(dragStartSnapshot);
      saveEditorState();
      if (state.humanOn) rebuildHuman();
    }
    dragStartSnapshot = null;
  });
  transformControls.addEventListener('objectChange', () => {
    if (!state.editorActive || !transformControls.object) return;
    clampToRoom(state.editorRoom, transformControls.object);
    if (highlight) highlight.update();
    syncEditorInspectorValues();
    updateBoundsOverlay();
    renderer.shadowMap.needsUpdate = true;
    needsRender = true;
  });
  renderer.domElement.addEventListener('pointerdown', (e) => { pointerStart = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', inspect);
  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    showStatus('3D context lost. Floor plan and Renders are available.');
  });
  renderer.domElement.addEventListener('webglcontextrestored', syncScene);
  requestAnimationFrame(loop);
}

function inspect(event) {
  if ((state.mode !== 'layout' && !state.overlay) || movement || event.button !== 0 || !pointerStart || Math.hypot(event.clientX - pointerStart[0], event.clientY - pointerStart[1]) > 5) return;
  if (state.editorActive) {
    if (gizmoDragging || performance.now() - lastGizmoDragTime < 180 || transformControls?.axis) return;
    const edRoot = editorRoots.get(state.editorRoom);
    if (!edRoot || !scene) return;
    const bounds = renderer.domElement.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((event.clientX - bounds.left) / bounds.width * 2 - 1, 1 - (event.clientY - bounds.top) / bounds.height * 2), camera);
    const candidates = ray.intersectObject(edRoot, true);
    if (!candidates.length) {
      selectEditorItem(null);
      return;
    }
    const first = candidates[0];
    const walls = shell?.visible ? ray.intersectObject(shell, true).filter(({ object }) => object.parent.visible) : [];
    if (walls.length && walls[0].distance + 0.006 < first.distance) {
      selectEditorItem(null);
      return;
    }
    let obj = first.object;
    while (obj && obj.parent !== edRoot) obj = obj.parent;
    const id = obj?.userData?.spec?.id || null;
    selectEditorItem(id);
    return;
  }
  const model = models.get(state.selected.key);
  if (!model || presented?.key !== state.selected.key) return;
  const bounds = renderer.domElement.getBoundingClientRect();
  const ray = new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2((event.clientX - bounds.left) / bounds.width * 2 - 1, 1 - (event.clientY - bounds.top) / bounds.height * 2), camera);
  const candidates = ray.intersectObject(model.root, true).filter(({ object }) => object.parent.visible);
  clearHighlight();
  closeProduct();
  if (!candidates.length) return;
  const first = candidates[0];
  const walls = shell?.visible ? ray.intersectObject(shell, true).filter(({ object }) => object.parent.visible) : [];
  if (walls.length && walls[0].distance + 0.006 < first.distance) return;
  selectedMesh = first.object.userData.item;
  const group = model.root.children.find((o) => o.name === selectedMesh);
  if (!group) return;
  highlight = new THREE.BoxHelper(group, '#88d5aa');
  highlight.material.depthTest = false;
  highlight.material.transparent = true;
  highlight.material.opacity = 0.68;
  highlight.renderOrder = 10;
  scene.add(highlight);
  sourceLabel();
  invalidate();
  const shop = state.selected.shopping.find(({ mesh }) => mesh === selectedMesh);
  if (shop) showProduct(shop.id, event);
}

function clearHighlight() {
  if (highlight) {
    highlight.removeFromParent();
    highlight.geometry.dispose();
    highlight.material.dispose();
    highlight = null;
  }
  selectedMesh = null;
  sourceLabel();
  invalidate();
}

function sourceLabel() {
  if (state.editorActive) {
    const sel = findEditorItem(state.editorSelectedId);
    $('source-label').textContent = sel
      ? `${sel.name} · Drag arrows to ${state.editorMode === 'rotate' ? 'rotate' : 'move'}`
      : `${getRoomSpace(state.editorRoom).label} Freeform · Click any item or add below`;
    return;
  }
  const layout = {
    bedroom: 'Reconstructed layout · Click a new item',
    living: 'Reconstructed living room · Click a piece to inspect',
    bath: state.step === 4 ? 'Dotted outline shows scan-covered floor' : 'Earlier bathroom model · Check the shower gap',
    bedroom2: 'Reconstructed bedroom · Dimensions estimated',
    kitchen: 'Earlier kitchen model · Check appliance gaps',
  }[room()];
  $('source-label').textContent = selectedMesh || ({ layout, scan: 'Textured Polycam scan', points: scans ? `${scans.count.toLocaleString()} scan-derived points` : 'Scan-derived points' })[state.mode];
}

function applyCutaway() {
  const p = camera.position;
  const annex = annexShells.get(room());
  if (annex?.shell.visible) cutawayAnnex(annex, room(), p, state.cutaway);
  const hide = {
    'bed-wall': p.z > 2.80,
    'head-wall': p.x > 3.32,
    'entry-wall': p.x < 0.045,
    'window-wall': p.z < -0.08,
    ceiling: p.y > 2.32 || (room() === 'bedroom' && state.step === curtainStep),
  };
  for (const [key, object] of shellWalls) object.visible = !(state.cutaway && hide[key]);
  if (closetModel) closetModel.hinge.visible = !(state.cutaway && hide['entry-wall']);
  if (room() !== 'bedroom') {
    hide['bed-wall'] = p.z > scanPlace(living.floor.east,0,0)[2];
    hide['head-wall'] = p.x < -5.82;
    hide['entry-wall'] = p.x > -2.36;
    hide['window-wall'] = p.z < 1.06;
    hide.ceiling = p.y > 2.10;
  }
  if (livingRoom?.root.visible) {
    livingRoom.westWall.visible = !state.cutaway || p.z > scanPlace(living.floor.west,0,0)[2];
    livingRoom.eastWall.visible = !state.cutaway || p.z < scanPlace(living.floor.east,0,0)[2];
    livingRoom.tvWall.visible = !state.cutaway || p.x > scanPlace(0,living.floor.south,0)[0];
    livingRoom.northWall.visible = !state.cutaway || p.x < scanPlace(0,living.floor.north,0)[0];
    if (!state.editorActive) {
      const frame = activeRoot()?.getObjectByName('RÖDALM wall frame');
      if (frame) frame.visible = livingRoom.eastWall.visible;
    }
  }
  if (bathroom?.root.visible) {
    const { entry, back, vanityWall, showerWall } = bath.envelope;
    bathroom.entryWall.visible = !state.cutaway || p.z > scanPlace(entry,0,0)[2];
    bathroom.backWall.visible = !state.cutaway || p.z < scanPlace(back,0,0)[2];
    bathroom.sinkWall.visible = !state.cutaway || p.x > scanPlace(0,vanityWall,0)[0];
    bathroom.showerWall.visible = !state.cutaway || p.x < scanPlace(0,showerWall,0)[0];
    bathroom.captured.visible = state.step === 4;
  }
  if (scans) for (let i = 1; i < scanWalls.length; i++) {
    const visible = !(state.cutaway && hide[scanWalls[i]]);
    scans.meshGroups.get(i).visible = visible;
    scans.pointGroups.get(i).visible = visible;
  }
}

function invalidate(shadow = false) {
  needsRender = true;
  if (shadow && renderer) renderer.shadowMap.needsUpdate = true;
}

function draw(updateShadow = false) {
  if (renderer && state.tab === '3d') {
    if (updateShadow) renderer.shadowMap.needsUpdate = true;
    applyCutaway();
    renderer.render(scene, camera);
    projectMarkers();
    needsRender = false;
  }
}

function loop(now) {
  requestAnimationFrame(loop);
  if (!renderer || state.tab !== '3d' || document.hidden) return;
  let dirty = needsRender;
  let shadowDirty = false;
  if (movement) {
    dirty = true;
    shadowDirty = true;
    if (playSwitch(movement, now)) {
      movement = null;
      $('stage').dataset.motion = 'false';
      updateBoundsOverlay();
      updateFurnitureAccess();
    }
  }
  if (closetModel?.root.visible) {
    const end = Number(state.closetOpen);
    const nextAngle = reducedMotion.matches || Math.abs(end - doorAngle) < 0.002 ? end : THREE.MathUtils.lerp(doorAngle, end, 0.17);
    if (Math.abs(nextAngle - doorAngle) > 1e-4 || Math.abs(nextAngle - lastClosetAngle) > 1e-4) {
      doorAngle = nextAngle;
      lastClosetAngle = nextAngle;
      swingCloset(closetModel, doorAngle);
      dirty = true;
      shadowDirty = true;
    }
  }
  if (updateHuman(now)) {
    dirty = true;
  }
  if (flight) {
    const t = Math.min(1, (now - flight.start) / flight.duration);
    const smooth = t * t * (3 - 2 * t);
    camera.position.lerpVectors(flight.eye, flight.endEye, smooth);
    controls.target.lerpVectors(flight.target, flight.endTarget, smooth);
    camera.fov = THREE.MathUtils.lerp(flight.fov, flight.endFov, smooth);
    camera.updateProjectionMatrix();
    dirty = true;
    if (t >= 1) flight = null;
  }
  if (controls.update() || dirty) {
    draw(shadowDirty);
  }
}

function viewpoints(layout, model) {
  const fit = Math.max(1, 1.12 / camera.aspect);
  const overview = layout.turn ? [1.65 - 2.12*fit, .4 + 3.52*fit, 1.35 + 3.64*fit] : [1.75 + 2.60 * fit, 0.44 + 3.11 * fit, 1.38 + 3.72 * fit];
  const desk = layout.parts.find((p) => p.type === 'desk').bounds;
  const [du, dv, dw, dd] = desk;
  const deskV = dv > 70 ? dv : dv + dd;
  const deskEye = layout.turn ? world(86,91,54) : world(du + dw * 0.56, deskV + (dv > 70 ? -14 : 33), 52);
  const deskTarget = world(du + dw * 0.55, dv + dd * 0.45, 35);
  const key = layout.parts.find((p) => /tall|wide|costway|slim|drawer|oak dresser|storklinta|brimnes|bestå|besta|nysjön|nysjon|raskog|råskog|cabinet|wardrobe/i.test(p.name));
  const [u, v, width, depth] = key?.bounds || [112, 1, 15, 30];
  let storage;
  if (v > 64) storage = [world(Math.min(104, u + width * 0.65), Math.max(27, v - 31), 49), world(u + width / 2, v + depth / 2, 23), 53];
  else if (u < 8 && depth > 25) storage = [world(49, 42, 50), world(u + width / 2, v + depth / 2, 26), 48];
  else storage = [world(u + width * 0.84, Math.min(64, v + depth + 29), 49), world(u + width / 2, v + depth / 2, 22), 50];
  return [
    [overview, [1.75, layout.turn ? 0.62 : 0.40, 1.38], layout.turn ? 47 : 44],
    [world(8, 61, 59), world(75, 59, 27), 60],
    [model.bed[0], model.bed[1], 57],
    [deskEye, deskTarget, 54],
    storage,
    [world(109, 44, 51), world(96, 2, 40), 49],
    [world(69, 70, 57), world(23, 92, 20), 61],
    [[1.73, 5.36 * fit, 1.34 + 0.004], [1.73, 0, 1.34], 42],
    [world(-18, 122, 66), world(75, 36, 42), 2*Math.atan(Math.max(.355,.78/camera.aspect))*180/Math.PI],
  ];
}

function scanViewpoints(fallback) {
  // The interior poses reproduce inspected camera positions in the source scan.
  const place = (x, y, z) => [0.98 * (y - 2.7), 0.98 * (z + 1.23), 0.98 * (x + 2.97)];
  return [
    fallback[0],
    [place(-1.03, 4.23, 0.41), place(-1.7, 2.69, -0.24), 65],
    [place(-0.62, 5.9, 0.05), place(-2.9, 4.3, -0.35), 63],
    [place(-1.67, 4.45, 0.33), place(-2.69, 3.54, -0.17), 55],
    [place(-1.93, 4.53, 0.06), place(-2.45, 5.84, -0.68), 57],
    [place(-1.46, 5.11, 0.25), place(-2.91, 5.19, -0.22), 51],
    [place(-1.28, 4.60, .27), place(-.6, 3.20, -.36), 63],
    fallback[7], fallback[8],
  ];
}

function goToStep(immediate = false) {
  if (!renderer || state.tab !== '3d') return;
  const isBedroom = room() === 'bedroom';
  if (state.editorActive) {
    const poses = isBedroom
      ? viewpoints(original, { bed: [world(64.75, 15, 42), world(66, 104, 46)] })
      : commonViewpoints(room(), camera.aspect);
    const [eye, target, fov] = poses[Math.min(state.step, poses.length - 1)];
    const endEye = new THREE.Vector3(...eye);
    const endTarget = new THREE.Vector3(...target);
    if (immediate || reducedMotion.matches) {
      flight = null;
      camera.position.copy(endEye);
      controls.target.copy(endTarget);
      camera.fov = fov;
      camera.updateProjectionMatrix();
      controls.update();
      draw();
      return;
    }
    flight = { start: performance.now(), duration: 620, eye: camera.position.clone(), target: controls.target.clone(), fov: camera.fov, endEye, endTarget, endFov: fov };
    return;
  }
  const rawScan = isBedroom && state.mode !== 'layout' && !state.overlay;
  const shown = rawScan ? original : state.selected;
  const model = models.get(shown.key);
  if (!model) return;
  clearHighlight();
  const poses = isBedroom ? viewpoints(shown, model) : room() === 'bath' && state.mode !== 'layout' ? bathroomScanViewpoints() : commonViewpoints(room(), camera.aspect);
  const [eye, target, fov] = (rawScan ? scanViewpoints(poses) : poses)[state.step];
  const endEye = new THREE.Vector3(...eye);
  const endTarget = new THREE.Vector3(...target);
  if (immediate || reducedMotion.matches) {
    flight = null;
    camera.position.copy(endEye);
    controls.target.copy(endTarget);
    camera.fov = fov;
    camera.updateProjectionMatrix();
    controls.update();
    draw();
    return;
  }
  flight = { start: performance.now(), duration: 620, eye: camera.position.clone(), target: controls.target.clone(), fov: camera.fov, endEye, endTarget, endFov: fov };
}

function updateBoundsOverlay() {
  if (boundsOverlay) {
    boundsOverlay.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
    boundsOverlay.removeFromParent();
    boundsOverlay = null;
  }
  const badge = $('collision-badge');
  const root = activeRoot();
  if (!root || !scene) {
    if (badge) { badge.textContent = 'Checking…'; badge.dataset.state = 'ok'; }
    return;
  }
  const boxes = computeSceneBoxes(room(), root, { closetOpen: state.closetOpen });
  const hits = detectCollisions(room(), boxes);
  if (badge) {
    badge.dataset.state = hits.length ? 'warn' : 'ok';
    badge.textContent = hits.length ? `${hits.length} collision${hits.length > 1 ? 's' : ''}` : '0 collisions · Clear';
  }
  if (state.editorActive) updateEditorStats(hits);
  if (state.showBounds && state.tab === '3d' && state.mode === 'layout') {
    boundsOverlay = buildBoundsOverlay(boxes, hits);
    scene.add(boundsOverlay);
  }
  invalidate();
}

function disposeGroup(group, disposeTextures = false) {
  if (!group) return;
  const disposeMat = (m) => {
    if (!m) return;
    if (disposeTextures && m.map && !m.map.userData?.sharedSurface) m.map.dispose();
    m.dispose?.();
  };
  group.traverse((o) => {
    o.geometry?.dispose?.();
    if (Array.isArray(o.material)) o.material.forEach(disposeMat);
    else disposeMat(o.material);
  });
  group.removeFromParent();
}

function clearEditorRoot(edRoot) {
  if (!edRoot) return;
  while (edRoot.children.length) {
    const child = edRoot.children[0];
    disposeGroup(child, false);
  }
}

function renderHumanZones(evalRes, poseInfo) {
  const zonesBox = $('human-zones');
  if (zonesBox && evalRes?.zones) {
    if (zonesBox.children.length !== 5) {
      zonesBox.replaceChildren();
      for (const name of ['Head', 'Shoulders', 'Arms', 'Pelvis', 'Legs']) {
        const pill = document.createElement('div');
        pill.className = 'human-zone-pill';
        pill.dataset.zone = name;
        const lbl = document.createElement('strong');
        lbl.textContent = name;
        const val = document.createElement('span');
        pill.append(lbl, val);
        zonesBox.append(pill);
      }
    }
    for (const pill of zonesBox.children) {
      const z = evalRes.zones[pill.dataset.zone];
      if (!z) continue;
      if (pill.dataset.state !== z.state) pill.dataset.state = z.state;
      const nextVal = z.clearIn >= 13.5 ? 'Clear' : `${z.clearIn.toFixed(1)} in`;
      const valEl = pill.querySelector('span');
      if (valEl && valEl.textContent !== nextVal) valEl.textContent = nextVal;
    }
  }
  const metrics = $('human-metrics');
  if (metrics && poseInfo && evalRes) {
    const clip = evalRes.collisions[0];
    const nextMetrics = clip
      ? `${poseInfo.stateText} · CLIP: ${clip.zone} hits ${clip.obstacle} (${clip.clearIn.toFixed(1)} in)`
      : `${poseInfo.stateText} · Min hitbox clearance ${evalRes.minClearIn.toFixed(1)} in (${evalRes.worstZone})`;
    if (metrics.textContent !== nextMetrics) metrics.textContent = nextMetrics;
  }
}

function getCachedColliders(root, envRoot) {
  if (state.editorActive) {
    const cacheKey = `freeform|${room()}|${editorMutationRev}|${state.closetOpen}`;
    if (!colliderCache.has(cacheKey)) {
      for (const k of colliderCache.keys()) if (k.startsWith('freeform|')) colliderCache.delete(k);
      colliderCache.set(cacheKey, buildSceneColliders(room(), root, { envRoot, closetModel, closetOpen: state.closetOpen }));
    }
    return colliderCache.get(cacheKey);
  }
  const cacheKey = `${room()}|${state.selected.key}|${state.closetOpen}`;
  if (!colliderCache.has(cacheKey)) {
    colliderCache.set(cacheKey, buildSceneColliders(room(), root, { envRoot, closetModel, closetOpen: state.closetOpen }));
  }
  return colliderCache.get(cacheKey);
}

function rebuildHuman() {
  const panel = $('human-panel');
  if (humanPath) { disposeGroup(humanPath); humanPath = null; }
  const active = state.humanOn && state.tab === '3d' && state.mode === 'layout' && scene && !(room() in annexRooms);
  if (!active) {
    if (humanRig) {
      humanRig.root.visible = false;
      humanRig.contactGroup.visible = false;
    }
    if (panel) panel.hidden = true;
    humanSim = null;
    humanColliders = null;
    humanSweep = null;
    invalidate(true);
    return;
  }
  if (panel) panel.hidden = false;
  const scenarios = getHumanScenarios(room());
  if (!scenarios.some((s) => s.id === state.humanScenario)) {
    state.humanScenario = scenarios[0]?.id || 'entry-to-bed';
    state.humanT = 0;
  }
  const chips = $('human-scenarios');
  if (chips) {
    chips.replaceChildren();
    for (const sc of scenarios) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = sc.label;
      btn.dataset.scenario = sc.id;
      btn.setAttribute('aria-pressed', String(sc.id === state.humanScenario));
      btn.addEventListener('click', () => {
        state.humanScenario = sc.id;
        state.humanT = 0;
        state.humanPlaying = true;
        rebuildHuman();
      });
      chips.append(btn);
    }
  }
  for (const hBtn of all('#human-height button')) {
    hBtn.setAttribute('aria-pressed', String(Number(hBtn.dataset.height) === state.humanHeight));
  }
  for (const sBtn of all('#human-shimmy button')) {
    sBtn.setAttribute('aria-pressed', String(sBtn.dataset.shimmy === state.humanShimmy));
  }
  if ($('human-hitboxes')) $('human-hitboxes').setAttribute('aria-pressed', String(state.humanHitboxes));

  const root = activeRoot();
  if (!root) return;
  const simOpt = state.editorActive ? { key: 'freeform', room: room(), turn: false, parts: [] } : state.selected;
  const envRoot = room() === 'bath' ? bathroom?.root : (room() === 'living' ? livingRoom?.root : null);
  humanSim = planHumanSimulation(room(), simOpt, state.humanScenario, root, state.closetOpen, state.humanShimmy);
  humanColliders = getCachedColliders(root, envRoot);

  if (!humanRig || humanRig.heightIn !== state.humanHeight) {
    if (humanRig) {
      disposeGroup(humanRig.root);
      disposeGroup(humanRig.contactGroup, true);
    }
    humanRig = createHumanRig(state.humanHeight);
    scene.add(humanRig.root, humanRig.contactGroup);
  } else if (humanRig.root.parent !== scene) {
    scene.add(humanRig.root, humanRig.contactGroup);
  }
  humanRig.root.visible = true;
  humanRig.setHitboxesVisible(state.humanHitboxes);
  humanRig.contactGroup.visible = true;

  humanPath = buildPathRibbon(humanSim);
  scene.add(humanPath);

  humanSweep = sweepHumanTimeline(humanRig, humanSim, humanColliders, 36);
  const hm = $('human-heatmap');
  if (hm) {
    hm.replaceChildren();
    const total = Math.max(1, humanSweep.timeline.length - 1);
    humanSweep.timeline.forEach((sample, idx) => {
      const seg = document.createElement('span');
      seg.dataset.state = sample.status;
      seg.title = `Jump to ${Math.round((idx / total) * 100)}%`;
      seg.addEventListener('click', () => {
        if (!humanRig || !humanSim) return;
        state.humanPlaying = false;
        state.humanT = idx / total;
        if ($('human-progress')) $('human-progress').value = String(Math.round(state.humanT * 1000));
        if ($('human-play')) $('human-play').textContent = 'Play';
        lastHumanEvalT = state.humanT;
        lastHumanEvalMs = performance.now();
        const poseInfo = poseHumanAt(humanRig, humanSim, Math.min(1, state.humanT / 0.86));
        const evalRes = evaluateHumanHitboxes(humanRig, humanColliders, poseInfo.allowedObstacles, poseInfo.softObstacles);
        renderHumanZones(evalRes, poseInfo);
        invalidate(true);
      });
      hm.append(seg);
    });
  }

  const badge = $('human-status');
  if (badge) {
    if (humanSim.blocked) {
      badge.dataset.state = 'warn';
      const hint = humanSim.shimmyMode === 'none' ? 'try Shimmy' : (humanSim.shimmyMode === 'normal' ? 'try Squeeze' : 'tight');
      badge.textContent = `Blocked · ${humanSim.minClearIn} in (${hint})`;
    } else if (humanSweep.status === 'warn') {
      badge.dataset.state = 'warn';
      badge.textContent = `Clip (${humanSweep.clipFrames} frames · ${humanSweep.minClearIn} in)`;
    } else if (humanSweep.shimmyPct > 0) {
      badge.dataset.state = humanSweep.status;
      badge.textContent = `${humanSweep.shimmyLabel} ${humanSweep.shimmyPct}% · ${humanSweep.minClearIn} in`;
    } else {
      badge.dataset.state = humanSweep.status;
      badge.textContent = `Clear · 0% shimmy · ${humanSweep.minClearIn} in`;
    }
  }
  if ($('human-play')) $('human-play').textContent = state.humanPlaying ? 'Pause' : 'Play';
  humanLastTime = performance.now();
  lastHumanEvalT = state.humanT;
  lastHumanEvalMs = humanLastTime;
  const poseInfo = poseHumanAt(humanRig, humanSim, Math.min(1, state.humanT / 0.86));
  const evalRes = evaluateHumanHitboxes(humanRig, humanColliders, poseInfo.allowedObstacles, poseInfo.softObstacles);
  renderHumanZones(evalRes, poseInfo);
  if ($('human-progress')) $('human-progress').value = String(Math.round(state.humanT * 1000));
  invalidate(true);
}

function updateHuman(now) {
  if (!state.humanOn || !humanRig || !humanSim || state.tab !== '3d' || state.mode !== 'layout') return false;
  if (!state.humanPlaying || reducedMotion.matches) {
    if (Math.abs(state.humanT - lastHumanEvalT) < 1e-6) return false;
  } else {
    const dt = humanLastTime ? Math.min(0.08, (now - humanLastTime) / 1000) : 0;
    state.humanT = (state.humanT + dt / 8.5) % 1;
    const pEl = $('human-progress');
    const nextVal = String(Math.round(state.humanT * 1000));
    if (pEl && pEl.value !== nextVal) pEl.value = nextVal;
  }
  humanLastTime = now;
  const poseT = Math.min(1, state.humanT / 0.86);
  const poseInfo = poseHumanAt(humanRig, humanSim, poseT);
  if (!state.humanPlaying || (now - lastHumanEvalMs >= 80)) {
    lastHumanEvalMs = now;
    lastHumanEvalT = state.humanT;
    const evalRes = evaluateHumanHitboxes(humanRig, humanColliders, poseInfo.allowedObstacles, poseInfo.softObstacles);
    renderHumanZones(evalRes, poseInfo);
  }
  return true;
}

function showStatus(message = '') {
  $('stage-state').textContent = message;
  $('stage-state').hidden = !message;
}

async function syncScene() {
  accessPanel.update(null);
  const id = ++requested;
  if (state.tab !== '3d') { showStatus(); return; }
  if (gpuError) { showStatus(room() === 'bedroom' ? '3D is unavailable in this browser session. Use Floor plan.' : '3D is unavailable in this browser session. Shopping details are available below.'); return; }
  if (state.editorActive) {
    const edRoom = state.editorRoom;
    const isBedroom = edRoom === 'bedroom';
    const baseKey = getRoomSpace(edRoom).baselineKey;
    if ((isBedroom && !shell) || !editorRoots.has(edRoom)) showStatus('Loading freeform studio…');
    try {
      const tasks = [];
      if (isBedroom && !shell) tasks.push(payload('shell').then((d) => {
        if (!shell) {
          shell = makeModel(d.parts, shellWalls);
          closetModel = makeCloset();
          shell.add(closetModel.root);
          scene.add(shell);
        }
      }));
      if (edRoom === 'living' && !livingRoom) {
        livingRoom = modeledLiving();
        livingRoom.root.visible = false;
        scene.add(livingRoom.root);
      }
      if (edRoom === 'bath' && !bathroom) {
        bathroom = modeledBathroom();
        bathroom.root.visible = false;
        scene.add(bathroom.root);
      }
      tasks.push(ensureEditorRoomLoaded(edRoom, baseKey));
      await Promise.all(tasks);
      if (id !== requested) return;
      if (isBedroom) fitTreatments(shellWalls,'blinds');
      if (movement) {
        playSwitch(movement, performance.now(), true);
        movement = null;
        $('stage').dataset.motion = 'false';
      }
      for (const [, m] of models) m.root.visible = false;
      for (const [rKey, rGroup] of editorRoots) rGroup.visible = rKey === edRoom;
      for (const [, part] of roomScans) { part.mesh.visible = false; part.points.visible = false; }
      if (ghost) ghost.visible = false;
      if (shell) shell.visible = isBedroom;
      if (livingRoom) {
        livingRoom.root.visible = edRoom === 'living';
        livingRoom.entryGuide.visible = edRoom === 'living';
      }
      if (bathroom) bathroom.root.visible = edRoom === 'bath';
      for (const [key, annex] of annexShells) annex.shell.visible = key === edRoom;
      updateLightingForRoom(edRoom);
      if (closetModel) {
        closetModel.root.visible = isBedroom;
        closetModel.pad.visible = closetModel.perimeter.visible = state.closetOpen;
        swingCloset(closetModel, doorAngle);
      }
      renderEditorInventory();
      if (!findEditorItem(state.editorSelectedId)) selectEditorItem(null);
      else selectEditorItem(state.editorSelectedId);
      updateBoundsOverlay();
      rebuildHuman();
      const previous = presented;
      presented = { key: `freeform-${edRoom}`, mode: 'layout', room: edRoom };
      showStatus();
      resize();
      goToStep(firstView || previous?.room !== edRoom);
      firstView = false;
      sourceLabel();
    } catch (error) {
      if (id === requested) showStatus('Could not open the freeform studio.');
      console.error(error);
    }
    return;
  }
  const key = state.selected.key;
  const mode = state.mode;
  const isBedroom = room() === 'bedroom';
  const scanKey = regions[room()].scan;
  const useScan = !published && mode !== 'layout' && Boolean(scanKey);
  if (!models.has(key) || (isBedroom && !shell) || (useScan && !roomScans.has(scanKey))) {
    showStatus(useScan ? 'Loading the Polycam scan…' : 'Loading layout…');
  }
  try {
    const tasks = [layoutModel(key)];
    if (isBedroom && !shell) tasks.push(payload('shell').then((d) => {
      if (!shell) {
        shell = makeModel(d.parts, shellWalls);
        closetModel = makeCloset();
        shell.add(closetModel.root);
        applyRealTextures(shell, 'bedroom');
        scene.add(shell);
      }
    }));
    if (room() === 'living' && !livingRoom) {
      livingRoom = modeledLiving();
      livingRoom.root.visible = false;
      applyRealTextures(livingRoom.root, 'living');
      scene.add(livingRoom.root);
    }
    if (room() === 'bath' && !bathroom) {
      bathroom = modeledBathroom();
      bathroom.root.visible = false;
      applyRealTextures(bathroom.root, 'bath');
      scene.add(bathroom.root);
    }
    if (useScan && !roomScans.has(scanKey)) tasks.push(payload(scanKey).then((d) => {
      if (!roomScans.has(scanKey)) roomScans.set(scanKey, buildScan(d));
    }));
    if (isBedroom && mode !== 'layout' && key !== 'current' && !models.has('current')) tasks.push(layoutModel('current'));
    const [model] = await Promise.all(tasks);
    if (id !== requested) return;
    if (movement) {
      playSwitch(movement, performance.now(), true);
      movement = null;
      $('stage').dataset.motion = 'false';
    }
    updateTvPreview();
    for (const [k, m] of models) m.root.visible = mode === 'layout' && k === key;
    for (const [, rGroup] of editorRoots) rGroup.visible = false;
    if (transformControls) {
      transformControls.detach();
      transformControls.enabled = false;
      transformControls.getHelper().visible = false;
    }
    if (shell) shell.visible = isBedroom && mode === 'layout';
    if (isBedroom) fitTreatments(shellWalls, treatment);
    if (livingRoom) {
      livingRoom.root.visible = room() === 'living' && mode === 'layout';
      livingRoom.entryGuide.visible = key.startsWith('living-entry-');
    }
    if (bathroom) bathroom.root.visible = room() === 'bath' && mode === 'layout';
    for (const [rKey, annex] of annexShells) annex.shell.visible = rKey === room() && mode === 'layout';
    updateLightingForRoom(room());
    if (closetModel) {
      closetModel.root.visible = isBedroom && mode === 'layout';
      closetModel.pad.visible = closetModel.perimeter.visible = state.closetOpen;
      swingCloset(closetModel, doorAngle);
    }
    scans = roomScans.get(scanKey);
    for (const [name, part] of roomScans) {
      part.mesh.visible = name === scanKey && useScan && mode !== 'points';
      part.points.visible = name === scanKey && mode === 'points';
      part.pointMaterial.size = pointRadius();
    }
    if (mode !== 'layout' && state.overlay) buildGhost(key, model);
    if (ghost) ghost.visible = mode !== 'layout' && state.overlay;
    updateBoundsOverlay();
    rebuildHuman();
    const previous = presented;
    presented = { key, mode, room: room() };
    if (state.animate && !reducedMotion.matches && previous?.room === room() && previous.key !== key && previous.mode === 'layout' && mode === 'layout') {
      const old = options.find((p) => p.key === previous.key);
      if (old) {
        movement = animateSwitch(models.get(old.key), model, old, state.selected, performance.now());
        scene.add(movement.outgoing);
        playSwitch(movement, movement.now);
        $('stage').dataset.motion = 'true';
      }
    }
    if (!movement) updateFurnitureAccess();
    showStatus();
    resize();
    invalidate(true);
    goToStep(firstView || previous?.room !== room());
    firstView = false;
    sourceLabel();
  } catch (error) {
    if (id === requested) showStatus('Could not load the 3D data. Open index.html from the complete viewer folder.');
    console.error(error);
  }
}

function resize() {
  if (renderer && state.tab === '3d') {
    const bounds = $('viewport').getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    renderer.setSize(bounds.width, bounds.height, false);
    camera.aspect = bounds.width / bounds.height;
    camera.updateProjectionMatrix();
    invalidate();
  }
  if (state.tab === 'plan') drawPlan();
}

function rounded(ctx, x, y, w, h, r = 4) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawPlan() {
  const canvas = $('plan-canvas');
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;
  const dpr = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const isDark = document.documentElement.dataset.polarity === 'dark';
  const pal = isDark ? {
    bg: '#151210',
    grid: 'rgba(246, 186, 145, 0.045)',
    room: '#1e1a18',
    wall: 'rgba(245, 240, 232, 0.52)',
    accent: '#7eb896',
    ink: '#f5f0e8',
    muted: '#a6a197',
    bronze: '#e9c697',
    frameFill: 'rgba(126, 184, 150, 0.24)',
    bedFill: 'rgba(126, 184, 150, 0.24)',
    deskFill: 'rgba(212, 169, 115, 0.24)',
    storageFill: 'rgba(245, 240, 232, 0.14)',
  } : {
    bg: '#f4efec',
    grid: 'rgba(131, 77, 38, 0.06)',
    room: '#faf6f3',
    wall: 'rgba(80, 69, 62, 0.62)',
    accent: '#2d6a4f',
    ink: '#1e1b18',
    muted: '#50453e',
    bronze: '#834d26',
    frameFill: 'rgba(45, 106, 79, 0.20)',
    bedFill: 'rgba(45, 106, 79, 0.20)',
    deskFill: 'rgba(131, 77, 38, 0.20)',
    storageFill: 'rgba(80, 69, 62, 0.12)',
  };

  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural drafting grid
  ctx.strokeStyle = pal.grid;
  ctx.lineWidth = 1;
  for (let gx = 24; gx < width; gx += 28) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, height); ctx.stroke(); }
  for (let gy = 24; gy < height; gy += 28) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(width, gy); ctx.stroke(); }

  const s = Math.min((width - 66) / 136.4, (height - 108) / 109.6);
  const left = (width - 136.4 * s) / 2;
  const top = (height - 109.6 * s) / 2 - 5;
  const x = (u) => left + s * u;
  const y = (v) => top + s * v;
  const line = (u1, v1, u2, v2) => { ctx.beginPath(); ctx.moveTo(x(u1), y(v1)); ctx.lineTo(x(u2), y(v2)); ctx.stroke(); };

  ctx.fillStyle = pal.room;
  ctx.strokeStyle = pal.wall;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  data.room.forEach(([u, v], i) => i ? ctx.lineTo(x(u), y(v)) : ctx.moveTo(x(u), y(v)));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 4;
  line(14.5, 0, 46, 0);
  line(79.5, 0, 110, 0);
  line(136.4, 64, 136.4, 96);
  ctx.strokeStyle = pal.bg;
  line(0, 42, 0, 75);
  line(16, 77, 16, 105);

  const l = state.selected;
  if (state.turn && l.turn) {
    const { path, length: frameLength, width: frameWidth, steps: descriptions } = l.turn;
    const offset = THREE.MathUtils.clamp(state.turn.progress, 0, 1) * (path.length - 1);
    const step = THREE.MathUtils.clamp(Math.floor(offset), 0, path.length - 2);
    const fraction = offset - step;
    const [u, v, angle] = path[step].map((start, i) => THREE.MathUtils.lerp(start, path[step + 1][i], fraction));
    const [endU, endV] = path.at(-1);
    ctx.strokeStyle = pal.bronze;
    ctx.lineWidth = 1.25;
    ctx.setLineDash([5, 4]);
    ctx.strokeRect(x(endU - frameWidth / 2), y(endV - frameLength / 2), frameWidth * s, frameLength * s);
    for (let i = 1; i < path.length; i++) line(...path[i - 1].slice(0, 2), ...path[i].slice(0, 2));
    ctx.setLineDash([]);
    ctx.save();
    ctx.translate(x(u), y(v));
    ctx.rotate(THREE.MathUtils.degToRad(angle));
    const dimensions = [-(frameLength * s) / 2, -(frameWidth * s) / 2, frameLength * s, frameWidth * s];
    rounded(ctx, ...dimensions, 4);
    ctx.fillStyle = pal.frameFill;
    ctx.fill();
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = pal.bronze;
    ctx.fillRect((frameLength / 2 - 1.75) * s, -frameWidth * s / 2, 1.75 * s, frameWidth * s);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 13px Manrope, system-ui, sans-serif';
    ctx.fillStyle = pal.ink;
    ctx.fillText('82.4 × 59 in frame', 0, 0);
    ctx.restore();
    ctx.font = '700 11px Manrope, system-ui, sans-serif';
    ctx.fillStyle = pal.muted;
    ctx.textAlign = 'center';
    ctx.fillText('Two windows', x(64), top - 13);
    ctx.textAlign = 'right';
    ctx.fillText('Dashed outline marks the finished position', width - 16, height - 14);
    $('turn-index').textContent = `Step ${step + 1} of ${descriptions.length}`;
    $('turn-step').textContent = descriptions[step];
    return;
  }

  planHit = { left, top, scale: s };
  canvas.dataset.clickable = String(l.parts.some((p) => p.product));
  function fillRect(bounds, color, border) {
    const [u, v, w, h] = bounds;
    rounded(ctx, x(u), y(v), w * s, h * s, Math.min(5, s * 2));
    ctx.fillStyle = color;
    ctx.fill();
    if (border) { ctx.strokeStyle = border; ctx.lineWidth = 1; ctx.stroke(); }
  }
  for (const b of l.sweeps) {
    const [u, v, w, h] = b;
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1;
    ctx.strokeRect(x(u), y(v), w * s, h * s);
    ctx.setLineDash([]);
  }
  if (state.closetOpen) fillRect(closet.reserve, 'rgba(224, 145, 83, 0.20)', '#d97b34');
  for (const p of l.parts) {
    const colors = {
      bed: pal.bedFill,
      desk: pal.deskFill,
      chair: pal.storageFill,
      storage: pal.storageFill,
      'dark-storage': 'rgba(140, 156, 166, 0.24)',
      bin: pal.bedFill,
      hamper: pal.deskFill,
      stand: pal.bedFill,
    };
    const borders = {
      bed: pal.accent,
      desk: pal.bronze,
      stand: pal.accent,
    };
    fillRect(p.bounds, colors[p.type] || pal.storageFill, borders[p.type] || pal.wall);
    const [u, v, w, h] = p.bounds;
    if (l.key === 'bedroom-right-wall' && p.type === 'bed') {
      ctx.fillStyle = pal.bronze;
      ctx.fillRect(x(u + 1), y(v + h - 2.5), (w - 2) * s, 1.5 * s);
    }
    ctx.font = `600 ${Math.max(9, Math.min(12.5, s * 3.2))}px Manrope, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = pal.ink;
    if (ctx.measureText(p.name).width < w * s + 5) ctx.fillText(p.name, x(u + w / 2), y(v + h / 2));
  }
  const leaf = closet.width / 2;
  const hingeV = closet.v + closet.width;
  ctx.strokeStyle = '#d97b34';
  ctx.lineWidth = 3;
  if (state.closetOpen) {
    const dx = leaf * Math.sin(Math.PI * .46);
    const dy = leaf * Math.cos(Math.PI * .46);
    line(closet.u, hingeV, closet.u + dx, hingeV - dy);
    line(closet.u + dx, hingeV - dy, closet.u, hingeV - 2 * dy);
  } else {
    line(closet.u, closet.v, closet.u, hingeV);
  }
  fillRect([data.ac[0], 0, data.ac[2], 5], pal.bedFill, pal.accent);
  ctx.font = '700 10px Manrope, system-ui, sans-serif';
  ctx.fillStyle = pal.bronze;
  ctx.textAlign = 'center';
  ctx.fillText('AC', x(97), y(2.7));
  if (l.tv && (!l.tvPreview || $('tv-preview').checked)) {
    const [u, v, , angle] = l.tv;
    const a = angle * Math.PI / 180;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2.8;
    line(u - 17.25 * Math.cos(a), v + 17.25 * Math.sin(a), u + 17.25 * Math.cos(a), v - 17.25 * Math.sin(a));
    ctx.fillText('TV', x(u), y(v) - 7);
  }
  ctx.fillStyle = pal.muted;
  ctx.save();
  ctx.translate(left - 11, y(58));
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('Entry', 0, 0);
  ctx.restore();
  ctx.fillText('Window wall', x(67), top - 13);
  if (l.turn) {
    ctx.strokeStyle = pal.bronze;
    ctx.fillStyle = pal.bronze;
    ctx.lineWidth = 1.25;
    line(92.25, 61, 111.6, 61);
    line(92.25, 59.8, 92.25, 62.2);
    line(111.6, 59.8, 111.6, 62.2);
    ctx.fillText('19.4 in', x(101.925), y(58.5));
    line(61.75, 86.4, 61.75, 109.6);
    line(60.55, 86.4, 62.95, 86.4);
    line(60.55, 109.6, 62.95, 109.6);
    ctx.fillText('23.2 in', x(71), y(98));
  }
  ctx.strokeStyle = pal.bronze;
  ctx.fillStyle = pal.bronze;
  ctx.lineWidth = 1.3;
  line(0, 115, 24, 115);
  line(0, 113.5, 0, 116.5);
  line(24, 113.5, 24, 116.5);
  ctx.fillText('24 in', x(12), y(119));
  ctx.textAlign = 'right';
  ctx.font = '600 10.5px Manrope, system-ui, sans-serif';
  ctx.fillStyle = pal.muted;
  ctx.fillText('Dashed: drawer pull  ·  Amber: estimated closet reserve', width - 16, height - 13);
}

function press(group, property, value) {
  for (const button of all(group)) button.setAttribute('aria-pressed', String(button.dataset[property] === value));
}

function roomGlyph(item) {
  const wrap = document.createElement('span');
  wrap.className = 'layout-glyph';
  wrap.setAttribute('aria-hidden', 'true');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '20');
  svg.setAttribute('height', '20');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.6');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  const paths = {
    'underbed': 'M3 11v7m18-7v7M3 15h18M5 11V8h5l2 3h9v4M8 19h8v3H8z',
    'window-bed': 'M4 5h16M7 9v11m10-11v11M7 11h10m-10 7h10M9 13h6',
    'bedroom-cube-media': 'M5 4h14v10H5zM12 14v6m-5 0h10',
    'bedroom-cube-trial': 'M3 8h18v10H3zM3 13h18M7.5 8v10M12 8v10M16.5 8v10',
    'bedroom-wardrobe': 'M4 3h7v18H4zM7.5 3v18M13 8h7v13h-7zM13 12h7M13 16h7',
    'dresser-storklinta': 'M6 3h12v18H6zM6 7h12M6 10h12M6 13h12M6 17h12',
    'dresser-fluted': 'M6 4h12v16H6zM9 6v12M12 6v12M15 6v12',
    'living-warm-reset': 'M3 13h18v5H3zM5 13V9h14v4M5 18v2m14-2v2M8 13v5',
    'living-evening-glow': 'M12 3a6 6 0 0 0-3 11v2h6v-2a6 6 0 0 0-3-11zM9 20h6',
    'living-open-center': 'M3 8a9 3 0 1 0 18 0 9 3 0 0 0-18 0zM6 11v8m12-8v8M9 16h6',
    'living-entry-rack': 'M4 20h16M6 20v-5h12v5M7 4v4a2 2 0 0 0 4 0M15 4v4a2 2 0 0 0 4 0',
    'living-seating': 'M12 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM6 19h12M8 15l-2 4M16 15l2 4',
    'living-current': 'M4 11h16v6H4zM4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3',
    'bath-bamboo': 'M6 4h12v11H6zM12 4v11M6 12h12M8 15v5M16 15v5',
    'bath-shelves': 'M6 4v16M18 4v16M6 5h12M6 9h12M6 13h12',
    'bath-slatted': 'M7 3h10v12H7zM10 5v8M14 5v8M8 15v5M16 15v5',
    'bath-current': 'M5 12h14v5H5zM7 7a2 2 0 1 1 4 0v5',
  };
  const d = paths[item.key] || 'M4 6h16v12H4z';
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  svg.append(p);
  wrap.append(svg);
  return wrap;
}

function replayAnim(el) {
  if (!el || reducedMotion.matches) return;
  el.classList.remove('is-updating');
  void el.offsetWidth;
  el.classList.add('is-updating');
}

function visibleLayouts() {
  return options.filter((p) => p.room === room() && (state.filter === 'All' || p.group === state.filter));
}

function cycleLayout(delta) {
  const list = visibleLayouts();
  if (list.length < 2) return;
  const idx = Math.max(0, list.findIndex((p) => p.key === state.selected.key));
  select(list[(idx + delta + list.length) % list.length]);
}

function layoutList() {
  const list = $('layout-list');
  list.replaceChildren();
  const visible = visibleLayouts();
  if ($('options-count')) $('options-count').textContent = `${visible.length}`;
  if ($('prev-layout')) $('prev-layout').disabled = visible.length < 2;
  if ($('next-layout')) $('next-layout').disabled = visible.length < 2;
  for (const item of visible) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'layout-button';
    button.dataset.layout = item.key;
    button.dataset.warning = String(Boolean(item.closetConflicts?.length));
    button.setAttribute('aria-current', String(state.selected.key === item.key));
    let thumb;
    if (item.previewImage) {
      thumb = new Image();
      thumb.loading = 'lazy';
      thumb.alt = '';
      thumb.src = asset(item.previewImage);
    } else if (!item.customGlyph && (!published || item.room === 'bedroom')) {
      thumb = new Image();
      thumb.alt = '';
      thumb.src = asset(`${item.room === 'bedroom' ? item.key : item.room}-thumb.webp`);
    } else {
      thumb = roomGlyph(item);
    }
    const words = document.createElement('span');
    const title = document.createElement('strong');
    title.textContent = item.name;
    const family = document.createElement('small');
    family.textContent = item.badge || item.group;
    const estimate = document.createElement('small');
    estimate.className = 'layout-cost-line';
    const time = assemblyRange(item.estimate);
    const assembly = time === 'None' ? 'No assembly' : time === 'Not estimated' ? 'Assembly TBD' : `${time} assembly`;
    estimate.append(purchaseTotal(item.estimate), item.estimate.includesUnverified ? '*' : '', ' · ', assembly);
    words.append(title, family, estimate);
    button.append(thumb, words);
    button.addEventListener('click', () => select(item));
    list.append(button);
  }
}

const remembered = new Map();

function closeProduct(restoreFocus = false) {
  if (!activeProduct) return;
  activeProduct = null;
  const popup = $('product-popover');
  popup.hidden = true;
  popup.style.transform = '';
  if ($('product-scrim')) $('product-scrim').hidden = true;
  for (const button of all('[data-product][aria-expanded]')) button.setAttribute('aria-expanded', 'false');
  if (restoreFocus) (productTrigger?.isConnected ? productTrigger : $('viewport')).focus({ preventScroll: true });
  productTrigger = null;
}

let popoverPos = null;

function clampPopoverPos(popup, x, y) {
  const margin = 10;
  const w = popup.offsetWidth || 320;
  const h = popup.offsetHeight || 280;
  return {
    x: Math.max(margin, Math.min(Math.max(margin, innerWidth - w - margin), x)),
    y: Math.max(margin, Math.min(Math.max(margin, innerHeight - h - margin), y)),
  };
}

function showProduct(id, event) {
  const p = products[id];
  if (!p) return;
  const wasOpen = activeProduct === id;
  closeProduct(wasOpen);
  if (wasOpen) return;
  activeProduct = id;
  productTrigger = event?.currentTarget?.closest('button');
  $('product-store').textContent = p.store;
  $('product-title').textContent = p.name;
  const unit = unitPrice(id);
  $('product-price').textContent = p.price.replace(/^\$[\d.]+/, usd(unit.cents)) + (unit.budget ? ' budget' : '');
  $('product-size').textContent = p.size;
  $('product-note').textContent = p.detail;
  const history = getPriceHistory(id, products[id].url);
  const historyEl = $('product-history');
  if (historyEl) {
    if (history) {
      historyEl.hidden = false;
      renderPriceHistoryChart(historyEl, history);
    } else {
      historyEl.hidden = true;
      historyEl.replaceChildren();
    }
  }
  $('product-date').textContent = unit.budget ? 'Budget estimate only. Current listing unavailable.' : 'US price before tax and delivery. Confirm stock at checkout.';
  $('product-graph').href = 'prices.html?item=' + id;
  $('product-sku').textContent = p.sku ? `Item ${p.sku}` : '';
  $('product-sku').hidden = !p.sku;
  $('product-buy').href = p.url;
  const popup = $('product-popover');
  popup.hidden = false;
  popup.setAttribute('aria-modal', String(mobileMedia.matches));
  if (mobileMedia.matches) {
    popup.style.left = '';
    popup.style.top = '';
    if ($('product-scrim')) $('product-scrim').hidden = false;
  } else {
    if ($('product-scrim')) $('product-scrim').hidden = true;
    const rect = $('stage').getBoundingClientRect();
    const margin = 14;
    let targetX;
    let targetY;
    if (popoverPos) {
      targetX = popoverPos.x;
      targetY = popoverPos.y;
    } else {
      const clickOnRight = event && event.detail !== 0 && event.clientX > (rect.left + rect.right) / 2;
      targetX = clickOnRight ? rect.left + margin : rect.right - (popup.offsetWidth || 320) - margin;
      targetY = Math.max(margin, rect.top + 56);
    }
    const clamped = clampPopoverPos(popup, targetX, targetY);
    popup.style.left = `${clamped.x}px`;
    popup.style.top = `${clamped.y}px`;
  }
  for (const button of all('[data-product][aria-expanded]')) button.setAttribute('aria-expanded', String(button.dataset.product === id));
  $('close-product').focus({ preventScroll: true });
}

function showShopping() {
  const list = $('shop-list');
  const pins = $('shop-markers');
  pins.replaceChildren();
  list.replaceChildren();
  const offers = state.selected.shopping;
  $('shop-graph').href = 'prices.html?layout=' + state.selected.key;
  $('shopping').hidden = !offers.length;
  if ($('spec-nav-shop')) $('spec-nav-shop').hidden = !offers.length;
  const estimate = state.selected.estimate;
  $('shop-total').hidden = !offers.length;
  const priceNote = estimate.includesUnverified ? ' · Includes a saved price*' : '';
  const time = assemblyRange(estimate);
  const assembly = time === 'None' ? 'No assembly' : `Est. assembly ${time.toLowerCase()}`;
  $('shop-total').textContent = `${purchaseTotal(estimate)} total before tax and delivery · ${assembly}${priceNote}`;
  for (const { id, label, mesh, quantity } of offers) {
    const button = document.createElement('button');
    button.className = 'shop-button';
    button.type = 'button';
    button.dataset.product = id;
    button.setAttribute('aria-expanded', 'false');
    const title = document.createElement('span');
    title.className = 'shop-button-title';
    title.textContent = quantity ? `${quantity} × ${label}` : label;
    const meta = document.createElement('span');
    meta.className = 'shop-button-meta';
    const history = getPriceHistory(id, products[id].url);
    if (history) {
      meta.title = 'Unit price history · ' + history.signal;
      meta.insertAdjacentHTML('beforeend', sparklineSvg(history, { width: 48, height: 16 }));
    }
    const price = document.createElement('span');
    price.className = 'shop-button-price';
    const unit = unitPrice(id);
    price.textContent = usd(unit.cents * (quantity || 1)) + (unit.unverified ? '*' : '');
    meta.append(price);
    button.append(title, meta);
    button.addEventListener('click', (e) => showProduct(id, e));
    list.append(button);
    if (!mesh || room() === 'bedroom') continue;
    const pin = button.cloneNode(false);
    pin.className = 'shop-pin';
    pin.dataset.mesh = mesh;
    pin.setAttribute('aria-label', label);
    const tooltip = document.createElement('span');
    tooltip.className = 'shop-pin-label';
    tooltip.setAttribute('aria-hidden', 'true');
    tooltip.textContent = label;
    pin.append(tooltip);
    pin.hidden = true;
    pin.addEventListener('click', (e) => showProduct(id, e));
    pins.append(pin);
  }
}

function projectMarkers() {
  const pins = $('shop-markers').children;
  if (!pins.length) return;
  const model = presented?.key === state.selected.key ? models.get(presented.key) : null;
  const { clientWidth: width, clientHeight: height } = $('stage');
  const placed = [];
  const offsets = [[0, 0], [0, -38], [38, 0], [-38, 0], [0, 38]];
  for (const pin of pins) {
    const item = model?.root.children.find(({ name }) => name === pin.dataset.mesh);
    pin.hidden = !item?.visible || (state.mode !== 'layout' && !state.overlay);
    if (pin.hidden) continue;
    const spot = item.position.clone();
    spot.y += .10;
    spot.project(camera);
    const x = (spot.x + 1) * width / 2;
    const y = (1 - spot.y) * height / 2;
    if (Math.abs(spot.z) > 1 || x < 18 || x > width - 18 || y < 66 || y > height - 48) {
      pin.hidden = true;
      continue;
    }
    const position = offsets.map(([dx, dy]) => [x + dx, y + dy]).find(([px, py]) =>
      px >= 18 && px <= width - 18 && py >= 66 && py <= height - 48 &&
      placed.every(([qx, qy]) => Math.hypot(px - qx, py - qy) >= 37)
    );
    pin.hidden = !position;
    if (!position) continue;
    placed.push(position);
    pin.dataset.labelSide = position[0] < width / 2 ? 'right' : 'left';
    pin.style.left = `${position[0]}px`;
    pin.style.top = `${position[1]}px`;
  }
}

function readStoredEditorState() {
  try {
    const raw = localStorage.getItem(EDITOR_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveEditorState() {
  try {
    const edRoot = editorRoots.get(state.editorRoom);
    if (!edRoot) return;
    const allSaved = readStoredEditorState();
    allSaved[state.editorRoom] = serializeFreeformItems(edRoot, state.editorRoom);
    localStorage.setItem(EDITOR_STORAGE_KEY, JSON.stringify(allSaved));
  } catch {}
}

function updateHistoryButtons() {
  const hist = editorHistory[state.editorRoom];
  if ($('ed-undo')) $('ed-undo').disabled = !hist.undo.length;
  if ($('ed-redo')) $('ed-redo').disabled = !hist.redo.length;
}

function pushEditorUndo(snapshotJson) {
  editorMutationRev++;
  const hist = editorHistory[state.editorRoom];
  hist.undo.push(snapshotJson);
  if (hist.undo.length > 40) hist.undo.shift();
  hist.redo.length = 0;
  updateHistoryButtons();
}

function findEditorItem(id) {
  if (!id) return null;
  const edRoot = editorRoots.get(state.editorRoom);
  return edRoot?.children.find((c) => c.userData?.spec?.id === id) || null;
}

function applyGizmoMode() {
  if (!transformControls) return;
  if (!state.editorActive || state.tab !== '3d') {
    transformControls.detach();
    transformControls.enabled = false;
    transformControls.getHelper().visible = false;
    return;
  }
  transformControls.setMode(state.editorMode);
  if (state.editorMode === 'rotate') {
    transformControls.showX = false;
    transformControls.showY = true;
    transformControls.showZ = false;
    transformControls.rotationSnap = state.editorSnap ? Math.PI / 12 : null;
  } else {
    transformControls.showX = true;
    transformControls.showY = false;
    transformControls.showZ = true;
    transformControls.translationSnap = state.editorSnap ? INCH : null;
  }
  const obj = findEditorItem(state.editorSelectedId);
  if (obj) {
    transformControls.attach(obj);
    transformControls.enabled = true;
    transformControls.getHelper().visible = true;
  } else {
    transformControls.detach();
    transformControls.enabled = false;
    transformControls.getHelper().visible = false;
  }
  press('[data-gizmo-mode]', 'gizmoMode', state.editorMode);
  if ($('ed-snap')) $('ed-snap').setAttribute('aria-pressed', String(state.editorSnap));
  for (const actId of ['ed-rot90', 'ed-dup', 'ed-del']) {
    if ($(actId)) $(actId).disabled = !obj;
  }
}

function selectEditorItem(id) {
  state.editorSelectedId = id;
  clearHighlight();
  const obj = findEditorItem(id);
  if (obj && scene) {
    highlight = new THREE.BoxHelper(obj, '#88d5aa');
    highlight.material.depthTest = false;
    highlight.material.transparent = true;
    highlight.material.opacity = 0.72;
    highlight.renderOrder = 10;
    scene.add(highlight);
  }
  applyGizmoMode();
  syncEditorInspectorValues();
  renderEditorInventory();
  sourceLabel();
  if (state.editorActive) updateBoundsOverlay();
}

function syncEditorInspectorValues() {
  const obj = findEditorItem(state.editorSelectedId);
  const form = $('ed-selected-form');
  const hint = $('ed-empty-hint');
  if (!form || !hint) return;
  if (!obj) {
    form.hidden = true;
    hint.hidden = false;
    return;
  }
  form.hidden = false;
  hint.hidden = true;
  const spec = obj.userData.spec;
  if ($('ed-sel-name') && document.activeElement !== $('ed-sel-name')) $('ed-sel-name').value = spec.name;
  if ($('ed-sel-style')) $('ed-sel-style').value = spec.style;
  if ($('ed-sel-w') && document.activeElement !== $('ed-sel-w')) $('ed-sel-w').value = String(spec.widthIn);
  if ($('ed-sel-d') && document.activeElement !== $('ed-sel-d')) $('ed-sel-d').value = String(spec.depthIn);
  if ($('ed-sel-h') && document.activeElement !== $('ed-sel-h')) $('ed-sel-h').value = String(spec.heightIn);
  if ($('ed-sel-elev') && document.activeElement !== $('ed-sel-elev')) $('ed-sel-elev').value = String(spec.elevationIn || 0);
  if ($('ed-sel-yaw') && document.activeElement !== $('ed-sel-yaw')) $('ed-sel-yaw').value = String(Math.round(spec.yawDeg || 0));
  if ($('ed-sel-color')) $('ed-sel-color').value = spec.color || '#6a4932';
}

function renderEditorInventory() {
  const list = $('ed-items-list');
  const edRoot = editorRoots.get(state.editorRoom);
  if (!list) return;
  const children = edRoot?.children || [];
  if ($('ed-item-count')) $('ed-item-count').textContent = `${children.length} item${children.length === 1 ? '' : 's'}`;
  list.replaceChildren();
  for (const child of children) {
    const spec = child.userData?.spec;
    if (!spec) continue;
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'ed-item-pill';
    pill.dataset.itemId = spec.id;
    pill.setAttribute('aria-current', String(spec.id === state.editorSelectedId));
    pill.textContent = `${child.name} · ${spec.widthIn}×${spec.depthIn}"`;
    pill.addEventListener('click', () => selectEditorItem(spec.id));
    list.append(pill);
  }
}

function updateEditorStats(hits = []) {
  const edRoot = editorRoots.get(state.editorRoom);
  const sel = findEditorItem(state.editorSelectedId);
  const spec = sel?.userData?.spec;
  const stats = [
    [String(edRoot?.children.length || 0), 'Items placed'],
    [hits.length ? `${hits.length} hit${hits.length > 1 ? 's' : ''}` : 'Clear', 'Box3 status'],
    [spec ? `${spec.widthIn}×${spec.depthIn}"` : 'None', spec ? 'Selected footprint' : 'Selected item'],
    [getRoomSpace(state.editorRoom).label, 'Room shell'],
  ];
  $('stats').hidden = false;
  $('stats').replaceChildren(...stats.map(([value, name]) => {
    const row = document.createElement('div');
    row.className = 'stat';
    const term = document.createElement('dt');
    term.textContent = value;
    const details = document.createElement('dd');
    details.textContent = name;
    row.append(term, details);
    return row;
  }));
  $('fit-note').textContent = hits.length
    ? `Overlapping: ${hits.slice(0, 3).map((h) => `${h.a} × ${h.b}`).join('; ')}`
    : 'Zero bounding-box collisions across current Freeform items and room fixtures.';
}

function editorTemplateKey(snapshot, edRoom) {
  const source = snapshot?.items?.find((item) => item.style === 'imported' && item.sourceKey)?.sourceKey;
  return options.some((option) => option.room === edRoom && option.key === source)
    ? source : getRoomSpace(edRoom).baselineKey;
}

async function applyEditorSnapshot(snapshot, recordUndo = false) {
  const edRoom = state.editorRoom;
  const edRoot = editorRoots.get(edRoom);
  if (!edRoot) return;
  editorMutationRev++;
  if (recordUndo) {
    pushEditorUndo(JSON.stringify(serializeFreeformItems(edRoot, edRoom)));
  }
  const templateModel = await layoutModel(editorTemplateKey(snapshot, edRoom));
  clearEditorRoot(edRoot);
  const rebuilt = deserializeFreeformItems(snapshot, edRoom, templateModel.root);
  if (rebuilt.length) edRoot.add(...rebuilt);
  saveEditorState();
  selectEditorItem(rebuilt[0]?.userData?.spec?.id || null);
  updateBoundsOverlay();
  if (state.humanOn) rebuildHuman();
}

async function ensureEditorRoomLoaded(edRoom, baseKey) {
  if (editorRoots.has(edRoom)) return editorRoots.get(edRoom);
  const edRoot = new THREE.Group();
  edRoot.name = `freeform-${edRoom}`;
  edRoot.visible = false;
  scene.add(edRoot);
  editorRoots.set(edRoom, edRoot);

  const saved = readStoredEditorState()[edRoom];
  if (saved && Array.isArray(saved.items)) {
    const template = await layoutModel(editorTemplateKey(saved, edRoom));
    const restored = deserializeFreeformItems(saved, edRoom, template.root);
    if (restored.length) edRoot.add(...restored);
  } else {
    const baseline = await layoutModel(baseKey);
    const cloned = cloneRoomToFreeform(baseline.root, edRoom, baseKey);
    if (cloned.length) edRoot.add(...cloned);
    saveEditorState();
  }
  return edRoot;
}

async function editorUndo() {
  const hist = editorHistory[state.editorRoom];
  if (!hist.undo.length) return;
  const edRoot = editorRoots.get(state.editorRoom);
  hist.redo.push(JSON.stringify(serializeFreeformItems(edRoot, state.editorRoom)));
  const prev = JSON.parse(hist.undo.pop());
  await applyEditorSnapshot(prev, false);
  updateHistoryButtons();
}

async function editorRedo() {
  const hist = editorHistory[state.editorRoom];
  if (!hist.redo.length) return;
  const edRoot = editorRoots.get(state.editorRoom);
  hist.undo.push(JSON.stringify(serializeFreeformItems(edRoot, state.editorRoom)));
  const next = JSON.parse(hist.redo.pop());
  await applyEditorSnapshot(next, false);
  updateHistoryButtons();
}

function addFreeformItem(specInput) {
  const edRoot = editorRoots.get(state.editorRoom);
  if (!edRoot) return;
  pushEditorUndo(JSON.stringify(serializeFreeformItems(edRoot, state.editorRoom)));
  const space = getRoomSpace(state.editorRoom);
  const offset = ((edRoot.children.length % 5) - 2) * 3 * INCH;
  const name = uniqueItemName(edRoot, specInput.name || 'Custom piece');
  const item = createFreeformFurniture({
    id: makeFreeformId(),
    ...specInput,
    name,
    x: specInput.x ?? space.spawn[0] + offset,
    z: specInput.z ?? space.spawn[2] + offset,
    yawDeg: specInput.yawDeg ?? 0,
  }, state.editorRoom);
  edRoot.add(item);
  saveEditorState();
  selectEditorItem(item.userData.spec.id);
  updateBoundsOverlay();
  if (state.humanOn) rebuildHuman();
}

function duplicateSelectedEditorItem() {
  const obj = findEditorItem(state.editorSelectedId);
  if (!obj) return;
  const spec = obj.userData.spec;
  const edRoot = editorRoots.get(state.editorRoom);
  pushEditorUndo(JSON.stringify(serializeFreeformItems(edRoot, state.editorRoom)));
  const name = uniqueItemName(edRoot, spec.name);
  let copy;
  if (spec.style === 'imported') {
    const rawItems = deserializeFreeformItems({
      items: [{
        ...spec,
        id: makeFreeformId(),
        name,
        x: obj.position.x + 8 * INCH,
        z: obj.position.z + 8 * INCH,
      }],
    }, state.editorRoom, models.get(spec.sourceKey || getRoomSpace(state.editorRoom).baselineKey)?.root);
    copy = rawItems[0];
  } else {
    copy = createFreeformFurniture({
      ...spec,
      id: makeFreeformId(),
      name,
      x: obj.position.x + 8 * INCH,
      z: obj.position.z + 8 * INCH,
    }, state.editorRoom);
  }
  if (!copy) return;
  clampToRoom(state.editorRoom, copy);
  edRoot.add(copy);
  saveEditorState();
  selectEditorItem(copy.userData.spec.id);
  updateBoundsOverlay();
  if (state.humanOn) rebuildHuman();
}

function deleteSelectedEditorItem() {
  const obj = findEditorItem(state.editorSelectedId);
  const edRoot = editorRoots.get(state.editorRoom);
  if (!obj || !edRoot) return;
  pushEditorUndo(JSON.stringify(serializeFreeformItems(edRoot, state.editorRoom)));
  transformControls?.detach();
  clearHighlight();
  edRoot.remove(obj);
  obj.traverse((o) => {
    if (o.isMesh) {
      o.geometry?.dispose?.();
      if (Array.isArray(o.material)) o.material.forEach((m) => m?.dispose?.());
      else o.material?.dispose?.();
    }
  });
  state.editorSelectedId = null;
  saveEditorState();
  selectEditorItem(edRoot.children.at(-1)?.userData?.spec?.id || null);
  updateBoundsOverlay();
  if (state.humanOn) rebuildHuman();
}

function rotateSelected90() {
  const obj = findEditorItem(state.editorSelectedId);
  const edRoot = editorRoots.get(state.editorRoom);
  if (!obj || !edRoot) return;
  pushEditorUndo(JSON.stringify(serializeFreeformItems(edRoot, state.editorRoom)));
  obj.rotation.y += Math.PI / 2;
  clampToRoom(state.editorRoom, obj);
  if (highlight) highlight.update();
  syncEditorInspectorValues();
  saveEditorState();
  updateBoundsOverlay();
  if (state.humanOn) rebuildHuman();
}

function initEditorUI() {
  const swatches = $('ed-swatches');
  const colorInput = $('ed-color');
  if (swatches && colorInput) {
    swatches.replaceChildren();
    for (const f of EDITOR_FINISHES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ed-swatch';
      btn.style.background = f.hex;
      btn.title = f.label;
      btn.setAttribute('aria-label', f.label);
      btn.setAttribute('aria-pressed', String(f.hex.toLowerCase() === colorInput.value.toLowerCase()));
      btn.addEventListener('click', () => {
        colorInput.value = f.hex;
        for (const s of swatches.children) s.setAttribute('aria-pressed', String(s === btn));
      });
      swatches.append(btn);
    }
    colorInput.addEventListener('input', () => {
      for (const s of swatches.children) s.setAttribute('aria-pressed', 'false');
    });
  }
  const grid = $('ed-catalog-grid');
  if (grid) {
    grid.replaceChildren();
    for (const item of CATALOG_PRESETS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ed-preset-btn';
      const strong = document.createElement('strong');
      strong.textContent = item.name;
      const small = document.createElement('small');
      small.textContent = `${item.widthIn} × ${item.depthIn} × ${item.heightIn} in`;
      btn.append(strong, small);
      btn.addEventListener('click', () => addFreeformItem(item));
      grid.append(btn);
    }
  }
}

function enterFreeform(initialRoom = null) {
  state.editorActive = true;
  state.editorRoom = initialRoom || state.selected?.room || state.editorRoom;
  state.mode = 'layout';
  state.step = 0;
  stopTurn();
  closeProduct();
  clearHighlight();
  const params = new URLSearchParams(location.hash.slice(1));
  params.set('layout', 'freeform');
  params.set('room', state.editorRoom);
  history.replaceState(null, '', `#${params}`);
  showRoomNav();
  press('[data-ed-room]', 'edRoom', state.editorRoom);
  showDetails();
  showStep();
  updateHistoryButtons();
  return setTab('3d');
}

function exitFreeform() {
  if (!state.editorActive) return;
  state.editorActive = false;
  clearHighlight();
  if (transformControls) {
    transformControls.detach();
    transformControls.enabled = false;
    transformControls.getHelper().visible = false;
  }
}

function select(item, force = false, requestedTab) {
  const wasEditor = state.editorActive;
  exitFreeform();
  if (item.key === state.selected.key && !wasEditor && !force) return;
  const changingRooms = wasEditor || item.room !== state.selected.room;
  if (!wasEditor) remembered.set(state.selected.room, state.selected.key);
  const switchingRail = [state.selected.key,item.key].some(k => k.endsWith('-rail'));
  state.selected = item;
  stopTurn();
  closeProduct();
  clearHighlight();
  if (changingRooms) {
    state.filter = 'All';
    state.mode = 'layout';
    state.step = item.room === 'bedroom' && treatment !== 'blinds' ? curtainStep : 0;
    state.overlay = $('overlay').checked = false;
    showRoomNav();
    layoutList();
  } else {
    if (switchingRail) showRoomNav();
    for (const button of all('[data-layout]')) button.setAttribute('aria-current', String(button.dataset.layout === item.key));
    if (mobileMedia.matches) {
      const list = $('layout-list');
      const activeBtn = list?.querySelector('[aria-current="true"]');
      if (list && activeBtn) {
        const targetLeft = activeBtn.offsetLeft - (list.clientWidth - activeBtn.offsetWidth) / 2;
        list.scrollTo({ left: Math.max(0, targetLeft), behavior: reducedMotion.matches ? 'auto' : 'smooth' });
      }
    }
  }
  if (item.key === 'living-suit-rail') state.step = 1;
  if (item.key.startsWith('living-entry-')) state.step = 7;
  $('spec-side').scrollTop = 0;
  document.querySelector('.viewer-inner').scrollTop = 0;
  const params = new URLSearchParams(location.hash.slice(1));
  if (!requestedTab || params.get('layout') !== item.key || !location.hash.includes('tab=renders')) {
    for (const k of ['night', 'compare', 'grid', 'model']) params.delete(k);
  }
  params.set('layout', item.key);
  params.delete('room');
  history.replaceState(null, '', `#${params}`);
  showDetails();
  showStep();
  setTab(requestedTab ?? (changingRooms && state.tab !== 'renders' ? '3d' : state.tab));
}

// A visual comparison only. Keep the modeled TV in collision and access tests.
function updateTvPreview() {
  const option = state.selected;
  const screen = models.get(option.key)?.root.getObjectByName('TV & support');
  if (option.tvPreview && screen) screen.visible = $('tv-preview').checked;
}

$('tv-preview').addEventListener('change', () => {
  updateTvPreview();
  if (state.tab === 'plan') drawPlan();
  else draw(true);
});

function showDetails() {
  if (!state.editorActive && !mobileMedia.matches) requestAnimationFrame(() => {
    const entry = $('layout-list').querySelector('[aria-current=true]');
    const list = $('layout-list');
    if (entry && list.scrollHeight > list.clientHeight) {
      const top = entry.getBoundingClientRect().top - list.getBoundingClientRect().top;
      if (top < 0 || top + entry.offsetHeight > list.clientHeight) list.scrollTop += top - (list.clientHeight-entry.offsetHeight)/2;
    }
  });
  showStorage(state.editorActive ? null : state.selected);
  $('shower-test').hidden = location.protocol === 'file:' || room() !== 'bath' || state.editorActive;
  $('tv-preview-control').hidden = state.editorActive || !state.selected.tvPreview;
  $('edit-layout').hidden = state.editorActive;
  $('walk-here').hidden = state.editorActive;
  const walkHref = state.editorActive
    ? `walkthrough.html#room=${room()}`
    : `walkthrough.html#room=${room()}&layout=${encodeURIComponent(state.selected.key)}`;
  $('walk-here').href = walkHref;
  if ($('nav-walk')) $('nav-walk').href = walkHref;
  const stackParams = new URLSearchParams({ room: room() });
  if (!state.editorActive) stackParams.set('layout', state.selected.key);
  $('nav-roomstack').href = `roomstack.html?${stackParams}`;
  if (state.editorActive) {
    $('layout-title').textContent = 'Design your own layout';
    $('layout-title').title = 'Design your own layout';
    $('layout-group').textContent = 'Freeform Room Editor · 3D Studio';
    $('layout-group').classList.remove('caption-strong');
    $('description').textContent = 'Click any item in 3D to drag or rotate it, add custom-dimension furniture below, and test your arrangement with live Box3 collisions and the 6\'0" BVH human simulator.';
    $('details-title').textContent = 'Studio clearances';
    $('move-guide').hidden = true;
    $('turn-shortcut').hidden = true;
    all('[data-tab="renders"]')[0].hidden = true;
    $('shopping').hidden = true;
    if ($('preview-card')) $('preview-card').hidden = true;
    if ($('fs-badge')) $('fs-badge').hidden = true;
    if ($('fengshui-card')) $('fengshui-card').hidden = true;
    if ($('spec-nav-fs')) $('spec-nav-fs').hidden = true;
    if ($('spec-nav-shop')) $('spec-nav-shop').hidden = true;
    replayAnim($('layout-title'));
    updateEditorStats([]);
    return;
  }
  const p = state.selected;
  $('layout-title').textContent = p.name;
  $('layout-title').title = p.name;
  $('layout-group').textContent = p.badge || p.group;
  $('layout-group').classList.toggle('caption-strong', Boolean(p.closetConflicts?.length));
  $('description').textContent = p.description;
  const previewCard = $('preview-card');
  if (previewCard) {
    previewCard.hidden = !p.previewImage;
    if (p.previewImage) {
      $('preview-card-img').src = asset(p.previewImage);
      $('preview-card-img').alt = `${p.name} concept look`;
    }
  }
  $('details-title').textContent = room() === 'bedroom' ? 'Layout measurements' : 'At a glance';
  $('fit-note').textContent = layoutFitNote(p);
  const fs = p.fengShui;
  if ($('fs-badge')) $('fs-badge').hidden = !fs;
  if ($('fengshui-card')) $('fengshui-card').hidden = !fs;
  if ($('spec-nav-fs')) $('spec-nav-fs').hidden = !fs;
  if (fs) {
    if ($('fs-verdict')) $('fs-verdict').textContent = fs.verdict;
    if ($('fs-command')) $('fs-command').textContent = fs.command;
    if ($('fs-elements')) {
      $('fs-elements').replaceChildren(...fs.elements.map(({ name, state: st }) => {
        const chip = document.createElement('span');
        chip.className = 'fs-el-chip';
        chip.dataset.tone = /excess|extreme|absent|starved|low/i.test(st) ? 'warn' : /moderate|calmed|tamed|controlled/i.test(st) ? 'ok' : 'good';
        const strong = document.createElement('strong');
        strong.textContent = name;
        const val = document.createElement('span');
        val.textContent = st;
        chip.append(strong, val);
        return chip;
      }));
    }
    for (const [id, items] of [['fs-wins', fs.wins], ['fs-cures', fs.cures]]) {
      const ul = $(id);
      if (ul) ul.replaceChildren(...items.map((txt) => {
        const li = document.createElement('li');
        li.textContent = txt;
        return li;
      }));
    }
  }
  const stats = p.stats.filter(([value]) => !value.startsWith('$') || !p.shopping.length);
  if (p.shopping.length) {
    const { cents, includesUnverified, lines } = p.estimate;
    stats.unshift([usd(cents) + (includesUnverified ? '*' : ''), 'New purchases']);
    if (p.key === 'underbed') stats.unshift([usd(lines[0].unitCents * 3), 'Three accessible bins']);
    if (lines.length === 1) {
      const { id, url, quantity } = lines[0];
      const h = getPriceHistory(id, url);
      if (h?.ok && h.latest?.member && h.latest.through >= new Date().toISOString().slice(0, 10)) {
        stats.unshift([usd(h.latest.member * quantity), 'IKEA Family through ' + h.latest.through]);
      }
    }
  }
  $('stats').hidden = !stats.length;
  $('stats').replaceChildren(...stats.map(([value, name]) => {
    const row = document.createElement('div');
    row.className = 'stat';
    const term = document.createElement('dt');
    term.textContent = value;
    const details = document.createElement('dd');
    details.textContent = name;
    row.append(term, details);
    return row;
  }));
  $('move-guide').hidden = !p.turn;
  $('turn-shortcut').hidden = !p.turn;
  $('move-clear').textContent = p.turn?.clearFirst || '';
  all('[data-tab="renders"]')[0].hidden = false;
  replayAnim($('layout-title'));
  replayAnim($('stats'));
  showShopping();
}

function openOption(item, tab = 'renders') {
  if (state.filter !== 'All' && state.filter !== item.group) {
    state.filter = 'All';
    showRoomNav();
    layoutList();
  }
  select(item, true, tab);
  if (mobileMedia.matches) $('viewer').scrollIntoView({block:'start'});
}

let previewWide = false;
const showStorage = mountStorage($('drawer-summary'), options, item =>
  openOption(item, state.tab === 'renders' && !item.render ? '3d' : state.tab), item => {
    previewWide = true;
    state.step = 7;
    openOption(item, '3d');
  });

for (const [value, label] of Object.entries(treatments)) $('curtains').add(new Option(label,value));

function refreshCurtains() {
  const visible = room() === 'bedroom' && !state.editorActive && ['3d','renders'].includes(state.tab);
  $('curtain-bar').hidden = !visible;
  if (!visible) return;
  $('curtains').value = treatment;
  $('curtain-toggle').textContent = treatment === 'tied' ? 'Close' : treatment === 'closed' ? 'Tie back'
    : treatment === 'blinds' ? 'Tie back' : 'Remove';
  $('curtain-note').textContent = treatmentNote[treatment] || '';
  $('curtain-note').hidden = treatment === 'blinds';
  $('curtain-options').href = '#layout=' + state.selected.key + '&tab=buy&section=window' +
    (treatment === 'blinds' ? '' : '&curtains=' + treatment);
}

function writeCurtains(params) {
  if (room() === 'bedroom' && !state.editorActive && treatment !== 'blinds') params.set('curtains', treatment);
  else params.delete('curtains');
}

function changeCurtains(mode) {
  treatment = normalizeTreatment(mode);
  closeProduct();
  if (state.tab === 'renders' && (mode === 'blinds' || (mode === 'tied' && drapeImage(state.selected.render?.id)))) {
    renderImage('photo');
    return;
  }
  state.step = curtainStep;
  showStep();
  state.cutaway = true;
  $('cutaway').setAttribute('aria-pressed','true');
  setTab('3d');
}
$('curtains').onchange = e => changeCurtains(e.target.value);
$('curtain-toggle').onclick = () => changeCurtains(
  treatment === 'blinds' || treatment === 'closed' ? 'tied' : treatment === 'tied' ? 'closed' : 'blinds');

function showLooks() {
  const choices = $('render-choices');
  const looks = scenes.filter(s => s.room === room());
  const baseline = options.find(o => o.room === room() && o.renderKey);
  const cards = looks.map(s => ({ item: options.find(o => o.key === s.after), ...s }));
  if (baseline) cards.push({ item: baseline, title: 'Current room', alt: 'Existing room from above', cost: '$0' });
  if (room() === 'bedroom') {
    const drapes = cards.filter(c => drapeImage(c.id)).map(c => ({...c, style:'tied',
      title:c.id === 'bedroom' ? 'Oak + curtains' : 'White + curtains',
      file:drapeImage(c.id), alt:'Short taupe curtains tied back at the desk and headboard. ' + c.alt }));
    const oak = cards.find(c => c.id === 'bedroom');
    cards.unshift(...drapes, { ...oak, title:'Oak + blackout', style:'night', file:'interiors/night.webp',
      alt:'Dark window panels behind raised blinds with the AC exposed.' });
  }
  choices.replaceChildren();
  choices.dataset.count = cards.length;
  for (const { item, title, alt, cost, id, style, file } of cards) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.look = style ? item.key + '-' + style : item.key;
    const image = new Image();
    image.src = asset(file || item.previewImage || item.renderKey + '-elevated.webp');
    image.alt = alt;
    image.style.objectPosition = ({ studio: '15%', cart: '95%', windowdesk: '25%', entrydesk: '80%' })[id] || '';
    const heading = document.createElement('strong');
    heading.textContent = title;
    const price = document.createElement('span');
    price.textContent = cost + (item.estimate.includesUnverified ? '* ' : ' ') + (style ? '· fabric extra' : 'layout');
    button.append(image, heading, price);
    button.onclick = () => {
      if (item.room === 'bedroom') treatment = style === 'tied' ? 'tied' : 'blinds';
      openOption(item);
      if (style === 'night') renderImage('night');
      if (item.renderKey) renderImage('model');
      $('all-renders').focus({ preventScroll: true });
    };
    choices.append(button);
  }
}

$('mobile-storage').onclick = () => $('drawer-summary').scrollIntoView({block:'center'});
$('drawer-summary').addEventListener('input', () => {
  $('mobile-storage').textContent = 'Drawers · ' + $('drawer-summary').querySelector('strong').textContent + '  ↓';
});
$('all-renders').onclick = () => {
  renderImage('grid');
  const grid = $('render-choices');
  (grid.querySelector('[data-look="' + state.selected.key + '"]') || grid.firstChild)?.focus({ preventScroll: true });
};

$('split-view').onclick = () => renderImage($('comparison').hidden ? 'compare' : 'photo');
$('night-view').onclick = () => renderImage($('night-view').getAttribute('aria-pressed') === 'true' ? 'photo' : 'night');
$('full-render').onclick = () => {
  const lightbox = $('full-look');
  const img = lightbox.querySelector('img');
  img.src = $('render-image').src;
  img.alt = $('render-image').alt;
  lightbox.showModal();
};
$('full-look').onclick = () => $('full-look').close();

function renderImage(mode) {
  const p = state.selected;
  const scene = p.render;
  const grid = mode === 'grid' || (!scene && !p.previewImage && !(p.renderKey && mode === 'model'));
  const compare = Boolean(scene && mode === 'compare');
  const night = mode === 'night' && scene?.id === 'bedroom';
  if (night) treatment = 'blinds';
  const drapes = treatment === 'tied' && !night && drapeImage(scene?.id);
  refreshCurtains();
  const image = $('render-image');
  const params = new URLSearchParams(location.hash.slice(1));
  for (const key of ['compare','night','grid','model']) {
    if (key === mode) params.set(key, '1');
    else params.delete(key);
  }
  writeCurtains(params);
  history.replaceState(null, '', '#' + params);
  $('layout-title').textContent = grid ? (p.room === 'bedroom' ? 'Bedroom 1' : regions[p.room].label) + ' ideas' : scene?.title || p.name;
  $('layout-group').textContent = grid ? 'Renders' : scene?.label || p.badge || p.group;
  $('render-panel').dataset.lookRoom = p.room;
  $('render-choices').hidden = !grid;
  $('comparison').hidden = !compare;
  $('all-renders').hidden = grid;
  $('render-tools').hidden = grid && p.room !== 'bedroom2';
  $('render-pdf').hidden = p.room !== 'bedroom2';
  $('night-view').hidden = grid || scene?.id !== 'bedroom';
  $('night-view').setAttribute('aria-pressed', String(night));
  $('night-view').textContent = night ? 'Daylight' : 'Blackout panels';
  $('split-view').hidden = grid || !scene;
  $('split-view').setAttribute('aria-pressed', String(compare));
  $('split-view').textContent = compare ? 'Styled view' : 'Before & after';
  $('full-render').hidden = image.hidden = grid || compare;
  document.querySelector('.render-views').hidden = grid || !p.renderKey;
  $('render-panel').classList.toggle('styled-render', !grid);
  $('viewer-label').textContent = grid ? 'Room ideas' : scene?.title || 'Room view';
  $('render-info').hidden = false;
  $('render-info').textContent = grid ? 'Choose a look to see its layout, costs and fit. Styled images are AI concepts. Decor is extra.'
    : compare ? 'Drag the divider to compare layouts. The 3D model shows furniture placement.' + (p.room === 'bath' ? ' Overhead restores the door and shower.' : '')
    : night ? 'Manual blackout concept. The blinds stay up in front of the shades. Check clearance behind the headrail and keep the AC fully exposed.'
    : drapes ? 'AI concept · Short curtains on a removable hook-and-loop strip. Reposition the top corners to close the panels. The brass ties are illustrative. Fabric and mounting are extra. Check the projection of the blinds and permission for adhesive.'
    : scene ? 'AI concept · ' + scene.copy : p.renderNote || 'Concept preview';
  $('view-caption').hidden = true;
  if (p.room === 'bedroom2') $('render-info').textContent += ' Treat painted walls as color ideas for textiles. Keep the existing paint.';
  $('preview-card').hidden = true;
  compareScene(compare ? { ...scene, treatment: drapes ? 'tied' : 'blinds' } : null);
  if (grid) return showLooks();
  if (compare) return;
  if (p.previewImage) {
    image.src = asset(night ? 'interiors/night.webp' : drapes || p.previewImage);
    image.alt = night ? 'The oak bedroom after dark with charcoal shades behind raised blinds. The AC is clear.'
      : drapes ? 'Short tied-back curtains at the desk and headboard windows. ' + scene.alt : scene?.alt || p.name + ' concept preview.';
  } else if (p.renderKey) {
    image.src = asset(p.renderKey + '-' + state.render + '.webp');
    image.alt = p.name + ', ' + (state.render === 'bed' ? 'from the bed' : 'elevated view') + '. Blender reconstruction.';
  }
}

function showStep() {
  const labels = steps();
  $('step-count').textContent = `${state.step + 1} / ${labels.length}`;
  $('step-title').textContent = labels[state.step];
  $('previous').disabled = state.step === 0;
  $('next').textContent = state.step === labels.length - 1 ? 'Back to start' : 'Next view';
  for (const chip of all('[data-step]')) {
    const active = Number(chip.dataset.step) === state.step;
    chip.selected = active;
    chip.setAttribute('aria-current', String(active));
  }
}

function changeStep(next) {
  closeProduct();
  state.step = Math.min(steps().length - 1, Math.max(0, next));
  showStep();
  if (state.tab !== '3d') setTab('3d');
  else goToStep();
}

function modeControls() {
  const spatial = state.tab === '3d';
  $('scan-tools').hidden = !spatial || state.mode === 'layout' || state.editorActive;
  $('size-control').hidden = state.mode !== 'points';
  $('overlay').closest('label').hidden = room() === 'bath';
  if (room() === 'bath' && state.mode !== 'points') $('scan-tools').hidden = true;
  const closetVisible = room() === 'bedroom' && (state.tab === 'plan' || (spatial && state.mode === 'layout'));
  $('closet-toggle').hidden = !closetVisible;
  $('closet-toggle').setAttribute('aria-pressed', String(state.closetOpen));
  $('closet-toggle').textContent = state.closetOpen ? 'Closet: Open' : 'Closet: Closed';
  $('scene-tools').hidden = !spatial && !closetVisible;
  const modesGroup = document.querySelector('.scene-modes');
  if (modesGroup) modesGroup.hidden = published || !spatial || state.editorActive;
  $('cutaway').hidden = !spatial;
  $('bounds-toggle').hidden = !spatial;
  if ($('human-toggle')) {
    $('human-toggle').hidden = !spatial || state.mode !== 'layout' || room() in annexRooms;
    $('human-toggle').setAttribute('aria-pressed', String(state.humanOn));
  }
  $('fullscreen').hidden = !spatial;
  if ($('editor-toolbar')) $('editor-toolbar').hidden = !state.editorActive || !spatial;
  applyGizmoMode();
  if (!spatial || state.mode !== 'layout') rebuildHuman();
  press('[data-mode]', 'mode', state.mode);
}

function setTab(name) {
  if (name === 'renders' && room() === 'bedroom' && treatment !== 'tied') treatment = 'blinds';
  if (name !== '3d') accessPanel.update(null);
  if (name !== 'plan') stopTurn();
  if (state.tab === '3d' && name !== '3d') flight = null;
  const previousTab = state.tab;
  state.tab = name;
  if (name === '3d' && previousTab === 'renders' && !state.editorActive && room() === 'bedroom' && treatment === 'tied' && !previewWide) {
    state.step = curtainStep;
    showStep();
  }
  refreshCurtains();
  const params = new URLSearchParams(location.hash.slice(1));
  writeCurtains(params);
  const opening = ['compare','night','grid','model'].find(k => params.get(k) === '1');
  for (const key of ['compare','night','grid','model']) params.delete(key);
  const shopping = name === 'buy' || name === 'shower';
  const measuring = name === 'renders' && room() === 'bedroom' && params.get('measure') === '1';
  params.delete('measure');
  if (name !== 'shower') params.delete('item');
  if (!shopping) params.delete('section');
  if (shopping || name === 'renders') params.set('tab', name);
  else params.delete('tab');
  history.replaceState(null, '', '#' + params);
  $('workspace').hidden = shopping;
  $('specs-toggle').hidden = shopping;
  $('purchase').hidden = !shopping;
  $('shortlist').setAttribute('aria-current', name === 'buy' ? 'page' : 'false');
  if (shopping) {
    ++requested;
    compareScene(null);
    showBuying($('purchase'), name, params, options, state.selected.key);
    return;
  }
  $('purchase').replaceChildren();
  $('viewer').classList.toggle('looking', name === 'renders');
  if (!state.editorActive) {
    $('layout-title').textContent = state.selected.name;
    $('layout-group').textContent = state.selected.badge || state.selected.group;
    $('tv-preview-control').hidden = name === 'renders' || !state.selected.tvPreview;
  }
  $('render-tools').hidden = $('render-info').hidden = name !== 'renders';
  $('room-advice').hidden = true;
  if (name !== 'renders') {
    compareScene(null);
    $('preview-card').hidden = state.editorActive || !state.selected.previewImage;
  }
  $('viewer-label').textContent = {
    '3d': state.editorActive ? 'Freeform studio' : 'Room view',
    plan: 'Measured plan',
    renders: 'Room ideas',
  }[name];
  const spatial = name === '3d';
  $('viewport').hidden = !spatial;
  $('shop-markers').hidden = !spatial;
  $('collision-badge').hidden = !spatial;
  $('orbit-tip').hidden = $('viewer-footer').hidden = !spatial;
  $('plan-canvas').hidden = name !== 'plan';
  $('render-panel').hidden = name !== 'renders';
  $('mobile-storage').hidden = state.editorActive || room() !== 'bedroom' || name !== 'renders';
  if (!$('mobile-storage').hidden) $('mobile-storage').textContent = 'Drawers · ' + $('drawer-summary').querySelector('strong').textContent + '  ↓';
  $('view-caption').hidden = spatial;
  $('view-caption').textContent = name === 'plan' ? (state.turn ? 'The animation models the rigid bed frame in the cleared room. It includes the room outline and jogs. Confirm your frame and trim dimensions before trying it.' : 'Amber marks a 20 in planning reserve for the closet. Measure the actual swing and leave room to stand while opening it.') : state.selected.renderNote;
  $('view-caption').title = $('view-caption').textContent;
  press('[data-tab]', 'tab', name);
  modeControls();
  if (spatial) return syncScene();
  ++requested;
  showStatus();
  if (name === 'plan') drawPlan();
  if (name === 'renders') {
    roomAdvice($('room-advice'), state.selected, key => openOption(options.find(o => o.key === key), '3d'));
    renderImage(opening);
    if (measuring) {
      $('drawer-summary').querySelector('details').open = true;
      if ($('workspace').classList.contains('specs-collapsed')) $('specs-toggle').click();
      requestAnimationFrame(() => $('drawer-summary').querySelector('input').focus());
    }
  }
}

function stopTurn() {
  state.turn = null;
  $('stage').dataset.preview = 'false';
  $('turn-controls').hidden = true;
}

function startTurn() {
  if (!state.selected.turn) return;
  closeProduct();
  const preview = { progress: 0, started: performance.now() };
  state.turn = preview;
  $('stage').dataset.preview = 'true';
  $('turn-controls').hidden = false;
  $('turn-progress').value = '0';
  setTab('plan');
  if (reducedMotion.matches) return;
  const tick = (now) => {
    if (state.turn !== preview || !preview.started) return;
    preview.progress = THREE.MathUtils.clamp((now - preview.started) / 4120, 0, 1);
    $('turn-progress').value = String(Math.round(preview.progress * 1000));
    drawPlan();
    if (preview.progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function showRoomNav() {
  const activeTabKey = navTab();
  const current = room();
  for (const tab of all('[data-room]')) {
    const isCurrent = tab.dataset.room === activeTabKey;
    tab.active = isCurrent;
    tab.setAttribute('aria-selected', String(isCurrent));
  }
  for (const chip of all('#filters md-filter-chip')) {
    chip.selected = chip.dataset.filter === state.filter;
  }
  if ($('scenarios-card')) $('scenarios-card').hidden = state.editorActive;
  if ($('editor-catalog-card')) $('editor-catalog-card').hidden = !state.editorActive;
  if ($('editor-inspector-card')) $('editor-inspector-card').hidden = !state.editorActive;
  press('[data-ed-room]', 'edRoom', state.editorRoom);
  $('options-title').textContent = current === 'bedroom' ? 'Bedroom layouts' : `${regions[current].label} options`;
  $('filters').hidden = state.editorActive || current !== 'bedroom';
  showBedroomComparison(!state.editorActive && current === 'bedroom');
  all('[data-tab="plan"]')[0].hidden = state.editorActive || current !== 'bedroom';
  all('[data-mode="layout"]')[0].textContent = 'Layout';
  document.querySelector('.scene-modes').hidden = published || state.editorActive;
  $('animate-label').hidden = state.editorActive;
  $('viewpoints').replaceChildren(...steps().map((name, i) => {
    const chip = document.createElement('md-filter-chip');
    chip.label = name;
    chip.dataset.step = String(i);
    chip.selected = i === state.step;
    chip.addEventListener('click', () => {
      changeStep(i);
    });
    return chip;
  }));
}

$('room-tabs').addEventListener('change', (e) => {
  const name = e.target.activeTab?.dataset?.room;
  if (!name || name === navTab()) return;
  if (name === 'freeform') {
    enterFreeform();
    return;
  }
  const key = remembered.get(name) || regions[name].initial;
  select(options.find((opt) => opt.key === key), true);
});

for (const btn of all('[data-gizmo-mode]')) btn.addEventListener('click', () => {
  state.editorMode = btn.dataset.gizmoMode;
  applyGizmoMode();
  sourceLabel();
});
$('ed-snap')?.addEventListener('click', () => {
  state.editorSnap = !state.editorSnap;
  applyGizmoMode();
});
$('ed-rot90')?.addEventListener('click', rotateSelected90);
$('ed-sel-rot90')?.addEventListener('click', rotateSelected90);
$('ed-dup')?.addEventListener('click', duplicateSelectedEditorItem);
$('ed-sel-dup')?.addEventListener('click', duplicateSelectedEditorItem);
$('ed-del')?.addEventListener('click', deleteSelectedEditorItem);
$('ed-sel-del')?.addEventListener('click', deleteSelectedEditorItem);
$('ed-undo')?.addEventListener('click', editorUndo);
$('ed-redo')?.addEventListener('click', editorRedo);

for (const btn of all('[data-ed-room]')) btn.addEventListener('click', () => {
  const targetRoom = btn.dataset.edRoom;
  if (!targetRoom || targetRoom === state.editorRoom) return;
  state.editorRoom = targetRoom;
  const params = new URLSearchParams(location.hash.slice(1));
  params.set('room', targetRoom);
  history.replaceState(null, '', `#${params}`);
  state.editorSelectedId = null;
  state.step = 0;
  clearHighlight();
  transformControls?.detach();
  showRoomNav();
  showDetails();
  showStep();
  updateHistoryButtons();
  syncScene();
});

$('ed-add-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const style = $('ed-style')?.value || 'dresser';
  const styleText = $('ed-style')?.selectedOptions?.[0]?.textContent || 'Custom item';
  addFreeformItem({
    name: $('ed-name')?.value.trim() || styleText.split('/')[0].trim(),
    style,
    widthIn: Number($('ed-w')?.value) || 36,
    depthIn: Number($('ed-d')?.value) || 18,
    heightIn: Number($('ed-h')?.value) || 34,
    elevationIn: Number($('ed-elev')?.value) || 0,
    color: $('ed-color')?.value || '#6a4932',
  });
});

let inspectorPatchTimer = null;
function applyInspectorChange() {
  const obj = findEditorItem(state.editorSelectedId);
  const edRoot = editorRoots.get(state.editorRoom);
  if (!obj || !edRoot) return;
  if (!inspectorPatchTimer) {
    pushEditorUndo(JSON.stringify(serializeFreeformItems(edRoot, state.editorRoom)));
  }
  clearTimeout(inspectorPatchTimer);
  inspectorPatchTimer = setTimeout(() => { inspectorPatchTimer = null; }, 500);

  const yawDeg = Number($('ed-sel-yaw')?.value) || 0;
  obj.rotation.y = THREE.MathUtils.degToRad(yawDeg);
  const patch = {
    name: uniqueItemName(edRoot, $('ed-sel-name')?.value.trim() || obj.name, obj.userData.spec.id),
    style: $('ed-sel-style')?.value || obj.userData.spec.style,
    widthIn: Number($('ed-sel-w')?.value) || obj.userData.spec.widthIn,
    depthIn: Number($('ed-sel-d')?.value) || obj.userData.spec.depthIn,
    heightIn: Number($('ed-sel-h')?.value) || obj.userData.spec.heightIn,
    elevationIn: Number($('ed-sel-elev')?.value) || 0,
    color: $('ed-sel-color')?.value || obj.userData.spec.color,
    yawDeg,
  };
  rebuildFreeformGeometry(obj, patch, state.editorRoom);
  if (highlight) highlight.update();
  saveEditorState();
  renderEditorInventory();
  updateBoundsOverlay();
  if (state.humanOn) rebuildHuman();
}

for (const id of ['ed-sel-name', 'ed-sel-style', 'ed-sel-w', 'ed-sel-d', 'ed-sel-h', 'ed-sel-elev', 'ed-sel-yaw', 'ed-sel-color']) {
  $(id)?.addEventListener(id === 'ed-sel-style' || id === 'ed-sel-color' ? 'change' : 'input', applyInspectorChange);
}

async function loadEditorPreset(key) {
  const edRoom = state.editorRoom;
  const edRoot = editorRoots.get(edRoom);
  if (!edRoot) return;
  const preset = await layoutModel(key);
  if (!state.editorActive || state.editorRoom !== edRoom) return;
  pushEditorUndo(JSON.stringify(serializeFreeformItems(edRoot, edRoom)));
  clearEditorRoot(edRoot);
  const cloned = cloneRoomToFreeform(preset.root, edRoom, key);
  if (cloned.length) edRoot.add(...cloned);
  saveEditorState();
  selectEditorItem(cloned[0]?.userData?.spec?.id || null);
  updateBoundsOverlay();
  if (state.humanOn) rebuildHuman();
}

$('ed-load-room')?.addEventListener('click', () => loadEditorPreset(getRoomSpace(state.editorRoom).baselineKey));
$('edit-layout').addEventListener('click', async () => {
  if (gpuError) return;
  const { key, room: pickedRoom } = state.selected;
  await enterFreeform();
  if (state.editorActive && state.editorRoom === pickedRoom) await loadEditorPreset(key);
  $('viewer').scrollIntoView({ block: 'start' });
});

$('ed-clear')?.addEventListener('click', () => {
  const edRoot = editorRoots.get(state.editorRoom);
  if (!edRoot || !edRoot.children.length) return;
  pushEditorUndo(JSON.stringify(serializeFreeformItems(edRoot, state.editorRoom)));
  transformControls?.detach();
  clearHighlight();
  clearEditorRoot(edRoot);
  state.editorSelectedId = null;
  saveEditorState();
  selectEditorItem(null);
  updateBoundsOverlay();
  if (state.humanOn) rebuildHuman();
});

$('ed-export')?.addEventListener('click', () => {
  const edRoot = editorRoots.get(state.editorRoom);
  if (!edRoot) return;
  const payloadJson = JSON.stringify(serializeFreeformItems(edRoot, state.editorRoom), null, 2);
  const blob = new Blob([payloadJson], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `freeform-${state.editorRoom}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

$('ed-import')?.addEventListener('click', () => $('ed-import-file')?.click());
$('ed-import-file')?.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (parsed.room && ROOM_VALID_KEYS.includes(parsed.room) && parsed.room !== state.editorRoom) {
      state.editorRoom = parsed.room;
      showRoomNav();
      await syncScene();
    }
    await applyEditorSnapshot(parsed, true);
  } catch (err) {
    console.warn('Could not import layout JSON.', err);
  } finally {
    e.target.value = '';
  }
});
const ROOM_VALID_KEYS = Object.keys(regions);
for (const chip of all('#filters md-filter-chip')) chip.addEventListener('click', () => {
  state.filter = chip.dataset.filter;
  queueMicrotask(() => {
    for (const c of all('#filters md-filter-chip')) c.selected = c.dataset.filter === state.filter;
  });
  const list = visibleLayouts();
  if (list.length && !list.some((p) => p.key === state.selected.key)) select(list[0]);
  layoutList();
});
$('specs-toggle')?.addEventListener('click', () => {
  const collapsed = $('workspace').classList.toggle('specs-collapsed');
  $('specs-toggle').setAttribute('aria-expanded', String(!collapsed));
  $('specs-toggle-label').textContent = collapsed ? 'Show specs' : 'Hide specs';
  requestAnimationFrame(resize);
});
$('theme-toggle')?.addEventListener('click', () => {
  const next = document.documentElement.dataset.polarity === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try { localStorage.setItem(THEME_KEY, next); } catch {}
  if (state.tab === 'plan') drawPlan();
});
for (const button of all('[data-tab]')) button.addEventListener('click', () => {
  closeProduct();
  if (button.dataset.tab === 'shower') location.hash = 'layout=' + state.selected.key + '&tab=shower';
  else setTab(button.dataset.tab);
});
for (const button of all('[data-mode]')) button.addEventListener('click', () => {
  closeProduct();
  state.mode = button.dataset.mode;
  clearHighlight();
  modeControls();
  syncScene();
});
for (const button of all('[data-render]')) button.addEventListener('click', () => {
  state.render = button.dataset.render;
  press('[data-render]', 'render', state.render);
  renderImage('model');
});
$('previous').addEventListener('click', () => changeStep(state.step - 1));
$('next').addEventListener('click', () => changeStep((state.step + 1) % steps().length));
$('prev-layout')?.addEventListener('click', () => cycleLayout(-1));
$('next-layout')?.addEventListener('click', () => cycleLayout(1));
$('reset').addEventListener('click', () => changeStep(0));
$('overlay').addEventListener('change', (e) => { state.overlay = e.target.checked; syncScene(); });
$('point-size').addEventListener('input', (e) => {
  state.pointSize = Number(e.target.value);
  if (scans) scans.pointMaterial.size = pointRadius();
});
$('cutaway').addEventListener('click', () => {
  state.cutaway = !state.cutaway;
  $('cutaway').setAttribute('aria-pressed', String(state.cutaway));
  invalidate(true);
});
$('bounds-toggle')?.addEventListener('click', () => {
  state.showBounds = !state.showBounds;
  $('bounds-toggle').setAttribute('aria-pressed', String(state.showBounds));
  updateBoundsOverlay();
});
$('human-toggle')?.addEventListener('click', () => {
  state.humanOn = !state.humanOn;
  state.humanPlaying = true;
  state.humanT = 0;
  $('human-toggle').setAttribute('aria-pressed', String(state.humanOn));
  rebuildHuman();
  requestAnimationFrame(resize);
});
$('human-play')?.addEventListener('click', () => {
  state.humanPlaying = !state.humanPlaying;
  humanLastTime = performance.now();
  if ($('human-play')) $('human-play').textContent = state.humanPlaying ? 'Pause' : 'Play';
});
$('human-progress')?.addEventListener('input', (e) => {
  state.humanPlaying = false;
  state.humanT = Number(e.target.value) / 1000;
  if ($('human-play')) $('human-play').textContent = 'Play';
  if (humanRig && humanSim) {
    lastHumanEvalT = state.humanT;
    lastHumanEvalMs = performance.now();
    const poseInfo = poseHumanAt(humanRig, humanSim, Math.min(1, state.humanT / 0.86));
    const evalRes = evaluateHumanHitboxes(humanRig, humanColliders, poseInfo.allowedObstacles, poseInfo.softObstacles);
    renderHumanZones(evalRes, poseInfo);
    invalidate(true);
  }
});
$('human-hitboxes')?.addEventListener('click', () => {
  state.humanHitboxes = !state.humanHitboxes;
  $('human-hitboxes').setAttribute('aria-pressed', String(state.humanHitboxes));
  if (humanRig) { humanRig.setHitboxesVisible(state.humanHitboxes); invalidate(); }
});
$('human-jump-pinch')?.addEventListener('click', () => {
  if (!humanSweep || !humanRig || !humanSim) return;
  state.humanPlaying = false;
  state.humanT = humanSweep.worstT;
  if ($('human-progress')) $('human-progress').value = String(Math.round(state.humanT * 1000));
  if ($('human-play')) $('human-play').textContent = 'Play';
  lastHumanEvalT = state.humanT;
  lastHumanEvalMs = performance.now();
  const poseInfo = poseHumanAt(humanRig, humanSim, Math.min(1, state.humanT / 0.86));
  const evalRes = evaluateHumanHitboxes(humanRig, humanColliders, poseInfo.allowedObstacles, poseInfo.softObstacles);
  renderHumanZones(evalRes, poseInfo);
  invalidate(true);
});
for (const btn of all('#human-height button')) btn.addEventListener('click', () => {
  state.humanHeight = Number(btn.dataset.height);
  rebuildHuman();
});
for (const btn of all('#human-shimmy button')) btn.addEventListener('click', () => {
  state.humanShimmy = btn.dataset.shimmy;
  rebuildHuman();
});
$('closet-toggle').addEventListener('click', () => {
  state.closetOpen = !state.closetOpen;
  if (closetModel) closetModel.pad.visible = closetModel.perimeter.visible = state.closetOpen;
  modeControls();
  updateBoundsOverlay();
  if (state.tab === '3d' && state.mode === 'layout') accessPanel.refresh();
  if (state.humanOn) rebuildHuman();
  if (state.tab === 'plan') drawPlan();
});
$('human-close')?.addEventListener('click', () => {
  state.humanOn = false;
  $('human-toggle')?.setAttribute('aria-pressed', 'false');
  rebuildHuman();
  requestAnimationFrame(resize);
});
$('animate-layouts').addEventListener('change', (e) => { state.animate = Boolean(e.target.selected); });
$('close-product').addEventListener('click', () => closeProduct(true));
$('product-scrim')?.addEventListener('click', () => closeProduct(true));
(() => {
  const popup = $('product-popover');
  const handle = popup?.querySelector('.product-top[data-drag-handle]');
  if (!popup || !handle) return;
  let draggingPopup = false;
  let startX = 0;
  let startY = 0;
  let originLeft = 0;
  let originTop = 0;
  handle.addEventListener('pointerdown', (e) => {
    if (mobileMedia.matches || e.button !== 0 || e.target.closest('button, a')) return;
    const rect = popup.getBoundingClientRect();
    draggingPopup = true;
    startX = e.clientX;
    startY = e.clientY;
    originLeft = rect.left;
    originTop = rect.top;
    popup.dataset.dragging = 'true';
    handle.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  });
  handle.addEventListener('pointermove', (e) => {
    if (!draggingPopup || mobileMedia.matches) return;
    const clamped = clampPopoverPos(popup, originLeft + (e.clientX - startX), originTop + (e.clientY - startY));
    popup.style.left = `${clamped.x}px`;
    popup.style.top = `${clamped.y}px`;
    popoverPos = clamped;
  });
  const endPopupDrag = () => {
    if (!draggingPopup) return;
    draggingPopup = false;
    delete popup.dataset.dragging;
  };
  handle.addEventListener('pointerup', endPopupDrag);
  handle.addEventListener('pointercancel', endPopupDrag);
})();
(() => {
  const handle = $('sheet-handle');
  const sheet = $('product-popover');
  if (!handle || !sheet) return;
  let startY = 0;
  let delta = 0;
  handle.addEventListener('pointerdown', (e) => {
    if (!mobileMedia.matches) return;
    startY = e.clientY;
    delta = 0;
    handle.setPointerCapture?.(e.pointerId);
  });
  handle.addEventListener('pointermove', (e) => {
    if (!startY || !mobileMedia.matches) return;
    delta = Math.max(0, e.clientY - startY);
    sheet.style.transform = `translateY(${delta}px)`;
  });
  const finishDrag = () => {
    if (!startY) return;
    startY = 0;
    if (delta > 72) closeProduct(true);
    else sheet.style.transform = '';
    delta = 0;
  };
  handle.addEventListener('pointerup', finishDrag);
  handle.addEventListener('pointercancel', finishDrag);
})();
for (const btn of all('[data-spec-target]')) {
  btn.addEventListener('click', () => {
    for (const b of all('[data-spec-target]')) b.setAttribute('aria-pressed', String(b === btn));
    $(btn.dataset.specTarget)?.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
  });
}
$('fs-badge')?.addEventListener('click', () => {
  const ws = $('workspace');
  if (ws?.classList.contains('specs-collapsed')) {
    ws.classList.remove('specs-collapsed');
    $('specs-toggle')?.setAttribute('aria-expanded', 'true');
    if ($('specs-toggle-label')) $('specs-toggle-label').textContent = 'Hide specs';
    requestAnimationFrame(resize);
  }
  const fsBtn = $('spec-nav-fs');
  if (fsBtn) {
    for (const b of all('[data-spec-target]')) b.setAttribute('aria-pressed', String(b === fsBtn));
  }
  $('fengshui-card')?.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
});
mobileMedia.addEventListener?.('change', () => {
  popoverPos = null;
  if (activeProduct) closeProduct(false);
  resize();
});
window.addEventListener('resize', () => {
  if (!activeProduct || mobileMedia.matches || !popoverPos) return;
  const popup = $('product-popover');
  const clamped = clampPopoverPos(popup, popoverPos.x, popoverPos.y);
  popup.style.left = `${clamped.x}px`;
  popup.style.top = `${clamped.y}px`;
  popoverPos = clamped;
});
$('preview-turn').addEventListener('click', () => {
  startTurn();
  if ($('stage').getBoundingClientRect().top < 10) $('viewer').scrollIntoView({ block: 'start', behavior: reducedMotion.matches ? 'auto' : 'smooth' });
});
$('preview-card')?.addEventListener('click', () => {
  setTab('renders');
  if ($('stage').getBoundingClientRect().top < 10) $('viewer').scrollIntoView({ block: 'start', behavior: reducedMotion.matches ? 'auto' : 'smooth' });
});
$('replay-turn').addEventListener('click', startTurn);
$('turn-shortcut').addEventListener('click', startTurn);
$('exit-turn').addEventListener('click', () => { stopTurn(); setTab('plan'); });
$('turn-progress').addEventListener('input', (e) => {
  if (!state.turn) return;
  state.turn.started = 0;
  state.turn.progress = Number(e.target.value)/1000;
  drawPlan();
});
$('plan-canvas').addEventListener('click', (event) => {
  if (!planHit || state.turn || room() !== 'bedroom') return;
  const rect = $('plan-canvas').getBoundingClientRect();
  const u = (event.clientX - rect.left - planHit.left) / planHit.scale;
  const v = (event.clientY - rect.top - planHit.top) / planHit.scale;
  const parts = state.selected.parts.filter((p) => p.product).reverse();
  const selected = parts.find(({ bounds: [x,z,w,d] }) => u >= x && u <= x+w && v >= z && v <= z+d);
  if (selected) showProduct(selected.product, event);
  else closeProduct();
});
$('fullscreen').hidden = !document.fullscreenEnabled;
$('fullscreen').addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await $('stage').requestFullscreen();
  } catch (error) { console.warn('Full screen is unavailable.', error); }
});
document.addEventListener('fullscreenchange', () => { $('fullscreen').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; resize(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && activeProduct) { closeProduct(true); return; }
  const editingField = e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement;
  if (state.editorActive && !editingField) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) editorRedo(); else editorUndo();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); editorRedo(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateSelectedEditorItem(); return; }
    if (e.key.toLowerCase() === 'g') { state.editorMode = 'translate'; applyGizmoMode(); sourceLabel(); return; }
    if (e.key.toLowerCase() === 'r') { state.editorMode = 'rotate'; applyGizmoMode(); sourceLabel(); return; }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSelectedEditorItem(); return; }
    if (e.key === 'Escape') { selectEditorItem(null); return; }
  }
  if (state.tab !== '3d' || !['ArrowLeft', 'ArrowRight'].includes(e.key) || editingField || e.ctrlKey || e.altKey || e.metaKey) return;
  const target = e.target;
  if (!(target instanceof Element) || (target !== document.body && !target.closest('#viewer, .walkthrough'))) return;
  e.preventDefault();
  changeStep(state.step + (e.key === 'ArrowRight' ? 1 : -1));
});

function resolveHashTarget() {
  const params = new URLSearchParams(location.hash.slice(1));
  const requestedLayout = params.get('layout');
  const requestedRoom = params.get('room');
  const retiredLivingLayouts = new Set(['living-feng-shui', 'living-reading-lounge', 'living-vinyl-nook', 'living-entry-back', 'living-storage-chair', 'living-storage-pouf']);
  const startLayout = retiredLivingLayouts.has(requestedLayout) ? 'living-entry-rack' : requestedLayout;
  if (startLayout === 'freeform') {
    return { freeformRoom: ROOM_VALID_KEYS.includes(requestedRoom) ? requestedRoom : null };
  }
  const byLayout = options.find((item) => item.key === startLayout);
  if (byLayout) return { selectedOption: byLayout };
  if (requestedRoom && ROOM_VALID_KEYS.includes(requestedRoom)) {
    return { selectedOption: options.find((item) => item.key === regions[requestedRoom].initial) };
  }
  return {};
}

function requestedView() {
  const view = new URLSearchParams(location.hash.slice(1)).get('tab');
  return ['renders','buy','shower'].includes(view) ? view : '3d';
}

const initialTarget = resolveHashTarget();
if (initialTarget.selectedOption) state.selected = initialTarget.selectedOption;
if (room() === 'bedroom' && treatment !== 'blinds') state.step = curtainStep;
if (state.selected.key === 'living-suit-rail') state.step = 1;
if (state.selected.key.startsWith('living-entry-')) state.step = 7;
$('shortlist').onclick = () => {
  $('shortlist').href = '#layout=' + state.selected.key + '&tab=buy';
};
initEditorUI();
showRoomNav();
layoutList();
showDetails();
showStep();
init3D();
new ResizeObserver(() => resize()).observe($('stage'));
if (initialTarget.freeformRoom !== undefined) enterFreeform(initialTarget.freeformRoom);
else setTab(requestedView() || '3d');

window.addEventListener('hashchange', () => {
  const target = resolveHashTarget();
  if (target.selectedOption?.room === 'bedroom') {
    treatment = normalizeTreatment(new URLSearchParams(location.hash.slice(1)).get('curtains'));
    if (treatment !== 'blinds') state.step = curtainStep;
  }
  if (target.freeformRoom !== undefined) enterFreeform(target.freeformRoom);
  else if (target.selectedOption) select(target.selectedOption, true, requestedView());
});
