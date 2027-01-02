import * as THREE from 'three';
import type { Parts } from './parts';
import type { Pizza } from './pizzas';
import type { View } from './stations';

export type Order = { id: string; time: string; pizza: Pizza };

export type Step = {
  seconds: number;
  view: View;                          // where the camera goes
  point: [number, number, number];     // what the bubble points at
  title: string;
  note: (order: Order) => string;
  table?: (order: Order) => string[][]; // first row is the heading
  play: (t: number, parts: Parts, order: Order) => void; // t = seconds since this step began
};

// 0 before "start", 1 after "end", smooth in between
const during = (t: number, start: number, end: number) => THREE.MathUtils.smoothstep(t, start, end);
const mix = THREE.MathUtils.lerp;

const BELT = 1.55; // height of something resting on the belt

// The drone's route from the van, around the front and in to the fridge
const route = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-3.85, 2.3, -0.35),
  new THREE.Vector3(-4.3, 2.7, 1.4),
  new THREE.Vector3(-3.0, 2.5, 3.0),
  new THREE.Vector3(-0.95, 1.95, 2.4),
  new THREE.Vector3(-0.72, 1.7, 1.1),
  new THREE.Vector3(-1.35, 1.66, 0.42),
  new THREE.Vector3(-2.1, 1.62, 0.32),
]);

// How fast the story plays. 1.4 makes it about 38 seconds long.
export const SPEED = 1.4;

