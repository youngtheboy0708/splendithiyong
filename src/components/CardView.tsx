// 개발 카드 표시 — 보너스 색, 점수, 비용. 캐주얼 톤의 둥근 카드.
import type { Card } from '../engine';
import { GEM_INFO, GEM_ORDER } from '../ui/theme';
import { GemIcon } from './GemIcon';

interface Props {
  card: Card;
  affordable?: boolean;
  onClick?: () => void;
  faded?: boolean;
}

export function CardView({ card, affordable, onClick, faded }: Props) {
  const info = GEM_INFO[card.bonus];
  return (
    <button
      type="button"
      data-fly-card={card.id}
      className={`card ${affordable ? 'card--affordable' : ''} ${faded ? 'card--faded' : ''}`}
      style={{ ['--card-accent' as string]: info.color, ['--card-deep' as string]: info.deep }}
      onClick={onClick}
    >
      <div className="card__top">
        <span className="card__points">{card.points > 0 ? card.points : ''}</span>
        <span className="card__bonus">
          <GemIcon color={card.bonus} size={20} />
        </span>
      </div>
      <div className="card__cost">
        {GEM_ORDER.filter((g) => card.cost[g] > 0).map((g) => (
          <span key={g} className="card__cost-item" style={{ background: GEM_INFO[g].color }}>
            {card.cost[g]}
          </span>
        ))}
      </div>
    </button>
  );
}

/** 뒷면(덱) 카드 */
export function CardBack({ tier, count }: { tier: 1 | 2 | 3; count: number }) {
  return (
    <div className={`card card--back card--tier${tier}`} data-fly-deck={tier}>
      <span className="card-back__tier">{'●'.repeat(tier)}</span>
      <span className="card-back__count">{count}</span>
    </div>
  );
}
