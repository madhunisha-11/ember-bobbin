/**
 * Global configuration and visual constants for EMBER BOBBIN.
 */
export const CONFIG = Object.freeze({
  GAME_TITLE: 'EMBER BOBBIN',

  // Logical canvas resolution (16:9)
  CANVAS: {
    WIDTH: 1280,
    HEIGHT: 720,
    MAX_DPR: 2,
  },

  // Industrial blacksmith & forge color palette
  COLORS: {
    BG_DARK: '#0d0907',
    BG_FORGE_TOP: '#18110e',
    BG_FORGE_BOTTOM: '#26140c',
    FORGE_GLOW_CORE: '#ff6a1a',
    FORGE_GLOW_MID: '#d9480f',
    FORGE_GLOW_OUTER: 'rgba(217, 72, 15, 0)',
    IRON_DARK: '#1f1b1a',
    IRON_MID: '#332c2a',
    IRON_HIGHLIGHT: '#524743',
    COPPER_ACCENT: '#c87137',
    EMBER_BRIGHT: '#ffd166',
    EMBER_CORE: '#ff7b29',
    EMBER_DEEP: '#d63f16',
    TEXT_PRIMARY: '#f7ead9',
    TEXT_MUTED: '#b89f8a',
    BUTTON_BG: '#2b1b14',
    BUTTON_BG_HOVER: '#3d2419',
    BUTTON_BG_ACTIVE: '#522e1d',
    BUTTON_BORDER: '#ff8533',
  },

  // Ambient ember particle settings for the forge background
  EMBERS: {
    COUNT: 48,
    MIN_RADIUS: 1.5,
    MAX_RADIUS: 4.2,
    MIN_SPEED_Y: 22,
    MAX_SPEED_Y: 68,
    DRIFT_AMPLITUDE: 18,
  },

  // Phase 2: Core gameplay configuration
  GAMEPLAY: {
    NODE_RADIUS: 22,
    NODE_MOVE_SPEED: 340,
    MAX_TENSION_DISTANCE: 420,
    SPOOL_MAX: 100,
    THREAD_COST_PER_PX: 0.08,
    SEAM_HIT_RADIUS: 26,
    POINTS_PER_SEAM: 100,
    PATTERN_COMPLETE_BONUS: 250,
    THREAD_COLOR: '#ffb703',
    THREAD_TENSION_COLOR: '#ff4d1a',
    SEAM_ACTIVE_COLOR: '#ffd166',
    SEAM_DONE_COLOR: '#7bdff2',
  },
});
