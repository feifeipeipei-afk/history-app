# 历史学习APP改进计划：答案解析 + 错题强化 + 收藏标记

> **For agentic workers:** REQUIRED SUB-SKILL: Use compose:subagent (recommended) or compose:execute to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为历史学习APP添加答案解析显示、错题强化训练、收藏标记功能，提升学习效果。

**Architecture:** 
- 在现有 `textbook.json` 数据中为每道题目添加 `explanation` 字段
- 在 `progress.js` store 中添加收藏和错题强化队列逻辑
- 修改 `QuizView.vue` 显示答案解析
- 修改 `LearnView.vue` 添加收藏按钮
- 新增 `FavoritesView.vue` 收藏列表页面

**Tech Stack:** Vue 3, Pinia, Vue Router 4, localStorage

---

## 文件变更清单

| 文件 | 操作 | 说明 |
|------|------|------|
| `public/data/textbook.json` | 修改 | 为320道题目添加 `explanation` 字段 |
| `src/views/QuizView.vue` | 修改 | 显示答案解析、错题强化逻辑 |
| `src/stores/progress.js` | 修改 | 添加收藏、错题强化队列 |
| `src/views/LearnView.vue` | 修改 | 添加收藏按钮 |
| `src/views/FavoritesView.vue` | 新建 | 收藏列表页面 |
| `src/views/HomeView.vue` | 修改 | 添加收藏入口 |
| `src/router/index.js` | 修改 | 添加收藏路由 |
| `src/App.vue` | 修改 | 添加收藏Tab |
| `src/styles/main.css` | 修改 | 添加新样式 |

---

## Task 1: 为题目添加解析数据

**Covers:** 答案解析功能的数据基础

**Files:**
- Modify: `public/data/textbook.json`

- [ ] **Step 1: 读取现有题目数据结构**

确认题目格式，每道题有 `id`, `type`, `question`, `options`, `answer`, `section` 字段。

- [ ] **Step 2: 基于知识点内容生成解析**

从 `textbook.json` 的 `learning.units[].chapters[].knowledgePoints[]` 中提取相关内容，为每道题生成解析。

解析生成规则：
1. 根据题目的 `section` 字段找到对应章节
2. 从该章节的知识点 `content` 数组中提取与题目相关的句子
3. 组合成简洁的解析文本

- [ ] **Step 3: 批量更新 textbook.json**

为所有320道题目添加 `explanation` 字段。示例：

```json
{
  "id": "lesson1_q1",
  "type": "choice",
  "question": "我国境内目前已知最早的古人类之一是？",
  "options": ["A. 北京人", "B. 元谋人", "C. 山顶洞人", "D. 蓝田人"],
  "answer": "B",
  "section": "第1课远古时期的人类活动",
  "explanation": "元谋人距今约170万年，是我国境内目前已知最早的古人类之一，发现于云南省元谋县。考古学家在云南元谋发掘出远古人类的两颗门齿化石，以及一些粗糙的石器。"
}
```

- [ ] **Step 4: 验证数据完整性**

检查所有题目都有 `explanation` 字段且不为空。

---

## Task 2: 修改 QuizView 显示答案解析

**Covers:** 答案解析显示功能

**Files:**
- Modify: `src/views/QuizView.vue`

- [ ] **Step 1: 在答题结果显示区域添加解析卡片**

在 `QuizView.vue` 的 `<div v-if="showResult" class="result">` 部分，正确答案下方添加解析显示：

```vue
<div v-if="showResult" class="result">
  <div :class="['result-status', isCorrect ? 'correct' : 'wrong']">
    {{ isCorrect ? '回答正确！' : '正确答案：' + currentQuestion.answer }}
  </div>
  <div v-if="currentQuestion.explanation" class="explanation-card">
    <div class="explanation-title">📖 解析</div>
    <div class="explanation-text">{{ currentQuestion.explanation }}</div>
  </div>
</div>
```

- [ ] **Step 2: 添加解析卡片样式**

在 `<style scoped>` 中添加：

```css
.explanation-card {
  background: #F0F9FF;
  border-radius: 8px;
  padding: 12px;
  margin-top: 12px;
  border-left: 3px solid #3B82F6;
}

.explanation-title {
  font-weight: 600;
  font-size: 14px;
  color: #1E40AF;
  margin-bottom: 8px;
}

.explanation-text {
  font-size: 14px;
  line-height: 1.6;
  color: #374151;
}
```

- [ ] **Step 3: 验证显示效果**

