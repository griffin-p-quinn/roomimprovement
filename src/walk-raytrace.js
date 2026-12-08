import * as THREE from 'three';
import { DenoiseMaterial, GradientEquirectTexture, PathTracingSceneGenerator, WebGLPathTracer } from 'three-gpu-pathtracer';
import { GenerateMeshBVHWorker } from 'three-mesh-bvh/worker';

class PhotoBVHWorker extends GenerateMeshBVHWorker {
  getWorker() {
    return new Worker(new URL('assets/walk-bvh-worker.js', document.baseURI), { type: 'module' });
  }
}

function sceneForTracing(source, camera, practical, excluded) {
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
  const worldBounds = new THREE.Box3();
  const search = new THREE.Sphere(camera.position, 5.1);
  source.traverseVisible((object) => {
    if (!object.isMesh || !object.material?.isMeshStandardMaterial) return;
    for (let parent = object; parent; parent = parent.parent) if (excluded.has(parent)) return;
    if (!object.geometry.boundingBox) object.geometry.computeBoundingBox();
    worldBounds.copy(object.geometry.boundingBox).applyMatrix4(object.matrixWorld);
    if (!worldBounds.intersectsSphere(search)) return;
    const original = object.material;
    if (!finishes.has(original)) {
      const finish = original.clone();
      // The real-time walls use baked shading. The still resolves that shading from its lights.
      finish.vertexColors = false;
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
    }
    const copy = new THREE.Mesh(geometry, finishes.get(original));
    copy.matrixAutoUpdate = false;
    copy.matrix.copy(object.matrixWorld);
    scene.add(copy);
  });

  // A broad emitter near the actual room fixture gives soft shadows and bounce light.
  const practicalLight = new THREE.RectAreaLight(practical.color, practical.intensity * 1.7, .63, .47);
  practicalLight.position.copy(practical.position);
  practicalLight.position.y += .14;
  practicalLight.lookAt(practical.position.x, .06, practical.position.z);
  scene.add(practicalLight);
  const fill = new THREE.PointLight('#e5efff', 2.0);
  fill.position.copy(camera.position);
  fill.position.y += .08;
  scene.add(fill);
  return scene;
}

const frame = () => new Promise(requestAnimationFrame);

export function createRayStudio(canvas, mobile) {
  let renderer;
  let tracer;
  let worker;
  let sky;
  let denoise;
  let builtLayout;
  function setup() {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: false,
      powerPreference: mobile ? 'low-power' : 'high-performance', preserveDrawingBuffer: true });
    if (!renderer.extensions.has('EXT_color_buffer_float')) throw new Error('Floating point render targets are unavailable.');
    renderer.setPixelRatio(1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.40;
    tracer = new WebGLPathTracer(renderer);
    denoise = new DenoiseMaterial({ sigma: mobile ? 3.1 : 3.7, threshold: .79, kSigma: 1.85 });
    tracer.renderDelay = 0;
    tracer.fadeDuration = 0;
    tracer.minSamples = 1;
    tracer.rasterizeScene = false;
    tracer.textureSize.setScalar(mobile ? 256 : 512);
    tracer.tiles.set(mobile ? 3 : 2, 3);
    tracer.bounces = mobile ? 3 : 5;
    tracer.transmissiveBounces = 2;
    tracer.filterGlossyFactor = .45;
  }

  async function render({ scene, camera, practical, excluded }, layout, detailed, signal, progress, ready) {
    if (!tracer) setup();
    signal.throwIfAborted();
    const longEdge = mobile ? (detailed ? 720 : 520) : (detailed ? 1440 : 1120);
    tracer.bounces = mobile ? (detailed ? 4 : 3) : 5;
    denoise.sigma = detailed ? 2.1 : 3.1;
    denoise.threshold = detailed ? .65 : .77;
    const height = Math.max(1, Math.floor(longEdge / Math.max(1, camera.aspect)));
    renderer.setSize(Math.max(1, Math.floor(height * camera.aspect)), height, false);
    if (layout === builtLayout) {
      tracer.setCamera(camera);
    } else {
      const studio = sceneForTracing(scene, camera, practical, excluded);
      sky?.dispose();
      sky = studio.environment;
      progress('Building the lighting scene…');
      await frame();
      signal.throwIfAborted();
      worker = new PhotoBVHWorker();
      const buildWorker = worker;
      try {
        // The pinned tracer reuses its merged buffers. Layouts can have different vertex counts.
        tracer._generator = new PathTracingSceneGenerator();
        tracer.setBVHWorker(buildWorker);
        await tracer.setSceneAsync(studio, camera, {
          onProgress: (value) => progress('Building the lighting scene…', value),
        });
        builtLayout = layout;
      } finally {
        buildWorker.dispose();
        worker = undefined;
      }
    }
    signal.throwIfAborted();

    const limit = mobile ? (detailed ? 40 : 20) : (detailed ? 80 : 42);
    tracer.renderToCanvasCallback = (target, viewRenderer, quad) => {
      const previousMaterial = quad.material;
      const autoClear = viewRenderer.autoClear;
      if (tracer.samples >= limit - 1e-4) {
        denoise.map = target.texture;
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
    while (tracer.samples < limit - 1e-4) {
      await frame();
      signal.throwIfAborted();
      if (renderer.getContext().isContextLost()) throw new Error('The photo GPU context was interrupted.');
      tracer.renderSample();
      const count = Math.min(limit, Math.floor(tracer.samples + 1e-4));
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
    sky?.dispose();
    denoise?.dispose();
    // The WebGL path tracer owns textures and buffers on this dedicated context.
    renderer?.dispose();
    renderer?.forceContextLoss();
  }

  return { render, dispose };
}
