// 시작 화면
import { GemIcon } from './GemIcon';
import { GEM_ORDER } from '../ui/theme';

export function StartScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="start">
      <div className="start__gems">
        {GEM_ORDER.map((g) => (
          <GemIcon key={g} color={g} size={34} />
        ))}
      </div>
      <h1 className="start__title">스플렌띠용~</h1>
      <p className="start__subtitle">보석을 모아 15점을 먼저 달성하세요!</p>
      <button type="button" className="btn btn--primary btn--big" onClick={onStart}>
        AI와 대결 시작 🎮
      </button>
      <ul className="start__rules">
        <li>💎 토큰을 모아 개발 카드를 구매</li>
        <li>🏅 카드 보너스로 귀족의 방문을 받기</li>
        <li>⭐ 먼저 15점에 도달하면 승리!</li>
      </ul>
    </div>
  );
}
