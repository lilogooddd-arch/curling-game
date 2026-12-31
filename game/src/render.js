// All drawing: arena boards, glossy pebbled ice, the house, granite stones,
// sweepers, aim guide, tutorial card, shot feedback, HUD and menu.
// Visual language: deep-navy arena, cyan ice, one gold accent, glass panels.
import { W, H, SHEET, CENTER_Y, HACK, TEE, HOUSE_R, STONE_R, HOG_X, FAR_HOG_X, BACK_X, TEAMS, MENU, clamp } from './config.js';

const GOLD = '#f5c542';
const INK = '#0a2238';

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

// Frosted dark-glass panel with a hairline top highlight.
function glass(c, x, y, w, h, r, alpha = 0.88) {
  c.save();
  c.shadowColor = 'rgba(2,12,24,0.45)'; c.shadowBlur = 18; c.shadowOffsetY = 6;
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, `rgba(18,48,74,${alpha})`);
  g.addColorStop(1, `rgba(7,26,44,${alpha})`);
  c.fillStyle = g; rr(c, x, y, w, h, r); c.fill();
  c.shadowColor = 'transparent';
  c.strokeStyle = 'rgba(255,255,255,0.20)'; c.lineWidth = 1; rr(c, x + 0.5, y + 0.5, w - 1, h - 1, r); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.10)';
  c.beginPath(); c.moveTo(x + r, y + 1.5); c.lineTo(x + w - r, y + 1.5); c.stroke();
  c.restore();
}

