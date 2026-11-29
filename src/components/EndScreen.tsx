// 종료 화면 — 승패, 최종 점수, 다시 하기
import type { GameState } from '../engine';

interface Props {
  state: GameState;
  onRestart: () => void;
}

export function EndScreen({ state, onRestart }: Props) {
  const [human, ai] = state.players;
  const win = state.winner;
  const title =
    win === 'human' ? '🎉 승리!' : win === 'ai' ? '😅 패배…' : '🤝 무승부!';
  const emoji = win === 'human' ? '🏆' : win === 'ai' ? '🤖' : '⚖️';

  return (
    <div className="end">
      <div className="end__emoji">{emoji}</div>
      <h1 className="end__title">{title}</h1>
      <div className="end__scores">
        <div className={`end__score ${win === 'human' ? 'end__score--win' : ''}`}>
          <span>🙂 당신</span>
          <strong>{human.points}점</strong>
          <small>카드 {human.purchased.length} · 귀족 {human.nobles.length}</small>
        </div>
        <div className={`end__score ${win === 'ai' ? 'end__score--win' : ''}`}>
          <span>🤖 AI</span>
          <strong>{ai.points}점</strong>
          <small>카드 {ai.purchased.length} · 귀족 {ai.nobles.length}</small>
        </div>
      </div>
      <button type="button" className="btn btn--primary btn--big" onClick={onRestart}>
        다시 하기 🔄
      </button>
    </div>
  );
}
