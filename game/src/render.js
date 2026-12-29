// All drawing: pebbled ice, the house, granite stones with handles, brush
// trails, sweepers, aim guide and the scoreboard HUD.
import { W, H, SHEET, CENTER_Y, HACK, TEE, HOUSE_R, STONE_R, HOG_X, FAR_HOG_X, BACK_X, TEAMS, clamp } from './config.js';

let iceCanvas = null;
function makeIce() {
  iceCanvas = document.createElement('canvas'); iceCanvas.width = W; iceCanvas.height = H;
  const c = iceCanvas.getContext('2d');
  const g = c.createLinearGradient(0, SHEET.y, 0, SHEET.y + SHEET.h);
  g.addColorStop(0, '#dfeef7'); g.addColorStop(0.5, '#f4fafd'); g.addColorStop(1, '#d7e9f4');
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
  // House rings.
  const rings = ['#2b6cb0', '#ffffff', '#d53a3a', '#ffffff'];
  HOUSE_R.forEach((r, i) => {
    c.fillStyle = rings[i]; c.beginPath(); c.arc(TEE.x, TEE.y, r, 0, 6.29); c.fill();
    c.strokeStyle = 'rgba(30,60,90,0.35)'; c.lineWidth = 1.5; c.stroke();
  });
  // Lines: centre, tee, hog lines, back line.
  c.strokeStyle = 'rgba(43,108,176,0.55)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(SHEET.x, CENTER_Y); c.lineTo(SHEET.x + SHEET.w, CENTER_Y); c.stroke();
  c.beginPath(); c.moveTo(TEE.x, SHEET.y); c.lineTo(TEE.x, SHEET.y + SHEET.h); c.stroke();
  c.strokeStyle = '#d53a3a'; c.lineWidth = 7;
  for (const x of [HOG_X, FAR_HOG_X]) { c.beginPath(); c.moveTo(x, SHEET.y); c.lineTo(x, SHEET.y + SHEET.h); c.stroke(); }
  c.strokeStyle = 'rgba(43,108,176,0.8)'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(BACK_X, SHEET.y); c.lineTo(BACK_X, SHEET.y + SHEET.h); c.stroke();
  // Hack: two rubber footholds.
  c.fillStyle = '#33414e';
  for (const dy of [-13, 13]) { c.beginPath(); c.roundRect(HACK.x - 26, CENTER_Y + dy - 7, 30, 14, 5); c.fill(); }
  // Sheet border and side boards with rink sponsors.
  c.strokeStyle = '#7fb2d4'; c.lineWidth = 3; c.strokeRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h);
}

function drawBoards(c) {
  c.fillStyle = '#16324a'; c.fillRect(0, 0, W, H);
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
  c.fillStyle = 'rgba(20,50,80,0.28)';
  c.beginPath(); c.ellipse(3, 5, STONE_R, STONE_R * 0.82, 0, 0, 6.29); c.fill();
  const g = c.createRadialGradient(-5, -6, 3, 0, 0, STONE_R);
  g.addColorStop(0, '#8d99a6'); g.addColorStop(0.55, '#5b6773'); g.addColorStop(1, '#39434d');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, STONE_R, 0, 6.29); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.4;
  c.beginPath(); c.arc(0, 0, STONE_R - 3.5, 0, 6.29); c.stroke();
  // Coloured handle, rotating with the stone so the curl reads on screen.
  c.rotate(s.angle);
  c.fillStyle = t.color; c.beginPath(); c.arc(0, 0, 8.6, 0, 6.29); c.fill();
  c.fillStyle = t.dark; c.beginPath(); c.roundRect(-8.6, -3, 17.2, 6, 3); c.fill();
  c.fillStyle = t.light; c.beginPath(); c.arc(-3.4, -3.4, 2.4, 0, 6.29); c.fill();
  c.restore();
  if (highlight) {
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 2.4;
    c.setLineDash([6, 5]); c.beginPath(); c.arc(s.x, s.y, STONE_R + 6, 0, 6.29); c.stroke(); c.setLineDash([]);
  }
}

