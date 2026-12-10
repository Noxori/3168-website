import * as THREE from "three";
import { FontLoader, type Font } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

/**
 * Hero scene — "Liquid gold in the void".
 *
 * A gold-leaf 3168 mark hangs in a black room. It assembles out of liquid-gold
 * fragments on load and keeps a ring of them drifting around it like dust in a
 * club beam. Red light bleeds through a cracked plane behind the mark; two
 * warm stage beams rake down from above. The camera pushes in slowly, with a
 * permanent slight dutch angle.
 *
 * Budget: DPR capped, loop paused off screen, half-rate and no post-processing
 * on phones, a single settled frame for reduced-motion users.
 */

export interface HeroSceneHandle {
  /** Choreographed entrance: fragments converge, the mark settles, camera pushes in. */
  intro: () => void;
  /** 0 → 1 through the hero; pulls the camera back and disperses the fragments. */
  setScroll: (progress: number) => void;
  /** Stop / resume the render loop (used when the hero is off screen). */
  setActive: (active: boolean) => void;
  dispose: () => void;
}

export interface HeroSceneOptions {
  reducedMotion: boolean;
  onReady?: () => void;
}

const GOLD_LIGHT = 0xf2d68b;
const RED = 0xff0000;

/* ------------------------------------------------------------------ */
/*  procedural textures                                                */
/* ------------------------------------------------------------------ */

