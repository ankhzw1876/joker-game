<script setup>
import PlayingCard from './PlayingCard.vue'

const props = defineProps({
  hand: { type: Array, default: () => [] },
  selectedCards: { type: Array, default: () => [] },
  discardsLeft: { type: Number, default: 3 },
  isAnimating: { type: Boolean, default: false },
  isAIThinking: { type: Boolean, default: false },
})

const emit = defineEmits(['toggle-card', 'play', 'discard', 'sort-rank', 'sort-suit', 'ai-play'])

function toggleCard(id) {
  emit('toggle-card', id)
}
</script>

<template>
  <div class="hand-area">
    <!-- 标题行 -->
    <div class="hand-header">
      <span class="hand-title">手牌</span>
      <span class="hand-sel-count">已选 {{ selectedCards.length }} / 5 张</span>
    </div>

    <!-- 手牌 -->
    <div class="hand-cards" ref="handCardsEl">
      <PlayingCard
        v-for="card in hand"
        :key="card.id"
        :card="card"
        :selected="selectedCards.includes(card.id)"
        size="normal"
        @click="toggleCard(card.id)"
      />
    </div>

    <!-- 操作按钮行 -->
    <div class="action-row">
      <button
        class="px-btn green"
        :disabled="selectedCards.length === 0 || isAnimating"
        @click="emit('play')"
      >
        出牌 ({{ selectedCards.length }})
      </button>
      <button
        class="px-btn red"
        :disabled="selectedCards.length === 0 || discardsLeft === 0 || isAnimating"
        @click="emit('discard')"
      >
        弃牌 ({{ discardsLeft }})
      </button>
      <button class="px-btn ghost" :disabled="isAnimating" @click="emit('sort-rank')">
        按点排序
      </button>
      <button class="px-btn ghost" :disabled="isAnimating" @click="emit('sort-suit')">
        按花排序
      </button>
      <button
        class="px-btn purple ai-btn"
        :class="{ 'ai-thinking': isAIThinking }"
        :disabled="isAnimating || isAIThinking"
        @click="emit('ai-play')"
      >
        {{ isAIThinking ? '🤔 AI 思考中…' : '🤖 AI 出牌' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.hand-area {
  display: flex;
  flex-direction: column;
  padding: 12px 16px 10px;
  padding-top: 12px;
  gap: 10px;
  background: rgba(10, 20, 56, 0.6);
  border-top: 1px solid rgba(74,107,255,.15);
  overflow: visible;
  box-sizing: border-box;
  height: 100%;
}

.hand-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.hand-title {
  font-family: var(--sans);
  font-size: 14px;
  font-weight: 700;
  color: var(--gold);
}

.hand-sel-count {
  font-family: var(--sans);
  font-size: 13px;
  font-weight: 700;
  color: var(--muted);
}

.hand-cards {
  display: flex;
  gap: 8px;
  align-items: flex-end;
  justify-content: center;
  flex: 1;
  padding-top: 36px;
  padding-bottom: 8px;
  overflow: visible;
}

/* 操作按钮行 */
.action-row {
  display: flex;
  gap: 8px;
  align-items: center;
  padding-right: 120px;
  flex-wrap: wrap;
}

/* ---- shared btn base ---- */
.px-btn {
  min-height: 52px;
  padding: 14px 26px;
  border-radius: 12px;
  font-family: var(--sans);
  font-size: 16px;
  font-weight: 800;
  letter-spacing: 1.5px;
  text-shadow: 0 1px 2px rgba(0,0,0,.45);
  border: 2px solid rgba(0,0,0,.35);
  transition: all 0.15s ease;
  cursor: pointer;
  color: #fff;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.3);
  white-space: nowrap;
}
.px-btn:hover:not([disabled]) {
  transform: translateY(-2px);
  filter: brightness(1.1) saturate(1.15);
}
.px-btn:active:not([disabled]) {
  transform: translateY(2px);
  filter: brightness(0.92);
}
.px-btn[disabled] {
  opacity: 0.45;
  cursor: not-allowed;
  filter: grayscale(0.3);
}

.px-btn.green {
  background: linear-gradient(180deg, #34d399 0%, #10b981 50%, #059669 100%);
  box-shadow: 0 5px 0 #047857, 0 8px 18px rgba(16,185,129,.3), inset 0 1px 0 rgba(255,255,255,.3);
}
.px-btn.red {
  background: linear-gradient(180deg, #fb7185 0%, #ef4444 50%, #dc2626 100%);
  box-shadow: 0 5px 0 #991b1b, 0 8px 18px rgba(239,68,68,.3), inset 0 1px 0 rgba(255,255,255,.3);
}
.px-btn.ghost {
  background: linear-gradient(180deg, rgba(99,102,241,.28), rgba(67,56,202,.20));
  border: 1px solid rgba(99,102,241,.5);
  box-shadow: 0 3px 0 rgba(67,56,202,.4);
  color: var(--text-dim);
  min-height: 44px;
  font-size: 14px;
}
.px-btn.purple {
  background: linear-gradient(180deg, #c084fc 0%, #a855f7 50%, #7e22ce 100%);
  box-shadow: 0 5px 0 #581c87, 0 8px 18px rgba(168,85,247,.4), inset 0 1px 0 rgba(255,255,255,.3);
}

.ai-btn { margin-left: auto; }

@keyframes pulse-purple {
  0%, 100% {
    box-shadow: 0 5px 0 #581c87, 0 8px 18px rgba(168,85,247,.4);
  }
  50% {
    box-shadow: 0 5px 0 #581c87, 0 8px 24px rgba(168,85,247,.7);
    transform: scale(1.05);
  }
}

.ai-thinking {
  animation: pulse-purple 1s ease-in-out infinite;
}
</style>