function drawBrushTrail(c, trail, now) {
  // The polished path the brushes leave: a glossy streak that fades behind the stone.
  for (const p of trail) {
    const age = (now - p.t) / 2600;
    if (age >= 1) continue;
    c.fillStyle = `rgba(255,255,255,${0.5 * (1 - age)})`;
    c.beginPath(); c.ellipse(p.x, p.y, 17, 10, p.ang, 0, 6.29); c.fill();
    c.fillStyle = `rgba(140,200,240,${0.35 * (1 - age)})`;
    c.beginPath(); c.ellipse(p.x, p.y, 11, 6, p.ang, 0, 6.29); c.fill();
  }
}

function drawSweepers(c, stone, sweeping, now) {
  if (!stone || !sweeping) return;
  const sp = Math.hypot(stone.vx, stone.vy); if (sp < 8) return;
  const ux = stone.vx / sp, uy = stone.vy / sp, px = -uy, py = ux;
  for (const side of [-1, 1]) {
    const bx = stone.x + ux * 40 + px * side * 27, by = stone.y + uy * 40 + py * side * 27;
    const sway = Math.sin(now / 55 + side) * 7;
    // Body leaning over the brush, team jacket, head with a cap.
    const hx = bx - ux * 22 + px * side * 12, hy = by - uy * 22 + py * side * 12;
    c.strokeStyle = '#22303c'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx - ux * 14 + px * side * 6, hy - uy * 14 + py * side * 6); c.stroke();
    c.strokeStyle = TEAMS[stone.team].color; c.lineWidth = 13;
    c.beginPath(); c.moveTo(hx, hy); c.lineTo(bx - ux * 8, by - uy * 8); c.stroke();
    c.fillStyle = '#f2c79b';
    c.beginPath(); c.arc(hx, hy, 8.5, 0, 6.29); c.fill();
    c.fillStyle = TEAMS[stone.team].dark;
    c.beginPath(); c.arc(hx, hy, 8.5, Math.atan2(uy, ux) + 2.4, Math.atan2(uy, ux) + 5.4); c.fill();
    c.strokeStyle = '#e8b13a'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(bx - ux * 14, by - uy * 14); c.lineTo(bx + px * sway, by + py * sway); c.stroke();
    c.fillStyle = '#d53a3a';
    c.beginPath(); c.ellipse(bx + px * sway, by + py * sway, 15, 6.5, Math.atan2(uy, ux), 0, 6.29); c.fill();
  }
}

