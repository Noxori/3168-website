import * as THREE from "three";
import { FontLoader, type Font } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

/**
 * Hero scene — "The Slab".
 *
 * One cast-concrete panel floating in a black room. The gold-leaf 3168 mark is
 * set into its face; a warm key rakes across from the left, a cold rim answers
 * from the right, a red glow bleeds from behind. The floor is polished enough
 * to hold the panel's reflection.
 *
 * Budget: DPR capped, loop paused off screen, half-rate on phones, a single
 * static frame for reduced-motion users, and no post-processing on phones.
 */

export interface HeroSceneHandle {
  /** Choreographed entrance: the panel rises out of the dark, the mark settles. */
  intro: () => void;
  /** 0 → 1 through the hero; drives the camera dolly and the panel's turn. */
  setScroll: (progress: number) => void;
  /** Stop / resume the render loop (used when the hero is off screen). */
  setActive: (active: boolean) => void;
  dispose: () => void;
}

export interface HeroSceneOptions {
  reducedMotion: boolean;
  onReady?: () => void;
}

const GOLD = 0xd9b45c;
const GOLD_EARLY = 0xffe2a8;
const RED = 0xff1a10;

/* ------------------------------------------------------------------ */
/*  procedural textures — concrete and gold leaf, no image payload     */
/* ------------------------------------------------------------------ */

function valueNoise(size: number, cells: number[], amplitude: number, seed = 7919) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const grids = cells.map((c, i) => {
    let s = seed + i * 104729;
    const rnd = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    const g = new Float32Array((c + 1) * (c + 1));
    for (let y = 0; y <= c; y++) for (let x = 0; x <= c; x++) g[y * (c + 1) + x] = rnd();
    return { c, g };
  });

  const smooth = (t: number) => t * t * (3 - 2 * t);
  const sample = (c: number, g: Float32Array, x: number, y: number) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const tx = smooth(x - x0);
    const ty = smooth(y - y0);
    const w = c + 1;
    const a = g[y0 * w + x0];
    const b = g[y0 * w + x0 + 1];
    const d = g[(y0 + 1) * w + x0];
    const e = g[(y0 + 1) * w + x0 + 1];
    return (a * (1 - tx) + b * tx) * (1 - ty) + (d * (1 - tx) + e * tx) * ty;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let v = 0;
      let amp = amplitude;
      for (const { c, g } of grids) {
        v += sample(c, g, (x / size) * c, (y / size) * c) * amp;
        amp *= 0.62;
      }
      const n = Math.max(0, Math.min(1, v));
      const shade = 255 * n;
      const i = (y * size + x) * 4;
      data[i] = shade;
      data[i + 1] = shade;
      data[i + 2] = shade;
      data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return { canvas, ctx };
}

function concreteMaps() {
  // fine aggregate, then pitting and form-board lines drawn on top
  const { canvas, ctx } = valueNoise(512, [3, 7, 15, 32], 0.62);
  // flatten the range: cast concrete is a tone, not a pattern
  const flat = ctx.getImageData(0, 0, 512, 512);
  for (let i = 0; i < flat.data.length; i += 4) {
    const v = 132 + (flat.data[i] - 128) * 0.34;
    flat.data[i] = flat.data[i + 1] = flat.data[i + 2] = v;
  }
  ctx.putImageData(flat, 0, 0);
  let s = 3168;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };

  ctx.globalCompositeOperation = "overlay";
  for (let i = 0; i < 6000; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const r = rnd() * 1.4 + 0.15;
    const a = rnd() * 0.18;
    ctx.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // form-board seams — the marks a cast wall keeps
  ctx.globalCompositeOperation = "multiply";
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  for (let i = 1; i < 4; i++) {
    ctx.lineWidth = 1 + (i % 2);
    const y = (512 / 4) * i + (rnd() - 0.5) * 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y + (rnd() - 0.5) * 2);
    ctx.stroke();
  }
  // a hairline break down the panel
  ctx.strokeStyle = "rgba(0,0,0,0.28)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(512 * 0.62, 0);
  ctx.lineTo(512 * 0.6, 512);
  ctx.stroke();
  ctx.globalCompositeOperation = "source-over";

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1.6, 1.2);
  map.anisotropy = 4;
  map.colorSpace = THREE.SRGBColorSpace;

  const rough = new THREE.CanvasTexture(canvas);
  rough.wrapS = rough.wrapT = THREE.RepeatWrapping;
  rough.repeat.set(1.6, 1.2);

  return { map, rough };
}

