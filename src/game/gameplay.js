import { CONFIG } from '../config.js';

/**
 * Phase 3 - Level 1 gameplay:
 * - Single-screen Level 1 in the blacksmith forge environment
 * - Two-node bobbin mechanism with tensioned thread
 * - Seam pattern completion objective with limited spool thread
 * - Win/lose detection and level completion / restart controls
 */
export function createGameplay({ onReturnHome, sound } = {}) {
  const { WIDTH, HEIGHT } = CONFIG.CANVAS;
  const GP = CONFIG.GAMEPLAY;

  let score = 0;
  let levelStartScore = 0;
  let spool = GP.SPOOL_MAX;
  let currentLevel = 1;
  let levelStatus = 'playing'; // 'playing' | 'won' | 'lost'
  let loseReason = '';
  let draggedNode = null;
  let stitchActivations = 0;
  let conveyorDir = 1; // 1 = right, -1 = left
  let transitionAlpha = 0;
  let transitionLabel = '';
  let bobbinAngle = 0;
  let windingBoost = 0;
  let conveyorAnimOffset = 0;
  let hazardFlashAlpha = 0;
  let animTime = 0;
  const burstSparks = [];

  const nodes = [
    { id: 'A', x: WIDTH * 0.36, y: HEIGHT * 0.56, radius: GP.NODE_RADIUS },
    { id: 'B', x: WIDTH * 0.64, y: HEIGHT * 0.56, radius: GP.NODE_RADIUS },
  ];

  // Level 2 adjacent conveyor belts
  const conveyors = [
    { x: 180, y: 220, width: WIDTH - 360, height: 64, speed: 52, dirOffset: 1 },
    { x: 180, y: 420, width: WIDTH - 360, height: 64, speed: 52, dirOffset: -1 },
  ];

  // Level 2 moving charcoal draft hazards
  let charcoalDrafts = [];

  const nextLevelButton = {
    x: WIDTH / 2 - 270,
    y: HEIGHT * 0.58,
    width: 250,
    height: 56,
    label: 'NEXT LEVEL',
    isHovered: false,
    isPressed: false,
  };

  const restartOverlayButton = {
    x: WIDTH / 2 - 130,
    y: HEIGHT * 0.58,
    width: 260,
    height: 56,
    label: 'RESTART LEVEL',
    isHovered: false,
    isPressed: false,
  };

  const homeOverlayButton = {
    x: WIDTH / 2 - 130,
    y: HEIGHT * 0.68,
    width: 260,
    height: 48,
    label: 'HOME',
    isHovered: false,
    isPressed: false,
  };

  const hudHomeButton = {
    x: 36,
    y: HEIGHT - 52,
    width: 96,
    height: 34,
    label: 'HOME',
    isHovered: false,
    isPressed: false,
  };

  const hudRestartButton = {
    x: WIDTH - 148,
    y: HEIGHT - 52,
    width: 112,
    height: 34,
    label: 'RESTART',
    isHovered: false,
    isPressed: false,
  };

  let seamPoints = generateLevel1Pattern();

  // Ambient forge sparks
  const sparks = Array.from({ length: 24 }, () => ({
    x: Math.random() * WIDTH,
    y: Math.random() * HEIGHT,
    vy: 18 + Math.random() * 40,
    r: 1.2 + Math.random() * 2.2,
    alpha: 0.3 + Math.random() * 0.5,
  }));

  function generateLevel1Pattern() {
    const cx = WIDTH / 2;
    const cy = HEIGHT * 0.48;
    const count = 5;
    const points = [];

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const x = cx - 220 + t * 440;
      const wave = Math.sin(t * Math.PI * 2 + 1) * 75;
      const y = cy + wave;
      points.push({ x, y, stitched: false });
    }
    return points;
  }

  function generateLevel2Pattern() {
    const cx = WIDTH / 2;
    const cy = HEIGHT * 0.48;
    const count = 8;
    const points = [];

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const x = cx - 320 + t * 640;
      const wave = (i % 2 === 0 ? -1 : 1) * 90 + Math.sin(t * Math.PI * 3) * 25;
      const y = cy + wave;
      points.push({ x, y, stitched: false });
    }
    return points;
  }

  function generateLevel3Pattern() {
    const cx = WIDTH / 2;
    const cy = HEIGHT * 0.48;
    const count = 10;
    const points = [];

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const x = cx - 350 + t * 700;
      const wave = (i % 2 === 0 ? -1 : 1) * 100 + Math.cos(t * Math.PI * 4) * 30;
      const y = cy + wave;
      points.push({ x, y, stitched: false });
    }
    return points;
  }

  function generateLevel4Pattern() {
    const cx = WIDTH / 2;
    const cy = HEIGHT * 0.48;
    const count = 12;
    const points = [];

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const x = cx - 370 + t * 740;
      const wave = (i % 2 === 0 ? -1 : 1) * 105 + Math.sin(t * Math.PI * 5) * 28;
      const y = cy + wave;
      points.push({ x, y, stitched: false });
    }
    return points;
  }

  function generateLevel5Pattern() {
    const cx = WIDTH / 2;
    const cy = HEIGHT * 0.48;
    const count = 14;
    const points = [];

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const x = cx - 380 + t * 760;
      const wave = (i % 2 === 0 ? -1 : 1) * 110 + Math.sin(t * Math.PI * 6) * 26;
      const y = cy + wave;
      points.push({ x, y, stitched: false });
    }
    return points;
  }

  function createCharcoalDrafts(levelNum) {
    if (levelNum === 2) {
      return [
        { x: 260, y: 252, vx: 105, vy: 38, radius: 20 },
        { x: WIDTH - 260, y: 452, vx: -110, vy: -45, radius: 20 },
        { x: WIDTH / 2, y: 350, vx: 75, vy: -85, radius: 18 },
      ];
    }
    if (levelNum === 3) {
      return [
        { x: 240, y: 240, vx: 120, vy: 48, radius: 20 },
        { x: WIDTH - 240, y: 460, vx: -125, vy: -52, radius: 20 },
        { x: WIDTH * 0.4, y: 340, vx: 90, vy: -95, radius: 19 },
        { x: WIDTH * 0.6, y: 380, vx: -95, vy: 90, radius: 19 },
      ];
    }
    if (levelNum === 4) {
      return [
        { x: 220, y: 230, vx: 138, vy: 58, radius: 21 },
        { x: WIDTH - 220, y: 470, vx: -142, vy: -60, radius: 21 },
        { x: WIDTH * 0.35, y: 330, vx: 108, vy: -108, radius: 20 },
        { x: WIDTH * 0.65, y: 390, vx: -112, vy: 105, radius: 20 },
        { x: WIDTH * 0.5, y: 260, vx: 125, vy: 82, radius: 19 },
      ];
    }
    return [
      { x: 200, y: 220, vx: 148, vy: 64, radius: 21 },
      { x: WIDTH - 200, y: 480, vx: -152, vy: -66, radius: 21 },
      { x: WIDTH * 0.32, y: 320, vx: 118, vy: -115, radius: 20 },
      { x: WIDTH * 0.68, y: 400, vx: -122, vy: 112, radius: 20 },
      { x: WIDTH * 0.5, y: 250, vx: 135, vy: 88, radius: 19 },
      { x: WIDTH * 0.5, y: 460, vx: -135, vy: -88, radius: 19 },
    ];
  }

  function startNewGame() {
    score = 0;
    levelStartScore = 0;
    startLevel(1);
  }

  function startLevel(levelNum) {
    currentLevel = levelNum;
    score = levelNum === 1 ? 0 : score;
    if (levelNum === 1) {
      score = 0;
      levelStartScore = 0;
    } else {
      levelStartScore = score;
    }
    spool = levelNum === 5 ? 75 : levelNum === 4 ? 85 : GP.SPOOL_MAX;
    levelStatus = 'playing';
    loseReason = '';
    draggedNode = null;
    stitchActivations = 0;
    conveyorDir = 1;
    transitionAlpha = 1;
    transitionLabel = `LEVEL ${levelNum}`;

    if (currentLevel === 1) {
      nodes.length = 0;
      nodes.push(
        { id: 'A', x: WIDTH * 0.36, y: HEIGHT * 0.56, radius: GP.NODE_RADIUS },
        { id: 'B', x: WIDTH * 0.64, y: HEIGHT * 0.56, radius: GP.NODE_RADIUS }
      );
      charcoalDrafts = [];
      seamPoints = generateLevel1Pattern();
    } else if (currentLevel < 4) {
      nodes.length = 0;
      nodes.push(
        { id: 'A', x: WIDTH * 0.28, y: HEIGHT * 0.52, radius: GP.NODE_RADIUS },
        { id: 'B', x: WIDTH * 0.5, y: HEIGHT * 0.44, radius: GP.NODE_RADIUS },
        { id: 'C', x: WIDTH * 0.72, y: HEIGHT * 0.52, radius: GP.NODE_RADIUS }
      );
      charcoalDrafts = createCharcoalDrafts(currentLevel);
      seamPoints = currentLevel === 2 ? generateLevel2Pattern() : generateLevel3Pattern();
    } else if (currentLevel === 4) {
      nodes.length = 0;
      nodes.push(
        { id: 'A', x: WIDTH * 0.22, y: HEIGHT * 0.52, radius: GP.NODE_RADIUS },
        { id: 'B', x: WIDTH * 0.4, y: HEIGHT * 0.42, radius: GP.NODE_RADIUS },
        { id: 'C', x: WIDTH * 0.6, y: HEIGHT * 0.54, radius: GP.NODE_RADIUS },
        { id: 'D', x: WIDTH * 0.78, y: HEIGHT * 0.44, radius: GP.NODE_RADIUS }
      );
      charcoalDrafts = createCharcoalDrafts(4);
      seamPoints = generateLevel4Pattern();
    } else {
      nodes.length = 0;
      nodes.push(
        { id: 'A', x: WIDTH * 0.18, y: HEIGHT * 0.52, radius: GP.NODE_RADIUS },
        { id: 'B', x: WIDTH * 0.34, y: HEIGHT * 0.4, radius: GP.NODE_RADIUS },
        { id: 'C', x: WIDTH * 0.5, y: HEIGHT * 0.56, radius: GP.NODE_RADIUS },
        { id: 'D', x: WIDTH * 0.66, y: HEIGHT * 0.4, radius: GP.NODE_RADIUS },
        { id: 'E', x: WIDTH * 0.82, y: HEIGHT * 0.52, radius: GP.NODE_RADIUS }
      );
      charcoalDrafts = createCharcoalDrafts(5);
      seamPoints = generateLevel5Pattern();
    }
  }

  function resetLevel() {
    if (currentLevel === 1) score = 0;
    score = levelStartScore;
    startLevel(currentLevel);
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

  function enforceChainTension(movedIndex) {
    for (let i = movedIndex - 1; i >= 0; i--) {
      enforceMaxTension(nodes[i], nodes[i + 1]);
    }
    for (let i = movedIndex + 1; i < nodes.length; i++) {
      enforceMaxTension(nodes[i], nodes[i - 1]);
    }
  }

  function attemptStitch() {
    if (levelStatus !== 'playing' || spool <= 0) return;

    let totalThreadLen = 0;
    for (let i = 0; i < nodes.length - 1; i++) {
      totalThreadLen += distance(nodes[i], nodes[i + 1]);
    }

    let stitchedAny = false;
    for (const pt of seamPoints) {
      if (pt.stitched) continue;
      for (let i = 0; i < nodes.length - 1; i++) {
        const d = pointToSegmentDistance(
          pt.x,
          pt.y,
          nodes[i].x,
          nodes[i].y,
          nodes[i + 1].x,
          nodes[i + 1].y
        );
        if (d <= GP.SEAM_HIT_RADIUS) {
          pt.stitched = true;
          score += GP.POINTS_PER_SEAM;
          stitchedAny = true;
          break;
        }
      }
    }

    if (stitchedAny) {
      const cost = Math.max(3, (totalThreadLen / (nodes.length - 1)) * GP.THREAD_COST_PER_PX);
      spool = Math.max(0, spool - cost);
      windingBoost = 1;
      sound?.playWinding();
      for (const pt of seamPoints) {
        if (pt.stitched && burstSparks.length < 40) {
          for (let k = 0; k < 4; k++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 40 + Math.random() * 90;
            burstSparks.push({
              x: pt.x,
              y: pt.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 0.45,
            });
          }
        }
      }

      if (currentLevel >= 2) {
        stitchActivations += 1;
        if (currentLevel >= 4) {
          const reversalChance = currentLevel === 5 ? 0.7 : 0.6;
          if (Math.random() < reversalChance) {
            conveyorDir *= -1;
          }
        } else {
          const reversalInterval = currentLevel === 3 ? 2 : 3;
          if (stitchActivations % reversalInterval === 0) {
            conveyorDir *= -1;
          }
        }
      }
    }

    if (seamPoints.every((p) => p.stitched)) {
      score += GP.PATTERN_COMPLETE_BONUS;
      levelStatus = 'won';
      sound?.playCompletion();
    } else if (spool <= 0) {
      loseReason = 'OUT OF THREAD';
      levelStatus = 'lost';
      sound?.playFailure();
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

    animTime += dt;
    bobbinAngle += dt * (1.4 + windingBoost * 8);
    windingBoost = Math.max(0, windingBoost - dt * 2.5);
    conveyorAnimOffset = (conveyorAnimOffset + dt * 48) % 140;
    if (hazardFlashAlpha > 0) {
      hazardFlashAlpha = Math.max(0, hazardFlashAlpha - dt * 2.2);
    }

    for (let i = burstSparks.length - 1; i >= 0; i--) {
      const b = burstSparks[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0) {
        burstSparks[i] = burstSparks[burstSparks.length - 1];
        burstSparks.pop();
      }
    }

    if (transitionAlpha > 0) {
      transitionAlpha = Math.max(0, transitionAlpha - dt * 1.4);
    }

    const { mouse } = input;

    // Handle Level Win / Lose overlay state
    if (levelStatus !== 'playing') {
      const showNext = currentLevel < 5 && levelStatus === 'won';
      restartOverlayButton.label = currentLevel === 5 && levelStatus === 'won' ? 'REPLAY' : 'RESTART LEVEL';
      restartOverlayButton.x = showNext ? WIDTH / 2 + 20 : WIDTH / 2 - 130;

      restartOverlayButton.isHovered = input.isPointInRect(mouse.x, mouse.y, restartOverlayButton);
      restartOverlayButton.isPressed = restartOverlayButton.isHovered && mouse.isDown;

      homeOverlayButton.isHovered = input.isPointInRect(mouse.x, mouse.y, homeOverlayButton);
      homeOverlayButton.isPressed = homeOverlayButton.isHovered && mouse.isDown;

      if (showNext) {
        nextLevelButton.isHovered = input.isPointInRect(mouse.x, mouse.y, nextLevelButton);
        nextLevelButton.isPressed = nextLevelButton.isHovered && mouse.isDown;
        if (nextLevelButton.isHovered && mouse.justReleased) {
          startLevel(currentLevel + 1);
          return;
        }
      } else {
        nextLevelButton.isHovered = false;
        nextLevelButton.isPressed = false;
      }

      canvas.style.cursor =
        restartOverlayButton.isHovered || nextLevelButton.isHovered ? 'pointer' : 'default';
      restartOverlayButton.isHovered || nextLevelButton.isHovered || homeOverlayButton.isHovered
        ? 'pointer'
        : 'default';

      if (homeOverlayButton.isHovered && mouse.justReleased && onReturnHome) {
        canvas.style.cursor = 'default';
        onReturnHome();
        return;
      }

      if ((restartOverlayButton.isHovered && mouse.justReleased) || input.isKeyDown('KeyR')) {
        resetLevel();
      }
      return;
    }

    // HUD Restart button
    // HUD Home & Restart buttons
    hudHomeButton.isHovered = input.isPointInRect(mouse.x, mouse.y, hudHomeButton);
    hudHomeButton.isPressed = hudHomeButton.isHovered && mouse.isDown;
    if (hudHomeButton.isHovered && mouse.justReleased && onReturnHome) {
      canvas.style.cursor = 'default';
      onReturnHome();
      return;
    }

    hudRestartButton.isHovered = input.isPointInRect(mouse.x, mouse.y, hudRestartButton);
    hudRestartButton.isPressed = hudRestartButton.isHovered && mouse.isDown;
    if (hudRestartButton.isHovered && mouse.justReleased) {
      resetLevel();
      return;
    }

    // Keyboard movement: WASD for Node A, Arrows for Node B, IJKL for Node C (Level 2)
    const speed = GP.NODE_MOVE_SPEED * dt;
    const keySets = [
      ['KeyW', 'KeyS', 'KeyA', 'KeyD'],
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'],
      ['KeyI', 'KeyK', 'KeyJ', 'KeyL'],
      ['KeyT', 'KeyG', 'KeyF', 'KeyH'],
      ['KeyU', 'KeyM', 'KeyB', 'KeyN'],
    ];

    for (let i = 0; i < nodes.length; i++) {
      const [up, down, left, right] = keySets[i];
      let moved = false;
      if (input.isKeyDown(up)) { nodes[i].y -= speed; moved = true; }
      if (input.isKeyDown(down)) { nodes[i].y += speed; moved = true; }
      if (input.isKeyDown(left)) { nodes[i].x -= speed; moved = true; }
      if (input.isKeyDown(right)) { nodes[i].x += speed; moved = true; }
      if (moved) {
        clampNode(nodes[i]);
        enforceChainTension(i);
      }
    }

    // Mouse controls: drag any bobbin node
    if (mouse.justPressed && !hudRestartButton.isHovered) {
      if (mouse.justPressed && !hudRestartButton.isHovered && !hudHomeButton.isHovered) {
        for (const node of nodes) {
          if (Math.hypot(mouse.x - node.x, mouse.y - node.y) <= node.radius + 10) {
            draggedNode = node;
            break;
          }
        }
      }

      if (draggedNode && mouse.isDown) {
        draggedNode.x = mouse.x;
        draggedNode.y = mouse.y;
        clampNode(draggedNode);
        enforceChainTension(nodes.indexOf(draggedNode));
      }

      if (mouse.justReleased) {
        if (draggedNode) {
          attemptStitch();
          draggedNode = null;
        } else {
          attemptStitch();
        }
      }

      // Level 2: Adjacent conveyor belts & moving charcoal draft hazards
      if (currentLevel === 2 && levelStatus === 'playing') {
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          for (const belt of conveyors) {
            if (
              n.x >= belt.x &&
              n.x <= belt.x + belt.width &&
              n.y >= belt.y &&
              n.y <= belt.y + belt.height
            ) {
              n.x += belt.speed * conveyorDir * belt.dirOffset * dt;
              clampNode(n);
              enforceChainTension(i);
            }
          }
        }

        for (const draft of charcoalDrafts) {
          draft.x += draft.vx * dt;
          draft.y += draft.vy * dt;
          if (draft.x < 80 || draft.x > WIDTH - 80) draft.vx *= -1;
          if (draft.y < 120 || draft.y > HEIGHT - 90) draft.vy *= -1;

          for (const n of nodes) {
            if (distance(draft, n) < draft.radius + n.radius - 4) {
              loseReason = 'CHARCOAL DRAFT HIT!';
              levelStatus = 'lost';
              break;
            }
          }
        }
      }

      // Keyboard stitch trigger (Space or Enter)
      if (input.isKeyDown('Space') || input.isKeyDown('Enter')) {
        attemptStitch();
      }

      const hoveringNode = nodes.some(
        (n) => Math.hypot(mouse.x - n.x, mouse.y - n.y) <= n.radius + 10
      );
      canvas.style.cursor = hudRestartButton.isHovered
        ? 'pointer'
        : draggedNode
          ? 'grabbing'
          : hoveringNode
            ? 'grab'
            : 'crosshair';
      canvas.style.cursor =
        hudRestartButton.isHovered || hudHomeButton.isHovered
          ? 'pointer'
          : draggedNode
            ? 'grabbing'
            : hoveringNode
              ? 'grab'
              : 'crosshair';
    }

    function render(ctx) {
      drawForgeEnvironment(ctx);
      if (currentLevel === 2) {
        drawConveyors(ctx);
      }
      drawSeamPattern(ctx);
      drawTensionedThread(ctx);
      for (const node of nodes) {
        drawBobbinNode(ctx, node);
      }
      if (currentLevel === 2) {
        drawCharcoalDrafts(ctx);
      }
      drawHudRestartButton(ctx);

      if (levelStatus !== 'playing') {
        drawLevelEndOverlay(ctx);
      }

      animTime += dt;
    bobbinAngle += dt * (1.4 + windingBoost * 8);
    windingBoost = Math.max(0, windingBoost - dt * 2.5);
    conveyorAnimOffset = (conveyorAnimOffset + dt * 48) % 140;
    if (hazardFlashAlpha > 0) {
      hazardFlashAlpha = Math.max(0, hazardFlashAlpha - dt * 2.2);
    }

    for (let i = burstSparks.length - 1; i >= 0; i--) {
      const b = burstSparks[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0) {
        burstSparks[i] = burstSparks[burstSparks.length - 1];
        burstSparks.pop();
      }
    }

    if (transitionAlpha > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(13, 9, 7, ${transitionAlpha * 0.85})`;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.fillStyle = `rgba(255, 209, 102, ${transitionAlpha})`;
        ctx.font = '800 42px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(transitionLabel, WIDTH / 2, HEIGHT / 2);
        ctx.restore();
      }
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

    function drawConveyors(ctx) {
      ctx.save();
      for (const belt of conveyors) {
        ctx.fillStyle = 'rgba(42, 32, 28, 0.85)';
        ctx.strokeStyle = 'rgba(200, 113, 55, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(belt.x, belt.y, belt.width, belt.height, 8);
        ctx.fill();
        ctx.stroke();

        const effectiveDir = conveyorDir * belt.dirOffset;
        const chevron = effectiveDir > 0 ? '>>>' : '<<<';
        ctx.fillStyle = 'rgba(255, 183, 3, 0.45)';
        ctx.font = '700 18px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let x = belt.x + 80; x < belt.x + belt.width - 40; x += 140) {
          ctx.fillText(chevron, x, belt.y + belt.height / 2);
        }
      }
      ctx.restore();
    }

    function drawCharcoalDrafts(ctx) {
      ctx.save();
      for (const draft of charcoalDrafts) {
        const grad = ctx.createRadialGradient(
          draft.x,
          draft.y,
          4,
          draft.x,
          draft.y,
          draft.radius + 6
        );
        grad.addColorStop(0, 'rgba(30, 24, 22, 0.95)');
        grad.addColorStop(0.65, 'rgba(214, 63, 22, 0.7)');
        grad.addColorStop(1, 'rgba(214, 63, 22, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(draft.x, draft.y, draft.radius + 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#ff4d1a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(draft.x, draft.y, draft.radius - 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawTensionedThread(ctx) {
      ctx.save();
      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        const dist = distance(a, b);
        const tensionRatio = Math.min(1, dist / GP.MAX_TENSION_DISTANCE);

        ctx.strokeStyle = tensionRatio > 0.78 ? GP.THREAD_TENSION_COLOR : GP.THREAD_COLOR;
        ctx.lineWidth = 4 - tensionRatio * 1.5;
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = 12;

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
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

      // Rotating winding spokes
    ctx.save();
    ctx.translate(node.x, node.y);
    ctx.rotate(bobbinAngle);
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (node.radius * 0.55), Math.sin(a) * (node.radius * 0.55));
      ctx.lineTo(-Math.cos(a) * (node.radius * 0.55), -Math.sin(a) * (node.radius * 0.55));
      ctx.stroke();
    }
    ctx.restore();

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

    function drawButton(ctx, btn, fontSize = 18) {
      ctx.save();
      ctx.fillStyle = btn.isPressed
        ? CONFIG.COLORS.BUTTON_BG_ACTIVE
        : btn.isHovered
          ? CONFIG.COLORS.BUTTON_BG_HOVER
          : CONFIG.COLORS.BUTTON_BG;
      ctx.strokeStyle = CONFIG.COLORS.BUTTON_BORDER;
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.roundRect(btn.x, btn.y, btn.width, btn.height, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = CONFIG.COLORS.TEXT_PRIMARY;
      ctx.font = `700 ${fontSize}px "Trebuchet MS", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(btn.label, btn.x + btn.width / 2, btn.y + btn.height / 2);
      ctx.restore();
    }

    function drawHudRestartButton(ctx) {
      drawButton(ctx, hudHomeButton, 13);
      drawButton(ctx, hudRestartButton, 13);
    }

    function drawLevelEndOverlay(ctx) {
      const isWin = levelStatus === 'won';
      const stitchedCount = seamPoints.filter((p) => p.stitched).length;

      ctx.save();
      ctx.fillStyle = 'rgba(13, 9, 7, 0.78)';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Modal panel
      const panelW = 500;
      const panelH = 290;
      const panelX = WIDTH / 2 - panelW / 2;
      const panelY = HEIGHT / 2 - panelH / 2 - 10;

      ctx.fillStyle = '#1b130f';
      ctx.strokeStyle = isWin ? CONFIG.COLORS.EMBER_BRIGHT : '#e63946';
      ctx.lineWidth = 2.5;
      if (isWin && currentLevel === 5) {
        ctx.shadowColor = 'rgba(255, 209, 102, 0.45)';
        ctx.shadowBlur = 22;
      }
      ctx.beginPath();
      ctx.roundRect(panelX, panelY, panelW, panelH, 12);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Title
      ctx.fillStyle = isWin ? CONFIG.COLORS.EMBER_BRIGHT : '#ff6b6b';
      ctx.font = '800 32px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        isWin
          ? currentLevel === 5
            ? 'GRAND VICTORY!'
            : `LEVEL ${currentLevel} COMPLETE!`
          : loseReason || 'GAME OVER',
        WIDTH / 2,
        panelY + 62
      );

      // Summary
      ctx.fillStyle = CONFIG.COLORS.TEXT_PRIMARY;
      ctx.font = '600 18px "Trebuchet MS", sans-serif';
      ctx.fillText(
        isWin
          ? `All ${seamPoints.length} seams stitched • Score: ${score}`
          : `Stitched ${stitchedCount} / ${seamPoints.length} seams • Score: ${score}`,
        WIDTH / 2,
        panelY + 112
      );

      const maxSpool = currentLevel === 5 ? 75 : currentLevel === 4 ? 85 : GP.SPOOL_MAX;
      ctx.fillStyle = CONFIG.COLORS.TEXT_MUTED;
      ctx.font = '600 14px "Trebuchet MS", sans-serif';
      ctx.fillText(
        isWin
          ? currentLevel === 5
            ? `Final Challenge Complete • Spool remaining: ${Math.round((spool / maxSpool) * 100)}%`
            : `Spool remaining: ${Math.round((spool / maxSpool) * 100)}%`
          : loseReason === 'CHARCOAL DRAFT HIT!'
            ? 'Avoid moving charcoal drafts while stitching.'
            : 'Conserve thread by keeping bobbins closer to each seam.',
        WIDTH / 2,
        panelY + 144
      );

      if (currentLevel < 5 && isWin) {
        drawButton(ctx, nextLevelButton, 18);
      }
      drawButton(ctx, restartOverlayButton, 18);
      drawButton(ctx, homeOverlayButton, 16);
      ctx.restore();
    }

    function getHudData() {
      let stitchedCount = 0;
      for (let i = 0; i < seamPoints.length; i++) {
        if (seamPoints[i].stitched) stitchedCount++;
      }
      const spoolMax = currentLevel === 5 ? 75 : currentLevel === 4 ? 85 : GP.SPOOL_MAX;
      return {
        score,
        spool,
        spoolMax,
        stitchedCount,
        totalSeams: seamPoints.length,
        levelNumber: currentLevel,
        levelStatus,
      };
    }

    return {
      startNewGame,
      update,
      render,
      getHudData,
    };
  }
