<template>
  <div class="review">
    <header class="header">
      <h1>📝 错题复习</h1>
    </header>

    <div v-if="progressStore.wrongAnswers.length === 0" class="empty-state">
      <div class="empty-icon">🎉</div>
      <div class="empty-text">暂无错题</div>
      <div class="empty-hint">继续保持，去测试中挑战吧！</div>
      <button class="btn-primary" @click="$router.push('/quiz')">去测试</button>
    </div>

    <div v-else>
      <div class="filter-bar">
        <button 
          :class="['filter-btn', { active: filter === 'all' }]"
          @click="filter = 'all'"
        >
          全部 ({{ progressStore.wrongAnswers.length }})
        </button>
        <button 
          :class="['filter-btn', { active: filter === 'today' }]"
          @click="filter = 'today'"
        >
          今日
        </button>
      </div>

      <div class="wrong-list">
        <div 
          v-for="item in filteredItems" 
          :key="item.id"
          class="wrong-card"
        >
          <div class="wrong-type-badge" :class="item.type || 'fill'">
            {{ item.type === 'choice' ? '选择题' : '填空题' }}
          </div>
          <div class="wrong-question">{{ item.question }}</div>
          <div v-if="item.type === 'choice' && item.options" class="wrong-options">
            <div v-for="opt in item.options" :key="opt" class="mini-option">{{ opt }}</div>
          </div>
          <div class="wrong-answer">
            <span class="label">你的答案:</span>
            <span class="value wrong">{{ item.userAnswer }}</span>
          </div>
          <div class="correct-answer">
            <span class="label">正确答案:</span>
            <span class="value correct">{{ item.answer }}</span>
          </div>
          <div v-if="item.explanation" class="explanation-section">
            <span class="label">解析:</span> {{ item.explanation }}
          </div>
          <div class="wrong-actions">
            <button class="btn-remove" @click="removeItem(item.id)">已掌握，移除</button>
          </div>
        </div>
      </div>

      <div class="review-footer">
        <button class="btn-primary" @click="startReview">开始复习测试</button>
      </div>
    </div>

    <!-- 复习测试模式 -->
    <div v-if="reviewMode" class="review-quiz">
      <div class="review-overlay">
        <div class="review-card">
          <div class="review-progress">{{ reviewIndex + 1 }} / {{ reviewQuestions.length }}</div>
          <div class="review-question">{{ currentReviewQuestion?.question }}</div>
          <div class="review-options">
            <button 
              v-for="opt in currentReviewQuestion?.options" 
              :key="opt"
              :class="['review-option-btn', { 
                selected: reviewAnswer === opt.charAt(0),
                correct: reviewShowResult && opt.charAt(0) === currentReviewQuestion?.answer,
                wrong: reviewShowResult && reviewAnswer === opt.charAt(0) && opt.charAt(0) !== currentReviewQuestion?.answer
              }]"
              @click="selectReviewOption(opt.charAt(0))"
              :disabled="reviewShowResult"
            >
              {{ opt }}
            </button>
          </div>
          <div v-if="reviewShowResult" class="review-result">
            <div :class="['result-status', reviewIsCorrect ? 'correct' : 'wrong']">
              {{ reviewIsCorrect ? '✓ 正确！' : '✗ 答案：' + currentReviewQuestion?.answer }}
            </div>
            <div v-if="currentReviewQuestion?.explanation" class="review-explanation">
              📖 {{ currentReviewQuestion.explanation }}
            </div>
          </div>
          <div class="review-actions">
            <button v-if="!reviewShowResult" class="btn-primary" @click="checkReviewAnswer" :disabled="!reviewAnswer">提交</button>
            <button v-else class="btn-primary" @click="nextReviewQuestion">
              {{ reviewIndex < reviewQuestions.length - 1 ? '下一题' : '完成' }}
            </button>
            <button class="btn-secondary" @click="reviewMode = false">退出</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useProgressStore } from '../stores/progress'

const progressStore = useProgressStore()
const filter = ref('all')

const reviewMode = ref(false)
const reviewQuestions = ref([])
const reviewIndex = ref(0)
const reviewAnswer = ref('')
const reviewShowResult = ref(false)
const reviewIsCorrect = ref(false)

