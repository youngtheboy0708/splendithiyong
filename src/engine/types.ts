// 스플렌띠용~ 게임 엔진 — 핵심 타입 정의
// 이 모듈은 React에 의존하지 않는 순수 로직 영역이다.

/** 5종 보석 색 */
export type Gem = 'emerald' | 'sapphire' | 'ruby' | 'diamond' | 'onyx';

/** 보석 + 골드(와일드) */
export type TokenColor = Gem | 'gold';

/** 5종 보석 색 목록 (반복 순회용) */
export const GEMS: readonly Gem[] = ['emerald', 'sapphire', 'ruby', 'diamond', 'onyx'];

/** 토큰 색 목록 (골드 포함) */
export const TOKEN_COLORS: readonly TokenColor[] = [...GEMS, 'gold'];

/** 보석별 수치 (비용, 보너스 누적 등). 모든 보석 키를 가진다. */
export type GemCount = Record<Gem, number>;

/** 토큰 더미 (골드 포함) */
export type TokenPile = Record<TokenColor, number>;

/** 개발 카드 */
export interface Card {
  id: string;
  tier: 1 | 2 | 3;
  cost: GemCount; // 보석별 지불 비용 (0 포함)
  bonus: Gem; // 이 카드가 제공하는 영구 보너스 색
  points: number; // 명예 점수
}

/** 귀족 타일 */
export interface Noble {
  id: string;
  requirement: GemCount; // 요구하는 보너스(카드) 수
  points: number; // 항상 3
}

/** 플레이어 식별자 */
export type PlayerId = 'human' | 'ai';

/** 플레이어 상태 */
export interface Player {
  id: PlayerId;
  tokens: TokenPile; // 보유 토큰 (골드 포함)
  bonuses: GemCount; // 구매한 카드의 보너스 누적
  reserved: Card[]; // 예약 카드 (최대 3)
  purchased: Card[]; // 구매한 카드
  nobles: Noble[]; // 획득한 귀족
  points: number; // 총 점수 (카드 + 귀족)
}

export type Tier = 1 | 2 | 3;

/** 티어별 카드 묶음 */
export interface TierMap<T> {
  1: T;
  2: T;
  3: T;
}

/**
 * 마지막으로 적용된 행동의 구조화된 서술.
 * UI가 "누가 무엇을 했는지"를 읽어 배너/모션을 그리는 데 사용한다.
 * seq는 같은 행동이 연속돼도 애니메이션을 다시 트리거하기 위한 단조 증가 카운터.
 */
export type LastMove =
  | { seq: number; actor: PlayerId; type: 'TAKE_TOKENS'; gems: Gem[] } // 획득한 보석 목록(2개면 같은 색 2개)
  | {
      seq: number;
      actor: PlayerId;
      type: 'BUY_CARD';
      card: Card;
      gotNoble?: Noble;
      // 카드가 출발한 위치. 보드 구매면 슬롯(티어/인덱스), 예약 카드 구매면 'reserved'
      origin: { tier: Tier; index: number } | 'reserved';
    }
  | {
      seq: number;
      actor: PlayerId;
      type: 'RESERVE_CARD';
      card: Card;
      gotGold: boolean;
      hidden: boolean;
      // 공개 카드 예약이면 출발 슬롯, 덱 예약이면 null (덱 더미에서 출발)
      origin: { tier: Tier; index: number } | null;
    }
  | { seq: number; actor: PlayerId; type: 'DISCARD'; gems: TokenColor[] };

/** 게임 전체 상태 */
export interface GameState {
  players: Player[]; // [0]=human, [1]=ai (턴 순서)
  current: number; // 현재 턴 플레이어 인덱스
  round: number; // 라운드 수 (종료 판정용)
  bank: TokenPile; // 공용 토큰 뱅크
  board: TierMap<(Card | null)[]>; // 공개 카드 (티어별 4슬롯, null=빈 슬롯)
  decks: TierMap<Card[]>; // 남은 덱 (뒷면)
  nobles: Noble[]; // 공개 귀족
  phase: 'playing' | 'finished';
  winner: PlayerId | 'tie' | null;
  log: string[]; // 행동 로그
  // 턴 종료 전, 토큰 10개 초과로 반납이 필요한 상태를 나타냄
  pendingDiscard: boolean;
  lastMove: LastMove | null; // 방금 적용된 행동 (애니메이션용)
}

/** 플레이어가 수행할 수 있는 행동 */
export type Action =
  | { type: 'TAKE_THREE'; colors: Gem[] } // 서로 다른 색 최대 3개
  | { type: 'TAKE_TWO'; color: Gem } // 같은 색 2개
  | { type: 'BUY_CARD'; cardId: string; from: 'board' | 'reserved' }
  | { type: 'RESERVE_CARD'; cardId?: string; from: 'board' | 'deck'; tier: Tier }
  | { type: 'DISCARD_TOKENS'; discard: Partial<TokenPile> };

/** 게임 상수 */
export const RULES = {
  WINNING_POINTS: 15,
  MAX_TOKENS: 10,
  MAX_RESERVED: 3,
  BOARD_SLOTS_PER_TIER: 4,
  TAKE_TWO_MIN_BANK: 4, // 같은 색 2개를 가져오려면 뱅크에 최소 이만큼 있어야 함
  GOLD_COUNT: 5,
  // 2인전: 보석당 토큰 4개, 귀족 3장
  GEM_TOKENS_2P: 4,
  NOBLES_2P: 3,
} as const;
