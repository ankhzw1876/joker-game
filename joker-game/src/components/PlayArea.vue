<script setup>
import PlayingCard from './PlayingCard.vue'

const props = defineProps({
  playedCards: { type: Array, default: () => [] },
  isAnimating: { type: Boolean, default: false },
  deckCount: { type: Number, default: 52 },
  currentHandType: { type: String, default: null },
})
</script>

<template>
  <div class="play-area">
    <!-- 顶部标签 -->
    <div class="play-header">
      <span class="play-label">出牌区</span>
      <span v-if="currentHandType" class="hand-type-display">{{ currentHandType }}</span>
    </div>

    <!-- 出牌展示 -->
    <div class="played-cards-container">
      <div v-if="playedCards.length === 0" class="empty-hint">
        选择手牌组成牌型（1-5 张）
      </div>
      <div v-else class="played-cards" ref="playedCardsEl">
        <PlayingCard
          v-for="card in playedCards"
          :key="card.id"
          :card="card"
          size="played"
          :selected="false"
        />
      </div>
    </div>

    <!-- 牌堆 -->
    <div class="deck-stack" ref="deckEl">
      <div class="deck-cards"></div>
      <div class="deck-count">{{ deckCount }}/52</div>
    </div>
  </div>
</template>

<style scoped>
.play-area {
  position: relative;
  background: rgba(5, 8, 24, 0.5);
  display: flex;
  flex-direction: column;
  padding: 12px 16px;
  gap: 8px;
  overflow: hidden;
  border-bottom: 1px solid rgba(74,107,255,.12);
}

.play-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.play-label {
  font-family: var(--sans);
  font-size: 13px;
  font-weight: 700;
  color: var(--muted);
}

.hand-type-display {
  font-family: var(--sans);
  font-size: 16px;
  font-weight: 700;
  color: var(--sb-blue);
}

.played-cards-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.empty-hint {
  font-family: var(--sans);
  font-size: 14px;
  color: var(--muted);
  opacity: 0.55;
  text-align: center;
}

.played-cards {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
  flex-wrap: nowrap;
}

/* 牌堆 */
.deck-stack {
  position: absolute;
  bottom: 16px;
  right: 16px;
  z-index: 2;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.deck-cards {
  width: 90px;
  height: 130px;
  background: url('/card-back.jpeg') center/cover no-repeat;
  border: 2px solid #9a1a1e;
  border-radius: 6px;
  position: relative;
  box-shadow: 0 4px 12px rgba(0,0,0,.5);
}

/* 伪元素模拟叠层效果 */
.deck-cards::before {
  content: '';
  position: absolute;
  inset: 0;
  background: url('/card-back.jpeg') center/cover no-repeat;
  border: 2px solid #9a1a1e;
  border-radius: 6px;
  transform: translate(-3px, -3px);
  z-index: -1;
}

.deck-cards::after {
  content: '';
  position: absolute;
  inset: 0;
  background: url('/card-back.jpeg') center/cover no-repeat;
  border: 2px solid #9a1a1e;
  border-radius: 6px;
  transform: translate(-6px, -6px);
  z-index: -2;
}

.deck-count {
  font-family: var(--display);
  font-size: 14px;
  color: var(--gold);
  text-align: center;
}
</style>
