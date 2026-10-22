import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Input } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import WeatherOverlay from '@/components/WeatherOverlay';
import CharacterNameInput from '@/components/CharacterNameInput';
import CachedImage from '@/components/CachedImage';
import StatPrioritySelector from '@/components/StatPrioritySelector';
import { useCharacterStore } from '@/store/character';
import { useThemeClass } from '@/hooks/useTheme';
import { ZZZ_EQUIPMENT_SETS } from '@/data/equipmentSets';
import { ZZZ_CHARACTERS, filterCharacters } from '@/data/characters';
import { getSetIconUrl, getCharacterImageUrl, getCharacterSkins } from '@/data/characterImages';
import {
  isZZZBuild,
  ZZZ_SLOT4_STATS,
  ZZZ_SLOT5_STATS,
  ZZZ_SLOT6_STATS,
  ZZZMainStatNames,
  ZZZSubStatNames,
  ZZZSubStatType,
  ZZZSkillType,
  ZZZSkillNames,
  ZZZPanelStatType,
  ZZZPanelStatNames
} from '@/types';
import type {
  CharacterBuild,
  PriorityGroup,
  StatOption,
  ZZZBuildConfig,
  ZZZMainStatType
} from '@/types';

// 技能标签配色（对应游戏内技能图标色系：灰/银/金/紫/橙）
const skillTagClass: Record<ZZZSkillType, string> = {
  [ZZZSkillType.BASIC]: styles.skillTagBasic,
  [ZZZSkillType.DODGE]: styles.skillTagDodge,
  [ZZZSkillType.SUPPORT]: styles.skillTagSupport,
  [ZZZSkillType.SPECIAL]: styles.skillTagSpecial,
  [ZZZSkillType.CHAIN]: styles.skillTagChain
};

