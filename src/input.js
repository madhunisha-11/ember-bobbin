import { CONFIG } from './config.js';

/**
 * Handles keyboard and mouse input with logical canvas coordinate mapping.
 */
export function createInputManager(canvas) {
  const keys = new Set();
  const mouse = {
    x: 0,
    y: 0,
    isDown: false,
    justPressed: false,
    justReleased: false,
  };

  function updateMousePosition(event) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const scaleX = CONFIG.CANVAS.WIDTH / rect.width;
    const scaleY = CONFIG.CANVAS.HEIGHT / rect.height;

    mouse.x = (event.clientX - rect.left) * scaleX;
    mouse.y = (event.clientY - rect.top) * scaleY;
  }

  function onKeyDown(event) {
    keys.add(event.code);
  }

  function onKeyUp(event) {
    keys.delete(event.code);
  }

  function onMouseMove(event) {
    updateMousePosition(event);
  }

  function onMouseDown(event) {
    if (event.button !== 0) return;
    updateMousePosition(event);
    mouse.isDown = true;
    mouse.justPressed = true;
  }

  function onMouseUp(event) {
    if (event.button !== 0) return;
    updateMousePosition(event);
    mouse.isDown = false;
    mouse.justReleased = true;
  }

  function onBlur() {
    keys.clear();
    mouse.isDown = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);

  return {
    mouse,

    isKeyDown(code) {
      return keys.has(code);
    },

    isPointInRect(x, y, rect) {
      return (
        x >= rect.x &&
        x <= rect.x + rect.width &&
        y >= rect.y &&
        y <= rect.y + rect.height
      );
    },

    /**
     * Clears single-frame edge triggers at the end of each update/render tick.
     */
    endFrame() {
      mouse.justPressed = false;
      mouse.justReleased = false;
    },

    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
    },
  };
}
