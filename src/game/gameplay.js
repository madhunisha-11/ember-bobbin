import { CONFIG } from '../config.js';

/**
 * Core Phase 2 gameplay:
 * - Blacksmith forge environment
 * - Two-node bobbin mechanism with tensioned thread
 * - Keyboard (WASD / Arrows / Space) and mouse (drag / click) controls
 * - Seam patterns, collision detection, spool consumption, and scoring
 */
export function createGameplay() {
  const { WIDTH, HEIGHT } = CONFIG.CANVAS;
  const GP = CONFIG.GAMEPLAY;

  let score = 0;
  let spool = GP.SPOOL_MAX;
  let patternIndex = 1;
  let draggedNode = null;

  const nodeA = {
    id: 'A',
    x: WIDTH * 0.36,
    y: HEIGHT * 0.56,
    radius: GP.NODE_RADIUS,
  };

  const nodeB = {
    id: 'B',
    x: WIDTH * 0.64,
    y: HEIGHT * 0.56,
    radius: GP.NODE_RADIUS,
  };

  let seamPoints = generateSeamPattern(patternIndex);

  // Ambient forge sparks
  const sparks = Array.from({ length: 24 }, () => ({
    x: Math.random() * WIDTH,
    y: Math.random() * HEIGHT,
    vy: 18 + Math.random() * 40,
    r: 1.2 + Math.random() * 2.2,
    alpha: 0.3 + Math.random() * 0.5,
  }));

  function generateSeamPattern(index) {
    const cx = WIDTH / 2;
    const cy = HEIGHT * 0.48;
    const count = 5;
    const points = [];

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const x = cx - 220 + t * 440;
      const wave = Math.sin(t * Math.PI * 2 + index) * 75;
      const y = cy + wave;
      points.push({ x, y, stitched: false });
    }
    return points;
  }

  function distance(a, b) {
    return Math.hypot(b.x - a.x, b.y - a.y);
  }

  /**
   * Closest distance from point P to line segment AB.
   */
  function pointToSegmentDistance(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq === 0) return Math.hypot(px - ax, py - ay);

    let t = ((px - ax) * abx + (py - ay) * aby) / lenSq;
    t = Math.max(0, Math.min(1, t));
    const projX = ax + t * abx;
    const projY = ay + t * aby;
    return Math.hypot(px - projX, py - projY);
  }

  function clampNode(node) {
    const pad = 64;
    node.x = Math.max(pad, Math.min(WIDTH - pad, node.x));
    node.y = Math.max(110, Math.min(HEIGHT - 80, node.y));
  }

  function enforceMaxTension(movedNode, anchorNode) {
    const dist = distance(movedNode, anchorNode);
    if (dist > GP.MAX_TENSION_DISTANCE) {
      const angle = Math.atan2(movedNode.y - anchorNode.y, movedNode.x - anchorNode.x);
      movedNode.x = anchorNode.x + Math.cos(angle) * GP.MAX_TENSION_DISTANCE;
      movedNode.y = anchorNode.y + Math.sin(angle) * GP.MAX_TENSION_DISTANCE;
    }
  }

  function attemptStitch() {
    if (spool <= 0) return;

    const threadLen = distance(nodeA, nodeB);
    let stitchedAny = false;

    for (const pt of seamPoints) {
      if (pt.stitched) continue;
      const d = pointToSegmentDistance(pt.x, pt.y, nodeA.x, nodeA.y, nodeB.x, nodeB.y);
      if (d <= GP.SEAM_HIT_RADIUS) {
        pt.stitched = true;
        score += GP.POINTS_PER_SEAM;
        stitchedAny = true;
      }
    }

    if (stitchedAny) {
      const cost = Math.max(4, threadLen * GP.THREAD_COST_PER_PX);
      spool = Math.max(0, spool - cost);
    }

    if (seamPoints.every((p) => p.stitched)) {
      score += GP.PATTERN_COMPLETE_BONUS;
      patternIndex += 1;
      spool = GP.SPOOL_MAX;
      seamPoints = generateSeamPattern(patternIndex);
    }
  }

  function update(dt, input, canvas) {
    // Update ambient forge sparks
    for (const s of sparks) {
      s.y -= s.vy * dt;
      if (s.y < -10) {
        s.y = HEIGHT + 10;
        s.x = Math.random() * WIDTH;
      }
    }

    // Keyboard movement: WASD for Node A, Arrow keys for Node B
    const speed = GP.NODE_MOVE_SPEED * dt;
    let movedA = false;
    let movedB = false;

    if (input.isKeyDown('KeyW')) { nodeA.y -= speed; movedA = true; }
    if (input.isKeyDown('KeyS')) { nodeA.y += speed; movedA = true; }
    if (input.isKeyDown('KeyA')) { nodeA.x -= speed; movedA = true; }
    if (input.isKeyDown('KeyD')) { nodeA.x += speed; movedA = true; }

    if (input.isKeyDown('ArrowUp')) { nodeB.y -= speed; movedB = true; }
    if (input.isKeyDown('ArrowDown')) { nodeB.y += speed; movedB = true; }
    if (input.isKeyDown('ArrowLeft')) { nodeB.x -= speed; movedB = true; }
    if (input.isKeyDown('ArrowRight')) { nodeB.x += speed; movedB = true; }

    if (movedA) {
      clampNode(nodeA);
      enforceMaxTension(nodeA, nodeB);
    }
    if (movedB) {
      clampNode(nodeB);
      enforceMaxTension(nodeB, nodeA);
    }

    // Mouse controls: drag either bobbin node
    const { mouse } = input;
    if (mouse.justPressed) {
      if (Math.hypot(mouse.x - nodeA.x, mouse.y - nodeA.y) <= nodeA.radius + 10) {
        draggedNode = nodeA;
      } else if (Math.hypot(mouse.x - nodeB.x, mouse.y - nodeB.y) <= nodeB.radius + 10) {
        draggedNode = nodeB;
      }
    }

    if (draggedNode && mouse.isDown) {
      draggedNode.x = mouse.x;
      draggedNode.y = mouse.y;
      clampNode(draggedNode);
      enforceMaxTension(draggedNode, draggedNode === nodeA ? nodeB : nodeA);
    }

    if (mouse.justReleased) {
      if (draggedNode) {
        attemptStitch();
        draggedNode = null;
      } else {
        attemptStitch();
      }
    }

    // Keyboard stitch trigger (Space or Enter)
    if (input.isKeyDown('Space') || input.isKeyDown('Enter')) {
      attemptStitch();
    }

    const hoveringNode =
      Math.hypot(mouse.x - nodeA.x, mouse.y - nodeA.y) <= nodeA.radius + 10 ||
      Math.hypot(mouse.x - nodeB.x, mouse.y - nodeB.y) <= nodeB.radius + 10;
    canvas.style.cursor = draggedNode ? 'grabbing' : hoveringNode ? 'grab' : 'crosshair';
  }

  function render(ctx) {
    drawForgeEnvironment(ctx);
    drawSeamPattern(ctx);
    drawTensionedThread(ctx);
    drawBobbinNode(ctx, nodeA);
    drawBobbinNode(ctx, nodeB);
  }

  function drawForgeEnvironment(ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    grad.addColorStop(0, '#140e0b');
    grad.addColorStop(1, '#24130b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Forge hearth glow
    const hearth = ctx.createRadialGradient(WIDTH / 2, HEIGHT, 40, WIDTH / 2, HEIGHT, 540);
    hearth.addColorStop(0, 'rgba(255, 110, 30, 0.32)');
    hearth.addColorStop(1, 'rgba(255, 110, 30, 0)');
    ctx.fillStyle = hearth;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Anvil / workbench plate
    ctx.fillStyle = '#1c1715';
    ctx.strokeStyle = 'rgba(200, 113, 55, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(48, 96, WIDTH - 96, HEIGHT - 160, 10);
    ctx.fill();
    ctx.stroke();

    // Ambient sparks
    ctx.fillStyle = 'rgba(255, 190, 90, 0.55)';
    for (const s of sparks) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawSeamPattern(ctx) {
    ctx.save();
    // Guide line
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.28)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    seamPoints.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Seam nodes
    for (const pt of seamPoints) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 12, 0, Math.PI * 2);
      ctx.fillStyle = pt.stitched ? GP.SEAM_DONE_COLOR : 'rgba(255, 209, 102, 0.2)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = pt.stitched ? GP.SEAM_DONE_COLOR : GP.SEAM_ACTIVE_COLOR;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTensionedThread(ctx) {
    const dist = distance(nodeA, nodeB);
    const tensionRatio = Math.min(1, dist / GP.MAX_TENSION_DISTANCE);

    ctx.save();
    ctx.strokeStyle = tensionRatio > 0.78 ? GP.THREAD_TENSION_COLOR : GP.THREAD_COLOR;
    ctx.lineWidth = 4 - tensionRatio * 1.5;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 12;

    ctx.beginPath();
    ctx.moveTo(nodeA.x, nodeA.y);
    ctx.lineTo(nodeB.x, nodeB.y);
    ctx.stroke();
    ctx.restore();
  }

  function drawBobbinNode(ctx, node) {
    ctx.save();
    // Outer iron ring
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
    ctx.fillStyle = CONFIG.COLORS.IRON_MID;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = CONFIG.COLORS.COPPER_ACCENT;
    ctx.stroke();

    // Inner glowing ember core
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.radius * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = CONFIG.COLORS.EMBER_CORE;
    ctx.fill();

    // Label
    ctx.fillStyle = CONFIG.COLORS.TEXT_PRIMARY;
    ctx.font = '700 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(node.id, node.x, node.y);
    ctx.restore();
  }

  function getHudData() {
    const stitchedCount = seamPoints.filter((p) => p.stitched).length;
    return {
      score,
      spool,
      spoolMax: GP.SPOOL_MAX,
      stitchedCount,
      totalSeams: seamPoints.length,
      patternIndex,
    };
  }

  return {
    update,
    render,
    getHudData,
  };
}
