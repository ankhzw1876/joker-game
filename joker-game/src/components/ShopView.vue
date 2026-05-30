<script setup>
import { ref, computed } from 'vue'
import { RARITY_COLOR, estimateJokerValue } from '../gameLogic.js'

const props = defineProps({
  shopJokers: { type: Array, default: () => [] },
  money: { type: Number, default: 0 },
  ownedJokers: { type: Array, default: () => [] },
  rewardEarned: { type: Number, default: 0 },
})

const emit = defineEmits(['buy', 'skip', 'ai-suggest'])

const purchasedIds = ref([])
const aiHighlightId = ref(null)

const rarityLabel = {
  common: '普通',
  uncommon: '非凡',
  rare: '稀有',
  legendary: '传奇',
}

function canBuy(joker) {
  if (purchasedIds.value.includes(joker.id)) return false
  if (props.money < joker.price) return false
  if (props.ownedJokers.length >= 5) return false
  return true
}

function buyLabel(joker) {
  if (purchasedIds.value.includes(joker.id)) return '已售出'
  if (props.ownedJokers.length >= 5) return '槽满了'
  if (props.money < joker.price) return '钱不够'
  return `购买 $${joker.price}`
}

function doBuy(joker) {
  if (!canBuy(joker)) return
  purchasedIds.value.push(joker.id)
  emit('buy', joker.id)
}

function doAISuggest() {
  const best = [...props.shopJokers]
    .filter(j => !purchasedIds.value.includes(j.id))
    .sort((a, b) => estimateJokerValue(b) - estimateJokerValue(a))[0]
  if (best) aiHighlightId.value = best.id
  emit('ai-suggest')
}
</script>

<template>
  <div class="shop-overlay">
    <div class="shop-content">
      <!-- 标题 -->
      <div class="shop-header">
        <div class="shop-title">商店</div>
        <div class="shop-subtitle">
          通关奖励到账！金币 ${{ money }} · Joker 槽 {{ ownedJokers.length }}/5
        </div>
      </div>

      <!-- 3 张 Joker -->
      <div class="joker-cards-row">
        <div
          v-for="joker in shopJokers"
          :key="joker.id"
          class="shop-joker-col"
        >
          <div
            class="shop-joker-card"
            :class="{ 'ai-highlight': aiHighlightId === joker.id }"
            :style="{ '--rarity-color': RARITY_COLOR[joker.rarity] || '#888' }"
          >
            <div class="joker-art">{{ joker.art }}</div>
            <div class="joker-name">{{ joker.name }}</div>
            <div
              class="joker-rarity"
              :style="{ color: RARITY_COLOR[joker.rarity] }"
            >{{ rarityLabel[joker.rarity] }}</div>
          </div>
          <button
            class="shop-buy-btn"
            :class="canBuy(joker) ? 'green' : 'disabled'"
            :disabled="!canBuy(joker)"
            @click="doBuy(joker)"
          >{{ buyLabel(joker) }}</button>
        </div>
      </div>

      <!-- 底部按钮 -->
      <div class="shop-bottom">
        <button class="px-btn purple" @click="doAISuggest">🤖 AI 建议</button>
        <button class="px-btn blue-purple skip-btn" @click="emit('skip')">跳过 →</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.shop-overlay {
  position: absolute;
  inset: 0;
  z-index: 10;
  background: rgba(5, 8, 24, 0.92);
  display: flex;
  align-items: center;
  justify-content: center;
}

.shop-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
  padding: 40px 30px;
  width: 100%;
  max-width: 700px;
}

.shop-header {
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.shop-title {
  font-family: var(--sans);
  font-size: 28px;
  font-weight: 700;
  color: var(--gold);
}

.shop-subtitle {
  font-family: var(--sans);
  font-size: 14px;
  color: var(--muted);
}

.joker-cards-row {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.shop-joker-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.shop-joker-card {
  width: 140px;
  height: 200px;
  background: linear-gradient(180deg, #fff8e1, #f7e9c4);
  border: 2px solid #2a1a0a;
  border-radius: 8px;
  box-shadow: inset 0 0 0 3px var(--rarity-color, #888), 0 4px 12px rgba(0,0,0,.5);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px;
  box-sizing: border-box;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.shop-joker-card.ai-highlight {
  box-shadow:
    inset 0 0 0 3px var(--rarity-color, #888),
    0 0 0 3px var(--gold),
    0 0 24px rgba(255,200,87,.8),
    0 4px 12px rgba(0,0,0,.5);
  transform: translateY(-4px);
}

.joker-art {
  font-size: 40px;
  line-height: 1;
}

.joker-name {
  font-family: var(--sans);
  font-size: 13px;
  color: #1a0f24;
  font-weight: 600;
  text-align: center;
}

.joker-rarity {
  font-family: var(--sans);
  font-size: 11px;
  font-weight: 500;
}

.shop-buy-btn {
  width: 140px;
  min-height: 40px;
  border-radius: 8px;
  font-family: var(--sans);
  font-size: 14px;
  font-weight: 700;
  border: 2px solid rgba(0,0,0,.3);
  cursor: pointer;
  color: #fff;
  transition: all 0.15s ease;
}

.shop-buy-btn.green {
  background: linear-gradient(180deg, #34d399 0%, #059669 100%);
}

.shop-buy-btn.green:hover {
  filter: brightness(1.1);
  transform: translateY(-1px);
}

.shop-buy-btn.disabled {
  background: #374151;
  color: #6b7280;
  cursor: not-allowed;
  opacity: 0.7;
}

.shop-bottom {
  display: flex;
  gap: 16px;
  align-items: center;
}

/* shared px-btn base */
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
}
.px-btn:hover:not([disabled]) {
  transform: translateY(-2px);
  filter: brightness(1.1);
}
.px-btn.purple {
  background: linear-gradient(180deg, #c084fc 0%, #a855f7 50%, #7e22ce 100%);
  box-shadow: 0 5px 0 #581c87, 0 8px 18px rgba(168,85,247,.4), inset 0 1px 0 rgba(255,255,255,.3);
}
.px-btn.blue-purple {
  background: linear-gradient(180deg, #818cf8 0%, #6366f1 50%, #4338ca 100%);
  box-shadow: 0 5px 0 #312e81, inset 0 1px 0 rgba(255,255,255,.3);
}

.skip-btn { margin-left: 8px; }
</style>
