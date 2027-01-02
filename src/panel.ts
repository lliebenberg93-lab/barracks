import type { Station } from './stations';
import './panel.css';

// Side panel that shows one station at a time
export function createPanel(onClose: () => void) {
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
    const back = add('button', 'Back', 'button');
    back.addEventListener('click', close);

    panel.hidden = false;
    panel.scrollTop = 0;
    back.focus({ preventScroll: true });
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close();
  });

  return { open, close };
}
