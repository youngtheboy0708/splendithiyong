// 귀족 타일 줄 — 요구 보너스 조합과 점수(3) 표시
import type { Noble } from '../engine';
import { GEM_INFO, GEM_ORDER } from '../ui/theme';

export function NobleRow({ nobles }: { nobles: Noble[] }) {
  return (
    <div className="nobles">
      {nobles.map((n) => (
        <div key={n.id} className="noble" title="귀족">
          <span className="noble__points">⭐{n.points}</span>
          <div className="noble__req">
            {GEM_ORDER.filter((g) => n.requirement[g] > 0).map((g) => (
              <span key={g} className="noble__req-item" style={{ background: GEM_INFO[g].color }}>
                {n.requirement[g]}
              </span>
            ))}
          </div>
        </div>
      ))}
      {nobles.length === 0 && <span className="nobles__empty">귀족 모두 방문 완료</span>}
    </div>
  );
}
