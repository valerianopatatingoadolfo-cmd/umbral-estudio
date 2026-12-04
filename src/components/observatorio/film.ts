import * as THREE from "three";
import { buildObservatory } from "./architecture";
import { setOceanTime } from "./coastal-materials";
import { createSunset, createSunsetEnvironment, sunDirection } from "./sunset";
import type { JourneyState } from "./journey";

const vector = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const cameraPath = new THREE.CatmullRomCurve3([
  vector(9, 13.5, -39),
  vector(7, 11.5, -32),
  vector(5.5, 6.9, -22),
  vector(1.7, 2.65, -12.8),
  vector(5.4, 2.2, -9.15),
  vector(9.45, 2.15, -4.8),
  vector(10.2, 2.15, 2.4),
  vector(3.6, 2.55, 9.9),
  vector(4.8, 13.7, 15.5),
  vector(27, 19, -25),
]);

const gazePath = new THREE.CatmullRomCurve3([
  vector(-1.25, 3.7, 0),
  vector(0, 3.2, 0),
  vector(1.2, 2.45, -1.7),
  vector(4.6, 2.25, -7.1),
  vector(7.5, 2.25, -4.6),
  vector(10, 2.25, 0.55),
  vector(7.9, 2.35, 7.4),
  vector(0.6, 2.55, 13),
  vector(0, 2.2, 0),
  vector(-0.75, 3.7, 0),
]);

export function playObservatory(host: HTMLElement, state: JourneyState, ready: () => void, unavailable: () => void) {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: false, antialias: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }

  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2("#87929a", 0.0058);
  const sky = createSunset();
  sky.renderOrder = -100;
  const environment = createSunsetEnvironment(renderer);
  scene.environment = environment?.texture ?? null;
  scene.environmentIntensity = 0.69;

  const sun = new THREE.DirectionalLight("#ffd1a1", 4.2);
  sun.position.copy(sunDirection).multiplyScalar(44);
  sun.castShadow = true;
  const mapSize = host.clientWidth < 720 ? 1024 : 2048;
  sun.shadow.mapSize.set(mapSize, mapSize);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 24, bottom: -24, near: 1, far: 99 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.035;
  sun.shadow.radius = 2.5;

  const model = buildObservatory();
  model.root.scale.y = 0.88;
  scene.add(model.root, sky, sun, new THREE.HemisphereLight("#c6dafb", "#8c7058", 0.70));
  const bounce = new THREE.DirectionalLight("#e7d1bb", 0.42);
  bounce.position.set(-15, 7, 17);
  scene.add(bounce);
  for (const [x, z] of [[9.55, -3.6], [10.25, 2.7]] as const) {
    const galleryLight = new THREE.PointLight("#ffd0a0", 15, 7.3, 2);
    galleryLight.position.set(x, 3.78, z);
    scene.add(galleryLight);
  }

  host.appendChild(canvas);

  const camera = new THREE.PerspectiveCamera(47, 1, 0.13, 180);
  const desiredPosition = new THREE.Vector3();
  const desiredFocus = new THREE.Vector3();
  const focus = gazePath.getPoint(0);
  let visible = true;
  let frame = 0;
  let disposed = false;
  let firstFrame = true;
  let lastTime = 0;
  let progress = state.progress;
  let lastRenderedProgress = -1;
  let lastShadowReveal = -1;
  let lastWaveTime = 0;
  let lastRenderTime = 0;
  let slowFrames = 0;
  let resolutionScale = 1;

  function render(time: number) {
    frame = 0;
    if (disposed || !visible) return;
    if (time - lastRenderTime < 22) {
      frame = requestAnimationFrame(render);
      return;
    }
    const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.25) : 0.016;
    lastTime = time;
    progress = THREE.MathUtils.damp(progress, state.progress, 10, delta);
    const landscape = camera.aspect >= 1;
    if (state.orbit) {
      const radius = landscape ? 37 : 44;
      desiredPosition.set(Math.sin(state.yaw) * radius, 3 + Math.sin(state.tilt) * radius, Math.cos(state.yaw) * radius);
      desiredFocus.set(0, 2.6, 0);
    } else {
      cameraPath.getPoint(progress, desiredPosition);
      gazePath.getPoint(progress, desiredFocus);
      if (!landscape) {
        const wide = 1 + 0.24 * (1 - THREE.MathUtils.smoothstep(progress, 0.23, 0.38) + THREE.MathUtils.smoothstep(progress, 0.85, 0.96));
        desiredPosition.x *= wide;
        desiredPosition.z *= wide;
      }
    }
    const moved = camera.position.distanceToSquared(desiredPosition) > 0.000003 || focus.distanceToSquared(desiredFocus) > 0.000003;
    if (moved && delta > 0.072) slowFrames += 1;
    else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames >= 6 && resolutionScale === 1) {
      resolutionScale = 0.8;
      resize();
    }
    // Keep the water alive while the camera rests without forcing full-rate draws.
    const seaInView = (progress > 0.035 && progress < 0.4) || progress > 0.77 || state.orbit;
    const waveInterval = landscape ? 125 : 165;
    const waveDue = seaInView && time - lastWaveTime > waveInterval;
    if (moved || waveDue || Math.abs(lastRenderedProgress - progress) > 0.00009) {
      const smoothing = 1 - Math.exp(-10 * delta);
      camera.position.lerp(desiredPosition, smoothing);
      focus.lerp(desiredFocus, smoothing);
      camera.lookAt(focus);
      const reveal = THREE.MathUtils.smoothstep(progress, 0.75, 0.96);
      model.roof.position.y = reveal * 5.2;
      model.envelope.position.y = reveal * 1.4;
      model.details.position.y = reveal * 0.46;
      if (Math.abs(lastShadowReveal - reveal) > 0.025 || (lastShadowReveal !== reveal && (reveal === 0 || reveal === 1))) {
        renderer.shadowMap.needsUpdate = true;
        lastShadowReveal = reveal;
      }
      if (time - lastWaveTime > waveInterval) {
        setOceanTime(model.oceanMaterial, time / 1000);
        lastWaveTime = time;
      }
      renderer.render(scene, camera);
      if (firstFrame) {
        firstFrame = false;
        ready();
      }
      lastRenderTime = time;
      lastRenderedProgress = progress;
    }
    frame = requestAnimationFrame(render);
  }

  cameraPath.getPoint(progress, camera.position);
  camera.lookAt(focus);

  function resize() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, width < 720 ? 1.15 : 1.35) * resolutionScale);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = camera.aspect < 1 ? 60 : 46;
    camera.updateProjectionMatrix();
    lastRenderedProgress = -1;
  }
  function onContextLost(event: Event) {
    event.preventDefault();
    dispose();
    unavailable();
  }

  const dimensions = new ResizeObserver(resize);
  dimensions.observe(host);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !frame) {
      lastTime = 0;
      frame = requestAnimationFrame(render);
    }
  });
  observer.observe(host);
  canvas.addEventListener("webglcontextlost", onContextLost);
  resize();
  frame = requestAnimationFrame(render);

  function dispose() {
    if (disposed) return;
    disposed = true;
    observer.disconnect();
    dimensions.disconnect();
    cancelAnimationFrame(frame);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    model.dispose();
    sky.geometry.dispose();
    sky.material.dispose();
    sun.shadow.dispose();
    environment?.dispose();
    renderer.dispose();
    canvas.remove();
  }

  return { dispose };
}
