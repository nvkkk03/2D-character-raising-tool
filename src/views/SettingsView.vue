<template>
  <div class="settings-view">
    <div class="settings-container">
      <h1 class="settings-title">应用设置</h1>
      
      <div class="settings-section">
        <h2 class="section-title">显示设置</h2>
        
        <div class="setting-item">
          <div class="setting-header">
            <label class="setting-label">角色卡片背景透明度</label>
            <span class="setting-value">{{ Math.round(settingsStore.settings.backgroundOpacity * 100) }}%</span>
          </div>
          <div class="slider-container">
            <input
              type="range"
              min="0"
              max="100"
              :value="settingsStore.settings.backgroundOpacity * 100"
              @input="handleOpacityChange"
              class="opacity-slider"
            />
            <div class="slider-labels">
              <span>0%</span>
              <span>透明</span>
              <span>不透明</span>
              <span>100%</span>
            </div>
          </div>
          <p class="setting-description">
            调整角色卡片背景图的透明度，较低的值会让背景更透明，较高的值会让背景更不透明。
          </p>
        </div>

        <!-- 预览卡片 -->
        <div class="preview-section">
          <h3 class="preview-title">预览效果</h3>
          <div 
            class="preview-card"
            :style="{
              backgroundImage: 'url(/ZZZ_Character_Pic/珂蕾妲.png)',
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }"
          >
            <div 
              class="preview-overlay"
              :style="{
                background: `linear-gradient(
                  to bottom,
                  rgba(20, 20, 20, ${settingsStore.settings.backgroundOpacity * 0.7}) 0%,
                  rgba(20, 20, 20, ${settingsStore.settings.backgroundOpacity * 0.85}) 50%,
                  rgba(20, 20, 20, ${settingsStore.settings.backgroundOpacity * 0.95}) 100%
                )`
              }"
            ></div>
            <div class="preview-content">
              <div class="preview-header">
                <h3>角色名称</h3>
              </div>
              <div class="preview-body">
                <p>这是一个预览卡片，显示背景透明度效果</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="settings-actions">
        <button class="btn-reset" @click="handleReset">
          恢复默认设置
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useSettingsStore } from '@/stores/settings'

const settingsStore = useSettingsStore()

const handleOpacityChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const value = parseFloat(target.value) / 100
  settingsStore.updateBackgroundOpacity(value)
}

const handleReset = () => {
  if (confirm('确定要恢复所有设置到默认值吗？')) {
    settingsStore.resetSettings()
  }
}
</script>

<style scoped>
.settings-view {
  min-height: 100vh;
  background-color: #1a1a1a;
  padding: 40px 20px;
}

.settings-container {
  max-width: 800px;
  margin: 0 auto;
}

.settings-title {
  font-size: 32px;
  color: #e0e0e0;
  margin-bottom: 32px;
  font-weight: 600;
}

.settings-section {
  background-color: #252525;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  border: 1px solid #333;
}

.section-title {
  font-size: 20px;
  color: #4a9eff;
  margin-bottom: 24px;
  font-weight: 500;
}

.setting-item {
  margin-bottom: 0;
}

.setting-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.setting-label {
  font-size: 16px;
  color: #e0e0e0;
  font-weight: 500;
}

.setting-value {
  font-size: 18px;
  color: #4a9eff;
  font-weight: 600;
  min-width: 60px;
  text-align: right;
}

.slider-container {
  margin-bottom: 12px;
}

.opacity-slider {
  width: 100%;
  height: 6px;
  border-radius: 3px;
  background: linear-gradient(to right, #2a2a2a, #4a9eff);
  outline: none;
  -webkit-appearance: none;
  appearance: none;
}

.opacity-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #4a9eff;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  transition: transform 0.2s ease;
}

.opacity-slider::-webkit-slider-thumb:hover {
  transform: scale(1.2);
}

.opacity-slider::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #4a9eff;
  cursor: pointer;
  border: none;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  transition: transform 0.2s ease;
}

.opacity-slider::-moz-range-thumb:hover {
  transform: scale(1.2);
}

.slider-labels {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  font-size: 12px;
  color: #888;
}

.setting-description {
  font-size: 14px;
  color: #888;
  line-height: 1.5;
  margin-top: 12px;
  margin-bottom: 24px;
}

.preview-section {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #333;
}

.preview-title {
  font-size: 16px;
  color: #e0e0e0;
  margin-bottom: 16px;
  font-weight: 500;
}

.preview-card {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #333;
  min-height: 200px;
}

.preview-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
  transition: background 0.3s ease;
}

.preview-content {
  position: relative;
  z-index: 2;
  padding: 20px;
}

.preview-header {
  margin-bottom: 16px;
}

.preview-header h3 {
  font-size: 18px;
  color: #4a9eff;
  margin: 0;
}

.preview-body {
  font-size: 14px;
  color: #e0e0e0;
  line-height: 1.6;
}

.settings-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.btn-reset {
  padding: 12px 24px;
  background-color: #3a3a3a;
  color: #e0e0e0;
  border-radius: 6px;
  font-size: 15px;
  font-weight: 500;
  border: 1px solid #444;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-reset:hover {
  background-color: #4a4a4a;
  border-color: #555;
}

.btn-reset:active {
  transform: scale(0.98);
}
</style>