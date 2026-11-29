// 순수 규칙 헬퍼 — 비용/귀족/점수/종료 판정
import type { Card, GemCount, Noble, Player, TokenPile } from './types';
import { GEMS, RULES, TOKEN_COLORS } from './types';

/** 모든 보석 키가 0인 GemCount 생성 */
export function emptyGemCount(): GemCount {
  return { emerald: 0, sapphire: 0, ruby: 0, diamond: 0, onyx: 0 };
}

/** 모든 토큰 키가 0인 TokenPile 생성 */
export function emptyTokenPile(): TokenPile {
  return { emerald: 0, sapphire: 0, ruby: 0, diamond: 0, onyx: 0, gold: 0 };
}

/** 플레이어가 보유한 토큰 총합 (골드 포함) */
export function totalTokens(tokens: TokenPile): number {
  return TOKEN_COLORS.reduce((sum, c) => sum + tokens[c], 0);
}

/** 플레이어가 보유한 보석 종류 수 (0 초과인 색의 개수) */
export function distinctGemTypes(tokens: TokenPile): number {
  return GEMS.reduce((n, g) => n + (tokens[g] > 0 ? 1 : 0), 0);
}

/**
 * 카드 구매 시 각 보석별 실제 지불액과 필요한 골드 수를 계산.
 * 보너스로 먼저 상쇄하고, 부족분을 보유 보석으로, 그래도 부족하면 골드로.
 * 지불 불가하면 null.
 */
export function computePayment(
  player: Player,
  card: Card,
): { spend: GemCount; gold: number } | null {
  const spend = emptyGemCount();
  let goldNeeded = 0;
  for (const gem of GEMS) {
    const required = Math.max(0, card.cost[gem] - player.bonuses[gem]);
    const fromTokens = Math.min(required, player.tokens[gem]);
    spend[gem] = fromTokens;
    const short = required - fromTokens;
    if (short > 0) goldNeeded += short;
  }
  if (goldNeeded > player.tokens.gold) return null;
  return { spend, gold: goldNeeded };
}

/** 플레이어가 해당 카드를 구매할 수 있는지 */
export function canAffordCard(player: Player, card: Card): boolean {
  return computePayment(player, card) !== null;
}

/** 플레이어가 특정 귀족 조건을 충족하는지 (보너스 기준) */
export function qualifiesForNoble(player: Player, noble: Noble): boolean {
  return GEMS.every((g) => player.bonuses[g] >= noble.requirement[g]);
}

/** 카드 + 귀족 기준으로 플레이어 점수 재계산 */
export function recomputePoints(player: Player): number {
  const cardPts = player.purchased.reduce((s, c) => s + c.points, 0);
  const noblePts = player.nobles.reduce((s, n) => s + n.points, 0);
  return cardPts + noblePts;
}

/** 승리 점수 도달 여부 */
export function hasReachedWinningScore(player: Player): boolean {
  return player.points >= RULES.WINNING_POINTS;
}
