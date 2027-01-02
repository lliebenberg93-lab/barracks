import * as THREE from 'three';
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { Station } from './stations';

const SECONDS = 1.1; // how long the camera takes to get there

// Moves the camera to a station and back again
export function createFocus(camera: THREE.PerspectiveCamera, controls: OrbitControls) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Where the visitor was before they clicked
  const homePosition = new THREE.Vector3();
  const homeTarget = new THREE.Vector3();

  // The current move: from A to B. "shift" makes room for the panel, 0 = none, 1 = full
  const from = { position: new THREE.Vector3(), target: new THREE.Vector3(), shift: 0 };
  const to = { position: new THREE.Vector3(), target: new THREE.Vector3(), shift: 0 };
  const target = new THREE.Vector3(); // what the camera looks at right now
  let shift = 0;
  let progress = 1;
  let away = false; // true from the click until the camera is back home

  function start() {
    from.position.copy(camera.position);
    from.target.copy(target);
    from.shift = shift;
    progress = reduceMotion.matches ? 1 : 0;
  }

  function goTo(station: Station) {
    if (!away) {
      homePosition.copy(camera.position);
      homeTarget.copy(controls.target);
      target.copy(controls.target);
      controls.enabled = false; // no dragging while a panel is open
      away = true;
    }
    to.position.fromArray(station.view.from);
    to.target.fromArray(station.view.at);
    to.shift = 1;
    // Narrow screens see less from side to side, so stand further back
    if (camera.aspect < 1) to.position.sub(to.target).multiplyScalar(1.5).add(to.target);
    start();
  }

  function goBack() {
    if (!away) return;
    to.position.copy(homePosition);
    to.target.copy(homeTarget);
    to.shift = 0;
    start();
  }

  // Slide the picture away from the panel: left on wide screens, up on phones
  function makeRoom() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const phone = width <= 700;
    const x = phone ? 0 : 210 * shift;
    const y = phone ? height * 0.275 * shift : 0;
    camera.setViewOffset(width, height, x, y, width, height);
  }

  // Call once per frame. Returns true while it is in charge of the camera.
  function update(seconds: number): boolean {
    if (!away) return false;
    progress = Math.min(1, progress + seconds / SECONDS);
    const ease = progress * progress * (3 - 2 * progress); // slow start, slow stop
    camera.position.lerpVectors(from.position, to.position, ease);
    target.lerpVectors(from.target, to.target, ease);
    shift = THREE.MathUtils.lerp(from.shift, to.shift, ease);
    camera.lookAt(target);
    makeRoom();

    if (progress === 1 && to.shift === 0) { // back home
      away = false;
      camera.clearViewOffset();
      controls.enabled = true;
    }
    return away;
  }

  return { goTo, goBack, update };
}
