import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useProgressStore = defineStore('progress', () => {
  const learnedPoints = ref(JSON.parse(localStorage.getItem('learnedPoints') || '[]'))
  const quizScores = ref(JSON.parse(localStorage.getItem('quizScores') || '{}'))
  const wrongAnswers = ref(JSON.parse(localStorage.getItem('wrongAnswers') || '[]'))
  const studyDays = ref(JSON.parse(localStorage.getItem('studyDays') || '[]'))
  const favorites = ref(JSON.parse(localStorage.getItem('favorites') || '[]'))
  const reinforcementQueue = ref(JSON.parse(localStorage.getItem('reinforcementQueue') || '[]'))
  const reinforcementCorrectCount = ref(JSON.parse(localStorage.getItem('reinforcementCorrectCount') || '{}'))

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

  function markLearned(pointId) {
    if (!learnedPoints.value.includes(pointId)) {
      learnedPoints.value.push(pointId)
      saveProgress()
    }
  }

  function addQuizScore(lessonId, score, total) {
    quizScores.value[lessonId] = { score, total, date: new Date().toISOString() }
    
    const today = new Date().toISOString().split('T')[0]
    if (!studyDays.value.includes(today)) {
      studyDays.value.push(today)
    }
    saveProgress()
  }

  function addWrongAnswer(question) {
    wrongAnswers.value.push({
      ...question,
      timestamp: new Date().toISOString()
    })
    saveProgress()
  }

  function removeWrongAnswer(questionId) {
    wrongAnswers.value = wrongAnswers.value.filter(q => q.id !== questionId)
    saveProgress()
  }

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

  function saveProgress() {
    localStorage.setItem('learnedPoints', JSON.stringify(learnedPoints.value))
    localStorage.setItem('quizScores', JSON.stringify(quizScores.value))
    localStorage.setItem('wrongAnswers', JSON.stringify(wrongAnswers.value))
    localStorage.setItem('studyDays', JSON.stringify(studyDays.value))
    localStorage.setItem('favorites', JSON.stringify(favorites.value))
    localStorage.setItem('reinforcementQueue', JSON.stringify(reinforcementQueue.value))
    localStorage.setItem('reinforcementCorrectCount', JSON.stringify(reinforcementCorrectCount.value))
  }

  const learnedCount = computed(() => learnedPoints.value.length)
  const totalScore = computed(() => {
    const scores = Object.values(quizScores.value)
    if (scores.length === 0) return 0
    return scores.reduce((sum, s) => sum + s.score, 0)
  })
  const wrongCount = computed(() => wrongAnswers.value.length)
  const favoriteCount = computed(() => favorites.value.length)
  const reinforcementCount = computed(() => reinforcementQueue.value.length)
  const streakDays = computed(() => {
    if (studyDays.value.length === 0) return 0
    const today = new Date().toISOString().split('T')[0]
    const sorted = [...studyDays.value].sort().reverse()
    let streak = 0
    let currentDate = new Date(today)
    
    for (const dateStr of sorted) {
      const date = new Date(dateStr)
      const diff = Math.floor((currentDate - date) / (1000 * 60 * 60 * 24))
      if (diff <= 1) {
        streak++
        currentDate = date
      } else {
        break
      }
    }
    return streak
  })

  return {
    learnedPoints,
    quizScores,
    wrongAnswers,
    studyDays,
    markLearned,
    addQuizScore,
    addWrongAnswer,
    removeWrongAnswer,
    learnedCount,
    totalScore,
    wrongCount,
    streakDays,
    favorites,
    toggleFavorite,
    isFavorite,
    favoriteCount,
    reinforcementQueue,
    addToReinforcement,
    recordReinforcementCorrect,
    removeFromReinforcement,
    getReinforcementQuestions,
    reinforcementCount
  }
})
