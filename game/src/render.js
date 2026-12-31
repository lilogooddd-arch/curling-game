// All drawing: pebbled ice, the house, granite stones with handles, brush
// trails, sweepers, aim guide, tutorial card, shot feedback and the HUD.
import { W, H, SHEET, CENTER_Y, HACK, TEE, HOUSE_R, STONE_R, HOG_X, FAR_HOG_X, BACK_X, TEAMS, MENU, clamp } from './config.js';

let iceCanvas = null;
function makeIce() {
  iceCanvas = document.createElement('canvas'); iceCanvas.width = W; iceCanvas.height = H;
  const c = iceCanvas.getContext('2d');
  const g = c.createLinearGradient(0, SHEET.y, 0, SHEET.y + SHEET.h);
  g.addColorStop(0, '#cfe6f4'); g.addColorStop(0.5, '#f7fcff'); g.addColorStop(1, '#c9e0f0');
  c.fillStyle = g; c.fillRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h);
  // Pebble: thousands of frozen droplets catching the light.
  let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let i = 0; i < 5200; i++) {
    const x = SHEET.x + rnd() * SHEET.w, y = SHEET.y + rnd() * SHEET.h, r = 0.6 + rnd() * 1.7;
    c.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.55)' : 'rgba(150,190,215,0.35)';
    c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill();
  }
  // Long skate scratches down the sheet.
  c.strokeStyle = 'rgba(170,205,228,0.28)'; c.lineWidth = 1;
  for (let i = 0; i < 46; i++) {
    const y = SHEET.y + rnd() * SHEET.h, x = SHEET.x + rnd() * 500;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 260 + rnd() * 520, y + (rnd() - 0.5) * 14); c.stroke();
  }
  // Faint rink logo painted under the ice at centre sheet.
  c.save(); c.translate(600, CENTER_Y); c.rotate(-0.0);
  c.fillStyle = 'rgba(43,108,176,0.10)'; c.font = '900 54px system-ui, sans-serif'; c.textAlign = 'center';
  c.fillText('HOUSE & HAMMER', 0, 18); c.restore();
  // House rings with a soft gloss so the target pops off the ice.
  const rings = ['#2b6cb0', '#ffffff', '#d53a3a', '#ffffff'];
  HOUSE_R.forEach((r, i) => {
    c.fillStyle = rings[i]; c.beginPath(); c.arc(TEE.x, TEE.y, r, 0, 6.29); c.fill();
    c.strokeStyle = 'rgba(30,60,90,0.35)'; c.lineWidth = 1.5; c.stroke();
  });
  const gloss = c.createRadialGradient(TEE.x - 34, TEE.y - 40, 8, TEE.x, TEE.y, HOUSE_R[0]);
  gloss.addColorStop(0, 'rgba(255,255,255,0.35)'); gloss.addColorStop(0.55, 'rgba(255,255,255,0)');
  c.fillStyle = gloss; c.beginPath(); c.arc(TEE.x, TEE.y, HOUSE_R[0], 0, 6.29); c.fill();
  // Lines: centre, tee, hog lines, back line.
  c.strokeStyle = 'rgba(43,108,176,0.55)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(SHEET.x, CENTER_Y); c.lineTo(SHEET.x + SHEET.w, CENTER_Y); c.stroke();
  c.beginPath(); c.moveTo(TEE.x, SHEET.y); c.lineTo(TEE.x, SHEET.y + SHEET.h); c.stroke();
  c.strokeStyle = '#d53a3a'; c.lineWidth = 7;
  for (const x of [HOG_X, FAR_HOG_X]) { c.beginPath(); c.moveTo(x, SHEET.y); c.lineTo(x, SHEET.y + SHEET.h); c.stroke(); }
  c.strokeStyle = 'rgba(43,108,176,0.8)'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(BACK_X, SHEET.y); c.lineTo(BACK_X, SHEET.y + SHEET.h); c.stroke();
  // Line labels so a first-time player can read the sheet.
  c.fillStyle = 'rgba(22,60,95,0.62)'; c.font = '800 13px system-ui'; c.textAlign = 'center';
  c.fillText('HOG LINE', FAR_HOG_X, SHEET.y + 20);
  c.fillText('BACK LINE', BACK_X, SHEET.y + 20);
  c.fillText('THE HOUSE', TEE.x, SHEET.y + SHEET.h - 12);
  // Hack: two rubber footholds.
  c.fillStyle = '#33414e';
  for (const dy of [-13, 13]) { c.beginPath(); c.roundRect(HACK.x - 26, CENTER_Y + dy - 7, 30, 14, 5); c.fill(); }
  c.strokeStyle = '#7fb2d4'; c.lineWidth = 3; c.strokeRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h);
  // Soft vignette inside the sheet edges.
  const v = c.createLinearGradient(0, SHEET.y, 0, SHEET.y + SHEET.h);
  v.addColorStop(0, 'rgba(20,60,100,0.16)'); v.addColorStop(0.18, 'rgba(20,60,100,0)');
  v.addColorStop(0.82, 'rgba(20,60,100,0)'); v.addColorStop(1, 'rgba(20,60,100,0.16)');
  c.fillStyle = v; c.fillRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h);
}

