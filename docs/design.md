# 스플렌띠용~ 설계 문서

> 스플렌더(Splendor) 규칙을 기반으로 한 오리지널 웹 모바일 게임.
> 이름, 아트워크, 카드 디자인은 모두 직접 제작한다. (상표/저작권 회피)

---

## 1. 개요

- **게임명**: 스플렌띠용~
- **장르**: 턴제 엔진 빌딩 카드 게임 (보석 상인 테마)
- **플레이 형태**: 1인 플레이 (플레이어 vs AI)
- **플랫폼**: 모바일 우선 반응형 웹 (PWA 확장 가능)
- **기술 스택**: React + TypeScript + Vite

---

## 2. 목표와 범위

### 2.1 1차 목표 (MVP)
- 플레이어 1명 vs AI 1명 (2인 게임 규칙)
- 전체 게임 규칙 동작 (토큰 수급, 카드 구매/예약, 귀족, 승리 판정)
- 모바일 터치 UI
- 로컬에서 완결되는 1판 플레이 (서버 불필요)

### 2.2 이후 확장 (범위 밖, 나중에)
- AI 2~3명 추가 (3~4인 게임)
- AI 난이도 선택
- PWA / 홈 화면 추가
- 애니메이션, 사운드
- 게임 기록/통계 저장

### 2.3 명시적으로 범위 밖
- 온라인 멀티플레이 (서버/실시간 통신)
- 계정 시스템

---

## 3. 게임 규칙 (구현 기준)

### 3.1 구성물

**토큰 (보석)** — 2인전 기준 수량
| 종류 | 색 테마(가칭) | 수량 |
|------|---------------|------|
| 보석 A | 에메랄드(초록) | 4 |
| 보석 B | 사파이어(파랑) | 4 |
| 보석 C | 루비(빨강)     | 4 |
| 보석 D | 다이아(흰색)   | 4 |
| 보석 E | 오닉스(검정)   | 4 |
| 골드(와일드)     | 금색           | 5 |

> 3인전은 각 5개, 4인전은 각 7개. 골드는 항상 5개. (MVP는 2인전 고정)

**개발 카드** — 3개 티어
- Tier 1: 저비용·저점수(0~1점) 카드 다수
- Tier 2: 중간 비용·점수(1~3점)
- Tier 3: 고비용·고점수(3~5점)
- 각 티어에서 4장이 보드에 공개(면), 나머지는 덱(뒷면)
- 카드 속성: `tier`, `cost`(5색 보석별 수량), `bonus`(보석 1종), `points`

**귀족 타일**
- (플레이어 수 + 1)장 공개 → 2인전은 3장
- 각 귀족은 특정 보너스 조합 요구(예: 루비 보너스 4 + 에메랄드 보너스 4)
- 조건 충족 시 자동 획득, 3점
- 토큰이 아니라 카드 **보너스**로만 지불 판정

### 3.2 턴 행동 (택 1)

1. **서로 다른 색 토큰 3개** 가져오기 (가능한 색이 3종 미만이면 그만큼만)
2. **같은 색 토큰 2개** 가져오기 — 그 색이 **4개 이상** 남아 있을 때만
3. **카드 구매** — 공개 카드 또는 예약 카드. 비용 = `cost` − 보유 보너스, 부족분은 골드로 대체
4. **카드 예약** — 공개 카드 또는 덱 맨 위 카드를 손패로. 골드가 남아 있으면 골드 1개 획득. 손패 최대 3장

### 3.3 토큰 보유 제한
- 턴 종료 시 보유 토큰(골드 포함)이 **10개를 초과**하면 10개가 될 때까지 반납

### 3.4 승리 판정
- 누군가 **15점 이상** 도달하면, 그 라운드(모든 플레이어가 같은 턴 수)를 마치고 종료
- 점수 최고가 승리. 동점이면 **구매한 개발 카드 수가 적은 쪽** 승리

---

## 4. 데이터 모델 (TypeScript 타입 초안)

```ts
type Gem = 'emerald' | 'sapphire' | 'ruby' | 'diamond' | 'onyx';
type TokenColor = Gem | 'gold';

type GemCost = Record<Gem, number>;      // 0 포함
type TokenPile = Record<TokenColor, number>;

interface Card {
  id: string;
  tier: 1 | 2 | 3;
  cost: GemCost;
  bonus: Gem;
  points: number;
}

interface Noble {
  id: string;
  requirement: GemCost;   // 보너스 요구치
  points: number;         // 항상 3
}

interface Player {
  id: 'human' | 'ai';
  tokens: TokenPile;
  bonuses: GemCost;       // 구매한 카드의 보너스 누적
  reserved: Card[];       // 최대 3
  purchased: Card[];
  nobles: Noble[];
  points: number;
}

interface GameState {
  players: Player[];
  current: number;              // 턴 플레이어 인덱스
  bank: TokenPile;              // 공용 토큰
  board: { 1: Card[]; 2: Card[]; 3: Card[] };  // 공개 카드(각 4)
  decks: { 1: Card[]; 2: Card[]; 3: Card[] };  // 남은 덱
  nobles: Noble[];
  phase: 'playing' | 'finished';
  winner: 'human' | 'ai' | null;
  log: string[];
}
```

---

## 5. 게임 로직 아키텍처

- **순수 함수형 엔진**: `GameState`를 받아 새 `GameState`를 반환하는 reducer. UI/React와 완전 분리 → 테스트 용이.
- 핵심 함수 (초안):
  - `createInitialState(): GameState`
  - `getLegalActions(state): Action[]`
  - `applyAction(state, action): GameState`
  - `canAffordCard(player, card): boolean`
  - `checkNobles(state): GameState`
  - `checkGameEnd(state): GameState`
