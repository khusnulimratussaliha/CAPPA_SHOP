/* ============================================================
   Cappa Shop — decorative motion
   Slowly drifting ornamental diamonds (belah ketupat) that react
   gently to scroll and pointer movement.

   - Three.js is loaded from a CDN through an import map (no npm).
   - WebGPURenderer uses WebGPU when the browser supports it and
     falls back to WebGL2 automatically.
   - If the renderer cannot start, the canvas is removed and the
     CSS ornament layer keeps the page decorative.
   - prefers-reduced-motion skips the 3D layer entirely.
   ============================================================ */

import * as THREE from 'three';

const canvas = document.getElementById('motion-canvas');
const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canvas && !reduceMotion) {
  init().catch(() => {
    // Graceful degradation: CSS ornaments remain visible.
    if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
  });
}

async function init() {
  const renderer = new THREE.WebGPURenderer({
    canvas,
    antialias: true,
    alpha: true
  });

  await renderer.init();

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 9;

  const group = new THREE.Group();
  scene.add(group);

  const palette = [0xc6a15b, 0xd87355, 0x8b865c, 0xb4522f];
  const shapes = [];

  function addDiamond(radius, x, y, z, color, opacity, flat) {
    const geometry = new THREE.OctahedronGeometry(radius, 0);
    const edges = new THREE.EdgesGeometry(geometry);
    const material = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity
    });
    const lines = new THREE.LineSegments(edges, material);
    lines.position.set(x, y, z);
    if (flat) lines.scale.set(1, 0.62, 1);
    lines.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    lines.userData = {
      baseY: y,
      speed: 0.18 + Math.random() * 0.22,
      spin: (Math.random() * 0.0016 + 0.0004) * (Math.random() > 0.5 ? 1 : -1)
    };
    group.add(lines);
    shapes.push(lines);
    geometry.dispose();
  }

  // Drifting diamond field across the viewport.
  const spots = [
    [-6.4, 2.6, -2.2, 0.9, 0, 0.5],
    [-3.4, 1.2, -1.0, 0.6, 1, 0.42],
    [-1.4, 3.4, -3.2, 0.5, 2, 0.36],
    [1.6, 2.8, -2.0, 1.1, 0, 0.46],
    [4.2, 1.4, -1.4, 0.7, 1, 0.4],
    [6.6, 3.2, -3.0, 0.8, 2, 0.34],
    [-5.2, -1.8, -2.6, 0.8, 1, 0.38],
    [-2.2, -3.0, -1.6, 0.55, 0, 0.4],
    [0.8, -1.6, -2.4, 0.75, 2, 0.36],
    [3.4, -3.2, -1.2, 0.6, 0, 0.44],
    [5.8, -1.2, -2.8, 0.95, 1, 0.34],
    [-7.2, 0.2, -4.0, 1.15, 0, 0.28],
    [2.4, 0.4, -4.4, 1.3, 2, 0.22],
    [-0.6, -0.2, -3.6, 1.0, 1, 0.24]
  ];

  spots.forEach(function (spot, index) {
    addDiamond(spot[3], spot[0], spot[1], spot[2], palette[spot[4]], spot[5], index % 3 === 0);
  });

  // Scroll + pointer input.
  let scrollTarget = 0;
  let scrollCurrent = 0;
  let pointerX = 0;
  let pointerY = 0;

  function readScroll() {
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    scrollTarget = Math.min(1, Math.max(0, window.scrollY / max));
  }

  window.addEventListener('scroll', readScroll, { passive: true });
  window.addEventListener('pointermove', function (event) {
    pointerX = event.clientX / window.innerWidth - 0.5;
    pointerY = event.clientY / window.innerHeight - 0.5;
  }, { passive: true });
  readScroll();

  function resize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  }
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();

  function animate() {
    if (document.hidden) return;

    const time = clock.getElapsedTime();
    scrollCurrent += (scrollTarget - scrollCurrent) * 0.035;

    group.rotation.y = scrollCurrent * 0.85 + pointerX * 0.07;
    group.rotation.x = pointerY * 0.05;
    group.position.y = scrollCurrent * 2.1 - 0.35;

    for (let i = 0; i < shapes.length; i++) {
      const shape = shapes[i];
      shape.rotation.x += shape.userData.spin;
      shape.rotation.y += shape.userData.spin * 0.7;
      shape.position.y = shape.userData.baseY + Math.sin(time * shape.userData.speed + i) * 0.28;
    }

    renderer.render(scene, camera);
  }

  renderer.setAnimationLoop(animate);
}
