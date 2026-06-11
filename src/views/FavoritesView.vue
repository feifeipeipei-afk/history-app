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
