// Stone physics: ice friction, curl from handle rotation, elastic stone-on-stone
// collisions, and the sweeping effect that carries a stone farther and straighter.
import { SHEET, STONE_R, FRICTION, CURL, SWEEP_FRICTION, SWEEP_CURL, FAR_HOG_X, BACK_X, clamp } from './config.js';

export function makeStone(team, x, y) {
  return { team, x, y, vx: 0, vy: 0, spin: 0, angle: Math.random() * 6.28, moving: false, out: false, thrown: false, id: Math.random().toString(36).slice(2, 8) };
}
export function speed(s) { return Math.hypot(s.vx, s.vy); }

// Advance every stone by dt seconds. `sweeping` is true while the player brushes
// in front of the running stone. Returns collision events for sound and sparks.
export function stepStones(stones, dt, sweeping, running) {
  const hits = [];
  const sub = 4, h = dt / sub;
  for (let k = 0; k < sub; k++) {
    for (const s of stones) {
      if (s.out) continue;
      const sp = speed(s);
      if (sp <= 0) { s.moving = false; continue; }
      s.moving = true;
      const swept = sweeping && s === running;
      // Curl: a rotating stone bends sideways, most as it slows down.
      const bend = CURL * s.spin * clamp(1.15 - sp / 420, 0.25, 1) * (swept ? SWEEP_CURL : 1);
      const px = -s.vy / sp, py = s.vx / sp;
      s.vx += px * bend * h; s.vy += py * bend * h;
      const dec = FRICTION * (swept ? SWEEP_FRICTION : 1) * h;
      const ns = Math.max(0, sp - dec);
      if (ns === 0) { s.vx = 0; s.vy = 0; s.moving = false; }
      else { s.vx *= ns / sp; s.vy *= ns / sp; }
      s.x += s.vx * h; s.y += s.vy * h;
      s.angle += s.spin * h * 1.6;
      if (s.y < SHEET.y + STONE_R || s.y > SHEET.y + SHEET.h - STONE_R || s.x > BACK_X + 26) {
        if (s.thrown) s.out = true;
      }
    }
    for (let i = 0; i < stones.length; i++) for (let j = i + 1; j < stones.length; j++) {
      const a = stones[i], b = stones[j];
      if (a.out || b.out) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = STONE_R * 2;
      if (d === 0 || d >= min) continue;
      const nx = dx / d, ny = dy / d, overlap = (min - d) / 2;
      a.x -= nx * overlap; a.y -= ny * overlap; b.x += nx * overlap; b.y += ny * overlap;
      const rvn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rvn < 0) {
        const e = 0.92, imp = -(1 + e) * rvn / 2;
        a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny;
        a.spin *= 0.55; b.spin = clamp(b.spin + (a.spin - b.spin) * 0.3, -1, 1);
        hits.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, power: Math.min(1, -rvn / 260) });
      }
    }
  }
  return hits;
}

export function allStopped(stones) { return stones.every(s => s.out || speed(s) < 0.5); }

// A delivered stone that never crosses the far hog line (and touches nothing) is removed.
export function hogViolation(stone, touched) {
  return !touched && !stone.out && stone.x + STONE_R < FAR_HOG_X;
}

// Predict where a stone thrown with this velocity and spin comes to rest (no collisions).
// Used for the aim guide and by the AI skip.
export function predictRest(x, y, vx, vy, spin) {
  let px = x, py = y, dt = 1 / 60, guard = 0;
  const path = [];
  while (guard++ < 1400) {
    const sp = Math.hypot(vx, vy);
    if (sp < 2) break;
    const bend = CURL * spin * clamp(1.15 - sp / 420, 0.25, 1);
    vx += (-vy / sp) * bend * dt; vy += (vx / sp) * bend * dt;
    const ns = Math.max(0, sp - FRICTION * dt);
    vx *= ns / sp; vy *= ns / sp;
    px += vx * dt; py += vy * dt;
    if (guard % 9 === 0) path.push({ x: px, y: py });
    if (py < SHEET.y || py > SHEET.y + SHEET.h || px > BACK_X + 40) break;
  }
  return { x: px, y: py, path };
}

// Speed needed for a draw that stops at distance d along a straight line.
export function drawSpeed(distance) { return Math.sqrt(2 * FRICTION * Math.max(0, distance)); }
