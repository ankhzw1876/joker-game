<script setup>
import { ref, computed, onMounted } from 'vue'
import gsap from 'gsap'
import SideBar from './components/SideBar.vue'
import JokerRow from './components/JokerRow.vue'
import PlayArea from './components/PlayArea.vue'
import HandArea from './components/HandArea.vue'
import ShopView from './components/ShopView.vue'
import EndView from './components/EndView.vue'
import SettingsModal from './components/SettingsModal.vue'
import {
  createDeck,
  identifyHand,
  applyJokers,
  bestPlay,
  BLINDS,
  JOKER_POOL,
} from './gameLogic.js'

// ==================== State ====================
const gameState = ref('playing')       // 'playing' | 'shop' | 'won' | 'lost'
const currentBlindIndex = ref(0)
const blindScore = ref(0)
const handsLeft = ref(4)
const discardsLeft = ref(3)
const money = ref(0)
const ownedJokers = ref([])
const deck = ref([])
const hand = ref([])
const selectedCards = ref([])
const playedCards = ref([])
const isAnimating = ref(false)
const isAIThinking = ref(false)
const currentHandType = ref(null)
const currentChips = ref(0)
const currentMult = ref(0)
const shopJokers = ref([])
const showSettings = ref(false)
const triggeredJokerIds = ref([])
const animSpeedMult = ref(1)

// ==================== Computed ====================
const currentBlind = computed(() => BLINDS[currentBlindIndex.value])
const targetScore = computed(() => currentBlind.value.targetScore)
const deckCount = computed(() => deck.value.length)

// ==================== Init ====================
onMounted(() => {
  loadSettings()
  initGame()
})

function loadSettings() {
  try {
    const saved = localStorage.getItem('balatro.settings')
    if (saved) {
      const data = JSON.parse(saved)
      const speedMap = { slow: 1.5, normal: 1, fast: 0.6 }
      animSpeedMult.value = speedMap[data.animSpeed] || 1
    }
  } catch (e) {
    // ignore
  }
}

function initGame() {
  gameState.value = 'playing'
  currentBlindIndex.value = 0
  blindScore.value = 0
  handsLeft.value = 4
  discardsLeft.value = 3
  money.value = 0
  ownedJokers.value = []
  selectedCards.value = []
  playedCards.value = []
  currentHandType.value = null
  currentChips.value = 0
  currentMult.value = 0
  triggeredJokerIds.value = []

  const newDeck = createDeck()
  hand.value = newDeck.splice(0, 8)
  deck.value = newDeck
}

// ==================== Card selection ====================
function toggleCard(id) {
  if (isAnimating.value) return
  const idx = selectedCards.value.indexOf(id)
  if (idx >= 0) {
    selectedCards.value = selectedCards.value.filter(x => x !== id)
  } else {
    if (selectedCards.value.length >= 5) return
    selectedCards.value = [...selectedCards.value, id]
  }
}

function sortByRank() {
  const rankOrder = { 'A': 14, 'K': 13, 'Q': 12, 'J': 11, '10': 10, '9': 9, '8': 8, '7': 7, '6': 6, '5': 5, '4': 4, '3': 3, '2': 2 }
  hand.value = [...hand.value].sort((a, b) => rankOrder[b.rank] - rankOrder[a.rank])
}

function sortBySuit() {
  const suitOrder = { '♠': 0, '♥': 1, '♦': 2, '♣': 3 }
  hand.value = [...hand.value].sort((a, b) => suitOrder[a.suit] - suitOrder[b.suit])
}

// ==================== Sleep helper ====================
function sleep(ms) {
  return new Promise(r => setTimeout(r, ms * animSpeedMult.value))
}

