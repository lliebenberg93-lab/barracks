import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createPuddles } from './wetRoad';
import { createHover } from './hover';
import { createPanel } from './panel';
import { createFocus } from './focus';
import { createParts, type Parts } from './parts';
import { createStory } from './story';
import type { Station } from './stations';
import './style.css';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05060d);

// Camera on the +Z side looking in through the open wall
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(-4, 3.8, 12);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // cap for mobile performance
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Orbit controls: drag to look around, wheel/pinch to zoom
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.9, 0);               // the point the camera orbits around
controls.enableDamping = true;                   // smooth coasting after you let go
controls.enablePan = false;                      // no sliding sideways out of the room
controls.minDistance = 5;                    // closest zoom
controls.maxDistance = 18;                     // furthest zoom
controls.minPolarAngle = 0.3;                    // can't go straight over the top
controls.maxPolarAngle = Math.PI / 2;            // can't drop below the target's height
controls.minAzimuthAngle = -Math.PI / 3;         // stay on the open-wall side:
controls.maxAzimuthAngle = Math.PI / 3;          //   +/-60 degrees left and right
controls.update();

// Lights: dim blue night fill, cyan from the left, magenta from the right, warm in the kitchen
scene.add(new THREE.HemisphereLight(0x5a78c8, 0x140a1e, 1.2));

const cyanLight = new THREE.DirectionalLight(0x73b2ff, 1.6);
cyanLight.position.set(-6, 6, 7);
scene.add(cyanLight);

const magentaLight = new THREE.DirectionalLight(0xff3380, 1.2);
magentaLight.position.set(7, 5, 3);
scene.add(magentaLight);

const kitchenLight = new THREE.PointLight(0xffcc99, 14, 7);
kitchenLight.position.set(0, 2.9, 0.4);
scene.add(kitchenLight);

const focus = createFocus(camera, controls);
const panel = createPanel(leave, visit);

// Filled in once the model has loaded
let parts: Parts | undefined;
let story: ReturnType<typeof createStory> | undefined;

// Show a station in the side panel
function visit(station: Station) {
  story?.hide();
  parts?.pose(station.object);
  panel.open(station);
  focus.goTo(station.view, 'panel');
}

// Close the side panel
function leave() {
  parts?.reset();
  focus.goBack();
  story?.welcome();
}

function click(station: Station) {
  if (story?.running()) return;
  if (station.object === 'obj_order_window') {
    panel.close();
    story?.openMenu();
  } else {
    visit(station);
  }
}

let hologram: THREE.Object3D | undefined;

let updateHover: (() => void) | undefined;

// Load the Blender truck. BASE_URL keeps the path correct under /barracks/ on GitHub Pages.
const loader = new GLTFLoader();
loader.load(
  `${import.meta.env.BASE_URL}models/truck.glb`,
  (gltf) => {
    scene.add(gltf.scene);
    hologram = gltf.scene.getObjectByName('furn_holo_pizza');
    updateHover = createHover(camera, renderer.domElement, gltf.scene, click);
    parts = createParts(gltf.scene);
    story = createStory(camera, focus, parts, panel.start);
    gltf.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material.name === 'mat_puddle') {
        scene.add(createPuddles(obj));
      }
    });
  },
  undefined,
  (error) => console.error('Failed to load truck.glb', error),
);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

let lastTime = 0;
renderer.setAnimationLoop((time) => {
  const seconds = Math.min((time - lastTime) / 1000, 0.1); // time since the last frame
  lastTime = time;
  if (hologram) hologram.rotation.y = time * 0.0008; // time is in milliseconds
  const cameraSeconds = story?.update(seconds, time / 1000) ?? seconds;
  if (!focus.update(cameraSeconds)) controls.update(); // orbit, unless something else has the camera
  if (!story?.running()) updateHover?.();
  renderer.render(scene, camera);
});