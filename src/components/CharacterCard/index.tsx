import React, { useEffect, useState } from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import CachedImage from '@/components/CachedImage';
import type { CharacterBuild, PriorityGroup, ReversalBuildConfig, ZZZBuildConfig, ZZZMainStatType } from '@/types';
import {
  isZZZBuild,
  ReversalMainStatNames,
  ReversalSubStatNames,
  ZZZMainStatNames,
  ZZZSubStatNames,
  ZZZSkillType,
  ZZZSkillNames,
  ZZZPanelStatType,
  ZZZPanelStatNames,
  ReversalSkillType,
  ReversalSkillNames,
  ReversalSubStatType
} from '@/types';
import { getEquipmentSetById } from '@/data/equipmentSets';
import { getCharacterPortraitUrl, getSetIconUrl } from '@/data/characterImages';
import { formatDateTime } from '@/utils/format';

interface CharacterCardProps {
  character: CharacterBuild;
  opacity: number;
  /** 是否展开（受控于设置页折叠状态，折叠时仅显示标题栏） */
  expanded: boolean;
  onToggleExpanded: (id: string) => void;
  onEdit: (character: CharacterBuild) => void;
  onDelete: (character: CharacterBuild) => void;
}

// 卡片内展示的优先级分区
interface DisplaySection {
  title: string;
  sub: boolean;
  groups: Array<{ priority: number; label: string }>;
}

// 技能圆点配色（对应游戏内技能图标色系）
const skillDotClass: Record<ZZZSkillType, string> = {
  [ZZZSkillType.BASIC]: styles.skillDotBasic,
  [ZZZSkillType.DODGE]: styles.skillDotDodge,
  [ZZZSkillType.SUPPORT]: styles.skillDotSupport,
  [ZZZSkillType.SPECIAL]: styles.skillDotSpecial,
  [ZZZSkillType.CHAIN]: styles.skillDotChain
};

// 异环技能圆点配色
const reversalSkillDotClass: Record<ReversalSkillType, string> = {
  [ReversalSkillType.BASIC]: styles.skillDotBasic,
  [ReversalSkillType.TRACK]: styles.skillDotTrack,
  [ReversalSkillType.ULTIMATE]: styles.skillDotUltimate,
  [ReversalSkillType.ASSIST]: styles.skillDotAssist
};

