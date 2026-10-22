import React, { useState } from 'react';
import { View, Text, Slider } from '@tarojs/components';
import Taro from '@tarojs/taro';
import type { CommonEvent } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import WeatherOverlay from '@/components/WeatherOverlay';
import DragSortList from '@/components/DragSortList';
import { useThemeClass, useTabBarTheme } from '@/hooks/useTheme';
import { THEMES, getThemeById } from '@/data/themes';
import { useSettingsStore } from '@/store/settings';
import type { AppSettings, WeatherType } from '@/store/settings';
import { useCharacterStore } from '@/store/character';
import type { CharacterBuild, GameType } from '@/types';

// 排序Tab（对应两个游戏页）
const GAME_TABS: Array<{ game: GameType; label: string }> = [
  { game: 'zzz', label: '绝区零' },
  { game: 'reversal', label: '异环' }
];

// 天气选项
const WEATHER_OPTIONS: Array<{ type: WeatherType; label: string; desc: string }> = [
  { type: 'none', label: '无', desc: '关闭天气' },
  { type: 'rain', label: '雨天', desc: '冷色雨丝淅沥' },
  { type: 'snow', label: '雪天', desc: '雪花纷飞·积雪' }
];

// 备份文件标识与版本
const BACKUP_APP_ID = 'gacha-tool';
const BACKUP_VERSION = 1;

// 导入数据轻校验：结构合法才允许进入确认弹窗
const isValidCharacter = (item: unknown): item is CharacterBuild => {
  if (!item || typeof item !== 'object') return false;
  const c = item as Partial<CharacterBuild>;
  return (
    typeof c.id === 'string' &&
    typeof c.characterName === 'string' &&
    (c.gameType === 'zzz' || c.gameType === 'reversal') &&
    !!c.config &&
    typeof c.config === 'object'
  );
};

