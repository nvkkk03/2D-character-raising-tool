<template>
  <div class="priority-selector">
    <!-- 可选词条池 -->
    <div class="available-stats">
      <div class="section-title">可选词条</div>
      <div class="stat-list">
        <div 
          v-for="stat in availableStats" 
          :key="stat.type"
          class="stat-item"
          @click="addStat(stat)"
        >
          {{ stat.name }}
          <span class="add-icon">+</span>
        </div>
      </div>
    </div>
    
    <!-- 已选优先级列表 -->
    <div class="selected-stats">
      <div class="section-title">优先级排序（从高到低）</div>
      <div v-if="selectedStats.length === 0" class="empty-hint">
        点击左侧词条添加到优先级列表
      </div>
      <draggable
        v-else
        v-model="selectedStats"
        item-key="id"
        class="selected-list"
        handle=".drag-handle"
      >
        <template #item="{ element, index }">
          <div class="priority-item">
            <span class="drag-handle">⋮⋮</span>
            <span class="priority-number">{{ index + 1 }}</span>
            <span class="stat-name">{{ element.name }}</span>
            <button 
              class="btn-remove" 
              @click="removeStat(index)"
              title="删除"
            >
              ×
            </button>
          </div>
        </template>
      </draggable>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import draggable from 'vuedraggable'
import type { PriorityGroup } from '@/types'

interface StatItem {
  id: string
  name: string
  type: string
}

interface Props {
  availableStats: Array<{ type: string; name: string }>
  modelValue: PriorityGroup<string>[]
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: PriorityGroup<string>[]]
}>()

// 已选词条列表
const selectedStats = ref<StatItem[]>([])

// 初始化已选词条
const initSelectedStats = () => {
  const stats: StatItem[] = []
  props.modelValue.forEach((group) => {
    group.stats.forEach((type) => {
      const stat = props.availableStats.find(s => s.type === type)
      if (stat) {
        stats.push({
          id: `${type}-${Date.now()}-${Math.random()}`,
          name: stat.name,
          type
        })
      }
    })
  })
  selectedStats.value = stats
}

// 初始化
initSelectedStats()

// 监听 props 变化
watch(
  () => props.modelValue,
  () => {
    initSelectedStats()
  },
  { deep: true }
)

// 添加词条
const addStat = (stat: { type: string; name: string }) => {
  // 检查是否已存在
  const exists = selectedStats.value.some(s => s.type === stat.type)
  if (exists) {
    return
  }
  
  selectedStats.value.push({
    id: `${stat.type}-${Date.now()}-${Math.random()}`,
    name: stat.name,
    type: stat.type
  })
}

// 删除词条
const removeStat = (index: number) => {
  selectedStats.value.splice(index, 1)
}

// 监听选中列表变化并同步到父组件
watch(
  selectedStats,
  (newStats) => {
    // 转换为 PriorityGroup 格式，每个词条一个独立的优先级
    const priorityGroups: PriorityGroup<string>[] = newStats.map((stat, index) => ({
      priority: index + 1,
      stats: [stat.type]
    }))
    emit('update:modelValue', priorityGroups)
  },
  { deep: true }
)
</script>

<style scoped>
.priority-selector {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  min-height: 300px;
}

.section-title {
  font-size: 13px;
  color: #888;
  margin-bottom: 8px;
  padding: 0 4px;
}

.available-stats,
.selected-stats {
  display: flex;
  flex-direction: column;
}

.stat-list {
  background-color: #1e1e1e;
  border: 1px solid #444;
  border-radius: 6px;
  padding: 8px;
  min-height: 250px;
  max-height: 400px;
  overflow-y: auto;
}

.stat-item {
  background-color: #353535;
  padding: 8px 12px;
  margin-bottom: 6px;
  border-radius: 4px;
  cursor: pointer;
  user-select: none;
  transition: all 0.2s ease;
  font-size: 13px;
  color: #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stat-item:hover {
  background-color: #404040;
}

.add-icon {
  font-size: 16px;
  font-weight: bold;
  opacity: 0.5;
}

.stat-item:hover .add-icon {
  opacity: 1;
  color: #4a9eff;
}

.selected-list {
  background-color: #1e1e1e;
  border: 1px solid #444;
  border-radius: 6px;
  padding: 8px;
  min-height: 250px;
  max-height: 400px;
  overflow-y: auto;
}

.priority-item {
  background-color: #2a4a6a;
  padding: 10px 12px;
  margin-bottom: 6px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: all 0.2s ease;
}

.priority-item:hover {
  background-color: #355a7a;
}

.drag-handle {
  cursor: move;
  color: #888;
  font-size: 14px;
  user-select: none;
}

.priority-number {
  color: #4a9eff;
  font-weight: 600;
  font-size: 14px;
  min-width: 20px;
}

.stat-name {
  flex: 1;
  color: #e0e0e0;
  font-size: 13px;
}

.btn-remove {
  background: none;
  color: #888;
  font-size: 20px;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-remove:hover {
  color: #ff4444;
}

.empty-hint {
  color: #666;
  text-align: center;
  padding: 60px 20px;
  font-size: 14px;
  background-color: #1e1e1e;
  border: 1px solid #444;
  border-radius: 6px;
}
</style>