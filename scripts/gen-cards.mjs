// cards_raw.json (원작 수치) → src/engine/cards.ts 생성 스크립트
// 색상 매핑: black→onyx, blue→sapphire, green→emerald, red→ruby, white→diamond
import { readFileSync, writeFileSync } from 'node:fs';

const COLOR_MAP = {
  black: 'onyx',
  blue: 'sapphire',
  green: 'emerald',
  red: 'ruby',
  white: 'diamond',
};

const raw = JSON.parse(readFileSync(new URL('../cards_raw.json', import.meta.url)));

const GEMS = ['emerald', 'sapphire', 'ruby', 'diamond', 'onyx'];
const zeroCost = () => Object.fromEntries(GEMS.map((g) => [g, 0]));

// 티어별 카운터로 안정적인 id 생성
const counters = { 1: 0, 2: 0, 3: 0 };

const cards = raw.map((c) => {
  const tier = c.level;
  const n = ++counters[tier];
  const cost = zeroCost();
  for (const [k, v] of Object.entries(c.cost)) {
    if (v > 0) cost[COLOR_MAP[k]] = v;
  }
  return {
    id: `t${tier}-${String(n).padStart(2, '0')}`,
    tier,
    bonus: COLOR_MAP[c.color],
    points: c.points,
    cost,
  };
});

// 귀족 10종 — 원작 표준 조합
// 유형 A: 두 색 각 4개 (5종), 유형 B: 세 색 각 3개 (5종). 모두 3점.
const nobleReqs = [
  { onyx: 4, ruby: 4 },
  { sapphire: 4, diamond: 4 },
  { emerald: 4, sapphire: 4 },
  { diamond: 4, ruby: 4 },
  { emerald: 4, onyx: 4 },
  { diamond: 3, sapphire: 3, emerald: 3 },
  { diamond: 3, ruby: 3, onyx: 3 },
  { emerald: 3, sapphire: 3, ruby: 3 },
  { onyx: 3, ruby: 3, emerald: 3 },
  { sapphire: 3, diamond: 3, onyx: 3 },
];

const nobles = nobleReqs.map((req, i) => {
  const requirement = zeroCost();
  for (const [k, v] of Object.entries(req)) requirement[k] = v;
  return { id: `noble-${String(i + 1).padStart(2, '0')}`, points: 3, requirement };
});

const header = `// 자동 생성 파일 — scripts/gen-cards.mjs 로 생성됨. 직접 수정하지 말 것.
// 원작 Splendor 수치 밸런스 기반 (90장 + 귀족 10종).
import type { Card, Noble } from './types';

`;

const body =
  `export const ALL_CARDS: Card[] = ${JSON.stringify(cards, null, 2)};\n\n` +
  `export const ALL_NOBLES: Noble[] = ${JSON.stringify(nobles, null, 2)};\n`;

writeFileSync(new URL('../src/engine/cards.ts', import.meta.url), header + body);
console.log(`생성 완료: ${cards.length}장 카드, ${nobles.length}장 귀족`);
