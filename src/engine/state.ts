// 게임 초기 상태 생성 + 셔플 유틸
import { ALL_CARDS, ALL_NOBLES } from './cards';
import { emptyGemCount, emptyTokenPile } from './rules';
import type { Card, GameState, Noble, Player, PlayerId, Tier } from './types';
import { RULES } from './types';

/** mulberry32 — 시드 기반 결정적 난수 생성기 */
export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher–Yates 셔플 (원본 불변, 새 배열 반환) */
export function shuffle<T>(arr: readonly T[], rng: () => number): T[] {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function makePlayer(id: PlayerId): Player {
  return {
    id,
    tokens: emptyTokenPile(),
    bonuses: emptyGemCount(),
    reserved: [],
    purchased: [],
    nobles: [],
    points: 0,
  };
}

/**
 * 2인전 초기 상태 생성.
 * @param seed 재현 가능한 셔플을 위한 시드 (미지정 시 랜덤)
 */
export function createInitialState(seed?: number): GameState {
  const rng = makeRng(seed ?? (Math.random() * 2 ** 32) >>> 0);

  // 티어별 카드 분리 후 셔플
  const decks: GameState['decks'] = { 1: [], 2: [], 3: [] };
  for (const tier of [1, 2, 3] as Tier[]) {
    const tierCards = ALL_CARDS.filter((c) => c.tier === tier);
    decks[tier] = shuffle(tierCards, rng);
  }

  // 각 티어 상단 4장을 보드에 공개
  const board: GameState['board'] = { 1: [], 2: [], 3: [] };
  for (const tier of [1, 2, 3] as Tier[]) {
    const slots: (Card | null)[] = [];
    for (let i = 0; i < RULES.BOARD_SLOTS_PER_TIER; i++) {
      slots.push(decks[tier].shift() ?? null);
    }
    board[tier] = slots;
  }

  // 귀족 (2인전 3장)
  const nobles: Noble[] = shuffle(ALL_NOBLES, rng).slice(0, RULES.NOBLES_2P);

  // 토큰 뱅크 (2인전: 보석당 4, 골드 5)
  const bank = emptyTokenPile();
  for (const g of ['emerald', 'sapphire', 'ruby', 'diamond', 'onyx'] as const) {
    bank[g] = RULES.GEM_TOKENS_2P;
  }
  bank.gold = RULES.GOLD_COUNT;

  return {
    players: [makePlayer('human'), makePlayer('ai')],
    current: 0,
    round: 1,
    bank,
    board,
    decks,
    nobles,
    phase: 'playing',
    winner: null,
    log: ['게임 시작! 15점을 먼저 모으세요.'],
    pendingDiscard: false,
    lastMove: null,
  };
}
