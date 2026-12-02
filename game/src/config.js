// Rust Circuit — tuning constants and the rust-orange / teal circuit-board palette.
// One job: every number the game balances on lives here, so tuning never touches logic.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const ARENA = { x: 24, y: 84, w: 1232, h: 600 };

export const PALETTE = {
  bg: '#171310',
  board: '#1e1a15',
  trace: '#2e2a22',
  rust: '#e8702a',
  rustDark: '#9a4a1a',
  amber: '#ffb347',
  teal: '#2fd6c8',
  tealDark: '#0f7a72',
  magenta: '#e0569b',
  cream: '#f5e9d3',
  dim: '#8a7f6d',
  danger: '#ff4d3d',
  coolant: '#4dd8ff',
};

export const PLAYER = {
  radius: 16,
  accel: 2600,
  maxSpeed: 340,
  friction: 0.86,
  fireCooldown: 0.14,
  bulletSpeed: 640,
  bulletDamage: 1,
  dashSpeed: 900,
  dashTime: 0.16,
  dashHeat: 34,
  heatCoolRate: 13,
  heatVentRate: 70,
  overheatStun: 1.2,
  invulnTime: 2.0,
  startLives: 3,
};

export const DRONE_TYPES = {
  scrapper: { hp: 1, speed: 120, radius: 15, score: 100, color: '#e8702a' },
  stinger: { hp: 2, speed: 70, radius: 16, score: 150, color: '#2fd6c8', fireInterval: 2.2 },
  spinner: { hp: 1, speed: 210, radius: 13, score: 200, color: '#e0569b' },
};

// Wave n spawns this many drones of each type, in escalating patterns.
export function waveComposition(n) {
  return {
    scrapper: 3 + n,
    stinger: n >= 2 ? 1 + Math.floor(n / 2) : 0,
    spinner: n >= 3 ? Math.floor(n / 2) : 0,
  };
}

export const SCORE = {
  waveClearBonus: 500,
  coolantPickup: 25,
  comboWindow: 3.0,
  comboStep: 0.5,
  comboMax: 3.0,
};
