// Game flow: menu, aiming, delivery, sweeping, scoring, ends and the match.
// Also carries the ?shot= presets the maker uses for screenshots: each one
// sets up a real position and lets the normal renderer draw it.
import { W, H, HACK, TEE, CENTER_Y, TEAMS, clamp } from './config.js';
import { makeStone, stepStones, allStopped, hogViolation, predictRest, drawSpeed, speed } from './physics.js';
import { scoreEnd, nextHammer, shotOrder, countingStones, matchWinner } from './rules.js';
import { planShot } from './ai.js';
import { draw } from './render.js';
import { initAudio, setRumble, clack, swish, chime, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);

const state = {
  phase: 'menu', mode: 'ai', difficulty: 1, totalEnds: 4, menuSel: 0,
  end: 1, hammer: 1, score: [0, 0], endScores: [], stonesPerTeam: 8,
  stones: [], order: [], shotIndex: 0, turn: 0,
  aim: { x: TEE.x, y: CENTER_Y }, power: 0, charging: false, spin: 0.8,
  running: null, sweeping: false, touched: false, trail: [], sparks: [],
  banner: null, callText: '', counting: [], predicted: null, aiTimer: 0, fast: false,
  mouse: { x: TEE.x, y: CENTER_Y, down: false },
};
state.order = shotOrder(state.hammer, state.stonesPerTeam);

function isHumanTurn() { return state.mode === '2p' || state.turn === 0; }

function newMatch() {
  state.end = 1; state.hammer = 1; state.score = [0, 0]; state.endScores = [];
  startEnd();
}
function startEnd() {
  state.stones = []; state.trail = []; state.sparks = [];
  state.order = shotOrder(state.hammer, state.stonesPerTeam);
  state.shotIndex = 0; state.banner = null;
  beginShot();
}
function beginShot() {
  state.turn = state.order[state.shotIndex];
  state.phase = 'aim'; state.power = 0; state.charging = false;
  state.running = null; state.sweeping = false; state.touched = false;
  state.aim = { x: TEE.x, y: CENTER_Y + (state.spin > 0 ? 34 : -34) };
  const left = state.order.length - state.shotIndex;
  state.callText = isHumanTurn()
    ? `${TEAMS[state.turn].name} to throw · ${left} stones left this end`
    : `AI skip is reading the house…`;
  state.aiTimer = 0;
  updatePrediction();
}
function updatePrediction() {
  const v = deliveryVelocity(state.power || 0.52);
  state.predicted = predictRest(HACK.x, HACK.y, v.vx, v.vy, state.spin);
}
function deliveryVelocity(power) {
  const ang = Math.atan2(state.aim.y - HACK.y, state.aim.x - HACK.x);
  const drawV = drawSpeed(Math.hypot(TEE.x - HACK.x, 0));
  const v = drawV * (0.62 + power * 0.95);
  return { vx: Math.cos(ang) * v, vy: Math.sin(ang) * v };
}
function deliver(vx, vy, spin, call) {
  const s = makeStone(state.turn, HACK.x, HACK.y);
  s.vx = vx; s.vy = vy; s.spin = spin; s.thrown = true; s.moving = true;
  state.stones.push(s); state.running = s; state.phase = 'running'; state.touched = false;
  state.callText = call || `${TEAMS[state.turn].name} delivers — hold mouse to sweep!`;
}
function finishShot() {
  setRumble(0);
  const s = state.running;
  if (s && hogViolation(s, state.touched)) {
    s.out = true;
    state.callText = 'Hogged! The stone never crossed the far hog line — removed.';
  }
  state.running = null; state.sweeping = false;
  state.counting = countingStones(state.stones);
  state.shotIndex++;
  if (state.shotIndex >= state.order.length) return finishEnd();
  state.phase = 'pause'; state.aiTimer = 0;
}
function finishEnd() {
  const { team, points } = scoreEnd(state.stones);
  const row = [0, 0]; if (team >= 0) { row[team] = points; state.score[team] += points; }
  state.endScores[state.end - 1] = row;
  state.hammer = nextHammer(state.hammer, team);
  const winner = matchWinner(state.score, state.end, state.totalEnds);
  chime(team === 0);
  if (winner >= 0) {
    state.phase = 'over';
    state.banner = {
      title: `${TEAMS[winner].name} WINS ${state.score[winner]}–${state.score[1 - winner]}`,
      sub: state.mode === 'ai' ? (winner === 0 ? 'You out-skipped the AI. The hammer is yours.' : 'The AI skip takes the match. Run it back?') : 'A fine match on one sheet.',
      hint: 'Press ENTER for a rematch · ESC for the menu',
    };
    state.callText = '';
  } else {
    state.phase = 'endbanner';
    state.banner = team < 0
      ? { title: `END ${state.end}: BLANKED`, sub: `No score — ${TEAMS[state.hammer].name} keeps the hammer 🔨`, hint: 'Press ENTER for the next end' }
      : { title: `END ${state.end}: ${TEAMS[team].name} +${points}`, sub: `Score ${state.score[0]}–${state.score[1]} · hammer to ${TEAMS[state.hammer].name} 🔨`, hint: winner === -2 ? 'Tied — extra end! Press ENTER' : 'Press ENTER for the next end' };
    if (winner === -2) state.totalEnds++;
  }
}
function nextEnd() { state.end++; state.banner = null; startEnd(); }

