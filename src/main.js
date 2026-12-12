import { createSoundEngine } from './audio/soundEngine.js';
import { createGameplay } from './game/gameplay.js';
import { createInputManager } from './input.js';
import { createRenderer } from './renderer.js';
import { createGameState, GAME_STATES } from './state.js';
import { createHomeScreen } from './ui/homeScreen.js';
import { renderHud } from './ui/hud.js';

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
  const sound = createSoundEngine();
  const gameState = createGameState();
  const gameplay = createGameplay({
    sound,
    onReturnHome: () => {
      gameState.set(GAME_STATES.HOME);
    },
  });

  const homeScreen = createHomeScreen({
    onStartGame: () => {
      sound.startMusic();
      gameplay.startNewGame();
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
    } else if (gameState.is(GAME_STATES.PLAYING)) {
      gameplay.update(dt, input, canvas);
    }

    // Render
    renderer.clear();
    if (gameState.is(GAME_STATES.HOME)) {
      homeScreen.render(renderer.ctx, timeSeconds);
    } else if (gameState.is(GAME_STATES.PLAYING)) {
      gameplay.render(renderer.ctx);
      renderHud(renderer.ctx, gameplay.getHudData());
    }

    input.endFrame();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

window.addEventListener('DOMContentLoaded', initGame);
