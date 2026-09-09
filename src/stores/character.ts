import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { 
  CharacterBuild, 
  AppConfig, 
  GameType, 
  LegacyCharacterBuild,
  ZZZBuildConfig,
  ReversalBuildConfig,
  PriorityGroup,
  ZZZMainStatType,
  ZZZSubStatType,
  ReversalMainStatType,
  ReversalSubStatType
} from '@/types'
import { isLegacyBuild } from '@/types'

const STORAGE_KEY = 'gacha-tool-config'
const BACKUP_KEY = 'gacha-tool-config-backup'

export const useCharacterStore = defineStore('character', () => {
  const characters = ref<CharacterBuild[]>([])

  // 旧数据迁移：将旧版配置转换为新版配置
  const migrateLegacyBuild = (legacy: LegacyCharacterBuild): CharacterBuild | null => {
    try {
      if (legacy.gameType === 'zzz') {
        // ZZZ 角色迁移
        const config: ZZZBuildConfig = {
          equipmentSets: legacy.setName ? [legacy.setName] : [],
          slot4MainStats: [],
          slot5MainStats: [],
          slot6MainStats: [],
          subStats: legacy.subStats.map((stat, index) => ({
            priority: index + 1,
            stats: [stat as any as ZZZSubStatType]
          }))
        }
        
        return {
          id: legacy.id,
          gameType: 'zzz',
          characterName: legacy.characterName,
          config,
          createdAt: legacy.createdAt,
          updatedAt: legacy.updatedAt
        }
      } else {
        // 异环角色迁移
        const config: ReversalBuildConfig = {
          cassette: legacy.setName || '',
          mainStats: legacy.mainStats.map((stat, index) => ({
            priority: index + 1,
            stats: [stat as any as ReversalMainStatType]
          })),
          subStats: legacy.subStats.map((stat, index) => ({
            priority: index + 1,
            stats: [stat as any as ReversalSubStatType]
          }))
        }
        
        return {
          id: legacy.id,
          gameType: 'reversal',
          characterName: legacy.characterName,
          config,
          createdAt: legacy.createdAt,
          updatedAt: legacy.updatedAt
        }
      }
    } catch (error) {
      console.error('迁移角色配置失败:', legacy, error)
      return null
    }
  }

  // 加载配置
  const loadConfig = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const config: any = JSON.parse(stored)
        const builds = config.characters || []
        
        // 检测是否需要迁移
        let needsMigration = false
        const migratedBuilds: CharacterBuild[] = []
        
        for (const build of builds) {
          if (isLegacyBuild(build)) {
            needsMigration = true
            const migrated = migrateLegacyBuild(build)
            if (migrated) {
              migratedBuilds.push(migrated)
            }
          } else {
            migratedBuilds.push(build)
          }
        }
        
        // 如果有旧数据，备份原始数据
        if (needsMigration) {
          localStorage.setItem(BACKUP_KEY, stored)
          console.log('已备份旧配置到:', BACKUP_KEY)
          console.log('成功迁移', migratedBuilds.length, '个角色配置')
        }
        
        characters.value = migratedBuilds
        
        // 如果进行了迁移，立即保存新格式
        if (needsMigration) {
          saveConfig()
        }
      }
    } catch (error) {
      console.error('加载配置失败:', error)
    }
  }

  // 保存配置
  const saveConfig = () => {
    try {
      const config: AppConfig = {
        characters: characters.value
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config, null, 2))
    } catch (error) {
      console.error('保存配置失败:', error)
    }
  }

  // 按游戏类型获取角色
  const getCharactersByGame = (gameType: GameType) => {
    return computed(() => 
      characters.value.filter(char => char.gameType === gameType)
    )
  }

  // 添加角色
  const addCharacter = (character: CharacterBuild) => {
    characters.value.push(character)
    saveConfig()
  }

  // 更新角色
  const updateCharacter = (id: string, updates: Partial<CharacterBuild>) => {
    const index = characters.value.findIndex(char => char.id === id)
    if (index !== -1) {
      characters.value[index] = {
        ...characters.value[index],
        ...updates,
        updatedAt: Date.now()
      }
      saveConfig()
    }
  }

  // 删除角色
  const deleteCharacter = (id: string) => {
    characters.value = characters.value.filter(char => char.id !== id)
    saveConfig()
  }

  // 恢复备份（如果迁移出错）
  const restoreBackup = () => {
    try {
      const backup = localStorage.getItem(BACKUP_KEY)
      if (backup) {
        localStorage.setItem(STORAGE_KEY, backup)
        loadConfig()
        console.log('已恢复备份配置')
        return true
      }
      return false
    } catch (error) {
      console.error('恢复备份失败:', error)
      return false
    }
  }

  // 初始化时加载配置
  loadConfig()

  return {
    characters,
    getCharactersByGame,
    addCharacter,
    updateCharacter,
    deleteCharacter,
    loadConfig,
    saveConfig,
    restoreBackup
  }
})