// ==================== Play ====================
async function handlePlay() {
  if (isAnimating.value || selectedCards.value.length === 0) return
  isAnimating.value = true
  triggeredJokerIds.value = []

  const toPlay = hand.value.filter(c => selectedCards.value.includes(c.id))

  await sleep(200)

  playedCards.value = toPlay
  hand.value = hand.value.filter(c => !selectedCards.value.includes(c.id))
  selectedCards.value = []

  const handInfo = identifyHand(toPlay)
  currentHandType.value = handInfo.name
  currentChips.value = handInfo.chips
  currentMult.value = handInfo.mult

  await sleep(150)

  // Highlight each card and add chips
  for (const card of toPlay) {
    currentChips.value += card.value
    animateBlock('.chips-block')
    showFlyText(card, `+${card.value}`, 'chips')
    await sleep(200)
  }

  await sleep(150)

  // Apply jokers step by step
  let runningChips = currentChips.value
  let runningMult = currentMult.value

  const jokerResult = applyJokers(runningChips, runningMult, handInfo.name, toPlay, ownedJokers.value)
  triggeredJokerIds.value = jokerResult.triggeredJokers

  for (const jokerId of jokerResult.triggeredJokers) {
    const joker = ownedJokers.value.find(j => j.id === jokerId)
    if (!joker) continue

    let label = ''
    let prevMult = runningMult
    switch (joker.effect) {
      case 'flat_mult_4':
        runningMult += 4
        label = '+4 Mult'
        break
      case 'ace_mult_4': {
        const aces = toPlay.filter(c => c.rank === 'A').length
        runningMult += 4 * aces
        label = `+${4 * aces} Mult`
        break
      }
      case 'heart_mult_x4':
        runningMult *= 4
        label = '×4 Mult'
        break
      case 'club_mult_x4':
        runningMult *= 4
        label = '×4 Mult'
        break
      case 'face_mult_x10':
        runningMult *= 10
        label = '×10 Mult'
        break
      case 'straight_flush_mult_50':
        runningMult += 50
        label = '+50 Mult'
        break
    }

    currentMult.value = runningMult
    animateBlock('.mult-block')
    showFlyTextJoker(jokerId, label)
    await sleep(350)
  }

  currentChips.value = jokerResult.chips
  currentMult.value = jokerResult.mult
  triggeredJokerIds.value = []

  const finalScore = jokerResult.chips * jokerResult.mult
  await showFormulaPopup(jokerResult.chips, jokerResult.mult, finalScore)

  const oldScore = blindScore.value
  animateNumber(oldScore, oldScore + finalScore, 600, (v) => { blindScore.value = v })
  handsLeft.value -= 1

  await sleep(700)

  // Draw new cards
  const needed = 8 - hand.value.length
  const newCards = deck.value.splice(0, Math.min(needed, deck.value.length))
  hand.value = [...hand.value, ...newCards]

  await sleep(200)
  playedCards.value = []

  // Check transitions (use final calculated score)
  const newBlindScore = oldScore + finalScore
  blindScore.value = newBlindScore

  if (newBlindScore >= targetScore.value) {
    if (currentBlindIndex.value >= BLINDS.length - 1) {
      gameState.value = 'won'
    } else {
      enterShop()
    }
  } else if (handsLeft.value === 0) {
    gameState.value = 'lost'
  }

  isAnimating.value = false
}

// ==================== Discard ====================
function handleDiscard() {
  if (isAnimating.value || selectedCards.value.length === 0 || discardsLeft.value === 0) return

  hand.value = hand.value.filter(c => !selectedCards.value.includes(c.id))
  const newCards = deck.value.splice(0, Math.min(selectedCards.value.length, deck.value.length))
  hand.value = [...hand.value, ...newCards]
  discardsLeft.value -= 1
  selectedCards.value = []
}

// ==================== Shop ====================
function enterShop() {
  gameState.value = 'shop'
  money.value += BLINDS[currentBlindIndex.value].reward + handsLeft.value

  const ownedIds = ownedJokers.value.map(j => j.id)
  const available = JOKER_POOL.filter(j => !ownedIds.includes(j.id))
  const shuffled = [...available].sort(() => Math.random() - 0.5)
  shopJokers.value = shuffled.slice(0, 3)
}

function handleBuy(jokerId) {
  const joker = JOKER_POOL.find(j => j.id === jokerId)
  if (!joker) return
  if (money.value < joker.price) return
  if (ownedJokers.value.length >= 5) return

  money.value -= joker.price
  ownedJokers.value = [...ownedJokers.value, joker]
}

function handleSkip() {
  currentBlindIndex.value += 1
  blindScore.value = 0
  handsLeft.value = 4
  discardsLeft.value = 3
  currentHandType.value = null
  currentChips.value = 0
  currentMult.value = 0
  playedCards.value = []
  selectedCards.value = []

  if (deck.value.length < 8) {
    const newDeck = createDeck()
    deck.value = [...deck.value, ...newDeck]
  }
  const needed = 8 - hand.value.length
  const newCards = deck.value.splice(0, Math.min(needed, deck.value.length))
  hand.value = [...hand.value, ...newCards]

  gameState.value = 'playing'
}

// ==================== Reset ====================
function resetGame() {
  initGame()
}

// ==================== AI play ====================
async function handleAIPlay() {
  if (isAnimating.value || isAIThinking.value) return
  isAIThinking.value = true

  await new Promise(r => setTimeout(r, 800))

  const best = bestPlay(hand.value, ownedJokers.value)
  selectedCards.value = best
  isAIThinking.value = false

  await new Promise(r => setTimeout(r, 200))
  handlePlay()
}

// ==================== Animations ====================

