<script setup>
import { computed } from 'vue'
import { BLINDS } from '../gameLogic.js'

const props = defineProps({
  blind: { type: Object, required: true },
  blindScore: { type: Number, default: 0 },
  targetScore: { type: Number, required: true },
  handsLeft: { type: Number, default: 4 },
  discardsLeft: { type: Number, default: 3 },
  money: { type: Number, default: 0 },
  ownedJokers: { type: Array, default: () => [] },
  currentHandType: { type: String, default: null },
  currentChips: { type: Number, default: 0 },
  currentMult: { type: Number, default: 0 },
  currentBlindIndex: { type: Number, default: 0 },
})

const emit = defineEmits(['restart'])

const progressPct = computed(() => {
  return Math.min(100, (props.blindScore / props.targetScore) * 100)
})

const blindTypeLabel = computed(() => {
  const t = props.blind.type
  if (t === 'small') return '小盲注'
  if (t === 'big') return '中盲注'
  return '头目盲注'
})

const blindTypeClass = computed(() => {
  const t = props.blind.type
  if (t === 'small') return 'tag-green'
  if (t === 'big') return 'tag-gold'
  return 'tag-red'
})

const displayChips = computed(() => props.currentHandType ? props.currentChips : 0)
const displayMult = computed(() => props.currentHandType ? props.currentMult : 0)
</script>

<template>
  <aside class="sidebar">
    <!-- Logo -->
    <div class="logo">🃏 小丑牌</div>

    <!-- 盲注面板 -->
    <div class="section blind-panel">
      <div class="blind-header">
        <span class="blind-icon">{{ blind.icon }}</span>
        <span class="blind-name">{{ blind.name }}</span>
        <span class="blind-tag" :class="blindTypeClass">{{ blindTypeLabel }}</span>
      </div>
      <div class="blind-info inset-box">
        <div class="target-label">目标至少</div>
        <div class="target-score">{{ targetScore }}</div>
        <div class="blind-reward">通关奖励 +${{ blind.reward }}</div>
      </div>
    </div>

    <!-- Round Score -->
    <div class="section score-panel">
      <div class="score-label">Round score</div>
      <div class="score-num">{{ blindScore }}</div>
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progressPct + '%' }"></div>
      </div>
    </div>

    <!-- HAND 计分块 -->
    <div class="section hand-panel">
      <div class="hand-type" :class="{ muted: !currentHandType }">
        {{ currentHandType || '— 选牌出牌 —' }}
      </div>
      <div class="chips-mult-row">
        <div class="chips-block">
          <span class="cm-num">{{ displayChips }}</span>
          <span class="cm-label">筹码</span>
        </div>
        <div class="times-sign">×</div>
        <div class="mult-block">
          <span class="cm-num">{{ displayMult }}</span>
          <span class="cm-label">倍率</span>
        </div>
      </div>
    </div>

    <!-- Hands / Discards -->
    <div class="section hd-row">
      <div class="hd-panel hands">
        <div class="hd-label">出牌数</div>
        <div class="hd-num green">{{ handsLeft }}</div>
      </div>
      <div class="hd-panel discards">
        <div class="hd-label">弃牌数</div>
        <div class="hd-num red">{{ discardsLeft }}</div>
      </div>
    </div>

    <!-- 金币 -->
    <div class="section money-panel inset-box">
      <span class="dollar">$</span>
      <span class="money-num">{{ money }}</span>
    </div>

    <!-- 底注 / 回合 -->
    <div class="section round-info">
      <span class="round-blind">底注 {{ currentBlindIndex + 1 }}/3</span>
      <span class="round-num">回合 {{ currentBlindIndex + 1 }}</span>
    </div>

    <!-- 重新开始 -->
    <div class="section">
      <button class="px-btn red restart-btn" @click="emit('restart')">重新开始</button>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  background: var(--sb-panel);
  border-right: 2px solid var(--bg-glow);
  padding: 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
  overflow-x: hidden;
}

.logo {
  font-family: var(--pixel);
  font-size: 18px;
  color: var(--gold);
  text-shadow: 2px 2px 0 #000, -1px -1px 0 #000;
  text-align: center;
  padding: 8px 0 4px;
  letter-spacing: 1px;
}

.section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

/* 盲注面板 */
.blind-panel {
  gap: 8px;
}

.blind-header {
  display: flex;
  align-items: center;
  gap: 6px;
}

.blind-icon { font-size: 18px; }

.blind-name {
  font-family: var(--sans);
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
}