运行 `npm run dev`，进入测试页面，答错题目后确认解析正确显示。

---

## Task 3: 添加收藏功能到 progress store

**Covers:** 收藏标记功能的数据层

**Files:**
- Modify: `src/stores/progress.js`

- [ ] **Step 1: 添加 favorites 状态和方法**

在 `progress.js` 中添加：

```javascript
const favorites = ref(JSON.parse(localStorage.getItem('favorites') || '[]'))

function toggleFavorite(pointId) {
  const index = favorites.value.indexOf(pointId)
  if (index === -1) {
    favorites.value.push(pointId)
  } else {
    favorites.value.splice(index, 1)
  }
  saveProgress()
}

function isFavorite(pointId) {
  return favorites.value.includes(pointId)
}

const favoriteCount = computed(() => favorites.value.length)
```

- [ ] **Step 2: 更新 saveProgress 函数**

在 `saveProgress()` 中添加：

```javascript
localStorage.setItem('favorites', JSON.stringify(favorites.value))
```

- [ ] **Step 3: 导出新功能**

在 return 语句中添加：`favorites`, `toggleFavorite`, `isFavorite`, `favoriteCount`

---

## Task 4: 添加错题强化队列到 progress store

**Covers:** 错题强化训练功能

**Files:**
- Modify: `src/stores/progress.js`

- [ ] **Step 1: 添加强化队列状态**

```javascript
const reinforcementQueue = ref(JSON.parse(localStorage.getItem('reinforcementQueue') || '[]'))
const reinforcementCorrectCount = ref(JSON.parse(localStorage.getItem('reinforcementCorrectCount') || '{}'))
```

- [ ] **Step 2: 添加强化队列管理方法**

```javascript
function addToReinforcement(question) {
  if (!reinforcementQueue.value.find(q => q.id === question.id)) {
    reinforcementQueue.value.push({
      ...question,
      addedAt: new Date().toISOString()
    })
    reinforcementCorrectCount.value[question.id] = 0
    saveProgress()
  }
}

function recordReinforcementCorrect(questionId) {
  if (!reinforcementCorrectCount.value[questionId]) {
    reinforcementCorrectCount.value[questionId] = 0
  }
  reinforcementCorrectCount.value[questionId]++
  
  if (reinforcementCorrectCount.value[questionId] >= 2) {
    removeFromReinforcement(questionId)
  }
  saveProgress()
}

function removeFromReinforcement(questionId) {
  reinforcementQueue.value = reinforcementQueue.value.filter(q => q.id !== questionId)
  delete reinforcementCorrectCount.value[questionId]
  saveProgress()
}

function getReinforcementQuestions(lessonId) {
  return reinforcementQueue.value.filter(q => q.section && q.section.includes(lessonId))
}

const reinforcementCount = computed(() => reinforcementQueue.value.length)
```

- [ ] **Step 3: 更新 saveProgress 和导出**

在 `saveProgress()` 中添加：
```javascript
localStorage.setItem('reinforcementQueue', JSON.stringify(reinforcementQueue.value))
localStorage.setItem('reinforcementCorrectCount', JSON.stringify(reinforcementCorrectCount.value))
```

在 return 中添加：`reinforcementQueue`, `addToReinforcement`, `recordReinforcementCorrect`, `removeFromReinforcement`, `getReinforcementQuestions`, `reinforcementCount`

---

## Task 5: 修改 QuizView 实现错题强化

**Covers:** 错题强化训练的UI和逻辑

**Files:**
- Modify: `src/views/QuizView.vue`

- [ ] **Step 1: 在 startQuiz 中混入强化题目**

修改 `startQuiz` 函数，在正常题目后插入强化题目：

```javascript
function startQuiz(lesson) {
  currentLesson.value = lesson
  const normalQuestions = [...lesson.questions].sort(() => Math.random() - 0.5)
  const reinforcement = progressStore.getReinforcementQuestions(lesson.id)
  
  // 将强化题目插入到正常题目中（每隔3-4题插入1题强化题）
  const merged = []
  let reinIndex = 0
  normalQuestions.forEach((q, i) => {
    merged.push(q)
    if (reinforcement.length > 0 && i > 0 && i % 3 === 0 && reinIndex < reinforcement.length) {
      merged.push({ ...reinforcement[reinIndex], isReinforcement: true })
      reinIndex++
    }
  })
  
  questions.value = merged
  currentIndex.value = 0
  score.value = 0
  wrongList.value = []
  quizComplete.value = false
  userAnswer.value = ''
  showResult.value = false
}
```

