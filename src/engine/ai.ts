// AI 휴리스틱 — greedy 평가 기반으로 다음 행동을 선택
import { getLegalActions } from './actions';
import { computePayment, qualifiesForNoble } from './rules';
import type { Action, Card, GameState, Player } from './types';
import { GEMS, RULES } from './types';

/** 보드/예약에서 cardId로 카드 찾기 */
function findCard(s: GameState, action: Extract<Action, { type: 'BUY_CARD' }>): Card | undefined {
  if (action.from === 'reserved') {
    return s.players[s.current].reserved.find((c) => c.id === action.cardId);
  }
  for (const tier of [1, 2, 3] as const) {
    const c = s.board[tier].find((x) => x?.id === action.cardId);
    if (c) return c;
  }
  return undefined;
}

/** 귀족 조건에 대해 플레이어가 아직 모자란 보너스 총량 */
function nobleGap(player: Player, s: GameState): Record<string, number> {
  const gap: Record<string, number> = Object.fromEntries(GEMS.map((g) => [g, 0]));
  for (const noble of s.nobles) {
    for (const g of GEMS) {
      const need = Math.max(0, noble.requirement[g] - player.bonuses[g]);
      // 여러 귀족 중 가장 가까운 것을 가볍게 반영 (최댓값 누적 대신 합산으로 선호 신호)
      gap[g] += need;
    }
  }
  return gap;
}

/** 카드 1장의 매력도 점수 (구매 가치) */
function scoreCardForBuy(card: Card, player: Player, s: GameState): number {
  let score = card.points * 3; // 명예 점수 중시
  // 보너스는 엔진 가속 → 티어가 높을수록 비용 절감 가치 큼
  score += (4 - card.tier) * 0.5 + 1;
  // 귀족에 도움되는 보너스 가산
  const gap = nobleGap(player, s);
  if (gap[card.bonus] > 0) score += 2;
  return score;
}

/** 목표 카드(가장 사고 싶은, 아직 못 사는 카드)에 필요한 색을 선호하는 토큰 선택 */
function desiredColors(s: GameState, player: Player): Set<string> {
  const desired = new Set<string>();
  // 보드의 모든 카드 중, 지금 못 사지만 가치 높은 것들을 목표로
  const candidates: { card: Card; value: number }[] = [];
  for (const tier of [1, 2, 3] as const) {
    for (const card of s.board[tier]) {
      if (card && !computePayment(player, card)) {
        candidates.push({ card, value: scoreCardForBuy(card, player, s) });
      }
    }
  }
  candidates.sort((a, b) => b.value - a.value);
  for (const { card } of candidates.slice(0, 2)) {
    for (const g of GEMS) {
      const need = Math.max(0, card.cost[g] - player.bonuses[g] - player.tokens[g]);
      if (need > 0) desired.add(g);
    }
  }
  return desired;
}

/**
 * AI의 다음 행동 선택.
 * 우선순위: (1) 즉시 점수/귀족이 되는 구매 → (2) 가치 높은 구매 →
 * (3) 목표 카드용 토큰 수급 → (4) 유용한 2개 획득 → (5) 고점수 카드 예약 → (6) 아무 합법 행동
 */
export function chooseAiAction(s: GameState): Action | null {
  const legal = getLegalActions(s);
  if (legal.length === 0) return null;
  const player = s.players[s.current];

  // 반납 단계: 쓸모가 가장 적은 토큰부터 반납
  if (s.pendingDiscard) {
    const desired = desiredColors(s, player);
    const discardActions = legal.filter((a) => a.type === 'DISCARD_TOKENS');
    // 목표색이 아닌 토큰, 그다음 골드 순으로 선호
    discardActions.sort((a, b) => {
      const ca = Object.keys(a.discard)[0]!;
      const cb = Object.keys(b.discard)[0]!;
      return rankDiscard(ca, desired) - rankDiscard(cb, desired);
    });
    return discardActions[0] ?? legal[0];
  }

  const buys = legal.filter((a): a is Extract<Action, { type: 'BUY_CARD' }> => a.type === 'BUY_CARD');

  // (1)(2) 구매 평가
  if (buys.length > 0) {
    let best: { action: Action; value: number } | null = null;
    for (const buy of buys) {
      const card = findCard(s, buy);
      if (!card) continue;
      let value = scoreCardForBuy(card, player, s);
      // 이 구매로 귀족 조건을 바로 충족하면 큰 가산
      const after = { ...player, bonuses: { ...player.bonuses } };
      after.bonuses[card.bonus] += 1;
      if (s.nobles.some((n) => qualifiesForNoble(after, n))) value += 9;
      // 승리로 직결되면 최우선
      if (player.points + card.points >= RULES.WINNING_POINTS) value += 100;
      if (!best || value > best.value) best = { action: buy, value };
    }
    // 가치 있는 구매면 실행 (점수 0 카드라도 엔진 구축 초반엔 유용하므로 임계값 낮게)
    if (best && best.value >= 2) return best.action;
  }

  // (3) 목표 카드용 토큰 수급
  const desired = desiredColors(s, player);
  const takeThrees = legal.filter(
    (a): a is Extract<Action, { type: 'TAKE_THREE' }> => a.type === 'TAKE_THREE',
  );
  if (takeThrees.length > 0) {
    takeThrees.sort((a, b) => countDesired(b.colors, desired) - countDesired(a.colors, desired));
    const top = takeThrees[0];
    // 3개짜리를 우선 (손 효율)
    const full = takeThrees.filter((a) => a.colors.length === top.colors.length);
    full.sort((a, b) => countDesired(b.colors, desired) - countDesired(a.colors, desired));
    return full[0];
  }

  // (4) 같은 색 2개 — 목표색 우선
  const takeTwos = legal.filter(
    (a): a is Extract<Action, { type: 'TAKE_TWO' }> => a.type === 'TAKE_TWO',
  );
  if (takeTwos.length > 0) {
    takeTwos.sort((a, b) => (desired.has(b.color) ? 1 : 0) - (desired.has(a.color) ? 1 : 0));
    return takeTwos[0];
  }

  // (5) 고점수 카드 예약 (Tier3 우선)
  const reserves = legal.filter(
    (a): a is Extract<Action, { type: 'RESERVE_CARD' }> => a.type === 'RESERVE_CARD',
  );
  if (reserves.length > 0) {
    const boardReserves = reserves.filter((a) => a.from === 'board' && a.cardId);
    boardReserves.sort((a, b) => {
      const ca = findCardById(s, a.cardId!);
      const cb = findCardById(s, b.cardId!);
      return (cb?.points ?? 0) - (ca?.points ?? 0);
    });
    if (boardReserves[0]) return boardReserves[0];
    return reserves[0];
  }

  // (6) fallback
  return legal[0];
}

function rankDiscard(color: string, desired: Set<string>): number {
  if (color === 'gold') return 2; // 골드는 가장 늦게 반납
  return desired.has(color) ? 1 : 0; // 목표색은 뒤로
}

function countDesired(colors: string[], desired: Set<string>): number {
  return colors.reduce((n, c) => n + (desired.has(c) ? 1 : 0), 0);
}

function findCardById(s: GameState, id: string): Card | undefined {
  for (const tier of [1, 2, 3] as const) {
    const c = s.board[tier].find((x) => x?.id === id);
    if (c) return c;
  }
  return undefined;
}