function drawBoards(c) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b3d5c'); g.addColorStop(0.55, '#122c44'); g.addColorStop(1, '#0a1e30');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const ads = [['POLAR POP', '#7fd4ff'], ['NORTHLIGHT', '#ffd76a'], ['GRANITE & CO', '#ffb3a0'], ['HOUSE & HAMMER', '#a8ffc9']];
  ads.forEach((a, i) => {
    const x = 70 + i * 300;
    c.fillStyle = '#0e2438'; c.beginPath(); c.roundRect(x, SHEET.y + SHEET.h + 14, 270, 40, 8); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.14)'; c.stroke();
    c.fillStyle = a[1]; c.font = '800 21px system-ui, sans-serif'; c.textAlign = 'center';
    c.fillText(a[0], x + 135, SHEET.y + SHEET.h + 41);
  });
}

export function drawStone(c, s, highlight) {
  const t = TEAMS[s.team];
  c.save(); c.translate(s.x, s.y);
  c.fillStyle = 'rgba(20,50,80,0.30)';
  c.beginPath(); c.ellipse(3, 6, STONE_R, STONE_R * 0.82, 0, 0, 6.29); c.fill();
  const g = c.createRadialGradient(-6, -7, 3, 0, 0, STONE_R);
  g.addColorStop(0, '#9aa7b4'); g.addColorStop(0.55, '#5b6773'); g.addColorStop(1, '#333d47');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, STONE_R, 0, 6.29); c.fill();
  // Granite speckle.
  c.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 9; i++) {
    const a = i * 2.39 + s.team, r = 6 + (i % 4) * 2.6;
    c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 1.1, 0, 6.29); c.fill();
  }
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.6;
  c.beginPath(); c.arc(0, 0, STONE_R - 3.5, 0, 6.29); c.stroke();
  // Coloured handle, rotating with the stone so the curl reads on screen.
  c.rotate(s.angle);
  c.fillStyle = t.color; c.beginPath(); c.arc(0, 0, 9.6, 0, 6.29); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1; c.stroke();
  c.fillStyle = t.dark; c.beginPath(); c.roundRect(-9.6, -3.4, 19.2, 6.8, 3.4); c.fill();
  c.fillStyle = t.light; c.beginPath(); c.arc(-3.8, -3.8, 2.7, 0, 6.29); c.fill();
  c.restore();
  if (highlight) {
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 2.4;
    c.setLineDash([6, 5]); c.beginPath(); c.arc(s.x, s.y, STONE_R + 6, 0, 6.29); c.stroke(); c.setLineDash([]);
  }
}

function drawBrushTrail(c, trail, now) {
  for (const p of trail) {
    const age = (now - p.t) / 2600;
    if (age >= 1) continue;
    c.fillStyle = `rgba(255,255,255,${0.5 * (1 - age)})`;
    c.beginPath(); c.ellipse(p.x, p.y, 18, 11, p.ang, 0, 6.29); c.fill();
    c.fillStyle = `rgba(140,200,240,${0.35 * (1 - age)})`;
    c.beginPath(); c.ellipse(p.x, p.y, 12, 7, p.ang, 0, 6.29); c.fill();
  }
}

