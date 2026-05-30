<script setup>
const props = defineProps({
  card: { type: Object, required: true },
  selected: { type: Boolean, default: false },
  size: { type: String, default: 'normal' }, // 'normal' | 'played'
})

const isRed = (suit) => suit === '♥' || suit === '♦'
</script>

<template>
  <div
    class="playing-card"
    :class="[size, { selected, red: isRed(card.suit) }]"
  >
    <div class="corner top-left">
      <span class="rank">{{ card.rank }}</span>
      <span class="suit-small">{{ card.suit }}</span>
    </div>
    <div class="suit-center">{{ card.suit }}</div>
    <div class="corner bottom-right">
      <span class="rank">{{ card.rank }}</span>
      <span class="suit-small">{{ card.suit }}</span>
    </div>
  </div>
</template>

<style scoped>
.playing-card {
  position: relative;
  background: linear-gradient(180deg, #fff8e1, #f7e9c4);
  border: 2px solid #1a0f24;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0,0,0,.4);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
  user-select: none;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  font-family: 'Inter', 'PingFang SC', sans-serif;
  color: #1a0f24;
}

.playing-card.normal {
  width: 100px;
  height: 145px;
}

.playing-card.played {
  width: 80px;
  height: 115px;
  cursor: default;
}

.playing-card.selected {
  transform: translateY(-28px);
  box-shadow: 0 0 0 2px #4a6bff, 0 0 18px rgba(74,107,255,.7), 0 6px 16px rgba(0,0,0,.5);
}

.playing-card.red {
  color: #c0392b;
}

.corner {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1;
}

.top-left {
  top: 5px;
  left: 6px;
}

.bottom-right {
  bottom: 5px;
  right: 6px;
  transform: rotate(180deg);
}

.rank {
  font-size: 16px;
  font-weight: 700;
  line-height: 1;
}

.playing-card.played .rank {
  font-size: 13px;
}

.suit-small {
  font-size: 12px;
  line-height: 1;
}

.playing-card.played .suit-small {
  font-size: 10px;
}

.suit-center {
  font-size: 36px;
  line-height: 1;
}

.playing-card.played .suit-center {
  font-size: 28px;
}
</style>