// ---- input ----
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
canvas.addEventListener('mousemove', e => {
  state.mouse = { ...toGame(e), down: state.mouse.down };
  if (state.phase === 'aim' && isHumanTurn()) { state.aim = { x: clamp(state.mouse.x, 420, 1220), y: clamp(state.mouse.y, 150, 570) }; updatePrediction(); }
});
canvas.addEventListener('mousedown', e => {
  initAudio(); state.mouse.down = true;
  if (state.phase === 'aim' && isHumanTurn()) state.charging = true;
});
window.addEventListener('mouseup', () => {
  state.mouse.down = false;
  if (state.phase === 'aim' && state.charging && isHumanTurn()) {
    state.charging = false;
    const v = deliveryVelocity(state.power);
    deliver(v.vx, v.vy, state.spin);
  }
});
window.addEventListener('keydown', e => {
  initAudio();
  const k = e.key.toLowerCase();
  if (k === 'm') { state.callText = toggleMute() ? 'Sound off' : 'Sound on'; return; }
  if (k === 'f') { state.fast = !state.fast; state.callText = state.fast ? 'Fast-forward on' : 'Fast-forward off'; return; }
  if (state.phase === 'menu') {
    if (k === 'arrowup' || k === 'w') state.menuSel = (state.menuSel + 3) % 4;
    if (k === 'arrowdown' || k === 's') state.menuSel = (state.menuSel + 1) % 4;
    if (k === 'arrowleft' || k === 'arrowright') {
      const d = k === 'arrowright' ? 1 : -1;
      if (state.menuSel === 2) state.totalEnds = [2, 4, 6, 8][clamp([2, 4, 6, 8].indexOf(state.totalEnds) + d, 0, 3)];
      if (state.menuSel === 3) state.difficulty = clamp(state.difficulty + d, 0, 2);
    }
    if (['1', '2', '3', '4'].includes(k)) state.menuSel = Number(k) - 1;
    if (k === 'enter' || k === ' ') {
      if (state.menuSel === 0) { state.mode = 'ai'; newMatch(); }
      else if (state.menuSel === 1) { state.mode = '2p'; newMatch(); }
      else state.menuSel = 0;
    }
    return;
  }
  if (k === 'escape') { state.phase = 'menu'; state.banner = null; setRumble(0); return; }
  if (k === 'enter') {
    if (state.phase === 'endbanner') nextEnd();
    else if (state.phase === 'over') newMatch();
    return;
  }
  if (state.phase === 'aim' && isHumanTurn()) {
    if (k === 'a' || k === 'arrowleft') { state.spin = clamp(state.spin - 0.4, -1, 1); updatePrediction(); }
    if (k === 'd' || k === 'arrowright') { state.spin = clamp(state.spin + 0.4, -1, 1); updatePrediction(); }
    if (k === 'q') { state.aim.y -= 4; updatePrediction(); }
    if (k === 'e') { state.aim.y += 4; updatePrediction(); }
    if (k === ' ' && !state.charging) state.charging = true;
  }
});
window.addEventListener('keyup', e => {
  if (e.key === ' ' && state.phase === 'aim' && state.charging && isHumanTurn()) {
    state.charging = false;
    const v = deliveryVelocity(state.power);
    deliver(v.vx, v.vy, state.spin);
  }
});

// ---- update ----
let last = performance.now(), swishAt = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000) * (state.fast ? 2.6 : 1);
  last = now;
  if (state.frozen) { draw(ctx, state, now); requestAnimationFrame(frame); return; }

  if (state.phase === 'aim') {
    if (isHumanTurn()) {
      if (state.charging) { state.power = clamp(state.power + dt * 0.55, 0, 1); updatePrediction(); }
    } else {
      state.aiTimer += dt;
      if (state.aiTimer > 1.15) {
        const plan = planShot(state, state.difficulty);
        state.aiSweep = plan.sweep;
        deliver(plan.vx, plan.vy, plan.spin, `AI calls: ${plan.call}!`);
      }
    }
  } else if (state.phase === 'running') {
    const humanSweep = isHumanTurn() && (state.mouse.down);
    const aiSweep = !isHumanTurn() && state.aiSweep && state.running && speed(state.running) > 60;
    state.sweeping = !!(humanSweep || aiSweep);
    if (state.sweeping && state.running && speed(state.running) > 25) {
      const s = state.running, sp = speed(s);
      state.trail.push({ x: s.x + s.vx / sp * 30, y: s.y + s.vy / sp * 30, ang: Math.atan2(s.vy, s.vx), t: now });
      if (now - swishAt > 340) { swish(); swishAt = now; }
    }
    const hits = stepStones(state.stones, dt, state.sweeping, state.running);
    for (const h of hits) {
      state.touched = true; clack(h.power);
      for (let i = 0; i < 7; i++) state.sparks.push({ x: h.x, y: h.y, vx: (Math.random() - 0.5) * 130, vy: (Math.random() - 0.5) * 130, life: 1 });
    }
    if (state.running) setRumble(clamp(speed(state.running) / 380, 0, 1));
    if (allStopped(state.stones)) finishShot();
  } else if (state.phase === 'pause') {
    state.aiTimer += dt;
    if (state.aiTimer > 0.85) beginShot();
  }
  state.trail = state.trail.filter(p => now - p.t < 2600);
  for (const p of state.sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 2.4; }
  state.sparks = state.sparks.filter(p => p.life > 0);
  draw(ctx, state, now);
  requestAnimationFrame(frame);
}

