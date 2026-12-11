/**
 * Organized game states for EMBER BOBBIN.
 */
export const GAME_STATES = Object.freeze({
  HOME: 'HOME',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAME_OVER: 'GAME_OVER',
});

/**
 * Creates and manages the central game state.
 */
export function createGameState() {
  let current = GAME_STATES.HOME;

  return {
    get current() {
      return current;
    },

    is(state) {
      return current === state;
    },

    set(nextState) {
      if (!Object.values(GAME_STATES).includes(nextState)) {
        throw new Error(`Invalid game state: ${nextState}`);
      }
      current = nextState;
    },
  };
}