function drawAim(c, state) {
  const { aim, power, spin } = state;
  const ang = Math.atan2(aim.y - HACK.y, aim.x - HACK.x);
  // Predicted line with curl, dotted, plus where the stone would rest.
  if (state.predicted) {
    c.fillStyle = 'rgba(22,60,95,0.75)';
    for (const p of state.predicted.path) { c.beginPath(); c.arc(p.x, p.y, 3.2, 0, 6.29); c.fill(); }
    const r = state.predicted;
    c.strokeStyle = TEAMS[state.turn].color; c.lineWidth = 3;
    c.beginPath(); c.arc(r.x, r.y, STONE_R + 3, 0, 6.29); c.stroke();
    c.beginPath(); c.moveTo(r.x - 7, r.y); c.lineTo(r.x + 7, r.y); c.moveTo(r.x, r.y - 7); c.lineTo(r.x, r.y + 7); c.stroke();
  }
  // Broom target where the skip stands.
  c.strokeStyle = '#16324a'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(aim.x, aim.y - 15); c.lineTo(aim.x, aim.y + 15); c.stroke();
  c.fillStyle = '#d53a3a'; c.beginPath(); c.ellipse(aim.x, aim.y + 17, 12, 5, 0, 0, 6.29); c.fill();
  // Power bar beside the hack.
  const bx = 84, by = CENTER_Y - 120, bh = 240;
  c.fillStyle = 'rgba(10,30,50,0.75)'; c.beginPath(); c.roundRect(bx - 14, by - 34, 52, bh + 68, 10); c.fill();
  c.fillStyle = '#fff'; c.font = '700 13px system-ui'; c.textAlign = 'center';
  c.fillText('WEIGHT', bx + 12, by - 14);
  const grad = c.createLinearGradient(0, by + bh, 0, by);
  grad.addColorStop(0, '#3fae5a'); grad.addColorStop(0.62, '#f2b705'); grad.addColorStop(1, '#e23b3b');
  c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.roundRect(bx, by, 24, bh, 6); c.fill();
  c.fillStyle = grad;
  const fh = bh * clamp(power, 0, 1);
  c.beginPath(); c.roundRect(bx, by + bh - fh, 24, fh, 6); c.fill();
  c.fillStyle = '#fff'; c.font = '800 15px system-ui';
  c.fillText(Math.round(power * 100) + '%', bx + 12, by + bh + 24);
  // Spin indicator.
  c.fillStyle = '#16324a'; c.font = '800 14px system-ui';
  c.fillText(spin < -0.15 ? '⟲ IN-TURN' : spin > 0.15 ? '⟳ OUT-TURN' : 'NO TURN', HACK.x + 30, CENTER_Y + 96);
  void ang;
}

function drawHud(c, state) {
  c.fillStyle = 'rgba(8,26,42,0.92)'; c.beginPath(); c.roundRect(16, 14, W - 32, 102, 14); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.16)'; c.stroke();
  c.textAlign = 'left'; c.fillStyle = '#fff';
  c.font = '900 30px system-ui, sans-serif'; c.fillText('HOUSE & HAMMER', 36, 56);
  c.font = '600 15px system-ui'; c.fillStyle = '#9fc6e2';
  c.fillText(state.mode === 'ai' ? 'You vs the AI skip' : 'Two players, one sheet', 37, 82);
  // End + hammer.
  c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '900 34px system-ui';
  c.fillText(`END ${state.end} / ${state.totalEnds}`, 470, 58);
  c.font = '700 16px system-ui'; c.fillStyle = TEAMS[state.hammer].light;
  c.fillText(`🔨 HAMMER: ${TEAMS[state.hammer].name}`, 470, 88);
  // Score table with per-end scores.
  const tx = 640, tw = 600;
  c.font = '700 14px system-ui'; c.fillStyle = '#9fc6e2';
  const cols = state.totalEnds;
  c.fillText('TEAM', tx + 44, 42);
  for (let i = 0; i < cols; i++) c.fillText(String(i + 1), tx + 120 + i * ((tw - 240) / cols), 42);
  c.fillText('TOTAL', tx + tw - 42, 42);
  TEAMS.forEach((t, ti) => {
    const y = 70 + ti * 32;
    c.fillStyle = t.color; c.beginPath(); c.arc(tx + 16, y - 6, 9, 0, 6.29); c.fill();
    c.fillStyle = '#fff'; c.font = '800 17px system-ui'; c.textAlign = 'left';
    c.fillText(t.name + (state.turn === ti && state.phase !== 'over' ? ' ●' : ''), tx + 32, y);
    c.textAlign = 'center'; c.font = '700 17px system-ui';
    for (let i = 0; i < cols; i++) {
      const v = state.endScores[i] ? state.endScores[i][ti] : null;
      c.fillStyle = v ? '#fff' : 'rgba(255,255,255,0.35)';
      c.fillText(v === null ? '·' : String(v), tx + 120 + i * ((tw - 240) / cols), y);
    }
    c.fillStyle = '#ffd76a'; c.font = '900 24px system-ui';
    c.fillText(String(state.score[ti]), tx + tw - 42, y + 2);
  });
  // Stones remaining as little handles, one row per team under the title.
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
  c.fillStyle = 'rgba(8,26,42,0.88)';
  const w = 640; c.beginPath(); c.roundRect((W - w) / 2, 252, w, 150, 18); c.fill();
  c.strokeStyle = '#ffd76a'; c.lineWidth = 2.5; c.stroke();
  c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '900 44px system-ui';
  c.fillText(state.banner.title, W / 2, 318);
  c.font = '600 21px system-ui'; c.fillStyle = '#cfe6f5';
  c.fillText(state.banner.sub, W / 2, 356);
  if (state.banner.hint) { c.font = '600 16px system-ui'; c.fillStyle = '#9fc6e2'; c.fillText(state.banner.hint, W / 2, 386); }
}