function dustSprite() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,240,200,1)");
  g.addColorStop(0.35, "rgba(214,180,95,0.5)");
  g.addColorStop(1, "rgba(214,180,95,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ------------------------------------------------------------------ */

export function createHeroScene(
  canvas: HTMLCanvasElement,
  opts: HeroSceneOptions,
): HeroSceneHandle {
  const isSmall = window.innerWidth < 768;
  const dprCap = isSmall ? 1.6 : 2;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isSmall,
    alpha: true,
    powerPreference: "high-performance",
    stencil: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !isSmall;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x000000, 0.035);

  const camera = new THREE.PerspectiveCamera(
    isSmall ? 50 : 34,
    canvas.clientWidth / Math.max(canvas.clientHeight, 1),
    0.1,
    120,
  );

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  /* ------------------------------- lighting -------------------------------- */
  scene.add(new THREE.AmbientLight(0xffffff, 0.04));

  const key = new THREE.SpotLight(GOLD_EARLY, 92, 40, 0.66, 0.9, 1.55);
  key.position.set(-4.4, 5.6, 8.2);
  key.target.position.set(2.4, 0.5, 0);
  key.castShadow = !isSmall;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0015;
  scene.add(key, key.target);

  const rim = new THREE.SpotLight(0xa8bcff, 22, 40, 0.7, 1, 1.6);
  rim.position.set(8.5, 3.2, 2.6);
  rim.target.position.set(2.4, 0.8, 0);
  scene.add(rim, rim.target);

  const backGlow = new THREE.PointLight(RED, 12, 24, 2);
  backGlow.position.set(2.2, 0.4, -2.6);
  scene.add(backGlow);

  // a small warm fill in front of the mark so the leaf always has a highlight
  const fill = new THREE.PointLight(0xffe0b0, isSmall ? 16 : 6, isSmall ? 16 : 12, 2);
  fill.position.set(isSmall ? 0.6 : 1.6, 1.6, 5.4);
  scene.add(fill);

  /* ------------------------------ polished floor --------------------------- */
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.MeshStandardMaterial({
      color: 0x050505,
      metalness: 0.85,
      roughness: 0.28,
      envMapIntensity: 0.35,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.65;
  floor.receiveShadow = !isSmall;
  scene.add(floor);

  /* ------------------------------ concrete panel --------------------------- */
  const { map: concreteMap, rough: concreteRough } = concreteMaps();

  const slabGroup = new THREE.Group();
  // short laptop screens: pull the panel back so the headline keeps its air
  const shortScreen = !isSmall && window.innerHeight < 800;
  const rest = {
    x: isSmall ? 0 : shortScreen ? 3.35 : 2.95,
    y: isSmall ? -0.6 : 0.8,
    ry: isSmall ? -0.12 : -0.38,
    scale: shortScreen ? 0.78 : 1,
  };
  slabGroup.position.set(rest.x, rest.y, 0);
  slabGroup.rotation.y = rest.ry;
  slabGroup.scale.setScalar(rest.scale);
  scene.add(slabGroup);

  const slabW = isSmall ? 5.2 : 4.8;
  const slabH = isSmall ? 6.4 : 3.2;

  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(slabW, slabH, 0.42),
    new THREE.MeshStandardMaterial({
      color: 0x565049,
      map: concreteMap,
      roughnessMap: concreteRough,
      bumpMap: concreteRough,
      bumpScale: 0.012,
      roughness: 0.88,
      metalness: 0.06,
      envMapIntensity: 0.16,
    }),
  );
  slab.castShadow = !isSmall;
  slab.receiveShadow = true;
  slabGroup.add(slab);

  // gold-leaf seam along the bottom edge of the panel
  const seam = new THREE.Mesh(
    new THREE.BoxGeometry(slabW * 0.92, 0.035, 0.015),
    new THREE.MeshPhysicalMaterial({
      color: GOLD,
      metalness: 1,
      roughness: 0.3,
      envMapIntensity: 0.7,
    }),
  );
  seam.position.set(0, -slabH / 2 + 0.55, 0.215);
  slabGroup.add(seam);

  /* ------------------------------- the mark -------------------------------- */
  const markGroup = new THREE.Group();
  markGroup.position.set(0, 0.1, 0.235);
  slabGroup.add(markGroup);

  let disposed = false;
  let ready = false;
  let markLoaded = false;

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8a63a,
    metalness: 1,
    roughness: 0.2,
    clearcoat: 0.3,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.35,
  });

  new FontLoader().load(
    "/fonts/bebas-neue.typeface.json",
    (font: Font) => {
      if (disposed) return;
      const geo = new TextGeometry("3168", {
        font,
        size: isSmall ? 1.5 : 1.65,
        depth: 0.3,
        curveSegments: isSmall ? 6 : 10,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.025,
        bevelSegments: 3,
      });
      geo.center();

      const mark = new THREE.Mesh(geo, goldMat);
      mark.castShadow = !isSmall;
      markGroup.add(mark);

      // the leaf lifts a hair off the wall — a shadow line gives it thickness
      markGroup.traverse((o) => {
        if (o instanceof THREE.Mesh) o.renderOrder = 1;
      });

      markLoaded = true;

      if (opts.reducedMotion) {
        renderOnce();
        if (!ready) {
          ready = true;
          opts.onReady?.();
        }
      } else {
        // pre-intro pose: the mark still sits back against the wall
        markGroup.position.z = 0.235;
        markGroup.rotation.y = -0.5;
        slabGroup.position.y = rest.y - 0.55;
        startLoop();
        if (!ready) {
          ready = true;
          opts.onReady?.();
        }
      }
    },
    undefined,
    () => {
      if (!ready) {
        ready = true;
        opts.onReady?.();
      }
    },
  );

  /* --------------------------------- dust ---------------------------------- */
  const dustCount = isSmall ? 70 : 170;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  const dustSeed = new Float32Array(dustCount);
  let s = 4242;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (rnd() - 0.5) * 14;
    dustPos[i * 3 + 1] = (rnd() - 0.2) * 8;
    dustPos[i * 3 + 2] = (rnd() - 0.4) * 6;
    dustSeed[i] = rnd();
  }
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      size: 0.06,
      map: dustSprite(),
      color: 0xe2c489,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    }),
  );
  scene.add(dust);

  /* ------------------------------- composer -------------------------------- */
  const useBloom = !isSmall && !opts.reducedMotion;
  let composer: EffectComposer | null = null;
  if (useBloom) {
    composer = new EffectComposer(renderer);
    composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    composer.setSize(canvas.clientWidth, canvas.clientHeight);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(
      new UnrealBloomPass(
        new THREE.Vector2(canvas.clientWidth, canvas.clientHeight),
        0.12, // strength: a breath, not a glow-up
        0.55, // radius
        1.15, // threshold: only true specular hits bloom
      ),
    );
  }

  /* ------------------------------- animation ------------------------------- */
  const clock = new THREE.Clock();
  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };
  const scroll = { current: 0, target: 0 };
  const base = { camZ: isSmall ? 7.6 : 10.6, camY: isSmall ? 0.0 : 0.42, lookY: isSmall ? -0.1 : 0.6 };
  let rafId = 0;
  let looping = false;
  let active = true;
  let frame = 0;

  function fit() {
    const aspect = canvas.clientWidth / Math.max(canvas.clientHeight, 1);
    camera.aspect = aspect;
    camera.position.z = base.camZ * (aspect < 1 ? Math.min(1.9, 1 + (1 - aspect) * 1.5) : 1);
    camera.position.y = base.camY;
    camera.updateProjectionMatrix();
  }
  fit();

  function renderFrame() {
    const t = clock.getElapsedTime();

    scroll.current += (scroll.target - scroll.current) * 0.07;
    const p = scroll.current;

    // camera drifts back and up as the page moves
    camera.position.z += (base.camZ * (1 + p * 0.24) - camera.position.z) * 0.06;
    camera.position.y = base.camY + p * 0.9 + eased.y * 0.2;
    camera.position.x = eased.x * 0.5;
    camera.lookAt(rest.x * 0.2, base.lookY + p * 0.45, 0);
    camera.rotation.z = -0.02 - p * 0.02;

    // the panel turns toward the viewer and settles back
    slabGroup.rotation.y = rest.ry + p * 0.24 + eased.x * 0.05;
    slabGroup.rotation.x = 0.02 + p * 0.03 - eased.y * 0.02;
    slabGroup.position.y = rest.y - p * 0.55;

    if (markLoaded) markGroup.position.y = 0.1 + Math.sin(t * 0.5) * 0.008;

    key.intensity = 90 + Math.sin(t * 0.5) * 5;
    backGlow.intensity = 11 + Math.sin(t * 1.05 + 0.6) * 2.4;

    const attr = dustGeo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < dustCount; i++) {
      const y = dustPos[i * 3 + 1] + 0.004 + dustSeed[i] * 0.002;
      dustPos[i * 3 + 1] = y > 7 ? -2.2 : y;
      attr.array[i * 3 + 1] = dustPos[i * 3 + 1];
    }
    attr.needsUpdate = true;
    dust.rotation.y = Math.sin(t * 0.05) * 0.04;

    if (composer) composer.render();
    else renderer.render(scene, camera);
  }

  function loop() {
    if (disposed) return;
    frame++;
    if (isSmall && frame % 2 === 0) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (active) {
      renderFrame();
      rafId = requestAnimationFrame(loop);
    } else {
      looping = false;
    }
  }

  function startLoop() {
    if (looping || disposed || opts.reducedMotion) return;
    looping = true;
    rafId = requestAnimationFrame(loop);
  }

  function renderOnce() {
    renderer.render(scene, camera);
  }

  const onPointerMove = (e: PointerEvent) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    eased.x += (pointer.x - eased.x) * 0.08;
    eased.y += (pointer.y - eased.y) * 0.08;
  };

  const onResize = () => {
    const w = canvas.clientWidth;
    const h = Math.max(canvas.clientHeight, 1);
    renderer.setSize(w, h, false);
    composer?.setSize(w, h);
    fit();
    if (opts.reducedMotion) renderOnce();
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("resize", onResize);

  return {
    intro() {
      if (opts.reducedMotion || disposed) return;
      const t0 = performance.now();
      const ease = (x: number) => 1 - Math.pow(1 - x, 3);
      const dur = 1900;
      const startY = rest.y - 0.55;
      const tick = () => {
        if (disposed) return;
        const k = Math.min(1, (performance.now() - t0) / dur);
        const e = ease(k);
        slabGroup.position.y = startY + (rest.y - startY) * e;
        if (markLoaded) markGroup.rotation.y = -0.5 + 0.5 * e;
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    },
    setScroll(progress: number) {
      scroll.target = Math.max(0, Math.min(1, progress));
      if (opts.reducedMotion) renderOnce();
    },
    setActive(next: boolean) {
      active = next;
      if (next) startLoop();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });
      concreteMap.dispose();
      concreteRough.dispose();
      envTex.dispose();
      pmrem.dispose();
      composer?.dispose();
      renderer.dispose();
    },
  };
}
