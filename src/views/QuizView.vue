<template>
  <div class="quiz">
    <header class="header">
      <button class="back-btn" @click="$router.back()">&#8592;</button>
      <h1>{{ currentLesson ? currentLesson.title : '测试' }}</h1>
    </header>

    <div v-if="!currentLesson" class="lesson-select">
      <div 
        v-for="lesson in appStore.quizLessons" 
        :key="lesson.id"
        class="lesson-card"
        @click="startQuiz(lesson)"
      >
        <div class="lesson-title">{{ lesson.title }}</div>
        <div class="lesson-info">{{ lesson.questionCount }}题</div>
        <div v-if="progressStore.quizScores[lesson.id]" class="lesson-score">
          上次得分: {{ progressStore.quizScores[lesson.id].score }}/{{ progressStore.quizScores[lesson.id].total }}
        </div>
      </div>
    </div>

    <div v-else-if="!quizComplete" class="quiz-content">
      <div class="progress-info">
        <span>{{ currentIndex + 1 }} / {{ questions.length }}</span>
        <div class="progress-bar">
          <div class="progress-bar-fill" :style="{ width: progress + '%' }"></div>
        </div>
      </div>

      <div class="question-card">
        <div v-if="currentQuestion.isReinforcement" class="reinforcement-badge">
          🔄 错题强化
        </div>
        <div class="question-type-badge" :class="currentQuestion.type">
          {{ currentQuestion.type === 'choice' ? '选择题' : '填空题' }}
        </div>
        <div class="question-text">{{ currentQuestion.question }}</div>
        
        <div v-if="currentQuestion.type === 'choice'" class="choice-options">
          <button 
            v-for="opt in currentQuestion.options" 
            :key="opt"
            :class="['option-btn', { 
              selected: userAnswer === opt.charAt(0),
              correct: showResult && opt.charAt(0) === currentQuestion.answer,
              wrong: showResult && userAnswer === opt.charAt(0) && opt.charAt(0) !== currentQuestion.answer
            }]"
            @click="selectOption(opt.charAt(0))"
            :disabled="showResult"
          >
            {{ opt }}
          </button>
        </div>

        <div v-else class="answer-input">
          <input 
            v-model="userAnswer" 
            type="text" 
            placeholder="输入答案..."
            @keyup.enter="checkAnswer"
            :disabled="showResult"
          />
          <div class="fill-hint">多个答案用分号(；)分隔</div>
        </div>

        <div v-if="showResult" class="result">
          <div :class="['result-status', isCorrect ? 'correct' : 'wrong']">
            {{ isCorrect ? '回答正确！' : '正确答案：' + currentQuestion.answer }}
          </div>
          <div v-if="currentQuestion.explanation" class="explanation-card">
            <div class="explanation-title">📖 解析</div>
            <div class="explanation-text">{{ currentQuestion.explanation }}</div>
          </div>
        </div>

        <div class="quiz-actions">
          <button v-if="!showResult" class="btn-primary" @click="checkAnswer" :disabled="!canSubmit">提交</button>
          <button v-else class="btn-primary" @click="nextQuestion">
            {{ currentIndex < questions.length - 1 ? '下一题' : '查看结果' }}
          </button>
        </div>
      </div>
    </div>

    <div v-else class="result-screen">
      <div class="result-card">
        <div class="result-title">测试完成！</div>
        <div class="result-score">{{ score }} / {{ questions.length }}</div>
        <div class="result-detail">
          正确率: {{ Math.round((score / questions.length) * 100) }}%
        </div>
        
        <div v-if="wrongList.length > 0" class="wrong-list">
          <h3>错题回顾</h3>
          <div v-for="q in wrongList" :key="q.id" class="wrong-item">
            <div class="wrong-question">{{ q.question }}</div>
            <div class="wrong-answer">你的答案: {{ q.userAnswer }}</div>
            <div class="correct-answer">正确答案: {{ q.answer }}</div>
            <div v-if="q.explanation" class="wrong-explanation">
              <span class="label">解析:</span> {{ q.explanation }}
            </div>
          </div>
        </div>

        <div class="result-actions">
          <button class="btn-primary" @click="retryQuiz">重新测试</button>
          <button class="btn-secondary" @click="backToList">返回列表</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '../stores/app'
import { useProgressStore } from '../stores/progress'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const progressStore = useProgressStore()

const currentLesson = ref(null)
const questions = ref([])
const currentIndex = ref(0)
const userAnswer = ref('')
const showResult = ref(false)
const isCorrect = ref(false)
const score = ref(0)
const wrongList = ref([])
const quizComplete = ref(false)

const lessonId = computed(() => route.params.lessonId)

watch(lessonId, (newId) => {
  if (newId && appStore.quizLessons.length > 0) {
    const lesson = appStore.quizLessons.find(l => l.id === newId)
    if (lesson) startQuiz(lesson)
  }
})

