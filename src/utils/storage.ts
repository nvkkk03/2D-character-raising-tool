import type { BuildConfig, CharacterBuild } from '@/types';

const STORAGE_KEY = 'character_builds_config';

// 从 localStorage 加载配置
export const loadConfig = (): BuildConfig => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('加载配置失败:', error);
  }
  return { builds: [] };
};

// 保存配置到 localStorage
export const saveConfig = (config: BuildConfig): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch (error) {
    console.error('保存配置失败:', error);
  }
};

// 添加角色配置
export const addBuild = (build: Omit<CharacterBuild, 'id' | 'createdAt' | 'updatedAt'>): CharacterBuild => {
  const config = loadConfig();
  const newBuild: CharacterBuild = {
    ...build,
    id: `build_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  config.builds.push(newBuild);
  saveConfig(config);
  return newBuild;
};

// 更新角色配置
export const updateBuild = (id: string, updates: Partial<CharacterBuild>): void => {
  const config = loadConfig();
  const index = config.builds.findIndex(b => b.id === id);
  if (index !== -1) {
    config.builds[index] = {
      ...config.builds[index],
      ...updates,
      updatedAt: Date.now()
    };
    saveConfig(config);
  }
};

// 删除角色配置
export const deleteBuild = (id: string): void => {
  const config = loadConfig();
  config.builds = config.builds.filter(b => b.id !== id);
  saveConfig(config);
};

// 获取所有配置
export const getAllBuilds = (): CharacterBuild[] => {
  return loadConfig().builds;
};

// 根据游戏类型获取配置
export const getBuildsByGame = (gameType: 'zzz' | 'reversal'): CharacterBuild[] => {
  return loadConfig().builds.filter(b => b.gameType === gameType);
};