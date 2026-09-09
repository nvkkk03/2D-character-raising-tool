<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <h2>{{ editCharacter ? '编辑' : '添加' }}异环角色</h2>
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

        <!-- 卡带选择（单选）-->
        <div class="form-group">
          <label>卡带选择 (12选1)</label>
          
          <!-- 元素专属卡带 -->
          <div class="cassette-category">
            <div class="category-title">元素专属卡带</div>
            <div class="cassette-grid">
              <div 
                v-for="cassette in elementCassettes" 
                :key="cassette.id"
                class="cassette-item"
                :class="{ selected: selectedCassette === cassette.id }"
                @click="selectedCassette = cassette.id"
              >
                <div class="radio">
                  <span v-if="selectedCassette === cassette.id">●</span>
                </div>
                <span class="cassette-name">{{ cassette.name }}</span>
              </div>
            </div>
          </div>

          <!-- 通用卡带 -->
          <div class="cassette-category">
            <div class="category-title">通用卡带</div>
            <div class="cassette-grid">
              <div 
                v-for="cassette in universalCassettes" 
                :key="cassette.id"
                class="cassette-item"
                :class="{ selected: selectedCassette === cassette.id }"
                @click="selectedCassette = cassette.id"
              >
                <div class="radio">
                  <span v-if="selectedCassette === cassette.id">●</span>
                </div>
                <span class="cassette-name">{{ cassette.name }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 主词条配置 -->
        <div class="stats-config-section">
          <h3>空幕主词条配置</h3>
          <div class="slot-config">
            <label>主词条优先级</label>
            <StatPrioritySelector
              :available-stats="mainStats"
              v-model="mainSelected"
            />
          </div>
        </div>

        <!-- 副词条配置 -->
        <div class="stats-config-section">
          <h3>空幕副词条配置</h3>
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
import { 
  REVERSAL_ELEMENT_CASSETTES, 
  REVERSAL_UNIVERSAL_CASSETTES 
} from '@/data/equipmentSets'
import { REVERSAL_CHARACTERS, filterCharacters } from '@/data/characters'
import { 
  ReversalMainStatNames,
  ReversalSubStatNames,
  ReversalMainStatType,
  ReversalSubStatType
} from '@/types'
import type { CharacterBuild, ReversalBuildConfig, PriorityGroup } from '@/types'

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
  return filterCharacters(REVERSAL_CHARACTERS, formData.value.characterName)
})

const handleNameInput = () => {
  showSuggestions.value = true
}

const handleBlur = () => {
  setTimeout(() => {
    showSuggestions.value = false
  }, 200)
}

const selectCharacter = (charName: string) => {
  formData.value.characterName = charName
  showSuggestions.value = false
}

// 卡带列表
const elementCassettes = REVERSAL_ELEMENT_CASSETTES
const universalCassettes = REVERSAL_UNIVERSAL_CASSETTES

// 已选卡带
const selectedCassette = ref<string>('')

// 如果是编辑模式，初始化卡带选择
if (props.editCharacter && 'cassette' in props.editCharacter.config) {
  selectedCassette.value = (props.editCharacter.config as ReversalBuildConfig).cassette
}

// 主词条
const mainStats = computed(() => 
  Object.values(ReversalMainStatType).map(type => ({
    type,
    name: ReversalMainStatNames[type]
  }))
)

const mainSelected = ref<PriorityGroup<string>[]>([])

// 副词条
const subStats = computed(() => 
  Object.values(ReversalSubStatType).map(type => ({
    type,
    name: ReversalSubStatNames[type]
  }))
)

const subSelected = ref<PriorityGroup<string>[]>([])

// 如果是编辑模式，初始化已选词条
if (props.editCharacter && 'mainStats' in props.editCharacter.config) {
  const config = props.editCharacter.config as ReversalBuildConfig
  mainSelected.value = config.mainStats
  subSelected.value = config.subStats
}

// 验证是否可以提交
const canSubmit = computed(() => {
  return formData.value.characterName.trim() !== '' &&
         selectedCassette.value !== '' &&
         mainSelected.value.length > 0 &&
         subSelected.value.length > 0
})

// 提交表单
const handleSubmit = () => {
  if (!canSubmit.value) return

  const config: ReversalBuildConfig = {
    cassette: selectedCassette.value,
    mainStats: mainSelected.value.map(g => ({
      priority: g.priority,
      stats: g.stats as ReversalMainStatType[]
    })),
    subStats: subSelected.value.map(g => ({
      priority: g.priority,
      stats: g.stats as ReversalSubStatType[]
    }))
  }

  const character: CharacterBuild = {
    id: props.editCharacter?.id || `char-${Date.now()}`,
    gameType: 'reversal',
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

.cassette-category {
  margin-bottom: 20px;
}

.cassette-category:last-child {
  margin-bottom: 0;
}

.category-title {
  font-size: 13px;
  color: #888;
  margin-bottom: 8px;
  padding: 0 4px;
}

.cassette-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 8px;
  padding: 8px;
  background-color: #1e1e1e;
  border: 1px solid #444;
  border-radius: 6px;
}

.cassette-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  background-color: #2a2a2a;
  border: 1px solid #3a3a3a;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cassette-item:hover {
  background-color: #353535;
  border-color: #4a9eff;
}

.cassette-item.selected {
  background-color: #2a4a6a;
  border-color: #4a9eff;
}

.radio {
  width: 18px;
  height: 18px;
  border: 2px solid #4a9eff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #4a9eff;
  font-size: 10px;
}

.cassette-item.selected .radio {
  background-color: #4a9eff;
  color: #fff;
}

.cassette-name {
  flex: 1;
  font-size: 13px;
  color: #e0e0e0;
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