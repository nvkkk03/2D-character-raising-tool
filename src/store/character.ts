import { create } from 'zustand';
import Taro from '@tarojs/taro';
import type { CharacterBuild, GameType, ReversalBuildConfig } from '@/types';
import { normalizeReversalPanelStats } from '@/types';
import { useSettingsStore } from '@/store/settings';

const STORAGE_KEY = 'gacha-tool-config';

interface StoredConfig {
  characters: CharacterBuild[];
}

// 从本地存储加载（兼容对象/字符串两种存储格式）
const loadCharacters = (): CharacterBuild[] => {
  try {
    const stored = Taro.getStorageSync(STORAGE_KEY);
    if (stored) {
      const config = (typeof stored === 'string' ? JSON.parse(stored) : stored) as Partial<StoredConfig>;
      if (Array.isArray(config.characters)) {
        return migrateCharacters(config.characters);
      }
    }
  } catch (error) {
    console.error('[CharacterStore] 加载配置失败:', error);
  }
  return [];
};

// 数据迁移：异环毕业面板旧键名（hp/atk/def/critRate/...）→ 副词条键名；有变化时回写持久化
const migrateCharacters = (list: CharacterBuild[]): CharacterBuild[] => {
  let migrated = false;
  const next = list.map((item) => {
    if (item.gameType !== 'reversal') return item;
    const cfg = item.config as ReversalBuildConfig;
    const { stats, changed } = normalizeReversalPanelStats(
      cfg.panelStats as Partial<Record<string, string>> | undefined
    );
    if (!changed) return item;
    migrated = true;
    return {
      ...item,
      config: { ...cfg, panelStats: Object.keys(stats).length > 0 ? stats : undefined }
    };
  });
  if (migrated) {
    persist(next);
    console.info('[CharacterStore] 异环毕业面板数据已迁移为副词条键名');
  }
  return next;
};

const persist = (characters: CharacterBuild[]): void => {
  try {
    Taro.setStorageSync(STORAGE_KEY, { characters });
  } catch (error) {
    console.error('[CharacterStore] 保存配置失败:', error);
  }
};

interface CharacterState {
  characters: CharacterBuild[];
  addCharacter: (character: CharacterBuild) => void;
  updateCharacter: (id: string, updates: Partial<CharacterBuild>) => void;
  deleteCharacter: (id: string) => void;
  reorderCharacters: (gameType: GameType, orderedIds: string[]) => void;
  importCharacters: (list: CharacterBuild[]) => void;
}

export const useCharacterStore = create<CharacterState>()((set, get) => ({
  characters: loadCharacters(),

  // 新建卡片置顶展示
  addCharacter: (character) => {
    const characters = [character, ...get().characters];
    persist(characters);
    set({ characters });
    console.info('[CharacterStore] 添加角色:', character.characterName);
  },

  updateCharacter: (id, updates) => {
    const characters = get().characters.map((item) =>
      item.id === id ? { ...item, ...updates, updatedAt: Date.now() } : item
    );
    persist(characters);
    set({ characters });
    console.info('[CharacterStore] 更新角色:', id);
  },

  deleteCharacter: (id) => {
    const characters = get().characters.filter((item) => item.id !== id);
    persist(characters);
    set({ characters });
    // 同步清理折叠状态中残留的展开 id
    useSettingsStore.getState().removeExpandedCardIds([id]);
    console.info('[CharacterStore] 删除角色:', id);
  },

  // 卡片排序：按新顺序重排指定游戏的条目（另一游戏条目保持原位，两游戏顺序独立）
  reorderCharacters: (gameType, orderedIds) => {
    const characters = get().characters;
    const sameGame = characters.filter((item) => item.gameType === gameType);
    // 校验：orderedIds 必须恰好是该游戏全部条目的重排，否则整体忽略
    if (orderedIds.length !== sameGame.length) return;
    const idSet = new Set(sameGame.map((item) => item.id));
    if (!orderedIds.every((id) => idSet.has(id))) return;
    const byId = new Map(sameGame.map((item) => [item.id, item]));
    const queue = orderedIds.map((id) => byId.get(id)!);
    let cursor = 0;
    const next = characters.map((item) =>
      item.gameType === gameType ? queue[cursor++] : item
    );
    persist(next);
    set({ characters: next });
  },

  // 配置导入：整体替换角色列表（调用方需先完成数据校验）
  importCharacters: (list) => {
    persist(list);
    set({ characters: list });
    console.info(`[CharacterStore] 已导入 ${list.length} 个角色方案`);
  }
}));
