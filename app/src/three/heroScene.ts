import * as THREE from "three";
import { FontLoader, type Font } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

/**
 * The mark in the room.
 *
 * One gold 3168 object, lit by a single raking key, sitting still in a dark
 * room over the concrete wall behind it. It assembles once when the page opens
 * and then holds — no drift, no debris, no camera move. The loop stops as soon
 * as it settles, so the hero costs nothing while you read.
 */

export interface HeroSceneHandle {
  intro: () => void;
  setScroll: (progress: number) => void;
  setActive: (active: boolean) => void;
  dispose: () => void;
}

export interface HeroSceneOptions {
  reducedMotion: boolean;
  onReady?: () => void;
}

export function createHeroScene(
  canvas: HTMLCanvasElement,
  opts: HeroSceneOptions,
): HeroSceneHandle {
  const isSmall = window.innerWidth < 768;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isSmall,
    alpha: true,
    powerPreference: "high-performance",
    stencil: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    isSmall ? 44 : 34,
    canvas.clientWidth / Math.max(canvas.clientHeight, 1),
    0.1,
    60,
  );

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  /* lighting: one warm key from the upper left, a whisper of red behind */
  scene.add(new THREE.AmbientLight(0xffffff, 0.05));

  const key = new THREE.SpotLight(0xfff0c8, 55, 30, 0.42, 0.85, 1.5);
  key.position.set(-3.2, 3.4, 6.2);
  key.target.position.set(0, 0, 0);
  scene.add(key, key.target);

  const rim = new THREE.PointLight(0xff2a18, 6, 14, 2);
  rim.position.set(0.6, 0.2, -1.8);
  scene.add(rim);

  /* the mark */
  const group = new THREE.Group();
  scene.add(group);

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9b45c,
    metalness: 1,
    roughness: 0.3,
    clearcoat: 0.3,
    clearcoatRoughness: 0.25,
    envMapIntensity: 1.35,
    side: THREE.DoubleSide,
  });

  let disposed = false;
  let ready = false;
  let mark: THREE.Mesh | null = null;

  const fit = () => {
    const aspect = canvas.clientWidth / Math.max(canvas.clientHeight, 1);
    camera.aspect = aspect;
    camera.position.set(0, 0.15, isSmall ? 7.4 : 6.4 * (aspect < 1 ? 1.25 : 1));
    camera.lookAt(0, 0.05, 0);
    camera.rotation.z = -0.045;
    camera.updateProjectionMatrix();
  };
  fit();

  new FontLoader().load(
    "/fonts/bebas-neue.typeface.json",
    (font: Font) => {
      if (disposed) return;
      const geo = new TextGeometry("3168", {
        font,
        size: isSmall ? 1.25 : 1.15,
        depth: 0.2,
        curveSegments: 10,
        bevelEnabled: true,
        bevelThickness: 0.022,
        bevelSize: 0.016,
        bevelSegments: 2,
      });
      geo.center();
      // this typeface is built y-flipped: mirror it back and repair the winding
      geo.scale(1, -1, 1);
      const idx = geo.getIndex();
      if (idx) {
        for (let i = 0; i < idx.count; i += 3) {
          const b = idx.getX(i + 1);
          idx.setX(i + 1, idx.getX(i + 2));
          idx.setX(i + 2, b);
        }
        idx.needsUpdate = true;
      }
      geo.computeVertexNormals();

      mark = new THREE.Mesh(geo, goldMat);
      mark.position.y = 0.15;
      group.add(mark);

      if (opts.reducedMotion) {
        renderOnce();
        if (!ready) {
          ready = true;
          opts.onReady?.();
        }
      } else {
        // pre-intro pose: sunk and turned a few degrees away
        group.position.y = -0.25;
        group.rotation.y = -0.22;
        startIntro();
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

  /* composer — a restrained bloom on the gold only */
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
        0.06,
        0.45,
        1.0,
      ),
    );
  }

  const draw = () => {
    if (composer) composer.render();
    else renderer.render(scene, camera);
  };

  let rafId = 0;
  let introStart = 0;
  const INTRO_MS = 2200;

  function settle() {
    group.position.y = 0;
    group.rotation.y = 0;
    draw();
  }

  function startIntro() {
    introStart = performance.now();
    const tick = () => {
      if (disposed) return;
      const k = Math.min(1, (performance.now() - introStart) / INTRO_MS);
      const e = 1 - Math.pow(1 - k, 3);
      group.position.y = -0.25 + 0.25 * e;
      group.rotation.y = -0.22 + 0.22 * e;
      draw();
      if (k < 1) rafId = requestAnimationFrame(tick);
      else settle();
    };
    rafId = requestAnimationFrame(tick);
  }

  function renderOnce() {
    draw();
  }

  const onResize = () => {
    const w = canvas.clientWidth;
    const h = Math.max(canvas.clientHeight, 1);
    renderer.setSize(w, h, false);
    composer?.setSize(w, h);
    fit();
    draw();
  };

  window.addEventListener("resize", onResize);

  return {
    intro() {
      if (opts.reducedMotion || disposed) return;
      startIntro();
    },
    setScroll() {
      /* the frame is still: the page moves, the mark does not */
    },
    setActive() {
      /* always on, but it only draws when something changes */
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      scene.traverse(obj => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach(m => m.dispose());
        }
      });
      envTex.dispose();
      pmrem.dispose();
      composer?.dispose();
      renderer.dispose();
    },
  };
}
