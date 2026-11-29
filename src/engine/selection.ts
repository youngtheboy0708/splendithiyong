// 토큰 '선택' UI 상태 전이 — 순수 함수 (React 비의존).
// GameScreen의 토큰 탭 로직을 여기로 분리해 테스트로 보호한다.
import { emptyGemCount } from './rules';
import type { Gem, GemCount, TokenPile } from './types';
import { GEMS, RULES } from './types';

export type Selection = GemCount; // 색별 선택 수 (0/1/2)

export function emptySelection(): Selection {
  return emptyGemCount();
}

export function selectionTotal(sel: Selection): number {
  return GEMS.reduce((n, g) => n + sel[g], 0);
}

export function selectionKinds(sel: Selection): Gem[] {
  return GEMS.filter((g) => sel[g] > 0);
}

/** 같은 색 2개(페어) 선택 상태인가 */
export function hasPair(sel: Selection): boolean {
  return GEMS.some((g) => sel[g] === 2);
}

/**
 * 토큰 하나를 탭했을 때의 새 선택 상태를 반환 (불변).
 * 규칙:
 *  - 2개 선택된 색 재탭 → 해제
 *  - 1개 선택된 색 재탭 → (그 색만 선택 + 뱅크 4개 이상)이면 2개로, 아니면 해제
 *  - 미선택 색 탭 → 추가 (페어 존재 / 3종 초과 / 뱅크 소진 시 변화 없음)
 */
export function tapSelection(sel: Selection, color: Gem, bank: TokenPile): Selection {
  const next = { ...sel };
  const current = next[color];
  const kinds = selectionKinds(next);
  const total = selectionTotal(next);

  if (current === 2) {
    next[color] = 0;
    return next;
  }
  if (current === 1) {
    const canMakePair = kinds.length === 1 && bank[color] >= RULES.TAKE_TWO_MIN_BANK;
    next[color] = canMakePair ? 2 : 0;
    return next;
  }
  // 미선택 색 추가
  if (hasPair(next)) return sel; // 페어가 있으면 다른 색 불가
  if (total >= 3) return sel; // 최대 3종
  if (bank[color] <= 0) return sel; // 뱅크 소진
  next[color] = 1;
  return next;
}

/**
 * 현재 선택을 '확정'할 수 있는가.
 *  - 같은 색 2개: 정확히 2개
 *  - 서로 다른 3색: 정확히 3개
 *  - 3개 미만: 더 고를 다른 색(미선택 + 뱅크 잔여)이 없을 때만
 */
export function canConfirmSelection(sel: Selection, bank: TokenPile): boolean {
  const total = selectionTotal(sel);
  if (hasPair(sel)) return total === 2;
  if (total === 3) return true;
  if (total > 0 && total < 3) {
    const pickableOther = GEMS.filter((g) => sel[g] === 0 && bank[g] > 0).length;
    return pickableOther === 0;
  }
  return false;
}
