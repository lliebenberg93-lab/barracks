import * as THREE from 'three';
import { createBubble } from './bubble';
import type { createFocus } from './focus';
import type { Parts } from './parts';
import { pizzas, type Pizza } from './pizzas';
import { stations } from './stations';
import { steps, SPEED, type Order } from './steps';
import './story.css';

// Runs an order from the menu to the delivery
export function createStory(
  camera: THREE.Camera,
  focus: ReturnType<typeof createFocus>,
  parts: Parts,
  onTour: () => void,
) {
  const invite = createBubble(camera, 'invite', 'button');
  const menu = createBubble(camera, 'menu');
  const data = createBubble(camera, 'data');
  const ending = createBubble(camera, 'ending');
  invite.add('span', 'Place an order');
  invite.element.addEventListener('click', openMenu);

  const bar = document.createElement('div');
  bar.className = 'story-bar';
  bar.hidden = true;
  document.body.appendChild(bar);
  const track = bar.appendChild(document.createElement('progress'));
  track.setAttribute('aria-label', 'Order progress');
  const pauseButton = bar.appendChild(document.createElement('button'));
  const skipButton = bar.appendChild(document.createElement('button'));
  skipButton.textContent = 'Skip';
  const total = steps.reduce((sum, step) => sum + step.seconds, 0);
  track.max = total;

  let order: Order | undefined; // set while a pizza is being made
  let index = 0;
  let t = 0; // seconds into the current step
  let paused = false;

  const busy = (on: boolean) => document.body.classList.toggle('busy', on);

  function setPaused(value: boolean) {
    paused = value;
    pauseButton.textContent = paused ? 'Play' : 'Pause';
  }

  function welcome() {
    busy(false);
    menu.hide();
    ending.hide();
    invite.show(-1.95, 1.72, 1.25);
  }

  function openMenu() {
    parts.reset();
    busy(true);
    invite.hide();
    ending.hide();
    focus.goTo(stations.find((station) => station.object === 'obj_order_window')!.view, 'bubble');
    menu.clear();
    menu.add('h2', 'What would you like?');
    for (const pizza of pizzas) {
      const button = menu.add('button', '', 'choice');
      menu.add('strong', pizza.name, '', button);
      menu.add('span', pizza.toppings.join(', '), '', button);
      button.addEventListener('click', () => start(pizza));
    }
    menu.add('button', 'Close', 'plain').addEventListener('click', () => { focus.goBack(); welcome(); });
    menu.show(-1.5, 1.75, 1.2);
    menu.element.querySelector('button')?.focus({ preventScroll: true });
  }

  function start(pizza: Pizza) {
    order = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      time: new Date().toTimeString().slice(0, 8),
      pizza,
    };
    menu.hide();
    bar.hidden = false;
    setPaused(false);
    enter(0);
  }

  function enter(next: number) {
    index = next;
    t = 0;
    const step = steps[index];
    focus.goTo(step.view, 'bubble');
    data.clear();
    data.add('h2', step.title);
    data.add('p', step.note(order!));
    if (step.table) data.table(step.table(order!));
    data.add('p', 'Simulated data', 'tag');
    data.show(...step.point);
  }

  function finish() {
    const made = order!;
    order = undefined;
    parts.reset();
    data.hide();
    bar.hidden = true;
    focus.goBack();
    ending.clear();
    ending.add('h2', 'Order delivered');
    ending.add('p', `${made.pizza.name}, from click to courier. Each stop on the truck stands for one part of a data pipeline. This order used simulated data.`);
    ending.add('button', 'See how this pipeline worked', 'main').addEventListener('click', () => { ending.hide(); onTour(); });
    ending.add('button', 'Order another', 'plain').addEventListener('click', openMenu);
    ending.add('button', 'Close', 'plain').addEventListener('click', welcome);
    ending.element.hidden = false;
    ending.element.querySelector('button')?.focus({ preventScroll: true });
  }

  pauseButton.addEventListener('click', () => setPaused(!paused));
  skipButton.addEventListener('click', finish);
  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (order) finish();
    else if (!menu.element.hidden) { focus.goBack(); welcome(); }
    else if (!ending.element.hidden) welcome();
  });

  // Call once per frame. Returns how much time passed for the camera: none while paused.
  function update(seconds: number, time: number): number {
    for (const bubble of [invite, menu, data]) bubble.follow();
    parts.idle(time, !(order && index === 2));
    if (!order) return seconds;
    if (paused) return 0;
    t += seconds * SPEED;
    steps[index].play(Math.min(t, steps[index].seconds), parts, order);
    track.value = steps.slice(0, index).reduce((sum, step) => sum + step.seconds, 0) + t;
    if (t >= steps[index].seconds) {
      if (index + 1 < steps.length) enter(index + 1);
      else finish();
    }
    return seconds;
  }

  welcome();
  return { update, openMenu, welcome, hide: () => { invite.hide(); ending.hide(); }, running: () => order !== undefined || !menu.element.hidden };
}