// 角色养成方案卡片：立绘铺满整卡作背景，透明度设置控制信息遮罩浓度，支持折叠（折叠时仅显示标题栏）
const CharacterCard: React.FC<CharacterCardProps> = ({
  character,
  opacity,
  expanded,
  onToggleExpanded,
  onEdit,
  onDelete
}) => {
  const isZZZ = isZZZBuild(character);
  const [bgFailed, setBgFailed] = useState(false);
  const [setIconFailed, setSetIconFailed] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [imgRatio, setImgRatio] = useState<number | null>(null);

  // 点击卡片翻转查看毕业面板（折叠态禁用翻面）
  const handleToggleFlip = () => {
    if (!expanded) return;
    setFlipped((prev) => !prev);
  };

  // 折叠时重置翻面状态，避免再次展开时停留在背面
  useEffect(() => {
    if (!expanded) setFlipped(false);
  }, [expanded]);

  // 角色立绘（按用户所选皮肤展示；CDN 无图或加载失败时自动降级为渐变封面）
  const heroUrl = getCharacterPortraitUrl(character.characterName, character.gameType, character.portrait);
  const showBgImage = Boolean(heroUrl) && !bgFailed;

  // 切换立绘后重置宽高比，等待新图 onLoad 重新测量
  useEffect(() => {
    setImgRatio(null);
  }, [heroUrl]);

  // 宽图（宽≥高）：高度优先铺满整卡、左右裁切；长图仍用 widthFix 完整展示撑开卡片
  const isWidePortrait = imgRatio !== null && imgRatio >= 1;

  const handleBgLoad = (e: unknown): void => {
    const detail = (e as { detail?: { width?: number | string; height?: number | string } })?.detail;
    const width = Number(detail?.width);
    const height = Number(detail?.height);
    if (width > 0 && height > 0) setImgRatio(width / height);
  };

  const setName = (setId: string): string => {
    const set = getEquipmentSetById(setId);
    if (!set) return setId;
    return set.element ? `${set.name}·${set.element}` : set.name;
  };

  // 信息遮罩：固定轻度渐变保证头图文字基础可读性；浓度调节由正文信息面板承担
  const maskGradient = showBgImage
    ? 'linear-gradient(to bottom, rgba(18, 20, 23, 0.18) 0%, rgba(18, 20, 23, 0.55) 100%)'
    : 'linear-gradient(to bottom, rgba(30, 33, 38, 0.96) 0%, rgba(23, 25, 29, 0.98) 100%)';

  // 正文信息面板：透明度设置控制其浓度（0 全透明露出立绘，1 实色）
  const bodyPanelStyle = { background: `rgba(18, 20, 23, ${opacity.toFixed(2)})` };

  // 组装词条展示分区
  const sections: DisplaySection[] = [];

  // 技能养成目标（可选字段，仅展示已填写的技能，双游戏通用）
  let skillEntries: Array<{ label: string; level: number; dot: string }> = [];
  // 毕业面板数值（可选字段，按固定顺序仅展示已填写的属性，双游戏通用）
  const panelEntries: Array<{ label: string; value: string }> = [];
  if (isZZZ) {
    const cfg = character.config as ZZZBuildConfig;
    skillEntries = Object.values(ZZZSkillType)
      .map((type) => ({ label: ZZZSkillNames[type], level: cfg.skillTargets?.[type], dot: skillDotClass[type] }))
      .filter((item) => item.level != null) as Array<{ label: string; level: number; dot: string }>;
    Object.values(ZZZPanelStatType).forEach((type) => {
      const value = cfg.panelStats?.[type]?.trim();
      if (value) panelEntries.push({ label: ZZZPanelStatNames[type], value });
    });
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
    // 异环技能养成目标（可选字段）
    skillEntries = Object.values(ReversalSkillType)
      .map((type) => ({
        label: ReversalSkillNames[type],
        level: cfg.skillTargets?.[type],
        dot: reversalSkillDotClass[type]
      }))
      .filter((item) => item.level != null) as Array<{ label: string; level: number; dot: string }>;
    // 异环毕业面板（可选字段，属性池=空幕副词条全量，按通用配置顺序展示）
    Object.values(ReversalSubStatType).forEach((type) => {
      const value = cfg.panelStats?.[type]?.trim();
      if (value) panelEntries.push({ label: ReversalSubStatNames[type], value });
    });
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

  return (
    <View className={styles.card} onClick={handleToggleFlip}>
      <View className={classnames(styles.cardInner, flipped && styles.cardFlipped)}>
        {/* 正面：立绘背景 + 养成方案 */}
        <View className={styles.cardFront}>
          {/* 整卡背景立绘（长图 widthFix 撑开卡片完整展示；宽图 aspectFill 高度优先铺满、左右裁切；折叠态不加载） */}
          {expanded && showBgImage && heroUrl && (
            <CachedImage
              className={classnames(styles.bgImage, isWidePortrait && styles.bgImageWide)}
              src={heroUrl}
              mode={isWidePortrait ? 'aspectFill' : 'widthFix'}
              onLoad={handleBgLoad}
              onError={() => setBgFailed(true)}
            />
          )}
          {/* 信息遮罩（透明度由设置控制；折叠态仅标题栏，无需遮罩） */}
          {expanded && <View className={styles.cardMask} style={{ background: maskGradient }} />}

          <View className={classnames(styles.content, !expanded && styles.contentCollapsed)}>
            {/* 头部：角色名 + 操作 */}
            <View className={styles.header}>
              <View className={styles.nameRow}>
                <Text className={styles.name}>{character.characterName}</Text>
                <View className={styles.gameTag}>
                  <Text>{isZZZ ? '绝区零' : '异环'}</Text>
                </View>
              </View>
              <View className={styles.actions}>
                <View
                  className={classnames(styles.actionBtn, styles.actionBtnToggle)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleExpanded(character.id);
                  }}
                >
                  <Text>{expanded ? '收起' : '展开'}</Text>
                </View>
                <View
                  className={styles.actionBtn}
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(character);
                  }}
                >
                  <Text>编辑</Text>
                </View>
                <View
                  className={classnames(styles.actionBtn, styles.actionBtnDanger)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(character);
                  }}
                >
                  <Text>删除</Text>
                </View>
              </View>
            </View>

            {/* 内容：套装 + 词条优先级（折叠态不渲染，省图片加载与渲染开销） */}
            {expanded && (
              <>
            <View className={styles.body} style={bodyPanelStyle}>
              {/* 驱动盘套装（绝区零，可选字段，未选择时不展示） */}
              {isZZZ && (character.config as ZZZBuildConfig).equipmentSets.length > 0 && (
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
              )}

              {/* 卡带（异环，可选字段，未选择时不展示） */}
              {!isZZZ && (character.config as ReversalBuildConfig).cassette && (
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

              {/* 技能养成目标（可选，仅展示已填写的技能，双游戏通用） */}
              {skillEntries.length > 0 && (
                <View className={styles.section}>
                  <Text className={styles.sectionLabel}>技能养成</Text>
                  <View className={styles.skillList}>
                    {skillEntries.map(({ label, level, dot }) => (
                      <View key={label} className={styles.skillBadge}>
                        <View className={classnames(styles.skillDot, dot)} />
                        <Text className={styles.skillBadgeName}>{label}</Text>
                        <Text className={styles.skillLevel}>Lv{level}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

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

            {/* 时间信息 + 翻面提示（单行紧凑布局） */}
            <View className={styles.footer}>
              <View className={styles.timeGroup}>
                <Text className={styles.time}>创建于 {formatDateTime(character.createdAt)}</Text>
                {character.updatedAt !== character.createdAt && (
                  <Text className={styles.time}>更新于 {formatDateTime(character.updatedAt)}</Text>
                )}
              </View>
              <Text className={styles.flipHint}>点击卡片翻面 ↻</Text>
            </View>
              </>
            )}
          </View>
        </View>

        {/* 背面：毕业面板数值 */}
        <View className={styles.cardBack}>
          <View className={styles.backHeader}>
            <Text className={styles.backTitle}>毕业面板</Text>
            <Text className={styles.backName}>{character.characterName}</Text>
          </View>
          {panelEntries.length > 0 ? (
            <View className={styles.backList}>
              {panelEntries.map(({ label, value }) => (
                <View key={label} className={styles.backRow}>
                  <Text className={styles.backRowName}>{label}</Text>
                  <Text className={styles.backRowValue}>{value}</Text>
                </View>
              ))}
            </View>
          ) : (
            <View className={styles.backEmpty}>
              <Text className={styles.backEmptyText}>暂未设置毕业面板</Text>
              <Text className={styles.backEmptyHint}>编辑角色可添加面板数值</Text>
            </View>
          )}
          <View className={styles.backFooter}>
            <Text className={styles.backFooterText}>点击返回正面 ↺</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default CharacterCard;
