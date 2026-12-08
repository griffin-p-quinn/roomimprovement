import * as THREE from 'three';
import { GradientEquirectTexture, PathTracingSceneGenerator, WebGLPathTracer } from 'three-gpu-pathtracer';
import { GenerateMeshBVHWorker } from 'three-mesh-bvh/worker';
import { photoPbrMaps, surfaceKindForMap } from './walk-pbr.js';

class PhotoBVHWorker extends GenerateMeshBVHWorker {
  getWorker() {
    return new Worker(new URL('assets/walk-bvh-worker.js', document.baseURI), { type: 'module' });
  }
}

function createPhotoDenoiseMaterial(exposure) {
  return new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      map: { value: null },
      normalMap: { value: null },
      depthMap: { value: null },
      nearFar: { value: new THREE.Vector2(.028, 38) },
      toneMappingExposure: { value: exposure },
      radius: { value: 5 },
      sigma: { value: 2.6 },
      colorSigma: { value: .36 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D map;
      uniform sampler2D normalMap;
      uniform sampler2D depthMap;
      uniform vec2 nearFar;
      uniform float radius;
      uniform float sigma;
      uniform float colorSigma;
      varying vec2 vUv;

      #include <tonemapping_pars_fragment>

      vec3 toPerceptual(vec2 uv) {
        vec4 raw = texture2D(map, clamp(uv, vec2(0.0), vec2(1.0)));
        vec3 linear = max(raw.rgb * raw.a, vec3(0.0));
        return sRGBTransferOETF(vec4(ACESFilmicToneMapping(linear), 1.0)).rgb;
      }

      vec3 readNormal(vec2 uv) {
        return normalize(texture2D(normalMap, clamp(uv, vec2(0.0), vec2(1.0))).xyz * 2.0 - 1.0);
      }

      float readDepth(vec2 uv) {
        float d = texture2D(depthMap, clamp(uv, vec2(0.0), vec2(1.0))).r;
        return nearFar.x * nearFar.y / max(nearFar.y - d * (nearFar.y - nearFar.x), 1e-5);
      }

      void main() {
        vec2 texel = 1.0 / vec2(textureSize(map, 0));
        vec3 n0 = readNormal(vUv);
        float z0 = readDepth(vUv);

        vec3 sum = vec3(0.0);
        vec3 sumSq = vec3(0.0);
        for (int dy = -1; dy <= 1; dy++) {
          for (int dx = -1; dx <= 1; dx++) {
            if (dx == 0 && dy == 0) continue;
            vec3 n = toPerceptual(vUv + vec2(float(dx), float(dy)) * texel);
            sum += n;
            sumSq += n * n;
          }
        }
        vec3 m1 = sum * 0.125;
        vec3 m2 = sumSq * 0.125;
        vec3 sd = sqrt(max(m2 - m1 * m1, vec3(0.0)));
        vec3 centr = mix(clamp(toPerceptual(vUv), m1 - 1.2 * sd - 0.015, m1 + 1.2 * sd + 0.015), m1, 0.35);

        float invSigma2 = 0.5 / (sigma * sigma);
        float invColor2 = 0.5 / (colorSigma * colorSigma);
        float rad = radius;
        float radSq = rad * rad;
        float depthScale = max(0.035 * z0, 0.015);
        vec3 aBuff = vec3(0.0);
        float zBuff = 0.0;
        for (int dy = -5; dy <= 5; dy++) {
          for (int dx = -5; dx <= 5; dx++) {
            vec2 d = vec2(float(dx), float(dy));
            if (abs(d.x) > rad || abs(d.y) > rad || dot(d, d) > radSq) continue;
            vec2 uv = vUv + d * texel;
            vec3 n1 = readNormal(uv);
            float z1 = readDepth(uv);
            float nWeight = pow(max(dot(n0, n1), 0.0), 32.0);
            float zWeight = exp(-abs(z1 - z0) / depthScale);
            vec3 walk = toPerceptual(uv);
            vec3 diff = walk - centr;
            float cWeight = exp(-dot(diff, diff) * invColor2);
            float sWeight = exp(-dot(d, d) * invSigma2);
            float weight = sWeight * nWeight * zWeight * cWeight;
            aBuff += weight * walk;
            zBuff += weight;
          }
        }
        gl_FragColor = vec4(zBuff > 1e-5 ? aBuff / zBuff : centr, 1.0);
      }
    `,
  });
}

function sceneForTracing(source, camera, practical, excluded, ceilingY = 2.32) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#a3a8aa');
  const sky = new GradientEquirectTexture(32);
  sky.topColor.set('#d9e6f2');
  sky.bottomColor.set('#777067');
  sky.update();
  scene.environment = sky;
  scene.environmentIntensity = .42;

  source.updateMatrixWorld(true);
  const finishes = new Map();
  const ownedGeometries = [];
  const worldBounds = new THREE.Box3();
  const search = new THREE.Sphere(camera.position, 12.0);
  source.traverseVisible((object) => {
    if (!object.isMesh || !object.material?.isMeshStandardMaterial) return;
    for (let parent = object; parent; parent = parent.parent) if (excluded.has(parent)) return;
    if (!object.geometry.boundingBox) object.geometry.computeBoundingBox();
    worldBounds.copy(object.geometry.boundingBox).applyMatrix4(object.matrixWorld);
    if (!worldBounds.intersectsSphere(search)) return;
    const original = object.material;
    if (!finishes.has(original)) {
      const finish = original.clone();
      // Keep a gentle ceiling bounce while letting the area light resolve room shadows.
      finish.vertexColors = false;
      if (finish.map && (!finish.map.image || !finish.map.image.width)) finish.map = null;
      if (finish.bumpMap && (!finish.bumpMap.image || !finish.bumpMap.image.width)) finish.bumpMap = null;
      if (finish.map) {
        const kind = surfaceKindForMap(finish.map);
        const pbr = kind ? photoPbrMaps(finish.map, kind) : null;
        if (pbr) {
          finish.normalMap = pbr.normalMap;
          finish.roughnessMap = pbr.roughnessMap;
          finish.roughness = 1.0;
          finish.bumpMap = null;
        }
      }
      if (finish.emissiveIntensity > 0 && finish.emissive.getHex() === 0x645a4e) {
        finish.emissiveIntensity = .09;
      }
      finishes.set(original, finish);
    }
    const originalGeometry = object.geometry;
    let geometry = originalGeometry;
    if (originalGeometry.hasAttribute('color')) {
      // The tracer supplies uniform RGBA colors. The game uses RGB for its baked walls.
      geometry = new THREE.BufferGeometry();
      geometry.setIndex(originalGeometry.index);
      for (const [name, attribute] of Object.entries(originalGeometry.attributes)) {
        if (name !== 'color') geometry.setAttribute(name, attribute);
      }
      geometry.groups = originalGeometry.groups;
      ownedGeometries.push(geometry);
    }
    const copy = new THREE.Mesh(geometry, finishes.get(original));
    copy.matrixAutoUpdate = false;
    copy.matrix.copy(object.matrixWorld);
    scene.add(copy);
  });

  // Use a single broad overhead emitter so 100% of direct-light samples hit it.
  const downLight = new THREE.RectAreaLight(practical.color, practical.intensity * 2.1, 1.35, 1.05);
  downLight.position.set(practical.position.x, Math.min(ceilingY - .18, 2.18), practical.position.z);
  downLight.rotation.x = -Math.PI / 2;
  scene.add(downLight);
  scene.updateMatrixWorld(true);
  return { scene, ownedMaterials: [...finishes.values()], ownedGeometries };
}

const frame = () => new Promise(requestAnimationFrame);

export function createRayStudio(canvas, mobile) {
  let renderer;
  let tracer;
  let worker;
  let sky;
  let denoise;
  let gbuffer;
  let normalOverride;
  let builtScene;
  let builtKey;
  let ownedMaterials = [];
  let ownedGeometries = [];
  const prevClear = new THREE.Color();

  function disposeOwnedScene() {
    for (const geometry of ownedGeometries) geometry.dispose();
    for (const material of ownedMaterials) material.dispose();
    ownedGeometries = [];
    ownedMaterials = [];
    builtScene = undefined;
  }

  function ensureGBuffer(width, height) {
    if (gbuffer && gbuffer.width === width && gbuffer.height === height) return;
    gbuffer?.dispose();
    gbuffer = new THREE.WebGLRenderTarget(width, height, {
      type: THREE.HalfFloatType,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      depthTexture: new THREE.DepthTexture(width, height, THREE.UnsignedIntType),
    });
  }

  function updateGBuffer(targetScene, camera, width, height) {
    ensureGBuffer(width, height);
    const prevTarget = renderer.getRenderTarget();
    const prevOverride = targetScene.overrideMaterial;
    renderer.getClearColor(prevClear);
    const prevAlpha = renderer.getClearAlpha();
    try {
      targetScene.overrideMaterial = normalOverride;
      renderer.setRenderTarget(gbuffer);
      renderer.setClearColor(0x8080ff, 1);
      renderer.clear();
      renderer.render(targetScene, camera);
    } finally {
      targetScene.overrideMaterial = prevOverride;
      renderer.setClearColor(prevClear, prevAlpha);
      renderer.setRenderTarget(prevTarget);
    }
  }

  function setup() {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: false,
      powerPreference: mobile ? 'low-power' : 'high-performance', preserveDrawingBuffer: true });
    if (!renderer.extensions.has('EXT_color_buffer_float')) throw new Error('Floating point render targets are unavailable.');
    renderer.setPixelRatio(1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.45;
    tracer = new WebGLPathTracer(renderer);
    denoise = createPhotoDenoiseMaterial(1.45);
    normalOverride = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide });
    tracer.renderDelay = 0;
    tracer.fadeDuration = 0;
    tracer.minSamples = 1;
    tracer.rasterizeScene = false;
    tracer.textureSize.setScalar(mobile ? 512 : 1024);
    tracer.tiles.set(2, mobile ? 3 : 2);
    tracer.bounces = 3;
    tracer.transmissiveBounces = 2;
    tracer.filterGlossyFactor = .45;
  }

  async function render({ scene, camera, practical, excluded, ceilingY }, sceneKey, detailed, signal, progress, ready) {
    if (!tracer) setup();
    signal.throwIfAborted();
    const longEdge = mobile ? (detailed ? 860 : 600) : (detailed ? 1520 : 1040);
    tracer.bounces = detailed ? 4 : 3;
    denoise.uniforms.radius.value = detailed ? 3 : 5;
    denoise.uniforms.sigma.value = detailed ? 1.8 : 2.6;
    denoise.uniforms.colorSigma.value = detailed ? .24 : .36;
    const height = Math.max(1, Math.floor(longEdge / Math.max(1, camera.aspect)));
    const width = Math.max(1, Math.floor(height * camera.aspect));
    renderer.setSize(width, height, false);
    if (sceneKey === builtKey && builtScene) {
      tracer.setCamera(camera);
    } else {
      disposeOwnedScene();
      const built = sceneForTracing(scene, camera, practical, excluded, ceilingY);
      builtScene = built.scene;
      ownedMaterials = built.ownedMaterials;
      ownedGeometries = built.ownedGeometries;
      sky?.dispose();
      sky = built.scene.environment;
      progress('Building the lighting scene…');
      await frame();
      signal.throwIfAborted();
      worker = new PhotoBVHWorker();
      const buildWorker = worker;
      try {
        // The pinned tracer reuses its merged buffers. Layouts can have different vertex counts.
        tracer._generator = new PathTracingSceneGenerator();
        tracer.setBVHWorker(buildWorker);
        await tracer.setSceneAsync(built.scene, camera, {
          onProgress: (value) => progress('Building the lighting scene…', value),
        });
        builtKey = sceneKey;
      } finally {
        buildWorker.dispose();
        worker = undefined;
      }
    }
    signal.throwIfAborted();
    updateGBuffer(builtScene, camera, width, height);

    const limit = mobile ? (detailed ? 36 : 20) : (detailed ? 64 : 28);
    const totalTiles = tracer.tiles.x * tracer.tiles.y;
    const tileStep = 1 / totalTiles;
    const budget = mobile ? 12 : 16;
    tracer.renderToCanvasCallback = (target, viewRenderer, quad) => {
      const previousMaterial = quad.material;
      const autoClear = viewRenderer.autoClear;
      if (tracer.samples >= limit - 1e-3) {
        denoise.uniforms.map.value = target.texture;
        denoise.uniforms.normalMap.value = gbuffer.texture;
        denoise.uniforms.depthMap.value = gbuffer.depthTexture;
        denoise.uniforms.nearFar.value.set(camera.near, camera.far);
        quad.material = denoise;
      }
      viewRenderer.autoClear = false;
      quad.render(viewRenderer);
      quad.material = previousMaterial;
      viewRenderer.autoClear = autoClear;
    };
    let shown = -1;
    let lastSample = 0;
    let advanced = performance.now();
    while (tracer.samples < limit - 1e-3) {
      await frame();
      signal.throwIfAborted();
      if (renderer.getContext().isContextLost()) throw new Error('The photo GPU context was interrupted.');
      const frameStart = performance.now();
      let steps = 0;
      while (tracer.samples < limit - 1e-3) {
        const isFinalTile = tracer.samples + tileStep >= limit - 1e-3;
        const isLastInBatch = steps >= 7 || performance.now() - frameStart >= budget;
        tracer.renderToCanvas = isFinalTile || isLastInBatch;
        tracer.renderSample();
        steps++;
        if (tracer.isCompiling || tracer.renderToCanvas) break;
      }
      const count = Math.min(limit, Math.floor(tracer.samples + 1e-3));
      if (tracer.samples > lastSample) {
        lastSample = tracer.samples;
        advanced = performance.now();
      } else if (performance.now() - advanced > 18_000) {
        throw new Error('The photo shader did not finish compiling.');
      }
      if (count !== shown) {
        shown = count;
        if (count >= 1) ready();
        progress(count ? 'Tracing light · ' + count + ' of ' + limit + ' samples' : 'Compiling the lighting shaders…',
          count ? count / limit : undefined);
      }
    }
    progress('Finishing the photo…', 1);
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Photo encoding failed.')), 'image/jpeg', .95);
    });
  }

  function dispose() {
    worker?.dispose();
    disposeOwnedScene();
    gbuffer?.dispose();
    normalOverride?.dispose();
    sky?.dispose();
    denoise?.dispose();
    // The WebGL path tracer owns textures and buffers on this dedicated context.
    renderer?.dispose();
    renderer?.forceContextLoss();
  }

  return { render, dispose };
}
