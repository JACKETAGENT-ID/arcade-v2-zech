// Rust Circuit — keyboard + mouse input. One job: turn raw events into game intent.
// Exposes a single mutable state object the world reads each frame; nothing else
// in the game touches DOM events.

export function createInput(canvas) {
  const input = {
    up: false, down: false, left: false, right: false,
    firing: false, dashQueued: false,
    mouseX: 640, mouseY: 360, mouseDown: false,
    pressed: new Set(), // keys pressed since last consume (for menus)
  };

  const keyMap = {
    KeyW: 'up', ArrowUp: 'up',
    KeyS: 'down', ArrowDown: 'down',
    KeyA: 'left', ArrowLeft: 'left',
    KeyD: 'right', ArrowRight: 'right',
  };

  function canvasPos(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height),
    };
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    const dir = keyMap[e.code];
    if (dir) input[dir] = true;
    if (e.code === 'Space') input.firing = true;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.dashQueued = true;
    if (!e.repeat) input.pressed.add(e.code);
  });
  window.addEventListener('keyup', (e) => {
    const dir = keyMap[e.code];
    if (dir) input[dir] = false;
    if (e.code === 'Space') input.firing = false;
  });
  canvas.addEventListener('mousemove', (e) => {
    const p = canvasPos(e);
    input.mouseX = p.x; input.mouseY = p.y;
  });
  canvas.addEventListener('mousedown', (e) => {
    if (e.button === 0) { input.mouseDown = true; input.firing = true; }
    const p = canvasPos(e);
    input.mouseX = p.x; input.mouseY = p.y;
  });
  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) { input.mouseDown = false; if (!input.firing) input.firing = false; }
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  input.consumeDash = () => {
    const d = input.dashQueued;
    input.dashQueued = false;
    return d;
  };
  input.wasPressed = (code) => {
    if (input.pressed.has(code)) { input.pressed.delete(code); return true; }
    return false;
  };
  input.clearPressed = () => input.pressed.clear();
  return input;
}
