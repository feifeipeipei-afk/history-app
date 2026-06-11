<template>
  <div class="app">
    <router-view />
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
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useAppStore } from './stores/app'
import { useProgressStore } from './stores/progress'

const appStore = useAppStore()
const progressStore = useProgressStore()

onMounted(() => {
  appStore.loadData()
})
</script>

<style scoped>
.app {
  min-height: 100vh;
  padding-bottom: 60px;
}

.tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  display: flex;
  border-top: 1px solid #E5E7EB;
  padding: 8px 0;
  z-index: 100;
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-decoration: none;
  color: #6B7280;
  font-size: 12px;
  padding: 4px 0;
}

.tab-item.active {
  color: #4F46E5;
}

.tab-icon {
  font-size: 20px;
  margin-bottom: 2px;
}

.tab-label {
  font-size: 11px;
}
</style>