- [ ] **Step 2: 修改 checkAnswer 处理强化题目**

```javascript
function checkAnswer() {
  if (!canSubmit.value) return
  
  showResult.value = true
  const q = currentQuestion.value
  let correct = false
  
  if (q.type === 'choice') {
    correct = userAnswer.value === q.answer
  } else {
    const userAns = userAnswer.value.trim().replace(/[;；]/g, ';')
    const correctAns = q.answer.replace(/[;；]/g, ';')
    correct = userAns === correctAns
  }
  
  isCorrect.value = correct
  
  if (correct) {
    score.value++
    if (q.isReinforcement) {
      progressStore.recordReinforcementCorrect(q.id)
    }
  } else {
    wrongList.value.push({
      ...q,
      userAnswer: userAnswer.value
    })
    progressStore.addWrongAnswer(q)
    if (!q.isReinforcement) {
      progressStore.addToReinforcement(q)
    }
  }
}
```

- [ ] **Step 3: 在题目卡片中显示强化标记**

在 `<div class="question-card">` 中添加：

```vue
<div v-if="currentQuestion.isReinforcement" class="reinforcement-badge">
  🔄 错题强化
</div>
```

添加样式：
```css
.reinforcement-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  background: #FEF3C7;
  color: #92400E;
  margin-bottom: 8px;
}
```

---

## Task 6: 修改 LearnView 添加收藏按钮

**Covers:** 收藏标记功能的UI

**Files:**
- Modify: `src/views/LearnView.vue`

- [ ] **Step 1: 在知识点卡片头部添加收藏按钮**

修改知识点卡片的 `.kp-header` 部分：

```vue
<div class="kp-header">
  <div class="kp-title-row">
    <h3>{{ kp.title }}</h3>
    <button 
      class="favorite-btn" 
      :class="{ active: progressStore.isFavorite(kp.id) }"
      @click="progressStore.toggleFavorite(kp.id)"
    >
      {{ progressStore.isFavorite(kp.id) ? '⭐' : '☆' }}
    </button>
  </div>
  <div class="kp-tags">
    <!-- 现有标签代码 -->
  </div>
</div>
```

- [ ] **Step 2: 添加收藏按钮样式**

```css
.kp-title-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.favorite-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  padding: 0 4px;
  opacity: 0.5;
  transition: opacity 0.2s;
}

.favorite-btn.active {
  opacity: 1;
}

.favorite-btn:hover {
  opacity: 0.8;
}
```

---

## Task 7: 创建 FavoritesView 收藏列表页面

**Covers:** 收藏列表查看功能

**Files:**
- Create: `src/views/FavoritesView.vue`

- [ ] **Step 1: 创建 FavoritesView 组件**

