import { CONFIG } from './config.js';
import { createInputManager } from './input.js';
import { createRenderer } from './renderer.js';
import { createGameState, GAME_STATES } from './state.js';
import { createHomeScreen } from './ui/homeScreen.js';

/**
 * Main entry point for EMBER BOBBIN (Phase 1 foundation).
 */
function initGame() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) {
    throw new Error('Canvas element #game-canvas not found.');
  }

  const renderer = createRenderer(canvas);
  const input = createInputManager(canvas);
  const gameState = createGameState();

  const homeScreen = createHomeScreen({
    onStartGame: () => {
      gameState.set(GAME_STATES.PLAYING);
    },
  });

  let lastTimestamp = performance.now();

  function frame(timestamp) {
    const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
    lastTimestamp = timestamp;
    const timeSeconds = timestamp / 1000;

    // Update
    if (gameState.is(GAME_STATES.HOME)) {
      homeScreen.update(dt, input, canvas);
    }

    // Render
    renderer.clear();
    if (gameState.is(GAME_STATES.HOME)) {
      homeScreen.render(renderer.ctx, timeSeconds);
    } else if (gameState.is(GAME_STATES.PLAYING)) {
      // Phase 1 placeholder: gameplay & levels will be implemented in later phases.
      const { ctx } = renderer;
      ctx.save();
      ctx.fillStyle = CONFIG.COLORS.TEXT_MUTED;
      ctx.font = '600 24px "Trebuchet MS", "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        'EMBER BOBBIN — Game State: PLAYING',
        CONFIG.CANVAS.WIDTH / 2,
        CONFIG.CANVAS.HEIGHT / 2
      );
      ctx.restore();
    }

    input.endFrame();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

window.addEventListener('DOMContentLoaded', initGame);