function drawMenu(c, state) {
  c.fillStyle = 'rgba(6,20,34,0.72)'; c.fillRect(0, 0, W, H);
  c.textAlign = 'center';
  c.fillStyle = '#fff'; c.font = '900 84px system-ui, sans-serif';
  c.fillText('HOUSE & HAMMER', W / 2, 208);
  c.font = '600 24px system-ui'; c.fillStyle = '#cfe6f5';
  c.fillText('Top-down curling: call the shot, set the weight, sweep it home.', W / 2, 250);
  const rows = [
    ['1', 'Play the AI skip', state.menuSel === 0],
    ['2', 'Two players, same sheet', state.menuSel === 1],
    ['3', `Ends: ${state.totalEnds}   (← → to change)`, state.menuSel === 2],
    ['4', `AI level: ${['Club', 'Pro', 'Champion'][state.difficulty]}   (← → to change)`, state.menuSel === 3],
  ];
  rows.forEach((r, i) => {
    const y = 318 + i * 62;
    c.fillStyle = r[2] ? 'rgba(255,215,106,0.92)' : 'rgba(255,255,255,0.1)';
    c.beginPath(); c.roundRect(W / 2 - 300, y - 38, 600, 52, 12); c.fill();
    c.fillStyle = r[2] ? '#16324a' : '#fff'; c.font = '800 24px system-ui';
    c.fillText(`${r[0]}   ${r[1]}`, W / 2, y - 4);
  });
  c.font = '600 17px system-ui'; c.fillStyle = '#9fc6e2';
  c.fillText('Mouse aims the broom · hold mouse / SPACE to charge weight, release to deliver', W / 2, 604);
  c.fillText('A / D set the turn (curl) · hold mouse while it runs to sweep · F fast-forward · M mute', W / 2, 632);
}

export function draw(c, state, now) {
  if (!iceCanvas) makeIce();
  drawBoards(c);
  c.drawImage(iceCanvas, 0, 0);
  drawBrushTrail(c, state.trail, now);
  const shot = state.counting && state.counting[0] ? state.counting[0].stone : null;
  for (const s of state.stones) if (!s.out) drawStone(c, s, s === shot && state.phase !== 'menu');
  if (state.phase === 'aim') {
    drawStone(c, { team: state.turn, x: HACK.x, y: HACK.y, angle: state.spin * 0.9 }, true);
    drawAim(c, state);
  }
  drawSweepers(c, state.running, state.sweeping, now);
  for (const p of state.sparks) {
    c.fillStyle = `rgba(255,255,255,${p.life})`;
    c.beginPath(); c.arc(p.x, p.y, 2.6, 0, 6.29); c.fill();
  }
  drawHud(c, state);
  // Call banner: what the skip asked for / what just happened.
  if (state.callText && state.phase !== 'menu') {
    c.textAlign = 'center'; c.font = '800 22px system-ui';
    const w = c.measureText(state.callText).width + 44;
    c.fillStyle = 'rgba(8,26,42,0.82)'; c.beginPath(); c.roundRect((W - w) / 2, 596, w, 40, 20); c.fill();
    c.fillStyle = '#ffd76a'; c.fillText(state.callText, W / 2, 624);
  }
  drawBanner(c, state);
  if (state.phase === 'menu') drawMenu(c, state);
}