let iceCanvas = null;
function makeIce() {
  iceCanvas = document.createElement('canvas'); iceCanvas.width = W; iceCanvas.height = H;
  const c = iceCanvas.getContext('2d');
  let seed = 987654321; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;

  // Sheet slab: drop shadow + board edge, then clip everything to the ice.
  c.save();
  c.shadowColor = 'rgba(0,8,18,0.65)'; c.shadowBlur = 34; c.shadowOffsetY = 12;
  c.fillStyle = '#d9edf9'; rr(c, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 18); c.fill();
  c.restore();
  c.save(); rr(c, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 18); c.clip();

  // Ice body: diagonal light falloff, cooler at both ends.
  const g = c.createLinearGradient(SHEET.x, SHEET.y, SHEET.x + SHEET.w, SHEET.y + SHEET.h);
  g.addColorStop(0, '#c4dff2'); g.addColorStop(0.32, '#eef8ff');
  g.addColorStop(0.62, '#e2f1fb'); g.addColorStop(1, '#b7d6ec');
  c.fillStyle = g; c.fillRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h);

  // Arena light pools reflected in the ice.
  for (const [lx, ly, lr, a] of [[330, 240, 360, 0.30], [760, 500, 420, 0.22], [1060, 260, 300, 0.26]]) {
    const pool = c.createRadialGradient(lx, ly, 10, lx, ly, lr);
    pool.addColorStop(0, `rgba(255,255,255,${a})`); pool.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = pool; c.fillRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h);
  }
  // Long polished sheen bands running down the sheet.
  c.save(); c.translate(640, CENTER_Y); c.rotate(-0.055);
  for (const [by, bh, a] of [[-150, 54, 0.10], [-40, 90, 0.13], [96, 44, 0.09]]) {
    const band = c.createLinearGradient(0, by, 0, by + bh);
    band.addColorStop(0, 'rgba(255,255,255,0)');
    band.addColorStop(0.5, `rgba(255,255,255,${a})`);
    band.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = band; c.fillRect(-640, by, 1280, bh);
  }
  c.restore();

  // Pebble: fine frozen droplets, kept subtle so the ice reads clean.
  for (let i = 0; i < 4200; i++) {
    const x = SHEET.x + rnd() * SHEET.w, y = SHEET.y + rnd() * SHEET.h, r = 0.5 + rnd() * 1.3;
    c.fillStyle = rnd() < 0.55 ? 'rgba(255,255,255,0.38)' : 'rgba(130,175,210,0.20)';
    c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill();
  }
  // Skate scratches and old sweep arcs.
  c.lineWidth = 1;
  for (let i = 0; i < 34; i++) {
    const y = SHEET.y + rnd() * SHEET.h, x = SHEET.x + rnd() * 480;
    c.strokeStyle = `rgba(150,195,228,${0.10 + rnd() * 0.14})`;
    c.beginPath(); c.moveTo(x, y);
    c.quadraticCurveTo(x + 300, y + (rnd() - 0.5) * 22, x + 300 + rnd() * 420, y + (rnd() - 0.5) * 16);
    c.stroke();
  }

  // Centre watermark, quieter and letterspaced.
  c.save(); c.translate(598, CENTER_Y);
  c.fillStyle = 'rgba(36,96,150,0.085)'; c.font = '900 46px system-ui, sans-serif'; c.textAlign = 'center';
  try { c.letterSpacing = '10px'; } catch (e) { /* older canvas */ }
  c.fillText('HOUSE & HAMMER', 0, 16); c.restore();

  // House: painted rings with radial shading, inner shadow and a gloss sweep.
  const ringCols = [
    ['#3d84c6', '#1d5c96'], ['#ffffff', '#dbe9f4'], ['#e05252', '#b02a2a'], ['#ffffff', '#e3eef7'],
  ];
  c.save();
  c.shadowColor = 'rgba(24,70,115,0.35)'; c.shadowBlur = 16; c.shadowOffsetY = 4;
  c.fillStyle = '#1d5c96'; c.beginPath(); c.arc(TEE.x, TEE.y, HOUSE_R[0], 0, 6.29); c.fill();
  c.restore();
  HOUSE_R.forEach((r, i) => {
    const rg = c.createRadialGradient(TEE.x - r * 0.35, TEE.y - r * 0.4, r * 0.1, TEE.x, TEE.y, r);
    rg.addColorStop(0, ringCols[i][0]); rg.addColorStop(1, ringCols[i][1]);
    c.fillStyle = rg; c.beginPath(); c.arc(TEE.x, TEE.y, r, 0, 6.29); c.fill();
    c.strokeStyle = 'rgba(18,52,84,0.28)'; c.lineWidth = 1.2; c.stroke();
  });
  // Button dot.
  const btn = c.createRadialGradient(TEE.x - 3, TEE.y - 4, 1, TEE.x, TEE.y, 11);
  btn.addColorStop(0, '#ff7a6b'); btn.addColorStop(1, '#c22f2f');
  c.fillStyle = btn; c.beginPath(); c.arc(TEE.x, TEE.y, 11, 0, 6.29); c.fill();
  const gloss = c.createRadialGradient(TEE.x - 40, TEE.y - 48, 6, TEE.x, TEE.y, HOUSE_R[0]);
  gloss.addColorStop(0, 'rgba(255,255,255,0.34)'); gloss.addColorStop(0.5, 'rgba(255,255,255,0)');
  c.fillStyle = gloss; c.beginPath(); c.arc(TEE.x, TEE.y, HOUSE_R[0], 0, 6.29); c.fill();

  // Lines: centre + tee hairlines, hog lines with a white edge, back line.
  c.strokeStyle = 'rgba(43,108,176,0.42)'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(SHEET.x, CENTER_Y); c.lineTo(SHEET.x + SHEET.w, CENTER_Y); c.stroke();
  c.beginPath(); c.moveTo(TEE.x, SHEET.y); c.lineTo(TEE.x, SHEET.y + SHEET.h); c.stroke();
  for (const x of [HOG_X, FAR_HOG_X]) {
    const hg = c.createLinearGradient(x - 5, 0, x + 5, 0);
    hg.addColorStop(0, '#b02a2a'); hg.addColorStop(0.5, '#e05252'); hg.addColorStop(1, '#b02a2a');
    c.fillStyle = hg; c.fillRect(x - 4, SHEET.y, 8, SHEET.h);
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(x - 5, SHEET.y, 1.4, SHEET.h); c.fillRect(x + 3.6, SHEET.y, 1.4, SHEET.h);
  }
  c.fillStyle = 'rgba(29,92,150,0.75)'; c.fillRect(BACK_X - 2, SHEET.y, 4, SHEET.h);

  // Line labels as small frosted pills.
  const label = (text, x, y) => {
    c.font = '800 11.5px system-ui'; const w = c.measureText(text).width + 20;
    c.fillStyle = 'rgba(240,249,255,0.72)'; rr(c, x - w / 2, y - 11, w, 22, 11); c.fill();
    c.strokeStyle = 'rgba(36,96,150,0.25)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = 'rgba(22,60,95,0.85)'; c.textAlign = 'center'; c.fillText(text, x, y + 4);
  };
  label('HOG LINE', FAR_HOG_X, SHEET.y + 24);
  label('BACK LINE', BACK_X, SHEET.y + 24);
  label('THE HOUSE', TEE.x, SHEET.y + SHEET.h - 24);

  // Hack: brushed-metal plates with rubber footholds.
  for (const dy of [-14, 14]) {
    const mg = c.createLinearGradient(HACK.x - 30, 0, HACK.x + 4, 0);
    mg.addColorStop(0, '#5a6b7a'); mg.addColorStop(0.5, '#93a5b5'); mg.addColorStop(1, '#46545f');
    c.fillStyle = mg; rr(c, HACK.x - 30, CENTER_Y + dy - 8, 34, 16, 5); c.fill();
    c.fillStyle = '#232e38'; rr(c, HACK.x - 24, CENTER_Y + dy - 5, 20, 10, 4); c.fill();
  }

  // Inner edge shading so the slab has thickness.
  const edge = (x0, y0, x1, y1) => {
    const eg = c.createLinearGradient(x0, y0, x1, y1);
    eg.addColorStop(0, 'rgba(20,60,100,0.20)'); eg.addColorStop(1, 'rgba(20,60,100,0)');
    c.fillStyle = eg; c.fillRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h);
  };
  edge(0, SHEET.y, 0, SHEET.y + 46); edge(0, SHEET.y + SHEET.h, 0, SHEET.y + SHEET.h - 46);
  edge(SHEET.x, 0, SHEET.x + 40, 0); edge(SHEET.x + SHEET.w, 0, SHEET.x + SHEET.w - 40, 0);
  c.restore();

  // Board rim around the ice.
  const rim = c.createLinearGradient(0, SHEET.y, 0, SHEET.y + SHEET.h);
  rim.addColorStop(0, '#8fc3e8'); rim.addColorStop(0.5, '#4d84b4'); rim.addColorStop(1, '#2c5c86');
  c.strokeStyle = rim; c.lineWidth = 3; rr(c, SHEET.x - 1.5, SHEET.y - 1.5, SHEET.w + 3, SHEET.h + 3, 19); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1;
  rr(c, SHEET.x + 1, SHEET.y + 1, SHEET.w - 2, SHEET.h - 2, 17); c.stroke();
}

