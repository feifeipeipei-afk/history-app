<template>
  <div class="home">
    <header class="header">
      <h1>七年级历史学习</h1>
      <p>部编版上册</p>
    </header>

    <div class="stats-bar">
      <div class="stat-item">
        <span class="stat-value">{{ progressStore.learnedCount }}</span>
        <span class="stat-label">已学习</span>
      </div>
      <div class="stat-item">
        <span class="stat-value">{{ progressStore.streakDays }}</span>
        <span class="stat-label">连续天数</span>
      </div>
      <div class="stat-item">
        <span class="stat-value">{{ progressStore.wrongCount }}</span>
        <span class="stat-label">待复习</span>
      </div>
    </div>

    <div class="section">
      <h2>📖 开始学习</h2>
      <div class="unit-list">
        <div 
          v-for="unit in appStore.units" 
          :key="unit.id"
          class="unit-card"
          @click="$router.push(`/learn/${unit.id}`)"
        >
          <div class="unit-title">{{ unit.title }}</div>
          <div class="unit-info">
            {{ unit.chapters.length }}章 · {{ getUnitKPCount(unit) }}个知识点
          </div>
          <div class="progress-bar">
            <div 
              class="progress-bar-fill" 
              :style="{ width: getUnitProgress(unit) + '%' }"
            ></div>
          </div>
        </div>
      </div>
    </div>

    <div class="section">
      <h2>📝 每日一练</h2>
      <div class="quiz-card" @click="$router.push('/quiz')">
        <div class="quiz-info">
          <span>{{ appStore.quizLessons.length }}课练习题</span>
          <span>共{{ appStore.textbook?.stats?.quizQuestions || 0 }}题</span>
        </div>
        <button class="btn-primary">开始练习</button>
      </div>
    </div>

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

    <div class="section">
      <h2>🔄 错题复习</h2>
      <div class="wrong-card" @click="$router.push('/review')">
        <div v-if="progressStore.wrongCount > 0">
          <span>{{ progressStore.wrongCount }}道错题待复习</span>
        </div>
        <div v-else class="empty-state">
          暂无错题，继续保持！
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useAppStore } from '../stores/app'
import { useProgressStore } from '../stores/progress'

const appStore = useAppStore()
const progressStore = useProgressStore()

function getUnitKPCount(unit) {
  return unit.chapters.reduce((sum, ch) => sum + ch.knowledgePoints.length, 0)
}

function getUnitProgress(unit) {
  const total = getUnitKPCount(unit)
  if (total === 0) return 0
  const learned = unit.chapters.reduce((sum, ch) => {
    return sum + ch.knowledgePoints.filter(kp => 
      progressStore.learnedPoints.includes(kp.id)
    ).length
  }, 0)
  return Math.round((learned / total) * 100)
}
</script>

<style scoped>
.home {
  padding: 16px;
  max-width: 800px;
  margin: 0 auto;
}

.header {
  text-align: center;
  padding: 20px 0;
}

.header h1 {
  font-size: 24px;
  color: #1F2937;
  margin-bottom: 4px;
}

.header p {
  color: #6B7280;
  font-size: 14px;
}

.stats-bar {
  display: flex;
  justify-content: space-around;
  background: white;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #4F46E5;
}

.stat-label {
  font-size: 12px;
  color: #6B7280;
  margin-top: 4px;
}

.section {
  margin-bottom: 24px;
}

.section h2 {
  font-size: 18px;
  margin-bottom: 12px;
  color: #1F2937;
}

.unit-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  cursor: pointer;
  transition: transform 0.2s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.unit-card:hover {
  transform: translateY(-2px);
}

.unit-title {
  font-size: 16px;
  font-weight: 600;
  color: #1F2937;
  margin-bottom: 8px;
}

.unit-info {
  font-size: 14px;
  color: #6B7280;
  margin-bottom: 12px;
}

.quiz-card, .wrong-card, .favorite-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.quiz-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.empty-state {
  color: #6B7280;
  text-align: center;
  padding: 8px;
}
</style>
