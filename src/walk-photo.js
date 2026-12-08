import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { photoPbrMaps, surfaceKindForMap } from './walk-pbr.js';

const envCache = new WeakMap();

function studioEnv(renderer) {
  if (envCache.has(renderer)) return envCache.get(renderer);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const target = pmrem.fromScene(envScene, .04);
  envScene.traverse((o) => {
    o.geometry?.dispose?.();
    if (Array.isArray(o.material)) o.material.forEach((m) => m?.dispose?.());
    else o.material?.dispose?.();
  });
  pmrem.dispose();
  envCache.set(renderer, target.texture);
  return target.texture;
}

function photoSize(aspect, mobile) {
  const longEdge = mobile ? 960 : 1600;
  const pixelLimit = mobile ? 620_000 : 1_440_000;
  const height = Math.floor(Math.min(longEdge, longEdge / aspect, Math.sqrt(pixelLimit / aspect)));
  return [Math.max(1, Math.round(height * aspect)), Math.max(1, height)];
}

async function toJpeg(pixels, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  const image = context.createImageData(width, height);
  const stride = width * 4;
  // WebGL reads the bottom row first.
  for (let row = 0; row < height; row++) {
    const start = (height - 1 - row) * stride;
    image.data.set(pixels.subarray(start, start + stride), row * stride);
  }
  context.putImageData(image, 0, 0);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Photo encoding failed')), 'image/jpeg', .94);
  });
}

function photoPass(target, camera, width, height, mobile, exposure) {
  return new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      beauty: { value: target.texture },
      toneMappingExposure: { value: exposure },
      depthMap: { value: target.depthTexture },
      pixel: { value: new THREE.Vector2(1 / width, 1 / height) },
      nearFar: { value: new THREE.Vector2(camera.near, camera.far) },
      viewScale: { value: new THREE.Vector2(1 / camera.projectionMatrix.elements[0], 1 / camera.projectionMatrix.elements[5]) },
    },
    defines: { AO_SAMPLES: mobile ? 10 : 16 },
    vertexShader: `
      varying vec2 texCoord;
      void main() {
        texCoord = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D beauty;
      uniform sampler2D depthMap;
      uniform vec2 pixel;
      uniform vec2 nearFar;
      uniform vec2 viewScale;
      varying vec2 texCoord;

      #include <tonemapping_pars_fragment>

      vec3 viewPosition(vec2 uv) {
        float depth = texture2D(depthMap, uv).r;
        float z = nearFar.x * nearFar.y / (nearFar.y - depth * (nearFar.y - nearFar.x));
        return vec3((uv * 2.0 - 1.0) * viewScale * z, -z);
      }

      void main() {
        vec3 baseColor = texture2D(beauty, texCoord).rgb;
        vec3 blur4 = (
          texture2D(beauty, texCoord + vec2(pixel.x, 0.0)).rgb +
          texture2D(beauty, texCoord - vec2(pixel.x, 0.0)).rgb +
          texture2D(beauty, texCoord + vec2(0.0, pixel.y)).rgb +
          texture2D(beauty, texCoord - vec2(0.0, pixel.y)).rgb
        ) * 0.25;
        vec3 sharpBase = max(baseColor + (baseColor - blur4) * 0.16, vec3(0.0));
        vec3 bouncedColor = vec3(0.0);
        vec3 position = viewPosition(texCoord);
        vec3 dx = dFdx(position);
        vec3 dy = dFdy(position);
        float occlusion = 0.0;
        if (-position.z < nearFar.y - 0.1) {
          vec3 normal = normalize(cross(dx, dy));
          vec2 radius = clamp(0.32 / (2.0 * viewScale * -position.z), pixel * 2.0, pixel * 34.0);
          float rotation = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
          for (int i = 0; i < AO_SAMPLES; i++) {
            float angle = rotation + float(i) * 2.3999632;
            vec2 offset = radius * vec2(cos(angle), sin(angle)) * sqrt((float(i) + 0.5) / float(AO_SAMPLES));
            vec3 difference = viewPosition(texCoord + offset) - position;
            float distance = max(length(difference), 0.0001);
            float weight = (1.0 - smoothstep(0.04, 0.32, distance)) * smoothstep(0.003, 0.025, distance);
            float facing = max(dot(normal, difference / distance) - 0.16, 0.0) * weight;
            occlusion += facing;
            bouncedColor += texture2D(beauty, texCoord + offset).rgb * facing;
          }
        }
        vec3 color = sharpBase * (1.0 - clamp(occlusion * 2.2 / float(AO_SAMPLES), 0.0, 0.32));
        color += min(bouncedColor, vec3(float(AO_SAMPLES))) * sharpBase * (0.30 / float(AO_SAMPLES));
        gl_FragColor = sRGBTransferOETF(vec4(ACESFilmicToneMapping(color), 1.0));
      }
    `,
  });
}