function drawBoards(c) {
  const g = c.createRadialGradient(W / 2, -140, 120, W / 2, H / 2, 980);
  g.addColorStop(0, '#1d4568'); g.addColorStop(0.55, '#102c46'); g.addColorStop(1, '#07182b');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // Floodlight glows washing down from the rafters.
  for (const lx of [210, 640, 1070]) {
    const cone = c.createRadialGradient(lx, -60, 10, lx, -60, 520);
    cone.addColorStop(0, 'rgba(170,220,255,0.16)'); cone.addColorStop(1, 'rgba(170,220,255,0)');
    c.fillStyle = cone; c.fillRect(0, 0, W, H);
  }
  // Advertising boards along the bottom, lit like rink signage.
  const ads = [['POLAR POP', '#7fd4ff'], ['NORTHLIGHT', '#ffd76a'], ['GRANITE & CO', '#ffb3a0'], ['HOUSE & HAMMER', '#a8ffc9']];
  ads.forEach((a, i) => {
    const x = 70 + i * 300, y = SHEET.y + SHEET.h + 14;
    const ag = c.createLinearGradient(0, y, 0, y + 40);
    ag.addColorStop(0, 'rgba(26,62,94,0.95)'); ag.addColorStop(1, 'rgba(10,32,52,0.95)');
    c.fillStyle = ag; rr(c, x, y, 270, 40, 9); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.10)'; rr(c, x + 2, y + 2, 266, 15, 7); c.fill();
    c.save(); c.shadowColor = a[1]; c.shadowBlur = 12;
    c.fillStyle = a[1]; c.font = '800 20px system-ui, sans-serif'; c.textAlign = 'center';
    try { c.letterSpacing = '2px'; } catch (e) { /* older canvas */ }
    c.fillText(a[0], x + 135, y + 27); c.restore();
  });
}

export function drawStone(c, s, highlight) {
  const t = TEAMS[s.team];
  c.save(); c.translate(s.x, s.y);
  // Contact shadow, soft and offset away from the light.
  c.fillStyle = 'rgba(16,44,72,0.34)';
  c.beginPath(); c.ellipse(3.5, 6.5, STONE_R + 1, (STONE_R + 1) * 0.8, 0, 0, 6.29); c.fill();
  // Granite body with a bevelled rim.
  const g = c.createRadialGradient(-6, -8, 2, 0, 0, STONE_R + 2);
  g.addColorStop(0, '#c3cedb'); g.addColorStop(0.45, '#7e8b9b');
  g.addColorStop(0.82, '#4a5663'); g.addColorStop(1, '#2c353f');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, STONE_R, 0, 6.29); c.fill();
  c.strokeStyle = 'rgba(10,22,36,0.55)'; c.lineWidth = 1; c.stroke();
  // Speckle fixed to the stone, so it rotates as the stone curls.
  c.save(); c.rotate(s.angle);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.39996 + s.team * 1.7, r = 4.5 + ((i * 37) % 10);
    c.fillStyle = i % 3 ? 'rgba(255,255,255,0.30)' : 'rgba(20,30,42,0.35)';
    c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 0.9 + (i % 3) * 0.35, 0, 6.29); c.fill();
  }
  c.restore();
  // Polished running band catching the light.
  c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 1.7;
  c.beginPath(); c.arc(0, 0, STONE_R - 3.2, -2.5, -0.7); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.22)';
  c.beginPath(); c.arc(0, 0, STONE_R - 3.2, 0, 6.29); c.stroke();
  // Handle: glossy team-colour cap, grip bar and centre bolt.
  c.rotate(s.angle);
  const hg = c.createRadialGradient(-3.5, -4, 1, 0, 0, 10);
  hg.addColorStop(0, t.light); hg.addColorStop(0.55, t.color); hg.addColorStop(1, t.dark);
  c.fillStyle = hg; c.beginPath(); c.arc(0, 0, 9.8, 0, 6.29); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.30)'; c.lineWidth = 1; c.stroke();
  const bar = c.createLinearGradient(0, -3.6, 0, 3.6);
  bar.addColorStop(0, t.light); bar.addColorStop(0.5, t.color); bar.addColorStop(1, t.dark);
  c.fillStyle = bar; rr(c, -10, -3.6, 20, 7.2, 3.6); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.22)'; c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.85)';
  c.beginPath(); c.ellipse(-4.2, -4.6, 3.4, 2.1, -0.6, 0, 6.29); c.fill();
  c.fillStyle = '#e8eef4'; c.beginPath(); c.arc(0, 0, 2.1, 0, 6.29); c.fill();
  c.fillStyle = '#5a6b7a'; c.beginPath(); c.arc(0, 0, 1, 0, 6.29); c.fill();
  c.restore();
  if (highlight) {
    const pulse = 0.75 + 0.25 * Math.sin(performance.now() / 240);
    c.strokeStyle = `rgba(255,255,255,${pulse})`; c.lineWidth = 2.4;
    c.setLineDash([6, 5]); c.beginPath(); c.arc(s.x, s.y, STONE_R + 6, 0, 6.29); c.stroke(); c.setLineDash([]);
    c.strokeStyle = 'rgba(245,197,66,0.55)'; c.lineWidth = 1.4;
    c.beginPath(); c.arc(s.x, s.y, STONE_R + 10, 0, 6.29); c.stroke();
  }
}

