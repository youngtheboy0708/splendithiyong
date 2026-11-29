// 공용 토큰 뱅크 — 색별 토큰 더미. 사람 턴에 탭하여 선택.
import type { Gem, TokenColor, TokenPile } from '../engine';
import { GEM_ORDER } from '../ui/theme';
import { GemIcon } from './GemIcon';

interface Props {
  bank: TokenPile;
  selected: Record<Gem, number>;
  onTap: (color: Gem) => void;
  interactive: boolean;
}

export function TokenBank({ bank, selected, onTap, interactive }: Props) {
  const colors: TokenColor[] = [...GEM_ORDER, 'gold'];
  return (
    <div className="bank">
      {colors.map((c) => {
        const isGem = c !== 'gold';
        const sel = isGem ? selected[c as Gem] : 0;
        const remaining = bank[c] - sel;
        // 이미 선택된 토큰은 해제(토글)를 위해 항상 눌러야 하므로 sel>0이면 활성.
        // 비활성은 "선택도 없고 남은 것도 없을 때" 또는 골드/비인터랙티브.
        const disabled = !interactive || !isGem || (sel === 0 && remaining <= 0);
        return (
          <button
            key={c}
            type="button"
            data-fly-token={c}
            className={`token ${sel > 0 ? 'token--selected' : ''} ${
              !isGem ? 'token--gold' : ''
            }`}
            disabled={disabled}
            onClick={() => isGem && onTap(c as Gem)}
          >
            <GemIcon color={c} size={30} />
            <span className="token__count">{remaining}</span>
            {sel > 0 && <span className="token__badge">+{sel}</span>}
          </button>
        );
      })}
    </div>
  );
}
