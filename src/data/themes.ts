// ============================================
// 全局主题配色预设（深色底适配）
// 每个主题提供一组 CSS 变量，由页面根节点注入，
// 全部按钮/强调色/渐变通过 var(--theme-*) 跟随切换。
// ============================================

export interface ThemePreset {
  id: string;
  name: string;
  /** 主强调色（实色，用于边框/高亮文字/选中态） */
  primary: string;
  primaryLight: string;
  primaryDark: string;
  /** 半透明底色（浅色按钮底、词条选中底） */
  primaryFaint: string;
  primarySoft: string;
  primaryBorder: string;
  /** 主按钮渐变 */
  gradient: string;
}

export const THEMES: ThemePreset[] = [
  {
    id: 'starlight',
    name: '星蓝',
    primary: '#4a9eff',
    primaryLight: '#6fbaff',
    primaryDark: '#2f7fe0',
    primaryFaint: 'rgba(74, 158, 255, 0.16)',
    primarySoft: 'rgba(74, 158, 255, 0.35)',
    primaryBorder: 'rgba(74, 158, 255, 0.5)',
    gradient: 'linear-gradient(135deg, #2a4a8a 0%, #4a9eff 62%, #6fbaff 100%)'
  },
  {
    id: 'violet',
    name: '紫罗兰',
    primary: '#b57bff',
    primaryLight: '#d09bff',
    primaryDark: '#8f4fe0',
    primaryFaint: 'rgba(181, 123, 255, 0.16)',
    primarySoft: 'rgba(181, 123, 255, 0.35)',
    primaryBorder: 'rgba(181, 123, 255, 0.5)',
    gradient: 'linear-gradient(135deg, #4a2a7a 0%, #b57bff 62%, #ff6b9d 100%)'
  },
  {
    id: 'sunset',
    name: '落日橙',
    primary: '#ff9f43',
    primaryLight: '#ffc078',
    primaryDark: '#e67e22',
    primaryFaint: 'rgba(255, 159, 67, 0.16)',
    primarySoft: 'rgba(255, 159, 67, 0.35)',
    primaryBorder: 'rgba(255, 159, 67, 0.5)',
    gradient: 'linear-gradient(135deg, #7a3a2a 0%, #ff9f43 62%, #ffd56b 100%)'
  },
  {
    id: 'aurora',
    name: '极光绿',
    primary: '#2ee6a8',
    primaryLight: '#6ff5c6',
    primaryDark: '#1fbf88',
    primaryFaint: 'rgba(46, 230, 168, 0.14)',
    primarySoft: 'rgba(46, 230, 168, 0.32)',
    primaryBorder: 'rgba(46, 230, 168, 0.5)',
    gradient: 'linear-gradient(135deg, #14524a 0%, #2ee6a8 62%, #a0ffd0 100%)'
  },
  {
    id: 'sakura',
    name: '樱花粉',
    primary: '#ff7eb3',
    primaryLight: '#ffa8ca',
    primaryDark: '#e85a96',
    primaryFaint: 'rgba(255, 126, 179, 0.16)',
    primarySoft: 'rgba(255, 126, 179, 0.35)',
    primaryBorder: 'rgba(255, 126, 179, 0.5)',
    gradient: 'linear-gradient(135deg, #6b2a4a 0%, #ff7eb3 62%, #ffc2dd 100%)'
  },
  {
    id: 'gold',
    name: '曜石金',
    primary: '#e8c268',
    primaryLight: '#f5d98b',
    primaryDark: '#c9a13f',
    primaryFaint: 'rgba(232, 194, 104, 0.16)',
    primarySoft: 'rgba(232, 194, 104, 0.35)',
    primaryBorder: 'rgba(232, 194, 104, 0.5)',
    gradient: 'linear-gradient(135deg, #5c4a1e 0%, #e8c268 62%, #ffe9a8 100%)'
  }
];

export const DEFAULT_THEME_ID = 'starlight';

export const isThemeId = (value: unknown): value is string =>
  typeof value === 'string' && THEMES.some((theme) => theme.id === value);

export const getThemeById = (id: string): ThemePreset =>
  THEMES.find((theme) => theme.id === id) ?? THEMES[0];
