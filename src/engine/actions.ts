// 행동 적용(applyAction) + 합법 행동 생성(getLegalActions)
import {
  canAffordCard,
  computePayment,
  qualifiesForNoble,
  recomputePoints,
  totalTokens,
} from './rules';
import type { Action, Card, GameState, Noble, Player, Tier, TokenColor } from './types';
import { GEMS, RULES } from './types';

// ---- 불변 업데이트 헬퍼 ----

function cloneState(s: GameState): GameState {
  return structuredClone(s);
}

function currentPlayer(s: GameState): Player {
  return s.players[s.current];
}

/** 보드에서 cardId 위치를 찾아 티어/슬롯 인덱스 반환 */
function findOnBoard(s: GameState, cardId: string): { tier: Tier; index: number } | null {
  for (const tier of [1, 2, 3] as Tier[]) {
    const index = s.board[tier].findIndex((c) => c?.id === cardId);
    if (index >= 0) return { tier, index };
  }
  return null;
}

/** 보드 슬롯을 덱에서 보충 (없으면 null) */
function refillSlot(s: GameState, tier: Tier, index: number): void {
  s.board[tier][index] = s.decks[tier].shift() ?? null;
}

// ---- 합법성 검증 ----

/** 서로 다른 색 3개(또는 가능한 만큼) 가져오기가 유효한가 */
function canTakeThree(s: GameState, colors: string[]): boolean {
  const uniq = new Set(colors);
  if (uniq.size !== colors.length) return false; // 중복 색 불가
  if (colors.length === 0 || colors.length > 3) return false;
  // 선택한 색이 모두 뱅크에 1개 이상 있어야 함
  if (!colors.every((c) => s.bank[c as keyof typeof s.bank] > 0)) return false;
  // 3개 미만을 가져오는 경우: 뱅크에 보석이 있는 색 종류가 선택 수와 같아야(= 더 가져갈 수 없음) 함
  if (colors.length < 3) {
    const available = GEMS.filter((g) => s.bank[g] > 0).length;
    if (available > colors.length) return false;
  }
  return true;
}

// ---- 턴 종료 처리 ----

/** 현재 플레이어가 조건을 충족한 귀족 자동 획득 (1명만, 여러이면 첫 번째). 획득한 귀족 반환 */
function claimNobles(s: GameState): Noble | null {
  const p = currentPlayer(s);
  const idx = s.nobles.findIndex((n: Noble) => qualifiesForNoble(p, n));
  if (idx >= 0) {
    const [noble] = s.nobles.splice(idx, 1);
    p.nobles.push(noble);
    s.log.push(`${label(p)} 귀족 방문! (+3점)`);
    return noble;
  }
  return null;
}

/** 게임 종료 판정: 라운드가 끝났고(= 다시 human 차례) 15점 이상 존재 시 종료 */
function checkEnd(s: GameState): void {
  // current는 이미 다음 플레이어로 넘어간 상태. human(0) 차례로 돌아왔을 때 라운드 종료.
  if (s.current !== 0) return;
  const anyWinner = s.players.some((p) => p.points >= RULES.WINNING_POINTS);
  if (!anyWinner) return;

  s.phase = 'finished';
  // 승자 결정: 최고 점수, 동점이면 구매 카드 수 적은 쪽
  const [a, b] = s.players;
  let winner: GameState['winner'];
  if (a.points !== b.points) {
    winner = a.points > b.points ? a.id : b.id;
  } else if (a.purchased.length !== b.purchased.length) {
    winner = a.purchased.length < b.purchased.length ? a.id : b.id;
  } else {
    winner = 'tie';
  }
  s.winner = winner;
  s.log.push(
    winner === 'tie'
      ? '무승부!'
      : `${winner === 'human' ? '당신' : 'AI'}의 승리! 🎉`,
  );
}

function label(p: Player): string {
  return p.id === 'human' ? '당신:' : 'AI:';
}

/** 턴 마무리: 귀족 획득 → 점수 갱신 → (10개 초과 시 반납 대기) → 턴 넘김/종료. 획득 귀족 반환 */
function finishTurn(s: GameState): Noble | null {
  const p = currentPlayer(s);
  const noble = claimNobles(s);
  p.points = recomputePoints(p);

  // 토큰 10개 초과면 반납 대기 상태로 두고 턴을 넘기지 않음
  if (totalTokens(p.tokens) > RULES.MAX_TOKENS) {
    s.pendingDiscard = true;
    return noble;
  }

  advanceTurn(s);
  return noble;
}

