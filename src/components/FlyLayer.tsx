// 날아가는 모션 오버레이.
// lastMove가 바뀌면 출발 지점(뱅크/보드/덱)에서 도착 지점(행위자 패널)으로
// 획득물(보석/카드) 복제를 날린다. 좌표는 data 속성이 붙은 DOM에서 읽는다.
import { useEffect, useRef, useState } from 'react';
import type { Gem, LastMove, PlayerId } from '../engine';
import { GEM_INFO } from '../ui/theme';
import { GemIcon } from './GemIcon';

const FLY_MS = 620;

interface Flyer {
  id: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
  kind: 'gem' | 'card';
  color?: Gem; // gem일 때
  accent?: string; // card일 때 보너스 색
  delay: number;
}

function rectCenter(el: Element | null): { x: number; y: number } | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/** 특정 셀렉터의 첫 요소 중심 좌표 */
function centerOf(selector: string): { x: number; y: number } | null {
  return rectCenter(document.querySelector(selector));
}

function panelSelector(actor: PlayerId): string {
  return `[data-fly-dest="${actor}"]`;
}

/** lastMove로부터 flyer 목록 생성 */
function buildFlyers(move: LastMove): Flyer[] {
  const dest = centerOf(panelSelector(move.actor));
  if (!dest) return [];
  const flyers: Flyer[] = [];

  if (move.type === 'TAKE_TOKENS') {
    move.gems.forEach((g, i) => {
      const from = centerOf(`[data-fly-token="${g}"]`);
      if (from) {
        flyers.push({
          id: `${move.seq}-${g}-${i}`,
          from,
          to: dest,
          kind: 'gem',
          color: g,
          delay: i * 80,
        });
      }
    });
  } else if (move.type === 'BUY_CARD' || move.type === 'RESERVE_CARD') {
    // 카드 출발점 결정:
    // - 보드 슬롯 origin이 있으면 그 슬롯 위치 (카드가 이미 교체됐어도 슬롯은 고정)
    // - 예약 카드 구매(origin='reserved')면 행위자 예약 영역 → 패널
    // - 덱 예약(origin=null)이면 덱 더미
    let fromSel: string;
    if (move.origin && move.origin !== 'reserved') {
      fromSel = `[data-fly-slot="${move.origin.tier}-${move.origin.index}"]`;
    } else if (move.type === 'BUY_CARD' && move.origin === 'reserved') {
      fromSel = `[data-fly-card="${move.card.id}"]`;
    } else {
      fromSel = `[data-fly-deck="${move.card.tier}"]`;
    }
    const from = centerOf(fromSel) ?? centerOf(`[data-fly-deck="${move.card.tier}"]`);
    if (from) {
      flyers.push({
        id: `${move.seq}-card`,
        from,
        to: dest,
        kind: 'card',
        accent: GEM_INFO[move.card.bonus].color,
        delay: 0,
      });
    }
  } else if (move.type === 'DISCARD') {
    // 반납: 패널에서 뱅크로 (역방향)
    move.gems.forEach((g, i) => {
      const to = centerOf(`[data-fly-token="${g}"]`);
      if (to && g !== 'gold') {
        flyers.push({
          id: `${move.seq}-discard-${g}-${i}`,
          from: dest,
          to,
          kind: 'gem',
          color: g as Gem,
          delay: i * 60,
        });
      }
    });
  }
  return flyers;
}

export function FlyLayer({ move }: { move: LastMove | null }) {
  const [flyers, setFlyers] = useState<Flyer[]>([]);
  const lastSeq = useRef<number>(-1);

  useEffect(() => {
    if (!move || move.seq === lastSeq.current) return;
    lastSeq.current = move.seq;

    // 레이아웃이 안정된 다음 프레임에 좌표 측정 (상태 반영 후)
    const raf = requestAnimationFrame(() => {
      const built = buildFlyers(move);
      if (built.length === 0) return;
      setFlyers(built);
      const t = setTimeout(() => setFlyers([]), FLY_MS + 300);
      // cleanup은 아래 effect 반환에서 일괄 처리 불가하므로 ref 없이 짧게
      cleanupTimer.current = t;
    });
    return () => cancelAnimationFrame(raf);
  }, [move?.seq]); // eslint-disable-line react-hooks/exhaustive-deps

  const cleanupTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (cleanupTimer.current) clearTimeout(cleanupTimer.current);
  }, []);

  if (flyers.length === 0) return null;

  return (
    <div className="flylayer" aria-hidden="true">
      {flyers.map((f) => (
        <div
          key={f.id}
          className={`flyer flyer--${f.kind}`}
          style={{
            left: f.from.x,
            top: f.from.y,
            // CSS 변수로 이동 거리 전달
            ['--dx' as string]: `${f.to.x - f.from.x}px`,
            ['--dy' as string]: `${f.to.y - f.from.y}px`,
            ['--delay' as string]: `${f.delay}ms`,
            ...(f.accent ? { ['--flyer-accent' as string]: f.accent } : {}),
          }}
        >
          {f.kind === 'gem' && f.color ? <GemIcon color={f.color} size={28} /> : null}
        </div>
      ))}
    </div>
  );
}
