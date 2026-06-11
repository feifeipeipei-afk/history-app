<template>
  <div class="learn">
    <header class="header">
      <button class="back-btn" @click="$router.back()">←</button>
      <h1>{{ currentUnit?.title || '学习' }}</h1>
    </header>

    <div v-if="appStore.loading" class="loading">加载中...</div>
    
    <div v-else-if="currentUnit" class="content">
      <!-- 章节选择 -->
      <div class="chapter-tabs">
        <button 
          v-for="ch in currentUnit.chapters" 
          :key="ch.id"
          :class="['tab', { active: currentChapter?.id === ch.id }]"
          @click="currentChapter = ch"
        >
          {{ ch.title.replace(/第\d+课\s*/, '') }}
        </button>
      </div>

      <!-- 知识点列表 -->
      <div v-if="currentChapter" class="kp-list">
        <div 
          v-for="kp in currentChapter.knowledgePoints" 
          :key="kp.id"
          class="kp-card"
          :class="{ learned: progressStore.learnedPoints.includes(kp.id) }"
        >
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
              <span 
                v-for="tag in kp.tags" 
                :key="tag" 
                class="tag"
                :class="getTagClass(tag)"
              >
                {{ tag }}
              </span>
            </div>
          </div>
          
          <div class="kp-content">
            <div v-for="(line, idx) in kp.content.slice(0, showFull[kp.id] ? undefined : 5)" :key="idx" class="content-line">
              {{ line }}
            </div>
            <button 
              v-if="kp.content.length > 5" 
              class="toggle-btn"
              @click="toggleShowFull(kp.id)"
            >
              {{ showFull[kp.id] ? '收起' : '展开全部' }}
            </button>
          </div>

          <div v-if="kp.keyFacts.length > 0" class="key-facts">
            <div class="key-facts-title">📌 重点掌握</div>
            <div v-for="fact in kp.keyFacts" :key="fact" class="fact">
              {{ fact }}
            </div>
          </div>

          <div class="kp-actions">
            <button 
              class="btn-learned"
              :class="{ active: progressStore.learnedPoints.includes(kp.id) }"
              @click="progressStore.markLearned(kp.id)"
            >
              {{ progressStore.learnedPoints.includes(kp.id) ? '✓ 已掌握' : '标记已掌握' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 单元选择（如果没有指定unitId） -->
    <div v-else class="unit-select">
      <div 
        v-for="unit in appStore.units" 
        :key="unit.id"
        class="unit-option"
        @click="selectUnit(unit)"
      >
        <div class="unit-name">{{ unit.title }}</div>
        <div class="unit-count">{{ unit.chapters.length }}章</div>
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

const currentUnit = ref(null)
const currentChapter = ref(null)
const showFull = ref({})

const unitId = computed(() => route.params.unitId)

watch(unitId, (newId) => {
  if (newId && appStore.units.length > 0) {
    currentUnit.value = appStore.units.find(u => u.id === newId)
    if (currentUnit.value && currentUnit.value.chapters.length > 0) {
      currentChapter.value = currentUnit.value.chapters[0]
    }
  }
})

onMounted(() => {
  if (unitId.value && appStore.units.length > 0) {
    currentUnit.value = appStore.units.find(u => u.id === unitId.value)
    if (currentUnit.value && currentUnit.value.chapters.length > 0) {
      currentChapter.value = currentUnit.value.chapters[0]
    }
  }
})

function selectUnit(unit) {
  router.push(`/learn/${unit.id}`)
}

function toggleShowFull(kpId) {
  showFull.value[kpId] = !showFull.value[kpId]
}

function getTagClass(tag) {
  if (tag.includes('必考') || tag.includes('重要')) return 'tag-important'
  if (tag.includes('名师') || tag.includes('点拨')) return 'tag-tip'
  return 'tag-default'
}
</script>

<style scoped>
.learn {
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

.header h1 {
  font-size: 20px;
}

.loading {
  text-align: center;
  padding: 40px;
  color: #6B7280;
}

.chapter-tabs {
  display: flex;
  overflow-x: auto;
  gap: 8px;
  margin-bottom: 20px;
  padding-bottom: 8px;
}

.tab {
  padding: 8px 16px;
  border: 1px solid #D1D5DB;
  border-radius: 20px;
  background: white;
  white-space: nowrap;
  cursor: pointer;
  font-size: 14px;
}

.tab.active {
  background: #4F46E5;
  color: white;
  border-color: #4F46E5;
}

.kp-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  border-left: 4px solid #E5E7EB;
}

.kp-card.learned {
  border-left-color: #10B981;
}

.kp-header h3 {
  font-size: 16px;
  margin-bottom: 8px;
}

.kp-title-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.kp-title-row h3 {
  margin-bottom: 0;
}

.favorite-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  padding: 0 4px;
  opacity: 0.5;
  transition: opacity 0.2s;
  flex-shrink: 0;
}

.favorite-btn.active {
  opacity: 1;
}

.favorite-btn:hover {
  opacity: 0.8;
}

.kp-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 12px;
}

.tag {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.tag-default {
  background: #F3F4F6;
  color: #374151;
}

.tag-important {
  background: #FEF3C7;
  color: #92400E;
}

.tag-tip {
  background: #DBEAFE;
  color: #1E40AF;
}

.kp-content {
  margin-bottom: 12px;
}

.content-line {
  font-size: 14px;
  line-height: 1.8;
  color: #374151;
  padding: 2px 0;
}

.toggle-btn {
  background: none;
  border: none;
  color: #4F46E5;
  cursor: pointer;
  font-size: 14px;
  margin-top: 8px;
}

.key-facts {
  background: #FEF3C7;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 12px;
}

.key-facts-title {
  font-weight: 600;
  margin-bottom: 8px;
  font-size: 14px;
}

.fact {
  font-size: 14px;
  line-height: 1.6;
  color: #92400E;
}

.kp-actions {
  display: flex;
  justify-content: flex-end;
}

.btn-learned {
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid #D1D5DB;
  background: white;
  cursor: pointer;
  font-size: 14px;
}

.btn-learned.active {
  background: #10B981;
  color: white;
  border-color: #10B981;
}

.unit-select {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.unit-option {
  background: white;
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.unit-name {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 4px;
}

.unit-count {
  font-size: 14px;
  color: #6B7280;
}
</style>
