// The AI skip: reads the house, calls a shot (draw, guard, freeze or takeout),
// then delivers it with human-like error scaled by difficulty.
import { HACK, TEE, HOUSE_R, clamp, dist } from './config.js';
import { predictRest, drawSpeed } from './physics.js';
import { countingStones } from './rules.js';

function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; }

// Solve a delivery that rests near (tx,ty): search spin and speed around the draw weight.
function solveDraw(tx, ty, spin) {
  let best = null;
  for (const sp of [spin, spin * 0.6, -spin]) {
    for (let f = 0.94; f <= 1.07; f += 0.015) {
      for (let aOff = -0.05; aOff <= 0.05; aOff += 0.01) {
        const ang = Math.atan2(ty - HACK.y, tx - HACK.x) + aOff;
        const v = drawSpeed(Math.hypot(tx - HACK.x, ty - HACK.y)) * f;
        const rest = predictRest(HACK.x, HACK.y, Math.cos(ang) * v, Math.sin(ang) * v, sp);
        const err = Math.hypot(rest.x - tx, rest.y - ty);
        if (!best || err < best.err) best = { err, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, spin: sp };
      }
    }
  }
  return best;
}

export function planShot(state, difficulty) {
  const me = state.turn, stones = state.stones.filter(s => !s.out);
  const ranked = countingStones(stones);
  const mine = ranked.filter(r => r.stone.team === me);
  const theirs = ranked.filter(r => r.stone.team !== me);
  const stonesLeft = state.order.length - state.shotIndex;
  const err = [0.055, 0.032, 0.016][difficulty]; // club, pro, champion
  let call = 'Draw', tx = TEE.x, ty = TEE.y + (Math.random() < 0.5 ? -26 : 26), weight = 1;

  if (theirs.length && (!mine.length || theirs[0].d < mine[0].d)) {
    // Opponent sits shot: take it out if we have stones to spare, else freeze onto it.
    const target = theirs[0].stone;
    if (stonesLeft > 2 || mine.length === 0) { call = 'Takeout'; tx = target.x; ty = target.y; weight = 1.55; }
    else { call = 'Freeze'; tx = target.x - 34; ty = target.y; }
  } else if (mine.length && stonesLeft > 4 && Math.random() < 0.55) {
    call = 'Guard'; tx = TEE.x - HOUSE_R[0] - 88; ty = TEE.y + (mine[0].stone.y - TEE.y) * 0.7;
  } else if (mine.length >= 2 && theirs.length === 0) {
    call = 'Draw'; tx = TEE.x + 44; ty = TEE.y + (mine[0].stone.y > TEE.y ? -52 : 52);
  }

  const spin = ty > HACK.y ? -0.8 : 0.8;
  let shot;
  if (call === 'Takeout') {
    const ang = Math.atan2(ty - HACK.y, tx - HACK.x);
    const v = drawSpeed(Math.hypot(tx - HACK.x, ty - HACK.y)) * weight;
    shot = { vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, spin: spin * 0.35 };
  } else shot = solveDraw(tx, ty, spin);

  const aErr = gauss() * err, vErr = 1 + gauss() * err * 1.15;
  const ang = Math.atan2(shot.vy, shot.vx) + aErr, v = Math.hypot(shot.vx, shot.vy) * vErr;
  return {
    call, tx, ty,
    vx: Math.cos(ang) * v, vy: Math.sin(ang) * v,
    spin: clamp(shot.spin + gauss() * 0.12, -1, 1),
    sweep: Math.random() < 0.75,
  };
}