// 绝区零角色编辑页（添加 / 编辑复用）
const ZZZEditPage: React.FC = () => {
  const { params } = useRouter();
  const themeClass = useThemeClass();
  const characters = useCharacterStore((state) => state.characters);
  const addCharacter = useCharacterStore((state) => state.addCharacter);
  const updateCharacter = useCharacterStore((state) => state.updateCharacter);

  // 仅在进入页面时初始化一次编辑目标
  const editing = useMemo<CharacterBuild | undefined>(() => {
    const editId = params.id;
    return editId ? characters.find((item) => item.id === editId) : undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initialConfig = editing && isZZZBuild(editing) ? editing.config : undefined;

  const [name, setName] = useState(editing?.characterName ?? '');
  const [selectedSets, setSelectedSets] = useState<string[]>(initialConfig?.equipmentSets ?? []);
  const [setIconFailed, setSetIconFailed] = useState(false);
  const [selectedPortrait, setSelectedPortrait] = useState<string | undefined>(editing?.portrait);
  const [slot4Selected, setSlot4Selected] = useState<PriorityGroup<string>[]>(initialConfig?.slot4MainStats ?? []);
  const [slot5Selected, setSlot5Selected] = useState<PriorityGroup<string>[]>(initialConfig?.slot5MainStats ?? []);
  const [slot6Selected, setSlot6Selected] = useState<PriorityGroup<string>[]>(initialConfig?.slot6MainStats ?? []);
  const [subSelected, setSubSelected] = useState<PriorityGroup<string>[]>(initialConfig?.subStats ?? []);
  const [skillTargets, setSkillTargets] = useState<Partial<Record<ZZZSkillType, number>>>(
    initialConfig?.skillTargets ?? {}
  );
  const [panelStats, setPanelStats] = useState<Partial<Record<ZZZPanelStatType, string>>>(
    initialConfig?.panelStats ?? {}
  );

  // 角色名联想（空输入时展示全部角色）
  const suggestions = useMemo(() => {
    return filterCharacters(ZZZ_CHARACTERS, name);
  }, [name]);

  // 立绘选择：该角色有皮肤立绘时才提供选项
  const skinOptions = useMemo(() => {
    const trimmed = name.trim();
    if (!trimmed) return [];
    return getCharacterSkins(trimmed);
  }, [name]);

  const basePortraitUrl = useMemo(() => {
    const trimmed = name.trim();
    return trimmed ? getCharacterImageUrl(trimmed, 'zzz') : undefined;
  }, [name]);

  // 切换角色名后，已选皮肤不属于新角色时重置为原皮
  useEffect(() => {
    if (selectedPortrait && !skinOptions.some((skin) => skin.label === selectedPortrait)) {
      setSelectedPortrait(undefined);
    }
  }, [skinOptions, selectedPortrait]);

  // 词条选项
  const slot4Stats: StatOption[] = ZZZ_SLOT4_STATS.map((type) => ({
    type,
    name: ZZZMainStatNames[type]
  }));
  const slot5Stats: StatOption[] = ZZZ_SLOT5_STATS.map((type) => ({
    type,
    name: ZZZMainStatNames[type]
  }));
  const slot6Stats: StatOption[] = ZZZ_SLOT6_STATS.map((type) => ({
    type,
    name: ZZZMainStatNames[type]
  }));
  const subStats: StatOption[] = Object.values(ZZZSubStatType).map((type) => ({
    type,
    name: ZZZSubStatNames[type]
  }));

  // 切换套装选择（最多 3 个）
  const toggleSet = (setId: string) => {
    setSelectedSets((prev) => {
      if (prev.includes(setId)) {
        return prev.filter((id) => id !== setId);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, setId];
    });
  };

  // 技能等级输入（1-16，留空视为未设置）
  const handleSkillInput = (type: ZZZSkillType, raw: string) => {
    setSkillTargets((prev) => {
      const next = { ...prev };
      const trimmed = raw.trim();
      if (!trimmed) {
        delete next[type];
        return next;
      }
      const num = Math.floor(Number(trimmed));
      if (Number.isNaN(num) || num < 1) {
        delete next[type];
        return next;
      }
      next[type] = Math.min(16, num);
      return next;
    });
  };

  // 技能等级步进（未设置时 + 从 1 开始）
  const stepSkill = (type: ZZZSkillType, delta: number) => {
    setSkillTargets((prev) => {
      const next = { ...prev };
      const num = Math.min(16, Math.max(1, (next[type] ?? 0) + delta));
      next[type] = num;
      return next;
    });
  };

  // 已选择的毕业面板属性（按固定顺序展示）
  const selectedPanelTypes = useMemo(
    () => Object.values(ZZZPanelStatType).filter((type) => panelStats[type] !== undefined),
    [panelStats]
  );

  // 毕业面板属性增删（选中即加入列表，取消即移除）
  const togglePanelStat = (type: ZZZPanelStatType) => {
    setPanelStats((prev) => {
      const next = { ...prev };
      if (next[type] !== undefined) {
        delete next[type];
      } else {
        next[type] = '';
      }
      return next;
    });
  };

  // 毕业面板数值输入（自由文本，提交时过滤空白项）
  const handlePanelInput = (type: ZZZPanelStatType, value: string) => {
    setPanelStats((prev) => ({ ...prev, [type]: value }));
  };

  const canSubmit = name.trim() !== '';

  const handleSubmit = () => {
    if (!canSubmit) {
      return;
    }

    const config: ZZZBuildConfig = {
      equipmentSets: selectedSets,
      slot4MainStats: slot4Selected.map((group) => ({
        priority: group.priority,
        stats: group.stats as ZZZMainStatType[]
      })),
      slot5MainStats: slot5Selected.map((group) => ({
        priority: group.priority,
        stats: group.stats as ZZZMainStatType[]
      })),
      slot6MainStats: slot6Selected.map((group) => ({
        priority: group.priority,
        stats: group.stats as ZZZMainStatType[]
      })),
      subStats: subSelected.map((group) => ({
        priority: group.priority,
        stats: group.stats as ZZZSubStatType[]
      })),
      // 技能养成目标为可选项，全部未填写时不落库
      ...(Object.keys(skillTargets).length > 0 ? { skillTargets } : {}),
      // 毕业面板为可选项：只保留当前属性池内的键并过滤空白数值，全空不落库
      ...(() => {
        const cleaned: Partial<Record<ZZZPanelStatType, string>> = {};
        Object.values(ZZZPanelStatType).forEach((type) => {
          const value = panelStats[type]?.trim();
          if (value) cleaned[type] = value;
        });
        return Object.keys(cleaned).length > 0 ? { panelStats: cleaned } : {};
      })()
    };

    const character: CharacterBuild = {
      id: editing?.id ?? `char-${Date.now()}`,
      gameType: 'zzz',
      characterName: name.trim(),
      config,
      portrait: selectedPortrait || undefined,
      createdAt: editing?.createdAt ?? Date.now(),
      updatedAt: Date.now()
    };

    if (editing) {
      updateCharacter(editing.id, character);
    } else {
      addCharacter(character);
    }

    Taro.showToast({ title: editing ? '已保存' : '创建成功', icon: 'success' });
    setTimeout(() => {
      Taro.navigateBack();
    }, 600);
  };

  return (
    <View className={`${styles.page} ${themeClass}`}>
      {/* 全屏天气氛围层（跟随设置：雨/雪） */}
      <WeatherOverlay />
      {/* 角色名称 */}
      <View className={styles.sectionCard}>
        <View className={styles.sectionTitle}>
          <Text className={styles.sectionTitleText}>角色名称</Text>
        </View>
        <CharacterNameInput
          value={name}
          suggestions={suggestions}
          onChange={setName}
        />
      </View>

      {/* 立绘选择（仅当该角色有皮肤立绘时显示） */}
      {skinOptions.length > 0 && (
        <View className={styles.sectionCard}>
          <View className={styles.sectionTitle}>
            <Text className={styles.sectionTitleText}>立绘选择</Text>
            <Text className={styles.countBadge}>共 {skinOptions.length + 1} 套</Text>
          </View>
          <View className={styles.portraitRow}>
            <View
              className={classnames(styles.portraitItem, !selectedPortrait && styles.portraitSelected)}
              onClick={() => setSelectedPortrait(undefined)}
            >
              {basePortraitUrl ? (
                <CachedImage className={styles.portraitThumb} src={basePortraitUrl} mode="aspectFill" />
              ) : (
                <View className={styles.portraitThumb} />
              )}
              <Text className={styles.portraitLabel}>原皮</Text>
            </View>
            {skinOptions.map((skin) => (
              <View
                key={skin.label}
                className={classnames(
                  styles.portraitItem,
                  selectedPortrait === skin.label && styles.portraitSelected
                )}
                onClick={() => setSelectedPortrait(skin.label)}
              >
                <CachedImage className={styles.portraitThumb} src={skin.url} mode="aspectFill" />
                <Text className={styles.portraitLabel}>{skin.label}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* 技能养成目标（可选，1-16级） */}
      <View className={styles.sectionCard}>
        <View className={styles.sectionTitle}>
          <Text className={styles.sectionTitleText}>技能养成目标</Text>
          <Text className={styles.countBadge}>可选</Text>
        </View>
        <Text className={styles.hint}>为每个技能设置 1-16 级的养成等级要求，可不填</Text>
        <View className={styles.skillRows}>
          {Object.values(ZZZSkillType).map((type) => {
            const level = skillTargets[type];
            return (
              <View key={type} className={styles.skillRow}>
                <View className={classnames(styles.skillTag, skillTagClass[type])}>
                  <Text>{ZZZSkillNames[type]}</Text>
                </View>
                <View className={styles.stepper}>
                  <View
                    className={classnames(styles.stepBtn, !level && styles.stepBtnDisabled)}
                    onClick={() => stepSkill(type, -1)}
                  >
                    <Text>−</Text>
                  </View>
                  <Input
                    className={styles.stepInput}
                    type="number"
                    value={level != null ? String(level) : ''}
                    placeholder="未设置"
                    placeholderClass={styles.stepPlaceholder}
                    onInput={(e) => handleSkillInput(type, e.detail.value)}
                  />
                  <View
                    className={classnames(styles.stepBtn, level === 16 && styles.stepBtnDisabled)}
                    onClick={() => stepSkill(type, 1)}
                  >
                    <Text>+</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* 驱动盘套装选择（最多3个，可选） */}
      <View className={styles.sectionCard}>
        <View className={styles.sectionTitle}>
          <Text className={styles.sectionTitleText}>驱动盘套装</Text>
          <Text className={styles.countBadge}>
            {selectedSets.length > 0 ? `已选 ${selectedSets.length}/3` : '可选'}
          </Text>
        </View>
        <Text className={styles.hint}>可选：最多选择 3 个套装，编号代表选择顺序，可不填</Text>
        <View className={styles.setGrid}>
          {ZZZ_EQUIPMENT_SETS.map((set) => {
            const order = selectedSets.indexOf(set.id);
            const selected = order > -1;
            const disabled = !selected && selectedSets.length >= 3;
            const iconUrl = getSetIconUrl(set.id);
            return (
              <View
                key={set.id}
                className={classnames(
                  styles.setItem,
                  selected && styles.setItemSelected,
                  disabled && styles.setItemDisabled
                )}
                onClick={() => toggleSet(set.id)}
              >
                <View className={classnames(styles.checkbox, selected && styles.checkboxChecked)}>
                  {selected && <Text>✓</Text>}
                </View>
                {!setIconFailed && iconUrl && (
                  <CachedImage
                    className={styles.setIcon}
                    src={iconUrl}
                    mode="aspectFill"
                    onError={() => setSetIconFailed(true)}
                  />
                )}
                <Text className={styles.setName}>{set.name}</Text>
                {selected && (
                  <View className={styles.orderBadge}>
                    <Text>{order + 1}</Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </View>

      {/* 主词条配置（可选） */}
      <View className={styles.sectionCard}>
        <View className={styles.sectionTitle}>
          <Text className={styles.sectionTitleText}>主词条配置</Text>
          <Text className={styles.countBadge}>可选</Text>
        </View>
        <View className={styles.slotBlock}>
          <Text className={styles.selectorLabel}>4号位主词条优先级</Text>
          <StatPrioritySelector title="4号位优先级" availableStats={slot4Stats} value={slot4Selected} onChange={setSlot4Selected} />
        </View>
        <View className={styles.slotBlock}>
          <Text className={styles.selectorLabel}>5号位主词条优先级</Text>
          <StatPrioritySelector title="5号位优先级" availableStats={slot5Stats} value={slot5Selected} onChange={setSlot5Selected} />
        </View>
        <View className={styles.slotBlock}>
          <Text className={styles.selectorLabel}>6号位主词条优先级</Text>
          <StatPrioritySelector title="6号位优先级" availableStats={slot6Stats} value={slot6Selected} onChange={setSlot6Selected} />
        </View>
      </View>

      {/* 副词条配置（可选） */}
      <View className={styles.sectionCard}>
        <View className={styles.sectionTitle}>
          <Text className={styles.sectionTitleText}>副词条配置</Text>
          <Text className={styles.countBadge}>可选</Text>
        </View>
        <StatPrioritySelector title="副词条优先级" availableStats={subStats} value={subSelected} onChange={setSubSelected} />
      </View>

      {/* 毕业面板（可选，卡片翻转背面展示） */}
      <View className={styles.sectionCard}>
        <View className={styles.sectionTitle}>
          <Text className={styles.sectionTitleText}>毕业面板</Text>
          <Text className={styles.countBadge}>可选</Text>
        </View>
        <Text className={styles.hint}>点选属性并填写数值，将展示在卡片翻转后的背面</Text>
        <View className={styles.panelChips}>
          {Object.values(ZZZPanelStatType).map((type) => {
            const selected = panelStats[type] !== undefined;
            return (
              <View
                key={type}
                className={classnames(styles.panelChip, selected && styles.panelChipSelected)}
                onClick={() => togglePanelStat(type)}
              >
                <Text>{ZZZPanelStatNames[type]}</Text>
              </View>
            );
          })}
        </View>
        {selectedPanelTypes.length > 0 && (
          <View className={styles.panelRows}>
            {selectedPanelTypes.map((type) => (
              <View key={type} className={styles.panelRow}>
                <Text className={styles.panelRowName}>{ZZZPanelStatNames[type]}</Text>
                <Input
                  className={styles.panelRowInput}
                  type="text"
                  value={panelStats[type] ?? ''}
                  placeholder="如 3200 / 24.5%"
                  placeholderClass={styles.panelPlaceholder}
                  onInput={(e) => handlePanelInput(type, e.detail.value)}
                />
                <View className={styles.panelRowRemove} onClick={() => togglePanelStat(type)}>
                  <Text>×</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* 底部操作栏 */}
      <View className={styles.footer}>
        <View className={styles.btnGhost} onClick={() => Taro.navigateBack()}>
          <Text>取消</Text>
        </View>
        <View
          className={classnames(styles.btnPrimary, !canSubmit && styles.btnDisabled)}
          onClick={handleSubmit}
        >
          <Text>{editing ? '保存' : '创建'}</Text>
        </View>
      </View>
    </View>
  );
};

export default ZZZEditPage;
