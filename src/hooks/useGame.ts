// 엔진 ↔ React 연결 훅
// - 게임 상태 보관
// - 사람 행동 디스패치
// - AI 턴 자동 진행 (약간의 지연으로 자연스럽게)
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  applyAction,
  chooseAiAction,
  createInitialState,
  type Action,
  type GameState,
} from '../engine';

// AI가 수를 두기 전 "고민" 시간. 직전 행동의 배너·모션이 충분히 보이도록 넉넉히 둔다.
const AI_DELAY_MS = 1400;

export function useGame() {
  const [state, setState] = useState<GameState>(() => createInitialState());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dispatch = useCallback((action: Action) => {
    setState((prev) => applyAction(prev, action));
  }, []);

  const newGame = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setState(createInitialState());
  }, []);

  // AI 차례(파생값): current가 AI(1)이고 게임 진행 중
  const isAiTurn = state.phase === 'playing' && state.current === 1;

  // AI 턴 자동 진행: 지연 후 한 수 두기
  useEffect(() => {
    if (!isAiTurn) return;
    timer.current = setTimeout(() => {
      setState((prev) => {
        if (prev.phase !== 'playing' || prev.current !== 1) return prev;
        const action = chooseAiAction(prev);
        if (!action) return prev;
        return applyAction(prev, action);
      });
    }, AI_DELAY_MS);

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [isAiTurn, state]);

  const isHumanTurn = state.current === 0 && state.phase === 'playing';

  return { state, dispatch, newGame, aiThinking: isAiTurn, isHumanTurn };
}
