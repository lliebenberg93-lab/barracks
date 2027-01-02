import { stations, type Station } from './stations';
import './panel.css';

// The tour visits every pipeline step, in the order they are listed in stations.ts
const steps = stations.filter((station) => station.status);

// Side panel that shows one station at a time
export function createPanel(onClose: () => void, onNext: (station: Station) => void) {
  const panel = document.createElement('aside');
  panel.className = 'panel';
  panel.hidden = true;
  document.body.appendChild(panel);

  function add(tag: string, text: string, className = '') {
    const element = document.createElement(tag);
    element.textContent = text;
    element.className = className;
    panel.appendChild(element);
    return element;
  }

  function close() {
    if (panel.hidden) return;
    panel.hidden = true;
    onClose();
  }

  function open(station: Station) {
    panel.replaceChildren(); // clear the previous station
    const step = steps.indexOf(station); // -1 for the menu and the billboard
    if (step >= 0) add('p', `Step ${step + 1} of ${steps.length}`, 'step');
    add('h2', station.label);
    add('p', station.concept, 'concept');
    if (station.status) add('span', station.status === 'live' ? 'Live' : 'Planned', `status ${station.status}`);

    add('h3', station.status ? 'What happens here' : 'In short');
    add('p', station.what);
    if (station.built) {
      add('h3', station.status === 'live' ? 'How I built it' : 'How I will build it');
      add('p', station.built);
    }
    if (station.learned) {
      add('h3', 'What I learned');
      add('p', station.learned);
    }
    if (station.code) {
      const link = add('a', 'See the code', 'button') as HTMLAnchorElement;
      link.href = station.code;
      link.target = '_blank';
      link.rel = 'noopener';
    }
    if (station.link) {
      const link = add('a', station.link.text, 'button') as HTMLAnchorElement;
      link.href = station.link.href;
    }

    let main: HTMLElement | undefined;
    if (step >= 0) {
      const next = steps[step + 1]; // undefined after the last step
      main = add('button', next ? `Next: ${next.label}` : 'Finish', 'button next');
      main.addEventListener('click', () => (next ? onNext(next) : close()));
    }
    const exit = add('button', 'Close', 'button');
    exit.addEventListener('click', close);

    panel.hidden = false;
    panel.scrollTop = 0;
    (main ?? exit).focus({ preventScroll: true }); // so Enter moves the tour along
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close();
  });

  const start = () => onNext(steps[0]);

  return { open, close, start };
}