function drawBrushTrail(c, trail, now) {
  for (const p of trail) {
    const age = (now - p.t) / 2600;
    if (age >= 1) continue;
    const a = 1 - age;
    const tg = c.createRadialGradient(p.x, p.y, 1, p.x, p.y, 19);
    tg.addColorStop(0, `rgba(255,255,255,${0.55 * a})`);
    tg.addColorStop(0.65, `rgba(190,228,252,${0.28 * a})`);
    tg.addColorStop(1, 'rgba(190,228,252,0)');
    c.fillStyle = tg;
    c.beginPath(); c.ellipse(p.x, p.y, 19, 11.5, p.ang, 0, 6.29); c.fill();
  }
}

// Two sweepers run with every delivered stone, drawn top-down in local
// coordinates: stride legs, team jacket, cap, arms down to the broom.
function drawSweepers(c, stone, sweeping, now) {
  if (!stone) return;
  const sp = Math.hypot(stone.vx, stone.vy); if (sp < 8) return;
  const ux = stone.vx / sp, uy = stone.vy / sp, px = -uy, py = ux;
  const heading = Math.atan2(uy, ux);
  const team = TEAMS[stone.team];
  for (const side of [-1, 1]) {
    const hipX = stone.x + ux * 14 + px * side * 34;
    const hipY = stone.y + uy * 14 + py * side * 34;
    const scrub = sweeping ? Math.sin(now / 46 + side * 2) * 7 : 0;
    c.save(); c.translate(hipX, hipY); c.rotate(heading); c.scale(1.32, 1.32);
    // Shadow on the ice.
    c.fillStyle = 'rgba(16,44,72,0.28)';
    c.beginPath(); c.ellipse(4, 7, 26, 13, 0, 0, 6.29); c.fill();
    // Legs mid-stride, dark pants and white shoes.
    const stride = Math.sin(now / 82 + side * 2.2) * 9;
    c.lineCap = 'round';
    for (const [dx, dy] of [[-14 - stride, side * 5], [-14 + stride, -side * 3]]) {
      c.strokeStyle = '#26313d'; c.lineWidth = 6.5;
      c.beginPath(); c.moveTo(-2, side * 2); c.lineTo(dx, dy); c.stroke();
      c.fillStyle = '#f4f8fb';
      c.beginPath(); c.ellipse(dx - 2, dy, 5.5, 3.2, 0, 0, 6.29); c.fill();
    }
    // Broom first (under the arms): shaft to a bristled head ahead of the stone.
    const headX = 23 + (sweeping ? 0 : -5), headY = -side * 15 + scrub;
    c.strokeStyle = '#7a5216'; c.lineWidth = 4.4;
    c.beginPath(); c.moveTo(10, side * 3); c.lineTo(headX, headY); c.stroke();
    c.save(); c.translate(headX, headY); c.rotate(0.5);
    c.fillStyle = sweeping ? team.color : team.dark;
    rr(c, -5, -15, 10, 30, 4); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.3;
    for (let i = -10; i <= 10; i += 4) {
      c.beginPath(); c.moveTo(4, i); c.lineTo(8.5, i + 1); c.stroke();
    }
    c.restore();
    // Torso: team jacket capsule leaning into the run, white chest stripe.
    const jg = c.createLinearGradient(-8, -10, 16, 10);
    jg.addColorStop(0, team.light); jg.addColorStop(0.5, team.color); jg.addColorStop(1, team.dark);
    c.strokeStyle = jg; c.lineWidth = 15;
    c.beginPath(); c.moveTo(-6, 0); c.lineTo(11, side * 1.5); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(1, -6.5); c.lineTo(3, 6.5); c.stroke();
    // Arms reaching down the shaft.
    c.strokeStyle = team.dark; c.lineWidth = 5;
    c.beginPath(); c.moveTo(9, side * 6); c.lineTo(20, -side * 8 + scrub * 0.5); c.stroke();
    c.beginPath(); c.moveTo(9, -side * 6); c.lineTo(15, -side * 13 + scrub * 0.5); c.stroke();
    // Head with team cap, brim toward the house.
    c.fillStyle = '#f2c79b'; c.beginPath(); c.arc(14, side * 1.5, 8.6, 0, 6.29); c.fill();
    c.fillStyle = team.dark;
    c.beginPath(); c.arc(13.4, side * 1.5, 8.6, -1.9, 1.9); c.fill();
    c.beginPath(); c.ellipse(21.5, side * 1.5, 4.6, 5.4, 0, 0, 6.29); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.5)';
    c.beginPath(); c.ellipse(11, side * 1.5 - 4, 3.4, 2, -0.5, 0, 6.29); c.fill();
    c.restore();
  }
}