// Two sweepers run with every delivered stone; brushes go down only while sweeping.
function drawSweepers(c, stone, sweeping, now) {
  if (!stone) return;
  const sp = Math.hypot(stone.vx, stone.vy); if (sp < 8) return;
  const ux = stone.vx / sp, uy = stone.vy / sp, px = -uy, py = ux;
  for (const side of [-1, 1]) {
    const bx = stone.x + ux * 42 + px * side * 28, by = stone.y + uy * 42 + py * side * 28;
    const sway = sweeping ? Math.sin(now / 48 + side) * 8 : Math.sin(now / 130 + side) * 2.5;
    const hx = bx - ux * 24 + px * side * 13, hy = by - uy * 24 + py * side * 13;
    // Legs mid-stride.
    const stride = Math.sin(now / 85 + side * 2.2) * 8;
    c.strokeStyle = '#22303c'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(hx, hy);
    c.lineTo(hx - ux * (13 + stride) + px * side * 7, hy - uy * (13 + stride) + py * side * 7); c.stroke();
    c.beginPath(); c.moveTo(hx, hy);
    c.lineTo(hx - ux * (13 - stride) - px * side * 2, hy - uy * (13 - stride) - py * side * 2); c.stroke();
    // Team jacket leaning over the brush.
    c.strokeStyle = TEAMS[stone.team].color; c.lineWidth = 11;
    c.beginPath(); c.moveTo(hx, hy); c.lineTo(bx - ux * 9, by - uy * 9); c.stroke();
    c.fillStyle = '#f2c79b';
    c.beginPath(); c.arc(hx, hy, 9.5, 0, 6.29); c.fill();
    c.fillStyle = TEAMS[stone.team].dark;
    c.beginPath(); c.arc(hx, hy, 9.5, Math.atan2(uy, ux) + 2.4, Math.atan2(uy, ux) + 5.4); c.fill();
    // Broom: planted and scrubbing while sweeping, carried clear otherwise.
    const lift = sweeping ? 0 : 9;
    c.strokeStyle = '#e8b13a'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(bx - ux * 15, by - uy * 15);
    c.lineTo(bx + px * sway - ux * lift, by + py * sway - uy * lift); c.stroke();
    c.fillStyle = sweeping ? '#d53a3a' : '#a86a6a';
    c.beginPath(); c.ellipse(bx + px * sway - ux * lift, by + py * sway - uy * lift, 16, 7, Math.atan2(uy, ux), 0, 6.29); c.fill();
  }
}

function weightWord(power) {
  return power < 0.3 ? 'GUARD' : power < 0.55 ? 'DRAW' : power < 0.8 ? 'FIRM' : 'TAKEOUT';
}

function drawAim(c, state) {
  const { aim, power, spin } = state;
  // Predicted line with curl: dots grow and brighten toward the resting spot.
  if (state.predicted) {
    const path = state.predicted.path;
    path.forEach((p, i) => {
      const f = path.length > 1 ? i / (path.length - 1) : 1;
      c.fillStyle = `rgba(22,60,95,${0.3 + 0.55 * f})`;
      c.beginPath(); c.arc(p.x, p.y, 2.2 + 2.4 * f, 0, 6.29); c.fill();
    });
    // Ghost of the stone where it would rest at this weight.
    const r = state.predicted;
    c.save(); c.globalAlpha = 0.55;
    drawStone(c, { team: state.turn, x: r.x, y: r.y, angle: spin * 2 }, false);
    c.restore();
    c.strokeStyle = TEAMS[state.turn].color; c.lineWidth = 3;
    c.beginPath(); c.arc(r.x, r.y, STONE_R + 5, 0, 6.29); c.stroke();
    c.fillStyle = 'rgba(10,30,50,0.78)';
    c.beginPath(); c.roundRect(r.x - 52, r.y - STONE_R - 46, 104, 22, 11); c.fill();
    c.fillStyle = '#fff'; c.font = '800 13px system-ui'; c.textAlign = 'center';
    c.fillText('RESTS HERE', r.x, r.y - STONE_R - 31);
  }
  // Broom target where the skip stands.
  c.strokeStyle = '#16324a'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(aim.x, aim.y - 15); c.lineTo(aim.x, aim.y + 15); c.stroke();
  c.fillStyle = '#d53a3a'; c.beginPath(); c.ellipse(aim.x, aim.y + 17, 12, 5, 0, 0, 6.29); c.fill();
  // Power bar beside the hack, with named weight zones.
  const bx = 84, by = CENTER_Y - 120, bh = 240;
  c.fillStyle = 'rgba(10,30,50,0.78)'; c.beginPath(); c.roundRect(bx - 14, by - 36, 118, bh + 92, 10); c.fill();
  c.fillStyle = '#fff'; c.font = '700 13px system-ui'; c.textAlign = 'center';
  c.fillText('WEIGHT', bx + 12, by - 15);
  const grad = c.createLinearGradient(0, by + bh, 0, by);
  grad.addColorStop(0, '#3fae5a'); grad.addColorStop(0.55, '#f2b705'); grad.addColorStop(1, '#e23b3b');
  c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.roundRect(bx, by, 24, bh, 6); c.fill();
  c.fillStyle = grad;
  const fh = bh * clamp(power, 0, 1);
  if (fh > 4) { c.beginPath(); c.roundRect(bx, by + bh - fh, 24, fh, 6); c.fill(); }
  // Zone ticks: guard / draw / takeout weights.
  c.font = '800 12px system-ui'; c.textAlign = 'left';
  for (const [p, label] of [[0.28, 'GUARD'], [0.4, 'DRAW ★'], [0.93, 'TAKEOUT']]) {
    const y = by + bh - bh * p;
    c.strokeStyle = '#fff'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(bx - 4, y); c.lineTo(bx + 28, y); c.stroke();
    c.fillStyle = label.includes('★') ? '#ffd76a' : '#cfe6f5';
    c.fillText(label, bx + 34, y + 4);
  }
  c.fillStyle = '#fff'; c.font = '800 16px system-ui'; c.textAlign = 'center';
  c.fillText(Math.round(power * 100) + '%', bx + 12, by + bh + 26);
  c.fillStyle = '#ffd76a'; c.font = '800 13px system-ui';
  c.fillText(state.charging ? weightWord(power) : 'HOLD TO CHARGE', bx + 45, by + bh + 48);
  // Spin indicator with the keys that change it.
  c.fillStyle = 'rgba(10,30,50,0.78)';
  c.beginPath(); c.roundRect(HACK.x - 8, CENTER_Y + 74, 196, 30, 15); c.fill();
  c.fillStyle = '#fff'; c.font = '800 14px system-ui'; c.textAlign = 'center';
  c.fillText((spin < -0.15 ? '⟲ IN-TURN' : spin > 0.15 ? '⟳ OUT-TURN' : 'NO TURN') + '   A / D', HACK.x + 90, CENTER_Y + 94);
}