function animateBlock(selector) {
  const el = document.querySelector(selector)
  if (!el) return
  gsap.fromTo(el,
    { scale: 1 },
    { scale: 1.08, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' }
  )
}

function showFlyText(card, text, type) {
  // Find played card element by iterating over .playing-card elements in play area
  const playedArea = document.querySelector('.played-cards')
  if (!playedArea) return
  const cards = playedArea.querySelectorAll('.playing-card')
  const cardIdx = playedCards.value.findIndex(c => c.id === card.id)
  const cardEl = cards[cardIdx]
  const targetEl = document.querySelector('.chips-block')
  if (!cardEl || !targetEl) return

  const cardRect = cardEl.getBoundingClientRect()
  const targetRect = targetEl.getBoundingClientRect()

  const flyEl = document.createElement('div')
  flyEl.textContent = text
  flyEl.style.cssText = `
    position: fixed;
    left: ${cardRect.left + cardRect.width / 2}px;
    top: ${cardRect.top - 10}px;
    font-family: 'Inter', sans-serif;
    font-size: 18px;
    font-weight: 700;
    color: #4dd6ff;
    pointer-events: none;
    z-index: 9999;
    transform: translateX(-50%);
    text-shadow: 0 0 8px #4dd6ff;
  `
  document.body.appendChild(flyEl)

  gsap.to(flyEl, {
    x: targetRect.left + targetRect.width / 2 - (cardRect.left + cardRect.width / 2),
    y: targetRect.top - (cardRect.top - 10),
    opacity: 0,
    duration: 0.5 * animSpeedMult.value,
    ease: 'power2.in',
    onComplete: () => { flyEl.remove() },
  })
}

function showFlyTextJoker(jokerId, text) {
  const jokerIdx = ownedJokers.value.findIndex(j => j.id === jokerId)
  const jokerEls = document.querySelectorAll('.joker-card')
  const jokerEl = jokerEls[jokerIdx]
  const targetEl = document.querySelector('.mult-block')
  if (!jokerEl || !targetEl) return

  const jokerRect = jokerEl.getBoundingClientRect()
  const targetRect = targetEl.getBoundingClientRect()

  const flyEl = document.createElement('div')
  flyEl.textContent = text
  flyEl.style.cssText = `
    position: fixed;
    left: ${jokerRect.left + jokerRect.width / 2}px;
    top: ${jokerRect.top - 10}px;
    font-family: 'Inter', sans-serif;
    font-size: 16px;
    font-weight: 700;
    color: #ff8844;
    pointer-events: none;
    z-index: 9999;
    transform: translateX(-50%);
    text-shadow: 0 0 8px #ff8844;
  `
  document.body.appendChild(flyEl)

  gsap.to(flyEl, {
    x: targetRect.left + targetRect.width / 2 - (jokerRect.left + jokerRect.width / 2),
    y: targetRect.top - (jokerRect.top - 10),
    opacity: 0,
    duration: 0.5 * animSpeedMult.value,
    ease: 'power2.in',
    onComplete: () => { flyEl.remove() },
  })
}

function showFormulaPopup(chips, mult, score) {
  return new Promise(resolve => {
    const popup = document.createElement('div')
    popup.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) scale(0.5);
      z-index: 9000;
      display: flex;
      align-items: center;
      gap: 12px;
      pointer-events: none;
      opacity: 0;
    `
    popup.innerHTML = `
      <span style="font-family:'Press Start 2P',monospace;font-size:56px;color:#4dd6ff;text-shadow:0 0 20px #4dd6ff">${chips}</span>
      <span style="font-family:'Press Start 2P',monospace;font-size:40px;color:#fff">×</span>
      <span style="font-family:'Press Start 2P',monospace;font-size:56px;color:#ff8844;text-shadow:0 0 20px #ff8844">${mult}</span>
      <span style="font-family:'Press Start 2P',monospace;font-size:40px;color:#fff">=</span>
      <span style="font-family:'Press Start 2P',monospace;font-size:76px;color:#ffc857;text-shadow:0 0 30px #ffc857">${score}</span>
    `
    document.body.appendChild(popup)

    const dur = animSpeedMult.value

    gsap.timeline()
      .to(popup, {
        opacity: 1,
        scale: 1,
        duration: 0.3 * dur,
        ease: 'back.out(1.7)',
        transformOrigin: '50% 50%',
      })
      .to(popup, {
        opacity: 0,
        scale: 1.1,
        duration: 0.4 * dur,
        ease: 'power2.in',
        delay: 0.8 * dur,
        onComplete: () => {
          popup.remove()
          resolve()
        },
      })
  })
}

function animateNumber(from, to, duration, setter) {
  const startTime = performance.now()
  function step(now) {
    const elapsed = now - startTime
    const progress = Math.min(elapsed / duration, 1)
    const eased = 1 - Math.pow(1 - progress, 3)
    setter(Math.round(from + (to - from) * eased))
    if (progress < 1) requestAnimationFrame(step)
    else setter(to)
  }
  requestAnimationFrame(step)
}
</script>

<template>
  <div id="app">
    <button class="settings-btn" @click="showSettings = true">⚙️</button>

    <div class="game-layout">
      <SideBar
        :blind="currentBlind"
        :blind-score="blindScore"
        :target-score="targetScore"
        :hands-left="handsLeft"
        :discards-left="discardsLeft"
        :money="money"
        :owned-jokers="ownedJokers"
        :current-hand-type="currentHandType"
        :current-chips="currentChips"
        :current-mult="currentMult"
        :current-blind-index="currentBlindIndex"
        @restart="resetGame"
      />

      <div class="main-area">
        <JokerRow
          :owned-jokers="ownedJokers"
          :triggered-joker-ids="triggeredJokerIds"
        />

        <PlayArea
          :played-cards="playedCards"
          :is-animating="isAnimating"
          :deck-count="deckCount"
          :current-hand-type="currentHandType"
        />

        <HandArea
          :hand="hand"
          :selected-cards="selectedCards"
          :discards-left="discardsLeft"
          :is-animating="isAnimating"
          :is-a-i-thinking="isAIThinking"
          @toggle-card="toggleCard"
          @play="handlePlay"
          @discard="handleDiscard"
          @sort-rank="sortByRank"
          @sort-suit="sortBySuit"
          @ai-play="handleAIPlay"
        />

        <ShopView
          v-if="gameState === 'shop'"
          :shop-jokers="shopJokers"
          :money="money"
          :owned-jokers="ownedJokers"
          :reward-earned="currentBlind.reward"
          @buy="handleBuy"
          @skip="handleSkip"
        />

        <EndView
          v-if="gameState === 'won' || gameState === 'lost'"
          :game-state="gameState"
          :money="money"
          :owned-jokers="ownedJokers"
          :current-blind-index="currentBlindIndex"
          @restart="resetGame"
        />
      </div>
    </div>

    <SettingsModal v-if="showSettings" @close="showSettings = false" />
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&family=Inter:wght@400;600;700;800;900&display=swap');

:root {
  --bg-deep:     #0a1438;
  --bg-water:    #1a2858;
  --bg-glow:     #2d4080;
  --sb-blue:     #4a6bff;
  --sb-blue-dk:  #2d4080;
  --sb-panel:    #1a2858;
  --inset:       #050818;
  --chips-from:  #4dd6ff;
  --chips-to:    #2196f3;
  --mult-from:   #ff8844;
  --mult-to:     #ff3344;
  --gold:        #ffc857;
  --money:       #ffb030;
  --btn-red:     #ff3838;
  --btn-orange:  #ff8800;
  --btn-blue:    #4a6bff;
  --btn-green:   #62d18b;
  --btn-discard: #ff5544;
  --text:        #ffffff;
  --text-dim:    #c9d2e8;
  --muted:       #8a9bbf;
  --paper-1:     #fff8e1;
  --paper-2:     #f7e9c4;
  --paper-3:     #e9d6a4;
  --card-edge:   #1a0f24;
  --pixel:       'Press Start 2P', monospace;
  --display:     'VT323', monospace;
  --sans:        'Inter', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif;
}

*, *::before, *::after {
  box-sizing: border-box;
}

html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background: #0a1438;
}

#app {
  width: 100%;
  height: 100vh;
  overflow: hidden;
  position: relative;
  background:
    radial-gradient(ellipse 80% 60% at 50% 40%, rgba(45,64,128,.6), transparent 70%),
    radial-gradient(ellipse 120% 80% at 30% 70%, rgba(74,107,255,.15), transparent 60%),
    repeating-linear-gradient(45deg, rgba(255,255,255,.012) 0 2px, transparent 2px 4px),
    linear-gradient(135deg, #0a1438 0%, #1a2858 50%, #0a1438 100%);
  color: var(--text);
  font-family: var(--sans);
}

.game-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.main-area {
  flex: 1;
  display: grid;
  grid-template-rows: 230px 1fr minmax(300px, auto);
  min-width: 0;
  overflow-x: hidden;
  overflow-y: auto;
  position: relative;
}

.settings-btn {
  position: fixed;
  top: 12px;
  right: 16px;
  z-index: 50;
  background: rgba(26, 40, 88, 0.8);
  border: 1px solid rgba(74,107,255,.3);
  border-radius: 8px;
  padding: 8px 10px;
  font-size: 18px;
  cursor: pointer;
  transition: all 0.15s ease;
  color: var(--text);
}

.settings-btn:hover {
  background: rgba(74,107,255,.3);
  transform: scale(1.05);
}
</style>
