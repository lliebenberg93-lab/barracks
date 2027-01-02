import * as THREE from 'three';
import { stations, type Station } from './stations';

const GLOW = new THREE.Color(0x07303d); // colour added to a station under the mouse

export function createHover(
  camera: THREE.Camera,
  canvas: HTMLCanvasElement,
  model: THREE.Object3D,
  onClick: (station: Station) => void,
) {
  const byName = new Map(stations.map((station) => [station.object, station]));
  const glowing = new Map<Station, THREE.MeshStandardMaterial[]>();

  // Stations share materials in the model, so give each station its own copies.
  // Otherwise lighting up the oven would light up everything made of steel.
  for (const station of stations) {
    const materials: THREE.MeshStandardMaterial[] = [];
    const object = model.getObjectByName(station.object);
    if (!object) console.warn(`Station not found in the model: ${station.object}`);
    object?.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      const copy = child.material.clone() as THREE.MeshStandardMaterial;
      child.material = copy;
      if (copy.emissive.getHex() === 0) materials.push(copy); // neon parts already glow
    });
    glowing.set(station, materials);
  }

  const label = document.createElement('div');
  label.className = 'station-label';
  document.body.appendChild(label);

  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let active = false; // is the mouse over the scene, with no button pressed?
  let current: Station | undefined;
  let pressX = 0; // where the button went down, to tell a click from a drag
  let pressY = 0;

  // Three.js wants the mouse position from -1 to 1 on both axes
  function setMouse(event: PointerEvent) {
    mouse.set((event.clientX / window.innerWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1);
  }

  canvas.addEventListener('pointermove', (event) => {
    active = event.pointerType === 'mouse' && event.buttons === 0;
    setMouse(event);
    label.style.transform = `translate(${event.clientX + 16}px, ${event.clientY + 16}px)`;
  });
  canvas.addEventListener('pointerdown', (event) => {
    active = false;
    pressX = event.clientX;
    pressY = event.clientY;
  });
  canvas.addEventListener('pointerup', (event) => {
    const moved = Math.hypot(event.clientX - pressX, event.clientY - pressY);
    if (event.button !== 0 || moved > 6) return; // that was a drag
    setMouse(event);
    const station = findStation();
    if (station) onClick(station);
  });
  canvas.addEventListener('pointerleave', () => { active = false; });

  // Which station is the first thing the ray hits?
  function findStation(): Station | undefined {
    raycaster.setFromCamera(mouse, camera);
    for (const hit of raycaster.intersectObject(model, true)) {
      let object: THREE.Object3D | null = hit.object;
      let ignore = false;
      let found: Station | undefined;
      while (object) {
        if (!object.visible) { // the ray also hits hidden things, such as the courier before an order
          ignore = true;
          found = undefined;
          break;
        }
        found ??= byName.get(object.name);
        if (object.name.startsWith('anim_')) ignore = true; // moving pieces don't block the mouse
        object = object.parent;
      }
      if (found) return found;
      if (!ignore) return undefined; // something else is in front
    }
    return undefined;
  }

  // Call once per frame
  return function updateHover() {
    const next = active ? findStation() : undefined;
    if (next === current) return;
    if (current) glowing.get(current)?.forEach((material) => material.emissive.setHex(0));
    if (next) glowing.get(next)?.forEach((material) => material.emissive.copy(GLOW));
    current = next;
    canvas.style.cursor = next ? 'pointer' : '';
    label.style.display = next ? 'block' : 'none';
    label.innerHTML = next ? `<strong>${next.label}</strong><br>${next.concept}` : '';
  };
}