- **Action 타입(초안)**:
  ```ts
  type Action =
    | { type: 'TAKE_THREE'; colors: Gem[] }
    | { type: 'TAKE_TWO'; color: Gem }
    | { type: 'BUY_CARD'; cardId: string; from: 'board' | 'reserved' }
    | { type: 'RESERVE_CARD'; cardId: string; from: 'board' | 'deck'; tier: 1|2|3 }
    | { type: 'DISCARD_TOKENS'; tokens: Partial<TokenPile> };
  ```

---

## 6. AI 설계

- 엔진의 `getLegalActions` + 평가 함수를 활용.
- **MVP AI**: 휴리스틱(greedy)
  - 구매 가능한 카드 중 점수/보너스 가치가 가장 높은 것 우선 구매
  - 귀족 조건에 가까워지는 보너스 선호
  - 구매 불가 시, 목표 카드에 필요한 토큰을 모으는 방향으로 토큰 획득
  - 좋은 고점수 카드가 보이면 예약
- **확장**: 간단한 1~2수 탐색 또는 가중치 튜닝으로 난이도 조절.

---

## 7. UI / 화면 설계 (모바일 우선)

### 7.1 화면
- **시작 화면**: 게임명, "시작" 버튼 (추후: 난이도/인원 선택)
- **게임 화면** (세로 모바일 기준 레이아웃, 위→아래):
  1. 상대(AI) 상태 요약 바: 점수, 보너스, 토큰, 예약 수
  2. 귀족 타일 줄
  3. 개발 카드 보드: Tier3/2/1 (각 4장 + 덱 더미)
  4. 공용 토큰 뱅크
  5. 내 상태 패널: 점수, 보너스별 카드 수, 토큰, 예약 카드
  6. 행동 영역: 토큰 선택/구매/예약 확정 버튼
- **종료 화면**: 승패, 최종 점수, 다시 하기

### 7.2 상호작용
- 토큰 탭 → 선택(최대 규칙에 맞게), 확정 버튼으로 수급
- 카드 탭 → 구매/예약 선택 팝업, 지불 가능 여부 표시
- 10개 초과 시 반납 선택 모달

### 7.3 아트워크 (직접 제작)
- 공식 디자인 대신 오리지널 비주얼:
  - 보석 = 단순 기하 아이콘(색+도형) — SVG로 자체 제작
  - 카드 = CSS 그라데이션 + 보석 아이콘 + 비용 표기
  - 귀족 = 심플한 엠블럼/아바타 느낌
- 색상 팔레트, 폰트는 오리지널하게. "Splendor" 상표/아트 미사용.

---

## 8. 프로젝트 구조 (초안)

```
스플렌띠용~/
  index.html
  package.json
  vite.config.ts
  tsconfig.json
  src/
    main.tsx
    App.tsx
    engine/            # 순수 게임 로직 (React 비의존)
      types.ts
      cards.ts         # 카드/귀족 데이터
      state.ts         # 초기화
      actions.ts       # applyAction, getLegalActions
      rules.ts         # 비용/귀족/종료 판정
      ai.ts            # AI 로직
    components/        # UI 컴포넌트
      StartScreen.tsx
      GameScreen.tsx
      Board.tsx
      CardView.tsx
      TokenBank.tsx
      PlayerPanel.tsx
      NobleRow.tsx
      EndScreen.tsx
    hooks/
      useGame.ts       # 엔진 ↔ React 연결
    styles/
    assets/
```

---

## 9. 개발 단계 / 진행 상황

1. ✅ Vite + React + TS 프로젝트 스캐폴딩
2. ✅ 엔진 타입 + 카드/귀족 데이터 정의 (90장 + 귀족 10종)
3. ✅ 게임 로직 (초기화, 행동, 판정) — AI 50판 자가 플레이 + 단위 테스트로 검증
4. ✅ 모바일 UI 연결 (시작/게임/종료 화면, 토큰·카드·귀족·반납 상호작용)
5. ✅ AI 휴리스틱 연결 (greedy 평가)
6. ✅ 아트워크 (SVG 보석 아이콘, 캐주얼 팔레트) + 모바일 레이아웃
7. ⬜ (확장) PWA, 애니메이션, AI 난이도, 3~4인

### 검증 상태
- 엔진 단위 테스트 14개 + UI 렌더 테스트 2개 통과 (`npm test`)
- AI vs AI 50판 자가 플레이: 규칙 위반 0, 전판 정상 종료
- 타입 체크 + 프로덕션 빌드 통과, 린트 0 경고
- ⚠️ 라이브 브라우저 스크린샷 검증은 샌드박스 네트워크 격리로 미수행 (jsdom 렌더 테스트로 대체)

---

## 10. 확정된 결정사항

1. **보석 테마** — ✅ 전통 보석(에메랄드/사파이어/루비/다이아/오닉스) 유지
2. **보드 인원** — ✅ MVP는 2인(사람 vs AI 1) 고정
3. **카드 데이터** — ✅ 원작과 동일한 수치 밸런스 사용 (규칙/수치는 저작권 대상 아님)
4. **UI 톤** — ✅ 귀엽고 캐주얼 ("스플렌띠용~" 느낌에 맞춤)
5. **개발 플로우** — ✅ 본 설계 문서 기준으로 바로 코딩
```
