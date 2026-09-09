<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <h2>{{ editCharacter ? '编辑' : '添加' }}绝区零角色</h2>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>
      
      <div class="modal-body">
        <!-- 角色名称 -->
        <div class="form-group">
          <label>角色名称</label>
          <div class="autocomplete-wrapper">
            <input 
              v-model="formData.characterName" 
              type="text" 
              placeholder="请输入角色名称"
              @input="handleNameInput"
              @focus="showSuggestions = true"
              @blur="handleBlur"
            />
            <div 
              v-if="showSuggestions && filteredCharacters.length > 0" 
              class="suggestions-list"
            >
              <div 
                v-for="char in filteredCharacters" 
                :key="char"
                class="suggestion-item"
                @mousedown.prevent="selectCharacter(char)"
              >
                {{ char }}
              </div>
            </div>
          </div>
        </div>

        <!-- 驱动盘套装选择（2-3个）-->
        <div class="form-group">
          <label>
            驱动盘套装选择 
            <span class="hint">(请选择 2-3 个套装)</span>
            <span v-if="selectedSets.length > 0" class="count-badge">
              已选 {{ selectedSets.length }}/3
            </span>
          </label>
          <div class="equipment-selector">
            <div 
              v-for="set in availableSets" 
              :key="set.id"
              class="equipment-item"
              :class="{ 
                selected: selectedSets.includes(set.id),
                disabled: !selectedSets.includes(set.id) && selectedSets.length >= 3
              }"
              @click="toggleSet(set.id)"
            >
              <div class="checkbox">
                <span v-if="selectedSets.includes(set.id)">✓</span>
              </div>
              <span class="set-name">{{ set.name }}</span>
              <span v-if="selectedSets.includes(set.id)" class="priority-num">
                {{ selectedSets.indexOf(set.id) + 1 }}
              </span>
            </div>
          </div>
        </div>

        <!-- 主词条配置区域 -->
        <div class="stats-config-section">
          <h3>主词条配置</h3>
          
          <!-- 4号位 -->
          <div class="slot-config">
            <label>4号位主词条优先级</label>
            <StatPrioritySelector
              :available-stats="slot4Stats"
              v-model="slot4Selected"
            />
          </div>

          <!-- 5号位 -->
          <div class="slot-config">
            <label>5号位主词条优先级</label>
            <StatPrioritySelector
              :available-stats="slot5Stats"
              v-model="slot5Selected"
            />
          </div>

          <!-- 6号位 -->
          <div class="slot-config">
            <label>6号位主词条优先级</label>
            <StatPrioritySelector
              :available-stats="slot6Stats"
              v-model="slot6Selected"
            />
          </div>
        </div>

        <!-- 副词条配置 -->
        <div class="stats-config-section">
          <h3>副词条配置</h3>
          <div class="slot-config">
            <label>副词条优先级</label>
            <StatPrioritySelector
              :available-stats="subStats"
              v-model="subSelected"
            />
          </div>
        </div>
      </div>

      <div class="modal-footer">
        <button class="btn btn-cancel" @click="$emit('close')">取消</button>
        <button 
          class="btn btn-primary" 
          @click="handleSubmit"
          :disabled="!canSubmit"
        >
          {{ editCharacter ? '保存' : '创建' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import StatPrioritySelector from './StatPrioritySelector.vue'
import { ZZZ_EQUIPMENT_SETS } from '@/data/equipmentSets'
import { ZZZ_CHARACTERS, filterCharacters } from '@/data/characters'
import { 
  ZZZ_SLOT4_STATS, 
  ZZZ_SLOT5_STATS, 
  ZZZ_SLOT6_STATS,
  ZZZMainStatNames,
  ZZZSubStatNames,
  ZZZMainStatType,
  ZZZSubStatType
} from '@/types'
import type { CharacterBuild, ZZZBuildConfig, PriorityGroup } from '@/types'

interface Props {
  editCharacter?: CharacterBuild
}

const props = defineProps<Props>()
const emit = defineEmits<{
  close: []
  submit: [character: CharacterBuild]
}>()

// 表单数据
const formData = ref({
  characterName: props.editCharacter?.characterName || ''
})

// 角色名称联想
const showSuggestions = ref(false)
const filteredCharacters = computed(() => {
  if (!formData.value.characterName.trim()) return []
  return filterCharacters(ZZZ_CHARACTERS, formData.value.characterName)
})

const handleNameInput = () => {
  showSuggestions.value = true
}

const handleBlur = () => {
  // 延迟隐藏，确保点击事件能触发
  setTimeout(() => {
    showSuggestions.value = false
  }, 200)
}

const selectCharacter = (charName: string) => {
  formData.value.characterName = charName
  showSuggestions.value = false
}

// 可用套装列表
const availableSets = ZZZ_EQUIPMENT_SETS

// 已选套装（2-3个）
const selectedSets = ref<string[]>([])

// 如果是编辑模式，初始化套装选择
if (props.editCharacter && 'equipmentSets' in props.editCharacter.config) {
  selectedSets.value = [...(props.editCharacter.config as ZZZBuildConfig).equipmentSets]
}

// 切换套装选择
const toggleSet = (setId: string) => {
  const index = selectedSets.value.indexOf(setId)
  if (index > -1) {
    // 取消选择
    selectedSets.value.splice(index, 1)
  } else {
    // 添加选择（最多3个）
    if (selectedSets.value.length < 3) {
      selectedSets.value.push(setId)
    }
  }
}

// 4号位主词条
const slot4Stats = computed(() => 
  ZZZ_SLOT4_STATS.map(type => ({
    type,
    name: ZZZMainStatNames[type]
  }))
)

const slot4Selected = ref<PriorityGroup<string>[]>([])

// 5号位主词条
const slot5Stats = computed(() => 
  ZZZ_SLOT5_STATS.map(type => ({
    type,
    name: ZZZMainStatNames[type]
  }))
)

const slot5Selected = ref<PriorityGroup<string>[]>([])

// 6号位主词条
const slot6Stats = computed(() => 
  ZZZ_SLOT6_STATS.map(type => ({
    type,
    name: ZZZMainStatNames[type]
  }))
)

const slot6Selected = ref<PriorityGroup<string>[]>([])

// 副词条
const subStats = computed(() => 
  Object.values(ZZZSubStatType).map(type => ({
    type,
    name: ZZZSubStatNames[type]
  }))
)

const subSelected = ref<PriorityGroup<string>[]>([])

// 如果是编辑模式，初始化已选词条
if (props.editCharacter && 'slot4MainStats' in props.editCharacter.config) {
  const config = props.editCharacter.config as ZZZBuildConfig
  slot4Selected.value = config.slot4MainStats
  slot5Selected.value = config.slot5MainStats
  slot6Selected.value = config.slot6MainStats
  subSelected.value = config.subStats
}

// 验证是否可以提交
const canSubmit = computed(() => {
  return formData.value.characterName.trim() !== '' &&
         selectedSets.value.length >= 2 &&
         selectedSets.value.length <= 3 &&
         (slot4Selected.value.length > 0 || 
          slot5Selected.value.length > 0 || 
          slot6Selected.value.length > 0) &&
         subSelected.value.length > 0
})

// 提交表单
const handleSubmit = () => {
  if (!canSubmit.value) return

  const config: ZZZBuildConfig = {
    equipmentSets: selectedSets.value,
    slot4MainStats: slot4Selected.value.map(g => ({
      priority: g.priority,
      stats: g.stats as ZZZMainStatType[]
    })),
    slot5MainStats: slot5Selected.value.map(g => ({
      priority: g.priority,
      stats: g.stats as ZZZMainStatType[]
    })),
    slot6MainStats: slot6Selected.value.map(g => ({
      priority: g.priority,
      stats: g.stats as ZZZMainStatType[]
    })),
    subStats: subSelected.value.map(g => ({
      priority: g.priority,
      stats: g.stats as ZZZSubStatType[]
    }))
  }

  const character: CharacterBuild = {
    id: props.editCharacter?.id || `char-${Date.now()}`,
    gameType: 'zzz',
    characterName: formData.value.characterName.trim(),
    config,
    createdAt: props.editCharacter?.createdAt || Date.now(),
    updatedAt: Date.now()
  }

  emit('submit', character)
  emit('close')
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: #2a2a2a;
  border-radius: 12px;
  width: 95%;
  max-width: 1200px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #444;
}

.modal-header h2 {
  color: #4a9eff;
  font-size: 20px;
  margin: 0;
}

.close-btn {
  background: none;
  font-size: 32px;
  color: #888;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  cursor: pointer;
  border: none;
}

.close-btn:hover {
  color: #e0e0e0;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.form-group {
  margin-bottom: 24px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #b0b0b0;
  font-size: 14px;
}

.hint {
  color: #666;
  font-size: 12px;
  font-weight: normal;
}

.count-badge {
  display: inline-block;
  background-color: #4a9eff;
  color: #fff;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 11px;
  margin-left: 8px;
}

.form-group input {
  width: 100%;
  padding: 10px 12px;
  background-color: #1e1e1e;
  border: 1px solid #444;
  border-radius: 6px;
  color: #e0e0e0;
  font-size: 14px;
}

.form-group input:focus {
  outline: none;
  border-color: #4a9eff;
}

.autocomplete-wrapper {
  position: relative;
}

.suggestions-list {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background-color: #1e1e1e;
  border: 1px solid #4a9eff;
  border-top: none;
  border-radius: 0 0 6px 6px;
  max-height: 200px;
  overflow-y: auto;
  z-index: 100;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.suggestion-item {
  padding: 10px 12px;
  color: #e0e0e0;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s ease;
}

.suggestion-item:hover {
  background-color: #2a4a6a;
}

.equipment-selector {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 8px;
  max-height: 300px;
  overflow-y: auto;
  padding: 8px;
  background-color: #1e1e1e;
  border: 1px solid #444;
  border-radius: 6px;
}

.equipment-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background-color: #2a2a2a;
  border: 1px solid #3a3a3a;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.equipment-item:hover:not(.disabled) {
  background-color: #353535;
  border-color: #4a9eff;
}

.equipment-item.selected {
  background-color: #2a4a6a;
  border-color: #4a9eff;
}

.equipment-item.disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.checkbox {
  width: 18px;
  height: 18px;
  border: 2px solid #4a9eff;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #fff;
  font-size: 12px;
}

.equipment-item.selected .checkbox {
  background-color: #4a9eff;
}

.set-name {
  flex: 1;
  font-size: 13px;
  color: #e0e0e0;
}

.priority-num {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  background-color: #4a9eff;
  color: #fff;
  border-radius: 50%;
  font-size: 11px;
  font-weight: bold;
  flex-shrink: 0;
}

.stats-config-section {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #444;
}

.stats-config-section h3 {
  color: #4a9eff;
  font-size: 16px;
  margin: 0 0 16px 0;
}

.slot-config {
  margin-bottom: 24px;
}

.slot-config:last-child {
  margin-bottom: 0;
}

.slot-config label {
  display: block;
  margin-bottom: 12px;
  color: #b0b0b0;
  font-size: 14px;
  font-weight: 500;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #444;
}

.btn {
  padding: 10px 24px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: all 0.2s ease;
}

.btn-cancel {
  background-color: #3a3a3a;
  color: #b0b0b0;
}

.btn-cancel:hover {
  background-color: #454545;
}

.btn-primary {
  background-color: #4a9eff;
  color: #fff;
}

.btn-primary:hover {
  background-color: #3a8eef;
}

.btn-primary:disabled {
  background-color: #2a4a6a;
  color: #666;
  cursor: not-allowed;
  opacity: 0.6;
}
</style>