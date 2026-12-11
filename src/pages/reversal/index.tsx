import React, { useMemo } from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import WeatherOverlay from '@/components/WeatherOverlay';
import { useCharacterStore } from '@/store/character';
import { useSettingsStore } from '@/store/settings';
import { useThemeClass, useTabBarTheme } from '@/hooks/useTheme';
import CharacterCard from '@/components/CharacterCard';
import type { CharacterBuild } from '@/types';

// 异环角色养成方案列表页
const ReversalPage: React.FC = () => {
  const characters = useCharacterStore((state) => state.characters);
  const backgroundOpacity = useSettingsStore((state) => state.settings.backgroundOpacity);
  const expandedCardIds = useSettingsStore((state) => state.settings.expandedCardIds);
  const toggleCardExpanded = useSettingsStore((state) => state.toggleCardExpanded);
  const setAllCardsExpanded = useSettingsStore((state) => state.setAllCardsExpanded);
  const themeClass = useThemeClass();
  useTabBarTheme();

  const reversalCharacters = useMemo(
    () => characters.filter((item) => item.gameType === 'reversal'),
    [characters]
  );

  // 折叠状态：Set 加速查找，同时兜底过滤已删除卡片的陈旧 id
  const expandedIdSet = useMemo(() => new Set(expandedCardIds), [expandedCardIds]);
  const allExpanded =
    reversalCharacters.length > 0 && reversalCharacters.every((item) => expandedIdSet.has(item.id));

  const handleAdd = () => {
    Taro.navigateTo({ url: '/pages/reversal-edit/index' });
  };

  const handleEdit = (character: CharacterBuild) => {
    Taro.navigateTo({ url: `/pages/reversal-edit/index?id=${character.id}` });
  };

  const handleDelete = (character: CharacterBuild) => {
    Taro.showModal({
      title: '删除确认',
      content: `确定要删除角色「${character.characterName}」吗？`,
      confirmColor: '#f53f3f',
      success: (res) => {
        if (res.confirm) {
          useCharacterStore.getState().deleteCharacter(character.id);
        }
      }
    });
  };

  return (
    <View className={`${styles.page} ${themeClass}`}>
      {/* 全屏天气氛围层（跟随设置：雨/雪） */}
      <WeatherOverlay />
      {/* 主题色顶部氛围光晕 */}
      <View className={styles.glow} />
      <View className={styles.header}>
        <View className={styles.titleBlock}>
          <Text className={styles.title}>异环</Text>
          <Text className={styles.subtitle}>共 {reversalCharacters.length} 个养成方案</Text>
        </View>
        <View className={styles.headerActions}>
          {reversalCharacters.length > 0 && (
            <View
              className={styles.bulkToggleBtn}
              onClick={() =>
                setAllCardsExpanded(reversalCharacters.map((item) => item.id), !allExpanded)
              }
            >
              <Text>{allExpanded ? '全部折叠' : '全部展开'}</Text>
            </View>
          )}
          <View className={styles.addBtn} onClick={handleAdd}>
            <Text className={styles.addBtnIcon}>+</Text>
            <Text>添加角色</Text>
          </View>
        </View>
      </View>

      {reversalCharacters.length === 0 ? (
        <View className={styles.empty}>
          <View className={styles.emptyIcon}>
            <Text>+</Text>
          </View>
          <Text className={styles.emptyText}>暂无角色养成方案</Text>
          <Text className={styles.emptyHint}>点击右上角「添加角色」按钮开始创建</Text>
        </View>
      ) : (
        <View className={styles.list}>
          {reversalCharacters.map((character) => (
            <CharacterCard
              key={character.id}
              character={character}
              opacity={backgroundOpacity}
              expanded={expandedIdSet.has(character.id)}
              onToggleExpanded={toggleCardExpanded}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </View>
      )}
    </View>
  );
};

export default ReversalPage;