```vue
<template>
  <div class="favorites">
    <header class="header">
      <h1>⭐ 我的收藏</h1>
    </header>

    <div v-if="favoritePoints.length === 0" class="empty-state">
      <div class="empty-icon">☆</div>
      <div class="empty-text">暂无收藏</div>
      <div class="empty-hint">在学习页面点击星星收藏重要知识点</div>
      <button class="btn-primary" @click="$router.push('/learn')">去学习</button>
    </div>

    <div v-else class="favorites-list">
      <div 
        v-for="kp in favoritePoints" 
        :key="kp.id" 
        class="favorite-card"
      >
        <div class="favorite-header">
          <div class="favorite-source">{{ kp.chapterTitle }}</div>
          <button 
            class="remove-btn"
            @click="progressStore.toggleFavorite(kp.id)"
          >
            移除
          </button>
        </div>
        <div class="favorite-title">{{ kp.title }}</div>
        <div class="favorite-content">
          <div v-for="(line, idx) in kp.content.slice(0, 3)" :key="idx" class="content-line">
            {{ line }}
          </div>
          <div v-if="kp.content.length > 3" class="more-hint">
            ...共{{ kp.content.length }}行内容
          </div>
        </div>
        <div v-if="kp.keyFacts && kp.keyFacts.length > 0" class="key-facts">
          <div class="key-facts-title">📌 重点</div>
          <div v-for="fact in kp.keyFacts" :key="fact" class="fact">{{ fact }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAppStore } from '../stores/app'
import { useProgressStore } from '../stores/progress'

const appStore = useAppStore()
const progressStore = useProgressStore()

const favoritePoints = computed(() => {
  const points = []
  for (const unit of appStore.units) {
    for (const chapter of unit.chapters) {
      for (const kp of chapter.knowledgePoints) {
        if (progressStore.isFavorite(kp.id)) {
          points.push({
            ...kp,
            chapterTitle: chapter.title,
            unitTitle: unit.title
          })
        }
      }
    }
  }
  return points
})
</script>

<style scoped>
.favorites {
  padding: 16px;
  max-width: 800px;
  margin: 0 auto;
}

.header h1 {
  font-size: 24px;
  margin-bottom: 20px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
  color: #D1D5DB;
}

.empty-text {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 8px;
}

.empty-hint {
  color: #6B7280;
  margin-bottom: 24px;
}

.favorites-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.favorite-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  border-left: 4px solid #F59E0B;
}

.favorite-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.favorite-source {
  font-size: 12px;
  color: #6B7280;
}

.remove-btn {
  background: none;
  border: 1px solid #D1D5DB;
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 12px;
  cursor: pointer;
  color: #6B7280;
}

.remove-btn:hover {
  background: #FEE2E2;
  color: #991B1B;
  border-color: #FCA5A5;
}

.favorite-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
}

.content-line {
  font-size: 14px;
  line-height: 1.6;
  color: #374151;
}

.more-hint {
  font-size: 12px;
  color: #6B7280;
  margin-top: 8px;
}

.key-facts {
  background: #FEF3C7;
  border-radius: 8px;
  padding: 12px;
  margin-top: 12px;
}

.key-facts-title {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 8px;
}

.fact {
  font-size: 14px;
  line-height: 1.6;
  color: #92400E;
}
</style>
```

---

## Task 8: 更新路由和导航

**Covers:** 收藏页面的导航接入

**Files:**
- Modify: `src/router/index.js`
- Modify: `src/App.vue`
- Modify: `src/views/HomeView.vue`

- [ ] **Step 1: 添加收藏路由**

在 `router/index.js` 的 routes 数组中添加：

```javascript
{
  path: '/favorites',
  name: 'Favorites',
  component: () => import('../views/FavoritesView.vue')
}
```

- [ ] **Step 2: 更新 App.vue 底部导航**

将现有的5个Tab改为6个，或者替换"统计"Tab为"收藏"：

方案A（6个Tab）：
```vue
<nav class="tab-bar">
  <router-link to="/home" class="tab-item" active-class="active">
    <span class="tab-icon">🏠</span>
    <span class="tab-label">首页</span>
  </router-link>
  <router-link to="/learn" class="tab-item" active-class="active">
    <span class="tab-icon">📖</span>
    <span class="tab-label">学习</span>
  </router-link>
  <router-link to="/review" class="tab-item" active-class="active">
    <span class="tab-icon">📝</span>
    <span class="tab-label">复习</span>
  </router-link>
  <router-link to="/quiz" class="tab-item" active-class="active">
    <span class="tab-icon">✅</span>
    <span class="tab-label">测试</span>
  </router-link>
  <router-link to="/favorites" class="tab-item" active-class="active">
    <span class="tab-icon">⭐</span>
    <span class="tab-label">收藏</span>
  </router-link>
  <router-link to="/stats" class="tab-item" active-class="active">
    <span class="tab-icon">📊</span>
    <span class="tab-label">统计</span>
  </router-link>
</nav>
```

- [ ] **Step 3: 在 HomeView 添加收藏入口**

在首页的统计栏下方添加收藏快捷入口：

```vue
<div class="section">
  <h2>⭐ 我的收藏</h2>
  <div class="favorite-card" @click="$router.push('/favorites')">
    <div v-if="progressStore.favoriteCount > 0">
      <span>{{ progressStore.favoriteCount }}个收藏知识点</span>
    </div>
    <div v-else class="empty-state">
      暂无收藏，去学习页面收藏重要知识点
    </div>
  </div>
</div>
```

---

## 验证清单

完成所有任务后，进行以下验证：

- [ ] 运行 `npm run dev` 启动开发服务器
- [ ] 进入测试页面，答错题目，确认解析正确显示
- [ ] 进入学习页面，点击收藏按钮，确认星星状态切换
- [ ] 进入收藏页面，确认收藏的知识点正确显示
- [ ] 完成一课测试，答错几题后重新进入该课测试，确认错题强化功能正常
- [ ] 检查localStorage，确认所有数据正确持久化
- [ ] 运行 `npm run build` 确认构建成功