.blind-tag {
  font-family: var(--sans);
  font-size: 11px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 4px;
  margin-left: auto;
}

.tag-green  { background: #166534; color: #4ade80; }
.tag-gold   { background: #78350f; color: #fcd34d; }
.tag-red    { background: #7f1d1d; color: #fca5a5; }

.inset-box {
  background: var(--inset);
  border-radius: 8px;
  padding: 10px 12px;
  border: 1px solid rgba(74,107,255,.2);
}

.target-label {
  font-family: var(--sans);
  font-size: 11px;
  color: var(--muted);
}

.target-score {
  font-family: var(--display);
  font-size: 28px;
  color: var(--gold);
  line-height: 1.1;
}

.blind-reward {
  font-family: var(--sans);
  font-size: 12px;
  color: var(--gold);
}

/* Score */
.score-label {
  font-family: var(--sans);
  font-size: 13px;
  color: var(--muted);
}

.score-num {
  font-family: var(--display);
  font-size: 44px;
  color: #ff5566;
  line-height: 1;
  text-shadow: 0 0 10px rgba(255,85,102,.4);
}

.progress-bar {
  height: 8px;
  background: rgba(74,107,255,.15);
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid rgba(74,107,255,.2);
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--chips-from), var(--chips-to));
  border-radius: 4px;
  transition: width 0.4s ease;
}

/* HAND 块 */
.hand-panel {
  gap: 8px;
}

.hand-type {
  font-family: var(--sans);
  font-size: 14px;
  font-weight: 700;
  color: var(--sb-blue);
  text-align: center;
}

.hand-type.muted {
  color: var(--muted);
  font-weight: 400;
}

.chips-mult-row {
  display: flex;
  align-items: center;
  gap: 6px;
  justify-content: center;
}

.chips-block {
  background: linear-gradient(180deg, var(--chips-from), var(--chips-to));
  border-radius: 8px;
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 68px;
}

.mult-block {
  background: linear-gradient(180deg, var(--mult-from), var(--mult-to));
  border-radius: 8px;
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 68px;
}

.cm-num {
  font-family: var(--pixel);
  font-size: 28px;
  color: #000;
  line-height: 1;
}

.cm-label {
  font-family: var(--sans);
  font-size: 9px;
  color: #000;
  margin-top: 2px;
}

.times-sign {
  font-family: var(--pixel);
  font-size: 18px;
  color: var(--text);
}

/* Hands / Discards */
.hd-row {
  flex-direction: row;
  gap: 8px;
}

.hd-panel {
  flex: 1;
  background: var(--inset);
  border-radius: 8px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  border: 1px solid rgba(255,255,255,.08);
}

.hd-label {
  font-family: var(--sans);
  font-size: 11px;
  color: var(--muted);
}

.hd-num {
  font-family: var(--display);
  font-size: 34px;
  line-height: 1;
}

.hd-num.green { color: #4ade80; }
.hd-num.red   { color: #f87171; }

/* 金币 */
.money-panel {
  flex-direction: row;
  align-items: center;
  gap: 4px;
}

.dollar {
  font-family: var(--pixel);
  font-size: 14px;
  color: var(--money);
}

.money-num {
  font-family: var(--display);
  font-size: 44px;
  color: var(--money);
  line-height: 1;
}

/* round info */
.round-info {
  flex-direction: row;
  gap: 10px;
  align-items: center;
}

.round-blind {
  font-family: var(--sans);
  font-size: 13px;
  color: #fb923c;
  font-weight: 600;
}

.round-num {
  font-family: var(--sans);
  font-size: 13px;
  color: var(--sb-blue);
  font-weight: 600;
}

/* restart button */
.restart-btn {
  width: 100%;
  background: linear-gradient(180deg, #fb7185 0%, #ef4444 50%, #dc2626 100%);
  box-shadow: 0 5px 0 #991b1b, 0 8px 18px rgba(239,68,68,.3), inset 0 1px 0 rgba(255,255,255,.3);
  min-height: 44px;
  padding: 10px 20px;
  border-radius: 10px;
  font-family: var(--sans);
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 1px;
  border: 2px solid rgba(0,0,0,.35);
  cursor: pointer;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0,0,0,.45);
  transition: all 0.15s ease;
}

.restart-btn:hover {
  transform: translateY(-2px);
  filter: brightness(1.1);
}

.restart-btn:active {
  transform: translateY(2px);
  filter: brightness(0.92);
}
</style>