function weightWord(power) {
  return power < 0.3 ? 'GUARD' : power < 0.55 ? 'DRAW' : power < 0.8 ? 'FIRM' : 'TAKEOUT';
}

function drawAim(c, state) {
  const { aim, power, spin } = state;
  if (state.predicted) {
    const path = state.predicted.path;
    path.forEach((p, i) => {
      const f = path.length > 1 ? i / (path.length - 1) : 1;
      c.fillStyle = `rgba(29,92,150,${0.28 + 0.5 * f})`;
      c.beginPath(); c.arc(p.x, p.y, 3 + 2.6 * f, 0, 6.29); c.fill();
      c.fillStyle = `rgba(255,255,255,${0.35 + 0.6 * f})`;
      c.beginPath(); c.arc(p.x, p.y, 1.5 + 1.4 * f, 0, 6.29); c.fill();
    });
    const r = state.predicted;
    c.save(); c.globalAlpha = 0.6;
    drawStone(c, { team: state.turn, x: r.x, y: r.y, angle: spin * 2 }, false);
    c.restore();
    const pulse = STONE_R + 5 + Math.sin(performance.now() / 260) * 1.6;
    c.strokeStyle = TEAMS[state.turn].color; c.lineWidth = 3;
    c.beginPath(); c.arc(r.x, r.y, pulse, 0, 6.29); c.stroke();
    c.fillStyle = 'rgba(10,34,56,0.88)';
    rr(c, r.x - 54, r.y - STONE_R - 48, 108, 23, 11.5); c.fill();
    c.strokeStyle = 'rgba(245,197,66,0.65)'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = '#fff'; c.font = '800 12.5px system-ui'; c.textAlign = 'center';
    try { c.letterSpacing = '1.5px'; } catch (e) { /* older canvas */ }
    c.fillText('RESTS HERE', r.x, r.y - STONE_R - 32.5);
    try { c.letterSpacing = '0px'; } catch (e) { /* older canvas */ }
  }
  // Skip's broom target.
  c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(aim.x, aim.y - 16); c.lineTo(aim.x, aim.y + 14); c.stroke();
  const bg = c.createLinearGradient(aim.x - 13, 0, aim.x + 13, 0);
  bg.addColorStop(0, '#b02a2a'); bg.addColorStop(0.5, '#e05252'); bg.addColorStop(1, '#b02a2a');
  c.fillStyle = bg; c.beginPath(); c.ellipse(aim.x, aim.y + 18, 13, 5.5, 0, 0, 6.29); c.fill();

  // Weight meter: slim glass column clear of the hack stone.
  const px0 = 58, py0 = 196, pw = 68, ph = 332;
  glass(c, px0, py0, pw, ph, 14);
  c.fillStyle = '#cfe6f5'; c.font = '800 12px system-ui'; c.textAlign = 'center';
  try { c.letterSpacing = '2px'; } catch (e) { /* older canvas */ }
  c.fillText('WEIGHT', px0 + pw / 2, py0 + 24);
  try { c.letterSpacing = '0px'; } catch (e) { /* older canvas */ }
  const bx = px0 + pw / 2 - 11, by = py0 + 40, bh = 196;
  c.fillStyle = 'rgba(255,255,255,0.14)'; rr(c, bx, by, 22, bh, 7); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 1; c.stroke();
  const grad = c.createLinearGradient(0, by + bh, 0, by);
  grad.addColorStop(0, '#35b263'); grad.addColorStop(0.55, '#f5c542'); grad.addColorStop(1, '#e23b3b');
  const fh = bh * clamp(power, 0, 1);
  if (fh > 5) {
    c.save(); rr(c, bx, by, 22, bh, 7); c.clip();
    c.fillStyle = grad; c.fillRect(bx, by + bh - fh, 22, fh);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(bx + 3, by + bh - fh, 5, fh);
    c.restore();
  }
  // Named weight zones as pills beside their ticks.
  for (const [p, label, hot] of [[0.28, 'GUARD', false], [0.4, 'DRAW ★', true], [0.93, 'TAKEOUT', false]]) {
    const y = by + bh - bh * p;
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(bx - 5, y); c.lineTo(bx + 27, y); c.stroke();
    c.font = '800 10.5px system-ui';
    const w = c.measureText(label).width + 14;
    c.fillStyle = hot ? 'rgba(245,197,66,0.95)' : 'rgba(16,48,76,0.92)';
    rr(c, px0 + pw / 2 - w / 2, y - 24, w, 17, 8.5); c.fill();
    c.fillStyle = hot ? INK : '#cfe6f5'; c.textAlign = 'center';
    c.fillText(label, px0 + pw / 2, y - 12);
  }
  c.fillStyle = '#fff'; c.font = '900 21px system-ui';
  c.fillText(Math.round(power * 100) + '%', px0 + pw / 2, by + bh + 30);
  c.fillStyle = GOLD; c.font = '800 11.5px system-ui';
  if (state.charging) c.fillText(weightWord(power), px0 + pw / 2, by + bh + 52);
  else { c.fillText('HOLD TO', px0 + pw / 2, by + bh + 50); c.fillText('CHARGE', px0 + pw / 2, by + bh + 66); }

  // Spin indicator pill under the meter.
  glass(c, 58, 540, 196, 34, 17);
  c.fillStyle = '#fff'; c.font = '800 14px system-ui'; c.textAlign = 'center';
  c.fillText((spin < -0.15 ? '⟲ IN-TURN' : spin > 0.15 ? '⟳ OUT-TURN' : 'NO TURN') + '   A / D', 156, 562);
}

