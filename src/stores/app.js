import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAppStore = defineStore('app', () => {
  const textbook = ref(null)
  const loading = ref(true)
  const error = ref(null)

  async function loadData() {
    try {
      loading.value = true
      const response = await fetch('./data/textbook.json')
      textbook.value = await response.json()
      loading.value = false
    } catch (err) {
      error.value = err.message
      loading.value = false
    }
  }

  const units = computed(() => {
    if (!textbook.value) return []
    return textbook.value.learning.units
  })

  const totalKnowledgePoints = computed(() => {
    if (!textbook.value) return 0
    return textbook.value.stats.knowledgePoints
  })

  const quizLessons = computed(() => {
    if (!textbook.value) return []
    return textbook.value.quiz.lessons
  })

  const reviewSections = computed(() => {
    if (!textbook.value) return []
    return textbook.value.review.sections
  })

  return {
    textbook,
    loading,
    error,
    loadData,
    units,
    totalKnowledgePoints,
    quizLessons,
    reviewSections
  }
})
