import { CONFIG } from '../config.js';

/**
 * Creates the blacksmith/ember-themed home screen with:
 * - Animated forge lighting & rising glowing embers
 * - Industrial iron framing
 * - Title "EMBER BOBBIN"
 * - A single "START GAME" button
 */
export function createHomeScreen({ onStartGame }) {
  const { WIDTH, HEIGHT } = CONFIG.CANVAS;

  const startButton = {
    x: WIDTH / 2 - 140,
    y: HEIGHT * 0.62,
    width: 280,
    height: 64,
    label: 'START GAME',
    isHovered: false,
    isPressed: false,
  };

  const embers = Array.from({ length: CONFIG.EMBERS.COUNT }, () => createEmber(true));

  function createEmber(randomY = false) {
    return {
      x: Math.random() * WIDTH,
      y: randomY ? Math.random() * HEIGHT : HEIGHT + Math.random() * 40,
      radius:
        CONFIG.EMBERS.MIN_RADIUS +
        Math.random() * (CONFIG.EMBERS.MAX_RADIUS - CONFIG.EMBERS.MIN_RADIUS),
      speedY:
        CONFIG.EMBERS.MIN_SPEED_Y +
        Math.random() * (CONFIG.EMBERS.MAX_SPEED_Y - CONFIG.EMBERS.MIN_SPEED_Y),
      phase: Math.random() * Math.PI * 2,
      driftSpeed: 0.8 + Math.random() * 1.4,
      alpha: 0.45 + Math.random() * 0.55,
    };
  }

  function update(dt, input, canvas) {
    // Update rising embers
    for (let i = 0; i < embers.length; i++) {
      const ember = embers[i];
      ember.y -= ember.speedY * dt;
      ember.phase += ember.driftSpeed * dt;
      ember.x += Math.sin(ember.phase) * CONFIG.EMBERS.DRIFT_AMPLITUDE * dt;

      if (ember.y < -20) {
        embers[i] = createEmber(false);
      }
    }

    // Update single Start Game button state
    const { mouse } = input;
    startButton.isHovered = input.isPointInRect(mouse.x, mouse.y, startButton);
    startButton.isPressed = startButton.isHovered && mouse.isDown;

    canvas.style.cursor = startButton.isHovered ? 'pointer' : 'default';

    if (startButton.isHovered && mouse.justReleased) {
      canvas.style.cursor = 'default';
      onStartGame();
    }
  }

  function render(ctx, timeSeconds) {
    drawForgeBackground(ctx, timeSeconds);
    drawEmbers(ctx);
    drawIndustrialFrame(ctx);
    drawTitle(ctx, timeSeconds);
    drawStartButton(ctx);
  }

  function drawForgeBackground(ctx, timeSeconds) {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    bgGrad.addColorStop(0, CONFIG.COLORS.BG_FORGE_TOP);
    bgGrad.addColorStop(1, CONFIG.COLORS.BG_FORGE_BOTTOM);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Pulsing forge hearth glow at the bottom center
    const pulse = 0.92 + Math.sin(timeSeconds * 2.2) * 0.08;
    const glowRadius = 520 * pulse;
    const forgeGlow = ctx.createRadialGradient(
      WIDTH / 2,
      HEIGHT * 0.96,
      20,
      WIDTH / 2,
      HEIGHT * 0.96,
      glowRadius
    );
    forgeGlow.addColorStop(0, 'rgba(255, 130, 40, 0.48)');
    forgeGlow.addColorStop(0.45, 'rgba(217, 72, 15, 0.22)');
    forgeGlow.addColorStop(1, CONFIG.COLORS.FORGE_GLOW_OUTER);

    ctx.fillStyle = forgeGlow;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Subtle anvil / forge silhouette at bottom
    ctx.fillStyle = 'rgba(15, 11, 9, 0.72)';
    ctx.beginPath();
    ctx.moveTo(WIDTH * 0.32, HEIGHT);
    ctx.lineTo(WIDTH * 0.36, HEIGHT - 54);
    ctx.lineTo(WIDTH * 0.64, HEIGHT - 54);
    ctx.lineTo(WIDTH * 0.68, HEIGHT);
    ctx.closePath();
    ctx.fill();
  }

  function drawEmbers(ctx) {
    ctx.save();
    for (const ember of embers) {
      const grad = ctx.createRadialGradient(
        ember.x,
        ember.y,
        0,
        ember.x,
        ember.y,
        ember.radius * 3.2
      );
      grad.addColorStop(0, `rgba(255, 224, 130, ${ember.alpha})`);
      grad.addColorStop(0.4, `rgba(255, 123, 41, ${ember.alpha * 0.75})`);
      grad.addColorStop(1, 'rgba(214, 63, 22, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(ember.x, ember.y, ember.radius * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawIndustrialFrame(ctx) {
    const pad = 28;
    ctx.save();
    ctx.strokeStyle = 'rgba(200, 113, 55, 0.32)';
    ctx.lineWidth = 2;
    ctx.strokeRect(pad, pad, WIDTH - pad * 2, HEIGHT - pad * 2);

    // Corner rivets
    const corners = [
      [pad + 14, pad + 14],
      [WIDTH - pad - 14, pad + 14],
      [pad + 14, HEIGHT - pad - 14],
      [WIDTH - pad - 14, HEIGHT - pad - 14],
    ];
    ctx.fillStyle = CONFIG.COLORS.IRON_HIGHLIGHT;
    for (const [cx, cy] of corners) {
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawTitle(ctx, timeSeconds) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const titleY = HEIGHT * 0.34;
    const glowStrength = 18 + Math.sin(timeSeconds * 3) * 4;

    ctx.shadowColor = 'rgba(255, 106, 26, 0.75)';
    ctx.shadowBlur = glowStrength;
    ctx.font = '900 84px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.fillStyle = CONFIG.COLORS.TEXT_PRIMARY;
    ctx.fillText(CONFIG.GAME_TITLE, WIDTH / 2, titleY);

    // Metallic copper underline accent
    ctx.shadowBlur = 0;
    const lineGrad = ctx.createLinearGradient(WIDTH / 2 - 210, 0, WIDTH / 2 + 210, 0);
    lineGrad.addColorStop(0, 'rgba(200, 113, 55, 0)');
    lineGrad.addColorStop(0.5, CONFIG.COLORS.EMBER_CORE);
    lineGrad.addColorStop(1, 'rgba(200, 113, 55, 0)');

    ctx.fillStyle = lineGrad;
    ctx.fillRect(WIDTH / 2 - 210, titleY + 58, 420, 3);
    ctx.restore();
  }

  function drawStartButton(ctx) {
    const { x, y, width, height, label, isHovered, isPressed } = startButton;

    ctx.save();

    if (isHovered) {
      ctx.shadowColor = 'rgba(255, 133, 51, 0.45)';
      ctx.shadowBlur = 18;
    }

    ctx.fillStyle = isPressed
      ? CONFIG.COLORS.BUTTON_BG_ACTIVE
      : isHovered
        ? CONFIG.COLORS.BUTTON_BG_HOVER
        : CONFIG.COLORS.BUTTON_BG;

    ctx.strokeStyle = isHovered ? CONFIG.COLORS.EMBER_BRIGHT : CONFIG.COLORS.BUTTON_BORDER;
    ctx.lineWidth = 2.5;

    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 6);
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = CONFIG.COLORS.TEXT_PRIMARY;
    ctx.font = '700 22px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + width / 2, y + height / 2 + 1);

    ctx.restore();
  }

  return {
    update,
    render,
  };
}