function drawHud(c, state) {
  glass(c, 16, 12, W - 32, 106, 16, 0.94);
  // Gold keyline under the title block.
  c.fillStyle = GOLD; rr(c, 36, 64, 46, 3.5, 2); c.fill();
  c.textAlign = 'left'; c.fillStyle = '#fff';
  c.font = '900 27px system-ui, sans-serif';
  try { c.letterSpacing = '1px'; } catch (e) { /* older canvas */ }
  c.fillText('HOUSE & HAMMER', 36, 52);
  try { c.letterSpacing = '0px'; } catch (e) { /* older canvas */ }
  c.font = '600 14.5px system-ui'; c.fillStyle = '#9fc6e2';
  c.fillText(state.mode === 'ai' ? `You (RED) vs the AI skip · ${['Club', 'Pro', 'Champion'][state.difficulty]}` : 'Two players, one sheet', 37, 84);
  // Stones remaining, as miniature stones.
  for (let ti = 0; ti < 2; ti++) {
    const left = state.order.slice(state.shotIndex).filter(t => t === ti).length;
    for (let i = 0; i < state.stonesPerTeam; i++) {
      const x = 44 + ti * 168 + i * 19, y = 101;
      const mg = c.createRadialGradient(x - 2, y - 3, 1, x, y, 8);
      if (i < left) { mg.addColorStop(0, TEAMS[ti].light); mg.addColorStop(1, TEAMS[ti].dark); }
      else { mg.addColorStop(0, 'rgba(255,255,255,0.16)'); mg.addColorStop(1, 'rgba(255,255,255,0.05)'); }
      c.fillStyle = mg; c.beginPath(); c.arc(x, y, 7.6, 0, 6.29); c.fill();
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.arc(x, y, 3.1, 0, 6.29); c.fill();
    }
  }
  // Centre: end counter + hammer pill.
  c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '900 31px system-ui';
  c.fillText(`END ${state.end} / ${state.totalEnds}`, 640, 54);
  const hammerText = `🔨 HAMMER · ${TEAMS[state.hammer].name}`;
  c.font = '800 14.5px system-ui';
  const hw = c.measureText(hammerText).width + 34;
  c.fillStyle = 'rgba(245,197,66,0.16)'; rr(c, 640 - hw / 2, 68, hw, 28, 14); c.fill();
  c.strokeStyle = 'rgba(245,197,66,0.55)'; c.lineWidth = 1.2; c.stroke();
  c.fillStyle = '#ffd76a'; c.fillText(hammerText, 640, 87);
  // Scoreboard with tinted team rows.
  const tx = 812, tw = 432, cols = state.totalEnds;
  const colX = i => tx + 196 + i * ((tw - 268) / Math.max(cols, 1));
  c.font = '700 12.5px system-ui'; c.fillStyle = '#8fb8d4'; c.textAlign = 'center';
  try { c.letterSpacing = '1.5px'; } catch (e) { /* older canvas */ }
  c.fillText('TEAM', tx + 52, 40);
  for (let i = 0; i < cols; i++) c.fillText(String(i + 1), colX(i), 40);
  c.fillText('TOTAL', tx + tw - 34, 40);
  try { c.letterSpacing = '0px'; } catch (e) { /* older canvas */ }
  TEAMS.forEach((t, ti) => {
    const y = 52 + ti * 34;
    c.fillStyle = ti === 0 ? 'rgba(226,59,59,0.13)' : 'rgba(242,183,5,0.13)';
    rr(c, tx, y - 4, tw, 30, 8); c.fill();
    if (state.turn === ti && state.phase !== 'over' && state.phase !== 'menu') {
      c.strokeStyle = t.color; c.lineWidth = 1.6; rr(c, tx, y - 4, tw, 30, 8); c.stroke();
    }
    const dg = c.createRadialGradient(tx + 15, y + 6, 1, tx + 18, y + 11, 10);
    dg.addColorStop(0, t.light); dg.addColorStop(1, t.dark);
    c.fillStyle = dg; c.beginPath(); c.arc(tx + 18, y + 11, 9, 0, 6.29); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.arc(tx + 18, y + 11, 3.6, 0, 6.29); c.fill();
    c.fillStyle = '#fff'; c.font = '800 16.5px system-ui'; c.textAlign = 'left';
    const who = state.mode === 'ai' ? (ti === 0 ? ' (YOU)' : ' (AI)') : '';
    c.fillText(t.name + who, tx + 36, y + 17);
    c.textAlign = 'center'; c.font = '700 16.5px system-ui';
    for (let i = 0; i < cols; i++) {
      const v = state.endScores[i] ? state.endScores[i][ti] : null;
      c.fillStyle = v ? '#fff' : 'rgba(255,255,255,0.32)';
      c.fillText(v === null ? '·' : String(v), colX(i), y + 17);
    }
    c.fillStyle = GOLD; c.font = '900 23px system-ui';
    c.fillText(String(state.score[ti]), tx + tw - 34, y + 18);
  });
}

