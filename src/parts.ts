import * as THREE from 'three';
import { pizzas, type Pizza } from './pizzas';

// Everything in the kitchen that can move, and how to move it. No timing in here.
const COURIER_STOP = 3.0;   // x where the courier waits
const SHOULDER_HEIGHT = 1.72;
const LOWER_ARM = 0.42;
const UPPER_ARM = 0.46;

export function createParts(model: THREE.Object3D) {
  const get = (name: string) => {
    const object = model.getObjectByName(name);
    if (!object) throw new Error(`Missing from truck.glb: ${name}`);
    return object;
  };

  const crate = get('anim_crate');
  const drone = get('anim_drone');
  const crateBody = crate.children.filter((child) => child !== drone);
  const ticket = get('anim_ticket');
  const fridgeDoor = get('anim_fridge_door');
  const dough = get('anim_dough');
  const pin = get('anim_rolling_pin');
  const raw = get('anim_pizza_raw');
  const baked = get('anim_pizza_baked');
  const toppings = new Map(pizzas.map((pizza) => [pizza, get(pizza.object)]));
  const box = get('anim_box');
  const lid = get('anim_box_lid');
  const courier = get('obj_courier');
  const wheels = [get('obj_courier_wheel_front'), get('obj_courier_wheel_rear')];
  const arrows = get('anim_belt_arrows');
  const armBase = get('anim_arm_base');
  const armLower = get('anim_arm_lower');
  const armUpper = get('anim_arm_upper');
  const armHand = get('anim_arm_hand');

  const fire: THREE.MeshStandardMaterial[] = [];
  get('obj_oven').traverse((child) => {
    if (child instanceof THREE.Mesh && child.material.name === 'mat_neon_orange') fire.push(child.material);
  });
  const fireGlow = fire[0]?.emissiveIntensity ?? 1;

  // Where things rest in the model. Moving one in Blender moves it here too.
  const home = new Map([crate, ticket, pin, box].map((object) => [object, object.position.clone()]));
  const homeOf = (object: THREE.Object3D) => home.get(object)!;
  const armBaseAt = armBase.getWorldPosition(new THREE.Vector3());

  // Place an object by its position in the world, even if it is attached to something
  const scratch = new THREE.Vector3();
  function place(object: THREE.Object3D, x: number, y: number, z: number) {
    scratch.set(x, y, z);
    object.parent?.worldToLocal(scratch);
    object.position.copy(scratch);
  }

  // Point the robot hand at a spot: turn to face it, then bend the shoulder and elbow to reach it
  function reach(x: number, y: number, z: number) {
    const dx = x - armBaseAt.x;
    const dz = z - armBaseAt.z;
    const out = Math.hypot(dx, dz);
    const up = y - SHOULDER_HEIGHT;
    const distance = THREE.MathUtils.clamp(Math.hypot(out, up), 0.1, LOWER_ARM + UPPER_ARM - 0.01);
    const bend = Math.acos(THREE.MathUtils.clamp(
      (LOWER_ARM ** 2 + distance ** 2 - UPPER_ARM ** 2) / (2 * LOWER_ARM * distance), -1, 1));
    const shoulder = Math.atan2(out, up) - bend;
    const upper = Math.atan2(LOWER_ARM * Math.cos(shoulder) - up, out - LOWER_ARM * Math.sin(shoulder));
    armBase.rotation.y = Math.atan2(dx, dz);
    armLower.rotation.x = shoulder;
    armUpper.rotation.x = upper - shoulder;
    armHand.rotation.x = -upper; // keep the hand pointing straight down
  }

  function pizzaAt(x: number, y: number, z: number) {
    raw.position.set(x, y, z);
    baked.position.set(x, y, z);
    for (const topping of toppings.values()) topping.position.set(x, y, z);
  }

  function showPizza(stage: 'none' | 'raw' | 'baked', topping?: Pizza) {
    raw.visible = stage === 'raw';
    baked.visible = stage === 'baked';
    for (const [pizza, object] of toppings) object.visible = stage !== 'none' && pizza === topping;
  }

  function rideTo(x: number) {
    courier.position.x = x;
    for (const wheel of wheels) wheel.rotation.z = -(x - COURIER_STOP) / 0.34;
  }

  // The kitchen at rest: no order, empty rail, courier away
  function reset() {
    for (const [object, position] of home) object.position.copy(position);
    for (const child of crateBody) child.visible = true;
    drone.position.set(0, 0, 0);
    crate.rotation.set(0, 0, 0);
    ticket.visible = dough.visible = box.visible = courier.visible = false;
    ticket.rotation.set(0, 0, 0);
    dough.scale.setScalar(1);
    raw.scale.setScalar(1);
    fridgeDoor.rotation.y = 0;
    lid.rotation.x = 0;
    box.scale.setScalar(1);
    pin.rotation.set(0, 0, 0);
    for (const topping of toppings.values()) topping.scale.setScalar(1);
    showPizza('none');
    courier.scale.setScalar(1);
    rideTo(COURIER_STOP);
    armBase.rotation.y = armLower.rotation.x = armUpper.rotation.x = armHand.rotation.x = 0;
    for (const material of fire) material.emissiveIntensity = fireGlow;
  }

  // For the tour: show a station with its piece in place, so none of them look empty
  function pose(station: string) {
    reset();
    const example = pizzas[1];
    if (station === 'obj_ticket_rail') ticket.visible = true;
    if (station === 'obj_prep_table') { dough.visible = true; dough.position.set(-1.1, 1.55, -0.11); }
    if (station === 'obj_topping_station') { showPizza('raw', example); pizzaAt(0.29, 1.55, -0.11); }
    if (station === 'obj_oven') { showPizza('baked', example); pizzaAt(1.8, 1.55, 0); }
    if (station === 'obj_pass_window') box.visible = true;
    if (station === 'obj_courier') courier.visible = true;
  }

  // Things that never stop: the belt, and the drone hovering by the van
  function idle(time: number, droneIsFree: boolean) {
    arrows.position.x = (time * 0.2) % 0.24;
    if (droneIsFree) crate.position.y = homeOf(crate).y + Math.sin(time * 1.6) * 0.05;
  }

  const heat = (amount: number) => {
    for (const material of fire) material.emissiveIntensity = fireGlow * (1 + amount);
  };

  reset();
  return {
    crate, crateBody, drone, ticket, fridgeDoor, dough, pin, raw, toppings, box, lid, courier,
    homeOf, place, reach, pizzaAt, showPizza, rideTo, reset, pose, idle, heat,
  };
}

export type Parts = ReturnType<typeof createParts>;