export async function renderWalkPhoto(renderer, scene, camera, practical, mobile) {
  const [width, height] = photoSize(camera.aspect, mobile);
  const hdr = renderer.extensions.has('EXT_color_buffer_float');
  const beauty = new THREE.WebGLRenderTarget(width, height, {
    type: hdr ? THREE.HalfFloatType : THREE.UnsignedByteType,
    depthTexture: new THREE.DepthTexture(width, height, THREE.UnsignedIntType),
  });
  const output = new THREE.WebGLRenderTarget(width, height, { depthBuffer: false });
  const material = photoPass(beauty, camera, width, height, mobile, renderer.toneMappingExposure * 1.08);
  const geometry = new THREE.PlaneGeometry(2, 2);
  const quad = new THREE.Mesh(geometry, material);
  quad.frustumCulled = false;
  const processingScene = new THREE.Scene().add(quad);

  // Studio ceiling key + subtle cool daylight fill + IBL reflections for realistic PBR response.
  const key = new THREE.SpotLight(practical.color, practical.intensity * .88, 7.5, 1.12, .85, 2);
  key.position.set(practical.position.x, Math.min(practical.position.y + .45, 2.24), practical.position.z);
  key.target.position.set(practical.position.x, -.10, practical.position.z);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(mobile ? 1024 : 2048);
  key.shadow.radius = 2.5;
  key.shadow.camera.near = .12;
  key.shadow.camera.far = 7.5;
  key.shadow.bias = -.0002;
  key.shadow.normalBias = .015;
  const daylightFill = new THREE.DirectionalLight('#d8e8f8', .34);
  daylightFill.position.set(-2.8, 3.6, -4.5);

  const affectedMeshes = [];
  const pbrMaterials = new Map();
  scene.traverseVisible((object) => {
    if (!object.isMesh || !object.material?.isMeshStandardMaterial) return;
    const original = object.material;
    affectedMeshes.push([object, original, object.castShadow, object.receiveShadow]);
    const kind = surfaceKindForMap(original.map);
    const pbr = kind ? photoPbrMaps(original.map, kind) : null;
    const relief = original.map?.userData.photoBump;
    if (pbr) {
      if (!pbrMaterials.has(original)) {
        const copy = original.clone();
        copy.onBeforeCompile = original.onBeforeCompile;
        copy.normalMap = pbr.normalMap;
        copy.normalScale = new THREE.Vector2(1, 1);
        copy.bumpMap = null;
        copy.roughnessMap = pbr.roughnessMap;
        copy.roughness = 1.0;
        copy.envMapIntensity = kind === 'ceramic' || kind === 'stone' ? 1.15 : kind === 'floor' ? .95 : .65;
        pbrMaterials.set(original, copy);
      }
      object.material = pbrMaterials.get(original);
    } else if (relief && !original.bumpMap) {
      if (!pbrMaterials.has(original)) {
        const copy = original.clone();
        copy.onBeforeCompile = original.onBeforeCompile;
        copy.bumpMap = original.map;
        copy.bumpScale = relief;
        pbrMaterials.set(original, copy);
      }
      object.material = pbrMaterials.get(original);
    }
    object.castShadow = object.receiveShadow = true;
  });

  const previousIntensity = practical.intensity;
  const previousEnv = scene.environment;
  const previousEnvIntensity = scene.environmentIntensity;
  const previousTarget = renderer.getRenderTarget();
  const previousShadows = renderer.shadowMap.enabled;
  const previousShadowType = renderer.shadowMap.type;
  const pixels = new Uint8Array(width * height * 4);
  let readPixels;
  try {
    // Restore live state before waiting on the GPU or the JPEG encoder.
    try {
      scene.environment = studioEnv(renderer);
      scene.environmentIntensity = .48;
      scene.add(key, key.target, daylightFill);
      practical.intensity *= .46;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setRenderTarget(beauty);
      renderer.render(scene, camera);
      renderer.setRenderTarget(output);
      renderer.render(processingScene, new THREE.Camera());
      renderer.setRenderTarget(previousTarget);
      readPixels = renderer.readRenderTargetPixelsAsync(output, 0, 0, width, height, pixels);
    } finally {
      renderer.setRenderTarget(previousTarget);
      renderer.shadowMap.enabled = previousShadows;
      renderer.shadowMap.type = previousShadowType;
      practical.intensity = previousIntensity;
      scene.environment = previousEnv;
      scene.environmentIntensity = previousEnvIntensity;
      scene.remove(key, key.target, daylightFill);
      for (const [object, original, castShadow, receiveShadow] of affectedMeshes) {
        object.material = original;
        object.castShadow = castShadow;
        object.receiveShadow = receiveShadow;
      }
    }
    await readPixels;
    if (renderer.getContext().isContextLost()) throw new Error('Photo renderer lost its WebGL context');
    return await toJpeg(pixels, width, height);
  } finally {
    for (const copy of pbrMaterials.values()) copy.dispose();
    key.shadow.dispose();
    beauty.dispose();
    output.dispose();
    geometry.dispose();
    material.dispose();
  }
}
