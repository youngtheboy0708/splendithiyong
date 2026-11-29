// 메인 게임 화면 — 상호작용(토큰 선택, 카드 구매/예약, 반납)을 조율
import { useMemo, useState } from 'react';
import {
  canAffordCard,
  computePayment,
  totalTokens,
  type Action,
  type Card,
  type Gem,
  type GameState,
  type Tier,
  type TokenColor,
  GEMS,
  RULES,
} from '../engine';
import { GEM_INFO, GEM_ORDER } from '../ui/theme';
import { CardBack, CardView } from './CardView';
import { FlyLayer } from './FlyLayer';
import { GemIcon } from './GemIcon';
import { MoveBanner } from './MoveBanner';
import { NobleRow } from './NobleRow';
import { PlayerPanel } from './PlayerPanel';
import { TokenBank } from './TokenBank';

interface Props {
  state: GameState;
  dispatch: (a: Action) => void;
  aiThinking: boolean;
  isHumanTurn: boolean;
}

type CardMenu = { card: Card; from: 'board' | 'reserved'; tier: Tier } | null;

const emptySel = (): Record<Gem, number> => ({
  emerald: 0,
  sapphire: 0,
  ruby: 0,
  diamond: 0,
  onyx: 0,
});

export function GameScreen({ state, dispatch, aiThinking, isHumanTurn }: Props) {
  const human = state.players[0];
  const ai = state.players[1];
  const [sel, setSel] = useState<Record<Gem, number>>(emptySel);
  const [cardMenu, setCardMenu] = useState<CardMenu>(null);
  const [discard, setDiscard] = useState<Record<TokenColor, number>>({
    emerald: 0,
    sapphire: 0,
    ruby: 0,
    diamond: 0,
    onyx: 0,
    gold: 0,
  });

  const selTotal = GEMS.reduce((n, g) => n + sel[g], 0);
  const selKinds = GEMS.filter((g) => sel[g] > 0);
  const hasPair = selKinds.some((g) => sel[g] === 2);

  // 토큰 선택 규칙: 서로 다른 3개 or 같은 색 2개
  function tapToken(color: Gem) {
    setSel((prev) => {
      const next = { ...prev };
      const current = next[color];
      const kinds = GEMS.filter((g) => next[g] > 0);
      const total = GEMS.reduce((n, g) => n + next[g], 0);

      // 이미 2개 선택된 색을 다시 누르면 해제
      if (current === 2) {
        next[color] = 0;
        return next;
      }
      // 같은 색 2번째: 뱅크에 4개 이상이고 그 색만 선택된 경우만
      if (current === 1) {
        if (state.bank[color] >= RULES.TAKE_TWO_MIN_BANK && kinds.length === 1) {
          next[color] = 2;
          return next;
        }
        // 조건 안 되면 해제
        next[color] = 0;
        return next;
      }
      // 새 색 추가: 최대 3종, 이미 2개 페어가 있으면 불가
      if (total >= 3 || kinds.some((g) => next[g] === 2)) return prev;
      if (state.bank[color] - next[color] <= 0) return prev;
      next[color] = 1;
      return next;
    });
  }

  function clearSel() {
    setSel(emptySel());
  }

  function confirmTakeTokens() {
    if (hasPair) {
      const color = selKinds[0];
      dispatch({ type: 'TAKE_TWO', color });
    } else if (selTotal > 0) {
      dispatch({ type: 'TAKE_THREE', colors: selKinds });
    }
    clearSel();
  }

  // 토큰 선택 확정 가능 여부
  const canConfirmTokens = useMemo(() => {
    if (!isHumanTurn) return false;
    if (hasPair) return selTotal === 2;
    if (selTotal === 3) return true;
    // 3개 미만인데 더 가져올 색이 없으면 허용
    if (selTotal > 0 && selTotal < 3) {
      const available = GEMS.filter((g) => state.bank[g] - sel[g] > 0).length;
      return available === 0;
    }
    return false;
  }, [isHumanTurn, hasPair, selTotal, sel, state.bank]);

  function openCard(card: Card, from: 'board' | 'reserved', tier: Tier) {
    if (!isHumanTurn) return;
    setCardMenu({ card, from, tier });
  }

  function doBuy() {
    if (!cardMenu) return;
    dispatch({ type: 'BUY_CARD', cardId: cardMenu.card.id, from: cardMenu.from });
    setCardMenu(null);
  }
  function doReserve() {
    if (!cardMenu) return;
    dispatch({
      type: 'RESERVE_CARD',
      cardId: cardMenu.card.id,
      from: 'board',
      tier: cardMenu.tier,
    });
    setCardMenu(null);
  }
  function doReserveDeck(tier: Tier) {
    if (!isHumanTurn) return;
    if (human.reserved.length >= RULES.MAX_RESERVED) return;
    dispatch({ type: 'RESERVE_CARD', from: 'deck', tier });
  }

  // 반납 모달
  const discardTotal = Object.values(discard).reduce((a, b) => a + b, 0);
  const needDiscard = totalTokens(human.tokens) - RULES.MAX_TOKENS;
  function tapDiscard(c: TokenColor, delta: number) {
    setDiscard((prev) => {
      const next = { ...prev };
      const v = next[c] + delta;
      if (v < 0 || v > human.tokens[c]) return prev;
      if (delta > 0 && discardTotal >= needDiscard) return prev;
      next[c] = v;
      return next;
    });
  }
  function confirmDiscard() {
    dispatch({ type: 'DISCARD_TOKENS', discard });
    setDiscard({ emerald: 0, sapphire: 0, ruby: 0, diamond: 0, onyx: 0, gold: 0 });
  }

  const showDiscardModal = state.pendingDiscard && state.current === 0;

  return (
    <div className="game">
      {/* 날아가는 모션 오버레이 */}
      <FlyLayer move={state.lastMove} />

      {/* AI 패널 */}
      <PlayerPanel player={ai} title="🤖 AI" active={state.current === 1} compact />

      {/* 행동 배너: 방금 누가 무엇을 했는지 */}
      <MoveBanner move={state.lastMove} />

      {aiThinking && <div className="thinking">AI가 고민 중… 🤔</div>}

      {/* 귀족 */}
      <NobleRow nobles={state.nobles} />

      {/* 카드 보드 */}
      <div className="board">
        {([3, 2, 1] as Tier[]).map((tier) => (
          <div key={tier} className="board__tier">
            <CardBack tier={tier} count={state.decks[tier].length} />
            <div className="board__cards">
              {state.board[tier].map((card, i) => (
                <div key={`slot-${tier}-${i}`} data-fly-slot={`${tier}-${i}`}>
                  {card ? (
                    <CardView
                      card={card}
                      affordable={isHumanTurn && canAffordCard(human, card)}
                      onClick={() => openCard(card, 'board', tier)}
                    />
                  ) : (
                    <div className="card card--empty" />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* 토큰 뱅크 */}
      <TokenBank bank={state.bank} selected={sel} onTap={tapToken} interactive={isHumanTurn} />

      {/* 내 패널 */}
      <PlayerPanel player={human} title="🙂 당신" active={state.current === 0} />

      {/* 예약 카드 */}
      {human.reserved.length > 0 && (
        <div className="reserved">
          <span className="reserved__label">예약:</span>
          {human.reserved.map((card) => (
            <CardView
              key={card.id}
              card={card}
              affordable={isHumanTurn && canAffordCard(human, card)}
              onClick={() => openCard(card, 'reserved', card.tier)}
            />
          ))}
        </div>
      )}

      {/* 행동 바 */}
      <div className="actionbar">
        {selTotal > 0 ? (
          <>
            <button type="button" className="btn btn--ghost" onClick={clearSel}>
              취소
            </button>
            <button
              type="button"
              className="btn btn--primary"
              disabled={!canConfirmTokens}
              onClick={confirmTakeTokens}
            >
              토큰 {selTotal}개 가져오기
            </button>
          </>
        ) : (
          <span className="actionbar__hint">
            {isHumanTurn
              ? '토큰을 탭하거나 카드를 눌러 행동하세요'
              : aiThinking
                ? 'AI 차례입니다'
                : ''}
          </span>
        )}
      </div>

      {/* 카드 행동 메뉴 */}
      {cardMenu && (
        <div className="modal" onClick={() => setCardMenu(null)}>
          <div className="modal__box" onClick={(e) => e.stopPropagation()}>
            <h3 className="modal__title">
              {GEM_INFO[cardMenu.card.bonus].ko} 카드
              {cardMenu.card.points > 0 && ` · ⭐${cardMenu.card.points}`}
            </h3>
            <div className="modal__cost">
              {GEM_ORDER.filter((g) => cardMenu.card.cost[g] > 0).map((g) => (
                <span key={g} className="chip" style={{ background: GEM_INFO[g].color }}>
                  {cardMenu.card.cost[g]}
                </span>
              ))}
            </div>
            <PaymentPreview card={cardMenu.card} player={human} />
            <div className="modal__actions">
              <button
                type="button"
                className="btn btn--primary"
                disabled={!canAffordCard(human, cardMenu.card)}
                onClick={doBuy}
              >
                구매
              </button>
              {cardMenu.from === 'board' && (
                <button
                  type="button"
                  className="btn"
                  disabled={human.reserved.length >= RULES.MAX_RESERVED}
                  onClick={doReserve}
                >
                  예약 {state.bank.gold > 0 ? '(+골드)' : ''}
                </button>
              )}
              <button type="button" className="btn btn--ghost" onClick={() => setCardMenu(null)}>
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 토큰 반납 모달 */}
      {showDiscardModal && (
        <div className="modal">
          <div className="modal__box" onClick={(e) => e.stopPropagation()}>
            <h3 className="modal__title">토큰이 너무 많아요!</h3>
            <p className="modal__desc">
              {needDiscard}개를 반납하세요 ({discardTotal}/{needDiscard})
            </p>
            <div className="discard-grid">
              {([...GEM_ORDER, 'gold'] as TokenColor[]).map((c) =>
                human.tokens[c] > 0 ? (
                  <div key={c} className="discard-row">
                    <GemIcon color={c} size={22} />
                    <span className="discard-have">보유 {human.tokens[c]}</span>
                    <button type="button" className="btn btn--mini" onClick={() => tapDiscard(c, -1)}>
                      −
                    </button>
                    <span className="discard-n">{discard[c]}</span>
                    <button type="button" className="btn btn--mini" onClick={() => tapDiscard(c, 1)}>
                      +
                    </button>
                  </div>
                ) : null,
              )}
            </div>
            <button
              type="button"
              className="btn btn--primary"
              disabled={discardTotal !== needDiscard}
              onClick={confirmDiscard}
            >
              반납 확정
            </button>
          </div>
        </div>
      )}

      {/* 덱 예약 버튼 (접근성) */}
      {isHumanTurn && human.reserved.length < RULES.MAX_RESERVED && (
        <details className="deck-reserve">
          <summary>덱에서 예약 (비공개)</summary>
          <div className="deck-reserve__btns">
            {([1, 2, 3] as Tier[]).map((t) => (
              <button
                key={t}
                type="button"
                className="btn btn--mini"
                disabled={state.decks[t].length === 0}
                onClick={() => doReserveDeck(t)}
              >
                티어{t}
              </button>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

/** 구매 시 지불 내역 미리보기 (보너스/토큰/골드) */
function PaymentPreview({ card, player }: { card: Card; player: GameState['players'][number] }) {
  const payment = computePayment(player, card);
  if (!payment) return <p className="pay pay--no">지불할 토큰이 부족해요</p>;
  const parts: string[] = [];
  for (const g of GEM_ORDER) {
    if (payment.spend[g] > 0) parts.push(`${GEM_INFO[g].ko} ${payment.spend[g]}`);
  }
  if (payment.gold > 0) parts.push(`골드 ${payment.gold}`);
  return (
    <p className="pay">지불: {parts.length ? parts.join(', ') : '보너스로 전액 충당!'}</p>
  );
}