const filteredItems = computed(() => {
  if (filter.value === 'today') {
    const today = new Date().toISOString().split('T')[0]
    return progressStore.wrongAnswers.filter(q => q.timestamp?.startsWith(today))
  }
  return progressStore.wrongAnswers
})

const currentReviewQuestion = computed(() => reviewQuestions.value[reviewIndex.value])

function removeItem(id) {
  progressStore.removeWrongAnswer(id)
}

function startReview() {
  reviewQuestions.value = [...progressStore.wrongAnswers].sort(() => Math.random() - 0.5)
  reviewIndex.value = 0
  reviewAnswer.value = ''
  reviewShowResult.value = false
  reviewMode.value = true
}

function selectReviewOption(opt) {
  if (reviewShowResult.value) return
  reviewAnswer.value = opt
}

function checkReviewAnswer() {
  if (!reviewAnswer.value) return
  reviewShowResult.value = true
  reviewIsCorrect.value = reviewAnswer.value === currentReviewQuestion.value.answer
}

function nextReviewQuestion() {
  if (reviewIndex.value < reviewQuestions.value.length - 1) {
    reviewIndex.value++
    reviewAnswer.value = ''
    reviewShowResult.value = false
  } else {
    reviewMode.value = false
  }
}
</script>

<style scoped>
.review {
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

.filter-bar {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.filter-btn {
  padding: 8px 16px;
  border: 1px solid #D1D5DB;
  border-radius: 20px;
  background: white;
  cursor: pointer;
}

.filter-btn.active {
  background: #4F46E5;
  color: white;
  border-color: #4F46E5;
}

.wrong-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.wrong-type-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 600;
  margin-bottom: 8px;
}

.wrong-type-badge.choice {
  background: #DBEAFE;
  color: #1E40AF;
}

.wrong-type-badge.fill {
  background: #FEF3C7;
  color: #92400E;
}

.wrong-options {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}

.mini-option {
  font-size: 12px;
  padding: 4px 8px;
  background: #F3F4F6;
  border-radius: 6px;
}

.wrong-question {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
}

.wrong-answer, .correct-answer {
  font-size: 14px;
  margin-bottom: 8px;
}

.explanation-section {
  font-size: 14px;
  color: #374151;
  margin-top: 8px;
  padding: 8px;
  background: #F0F9FF;
  border-radius: 6px;
  border-left: 3px solid #3B82F6;
}

.label {
  color: #6B7280;
}

.value.wrong {
  color: #991B1B;
}

.value.correct {
  color: #065F46;
}

.wrong-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}

.btn-remove {
  padding: 6px 12px;
  border: 1px solid #D1D5DB;
  border-radius: 6px;
  background: white;
  cursor: pointer;
  font-size: 14px;
}

.btn-remove:hover {
  background: #F3F4F6;
}

.review-footer {
  text-align: center;
  margin-top: 24px;
}

.review-quiz {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
}

.review-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.review-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  width: 100%;
  max-width: 400px;
}

.review-progress {
  text-align: center;
  color: #6B7280;
  margin-bottom: 16px;
}

.review-question {
  font-size: 18px;
  line-height: 1.6;
  margin-bottom: 20px;
}

.review-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}

.review-option-btn {
  padding: 14px 16px;
  border: 2px solid #E5E7EB;
  border-radius: 10px;
  background: white;
  cursor: pointer;
  font-size: 15px;
  text-align: left;
  transition: all 0.2s;
}

.review-option-btn:hover:not(:disabled) {
  border-color: #4F46E5;
  background: #F5F3FF;
}

.review-option-btn.selected {
  border-color: #4F46E5;
  background: #EEF2FF;
}

.review-option-btn.correct {
  border-color: #10B981;
  background: #D1FAE5;
  color: #065F46;
}

.review-option-btn.wrong {
  border-color: #EF4444;
  background: #FEE2E2;
  color: #991B1B;
}

.review-result {
  margin-bottom: 16px;
}

.review-explanation {
  margin-top: 12px;
  padding: 10px;
  background: #F0F9FF;
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.6;
  color: #374151;
  border-left: 3px solid #3B82F6;
}

.review-actions {
  display: flex;
  gap: 12px;
}

.btn-secondary {
  background: #6B7280;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
}
</style>
