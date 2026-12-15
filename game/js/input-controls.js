// Pointer, touch and keyboard input, translated into game intents.
// Canvas is 1280x720 internally however large it is displayed.

import { PANEL_A, PANEL_B } from './hud-painter.js';
import { PANEL_W, PANEL_H } from './difference-deck.js';

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * canvas.width,
    y: (event.clientY - rect.top) / rect.height * canvas.height,
  };
}

// Which stall was clicked, in panel-local coordinates (null outside both).
export function panelPointAt(x, y) {
  for (const [panel, origin] of [[0, PANEL_A], [1, PANEL_B]]) {
    const lx = x - origin.x, ly = y - origin.y;
    if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H)
      return { panel, x: lx, y: ly };
  }
  return null;
}

const KEY_INTENTS = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  Enter: 'mark', ' ': 'mark', Tab: 'switch-panel',
  h: 'hint', H: 'hint', p: 'pause', P: 'pause', a: 'atlas', A: 'atlas',
  m: 'mute', M: 'mute', r: 'retry', R: 'retry', Escape: 'back',
  1: 'grade-0', 2: 'grade-1', 3: 'grade-2', n: 'next', N: 'next',
};

export function attachInput(canvas, handlers) {
  canvas.addEventListener('pointerdown', (event) => {
    canvas.focus();
    const { x, y } = canvasPoint(canvas, event);
    handlers.onTap(x, y);
  });
  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = canvasPoint(canvas, event);
    handlers.onHover(x, y);
  });
  canvas.addEventListener('keydown', (event) => {
    const intent = KEY_INTENTS[event.key];
    if (!intent) return;
    event.preventDefault();
    handlers.onIntent(intent, event.shiftKey ? 4 : 14);
  });
}
