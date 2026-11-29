import { useState } from 'react';
import './App.css';
import { EndScreen } from './components/EndScreen';
import { GameScreen } from './components/GameScreen';
import { StartScreen } from './components/StartScreen';
import { useGame } from './hooks/useGame';

type Screen = 'start' | 'game';

export default function App() {
  const [screen, setScreen] = useState<Screen>('start');
  const { state, dispatch, newGame, aiThinking, isHumanTurn } = useGame();

  function start() {
    newGame();
    setScreen('game');
  }

  return (
    <div className="app">
      {screen === 'start' && <StartScreen onStart={start} />}
      {screen === 'game' && state.phase === 'playing' && (
        <GameScreen
          state={state}
          dispatch={dispatch}
          aiThinking={aiThinking}
          isHumanTurn={isHumanTurn}
        />
      )}
      {screen === 'game' && state.phase === 'finished' && (
        <EndScreen state={state} onRestart={start} />
      )}
    </div>
  );
}