// The story, in order. To make one step last longer, its "play" timings change too.
export const steps: Step[] = [
  {
    seconds: 5,
    view: { from: [-0.6, 2.5, 8.6], at: [0.6, 1.6, 0] },
    point: [-1.5, 2.9, 1.2],
    title: 'Order placed',
    note: () => 'Your click creates an event: a small message that says what happened and when.',
    table: (order) => [['field', 'value'], ['order_id', order.id], ['pizza', `"${order.pizza.messy}"`], ['time', order.time]],
    play(t, parts) { // the courier arrives
      parts.courier.visible = t > 0.9;
      parts.courier.scale.y = during(t, 0.9, 1.2);
      parts.rideTo(mix(-1.9, 3, during(t, 1, 4.2)));
    },
  },
  {
    seconds: 4.5,
    view: { from: [0.5, 2.5, 4], at: [0.35, 2.15, 0] },
    point: [0.15, 2.4, 1.06],
    title: 'Waiting in the queue',
    note: () => '1 order waiting. It is safe here until the kitchen is ready, even in a rush.',
    play(t, parts) { // a ticket drops onto the rail and swings
      parts.ticket.visible = t > 0.9;
      parts.ticket.position.y = parts.homeOf(parts.ticket).y + 0.5 * (1 - during(t, 0.9, 1.4));
      parts.ticket.rotation.x = Math.sin((t - 1.4) * 7) * 0.35 * Math.exp(-Math.max(0, t - 1.4) * 1.6) * during(t, 1.3, 1.5);
    },
  },
  {
    seconds: 9,
    view: { from: [-1.5, 2.4, 5.2], at: [-1.9, 1.75, 0] },
    point: [-1.75, 1.75, -0.3],
    title: 'Stored as it arrived',
    note: () => 'The raw order lands in storage, mistakes and all. It even arrived twice.',
    table: (order) => [['order_id', 'pizza'], [order.id, `"${order.pizza.messy}"`], [order.id, `"${order.pizza.messy}"`]],
    play(t, parts) { // the drone delivers, the fridge opens and closes
      const there = during(t, 0.2, 3.8);
      const back = during(t, 5.9, 8.9);
      route.getPointAt(back > 0 ? 1 - back : there, parts.crate.position);
      const into = during(t, 4, 4.9);
      if (back === 0) {
        parts.crate.position.z -= 0.85 * into;
        parts.crate.position.y -= 0.12 * into;
        parts.drone.position.set(0, 0.12 * into, 0.85 * into); // the drone lets go and stays outside
      } else {
        parts.drone.position.set(0, 0, 0);
      }
      for (const child of parts.crateBody) child.visible = t < 5.3;
      parts.fridgeDoor.rotation.y = -1.75 * (during(t, 3.2, 3.9) - during(t, 5, 5.6));
    },
  },
  {
    seconds: 8,
    view: { from: [-0.7, 2.25, 2.6], at: [-0.85, 1.6, -0.3] },
    point: [-0.85, 1.6, 0.1],
    title: 'Cleaned',
    note: () => 'The name is tidied, the copy is removed, and the pizza gets an item ID.',
    table: (order) => [['', 'before', 'after'], ['pizza', `"${order.pizza.messy}"`, order.pizza.clean], ['copies', '2', '1'], ['item_id', 'none', order.pizza.id]],
    play(t, parts) { // dough rolls out of the fridge, and the pin flattens it
      for (const child of parts.crateBody) child.visible = true;
      parts.fridgeDoor.rotation.y = -1.75 * (during(t, 0, 0.5) - during(t, 1.6, 2.2));
      const out = during(t, 0.5, 1.4);
      const along = during(t, 1.4, 2.4);
      parts.dough.visible = t > 0.45 && t < 5.9;
      parts.dough.position.set(mix(mix(-2.1, -1.55, out), -1.1, along), BELT + Math.sin(out * Math.PI) * 0.12, mix(-0.3, -0.11, out));

      const flat = during(t, 3.4, 5.6);
      parts.dough.scale.set(mix(1, 1.72, flat), mix(1, 0.24, flat), mix(1, 1.72, flat));
      const down = during(t, 2.6, 3.3) - during(t, 5.7, 6.5);
      const roll = Math.sin((t - 3.3) * 5) * 0.17 * during(t, 3.3, 3.6) * (1 - during(t, 5.4, 5.7));
      parts.place(parts.pin, mix(-0.95, -1.1 + roll, down), mix(1.447, mix(1.71, 1.63, flat), down), mix(-0.7, -0.11, down));
      parts.pin.rotation.z = -roll / 0.045;

      parts.showPizza(t >= 5.9 ? 'raw' : 'none'); // flat dough becomes a base with sauce
      parts.pizzaAt(-1.1, BELT, -0.11);
    },
  },
  {
    seconds: 8,
    view: { from: [0.75, 2.3, 2.5], at: [0.5, 1.7, -0.4] },
    point: [0.52, 1.6, 0.05],
    title: 'Matched to the recipe',
    note: () => 'The item ID finds the right recipe, and the order gains its toppings.',
    table: (order) => [['item_id', 'toppings'], [order.pizza.id, order.pizza.toppings.join(', ')]],
    play(t, parts, order) { // the robot arm picks toppings and drops them
      const ride = during(t, 0, 1.6);
      const added = during(t, 4.9, 5.4);
      parts.dough.visible = false;
      parts.showPizza('raw', t > 4.8 ? order.pizza : undefined);
      parts.pizzaAt(mix(-1.1, 0.29, ride), BELT, -0.11);
      parts.toppings.get(order.pizza)!.position.y = BELT + 0.26 * (1 - added);
      parts.toppings.get(order.pizza)!.scale.setScalar(mix(0.5, 1, added));

      // over the first tub, over another tub, over the pizza, then back to rest
      const spots = [[0.29, 2.14, -0.16], [-0.05, 1.88, -0.88], [0.5, 1.88, -0.88], [0.29, 2.0, -0.13], [0.29, 2.14, -0.16]];
      const moments = [0.6, 1.9, 3.2, 4.6, 6.6];
      let i = 0;
      while (i < moments.length - 2 && t > moments[i + 1]) i++;
      const p = during(t, moments[i], moments[i + 1] - 0.35);
      const [a, b] = [spots[i], spots[i + 1]];
      parts.reach(mix(a[0], b[0], p), mix(a[1], b[1], p) + Math.sin(p * Math.PI) * 0.12, mix(a[2], b[2], p));
    },
  },
  {
    seconds: 7.5,
    view: { from: [1.9, 2.3, 3.3], at: [2.05, 1.75, -0.3] },
    point: [2.2, 1.8, -0.15],
    title: 'Final table built',
    note: () => 'Every order so far is combined into one trusted table.',
    table: (order) => [['pizza', 'made today'], [order.pizza.clean, `${order.pizza.madeToday} → ${order.pizza.madeToday + 1}`]],
    play(t, parts, order) { // into the oven and out again, baked
      const done = t > 4.4;
      const ride = during(t, 0, 1.7);
      const depth = during(t, 1.7, 2.6) - during(t, 4.5, 5.4);
      parts.showPizza(t > 2.6 && !done ? 'none' : done ? 'baked' : 'raw', order.pizza);
      parts.toppings.get(order.pizza)!.scale.setScalar(1);
      parts.pizzaAt(mix(0.29, 1.8, ride), BELT, mix(mix(-0.11, 0, ride), -0.5, depth));
      parts.heat((during(t, 2.2, 3) - during(t, 4.4, 5.2)) * (0.9 + 0.3 * Math.sin(t * 14)));
    },
  },
  {
    seconds: 5.5,
    view: { from: [1.5, 2.6, 4.2], at: [2.3, 1.5, 0.9] },
    point: [2.45, 1.3, 1.25],
    title: 'Ready to use',
    note: () => 'Boxed and checked. This is the version people are allowed to use.',
    table: (order) => [['order_id', 'status'], [order.id, 'ready']],
    play(t, parts, order) { // into the box
      const over = during(t, 0.6, 2.2);
      parts.box.visible = true;
      parts.lid.rotation.x = -1.95 * (1 - during(t, 2.5, 3.2));
      parts.showPizza(t < 3.3 ? 'baked' : 'none', order.pizza);
      parts.pizzaAt(mix(1.8, 2.2, over), mix(BELT, 1.19, over) + Math.sin(over * Math.PI) * 0.35, mix(0, 1.25, over));
      parts.ticket.visible = false; // the order is done, so the ticket comes down
    },
  },
  {
    seconds: 6,
    view: { from: [2.2, 2.3, 8], at: [2.9, 1.3, 1.2] },
    point: [-0.2, 1.6, 1.2],
    title: 'Delivered',
    note: () => 'Data is only useful once it reaches someone. That someone is you.',
    table: (order) => [['order_id', 'status'], [order.id, 'delivered']],
    play(t, parts) { // the box goes in the bag and the courier rides off
      const load = during(t, 0.5, 1.8);
      parts.box.position.set(mix(2.2, 2.325, load), mix(1.18, 1.3, load) + Math.sin(load * Math.PI) * 0.45, mix(1.25, 2.3, load));
      parts.box.scale.setScalar(mix(1, 0.75, load));
      parts.box.visible = t < 1.85;
      const go = Math.max(0, t - 2.4);
      parts.rideTo(Math.min(3 + 0.55 * go * go, 5.6));
      parts.courier.scale.y = 1 - during(t, 4.2, 4.5);
      parts.courier.visible = t < 4.5;
    },
  },
];
