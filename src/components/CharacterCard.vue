<template>
  <div 
    class="character-card"
    :class="{ 'has-background': hasBackground }"
    :style="hasBackground ? { backgroundImage: `url(${backgroundImage})` } : {}"
  >
    <div class="card-overlay" :style="hasBackground ? overlayStyle : {}"></div>
    <div class="card-content">
    <div class="card-header">
      <h3 class="character-name">{{ character.characterName }}</h3>
      <div class="card-actions">
        <button class="action-btn edit" @click="$emit('edit')" title="编辑">
          ✏️
        </button>
        <button class="action-btn delete" @click="handleDelete" title="删除">
          🗑️
        </button>
      </div>
    </div>

    <div class="card-body">
      <!-- ZZZ 角色显示 -->
      <template v-if="isZZZ">
        <div class="info-row">
          <span class="label">驱动盘套装:</span>
        </div>
        <div class="sets-list">
          <div 
            v-for="(setId, index) in zzzConfig.equipmentSets" 
            :key="setId"
            class="set-badge"
          >
            <span class="set-order">{{ index + 1 }}</span>
            {{ getSetName(setId) }}
          </div>
        </div>

        <!-- 4号位主词条 -->
        <div v-if="zzzConfig.slot4MainStats.length > 0" class="stats-section">
          <div class="stats-title">4号位主词条</div>
          <div class="priority-groups">
            <div 
              v-for="group in zzzConfig.slot4MainStats" 
              :key="group.priority"
              class="priority-group-display"
            >
              <span class="group-badge">{{ group.priority }}</span>
              <div class="group-stats-inline">
                <span 
                  v-for="(stat, idx) in group.stats" 
                  :key="idx"
                  class="stat-name"
                >
                  {{ getZZZMainStatName(stat) }}<span v-if="idx < group.stats.length - 1"> / </span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 5号位主词条 -->
        <div v-if="zzzConfig.slot5MainStats.length > 0" class="stats-section">
          <div class="stats-title">5号位主词条</div>
          <div class="priority-groups">
            <div 
              v-for="group in zzzConfig.slot5MainStats" 
              :key="group.priority"
              class="priority-group-display"
            >
              <span class="group-badge">{{ group.priority }}</span>
              <div class="group-stats-inline">
                <span 
                  v-for="(stat, idx) in group.stats" 
                  :key="idx"
                  class="stat-name"
                >
                  {{ getZZZMainStatName(stat) }}<span v-if="idx < group.stats.length - 1"> / </span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 6号位主词条 -->
        <div v-if="zzzConfig.slot6MainStats.length > 0" class="stats-section">
          <div class="stats-title">6号位主词条</div>
          <div class="priority-groups">
            <div 
              v-for="group in zzzConfig.slot6MainStats" 
              :key="group.priority"
              class="priority-group-display"
            >
              <span class="group-badge">{{ group.priority }}</span>
              <div class="group-stats-inline">
                <span 
                  v-for="(stat, idx) in group.stats" 
                  :key="idx"
                  class="stat-name"
                >
                  {{ getZZZMainStatName(stat) }}<span v-if="idx < group.stats.length - 1"> / </span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 副词条 -->
        <div v-if="zzzConfig.subStats.length > 0" class="stats-section">
          <div class="stats-title">副词条</div>
          <div class="priority-groups">
            <div 
              v-for="group in zzzConfig.subStats" 
              :key="group.priority"
              class="priority-group-display sub"
            >
              <span class="group-badge sub">{{ group.priority }}</span>
              <div class="group-stats-inline">
                <span 
                  v-for="(stat, idx) in group.stats" 
                  :key="idx"
                  class="stat-name"
                >
                  {{ getZZZSubStatName(stat) }}<span v-if="idx < group.stats.length - 1"> / </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- 异环角色显示 -->
      <template v-else>
        <div class="info-row">
          <span class="label">卡带:</span>
          <span class="value">{{ getSetName(reversalConfig.cassette) }}</span>
        </div>

        <!-- 主词条 -->
        <div v-if="reversalConfig.mainStats.length > 0" class="stats-section">
          <div class="stats-title">空幕主词条</div>
          <div class="priority-groups">
            <div 
              v-for="group in reversalConfig.mainStats" 
              :key="group.priority"
              class="priority-group-display"
            >
              <span class="group-badge">{{ group.priority }}</span>
              <div class="group-stats-inline">
                <span 
                  v-for="(stat, idx) in group.stats" 
                  :key="idx"
                  class="stat-name"
                >
                  {{ getReversalMainStatName(stat) }}<span v-if="idx < group.stats.length - 1"> / </span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 副词条 -->
        <div v-if="reversalConfig.subStats.length > 0" class="stats-section">
          <div class="stats-title">空幕副词条</div>
          <div class="priority-groups">
            <div 
              v-for="group in reversalConfig.subStats" 
              :key="group.priority"
              class="priority-group-display sub"
            >
              <span class="group-badge sub">{{ group.priority }}</span>
              <div class="group-stats-inline">
                <span 
                  v-for="(stat, idx) in group.stats" 
                  :key="idx"
                  class="stat-name"
                >
                  {{ getReversalSubStatName(stat) }}<span v-if="idx < group.stats.length - 1"> / </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>

    <div class="card-footer">
      <span class="timestamp">
        创建于 {{ formatDate(character.createdAt) }}
      </span>
      <span v-if="character.updatedAt !== character.createdAt" class="timestamp">
        更新于 {{ formatDate(character.updatedAt) }}
      </span>
    </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import type { 
  CharacterBuild, 
  ZZZBuildConfig, 
  ReversalBuildConfig,
  ZZZMainStatType,
  ZZZSubStatType,
  ReversalMainStatType,
  ReversalSubStatType
} from '@/types'
import { 
  ZZZMainStatNames, 
  ZZZSubStatNames,
  ReversalMainStatNames,
  ReversalSubStatNames
} from '@/types'
import { getEquipmentSetById } from '@/data/equipmentSets'
import { getCharacterImagePath } from '@/data/characters'
import { useSettingsStore } from '@/stores/settings'

