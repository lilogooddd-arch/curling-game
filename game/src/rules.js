// Match rules: ends, hammer rotation, and end scoring.
import { TEE, HOUSE_R, STONE_R, dist } from './config.js';

// Stones counting in the house, closest first.
export function countingStones(stones) {
  return stones
    .filter(s => !s.out && dist(s, TEE) <= HOUSE_R[0] + STONE_R * 0.6)
    .map(s => ({ stone: s, d: dist(s, TEE) }))
    .sort((a, b) => a.d - b.d);
}

// Only the team with the closest stone scores, one point per stone closer
// than the opponent's best. A blank end scores nobody and keeps the hammer.
export function scoreEnd(stones) {
  const ranked = countingStones(stones);
  if (!ranked.length) return { team: -1, points: 0, ranked };
  const winner = ranked[0].stone.team;
  let points = 0;
  for (const r of ranked) { if (r.stone.team === winner) points++; else break; }
  return { team: winner, points, ranked };
}

// The team that did not score takes the hammer into the next end.
export function nextHammer(hammer, scoredTeam) {
  if (scoredTeam < 0) return hammer;
  return 1 - scoredTeam;
}

export function shotOrder(hammer, stonesPerTeam) {
  const first = 1 - hammer, order = [];
  for (let i = 0; i < stonesPerTeam; i++) order.push(first, hammer);
  return order;
}

export function matchWinner(score, endsPlayed, totalEnds) {
  if (endsPlayed < totalEnds) return -1;
  if (score[0] === score[1]) return -2; // tied: extra end
  return score[0] > score[1] ? 0 : 1;
}
