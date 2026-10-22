import { create } from 'zustand';
import Taro from '@tarojs/taro';
import { DEFAULT_THEME_ID, isThemeId } from '@/data/themes';

const STORAGE_KEY = 'app-settings';

// 天气类型：无 / 雨 / 雪
export type WeatherType = 'none' | 'rain' | 'snow';

export interface AppSettings {
  backgroundOpacity: number;
  weather: WeatherType;
  // 全局主题配色 id（按钮/强调色/渐变跟随切换）
  themeId: string;
  // 已展开的卡片 id 列表；空数组 = 全部折叠（进入小程序默认全折叠）
  expandedCardIds: string[];
}

const defaultSettings: AppSettings = {
  backgroundOpacity: 0.85,
  weather: 'none',
  themeId: DEFAULT_THEME_ID,
  expandedCardIds: []
};

const isWeatherType = (value: unknown): value is WeatherType =>
  value === 'none' || value === 'rain' || value === 'snow';

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

const persist = (settings: AppSettings): void => {
  try {
    Taro.setStorageSync(STORAGE_KEY, settings);
  } catch (error) {
    console.error('[SettingsStore] 保存设置失败:', error);
  }
};

// 从本地存储加载（兼容对象/字符串两种存储格式）
const loadSettings = (): AppSettings => {
  try {
    const stored = Taro.getStorageSync(STORAGE_KEY);
    if (stored) {
      const parsed = (typeof stored === 'string' ? JSON.parse(stored) : stored) as Partial<AppSettings>;
      if (typeof parsed.backgroundOpacity === 'number') {
        return {
          ...defaultSettings,
          ...parsed,
          weather: isWeatherType(parsed.weather) ? parsed.weather : 'none',
          themeId: isThemeId(parsed.themeId) ? parsed.themeId : DEFAULT_THEME_ID,
          expandedCardIds: isStringArray(parsed.expandedCardIds) ? parsed.expandedCardIds : []
        };
      }
    }
  } catch (error) {
    console.error('[SettingsStore] 加载设置失败:', error);
  }
  return { ...defaultSettings };
};

interface SettingsState {
  settings: AppSettings;
  updateBackgroundOpacity: (value: number) => void;
  updateWeather: (weather: WeatherType) => void;
  updateTheme: (themeId: string) => void;
  toggleCardExpanded: (id: string) => void;
  setAllCardsExpanded: (ids: string[], expanded: boolean) => void;
  removeExpandedCardIds: (ids: string[]) => void;
  replaceSettings: (next: Partial<AppSettings>) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsState>()((set, get) => ({
  settings: loadSettings(),

  updateBackgroundOpacity: (value) => {
    const backgroundOpacity = Math.max(0, Math.min(1, value));
    const settings = { ...get().settings, backgroundOpacity };
    persist(settings);
    set({ settings });
  },

  updateWeather: (weather) => {
    const settings = { ...get().settings, weather };
    persist(settings);
    set({ settings });
  },

  // 切换全局主题配色
  updateTheme: (themeId) => {
    if (!isThemeId(themeId) || themeId === get().settings.themeId) return;
    const settings = { ...get().settings, themeId };
    persist(settings);
    set({ settings });
  },

  // 单卡展开/折叠切换
  toggleCardExpanded: (id) => {
    const current = get().settings.expandedCardIds;
    const expandedCardIds = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id];
    const settings = { ...get().settings, expandedCardIds };
    persist(settings);
    set({ settings });
  },

  // 批量展开/折叠（列表页传当前游戏的全部卡片 id）
  setAllCardsExpanded: (ids, expanded) => {
    const current = get().settings.expandedCardIds;
    const expandedCardIds = expanded
      ? Array.from(new Set([...current, ...ids]))
      : current.filter((item) => !ids.includes(item));
    const settings = { ...get().settings, expandedCardIds };
    persist(settings);
    set({ settings });
  },

  // 卡片删除后清理展开列表中的残留 id
  removeExpandedCardIds: (ids) => {
    const current = get().settings.expandedCardIds;
    if (current.length === 0) return;
    const expandedCardIds = current.filter((item) => !ids.includes(item));
    if (expandedCardIds.length === current.length) return;
    const settings = { ...get().settings, expandedCardIds };
    persist(settings);
    set({ settings });
  },

  // 配置导入：整体替换设置（缺失字段回退默认值）
  replaceSettings: (next) => {
    const settings = {
      ...defaultSettings,
      ...next,
      themeId: isThemeId(next.themeId) ? next.themeId : DEFAULT_THEME_ID,
      expandedCardIds: isStringArray(next.expandedCardIds) ? next.expandedCardIds : []
    };
    persist(settings);
    set({ settings });
  },

  resetSettings: () => {
    persist({ ...defaultSettings });
    set({ settings: { ...defaultSettings } });
    console.info('[SettingsStore] 已恢复默认设置');
  }
}));
