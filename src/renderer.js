import { CONFIG } from './config.js';

/**
 * Initializes the HTML5 canvas, handles responsive aspect-ratio scaling,
 * and provides the 2D rendering context.
 */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context.');
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.CANVAS.MAX_DPR);
    const targetAspect = CONFIG.CANVAS.WIDTH / CONFIG.CANVAS.HEIGHT;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const viewportAspect = viewportWidth / viewportHeight;

    let displayWidth;
    let displayHeight;

    if (viewportAspect > targetAspect) {
      displayHeight = viewportHeight;
      displayWidth = displayHeight * targetAspect;
    } else {
      displayWidth = viewportWidth;
      displayHeight = displayWidth / targetAspect;
    }

    canvas.style.width = `${Math.floor(displayWidth)}px`;
    canvas.style.height = `${Math.floor(displayHeight)}px`;

    canvas.width = Math.floor(CONFIG.CANVAS.WIDTH * dpr);
    canvas.height = Math.floor(CONFIG.CANVAS.HEIGHT * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize);

  return {
    ctx,
    resize,
    clear() {
      ctx.fillStyle = CONFIG.COLORS.BG_DARK;
      ctx.fillRect(0, 0, CONFIG.CANVAS.WIDTH, CONFIG.CANVAS.HEIGHT);
    },
    destroy() {
      window.removeEventListener('resize', resize);
    },
  };
}