function drawBanner(c, state) {
  if (!state.banner) return;
  const w = 680, x = (W - w) / 2, y = 244;
  glass(c, x, y, w, 164, 20, 0.94);
  c.fillStyle = GOLD; rr(c, W / 2 - 27, y + 20, 54, 4, 2); c.fill();
  c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '900 43px system-ui';
  try { c.letterSpacing = '1px'; } catch (e) { /* older canvas */ }
  c.fillText(state.banner.title, W / 2, y + 76);
  try { c.letterSpacing = '0px'; } catch (e) { /* older canvas */ }
  c.font = '600 20.5px system-ui'; c.fillStyle = '#cfe6f5';
  c.fillText(state.banner.sub, W / 2, y + 112);
  if (state.banner.hint) { c.font = '600 15.5px system-ui'; c.fillStyle = '#9fc6e2'; c.fillText(state.banner.hint, W / 2, y + 142); }
}

function drawTutorial(c, state) {
  if (!state.tutorial || state.phase === 'menu') return;
  const steps = [
    'Move the mouse to aim the broom',
    'Hold mouse, release near 40% = draw weight',
    'Sweep (hold) only if it looks short',
  ];
  const x = 420, y = 442, w = 440, h = 122;
  glass(c, x, y, w, h, 16);
  c.textAlign = 'left'; c.fillStyle = GOLD; c.font = '900 15px system-ui';
  try { c.letterSpacing = '2.5px'; } catch (e) { /* older canvas */ }
  c.fillText('HOW TO THROW', x + 20, y + 30);
  try { c.letterSpacing = '0px'; } catch (e) { /* older canvas */ }
  steps.forEach((s, i) => {
    const done = state.tutorialStep > i, active = state.tutorialStep === i;
    const cy = y + 58 + i * 27;
    c.fillStyle = done ? '#35b263' : active ? GOLD : 'rgba(255,255,255,0.22)';
    c.beginPath(); c.arc(x + 28, cy - 5, 9, 0, 6.29); c.fill();
    c.fillStyle = done || active ? INK : '#cfe6f5'; c.font = '900 11.5px system-ui'; c.textAlign = 'center';
    c.fillText(done ? '✓' : String(i + 1), x + 28, cy - 1);
    c.textAlign = 'left';
    c.fillStyle = done ? '#8fd6a4' : active ? '#fff' : 'rgba(207,230,245,0.6)';
    c.font = (active ? '800' : '600') + ' 16px system-ui';
    c.fillText(s, x + 48, cy);
  });
}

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
  try { c.letterSpacing = '2px'; } catch (e) { /* older canvas */ }
  c.save(); c.shadowColor = 'rgba(2,12,24,0.75)'; c.shadowBlur = 16; c.shadowOffsetY = 4;
  c.fillStyle = f.color; c.fillText(f.text, 0, 0); c.restore();
  c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,255,255,0.65)';
  c.strokeText(f.text, 0, 0);
  try { c.letterSpacing = '0px'; } catch (e) { /* older canvas */ }
  if (f.sub) {
    c.font = '700 20px system-ui';
    c.save(); c.shadowColor = 'rgba(2,12,24,0.8)'; c.shadowBlur = 10;
    c.fillStyle = '#fff'; c.fillText(f.sub, 0, 36); c.restore();
  }
  c.restore();
}

