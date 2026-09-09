import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

const STORAGE_KEY = 'app-settings'

export interface AppSettings {
  backgroundOpacity: number
}

const defaultSettings: AppSettings = {
  backgroundOpacity: 0.85
}

export const useSettingsStore = defineStore('settings', () => {
  const settings = ref<AppSettings>(loadSettings())

  function loadSettings(): AppSettings {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        return { ...defaultSettings, ...parsed }
      }
    } catch (error) {
      console.error('Failed to load settings:', error)
    }
    return { ...defaultSettings }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings.value))
    } catch (error) {
      console.error('Failed to save settings:', error)
    }
  }

  function updateBackgroundOpacity(value: number) {
    settings.value.backgroundOpacity = Math.max(0, Math.min(1, value))
    saveSettings()
  }

  function resetSettings() {
    settings.value = { ...defaultSettings }
    saveSettings()
  }

  watch(settings, saveSettings, { deep: true })

  return {
    settings,
    updateBackgroundOpacity,
    resetSettings
  }
})