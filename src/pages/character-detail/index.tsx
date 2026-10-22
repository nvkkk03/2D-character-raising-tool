import React, { useMemo, useState } from 'react';
import { View, Text } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import WeatherOverlay from '@/components/WeatherOverlay';
import CachedImage from '@/components/CachedImage';
import { useCharacterStore } from '@/store/character';
import { useSettingsStore } from '@/store/settings';
import { useThemeClass } from '@/hooks/useTheme';
import { getEquipmentSetById } from '@/data/equipmentSets';
import { getCharacterImageUrl, getSetIconUrl } from '@/data/characterImages';
import { formatDateTime } from '@/utils/format';
import {
  isZZZBuild,
  ZZZMainStatNames,
  ZZZSubStatNames,
  ReversalMainStatNames,
  ReversalSubStatNames
} from '@/types';
import type {
  CharacterBuild,
  PriorityGroup,
  ReversalBuildConfig,
  ZZZBuildConfig,
  ZZZMainStatType
} from '@/types';

// 卡片内展示的优先级分区
interface DisplaySection {
  title: string;
  sub: boolean;
  groups: Array<{ priority: number; label: string }>;
}

// 角色方案详情页：立绘大图 + 完整套装/词条优先级展示 + 编辑/删除
const CharacterDetailPage: React.FC = () => {
  const { params } = useRouter();
  const characters = useCharacterStore((state) => state.characters);
  const backgroundOpacity = useSettingsStore((state) => state.settings.backgroundOpacity);
  const themeClass = useThemeClass();
  const [heroFailed, setHeroFailed] = useState(false);
  const [setIconFailed, setSetIconFailed] = useState(false);

  const character = useMemo<CharacterBuild | undefined>(
    () => (params.id ? characters.find((item) => item.id === params.id) : undefined),
    [params.id, characters]
  );

  if (!character) {
    return (
      <View className={`${styles.page} ${themeClass}`}>
        <View className={styles.empty}>
          <Text className={styles.emptyText}>方案不存在或已被删除</Text>
          <View className={styles.emptyBtn} onClick={() => Taro.navigateBack()}>
            <Text>返回列表</Text>
          </View>
        </View>
      </View>
    );
  }

  const isZZZ = isZZZBuild(character);
  const heroUrl = getCharacterImageUrl(character.characterName, character.gameType);
  const showHeroImage = Boolean(heroUrl) && !heroFailed;

  const setName = (setId: string): string => {
    return getEquipmentSetById(setId)?.name ?? setId;
  };

  const maskGradient = `linear-gradient(to bottom, rgba(18, 20, 23, ${(backgroundOpacity * 0.08).toFixed(
    2
  )}) 40%, rgba(18, 20, 23, ${(backgroundOpacity * 0.85).toFixed(2)}) 100%)`;

  // 组装词条展示分区
  const sections: DisplaySection[] = [];
  if (isZZZ) {
    const cfg = character.config as ZZZBuildConfig;
    const buildMain = (title: string, groups: PriorityGroup<ZZZMainStatType>[]): void => {
      if (groups.length > 0) {
        sections.push({
          title,
          sub: false,
          groups: groups.map((group) => ({
            priority: group.priority,
            label: group.stats.map((stat) => ZZZMainStatNames[stat]).join(' / ')
          }))
        });
      }
    };
    buildMain('4号位主词条', cfg.slot4MainStats);
    buildMain('5号位主词条', cfg.slot5MainStats);
    buildMain('6号位主词条', cfg.slot6MainStats);
    if (cfg.subStats.length > 0) {
      sections.push({
        title: '副词条',
        sub: true,
        groups: cfg.subStats.map((group) => ({
          priority: group.priority,
          label: group.stats.map((stat) => ZZZSubStatNames[stat]).join(' / ')
        }))
      });
    }
  } else {
    const cfg = character.config as ReversalBuildConfig;
    if (cfg.mainStats.length > 0) {
      sections.push({
        title: '空幕主词条',
        sub: false,
        groups: cfg.mainStats.map((group) => ({
          priority: group.priority,
          label: group.stats.map((stat) => ReversalMainStatNames[stat]).join(' / ')
        }))
      });
    }
    if (cfg.subStats.length > 0) {
      sections.push({
        title: '空幕副词条',
        sub: true,
        groups: cfg.subStats.map((group) => ({
          priority: group.priority,
          label: group.stats.map((stat) => ReversalSubStatNames[stat]).join(' / ')
        }))
      });
    }
  }

  const handleEdit = () => {
    const url = isZZZ
      ? `/pages/zzz-edit/index?id=${character.id}`
      : `/pages/reversal-edit/index?id=${character.id}`;
    Taro.navigateTo({ url });
  };

  const handleDelete = () => {
    Taro.showModal({
      title: '删除确认',
      content: `确定要删除角色「${character.characterName}」吗？`,
      confirmColor: '#f53f3f',
      success: (res) => {
        if (res.confirm) {
          useCharacterStore.getState().deleteCharacter(character.id);
          Taro.navigateBack();
        }
      }
    });
  };

  return (
    <View className={`${styles.page} ${themeClass}`}>
      {/* 全屏天气氛围层（跟随设置：雨/雪） */}
      <WeatherOverlay />
      {/* 立绘大卡（铺满整卡） */}
      <View className={classnames(styles.heroCard, isZZZ ? styles.heroZzz : styles.heroReversal)}>
        {showHeroImage && (
          <CachedImage
            className={styles.heroImage}
            src={heroUrl as string}
            mode="aspectFill"
            onError={() => setHeroFailed(true)}
          />
        )}
        <View className={styles.heroMask} style={{ background: maskGradient }} />
        {!showHeroImage && <Text className={styles.heroWatermark}>{character.characterName}</Text>}
        <View className={styles.heroInfo}>
          <View className={styles.heroNameRow}>
            <Text className={styles.heroName}>{character.characterName}</Text>
            <View className={styles.gameTag}>
              <Text>{isZZZ ? '绝区零' : '异环'}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 套装信息 */}
      <View className={styles.infoCard}>
        {isZZZ ? (
          <View className={styles.section}>
            <Text className={styles.sectionLabel}>驱动盘套装</Text>
            <View className={styles.setList}>
              {(character.config as ZZZBuildConfig).equipmentSets.map((setId, index) => {
                const iconUrl = getSetIconUrl(setId);
                return (
                  <View key={setId} className={styles.setBadge}>
                    <View className={styles.setOrder}>
                      <Text>{index + 1}</Text>
                    </View>
                    {!setIconFailed && iconUrl && (
                      <CachedImage
                        className={styles.setIcon}
                        src={iconUrl}
                        mode="aspectFill"
                        onError={() => setSetIconFailed(true)}
                      />
                    )}
                    <Text className={styles.setBadgeName}>{setName(setId)}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        ) : (
          <View className={styles.section}>
            <Text className={styles.sectionLabel}>卡带</Text>
            <View className={styles.setList}>
              <View className={styles.setBadge}>
                <Text className={styles.setBadgeName}>
                  {setName((character.config as ReversalBuildConfig).cassette)}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* 词条优先级 */}
        {sections.map((section) => (
          <View key={section.title} className={styles.section}>
            <Text className={styles.sectionLabel}>{section.title}</Text>
            <View className={styles.groupList}>
              {section.groups.map((group) => (
                <View
                  key={`${section.title}-${group.priority}`}
                  className={classnames(styles.groupRow, section.sub && styles.groupRowSub)}
                >
                  <View className={classnames(styles.groupBadge, section.sub && styles.groupBadgeSub)}>
                    <Text>{group.priority}</Text>
                  </View>
                  <Text className={styles.groupLabel}>{group.label}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>

      {/* 时间信息 */}
      <View className={styles.timeCard}>
        <Text className={styles.time}>创建于 {formatDateTime(character.createdAt)}</Text>
        {character.updatedAt !== character.createdAt && (
          <Text className={styles.time}>更新于 {formatDateTime(character.updatedAt)}</Text>
        )}
      </View>

      {/* 底部操作栏 */}
      <View className={styles.footer}>
        <View className={styles.btnGhost} onClick={handleDelete}>
          <Text>删除</Text>
        </View>
        <View
          className={classnames(styles.btnPrimary, isZZZ ? styles.btnPrimaryZzz : styles.btnPrimaryReversal)}
          onClick={handleEdit}
        >
          <Text>编辑方案</Text>
        </View>
      </View>
    </View>
  );
};

export default CharacterDetailPage;
