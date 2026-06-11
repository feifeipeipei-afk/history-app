<template>
  <div class="stats">
    <header class="header">
      <h1>📊 学习统计</h1>
    </header>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">📖</div>
        <div class="stat-value">{{ progressStore.learnedCount }}</div>
        <div class="stat-label">已学习知识点</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">✅</div>
        <div class="stat-value">{{ progressStore.totalScore }}</div>
        <div class="stat-label">总得分</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📝</div>
        <div class="stat-value">{{ progressStore.wrongCount }}</div>
        <div class="stat-label">错题数量</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">🔥</div>
        <div class="stat-value">{{ progressStore.streakDays }}</div>
        <div class="stat-label">连续学习天数</div>
      </div>
    </div>

    <div class="section">
      <h2>学习进度</h2>
      <div class="progress-card">
        <div class="progress-header">
          <span>总进度</span>
          <span>{{ overallProgress }}%</span>
        </div>
        <div class="progress-bar">
          <div class="progress-bar-fill" :style="{ width: overallProgress + '%' }"></div>
        </div>
        <div class="progress-detail">
          {{ progressStore.learnedCount }} / {{ appStore.totalKnowledgePoints }} 知识点
        </div>
      </div>
    </div>

    <div class="section">
      <h2>单元进度</h2>
      <div v-for="unit in appStore.units" :key="unit.id" class="unit-progress">
        <div class="unit-header">
          <span class="unit-name">{{ unit.title }}</span>
          <span class="unit-percent">{{ getUnitProgress(unit) }}%</span>
        </div>
        <div class="progress-bar">
          <div class="progress-bar-fill" :style="{ width: getUnitProgress(unit) + '%' }"></div>
        </div>
      </div>
    </div>

    <div class="section">
      <h2>最近测试</h2>
      <div v-if="recentQuizzes.length === 0" class="empty-state">
        暂无测试记录
      </div>
      <div v-else class="quiz-list">
        <div v-for="quiz in recentQuizzes" :key="quiz.id" class="quiz-item">
          <div class="quiz-name">{{ quiz.lesson }}</div>
          <div class="quiz-score">{{ quiz.score }}/{{ quiz.total }}</div>
          <div class="quiz-date">{{ quiz.date }}</div>
        </div>
      </div>
    </div>

    <div class="section">
      <h2>学习日历</h2>
      <div class="calendar">
        <div v-for="day in recentDays" :key="day.date" :class="['day', { active: day.studied }]">
          {{ day.label }}
        </div>
      </div>
    </div>

    <div class="section">
      <button class="btn-danger" @click="resetProgress">重置进度</button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAppStore } from '../stores/app'
import { useProgressStore } from '../stores/progress'

const appStore = useAppStore()
const progressStore = useProgressStore()

const overallProgress = computed(() => {
  if (appStore.totalKnowledgePoints === 0) return 0
  return Math.round((progressStore.learnedCount / appStore.totalKnowledgePoints) * 100)
})

const recentQuizzes = computed(() => {
  return Object.entries(progressStore.quizScores)
    .map(([id, data]) => ({
      id,
      lesson: id.replace('lesson', '第') + '课',
      score: data.score,
      total: data.total,
      date: new Date(data.date).toLocaleDateString()
    }))
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5)
})

const recentDays = computed(() => {
  const days = []
  const today = new Date()
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().split('T')[0]
    days.push({
      date: dateStr,
      label: date.getDate(),
      studied: progressStore.studyDays.includes(dateStr)
    })
  }
  return days
})

function getUnitProgress(unit) {
  const total = unit.chapters.reduce((sum, ch) => sum + ch.knowledgePoints.length, 0)
  if (total === 0) return 0
  const learned = unit.chapters.reduce((sum, ch) => {
    return sum + ch.knowledgePoints.filter(kp => progressStore.learnedPoints.includes(kp.id)).length
  }, 0)
  return Math.round((learned / total) * 100)
}

function resetProgress() {
  if (confirm('确定要重置所有学习进度吗？此操作不可撤销。')) {
    localStorage.clear()
    location.reload()
  }
}
</script>

<style scoped>
.stats {
  padding: 16px;
  max-width: 800px;
  margin: 0 auto;
}

.header h1 {
  font-size: 24px;
  margin-bottom: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 24px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.stat-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #4F46E5;
}

.stat-label {
  font-size: 14px;
  color: #6B7280;
  margin-top: 4px;
}

.section {
  margin-bottom: 24px;
}

.section h2 {
  font-size: 18px;
  margin-bottom: 12px;
}

.progress-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.progress-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.progress-detail {
  font-size: 14px;
  color: #6B7280;
  margin-top: 8px;
}

.unit-progress {
  background: white;
  border-radius: 12px;
  padding: 12px 16px;
  margin-bottom: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.unit-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.unit-name {
  font-size: 14px;
}

.unit-percent {
  font-size: 14px;
  color: #4F46E5;
  font-weight: 600;
}

.empty-state {
  text-align: center;
  padding: 20px;
  color: #6B7280;
}

.quiz-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.quiz-item {
  background: white;
  border-radius: 12px;
  padding: 12px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.quiz-name {
  font-weight: 600;
}

.quiz-score {
  color: #4F46E5;
  font-weight: 600;
}

.quiz-date {
  font-size: 14px;
  color: #6B7280;
}

.calendar {
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.day {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #F3F4F6;
  font-size: 14px;
}

.day.active {
  background: #4F46E5;
  color: white;
}

.btn-danger {
  background: #EF4444;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
  width: 100%;
}
</style>