function drawHud(c, state) {
  c.fillStyle = 'rgba(8,26,42,0.92)'; c.beginPath(); c.roundRect(16, 14, W - 32, 102, 14); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.16)'; c.stroke();
  c.textAlign = 'left'; c.fillStyle = '#fff';
  c.font = '900 30px system-ui, sans-serif'; c.fillText('HOUSE & HAMMER', 36, 56);
  c.font = '600 15px system-ui'; c.fillStyle = '#9fc6e2';
  c.fillText(state.mode === 'ai' ? `You (RED) vs the AI skip · ${['Club', 'Pro', 'Champion'][state.difficulty]}` : 'Two players, one sheet', 37, 82);
  c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '900 34px system-ui';
  c.fillText(`END ${state.end} / ${state.totalEnds}`, 470, 58);
  c.font = '700 16px system-ui'; c.fillStyle = TEAMS[state.hammer].light;
  c.fillText(`🔨 HAMMER: ${TEAMS[state.hammer].name}`, 470, 88);
  const tx = 640, tw = 600;
  c.font = '700 14px system-ui'; c.fillStyle = '#9fc6e2';
  const cols = state.totalEnds;
  c.fillText('TEAM', tx + 44, 42);
  for (let i = 0; i < cols; i++) c.fillText(String(i + 1), tx + 185 + i * ((tw - 300) / cols), 42);
  c.fillText('TOTAL', tx + tw - 42, 42);
  TEAMS.forEach((t, ti) => {
    const y = 70 + ti * 32;
    c.fillStyle = t.color; c.beginPath(); c.arc(tx + 16, y - 6, 9, 0, 6.29); c.fill();
    c.fillStyle = '#fff'; c.font = '800 17px system-ui'; c.textAlign = 'left';
    const who = state.mode === 'ai' ? (ti === 0 ? ' (YOU)' : ' (AI)') : '';
    c.fillText(t.name + who + (state.turn === ti && state.phase !== 'over' && state.phase !== 'menu' ? ' ●' : ''), tx + 32, y);
    c.textAlign = 'center'; c.font = '700 17px system-ui';
    for (let i = 0; i < cols; i++) {
      const v = state.endScores[i] ? state.endScores[i][ti] : null;
      c.fillStyle = v ? '#fff' : 'rgba(255,255,255,0.35)';
      c.fillText(v === null ? '·' : String(v), tx + 185 + i * ((tw - 300) / cols), y);
    }
    c.fillStyle = '#ffd76a'; c.font = '900 24px system-ui';
    c.fillText(String(state.score[ti]), tx + tw - 42, y + 2);
  });
  for (let ti = 0; ti < 2; ti++) {
    const left = state.order.slice(state.shotIndex).filter(t => t === ti).length;
    for (let i = 0; i < state.stonesPerTeam; i++) {
      const x = 44 + ti * 176 + i * 19, y = 100;
      c.fillStyle = i < left ? TEAMS[ti].color : 'rgba(255,255,255,0.15)';
      c.beginPath(); c.arc(x, y, 8, 0, 6.29); c.fill();
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.arc(x, y, 3.4, 0, 6.29); c.fill();
    }
  }
}