function drawMenu(c, state, now) {
  // Cinematic dim over the sheet, heavier at the edges.
  const vg = c.createRadialGradient(W / 2, 330, 180, W / 2, 360, 860);
  vg.addColorStop(0, 'rgba(6,22,38,0.52)'); vg.addColorStop(1, 'rgba(4,16,30,0.88)');
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
  const deco = [[0, TEE.x - 16, CENTER_Y - 20, 0.7], [1, TEE.x + 34, CENTER_Y + 30, 2.4],
    [0, TEE.x - 58, CENTER_Y + 44, 4.2], [1, TEE.x - 176, CENTER_Y + 10, 1.1]];
  for (const [team, x, y, angle] of deco) drawStone(c, { team, x, y, angle }, false);

  c.textAlign = 'center';
  // Eyebrow + title with a gold rule and a stone for a full stop.
  c.fillStyle = GOLD; c.font = '800 16px system-ui';
  try { c.letterSpacing = '7px'; } catch (e) { /* older canvas */ }
  c.fillText('TOP-DOWN CURLING', W / 2, 88);
  try { c.letterSpacing = '0px'; } catch (e) { /* older canvas */ }
  const tg = c.createLinearGradient(0, 122, 0, 196);
  tg.addColorStop(0, '#ffffff'); tg.addColorStop(0.6, '#dcefff'); tg.addColorStop(1, '#93c6ea');
  c.font = '900 84px system-ui, sans-serif';
  c.save(); c.shadowColor = 'rgba(2,12,24,0.8)'; c.shadowBlur = 22; c.shadowOffsetY = 6;
  c.fillStyle = tg; c.fillText('HOUSE & HAMMER', W / 2, 176); c.restore();
  c.fillStyle = GOLD; rr(c, W / 2 - 150, 192, 300, 4, 2); c.fill();
  drawStone(c, { team: 1, x: W / 2, y: 194, angle: 0.6 }, false);
  c.font = '600 22px system-ui'; c.fillStyle = '#e6f3fc';
  c.fillText('Call the shot, set the weight, sweep it home.', W / 2, 230);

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
    c.save();
    if (active) { c.shadowColor = 'rgba(245,197,66,0.55)'; c.shadowBlur = 24; c.shadowOffsetY = 4; }
    const bg = c.createLinearGradient(0, y, 0, y + MENU.rowH);
    if (active) { bg.addColorStop(0, '#ffe08a'); bg.addColorStop(1, '#f0b62e'); }
    else { bg.addColorStop(0, 'rgba(24,58,88,0.92)'); bg.addColorStop(1, 'rgba(10,34,56,0.92)'); }
    c.fillStyle = bg; rr(c, MENU.x, y, MENU.w, MENU.rowH, 13); c.fill();
    c.restore();
    c.strokeStyle = active ? 'rgba(255,246,214,0.95)' : 'rgba(255,255,255,0.22)';
    c.lineWidth = 1.4; rr(c, MENU.x + 0.7, y + 0.7, MENU.w - 1.4, MENU.rowH - 1.4, 13); c.stroke();
    if (active) { c.fillStyle = INK; rr(c, MENU.x + 14, y + 13, 5, MENU.rowH - 26, 2.5); c.fill(); }
    c.fillStyle = active ? INK : '#fff'; c.font = '800 23.5px system-ui';
    c.fillText(label, W / 2, y + 35);
  });

  glass(c, W / 2 - 470, 578, 940, 62, 14);
  c.font = '600 16.5px system-ui'; c.fillStyle = '#cfe6f5';
  c.fillText('Click a row (or ↑ ↓ + ENTER) · Mouse aims · hold & release to throw · hold while it runs to sweep', W / 2, 604);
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
    const sp = Math.hypot(s.vx, s.vy);
    if (sp > 120) {
      // Ice spray kicked up behind a fast stone.
      const ux = s.vx / sp, uy = s.vy / sp;
      const spray = c.createLinearGradient(s.x - ux * 52, s.y - uy * 52, s.x, s.y);
      spray.addColorStop(0, 'rgba(160,210,245,0)');
      spray.addColorStop(1, 'rgba(220,242,255,0.5)');
      c.strokeStyle = spray; c.lineWidth = STONE_R * 1.05; c.lineCap = 'round';
      c.beginPath(); c.moveTo(s.x - ux * 52, s.y - uy * 52); c.lineTo(s.x, s.y); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 5; i++) {
        const d = 20 + i * 8, off = Math.sin(now / 30 + i * 2.4) * 7;
        c.beginPath(); c.arc(s.x - ux * d - uy * off, s.y - uy * d + ux * off, 1.8, 0, 6.29); c.fill();
      }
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
  if (state.phase === 'menu') {
    drawMenu(c, state, now);
  } else {
    drawHud(c, state);
    if (state.callText) {
      c.textAlign = 'center'; c.font = '800 21px system-ui';
      const w = c.measureText(state.callText).width + 52;
      glass(c, (W - w) / 2, 650, w, 44, 22);
      c.fillStyle = '#ffd76a'; c.fillText(state.callText, W / 2, 679);
    }
    drawTutorial(c, state);
    drawFeedback(c, state, now);
    drawBanner(c, state);
  }
  c.restore();
}