/** 다음 플레이어로 턴 이동 + 종료 판정 */
function advanceTurn(s: GameState): void {
  s.current = (s.current + 1) % s.players.length;
  if (s.current === 0) s.round += 1;
  checkEnd(s);
}

// ---- 메인: applyAction ----

/**
 * 행동을 적용한 새 상태를 반환 (입력 불변).
 * 불법 행동이면 변경 없이 로그만 남긴 사본 반환.
 */
export function applyAction(state: GameState, action: Action): GameState {
  if (state.phase === 'finished') return state;
  const s = cloneState(state);
  const p = currentPlayer(s);
  const actor = p.id;
  const seq = (state.lastMove?.seq ?? 0) + 1;

  switch (action.type) {
    case 'TAKE_THREE': {
      if (s.pendingDiscard) return state;
      if (!canTakeThree(s, action.colors)) return state;
      for (const c of action.colors) {
        s.bank[c] -= 1;
        p.tokens[c] += 1;
      }
      s.log.push(`${label(p)} 보석 ${action.colors.length}개 획득`);
      s.lastMove = { seq, actor, type: 'TAKE_TOKENS', gems: [...action.colors] };
      finishTurn(s);
      return s;
    }

    case 'TAKE_TWO': {
      if (s.pendingDiscard) return state;
      const color = action.color;
      if (s.bank[color] < RULES.TAKE_TWO_MIN_BANK) return state; // 4개 이상일 때만
      s.bank[color] -= 2;
      p.tokens[color] += 2;
      s.log.push(`${label(p)} ${gemKo(color)} 2개 획득`);
      s.lastMove = { seq, actor, type: 'TAKE_TOKENS', gems: [color, color] };
      finishTurn(s);
      return s;
    }

    case 'BUY_CARD': {
      if (s.pendingDiscard) return state;
      let card: Card | undefined;
      let location: { tier: Tier; index: number } | null = null;

      if (action.from === 'board') {
        location = findOnBoard(s, action.cardId);
        if (!location) return state;
        card = s.board[location.tier][location.index] ?? undefined;
      } else {
        card = p.reserved.find((c) => c.id === action.cardId);
      }
      if (!card) return state;

      const payment = computePayment(p, card);
      if (!payment) return state;

      // 지불: 보석 토큰은 뱅크로 반환, 골드도 반환
      for (const gem of GEMS) {
        p.tokens[gem] -= payment.spend[gem];
        s.bank[gem] += payment.spend[gem];
      }
      p.tokens.gold -= payment.gold;
      s.bank.gold += payment.gold;

      // 카드 소유 이전
      p.purchased.push(card);
      p.bonuses[card.bonus] += 1;

      if (action.from === 'board' && location) {
        refillSlot(s, location.tier, location.index);
      } else {
        p.reserved = p.reserved.filter((c) => c.id !== action.cardId);
      }

      s.log.push(`${label(p)} ${gemKo(card.bonus)} 카드 구매 (+${card.points}점)`);
      const origin =
        action.from === 'board' && location
          ? { tier: location.tier, index: location.index }
          : ('reserved' as const);
      const gotNoble = finishTurn(s);
      s.lastMove = { seq, actor, type: 'BUY_CARD', card, gotNoble: gotNoble ?? undefined, origin };
      return s;
    }

    case 'RESERVE_CARD': {
      if (s.pendingDiscard) return state;
      if (p.reserved.length >= RULES.MAX_RESERVED) return state;

      let card: Card | undefined;
      let reserveOrigin: { tier: Tier; index: number } | null = null;
      if (action.from === 'board') {
        if (!action.cardId) return state;
        const loc = findOnBoard(s, action.cardId);
        if (!loc) return state;
        card = s.board[loc.tier][loc.index] ?? undefined;
        if (!card) return state;
        reserveOrigin = { tier: loc.tier, index: loc.index };
        refillSlot(s, loc.tier, loc.index);
      } else {
        // 덱 맨 위 (비공개)
        card = s.decks[action.tier].shift();
        if (!card) return state;
      }

      p.reserved.push(card);
      // 골드가 남아 있으면 1개 획득
      let gotGold = false;
      if (s.bank.gold > 0) {
        s.bank.gold -= 1;
        p.tokens.gold += 1;
        gotGold = true;
      }
      s.log.push(`${label(p)} 카드 예약`);
      s.lastMove = {
        seq,
        actor,
        type: 'RESERVE_CARD',
        card,
        gotGold,
        hidden: action.from === 'deck',
        origin: reserveOrigin,
      };
      finishTurn(s);
      return s;
    }

    case 'DISCARD_TOKENS': {
      if (!s.pendingDiscard) return state;
      // 반납 수량 검증: 보유보다 많이 반납 불가, 최소 1개는 반납
      let discarded = 0;
      for (const c of Object.keys(action.discard) as (keyof typeof action.discard)[]) {
        const n = action.discard[c] ?? 0;
        if (n < 0) return state;
        if (p.tokens[c] < n) return state;
        discarded += n;
      }
      if (discarded === 0) return state; // 아무것도 반납하지 않는 행동은 무효
      // 초과분보다 많이 반납하려 하면 무효 (정확히 10개까지만 반납 가능)
      const excess = totalTokens(p.tokens) - RULES.MAX_TOKENS;
      if (discarded > excess) return state;

      const discardedColors: TokenColor[] = [];
      for (const c of Object.keys(action.discard) as (keyof typeof action.discard)[]) {
        const n = action.discard[c] ?? 0;
        p.tokens[c] -= n;
        s.bank[c] += n;
        for (let i = 0; i < n; i++) discardedColors.push(c);
      }
      s.log.push(`${label(p)} 토큰 ${discarded}개 반납`);
      s.lastMove = { seq, actor, type: 'DISCARD', gems: discardedColors };

      // 아직 초과 상태면 반납 대기 유지, 10개 이하가 되면 턴 넘김
      if (totalTokens(p.tokens) > RULES.MAX_TOKENS) {
        return s; // pendingDiscard 유지
      }
      s.pendingDiscard = false;
      advanceTurn(s);
      return s;
    }

    default:
      return state;
  }
}

