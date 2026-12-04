'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { layerOffset, type ModelGeometry, type ModelView, viewAxes } from './project-model-geometry';

interface SceneProps {
  geometry: ModelGeometry;
  view: ModelView;
  stage: number;
  exploded: boolean;
  onReady: () => void;
  onUnavailable: () => void;
}

export default function ProjectModelScene({
  geometry,
  view,
  stage,
  exploded,
  onReady,
  onUnavailable,
}: SceneProps) {
  const container = useRef<HTMLDivElement>(null);
  const input = useRef({ view, stage, exploded });
  const draw = useRef<() => void>(() => {});

  useEffect(() => {
    input.current = { view, stage, exploded };
    draw.current();
  }, [view, stage, exploded]);

  useEffect(() => {
    const host = container.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      onUnavailable();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const light = new THREE.DirectionalLight(0xffe8cb, 2);
    light.position.set(-3, 6, 4);
    scene.add(light, new THREE.HemisphereLight(0xf1efe7, 0x7c7466, 1.7));

    const camera = new THREE.OrthographicCamera();
    camera.near = 0.01;
    camera.far = 20;

    const edgeMaterial = new THREE.LineBasicMaterial({
      color: 0x282b27,
      transparent: true,
      opacity: 0.65,
    });
    const elements = geometry.parts.map((part) => {
      const box = new THREE.BoxGeometry(...part.size);
      const surface = new THREE.MeshStandardMaterial({ color: part.color, roughness: 0.88 });
      const mesh = new THREE.Mesh(box, surface);
      const edges = new THREE.EdgesGeometry(box);
      mesh.add(new THREE.LineSegments(edges, edgeMaterial));
      scene.add(mesh);
      return { mesh, box, surface, edges, part, reveal: Number(part.stage <= input.current.stage) };
    });

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let width = 1;
    let height = 1;
    let spread = input.current.exploded ? 1 : 0;

    function render() {
      frame = 0;
      const current = input.current;
      const target = current.exploded ? 1 : 0;
      spread = motion.matches || Math.abs(target - spread) < 0.003
        ? target
        : THREE.MathUtils.lerp(spread, target, 0.15);

      const span = 0.9 / current.view.zoom;
      const aspect = width / height;
      camera.left = -span * aspect;
      camera.right = span * aspect;
      camera.top = span;
      camera.bottom = -span;
      const { depth } = viewAxes(current.view);
      camera.position.set(...depth).multiplyScalar(4);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();

      let animating = spread !== target;
      elements.forEach((element) => {
        const { mesh, part } = element;
        const visible = Number(part.stage <= current.stage);
        element.reveal = motion.matches || Math.abs(element.reveal - visible) < 0.003
          ? visible
          : THREE.MathUtils.lerp(element.reveal, visible, 0.19);
        animating ||= element.reveal !== visible;
        mesh.visible = element.reveal > 0;
        mesh.scale.y = element.reveal;
        mesh.position.set(
          part.position[0],
          part.position[1] + layerOffset(part.stage, geometry, spread) - (1 - element.reveal) * part.size[1] / 2,
          part.position[2],
        );
      });

      renderer.render(scene, camera);
      if (animating) requestRender();
    }

    function requestRender() {
      if (!frame) frame = requestAnimationFrame(render);
    }

    function resize() {
      width = Math.max(1, host!.clientWidth);
      height = Math.max(1, host!.clientHeight);
      renderer.setSize(width, height);
      requestRender();
    }

    function contextLost(event: Event) {
      event.preventDefault();
      onUnavailable();
    }

    const observer = new ResizeObserver(resize);
    observer.observe(host);
    draw.current = requestRender;
    renderer.domElement.addEventListener('webglcontextlost', contextLost);
    resize();
    onReady();

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      draw.current = () => {};
      elements.forEach(({ box, surface, edges }) => {
        box.dispose();
        surface.dispose();
        edges.dispose();
      });
      edgeMaterial.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', contextLost);
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [geometry, onReady, onUnavailable]);

  return <div ref={container} style={{ position: 'absolute', inset: 0 }} aria-hidden="true" />;
}
