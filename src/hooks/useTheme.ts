import { useEffect } from 'react';
import Taro from '@tarojs/taro';
import { useSettingsStore } from '@/store/settings';
import { getThemeById } from '@/data/themes';

// tabBar 各页对应的选中态图标名（与 app.config.ts 中 tabBar.list 顺序一致）
const TAB_ICON_NAMES = ['zzz', 'reversal', 'settings'];

// 应用 tabBar 主题：选中文字色 + 选中态图标（按主题色生成的 PNG）
export const applyTabBarTheme = (themeId: string): void => {
  const theme = getThemeById(themeId);
  try {
    Taro.setTabBarStyle({ selectedColor: theme.primary });
  } catch (error) {
    console.error('[TabBarTheme] 设置 tabBar 样式失败:', error);
  }
  TAB_ICON_NAMES.forEach((name, index) => {
    try {
      Taro.setTabBarItem({
        index,
        selectedIconPath: `assets/tabbar/themes/${themeId}/${name}-selected.png`
      });
    } catch (error) {
      console.error('[TabBarTheme] 设置 tabBar 图标失败:', name, error);
    }
  });
};

// 页面根节点挂载的全局主题类（CSS 变量定义在 app.scss 的 .theme-xxx 上）
export const useThemeClass = (): string => {
  const themeId = useSettingsStore((state) => state.settings.themeId);
  return `theme-${themeId}`;
};

// tabBar 跟随主题切换（在 3 个 tab 页面调用）
export const useTabBarTheme = (): void => {
  const themeId = useSettingsStore((state) => state.settings.themeId);
  useEffect(() => {
    applyTabBarTheme(themeId);
  }, [themeId]);
};
