// 오리지널 보석 아이콘 — 각진 젬스톤 모양 SVG (직접 제작)
import type { TokenColor } from '../engine';
import { GEM_INFO } from '../ui/theme';

interface Props {
  color: TokenColor;
  size?: number;
}

export function GemIcon({ color, size = 24 }: Props) {
  const { color: fill, deep } = GEM_INFO[color];
  const id = `grad-${color}`;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-label={GEM_INFO[color].ko}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={fill} />
          <stop offset="100%" stopColor={deep} />
        </linearGradient>
      </defs>
      {/* 각진 보석 컷 */}
      <polygon
        points="16,2 28,11 23,30 9,30 4,11"
        fill={`url(#${id})`}
        stroke={deep}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* 하이라이트 패싯 */}
      <polygon points="16,2 28,11 16,14 4,11" fill="#ffffff" opacity="0.28" />
      <polygon points="16,14 23,30 16,30" fill="#ffffff" opacity="0.12" />
    </svg>
  );
}
