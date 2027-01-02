import * as THREE from 'three';

// A box of text that stays attached to a point in the scene.
// On phones, data bubbles sit at the bottom instead (see story.css).
export function createBubble(camera: THREE.Camera, className: string, tag = 'div') {
  const element = document.createElement(tag);
  element.className = `bubble ${className}`;
  element.hidden = true;
  document.body.appendChild(element);

  const point = new THREE.Vector3();
  const onScreen = new THREE.Vector3();

  function add(tag: string, text: string, className = '', parent: HTMLElement = element) {
    const child = document.createElement(tag);
    child.textContent = text;
    child.className = className;
    parent.appendChild(child);
    return child;
  }

  function table(rows: string[][]) {
    const body = add('table', '');
    rows.forEach((cells, index) => {
      const row = add('tr', '', '', body);
      for (const cell of cells) add(index === 0 ? 'th' : 'td', cell, '', row);
    });
  }

  function show(x: number, y: number, z: number) {
    point.set(x, y, z);
    element.hidden = false;
    follow();
  }

  // Call once per frame, so the bubble moves with the camera
  function follow() {
    if (element.hidden) return;
    onScreen.copy(point).project(camera); // now -1 to 1 across the screen
    const x = (onScreen.x + 1) / 2 * window.innerWidth;
    const y = (1 - onScreen.y) / 2 * window.innerHeight;
    const left = THREE.MathUtils.clamp(x + 26, 12, Math.max(12, window.innerWidth - element.offsetWidth - 12));
    const top = THREE.MathUtils.clamp(y - 44, 12, Math.max(12, window.innerHeight - element.offsetHeight - 90));
    element.style.setProperty('--x', `${left}px`);
    element.style.setProperty('--y', `${top}px`);
  }

  return {
    element, add, table, show, follow,
    clear: () => element.replaceChildren(),
    hide: () => { element.hidden = true; },
  };
}
