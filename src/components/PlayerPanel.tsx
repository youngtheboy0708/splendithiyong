// 플레이어 상태 패널 — 점수, 보너스(카드), 토큰, 예약 수
import type { Player } from '../engine';
import { GEM_INFO, GEM_ORDER } from '../ui/theme';
import { GemIcon } from './GemIcon';

interface Props {
  player: Player;
  title: string;
  active: boolean;
  compact?: boolean;
}

export function PlayerPanel({ player, title, active, compact }: Props) {
  return (
    <div
      data-fly-dest={player.id}
      className={`panel ${active ? 'panel--active' : ''} ${compact ? 'panel--compact' : ''}`}
    >
      <div className="panel__header">
        <span className="panel__title">{title}</span>
        <span className="panel__score">⭐ {player.points}</span>
      </div>
      <div className="panel__row">
        {GEM_ORDER.map((g) => (
          <span key={g} className="panel__gem">
            <span className="panel__bonus" style={{ background: GEM_INFO[g].color }}>
              {player.bonuses[g]}
            </span>
            <span className="panel__tokencount">
              <GemIcon color={g} size={14} /> {player.tokens[g]}
            </span>
          </span>
        ))}
        <span className="panel__gem">
          <span className="panel__bonus panel__bonus--gold">
            <GemIcon color="gold" size={14} />
          </span>
          <span className="panel__tokencount">{player.tokens.gold}</span>
        </span>
      </div>
      <div className="panel__meta">
        예약 {player.reserved.length}/3 · 귀족 {player.nobles.length}
      </div>
    </div>
  );
}
