<template>
  <div class="game-view">
    <div class="view-header">
      <h1 class="view-title">异环 - 角色养成方案</h1>
      <button class="btn-add" @click="showForm = true">
        <span class="btn-icon">+</span>
        添加角色
      </button>
    </div>

    <div class="characters-container">
      <div v-if="characters.length === 0" class="empty-state">
        <div class="empty-icon">📋</div>
        <div class="empty-text">暂无角色养成方案</div>
        <div class="empty-hint">点击右上角"添加角色"按钮开始创建</div>
      </div>

      <div v-else class="characters-grid">
        <CharacterCard
          v-for="character in characters"
          :key="character.id"
          :character="character"
          @edit="editCharacter(character)"
          @delete="deleteCharacter(character.id)"
        />
      </div>
    </div>

    <ReversalCharacterForm
      v-if="showForm"
      :edit-character="editingCharacter"
      @close="closeForm"
      @submit="handleSubmit"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useCharacterStore } from '@/stores/character'
import CharacterCard from '@/components/CharacterCard.vue'
import ReversalCharacterForm from '@/components/ReversalCharacterForm.vue'
import type { CharacterBuild } from '@/types'

const store = useCharacterStore()
const showForm = ref(false)
const editingCharacter = ref<CharacterBuild | undefined>(undefined)

const characters = computed(() => 
  store.getCharactersByGame('reversal').value
)

const editCharacter = (character: CharacterBuild) => {
  editingCharacter.value = character
  showForm.value = true
}

const closeForm = () => {
  showForm.value = false
  editingCharacter.value = undefined
}

const handleSubmit = (character: CharacterBuild) => {
  if (editingCharacter.value) {
    store.updateCharacter(character.id, character)
  } else {
    store.addCharacter(character)
  }
}

const deleteCharacter = (id: string) => {
  store.deleteCharacter(id)
}
</script>

<style scoped>
.game-view {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #1a1a1a;
}

.view-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 32px;
  border-bottom: 1px solid #333;
  background-color: #1e1e1e;
}

.view-title {
  font-size: 24px;
  color: #e0e0e0;
  margin: 0;
}

.btn-add {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background-color: #4a9eff;
  color: #fff;
  border-radius: 6px;
  font-size: 15px;
  font-weight: 500;
}

.btn-icon {
  font-size: 20px;
  font-weight: bold;
}

.btn-add:hover {
  background-color: #3a8eef;
}

.characters-container {
  flex: 1;
  overflow-y: auto;
  padding: 24px 32px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #666;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-text {
  font-size: 18px;
  margin-bottom: 8px;
}

.empty-hint {
  font-size: 14px;
  color: #555;
}

.characters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}
</style>