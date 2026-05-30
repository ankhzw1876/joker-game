<script setup>
import { RARITY_COLOR } from '../gameLogic.js'

const props = defineProps({
  gameState: { type: String, required: true },
  money: { type: Number, default: 0 },
  ownedJokers: { type: Array, default: () => [] },
  currentBlindIndex: { type: Number, default: 0 },
})

const emit = defineEmits(['restart'])

const rarityLabel = {
  common: '普通',
  uncommon: '非凡',
  rare: '稀有',
  legendary: '传奇',
}
</script>

<template>
  <div class="end-overlay">
    <div class="end-panel">
      <div class="end-title" :class="gameState === 'won' ? 'won' : 'lost'">
        {{ gameState === 'won' ? '🎉 通关全部' : '💀 失败' }}
      </div>

      <div v-if="gameState === 'lost'" class="lost-info">
        卡在第 {{ currentBlindIndex + 1 }} 关
      </div>

      <div class="end-money">
        最终金币：<span class="money-val">${{ money }}</span>
      </div>

      <div v-if="ownedJokers.length > 0" class="jokers-section">
        <div class="jokers-label">持有 Joker：</div>
        <div class="jokers-list">
          <div
            v-for="joker in ownedJokers"
            :key="joker.id"
            class="end-joker"
            :style="{ '--rc': RARITY_COLOR[joker.rarity] || '#888' }"
          >
            <span class="ej-art">{{ joker.art }}</span>
            <span class="ej-name">{{ joker.name }}</span>
            <span class="ej-rarity" :style="{ color: RARITY_COLOR[joker.rarity] }">{{ rarityLabel[joker.rarity] }}</span>
          </div>
        </div>
      </div>

      <button class="restart-btn" @click="emit('restart')">重新开始</button>
    </div>
  </div>
</template>

<style scoped>
.end-overlay {
  position: absolute;
  inset: 0;
  z-index: 20;
  background: rgba(5, 8, 24, 0.88);
  display: flex;
  align-items: center;
  justify-content: center;
}

.end-panel {
  background: var(--bg-water);
  border: 2px solid rgba(74,107,255,.4);
  border-radius: 16px;
  padding: 40px 50px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  max-width: 500px;
  width: 100%;
  box-shadow: 0 16px 48px rgba(0,0,0,.6);
}

.end-title {
  font-family: var(--sans);
  font-size: 32px;
  font-weight: 900;
  text-align: center;
}

.end-title.won { color: var(--gold); }
.end-title.lost { color: #ef4444; }

.lost-info {
  font-family: var(--sans);
  font-size: 16px;
  color: var(--muted);
}

.end-money {
  font-family: var(--sans);
  font-size: 18px;
  color: var(--text-dim);
}

.money-val {
  color: var(--money);
  font-weight: 700;
  font-family: var(--display);
  font-size: 24px;
}

.jokers-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  width: 100%;
}

.jokers-label {
  font-family: var(--sans);
  font-size: 14px;
  color: var(--muted);
}

.jokers-list {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
}

.end-joker {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 8px 12px;
  background: linear-gradient(180deg, #fff8e1, #f7e9c4);
  border: 2px solid #2a1a0a;
  border-radius: 8px;
  box-shadow: inset 0 0 0 2px var(--rc);
}

.ej-art { font-size: 28px; }
.ej-name { font-family: var(--sans); font-size: 12px; color: #1a0f24; font-weight: 600; }
.ej-rarity { font-family: var(--sans); font-size: 10px; }

.restart-btn {
  min-height: 52px;
  padding: 14px 40px;
  border-radius: 12px;
  font-family: var(--sans);
  font-size: 16px;
  font-weight: 800;
  letter-spacing: 1.5px;
  text-shadow: 0 1px 2px rgba(0,0,0,.45);
  border: 2px solid rgba(0,0,0,.35);
  cursor: pointer;
  color: #fff;
  background: linear-gradient(180deg, #fb7185 0%, #ef4444 50%, #dc2626 100%);
  box-shadow: 0 5px 0 #991b1b, 0 8px 18px rgba(239,68,68,.3), inset 0 1px 0 rgba(255,255,255,.3);
  transition: all 0.15s ease;
}

.restart-btn:hover {
  transform: translateY(-2px);
  filter: brightness(1.1);
}

.restart-btn:active {
  transform: translateY(2px);
}
</style>