// 应用设置页：卡片背景透明度调节 + 卡片排序 + 数据说明
const SettingsPage: React.FC = () => {
  const backgroundOpacity = useSettingsStore((state) => state.settings.backgroundOpacity);
  const updateBackgroundOpacity = useSettingsStore((state) => state.updateBackgroundOpacity);
  const weather = useSettingsStore((state) => state.settings.weather);
  const updateWeather = useSettingsStore((state) => state.updateWeather);
  const resetSettings = useSettingsStore((state) => state.resetSettings);
  const themeId = useSettingsStore((state) => state.settings.themeId);
  const updateTheme = useSettingsStore((state) => state.updateTheme);
  const characters = useCharacterStore((state) => state.characters);
  const reorderCharacters = useCharacterStore((state) => state.reorderCharacters);
  const importCharacters = useCharacterStore((state) => state.importCharacters);
  const replaceSettings = useSettingsStore((state) => state.replaceSettings);

  const [sortGame, setSortGame] = useState<GameType>('zzz');

  const themeClass = useThemeClass();
  const theme = getThemeById(themeId);
  useTabBarTheme();

  const percent = Math.round(backgroundOpacity * 100);
  const sortCharacters = characters.filter((item) => item.gameType === sortGame);

  const handleOpacityChange = (e: CommonEvent) => {
    const value = Number(e.detail.value);
    if (!Number.isNaN(value)) {
      updateBackgroundOpacity(value / 100);
    }
  };
  // 导出：全量配置（角色方案 + 设置）复制到剪贴板
  const handleExport = () => {
    const payload = {
      app: BACKUP_APP_ID,
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      settings: useSettingsStore.getState().settings,
      characters: useCharacterStore.getState().characters
    };
    Taro.setClipboardData({
      data: JSON.stringify(payload),
      success: () => {
        Taro.showToast({ title: `已导出 ${payload.characters.length} 个角色方案`, icon: 'none' });
      },
      fail: () => {
        Taro.showToast({ title: '导出失败，请重试', icon: 'none' });
      }
    });
  };

  // 导入：从剪贴板读取备份，校验并确认后覆盖当前数据
  const handleImport = () => {
    Taro.getClipboardData({
      success: (res) => {
        try {
          const parsed = JSON.parse(res.data) as {
            app?: string;
            settings?: Partial<AppSettings>;
            characters?: unknown[];
          };
          if (!parsed || parsed.app !== BACKUP_APP_ID || !Array.isArray(parsed.characters)) {
            Taro.showToast({ title: '剪贴板中没有有效的备份数据', icon: 'none' });
            return;
          }
          const valid = parsed.characters.filter(isValidCharacter);
          if (valid.length === 0) {
            Taro.showToast({ title: '备份数据中没有有效的角色方案', icon: 'none' });
            return;
          }
          const importedSettings = parsed.settings;
          Taro.showModal({
            title: '导入确认',
            content: `将导入 ${valid.length} 个角色方案${importedSettings ? '及设置' : ''}，并覆盖当前全部数据。确定继续吗？`,
            success: (m) => {
              if (!m.confirm) return;
              importCharacters(valid);
              if (importedSettings) {
                // 展开列表只保留导入数据中真实存在的卡片 id；旧备份无该字段 → 全部折叠
                const importedIds = Array.isArray(importedSettings.expandedCardIds)
                  ? importedSettings.expandedCardIds.filter(
                      (id): id is string => typeof id === 'string' && valid.some((c) => c.id === id)
                    )
                  : [];
                replaceSettings({ ...importedSettings, expandedCardIds: importedIds });
              }
              Taro.showToast({ title: '导入成功', icon: 'success' });
            }
          });
        } catch {
          Taro.showToast({ title: '剪贴板内容不是有效的备份', icon: 'none' });
        }
      },
      fail: () => {
        Taro.showToast({ title: '读取剪贴板失败', icon: 'none' });
      }
    });
  };

  const handleReset = () => {
    Taro.showModal({
      title: '恢复默认',
      content: '确定要恢复所有设置到默认值吗？',
      success: (res) => {
        if (res.confirm) {
          resetSettings();
          Taro.showToast({ title: '已恢复默认', icon: 'success' });
        }
      }
    });
  };

  // 预览：遮罩为固定轻度渐变（与卡片正面一致），浓度由正面信息栏面板承担
  const overlayMask = 'linear-gradient(to bottom, rgba(18, 20, 23, 0.18) 0%, rgba(18, 20, 23, 0.45) 100%)';
  const panelBg = `rgba(18, 20, 23, ${backgroundOpacity.toFixed(2)})`;

  return (
    <View className={`${styles.page} ${themeClass}`}>
      {/* 全屏天气氛围层（跟随设置：雨/雪） */}
      <WeatherOverlay />
      {/* 主题配色 */}
      <View className={styles.card}>
        <Text className={styles.cardTitle}>主题配色</Text>
        <View className={styles.themeGrid}>
          {THEMES.map((item) => (
            <View
              key={item.id}
              className={classnames(styles.themeItem, themeId === item.id && styles.themeItemActive)}
              onClick={() => updateTheme(item.id)}
            >
              <View className={styles.themePreview} style={{ background: item.gradient }} />
              <Text className={styles.themeName}>{item.name}</Text>
              {themeId === item.id && <Text className={styles.themeCheck}>✓</Text>}
            </View>
          ))}
        </View>
        <Text className={styles.settingDesc}>
          切换全局主题配色：所有页面的按钮、渐变、高亮强调色会统一切换。
        </Text>
      </View>

      {/* 显示设置 */}
      <View className={styles.card}>
        <Text className={styles.cardTitle}>显示设置</Text>

        <View className={styles.settingHeader}>
          <Text className={styles.settingLabel}>正面信息栏透明度</Text>
          <Text className={styles.settingValue}>{percent}%</Text>
        </View>
        <Slider
          min={0}
          max={100}
          step={1}
          value={percent}
          activeColor={theme.primary}
          backgroundColor="#2e3238"
          blockSize={20}
          onChange={handleOpacityChange}
        />
        <View className={styles.sliderLabels}>
          <Text>0%（透亮）</Text>
          <Text>100%（浓郁）</Text>
        </View>
        <Text className={styles.settingDesc}>
          调整卡片正面信息栏面板的浓度：较低的值让立绘更透亮，较高的值让信息面板更实、文字更清晰。
        </Text>

        {/* 预览效果 */}
        <View className={styles.previewSection}>
          <Text className={styles.previewTitle}>预览效果</Text>
          <View className={styles.previewCard}>
            <View className={styles.previewHero} />
            <View className={styles.previewOverlay} style={{ background: overlayMask }} />
            <View className={styles.previewContent} style={{ background: panelBg }}>
              <Text className={styles.previewName}>角色名称</Text>
              <Text className={styles.previewDesc}>这是一个预览卡片，显示信息栏透明度效果</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 天气效果 */}
      <View className={styles.card}>
        <Text className={styles.cardTitle}>天气效果</Text>
        <View className={styles.weatherOptions}>
          {WEATHER_OPTIONS.map((opt) => (
            <View
              key={opt.type}
              className={classnames(styles.weatherOption, weather === opt.type && styles.weatherOptionActive)}
              onClick={() => updateWeather(opt.type)}
            >
              <Text className={styles.weatherOptionLabel}>{opt.label}</Text>
              <Text className={styles.weatherOptionDesc}>{opt.desc}</Text>
            </View>
          ))}
        </View>
        <Text className={styles.settingDesc}>
          为全部页面添加环境天气氛围：雨丝淅沥 / 雪花纷飞，随时可切换或关闭。
        </Text>
      </View>

      {/* 卡片排序 */}
      <View className={styles.card}>
        <Text className={styles.cardTitle}>卡片排序</Text>
        <View className={styles.sortTabs}>
          {GAME_TABS.map(({ game, label }) => (
            <View
              key={game}
              className={classnames(styles.sortTab, sortGame === game && styles.sortTabActive)}
              onClick={() => setSortGame(game)}
            >
              <Text>
                {label}（{characters.filter((item) => item.gameType === game).length}）
              </Text>
            </View>
          ))}
        </View>
        <Text className={styles.sortHint}>按住 ☰ 手柄上下拖动，调整卡片在对应游戏页面的展示顺序</Text>
        {sortCharacters.length === 0 ? (
          <Text className={styles.sortEmpty}>该游戏暂无角色卡片</Text>
        ) : (
          <DragSortList
            items={sortCharacters.map((item) => ({ id: item.id, label: item.characterName }))}
            onReorder={(ids) => reorderCharacters(sortGame, ids)}
          />
        )}
      </View>

      {/* 数据说明 */}
      <View className={styles.card}>
        <Text className={styles.cardTitle}>数据说明</Text>
        <Text className={styles.dataDesc}>
          所有养成方案数据仅保存在本机存储中，不会上传服务器，卸载小程序前请自行留意数据备份。
        </Text>
        <Text className={styles.dataCount}>当前共 {characters.length} 个角色养成方案</Text>
      </View>

      {/* 配置备份 */}
      <View className={styles.card}>
        <Text className={styles.cardTitle}>配置备份</Text>
        <Text className={styles.settingDesc}>
          导出全部角色方案与设置到剪贴板，粘贴到微信收藏 / 备忘录即可备份；导入时从剪贴板读取并覆盖当前数据，请谨慎操作。
        </Text>
        <View className={styles.backupBtns}>
          <View className={styles.backupBtn} onClick={handleExport}>
            <Text>导出到剪贴板</Text>
          </View>
          <View className={classnames(styles.backupBtn, styles.backupBtnImport)} onClick={handleImport}>
            <Text>从剪贴板导入</Text>
          </View>
        </View>
      </View>

      <View className={styles.resetBtn} onClick={handleReset}>
        <Text>恢复默认设置</Text>
      </View>
    </View>
  );
};

export default SettingsPage;
