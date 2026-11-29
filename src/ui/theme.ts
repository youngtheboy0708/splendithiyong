// UI 테마 상수 — 보석별 색/이름/이모지. 오리지널 캐주얼 팔레트.
import type { Gem, TokenColor } from '../engine';

export const GEM_INFO: Record<
  TokenColor,
  { ko: string; color: string; deep: string; emoji: string }
> = {
  emerald: { ko: '에메랄드', color: '#3ddc84', deep: '#1f9d5a', emoji: '🟢' },
  sapphire: { ko: '사파이어', color: '#4aa8ff', deep: '#2d7fd4', emoji: '🔵' },
  ruby: { ko: '루비', color: '#ff6b7a', deep: '#e0384b', emoji: '🔴' },
  diamond: { ko: '다이아', color: '#eef2f7', deep: '#b9c4d2', emoji: '⚪' },
  onyx: { ko: '오닉스', color: '#5b6474', deep: '#333a47', emoji: '⚫' },
  gold: { ko: '골드', color: '#ffd33d', deep: '#e0ac00', emoji: '🟡' },
};

export const GEM_ORDER: Gem[] = ['emerald', 'sapphire', 'ruby', 'diamond', 'onyx'];