interface Props {
  character: CharacterBuild
}

const props = defineProps<Props>()
const emit = defineEmits<{
  edit: []
  delete: []
}>()

const settingsStore = useSettingsStore()

const isZZZ = computed(() => props.character.gameType === 'zzz')

const zzzConfig = computed(() => 
  isZZZ.value ? props.character.config as ZZZBuildConfig : {} as ZZZBuildConfig
)

const reversalConfig = computed(() => 
  !isZZZ.value ? props.character.config as ReversalBuildConfig : {} as ReversalBuildConfig
)

// 立绘背景
const backgroundImage = ref<string>('')
const hasBackground = ref(false)

onMounted(async () => {
  const imagePath = getCharacterImagePath(props.character.characterName, props.character.gameType)
  const img = new Image()
  img.onload = () => {
    backgroundImage.value = imagePath
    hasBackground.value = true
  }
  img.onerror = () => {
    hasBackground.value = false
  }
  img.src = imagePath
})

// 计算动态透明度
const overlayStyle = computed(() => {
  const opacity = settingsStore.settings.backgroundOpacity
  return {
    background: `linear-gradient(
      to bottom,
      rgba(20, 20, 20, ${opacity * 0.7}) 0%,
      rgba(20, 20, 20, ${opacity * 0.85}) 50%,
      rgba(20, 20, 20, ${opacity * 0.95}) 100%
    )`
  }
})

const getSetName = (setId: string) => {
  const set = getEquipmentSetById(setId)
  return set?.name || setId
}

const getZZZMainStatName = (stat: ZZZMainStatType) => {
  return ZZZMainStatNames[stat] || stat
}

const getZZZSubStatName = (stat: ZZZSubStatType) => {
  return ZZZSubStatNames[stat] || stat
}

const getReversalMainStatName = (stat: ReversalMainStatType) => {
  return ReversalMainStatNames[stat] || stat
}

const getReversalSubStatName = (stat: ReversalSubStatType) => {
  return ReversalSubStatNames[stat] || stat
}

const formatDate = (timestamp: number) => {
  const date = new Date(timestamp)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const handleDelete = () => {
  if (confirm(`确定要删除角色"${props.character.characterName}"吗？`)) {
    emit('delete')
  }
}
</script>

<style scoped>
.character-card {
  background-color: #252525;
  border-radius: 8px;
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  border: 1px solid #333;
  position: relative;
}

.character-card.has-background {
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: scroll;
}

.card-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    to bottom,
    rgba(37, 37, 37, 0.85) 0%,
    rgba(37, 37, 37, 0.9) 50%,
    rgba(37, 37, 37, 0.95) 100%
  );
  z-index: 1;
  transition: background 0.3s ease;
}

.card-content {
  position: relative;
  z-index: 2;
}

.character-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(74, 158, 255, 0.2);
  border-color: #4a9eff;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background-color: rgba(42, 42, 42, 0.8);
  border-bottom: 1px solid #333;
}

.character-name {
  font-size: 18px;
  color: #4a9eff;
  margin: 0;
}

.card-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  background: none;
  font-size: 16px;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background-color 0.2s ease;
  border: none;
  cursor: pointer;
}

.action-btn:hover {
  background-color: #3a3a3a;
}

.card-body {
  padding: 16px;
}

.info-row {
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.label {
  color: #888;
  font-size: 14px;
}

.value {
  color: #e0e0e0;
  font-size: 14px;
  font-weight: 500;
}

.sets-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 16px;
}

.set-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background-color: #2a4a6a;
  padding: 6px 10px;
  border-radius: 12px;
  font-size: 13px;
  color: #e0e0e0;
}

.set-order {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  background-color: #4a9eff;
  color: #fff;
  border-radius: 50%;
  font-size: 10px;
  font-weight: bold;
}

.stats-section {
  margin-bottom: 16px;
}

.stats-section:last-child {
  margin-bottom: 0;
}

.stats-title {
  font-size: 13px;
  color: #888;
  margin-bottom: 8px;
}

.priority-groups {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.priority-group-display {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: #2a4a6a;
  padding: 8px 10px;
  border-radius: 6px;
}

.priority-group-display.sub {
  background-color: #3a3a3a;
}

.group-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  background-color: #4a9eff;
  color: #fff;
  border-radius: 50%;
  font-size: 11px;
  font-weight: bold;
  flex-shrink: 0;
  padding: 0 4px;
}

.group-badge.sub {
  background-color: #666;
}

.group-stats-inline {
  flex: 1;
  font-size: 13px;
  color: #e0e0e0;
  line-height: 1.4;
}

.stat-name {
  color: #e0e0e0;
}

.card-footer {
  padding: 12px 16px;
  background-color: rgba(30, 30, 30, 0.8);
  border-top: 1px solid #333;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.timestamp {
  font-size: 12px;
  color: #666;
}
</style>