function drawBanner(c, state) {
  if (!state.banner) return;
  c.fillStyle = 'rgba(8,26,42,0.9)';
  const w = 660; c.beginPath(); c.roundRect((W - w) / 2, 248, w, 158, 18); c.fill();
  c.strokeStyle = '#ffd76a'; c.lineWidth = 2.5; c.stroke();
  c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '900 44px system-ui';
  c.fillText(state.banner.title, W / 2, 316);
  c.font = '600 21px system-ui'; c.fillStyle = '#cfe6f5';
  c.fillText(state.banner.sub, W / 2, 354);
  if (state.banner.hint) { c.font = '600 16px system-ui'; c.fillStyle = '#9fc6e2'; c.fillText(state.banner.hint, W / 2, 386); }
}

// First-match tutorial card: three steps, ticked off as the player does them.
function drawTutorial(c, state) {
  if (!state.tutorial || state.phase === 'menu') return;
  const steps = [
    '1 · Move the mouse to aim the broom',
    '2 · Hold mouse, release near 40% = draw weight',
    '3 · Sweep (hold) only if it looks short',
  ];
  const x = 420, y = 448, w = 440, h = 118;
  c.fillStyle = 'rgba(8,26,42,0.88)'; c.beginPath(); c.roundRect(x, y, w, h, 14); c.fill();
  c.strokeStyle = 'rgba(255,215,106,0.7)'; c.lineWidth = 1.6; c.stroke();
  c.textAlign = 'left'; c.fillStyle = '#ffd76a'; c.font = '900 16px system-ui';
  c.fillText('HOW TO THROW', x + 18, y + 28);
  steps.forEach((s, i) => {
    const done = state.tutorialStep > i, active = state.tutorialStep === i;
    c.fillStyle = done ? '#7fd48a' : active ? '#fff' : 'rgba(207,230,245,0.55)';
    c.font = (active ? '800' : '600') + ' 16.5px system-ui';
    c.fillText((done ? '✓ ' : '') + s, x + 18, y + 56 + i * 26);
  });
}

// Big shot feedback that pops and fades ("SHOT STONE!", "TAKEOUT!").
function drawFeedback(c, state, now) {
  const f = state.feedback;
  if (!f) return;
  const age = (now - f.t) / 1000;
  if (age > 1.9) return;
  const pop = age < 0.18 ? 0.7 + (age / 0.18) * 0.3 : 1;
  const alpha = age > 1.45 ? 1 - (age - 1.45) / 0.45 : 1;
  c.save(); c.translate(W / 2, 196); c.scale(pop, pop); c.globalAlpha = alpha;
  c.textAlign = 'center';
  c.font = '900 52px system-ui, sans-serif';
  c.lineWidth = 8; c.strokeStyle = 'rgba(8,26,42,0.85)';
  c.strokeText(f.text, 0, 0);
  c.fillStyle = f.color; c.fillText(f.text, 0, 0);
  if (f.sub) {
    c.font = '700 20px system-ui'; c.lineWidth = 5;
    c.strokeText(f.sub, 0, 34); c.fillStyle = '#fff'; c.fillText(f.sub, 0, 34);
  }
  c.restore();
}