// ---- screenshot presets: real positions, drawn by the normal renderer ----
function preset(name) {
  state.mode = 'ai'; state.totalEnds = 4; state.end = 3; state.hammer = 1;
  state.score = [3, 2]; state.endScores = [[2, 0], [1, 2]];
  state.order = shotOrder(state.hammer, state.stonesPerTeam);
  const put = (team, x, y, angle) => { const s = makeStone(team, x, y); s.thrown = true; s.angle = angle; state.stones.push(s); return s; };
  if (name === 'aim') {
    state.shotIndex = 8; put(1, TEE.x - 18, CENTER_Y - 30, 0.6); put(0, TEE.x + 42, CENTER_Y + 38, 2.1);
    put(1, TEE.x - 168, CENTER_Y + 12, 1.2); put(0, TEE.x - 60, CENTER_Y - 74, 4.0);
    beginShot(); state.power = 0.42; state.spin = 0.8;
    state.aim = { x: TEE.x - 6, y: CENTER_Y - 48 }; updatePrediction();
    state.callText = 'RED to throw · draw weight, out-turn — hold to charge!';
  } else if (name === 'slide') {
    state.shotIndex = 6; put(0, TEE.x - 30, CENTER_Y + 44, 1.4); put(1, TEE.x + 8, CENTER_Y - 52, 3.3);
    put(1, TEE.x - 190, CENTER_Y - 16, 0.2);
    state.turn = 0; state.phase = 'running';
    const s = put(0, 700, CENTER_Y + 66, 0.9); s.vx = 205; s.vy = -16; s.spin = 0.8; s.moving = true;
    state.running = s; state.sweeping = true; state.aiSweep = true;
    const now = performance.now();
    for (let i = 0; i < 26; i++) state.trail.push({ x: 700 - i * 15, y: CENTER_Y + 66 + i * 1.15, ang: -0.08, t: now - i * 70 });
    state.callText = 'Sweep! Hold the mouse to carry it farther and straighter';
    state.frozen = true;
  } else if (name === 'house') {
    state.shotIndex = 13;
    put(0, TEE.x - 14, CENTER_Y - 12, 0.7); put(1, TEE.x + 30, CENTER_Y + 26, 2.4);
    put(0, TEE.x - 52, CENTER_Y + 40, 4.2); put(1, TEE.x - 70, CENTER_Y - 48, 1.1);
    put(0, TEE.x + 74, CENTER_Y - 30, 5.3); put(1, TEE.x - 176, CENTER_Y + 8, 2.9);
    put(0, TEE.x - 150, CENTER_Y - 66, 0.4); put(1, TEE.x + 96, CENTER_Y + 58, 3.8);
    state.turn = 1; state.phase = 'pause';
    const now = performance.now();
    for (let i = 0; i < 20; i++) state.trail.push({ x: TEE.x - 190 + i * 9, y: CENTER_Y + 52 - i * 2.6, ang: -0.28, t: now - i * 60 });
    state.counting = countingStones(state.stones);
    state.callText = 'End 3 · RED sits shot stone — GOLD has the hammer 🔨';
  } else if (name === 'score') {
    state.shotIndex = 16;
    put(0, TEE.x - 10, CENTER_Y - 8, 0.7); put(0, TEE.x + 38, CENTER_Y + 30, 2.4);
    put(1, TEE.x - 64, CENTER_Y + 44, 1.1); put(0, TEE.x - 58, CENTER_Y - 52, 4.2);
    put(1, TEE.x + 84, CENTER_Y - 36, 3.8);
    state.endScores = [[2, 0], [1, 2], [2, 0]]; state.score = [5, 2]; state.hammer = 1;
    state.phase = 'endbanner'; state.turn = 0;
    state.counting = countingStones(state.stones);
    state.banner = { title: 'END 3: RED +2', sub: 'Score 5–2 · hammer to GOLD 🔨', hint: 'Press ENTER for the next end' };
    state.callText = '';
  }
}
const shot = params.get('shot');
if (shot) preset(shot);
requestAnimationFrame(frame);
