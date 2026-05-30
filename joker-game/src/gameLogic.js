// gameLogic.js - 牌型识别、计分、AI 枚举

export const BLINDS = [
  { name: '小盲注', type: 'small', targetScore: 300, reward: 5, icon: '🔵' },
  { name: '中盲注', type: 'big',   targetScore: 500, reward: 6, icon: '🟡' },
  { name: '大盲注', type: 'boss',  targetScore: 800, reward: 8, icon: '🔴' },
]

export const JOKER_POOL = [
  { id: 'jester',       name: '小丑',       rarity: 'common',    price: 3, art: '🃏', effect: 'flat_mult_4' },
  { id: 'scholar',      name: '学者',       rarity: 'common',    price: 3, art: '📖', effect: 'ace_mult_4' },
  { id: 'heart',        name: '红心收藏家',  rarity: 'rare',      price: 5, art: '❤️', effect: 'heart_mult_x4' },
  { id: 'club',         name: '梅花爱好者',  rarity: 'rare',      price: 5, art: '♣',  effect: 'club_mult_x4' },
  { id: 'royal',        name: '皇家头牌',   rarity: 'rare',      price: 5, art: '👑', effect: 'face_mult_x10' },
  { id: 'flush_master', name: '同花顺大师',  rarity: 'legendary', price: 8, art: '🔥', effect: 'straight_flush_mult_50' },
]

export const RARITY_COLOR = {
  common:    '#6cb4d3',
  uncommon:  '#5bc97a',
  rare:      '#e34b6f',
  legendary: '#b577ff',
}

export const HAND_TYPES = [
  { name: '同花顺', chips: 100, mult: 8 },
  { name: '四条',   chips: 60,  mult: 7 },
  { name: '葫芦',   chips: 40,  mult: 4 },
  { name: '同花',   chips: 35,  mult: 4 },
  { name: '顺子',   chips: 30,  mult: 4 },
  { name: '三条',   chips: 30,  mult: 3 },
  { name: '两对',   chips: 20,  mult: 2 },
  { name: '对子',   chips: 10,  mult: 2 },
  { name: '高牌',   chips: 5,   mult: 1 },
]

const SUITS = ['♠', '♥', '♦', '♣']
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']

function rankValue(rank) {
  if (rank === 'A') return 11
  if (['J', 'Q', 'K'].includes(rank)) return 10
  return parseInt(rank)
}

// Fisher-Yates 洗牌
function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function createDeck() {
  const cards = []
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      cards.push({
        id: `${suit}-${rank}-${Math.random().toString(36).slice(2, 7)}`,
        suit,
        rank,
        value: rankValue(rank),
        display: rank,
      })
    }
  }
  return shuffle(cards)
}

// 判断是否为顺子（支持 A 低顺 A-2-3-4-5 和高顺 10-J-Q-K-A）
function isStraight(cards) {
  if (cards.length < 5) return false
  const rankOrder = { 'A': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13 }
  const nums = cards.map(c => rankOrder[c.rank]).sort((a, b) => a - b)
  // 普通顺
  let straight = true
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] !== nums[i - 1] + 1) { straight = false; break }
  }
  if (straight) return true
  // A 高顺：A=14, 10-J-Q-K-A
  if (nums.includes(1)) {
    const highNums = nums.map(n => n === 1 ? 14 : n).sort((a, b) => a - b)
    let highStraight = true
    for (let i = 1; i < highNums.length; i++) {
      if (highNums[i] !== highNums[i - 1] + 1) { highStraight = false; break }
    }
    if (highStraight) return true
  }
  return false
}

function isFlush(cards) {
  if (cards.length < 5) return false
  return cards.every(c => c.suit === cards[0].suit)
}

function rankCounts(cards) {
  const counts = {}
  for (const c of cards) {
    counts[c.rank] = (counts[c.rank] || 0) + 1
  }
  return Object.values(counts).sort((a, b) => b - a)
}