/** Red light bleeding through hairline cracks — drawn once, used additively. */
function crackTexture() {
  const w = 768;
  const h = 384;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, w, h);

  let seed = 3168;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  const branch = (x: number, y: number, angle: number, len: number, width: number, depth: number) => {
    let cx = x;
    let cy = y;
    let a = angle;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    const steps = Math.max(3, Math.floor(len / 12));
    for (let i = 0; i < steps; i++) {
      a += (rnd() - 0.5) * 0.55;
      cx += Math.cos(a) * 9;
      cy += Math.sin(a) * 9;
      ctx.lineTo(cx, cy);
    }
    ctx.lineCap = "round";
    // wide soft pass, then the hot line — far cheaper than a canvas shadow blur
    ctx.lineWidth = width * 5;
    ctx.strokeStyle = "rgba(255, 26, 16, 0.10)";
    ctx.stroke();
    ctx.lineWidth = width;
    ctx.strokeStyle = `rgba(255, 60, 40, ${0.5 + rnd() * 0.35})`;
    ctx.stroke();
    if (depth > 0) {
      const branches = 2 + Math.floor(rnd() * 2);
      for (let i = 0; i < branches; i++) {
        branch(
          cx - Math.cos(a) * rnd() * len * 0.45,
          cy - Math.sin(a) * rnd() * len * 0.45,
          a + (rnd() - 0.5) * 1.7,
          len * (0.45 + rnd() * 0.2),
          Math.max(0.6, width * 0.55),
          depth - 1,
        );
      }
    }
  };

  // a few primary fractures across the plane
  for (let i = 0; i < 5; i++) {
    branch(rnd() * w, rnd() * h, rnd() * Math.PI * 2, 180 + rnd() * 220, 1.6, 3);
  }
  // hot cores along the widest seam
  for (let i = 0; i < 4; i++) {
    const x = w * 0.2 + rnd() * w * 0.6;
    const y = h * 0.25 + rnd() * h * 0.5;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 26);
    g.addColorStop(0, "rgba(255, 90, 60, 0.3)");
    g.addColorStop(1, "rgba(255, 26, 16, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - 26, y - 26, 52, 52);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function dustSprite() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255, 240, 200, 1)");
  g.addColorStop(0.35, "rgba(214, 175, 55, 0.5)");
  g.addColorStop(1, "rgba(214, 175, 55, 0)");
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

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x000000, 0.045);

  const camera = new THREE.PerspectiveCamera(
    isSmall ? 48 : 36,
    canvas.clientWidth / Math.max(canvas.clientHeight, 1),
    0.1,
    120,
  );

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  /* ------------------------------- lighting -------------------------------- */
  scene.add(new THREE.AmbientLight(0xffffff, 0.02));

  const key = new THREE.SpotLight(0xfff0c8, 190, 40, 0.2, 0.6, 1.4);
  key.position.set(-4.6, 5.4, 7.4);
  key.target.position.set(0, 0, 0);
  scene.add(key, key.target);

  const rim = new THREE.SpotLight(0xff7a4d, 26, 40, 0.7, 1, 1.7);
  rim.position.set(6.5, 2.6, 3.2);
  rim.target.position.set(0.6, 0, 0);
  scene.add(rim, rim.target);

  // a cool fill from the camera side models the metal instead of flooding it
  const fill = new THREE.PointLight(0xdfe6ff, 12, 18, 2);
  fill.position.set(1.8, 1.4, 6.5);
  scene.add(fill);

  const fromBehind = new THREE.PointLight(RED, 22, 22, 2);
  fromBehind.position.set(0.2, 0.2, -3.2);
  scene.add(fromBehind);

  /* ------------------------------- the mark -------------------------------- */
  const markGroup = new THREE.Group();
  markGroup.position.set(isSmall ? 0 : 3.55, isSmall ? 0.62 : 0.7, 0);
  scene.add(markGroup);

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9a93b,
    metalness: 1,
    roughness: 0.28,
    clearcoat: 0.25,
    clearcoatRoughness: 0.3,
    envMapIntensity: 1.0,
    side: THREE.DoubleSide,
  });

  let disposed = false;
  let ready = false;

  const markSize = isSmall ? 1.35 : 1.0;

  new FontLoader().load(
    "/fonts/bebas-neue.typeface.json",
    (font: Font) => {
      if (disposed) return;
      const old = new URLSearchParams(location.search).has("oldsize");
      const geo = new TextGeometry("3168", {
        font,
        size: old ? 2.35 : markSize,
        depth: old ? 0.42 : 0.22,
        curveSegments: old ? 10 : 12,
        bevelEnabled: true,
        bevelThickness: old ? 0.055 : 0.02,
        bevelSize: old ? 0.035 : 0.012,
        bevelSegments: old ? 4 : 2,
      });
      geo.computeVertexNormals();
      geo.center();
      // this typeface is built y-flipped — turn it the right way up, then
      // repair the triangle winding the mirror reverses
      geo.scale(1, -1, 1);
      const idx = geo.getIndex();
      if (idx) {
        for (let i = 0; i < idx.count; i += 3) {
          const b = idx.getX(i + 1);
          idx.setX(i + 1, idx.getX(i + 2));
          idx.setX(i + 2, b);
        }
        idx.needsUpdate = true;
      } else {
        const pos = geo.getAttribute("position");
        for (let i = 0; i < pos.count; i += 3) {
          for (const name of Object.keys(geo.attributes)) {
            const attr = geo.getAttribute(name);
            if (attr.itemSize > 4) continue;
            const a = attr.getX(i + 1);
            const b = attr.getY(i + 1);
            const c = attr.getZ(i + 1);
            attr.setXYZ(i + 1, attr.getX(i + 2), attr.getY(i + 2), attr.getZ(i + 2));
            attr.setXYZ(i + 2, a, b, c);
            attr.needsUpdate = true;
          }
        }
      }
      geo.computeVertexNormals();

      const mark = new THREE.Mesh(geo, goldMat);

      markGroup.add(mark);

      if (opts.reducedMotion) {
        settleFragments();
        renderOnce();
        if (!ready) {
          ready = true;
          opts.onReady?.();
        }
      } else {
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

  /* ------------------------------- cracks ---------------------------------- */
  const crackTex = crackTexture();
  const crackMat = new THREE.MeshBasicMaterial({
    map: crackTex,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const cracks = new THREE.Mesh(new THREE.PlaneGeometry(7, 4), crackMat);
  cracks.position.set(isSmall ? 0 : 1.8, 0.1, -1.2);
  if (!new URLSearchParams(location.search).has("bare")) scene.add(cracks);

  /* ------------------------------ fragments -------------------------------- */
  // liquid gold, scattered at first — it converges on the mark on load
  const fragCount = new URLSearchParams(location.search).has("bare") || new URLSearchParams(location.search).has("nofrag") ? 0 : isSmall ? 48 : 100;
  const fragGeo = new THREE.TetrahedronGeometry(0.075, 0);
  const fragMat = new THREE.MeshStandardMaterial({
    color: 0xd9a93b,
    metalness: 1,
    roughness: 0.28,
    envMapIntensity: 1.2,
    flatShading: true,
  });
  const frags = new THREE.InstancedMesh(fragGeo, fragMat, fragCount);
  frags.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(frags);

  type Frag = {
    radius: number;
    angle: number;
    speed: number;
    y: number;
    bob: number;
    scale: number;
    spin: THREE.Vector3;
    start: THREE.Vector3;
  };

  const fragData: Frag[] = [];
  let s = 90210;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };

  for (let i = 0; i < fragCount; i++) {
    const radius = 1.55 + Math.pow(rnd(), 0.8) * 2.9;
    fragData.push({
      radius,
      angle: rnd() * Math.PI * 2,
      speed: (rnd() - 0.5) * 0.16,
      y: (rnd() - 0.5) * 2.6,
      bob: rnd() * Math.PI * 2,
      scale: 0.32 + rnd() * 1.0,
      spin: new THREE.Vector3(rnd() * 0.1, rnd() * 0.1, rnd() * 0.1),
      start: new THREE.Vector3(
        (rnd() - 0.5) * 16,
        (rnd() - 0.5) * 9,
        (rnd() - 0.5) * 10 - 2,
      ),
    });
  }

  const dummy = new THREE.Object3D();
  const assemble = { value: opts.reducedMotion ? 1 : 0 };

  function fragmentPosition(f: Frag, t: number, out: THREE.Vector3) {
    const angle = f.angle + t * f.speed;
    const radius = f.radius;
    out.set(
      Math.cos(angle) * radius + (isSmall ? 0 : 3.55),
      f.y + Math.sin(t * 0.5 + f.bob) * 0.22,
      Math.sin(angle) * radius * 0.55 + 0.2,
    );
    return out;
  }

  const tmp = new THREE.Vector3();

  function writeFragments(t: number, ease: number) {
    for (let i = 0; i < fragCount; i++) {
      const f = fragData[i];
      fragmentPosition(f, t, tmp);
      if (ease < 1) {
        tmp.lerpVectors(f.start, tmp, ease);
      }
      dummy.position.copy(tmp);
      dummy.rotation.set(t * f.spin.x, t * f.spin.y, t * f.spin.z);
      dummy.scale.setScalar(f.scale * (0.25 + 0.75 * ease));
      dummy.updateMatrix();
      frags.setMatrixAt(i, dummy.matrix);
    }
    frags.instanceMatrix.needsUpdate = true;
  }

  function settleFragments() {
    writeFragments(0, 1);
  }

  /* --------------------------------- dust ---------------------------------- */
  const dustCount = isSmall ? 90 : 200;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  const dustSeed = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (rnd() - 0.5) * 15;
    dustPos[i * 3 + 1] = (rnd() - 0.2) * 8;
    dustPos[i * 3 + 2] = (rnd() - 0.45) * 6;
    dustSeed[i] = rnd();
  }
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      size: 0.05,
      map: dustSprite(),
      color: 0xe8c883,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    }),
  );
  if (!new URLSearchParams(location.search).has("bare")) scene.add(dust);

  /* -------------------------------- beams ---------------------------------- */
  const makeBeam = (from: THREE.Vector3, to: THREE.Vector3, opacity: number) => {
    const dir = new THREE.Vector3().subVectors(to, from);
    const len = dir.length();
    const geo = new THREE.CylinderGeometry(0.05, 1.1, len, 20, 1, true);
    const mat = new THREE.MeshBasicMaterial({
      color: GOLD_LIGHT,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false,
    });
    const beam = new THREE.Mesh(geo, mat);
    beam.position.copy(from).add(dir.clone().multiplyScalar(0.5));
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    beam.renderOrder = 2;
    return beam;
  };
  if (!new URLSearchParams(location.search).has("bare")) scene.add(
    makeBeam(new THREE.Vector3(-2.6, 6.6, 3.4), new THREE.Vector3(1.9, 0.4, 0), isSmall ? 0.008 : 0.01),
    makeBeam(new THREE.Vector3(5.4, 5.6, 3.2), new THREE.Vector3(3.1, 0.4, 0), isSmall ? 0.005 : 0.008),
  );

  /* ------------------------------- composer -------------------------------- */
  const useBloom = !isSmall && !opts.reducedMotion && !new URLSearchParams(location.search).has("nobloom") && !new URLSearchParams(location.search).has("bare");
  let composer: EffectComposer | null = null;
  if (useBloom) {
    composer = new EffectComposer(renderer);
    composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    composer.setSize(canvas.clientWidth, canvas.clientHeight);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(
      new UnrealBloomPass(
        new THREE.Vector2(canvas.clientWidth, canvas.clientHeight),
        0.16,
        0.6,
        1.0,
      ),
    );
  }

  /* ------------------------------- animation ------------------------------- */
  const clock = new THREE.Clock();
  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };
  const scroll = { current: 0, target: 0 };
  const base = { camZ: isSmall ? 9.6 : 9.0, camY: isSmall ? 0.35 : 0.2 };
  let rafId = 0;
  let looping = false;
  let active = true;
  let frame = 0;

  function fit() {
    const aspect = canvas.clientWidth / Math.max(canvas.clientHeight, 1);
    camera.aspect = aspect;
    camera.position.z = base.camZ * (aspect < 1 ? Math.min(1.7, 1 + (1 - aspect) * 1.2) : 1);
    camera.position.y = base.camY;
    camera.updateProjectionMatrix();
  }
  fit();

  function renderFrame() {
    const t = clock.getElapsedTime();

    scroll.current += (scroll.target - scroll.current) * 0.06;
    const p = scroll.current;

    // assemble: 0 → 1 over the first couple of seconds
    if (assemble.value < 1) {
      assemble.value = Math.min(1, assemble.value + 0.012);
    }
    const ease = assemble.value * assemble.value * (3 - 2 * assemble.value);

    // slow camera push, then drift back as the page moves
    const push = Math.sin(t * 0.11) * 0.28 - 0.18;
    camera.position.z = base.camZ * (1 + p * 0.32) + push * (1 - p * 0.6);
    camera.position.y = base.camY + eased.y * 0.22 + p * 0.7;
    camera.position.x = eased.x * 0.4;
    camera.lookAt(isSmall ? 0 : 2.3, 0.05 + p * 0.35, 0);
    camera.rotation.z = -0.05 - p * 0.025; // permanent slight dutch angle

    // the mark turns a few degrees; fragments orbit and separate on scroll
    markGroup.rotation.y = Math.sin(t * 0.18) * 0.07 + eased.x * 0.05 + p * 0.28;
    markGroup.rotation.x = -eased.y * 0.03 + p * 0.04;
    markGroup.position.y = (isSmall ? 0.55 : 0.1) - p * 0.5;

    const fragScale = 1 + p * 0.35;
    frags.scale.setScalar(fragScale);
    frags.rotation.y = t * 0.012;
    writeFragments(t, ease);

    // red light breathes through the cracks
    crackMat.opacity = 0.34 + Math.sin(t * 0.9) * 0.1 + Math.sin(t * 2.3) * 0.03;
    fromBehind.intensity = 18 + Math.sin(t * 0.9) * 5;
    key.intensity = 180 + Math.sin(t * 0.45) * 10;

    const attr = dustGeo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < dustCount; i++) {
      const y = dustPos[i * 3 + 1] + 0.0035 + dustSeed[i] * 0.002;
      dustPos[i * 3 + 1] = y > 7 ? -2.2 : y;
      attr.array[i * 3 + 1] = dustPos[i * 3 + 1];
    }
    attr.needsUpdate = true;

    if (composer) composer.render();
    else renderer.render(scene, camera);
  }

  function loop() {
    if (disposed) return;
    frame++;
    // half rate everywhere: this scene is still, and 30fps keeps phones cool
    if (frame % 2 === 0) {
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
    writeFragments(0, 1);
    renderer.render(scene, camera);
  }

  const onPointerMove = (e: PointerEvent) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    eased.x += (pointer.x - eased.x) * 0.06;
    eased.y += (pointer.y - eased.y) * 0.06;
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
      assemble.value = 0;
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
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.InstancedMesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });
      crackTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      composer?.dispose();
      renderer.dispose();
    },
  };
}
