# 스플렌띠용~ 💎

보석을 모아 15점을 먼저 달성하는 **AI 대결 카드 게임**. 스플렌더(Splendor) 규칙을 기반으로 한 오리지널 웹 모바일 게임입니다. (이름·아트워크·카드 디자인 모두 직접 제작)

- 1인 플레이 (플레이어 vs AI)
- 모바일 우선 반응형 웹
- React + TypeScript + Vite

> ⚖️ 게임 **규칙과 수치 밸런스**는 저작권 보호 대상이 아니라 원작과 동일하게 사용했습니다. 이름("스플렌띠용~"), 색/아이콘/카드 비주얼은 모두 오리지널입니다. "Splendor" 상표나 공식 아트워크는 사용하지 않았습니다.

## 실행

```bash
npm install
npm run dev        # 개발 서버
npm run build      # 프로덕션 빌드
npm run preview    # 빌드 미리보기
npm test           # 테스트 (엔진 + UI 렌더)
```

## 게임 방법

턴마다 아래 중 하나를 선택합니다.

1. **서로 다른 색 토큰 3개** 가져오기
2. **같은 색 토큰 2개** 가져오기 (해당 색 토큰이 4개 이상 남아 있을 때)
3. **카드 구매** — 보유 토큰과 카드 보너스로 비용 지불 (부족분은 골드로)
4. **카드 예약** — 손패로 가져오고 골드 1개 획득 (최대 3장)

- 구매한 카드의 보너스가 특정 조합을 충족하면 **귀족**이 방문해 +3점.
- 턴 종료 시 토큰이 10개를 넘으면 반납.
- 먼저 **15점**에 도달하면 승리! (동점 시 구매 카드 수가 적은 쪽 승리)

## 구조

```
src/
  engine/            순수 게임 로직 (React 비의존, 테스트 가능)
    types.ts         핵심 타입 + 규칙 상수
    cards.ts         카드 90장 + 귀족 10종 (자동 생성)
    rules.ts         비용/귀족/점수 판정 헬퍼
    state.ts         초기 상태 + 시드 셔플
    actions.ts       applyAction / getLegalActions
    ai.ts            greedy 휴리스틱 AI
    engine.test.ts   엔진 단위 테스트
  components/        UI 컴포넌트
  hooks/useGame.ts   엔진 ↔ React 연결 + AI 턴 자동 진행
  ui/theme.ts        보석 색/이름 테마
scripts/gen-cards.mjs  카드 데이터 생성 스크립트
docs/design.md         설계 문서
```

게임 로직은 `GameState`를 받아 새 `GameState`를 반환하는 **순수 함수형 엔진**입니다. UI와 완전히 분리되어 있어 AI가 같은 엔진을 그대로 재사용하고, 테스트도 UI 없이 돌아갑니다.

## 데이터 재생성

카드/귀족 데이터는 스크립트로 생성합니다.

```bash
npm run gen:cards
```
