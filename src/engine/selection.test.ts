// 토큰 선택 로직 테스트 — 리포트된 버그들을 회귀 방지로 고정한다.
import {
  canConfirmSelection,
  emptySelection,
  hasPair,
  selectionTotal,
  tapSelection,
} from './selection';
import { emptyTokenPile } from './rules';
import type { TokenPile } from './types';

function bankWith(partial: Partial<TokenPile>): TokenPile {
  return { ...emptyTokenPile(), ...partial };
}

describe('tapSelection — 기본 동작', () => {
  it('미선택 색을 탭하면 1개 선택', () => {
    const bank = bankWith({ ruby: 4 });
    const sel = tapSelection(emptySelection(), 'ruby', bank);
    expect(sel.ruby).toBe(1);
  });

  it('서로 다른 3색까지 선택, 4번째는 무시', () => {
    const bank = bankWith({ ruby: 2, emerald: 2, sapphire: 2, diamond: 2 });
    let sel = emptySelection();
    sel = tapSelection(sel, 'ruby', bank);
    sel = tapSelection(sel, 'emerald', bank);
    sel = tapSelection(sel, 'sapphire', bank);
    sel = tapSelection(sel, 'diamond', bank); // 무시돼야 함
    expect(selectionTotal(sel)).toBe(3);
    expect(sel.diamond).toBe(0);
  });

  it('1개 선택된 색을 재탭: 뱅크 4개 이상이고 단독이면 2개(페어)', () => {
    const bank = bankWith({ ruby: 4 });
    let sel = tapSelection(emptySelection(), 'ruby', bank);
    sel = tapSelection(sel, 'ruby', bank);
    expect(sel.ruby).toBe(2);
    expect(hasPair(sel)).toBe(true);
  });

  it('2개(페어) 선택된 색을 재탭하면 해제', () => {
    const bank = bankWith({ ruby: 4 });
    let sel = tapSelection(emptySelection(), 'ruby', bank);
    sel = tapSelection(sel, 'ruby', bank); // →2
    sel = tapSelection(sel, 'ruby', bank); // →0
    expect(sel.ruby).toBe(0);
  });

  it('페어가 있으면 다른 색 추가 불가', () => {
    const bank = bankWith({ ruby: 4, emerald: 4 });
    let sel = tapSelection(emptySelection(), 'ruby', bank);
    sel = tapSelection(sel, 'ruby', bank); // ruby 페어
    const after = tapSelection(sel, 'emerald', bank);
    expect(after.emerald).toBe(0);
  });
});

describe('버그 회귀: 뱅크에 1개만 남은 보석', () => {
  it('뱅크 1개짜리를 선택 후 재탭하면 해제된다 (페어 불가 → 토글 해제)', () => {
    const bank = bankWith({ ruby: 1, emerald: 1 });
    let sel = tapSelection(emptySelection(), 'ruby', bank);
    expect(sel.ruby).toBe(1);
    sel = tapSelection(sel, 'ruby', bank); // 뱅크 1개라 페어 불가 → 해제
    expect(sel.ruby).toBe(0);
  });

  it('뱅크 1개짜리 색이라도 1개 선택은 가능', () => {
    const bank = bankWith({ ruby: 1 });
    const sel = tapSelection(emptySelection(), 'ruby', bank);
    expect(sel.ruby).toBe(1);
  });
});

describe('canConfirmSelection', () => {
  it('서로 다른 3색이면 확정 가능', () => {
    const bank = bankWith({ ruby: 2, emerald: 2, sapphire: 2 });
    const sel = { ...emptySelection(), ruby: 1, emerald: 1, sapphire: 1 };
    expect(canConfirmSelection(sel, bank)).toBe(true);
  });

  it('같은 색 2개면 확정 가능', () => {
    const bank = bankWith({ ruby: 4 });
    const sel = { ...emptySelection(), ruby: 2 };
    expect(canConfirmSelection(sel, bank)).toBe(true);
  });

  it('버그 회귀: 보석 2종만 각 1개 남았을 때 2개 선택으로 확정 가능', () => {
    // 뱅크에 ruby 1, emerald 1만 있고 나머지는 0
    const bank = bankWith({ ruby: 1, emerald: 1 });
    const sel = { ...emptySelection(), ruby: 1, emerald: 1 };
    // 더 고를 다른 색이 없으므로 2개로 확정 가능해야 함
    expect(canConfirmSelection(sel, bank)).toBe(true);
  });

  it('1색만 남아 1개 선택 시에도 확정 가능', () => {
    const bank = bankWith({ ruby: 1 });
    const sel = { ...emptySelection(), ruby: 1 };
    expect(canConfirmSelection(sel, bank)).toBe(true);
  });

  it('2색 선택했지만 아직 고를 다른 색이 남아 있으면 확정 불가 (3개 채워야 함)', () => {
    const bank = bankWith({ ruby: 3, emerald: 3, sapphire: 3 });
    const sel = { ...emptySelection(), ruby: 1, emerald: 1 };
    expect(canConfirmSelection(sel, bank)).toBe(false);
  });

  it('아무것도 선택 안 하면 확정 불가', () => {
    expect(canConfirmSelection(emptySelection(), bankWith({ ruby: 4 }))).toBe(false);
  });
});
