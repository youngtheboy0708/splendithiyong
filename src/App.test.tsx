import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from './App';

afterEach(cleanup);

describe('앱 렌더링', () => {
  it('시작 화면이 에러 없이 뜨고 제목이 보인다', () => {
    render(<App />);
    expect(screen.getByText('스플렌띠용~')).toBeTruthy();
    expect(screen.getByRole('button', { name: /대결 시작/ })).toBeTruthy();
  });

  it('시작 버튼을 누르면 게임 화면으로 전환된다', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /대결 시작/ }));
    // 게임 화면 요소: AI 패널, 당신 패널
    expect(screen.getByText('🤖 AI')).toBeTruthy();
    expect(screen.getByText('🙂 당신')).toBeTruthy();
  });
});
