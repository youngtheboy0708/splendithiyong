import { describe, expect, it } from 'vitest';
import { applyAction, getLegalActions } from './actions';
import { ALL_CARDS, ALL_NOBLES } from './cards';
import { canAffordCard, computePayment, totalTokens } from './rules';
import { createInitialState } from './state';
import { type Card } from './types';

describe('카드/귀족 데이터', () => {
  it('90장 카드, 티어 분포 40/30/20', () => {
    expect(ALL_CARDS).toHaveLength(90);
    expect(ALL_CARDS.filter((c) => c.tier === 1)).toHaveLength(40);
    expect(ALL_CARDS.filter((c) => c.tier === 2)).toHaveLength(30);
    expect(ALL_CARDS.filter((c) => c.tier === 3)).toHaveLength(20);
  });
  it('귀족 10종, 모두 3점', () => {
    expect(ALL_NOBLES).toHaveLength(10);
    expect(ALL_NOBLES.every((n) => n.points === 3)).toBe(true);
  });
});

describe('초기 상태 (2인전)', () => {
  const s = createInitialState(42);
  it('플레이어 2명, 뱅크 보석 4·골드 5', () => {
    expect(s.players).toHaveLength(2);
    expect(s.bank.emerald).toBe(4);
    expect(s.bank.gold).toBe(5);
  });
  it('각 티어 4장 공개, 귀족 3장', () => {
    expect(s.board[1].filter(Boolean)).toHaveLength(4);
    expect(s.board[3].filter(Boolean)).toHaveLength(4);
    expect(s.nobles).toHaveLength(3);
  });
  it('시드가 같으면 보드도 동일 (결정적)', () => {
    const s2 = createInitialState(42);
    expect(s2.board[1][0]?.id).toBe(s.board[1][0]?.id);
  });
});

describe('토큰 가져오기', () => {
  it('서로 다른 3색을 가져오면 뱅크 감소·보유 증가', () => {
    const s = createInitialState(1);
    const next = applyAction(s, { type: 'TAKE_THREE', colors: ['emerald', 'ruby', 'onyx'] });
    expect(next.players[0].tokens.emerald).toBe(1);
    expect(next.bank.emerald).toBe(3);
    expect(next.current).toBe(1); // 턴 넘어감
  });
  it('같은 색 2개는 뱅크 4개 이상일 때만', () => {
    const s = createInitialState(1);
    const ok = applyAction(s, { type: 'TAKE_TWO', color: 'emerald' });
    expect(ok.players[0].tokens.emerald).toBe(2);
    // 뱅크를 3개로 줄여 다시 시도하면 거부
    const low = structuredClone(s);
    low.bank.emerald = 3;
    const rejected = applyAction(low, { type: 'TAKE_TWO', color: 'emerald' });
    expect(rejected).toBe(low); // 변경 없음
  });
  it('중복 색을 섞은 TAKE_THREE는 거부', () => {
    const s = createInitialState(1);
    const rejected = applyAction(s, { type: 'TAKE_THREE', colors: ['ruby', 'ruby'] });
    expect(rejected).toBe(s);
  });
});

describe('카드 구매', () => {
  it('보유 토큰이 충분하면 구매되고 보너스 증가', () => {
    const s = createInitialState(7);
    // 저렴한 보드 카드를 찾아 토큰을 충분히 지급
    const target = s.board[1].find(Boolean) as Card;
    const p = s.players[0];
    for (const g of ['emerald', 'sapphire', 'ruby', 'diamond', 'onyx'] as const) {
      p.tokens[g] = target.cost[g]; // 정확히 필요한 만큼
    }
    expect(canAffordCard(p, target)).toBe(true);
    const next = applyAction(s, { type: 'BUY_CARD', cardId: target.id, from: 'board' });
    expect(next.players[0].purchased.some((c) => c.id === target.id)).toBe(true);
    expect(next.players[0].bonuses[target.bonus]).toBe(1);
    // 보드 슬롯이 보충됨
    expect(next.board[1].filter(Boolean).length).toBe(4);
  });

  it('보너스가 비용을 상쇄한다', () => {
    const s = createInitialState(7);
    const p = s.players[0];
    const target = s.board[1].find((c) => c && c.cost.emerald > 0) as Card;
    // 에메랄드 보너스를 비용만큼 주면 에메랄드 토큰 없이 그만큼 상쇄
    p.bonuses.emerald = target.cost.emerald;
    const pay = computePayment(p, { ...target, cost: { ...target.cost, sapphire: 0, ruby: 0, diamond: 0, onyx: 0 } });
    expect(pay).not.toBeNull();
    expect(pay!.spend.emerald).toBe(0);
    expect(pay!.gold).toBe(0);
  });

  it('골드로 부족분을 메운다', () => {
    const s = createInitialState(7);
    const p = s.players[0];
    const target = { id: 'x', tier: 1 as const, bonus: 'ruby' as const, points: 0, cost: { emerald: 0, sapphire: 0, ruby: 3, diamond: 0, onyx: 0 } };
    p.tokens.ruby = 1;
    p.tokens.gold = 2;
    const pay = computePayment(p, target);
    expect(pay).not.toBeNull();
    expect(pay!.spend.ruby).toBe(1);
    expect(pay!.gold).toBe(2);
  });
});

describe('토큰 10개 제한', () => {
  it('11개가 되면 반납 대기 상태', () => {
    const s = createInitialState(1);
    const p = s.players[0];
    // 보유 8개로 세팅 후 3개 더 가져오기 → 11개
    p.tokens.emerald = 3;
    p.tokens.sapphire = 3;
    p.tokens.ruby = 2;
    const next = applyAction(s, { type: 'TAKE_THREE', colors: ['diamond', 'onyx', 'ruby'] });
    expect(totalTokens(next.players[0].tokens)).toBe(11);
    expect(next.pendingDiscard).toBe(true);
    expect(next.current).toBe(0); // 아직 턴 안 넘어감
    // 1개 반납하면 턴 넘어감
    const after = applyAction(next, { type: 'DISCARD_TOKENS', discard: { ruby: 1 } });
    expect(after.pendingDiscard).toBe(false);
    expect(after.current).toBe(1);
  });
});

describe('getLegalActions', () => {
  it('초기 상태에서 합법 행동이 존재', () => {
    const s = createInitialState(1);
    const legal = getLegalActions(s);
    expect(legal.length).toBeGreaterThan(0);
    expect(legal.some((a) => a.type === 'TAKE_THREE')).toBe(true);
    expect(legal.some((a) => a.type === 'TAKE_TWO')).toBe(true);
  });
});

describe('승리 판정', () => {
  it('15점 도달 후 라운드 종료 시 게임 종료', () => {
    const s = createInitialState(1);
    s.players[0].points = 15;
    s.current = 1; // AI 차례 → AI가 행동하면 human(0)으로 돌아오며 종료 판정
    const next = applyAction(s, { type: 'TAKE_THREE', colors: ['emerald', 'ruby', 'onyx'] });
    expect(next.phase).toBe('finished');
    expect(next.winner).toBe('human');
  });
});