function drawMenu(c, state, now) {
  c.fillStyle = 'rgba(6,20,34,0.66)'; c.fillRect(0, 0, W, H);
  // Decorative stones resting in the house behind the menu.
  const deco = [[0, TEE.x - 16, CENTER_Y - 20, 0.7], [1, TEE.x + 34, CENTER_Y + 30, 2.4],
    [0, TEE.x - 58, CENTER_Y + 44, 4.2], [1, TEE.x - 176, CENTER_Y + 10, 1.1]];
  for (const [team, x, y, angle] of deco) drawStone(c, { team, x, y, angle }, false);
  c.textAlign = 'center';
  const tg = c.createLinearGradient(0, 120, 0, 200);
  tg.addColorStop(0, '#ffffff'); tg.addColorStop(1, '#a8d4f0');
  c.font = '900 82px system-ui, sans-serif';
  c.lineWidth = 10; c.strokeStyle = 'rgba(8,26,42,0.8)';
  c.strokeText('HOUSE & HAMMER', W / 2, 192);
  c.fillStyle = tg; c.fillText('HOUSE & HAMMER', W / 2, 192);
  c.font = '600 23px system-ui'; c.fillStyle = '#e6f3fc';
  c.fillText('Top-down curling: call the shot, set the weight, sweep it home.', W / 2, 230);
  const rows = [
    '▶  Play the AI skip',
    '⚡  Quick match — 2 ends vs AI',
    '👥  Two players, same sheet',
    `Ends: ${state.totalEnds}    ◀ ▶`,
    `AI level: ${['Club', 'Pro', 'Champion'][state.difficulty]}    ◀ ▶`,
  ];
  rows.forEach((label, i) => {
    const y = MENU.y + i * (MENU.rowH + MENU.gap);
    const active = state.menuSel === i || state.menuHover === i;
    c.fillStyle = active ? 'rgba(255,215,106,0.95)' : 'rgba(10,34,54,0.88)';
    c.beginPath(); c.roundRect(MENU.x, y, MENU.w, MENU.rowH, 12); c.fill();
    c.strokeStyle = active ? '#fff2c4' : 'rgba(255,255,255,0.25)'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = active ? '#16324a' : '#fff'; c.font = '800 24px system-ui';
    c.fillText(label, W / 2, y + 35);
  });
  c.fillStyle = 'rgba(8,26,42,0.85)';
  c.beginPath(); c.roundRect(W / 2 - 470, 574, 940, 66, 14); c.fill();
  c.font = '600 17px system-ui'; c.fillStyle = '#cfe6f5';
  c.fillText('Click a row (or ↑ ↓ + ENTER) · Mouse aims · hold & release to throw · hold while it runs to sweep', W / 2, 602);
  c.fillText('A / D set the turn (curl) · F fast-forward · M mute · ESC menu', W / 2, 628);
}

export function draw(c, state, now) {
  if (!iceCanvas) makeIce();
  c.save();
  if (state.shake > 0.2) {
    c.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  drawBoards(c);
  c.drawImage(iceCanvas, 0, 0);
  drawBrushTrail(c, state.trail, now);
  const shotStone = state.counting && state.counting[0] ? state.counting[0].stone : null;
  for (const s of state.stones) {
    if (s.out) continue;
    // Motion streak behind a fast stone.
    const sp = Math.hypot(s.vx, s.vy);
    if (sp > 120) {
      c.strokeStyle = 'rgba(120,180,225,0.35)'; c.lineWidth = STONE_R * 1.1; c.lineCap = 'round';
      c.beginPath(); c.moveTo(s.x - s.vx / sp * 34, s.y - s.vy / sp * 34); c.lineTo(s.x, s.y); c.stroke();
    }
    drawStone(c, s, s === shotStone && state.phase !== 'menu');
  }
  if (state.phase === 'aim') {
    drawStone(c, { team: state.turn, x: HACK.x, y: HACK.y, angle: state.spin * 0.9 }, true);
    drawAim(c, state);
  }
  drawSweepers(c, state.running, state.sweeping, now);
  for (const p of state.sparks) {
    c.fillStyle = `rgba(255,255,255,${Math.max(0, p.life)})`;
    c.beginPath(); c.arc(p.x, p.y, 2.6, 0, 6.29); c.fill();
  }
  for (const p of state.confetti) {
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
    c.fillStyle = p.color; c.globalAlpha = Math.max(0, Math.min(1, p.life));
    c.fillRect(-4, -2.5, 8, 5); c.restore();
  }
  c.globalAlpha = 1;
  drawHud(c, state);
  if (state.callText && state.phase !== 'menu') {
    c.textAlign = 'center'; c.font = '800 22px system-ui';
    const w = c.measureText(state.callText).width + 44;
    c.fillStyle = 'rgba(8,26,42,0.85)'; c.beginPath(); c.roundRect((W - w) / 2, 652, w, 42, 21); c.fill();
    c.strokeStyle = 'rgba(255,215,106,0.5)'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = '#ffd76a'; c.fillText(state.callText, W / 2, 680);
  }
  drawTutorial(c, state);
  drawFeedback(c, state, now);
  drawBanner(c, state);
  if (state.phase === 'menu') drawMenu(c, state, now);
  c.restore();
}