// ---- getLegalActions ----

/** 조합 생성: arr에서 k개 뽑는 모든 조합 */
function combinations<T>(arr: T[], k: number): T[][] {
  if (k === 0) return [[]];
  if (arr.length < k) return [];
  const [head, ...rest] = arr;
  const withHead = combinations(rest, k - 1).map((c) => [head, ...c]);
  const withoutHead = combinations(rest, k);
  return [...withHead, ...withoutHead];
}

/** 현재 플레이어가 둘 수 있는 모든 합법 행동 (AI 및 UI 검증용) */
export function getLegalActions(s: GameState): Action[] {
  if (s.phase === 'finished') return [];
  const p = currentPlayer(s);
  const actions: Action[] = [];

  if (s.pendingDiscard) {
    // 반납 단계: 단순화를 위해 "토큰 1개 반납" 후보들을 제공
    for (const c of Object.keys(p.tokens) as (keyof typeof p.tokens)[]) {
      if (p.tokens[c] > 0) actions.push({ type: 'DISCARD_TOKENS', discard: { [c]: 1 } });
    }
    return actions;
  }

  // 1) 서로 다른 색 3개 (가능한 색이 적으면 그만큼)
  const availableGems = GEMS.filter((g) => s.bank[g] > 0);
  const takeCount = Math.min(3, availableGems.length);
  if (takeCount > 0) {
    for (const combo of combinations(availableGems, takeCount)) {
      actions.push({ type: 'TAKE_THREE', colors: combo });
    }
  }

  // 2) 같은 색 2개 (뱅크에 4개 이상)
  for (const g of GEMS) {
    if (s.bank[g] >= RULES.TAKE_TWO_MIN_BANK) {
      actions.push({ type: 'TAKE_TWO', color: g });
    }
  }

  // 3) 카드 구매 (보드 + 예약)
  for (const tier of [1, 2, 3] as Tier[]) {
    for (const card of s.board[tier]) {
      if (card && canAffordCard(p, card)) {
        actions.push({ type: 'BUY_CARD', cardId: card.id, from: 'board' });
      }
    }
  }
  for (const card of p.reserved) {
    if (canAffordCard(p, card)) {
      actions.push({ type: 'BUY_CARD', cardId: card.id, from: 'reserved' });
    }
  }

  // 4) 카드 예약 (손패 3장 미만)
  if (p.reserved.length < RULES.MAX_RESERVED) {
    for (const tier of [1, 2, 3] as Tier[]) {
      for (const card of s.board[tier]) {
        if (card) actions.push({ type: 'RESERVE_CARD', cardId: card.id, from: 'board', tier });
      }
      if (s.decks[tier].length > 0) {
        actions.push({ type: 'RESERVE_CARD', from: 'deck', tier });
      }
    }
  }

  return actions;
}

// ---- 표시용 ----
const GEM_KO: Record<string, string> = {
  emerald: '에메랄드',
  sapphire: '사파이어',
  ruby: '루비',
  diamond: '다이아',
  onyx: '오닉스',
  gold: '골드',
};
export function gemKo(c: string): string {
  return GEM_KO[c] ?? c;
}
