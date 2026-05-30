<script setup>
import { RARITY_COLOR } from '../gameLogic.js'

const props = defineProps({
  ownedJokers: { type: Array, default: () => [] },
  triggeredJokerIds: { type: Array, default: () => [] },
})

const MAX_SLOTS = 5

const rarityLabel = {
  common: '普通',
  uncommon: '非凡',
  rare: '稀有',
  legendary: '传奇',
}
</script>

<template>
  <div class="joker-row">
    <div class="joker-title">JOKERS · {{ ownedJokers.length }}/5</div>
    <div class="joker-slots">
      <template v-for="i in MAX_SLOTS" :key="i">
        <!-- 实卡 -->
        <div
          v-if="ownedJokers[i - 1]"
          class="joker-card"
          :class="{ triggered: triggeredJokerIds.includes(ownedJokers[i - 1].id) }"
          :style="{
            '--rarity-color': RARITY_COLOR[ownedJokers[i - 1].rarity] || '#888',
          }"
        >
          <div class="joker-art">{{ ownedJokers[i - 1].art }}</div>
          <div class="joker-name">{{ ownedJokers[i - 1].name }}</div>
          <div
            class="joker-rarity"
            :style="{ color: RARITY_COLOR[ownedJokers[i - 1].rarity] }"
          >{{ rarityLabel[ownedJokers[i - 1].rarity] || ownedJokers[i - 1].rarity }}</div>
        </div>
        <!-- 空槽 -->
        <div v-else class="joker-slot-empty">
          <div class="slot-plus">+</div>
          <div class="slot-label">空槽</div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.joker-row {
  padding: 10px 16px 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: rgba(5, 8, 24, 0.4);
  border-bottom: 1px solid rgba(74,107,255,.15);
  overflow: hidden;
  height: 100%;
  box-sizing: border-box;
}

.joker-title {
  font-family: var(--pixel);
  font-size: 14px;
  color: var(--gold);
  text-shadow: 2px 2px 0 #000, -1px -1px 0 #000;
  letter-spacing: 1px;
}

.joker-slots {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  flex-wrap: nowrap;
}

.joker-card {
  width: 140px;
  height: 180px;
  min-width: 140px;
  background: linear-gradient(180deg, #fff8e1, #f7e9c4);
  border: 2px solid #2a1a0a;
  border-radius: 8px;
  box-shadow:
    inset 0 0 0 3px var(--rarity-color, #888),
    0 4px 12px rgba(0,0,0,.5);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 8px;
  box-sizing: border-box;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  cursor: default;
}

.joker-card.triggered {
  transform: translateY(-18px) scale(1.15);
  box-shadow:
    inset 0 0 0 3px var(--rarity-color, #888),
    0 0 0 2px var(--gold),
    0 0 20px rgba(255, 200, 87, 0.8),
    0 8px 24px rgba(0,0,0,.6);
}

.joker-art {
  font-size: 40px;
  line-height: 1;
}

.joker-name {
  font-family: var(--sans);
  font-size: 12px;
  color: #1a0f24;
  font-weight: 600;
  text-align: center;
}

.joker-rarity {
  font-family: var(--sans);
  font-size: 10px;
  font-weight: 500;
  text-align: center;
}

.joker-slot-empty {
  width: 140px;
  height: 180px;
  min-width: 140px;
  border: 2px dashed rgba(74,107,255,.4);
  border-radius: 8px;
  background: rgba(5, 8, 24, 0.6);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.slot-plus {
  font-family: var(--sans);
  font-size: 24px;
  color: var(--muted);
}

.slot-label {
  font-family: var(--sans);
  font-size: 12px;
  color: var(--muted);
}
</style>
