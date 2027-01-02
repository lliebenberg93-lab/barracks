import * as THREE from 'three';
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { View } from './stations';

const SECONDS = 1.1; // how long the camera takes to get there

// Moves the camera to a station and back again
export function createFocus(camera: THREE.PerspectiveCamera, controls: OrbitControls) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Where the visitor was before they clicked
  const homePosition = new THREE.Vector3();
  const homeTarget = new THREE.Vector3();

  // The current move: from A to B. "shift" slides the picture to make room for text, in pixels
  const from = { position: new THREE.Vector3(), target: new THREE.Vector3(), shift: new THREE.Vector2() };
  const to = { position: new THREE.Vector3(), target: new THREE.Vector3(), shift: new THREE.Vector2() };
  const target = new THREE.Vector3(); // what the camera looks at right now
  const shift = new THREE.Vector2();
  let progress = 1;
  let away = false; // true from the click until the camera is back home
  let returning = false;

  function start() {
    from.position.copy(camera.position);
    from.target.copy(target);
    from.shift.copy(shift);
    progress = reduceMotion.matches ? 1 : 0;
  }

  // "room" says what text will be next to the picture
  function goTo(view: View, room: 'panel' | 'bubble') {
    if (!away) {
      homePosition.copy(camera.position);
      homeTarget.copy(controls.target);
      target.copy(controls.target);
      controls.enabled = false; // no dragging while the camera is busy
      away = true;
    }
    to.position.fromArray(view.from);
    to.target.fromArray(view.at);
    returning = false;
    const phone = window.innerWidth <= 700;
    if (phone) to.shift.set(0, window.innerHeight * (room === 'panel' ? 0.275 : 0.2));
    else to.shift.set(room === 'panel' ? 210 : 0, 0);
    // Narrow screens see less from side to side, so stand further back
    if (camera.aspect < 1) to.position.sub(to.target).multiplyScalar(1.5).add(to.target);
    start();
  }

  function goBack() {
    if (!away) return;
    to.position.copy(homePosition);
    to.target.copy(homeTarget);
    to.shift.set(0, 0);
    returning = true;
    start();
  }

  // Call once per frame. Returns true while it is in charge of the camera.
  function update(seconds: number): boolean {
    if (!away) return false;
    progress = Math.min(1, progress + seconds / SECONDS);
    const ease = progress * progress * (3 - 2 * progress); // slow start, slow stop
    camera.position.lerpVectors(from.position, to.position, ease);
    target.lerpVectors(from.target, to.target, ease);
    shift.lerpVectors(from.shift, to.shift, ease);
    camera.lookAt(target);
    camera.setViewOffset(window.innerWidth, window.innerHeight, shift.x, shift.y, window.innerWidth, window.innerHeight);

    if (progress === 1 && returning) { // back home
      away = false;
      camera.clearViewOffset();
      controls.enabled = true;
    }
    return away;
  }

  return { goTo, goBack, update };
}
