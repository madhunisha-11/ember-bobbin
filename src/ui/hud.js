import { CONFIG } from '../config.js';

/**
 * Renders the Phase 2 HUD: Score, Spool status bar, and Seam/Pattern progress.
 */
export function renderHud(ctx, hudData) {
  const { WIDTH, HEIGHT } = CONFIG.CANVAS;
  const { score, spool, spoolMax, stitchedCount, totalSeams, levelNumber } = hudData;

  ctx.save();

  // Top HUD bar background
  ctx.fillStyle = 'rgba(13, 9, 7, 0.85)';
  ctx.fillRect(0, 0, WIDTH, 72);
  ctx.strokeStyle = 'rgba(200, 113, 55, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 72);
  ctx.lineTo(WIDTH, 72);
  ctx.stroke();

  // Score (Left)
  ctx.fillStyle = CONFIG.COLORS.TEXT_MUTED;
  ctx.font = '700 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE', 48, 24);

  ctx.fillStyle = CONFIG.COLORS.EMBER_BRIGHT;
  ctx.font = '800 26px "Trebuchet MS", sans-serif';
  ctx.fillText(String(score), 48, 52);

  // Spool Status (Center)
  const barWidth = 260;
  const barHeight = 16;
  const barX = WIDTH / 2 - barWidth / 2;
  const barY = 34;
  const ratio = Math.max(0, Math.min(1, spool / spoolMax));

  ctx.fillStyle = CONFIG.COLORS.TEXT_MUTED;
  ctx.font = '700 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`SPOOL: ${Math.round(ratio * 100)}%`, WIDTH / 2, 22);

  ctx.fillStyle = '#241812';
  ctx.fillRect(barX, barY, barWidth, barHeight);
  ctx.fillStyle = ratio > 0.25 ? CONFIG.COLORS.EMBER_CORE : '#e63946';
  ctx.fillRect(barX, barY, barWidth * ratio, barHeight);
  ctx.strokeStyle = CONFIG.COLORS.COPPER_ACCENT;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(barX, barY, barWidth, barHeight);

  // Progress (Right)
  ctx.textAlign = 'right';
  ctx.fillStyle = CONFIG.COLORS.TEXT_MUTED;
  ctx.font = '700 13px "Trebuchet MS", sans-serif';
  ctx.fillText(`LEVEL ${levelNumber || 1}`, WIDTH - 48, 24);

  ctx.fillStyle = CONFIG.COLORS.TEXT_PRIMARY;
  ctx.font = '800 22px "Trebuchet MS", sans-serif';
  ctx.fillText(`SEAMS: ${stitchedCount} / ${totalSeams}`, WIDTH - 48, 52);

  // Subtle bottom control hint
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(184, 159, 138, 0.75)';
  ctx.font = '600 14px "Trebuchet MS", sans-serif';
  ctx.fillText(
    levelNumber === 2
      ? 'Controls: Drag Bobbins or WASD / Arrows / IJKL • Space / Click to Stitch'
      : 'Controls: Drag Bobbins (Mouse) or WASD / Arrow Keys • Space / Click to Stitch',
    WIDTH / 2,
    HEIGHT - 24
  );

  ctx.restore();
}