onMounted(() => {
  if (lessonId.value && appStore.quizLessons.length > 0) {
    const lesson = appStore.quizLessons.find(l => l.id === lessonId.value)
    if (lesson) startQuiz(lesson)
  }
})

const currentQuestion = computed(() => questions.value[currentIndex.value])
const progress = computed(() => ((currentIndex.value + 1) / questions.value.length) * 100)
const canSubmit = computed(() => {
  if (!currentQuestion.value) return false
  if (currentQuestion.value.type === 'choice') return userAnswer.value !== ''
  return userAnswer.value.trim() !== ''
})

function startQuiz(lesson) {
  currentLesson.value = lesson
  const normalQuestions = [...lesson.questions].sort(() => Math.random() - 0.5)
  const reinforcement = progressStore.getReinforcementQuestions(lesson.id)
  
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

function selectOption(opt) {
  if (showResult.value) return
  userAnswer.value = opt
}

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

function nextQuestion() {
  if (currentIndex.value < questions.value.length - 1) {
    currentIndex.value++
    userAnswer.value = ''
    showResult.value = false
  } else {
    quizComplete.value = true
    progressStore.addQuizScore(currentLesson.value.id, score.value, questions.value.length)
  }
}

function retryQuiz() {
  startQuiz(currentLesson.value)
}

function backToList() {
  currentLesson.value = null
  quizComplete.value = false
}
</script>

<style scoped>
.quiz {
  padding: 16px;
  max-width: 800px;
  margin: 0 auto;
}

.header {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.back-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  margin-right: 12px;
}

.lesson-select {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.lesson-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  transition: transform 0.2s;
}

.lesson-card:hover {
  transform: translateY(-2px);
}

.lesson-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 4px;
}

.lesson-info {
  font-size: 14px;
  color: #6B7280;
}

.lesson-score {
  font-size: 14px;
  color: #4F46E5;
  margin-top: 4px;
}

.progress-info {
  margin-bottom: 20px;
}

.question-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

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

.question-type-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 12px;
}

.question-type-badge.choice {
  background: #DBEAFE;
  color: #1E40AF;
}

.question-type-badge.fill {
  background: #FEF3C7;
  color: #92400E;
}

.question-text {
  font-size: 18px;
  line-height: 1.6;
  margin-bottom: 20px;
}

.choice-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}

.option-btn {
  padding: 14px 16px;
  border: 2px solid #E5E7EB;
  border-radius: 10px;
  background: white;
  cursor: pointer;
  font-size: 15px;
  text-align: left;
  transition: all 0.2s;
}

.option-btn:hover:not(:disabled) {
  border-color: #4F46E5;
  background: #F5F3FF;
}

.option-btn.selected {
  border-color: #4F46E5;
  background: #EEF2FF;
}

.option-btn.correct {
  border-color: #10B981;
  background: #D1FAE5;
  color: #065F46;
}

.option-btn.wrong {
  border-color: #EF4444;
  background: #FEE2E2;
  color: #991B1B;
}

.answer-input {
  margin-bottom: 16px;
}

.answer-input input {
  width: 100%;
  padding: 12px;
  border: 2px solid #E5E7EB;
  border-radius: 8px;
  font-size: 16px;
  box-sizing: border-box;
}

.answer-input input:focus {
  outline: none;
  border-color: #4F46E5;
}

.answer-input input:disabled {
  background: #F9FAFB;
}

.fill-hint {
  font-size: 12px;
  color: #9CA3AF;
  margin-top: 6px;
}

.result {
  margin-bottom: 16px;
}

.result-status {
  padding: 12px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
}

.correct {
  background: #D1FAE5;
  color: #065F46;
}

.wrong {
  background: #FEE2E2;
  color: #991B1B;
}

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

.quiz-actions {
  display: flex;
  justify-content: flex-end;
}

.result-screen {
  text-align: center;
  padding: 40px 0;
}

.result-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.result-title {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 16px;
}

.result-score {
  font-size: 48px;
  font-weight: bold;
  color: #4F46E5;
  margin-bottom: 8px;
}

.result-detail {
  font-size: 18px;
  color: #6B7280;
  margin-bottom: 24px;
}

.wrong-list {
  text-align: left;
  margin: 24px 0;
}

.wrong-list h3 {
  margin-bottom: 12px;
}

.wrong-item {
  background: #FEF2F2;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 8px;
}

.wrong-question {
  font-size: 14px;
  margin-bottom: 4px;
}

.wrong-answer {
  font-size: 14px;
  color: #991B1B;
}

.correct-answer {
  font-size: 14px;
  color: #065F46;
}

.wrong-explanation {
  font-size: 14px;
  color: #374151;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid #E5E7EB;
}

.result-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}
</style>
