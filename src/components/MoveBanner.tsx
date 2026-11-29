// 행동 배너 — lastMove를 읽어 "누가 무엇을 했는지" 한 줄로 알려준다.
// seq가 바뀔 때마다 나타났다가 일정 시간 후 사라진다.
import { useEffect, useState } from 'react';
import type { LastMove } from '../engine';
import { GEM_INFO } from '../ui/theme';
import { GemIcon } from './GemIcon';

const SHOW_MS = 1800;

function actorLabel(actor: LastMove['actor']): string {
  return actor === 'human' ? '🙂 당신' : '🤖 AI';
}

/** lastMove를 설명 조각(텍스트 + 아이콘)으로 변환 */
function describe(move: LastMove): { text: string; gems?: string[]; card?: string } {
  switch (move.type) {
    case 'TAKE_TOKENS': {
      const same = move.gems.length === 2 && move.gems[0] === move.gems[1];
      return {
        text: same ? '보석 2개를 가져갔어요' : `보석 ${move.gems.length}개를 가져갔어요`,
        gems: move.gems,
      };
    }
    case 'BUY_CARD': {
      const pts = move.card.points > 0 ? ` (+${move.card.points}점)` : '';
      const noble = move.gotNoble ? ' · 귀족 방문! 👑' : '';
      return {
        text: `${GEM_INFO[move.card.bonus].ko} 카드를 구매했어요${pts}${noble}`,
        card: move.card.bonus,
      };
    }
    case 'RESERVE_CARD':
      return {
        text: `카드를 예약했어요${move.gotGold ? ' (+골드)' : ''}`,
        card: move.hidden ? undefined : move.card.bonus,
      };
    case 'DISCARD':
      return { text: `토큰 ${move.gems.length}개를 반납했어요`, gems: move.gems };
  }
}

export function MoveBanner({ move }: { move: LastMove | null }) {
  const [visible, setVisible] = useState<LastMove | null>(null);

  useEffect(() => {
    if (!move) return;
    // 새 행동을 표시하고, 타이머(외부 시스템)로 자동 숨김 — effect가 적절한 용도
    // oxlint-disable-next-line react/set-state-in-effect
    setVisible(move);
    const t = setTimeout(() => setVisible(null), SHOW_MS);
    return () => clearTimeout(t);
    // seq가 바뀌면 재실행 (같은 종류 행동이 연속돼도 다시 뜸)
  }, [move?.seq]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!visible) return null;
  const d = describe(visible);

  return (
    <div
      className={`movebanner movebanner--${visible.actor}`}
      key={visible.seq}
      role="status"
      aria-live="polite"
    >
      <span className="movebanner__who">{actorLabel(visible.actor)}</span>
      <span className="movebanner__text">{d.text}</span>
      {d.gems && (
        <span className="movebanner__gems">
          {d.gems.map((g, i) => (
            <GemIcon key={`${g}-${i}`} color={g as never} size={18} />
          ))}
        </span>
      )}
      {d.card && <GemIcon color={d.card as never} size={18} />}
    </div>
  );
}