export function identifyHand(cards) {
  const n = cards.length
  const counts = rankCounts(cards)
  const flush = isFlush(cards)
  const straight = isStraight(cards)

  if (n === 5 && flush && straight) return { ...HAND_TYPES[0] } // 同花顺
  if (counts[0] >= 4)               return { ...HAND_TYPES[1] } // 四条
  if (n === 5 && counts[0] === 3 && counts[1] === 2) return { ...HAND_TYPES[2] } // 葫芦
  if (n === 5 && flush)             return { ...HAND_TYPES[3] } // 同花
  if (n === 5 && straight)          return { ...HAND_TYPES[4] } // 顺子
  if (counts[0] === 3)              return { ...HAND_TYPES[5] } // 三条
  if (counts[0] === 2 && counts[1] === 2) return { ...HAND_TYPES[6] } // 两对
  if (counts[0] === 2)              return { ...HAND_TYPES[7] } // 对子
  return { ...HAND_TYPES[8] }                                   // 高牌
}

export function applyJokers(chips, mult, handType, playedCards, ownedJokers) {
  let c = chips
  let m = mult
  const triggered = []

  for (const joker of ownedJokers) {
    switch (joker.effect) {
      case 'flat_mult_4':
        m += 4
        triggered.push(joker.id)
        break
      case 'ace_mult_4': {
        const aces = playedCards.filter(card => card.rank === 'A').length
        if (aces > 0) {
          m += 4 * aces
          triggered.push(joker.id)
        }
        break
      }
      case 'heart_mult_x4':
        if (playedCards.some(card => card.suit === '♥')) {
          m *= 4
          triggered.push(joker.id)
        }
        break
      case 'club_mult_x4':
        if (playedCards.some(card => card.suit === '♣')) {
          m *= 4
          triggered.push(joker.id)
        }
        break
      case 'face_mult_x10':
        if (playedCards.some(card => ['J', 'Q', 'K'].includes(card.rank))) {
          m *= 10
          triggered.push(joker.id)
        }
        break
      case 'straight_flush_mult_50':
        if (handType === '同花顺') {
          m += 50
          triggered.push(joker.id)
        }
        break
    }
  }

  return { chips: c, mult: m, triggeredJokers: triggered }
}

export function calculateScore(playedCards, ownedJokers) {
  const handInfo = identifyHand(playedCards)
  const baseChips = handInfo.chips + playedCards.reduce((sum, c) => sum + c.value, 0)
  const { chips, mult, triggeredJokers } = applyJokers(baseChips, handInfo.mult, handInfo.name, playedCards, ownedJokers)
  return {
    handType: handInfo.name,
    chips,
    mult,
    score: chips * mult,
    triggeredJokers,
  }
}

// 枚举所有 1-5 张子集，找最高得分组合
export function bestPlay(hand, ownedJokers) {
  if (hand.length <= 5) return hand.map(c => c.id)

  let bestScore = -1
  let bestIds = []

  for (let size = 1; size <= 5; size++) {
    const subsets = getCombinations(hand, size)
    for (const subset of subsets) {
      const result = calculateScore(subset, ownedJokers)
      if (result.score > bestScore) {
        bestScore = result.score
        bestIds = subset.map(c => c.id)
      }
    }
  }

  return bestIds
}

function getCombinations(arr, k) {
  if (k === 1) return arr.map(item => [item])
  const result = []
  for (let i = 0; i <= arr.length - k; i++) {
    const rest = getCombinations(arr.slice(i + 1), k - 1)
    for (const combo of rest) {
      result.push([arr[i], ...combo])
    }
  }
  return result
}

// 商店 AI 建议：估算每 $1 期望增益
export function estimateJokerValue(joker) {
  const estimates = {
    'flat_mult_4':           4,
    'ace_mult_4':            4,
    'heart_mult_x4':         4,
    'club_mult_x4':          4,
    'face_mult_x10':        10,
    'straight_flush_mult_50': 2,
  }
  const gain = estimates[joker.effect] || 1
  return gain / joker.price
}
