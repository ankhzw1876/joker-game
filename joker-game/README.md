# 小丑牌 (Joker Card)

基于 Balatro 玩法的网页扑克策略游戏。每局从 52 张标准扑克中抽 8 张手牌，选 1-5 张出牌组成牌型，通过 Chips × Mult 公式累积得分，在 3 关盲注内达到目标分数即可通关。商店阶段可购买 Joker 卡强化得分倍率。

## 安装

```bash
cd joker-game
npm install
```

## 开发

```bash
npm run dev      # 启动开发服务器（http://localhost:5173）
npm run build    # 构建生产包到 dist/
npm run preview  # 本地预览构建产物
```

## 玩法

1. 每局发 8 张手牌，最多出 4 次牌、弃 3 次牌
2. 选 1-5 张出牌，系统识别牌型并计算 Chips × Mult 得分
3. 累积得分超过当关目标 → 进入商店，用金币购买 Joker 卡
4. 通过小盲注(300)、中盲注(500)、大盲注(800) 三关即通关
