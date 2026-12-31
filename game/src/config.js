// Sheet geometry and tuning constants for House & Hammer.
// The sheet is drawn top-down, hack on the left, house on the right.
export const W = 1280, H = 720;
export const SHEET = { x: 56, y: 132, w: 1168, h: 452 };
export const CENTER_Y = SHEET.y + SHEET.h / 2;
export const HACK = { x: 150, y: CENTER_Y };
export const TEE = { x: 1046, y: CENTER_Y };
export const HOUSE_R = [104, 70, 36, 11];       // 12ft, 8ft, 4ft, button (stylised)
export const STONE_R = 16;
export const HOG_X = 392;                        // near hog line
export const FAR_HOG_X = 872;                    // far hog line: stone must cross it
export const BACK_X = 1176;                      // back line: past it is out
export const FRICTION = 72;                      // px/s^2 ice deceleration
export const CURL = 15;                          // lateral accel at full spin, px/s^2
export const SWEEP_FRICTION = 0.88;              // sweeping multiplies friction
export const SWEEP_CURL = 0.55;                  // ...and straightens the line
export const TEAMS = [
  { id: 0, name: 'RED', label: 'Red', color: '#e23b3b', dark: '#8f1d1d', light: '#ff8a7a' },
  { id: 1, name: 'GOLD', label: 'Gold', color: '#f2b705', dark: '#9a7203', light: '#ffe08a' },
];
export const MENU = { x: 340, w: 600, y: 252, rowH: 52, gap: 10, rows: 5 };
export const SHOT_NAMES = ['Guard', 'Draw', 'Freeze', 'Takeout', 'Hit & Roll', 'Double'];
export function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
export function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
