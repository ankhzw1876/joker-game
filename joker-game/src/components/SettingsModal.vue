<script setup>
import { ref, onMounted } from 'vue'

const emit = defineEmits(['close'])

const bgmVolume = ref(50)
const sfxVolume = ref(50)
const animSpeed = ref('normal')
const showFormula = ref(true)

const SETTINGS_KEY = 'balatro.settings'

onMounted(() => {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY)
    if (saved) {
      const data = JSON.parse(saved)
      bgmVolume.value = data.bgmVolume ?? 50
      sfxVolume.value = data.sfxVolume ?? 50
      animSpeed.value = data.animSpeed ?? 'normal'
      showFormula.value = data.showFormula ?? true
    }
  } catch (e) {
    // ignore parse error
  }
})

function save() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({
      bgmVolume: bgmVolume.value,
      sfxVolume: sfxVolume.value,
      animSpeed: animSpeed.value,
      showFormula: showFormula.value,
    }))
  } catch (e) {
    // ignore storage error
  }
}

function setAnimSpeed(val) {
  animSpeed.value = val
  save()
}

function toggleFormula() {
  showFormula.value = !showFormula.value
  save()
}

function onRangeChange() {
  save()
}

function closeModal(e) {
  if (e.target === e.currentTarget) emit('close')
}
</script>

<template>
  <div class="modal-backdrop" @click="closeModal">
    <div class="modal-card">
      <div class="modal-title">设置</div>

      <div class="settings-list">
        <!-- BGM 音量 -->
        <div class="setting-row">
          <label class="setting-label">BGM 音量</label>
          <input
            type="range"
            min="0"
            max="100"
            v-model="bgmVolume"
            @change="onRangeChange"
            class="range-input"
          />
          <span class="range-val">{{ bgmVolume }}</span>
        </div>

        <!-- SFX 音量 -->
        <div class="setting-row">
          <label class="setting-label">SFX 音量</label>
          <input
            type="range"
            min="0"
            max="100"
            v-model="sfxVolume"
            @change="onRangeChange"
            class="range-input"
          />
          <span class="range-val">{{ sfxVolume }}</span>
        </div>

        <!-- 动画速度 -->
        <div class="setting-row">
          <label class="setting-label">动画速度</label>
          <div class="speed-group">
            <button
              v-for="opt in [{ val: 'slow', label: '慢' }, { val: 'normal', label: '普通' }, { val: 'fast', label: '快' }]"
              :key="opt.val"
              class="speed-btn"
              :class="{ active: animSpeed === opt.val }"
              @click="setAnimSpeed(opt.val)"
            >{{ opt.label }}</button>
          </div>
        </div>

        <!-- 公式预览 -->
        <div class="setting-row">
          <label class="setting-label">出牌公式预览</label>
          <button
            class="toggle-btn"
            :class="{ on: showFormula }"
            @click="toggleFormula"
          >
            <span class="toggle-knob"></span>
          </button>
        </div>
      </div>

      <button class="close-btn px-btn ghost-btn" @click="emit('close')">关闭</button>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-card {
  width: 380px;
  background: var(--bg-water);
  border: 2px solid rgba(74,107,255,.4);
  border-radius: 14px;
  padding: 32px 28px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  box-shadow: 0 20px 60px rgba(0,0,0,.6);
}

.modal-title {
  font-family: var(--sans);
  font-size: 24px;
  font-weight: 700;
  color: var(--gold);
  text-align: center;
}

.settings-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.setting-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.setting-label {
  font-family: var(--sans);
  font-size: 14px;
  color: var(--text-dim);
  min-width: 110px;
}

.range-input {
  flex: 1;
  accent-color: var(--sb-blue);
}

.range-val {
  font-family: var(--display);
  font-size: 18px;
  color: var(--text);
  min-width: 28px;
  text-align: right;
}

.speed-group {
  display: flex;
  gap: 6px;
}

.speed-btn {
  padding: 6px 14px;
  border-radius: 6px;
  font-family: var(--sans);
  font-size: 13px;
  font-weight: 600;
  border: 1px solid rgba(74,107,255,.3);
  cursor: pointer;
  background: #1e2a48;
  color: var(--muted);
  transition: all 0.15s ease;
}

.speed-btn.active {
  background: var(--sb-blue);
  color: #fff;
  border-color: var(--sb-blue);
}

.speed-btn:hover:not(.active) {
  background: #2a3a5c;
  color: var(--text);
}

/* Toggle */
.toggle-btn {
  width: 48px;
  height: 26px;
  border-radius: 13px;
  border: 2px solid rgba(0,0,0,.3);
  cursor: pointer;
  position: relative;
  transition: background 0.2s ease;
  background: #374151;
}

.toggle-btn.on {
  background: var(--sb-blue);
}

.toggle-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.2s ease;
  box-shadow: 0 1px 3px rgba(0,0,0,.3);
}

.toggle-btn.on .toggle-knob {
  transform: translateX(22px);
}

/* close btn */
.close-btn {
  align-self: center;
  min-height: 44px;
  padding: 10px 32px;
  border-radius: 10px;
  font-family: var(--sans);
  font-size: 14px;
  font-weight: 700;
  background: linear-gradient(180deg, rgba(99,102,241,.28), rgba(67,56,202,.20));
  border: 1px solid rgba(99,102,241,.5);
  box-shadow: 0 3px 0 rgba(67,56,202,.4);
  color: var(--text-dim);
  cursor: pointer;
  transition: all 0.15s ease;
}

.close-btn:hover {
  transform: translateY(-2px);
  filter: brightness(1.15);
}
</style>
