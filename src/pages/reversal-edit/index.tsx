import React, { useMemo, useState } from 'react';
import { View, Text, Input } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import WeatherOverlay from '@/components/WeatherOverlay';
import CharacterNameInput from '@/components/CharacterNameInput';
import StatPrioritySelector from '@/components/StatPrioritySelector';
import { useCharacterStore } from '@/store/character';
import { useThemeClass } from '@/hooks/useTheme';
import {
  REVERSAL_ELEMENT_CASSETTES,
  REVERSAL_UNIVERSAL_CASSETTES
} from '@/data/equipmentSets';
import { REVERSAL_CHARACTERS, filterCharacters } from '@/data/characters';
import {
  isReversalBuild,
  ReversalMainStatNames,
  ReversalSubStatNames,
  ReversalMainStatType,
  ReversalSubStatType,
  ReversalSkillType,
  ReversalSkillNames
} from '@/types';
import type {
  CharacterBuild,
  EquipmentSet,
  PriorityGroup,
  ReversalBuildConfig,
  StatOption
} from '@/types';

// 技能标签配色（对应游戏内技能图标色系：灰/蓝/紫/绿）
const skillTagClass: Record<ReversalSkillType, string> = {
  [ReversalSkillType.BASIC]: styles.skillTagBasic,
  [ReversalSkillType.TRACK]: styles.skillTagTrack,
  [ReversalSkillType.ULTIMATE]: styles.skillTagUltimate,
  [ReversalSkillType.ASSIST]: styles.skillTagAssist
};

// 异环技能等级上限
const REVERSAL_SKILL_MAX_LEVEL = 10;

// 空幕副词条通用配置：暴击率 > 暴击伤害 > 通用伤害增强 > 大攻击 > 小攻击 > 环合强度
const REVERSAL_SUB_STAT_PRESET: PriorityGroup<string>[] = [
  { priority: 1, stats: [ReversalSubStatType.CRIT_RATE] },
  { priority: 2, stats: [ReversalSubStatType.CRIT_DMG] },
  { priority: 3, stats: [ReversalSubStatType.ALL_DMG] },
  { priority: 4, stats: [ReversalSubStatType.ATK_PERCENT] },
  { priority: 5, stats: [ReversalSubStatType.ATK_FLAT] },
  { priority: 6, stats: [ReversalSubStatType.FUSION_INTENSITY] }
];

// 异环角色编辑页（添加 / 编辑复用）
const ReversalEditPage: React.FC = () => {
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

  const initialConfig = editing && isReversalBuild(editing) ? editing.config : undefined;

  const [name, setName] = useState(editing?.characterName ?? '');
  const [selectedCassette, setSelectedCassette] = useState<string>(initialConfig?.cassette ?? '');
  const [mainSelected, setMainSelected] = useState<PriorityGroup<string>[]>(initialConfig?.mainStats ?? []);
  const [subSelected, setSubSelected] = useState<PriorityGroup<string>[]>(initialConfig?.subStats ?? []);
  const [panelStats, setPanelStats] = useState<Partial<Record<ReversalSubStatType, string>>>(
    initialConfig?.panelStats ?? {}
  );
  const [skillTargets, setSkillTargets] = useState<Partial<Record<ReversalSkillType, number>>>(
    initialConfig?.skillTargets ?? {}
  );

  // 角色名联想（空输入时展示全部角色）
  const suggestions = useMemo(() => {
    return filterCharacters(REVERSAL_CHARACTERS, name);
  }, [name]);

  // 已选择的毕业面板属性（按固定顺序展示）
  const selectedPanelTypes = useMemo(
    () => Object.values(ReversalSubStatType).filter((type) => panelStats[type] !== undefined),
    [panelStats]
  );

  // 毕业面板属性增删（选中即加入列表，取消即移除）
  const togglePanelStat = (type: ReversalSubStatType) => {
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
  const handlePanelInput = (type: ReversalSubStatType, value: string) => {
    setPanelStats((prev) => ({ ...prev, [type]: value }));
  };

  // 技能等级输入（1-10，留空视为未设置）
  const handleSkillInput = (type: ReversalSkillType, raw: string) => {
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
      next[type] = Math.min(REVERSAL_SKILL_MAX_LEVEL, num);
      return next;
    });
  };

  // 技能等级步进（未设置时 + 从 1 开始）
  const stepSkill = (type: ReversalSkillType, delta: number) => {
    setSkillTargets((prev) => {
      const next = { ...prev };
      const num = Math.min(REVERSAL_SKILL_MAX_LEVEL, Math.max(1, (next[type] ?? 0) + delta));
      next[type] = num;
      return next;
    });
  };

  // 一键应用空幕副词条通用配置
  const applySubPreset = () => {
    setSubSelected(REVERSAL_SUB_STAT_PRESET.map((group) => ({ ...group })));
    Taro.showToast({ title: '已应用通用配置', icon: 'none' });
  };

  // 词条选项
  const mainStats: StatOption[] = Object.values(ReversalMainStatType).map((type) => ({
    type,
    name: ReversalMainStatNames[type]
  }));
  const subStats: StatOption[] = Object.values(ReversalSubStatType).map((type) => ({
    type,
    name: ReversalSubStatNames[type]
  }));

  const renderCassetteGroup = (title: string, cassettes: EquipmentSet[]) => {
    return (
      <View className={styles.cassetteGroup} key={title}>
        <Text className={styles.categoryTitle}>{title}</Text>
        <View className={styles.cassetteList}>
          {cassettes.map((cassette) => {
            const selected = selectedCassette === cassette.id;
            return (
              <View
                key={cassette.id}
                className={classnames(styles.cassetteItem, selected && styles.cassetteItemSelected)}
                onClick={() => setSelectedCassette((prev) => (prev === cassette.id ? '' : cassette.id))}
              >
                <View className={classnames(styles.radio, selected && styles.radioChecked)}>
                  {selected && <View className={styles.radioDot} />}
                </View>
                <Text className={styles.cassetteName}>{cassette.name}</Text>
                {cassette.element && (
                  <Text className={styles.cassetteElement}>{cassette.element}</Text>
                )}
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  const canSubmit = name.trim() !== '';

  const handleSubmit = () => {
    if (!canSubmit) {
      return;
    }

    const config: ReversalBuildConfig = {
      cassette: selectedCassette,
      mainStats: mainSelected.map((group) => ({
        priority: group.priority,
        stats: group.stats as ReversalMainStatType[]
      })),
      subStats: subSelected.map((group) => ({
        priority: group.priority,
        stats: group.stats as ReversalSubStatType[]
      })),
      // 技能养成目标为可选项，全部未填写时不落库
      ...(Object.keys(skillTargets).length > 0 ? { skillTargets } : {}),
      // 毕业面板为可选项：只保留当前属性池内的键并过滤空白数值，全空不落库
      ...(() => {
        const cleaned: Partial<Record<ReversalSubStatType, string>> = {};
        Object.values(ReversalSubStatType).forEach((type) => {
          const value = panelStats[type]?.trim();
          if (value) cleaned[type] = value;
        });
        return Object.keys(cleaned).length > 0 ? { panelStats: cleaned } : {};
      })()
    };

    const character: CharacterBuild = {
      id: editing?.id ?? `char-${Date.now()}`,
      gameType: 'reversal',
      characterName: name.trim(),
      config,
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

      {/* 技能养成目标（可选，1-10级） */}
      <View className={styles.sectionCard}>
        <View className={styles.sectionTitle}>
          <Text className={styles.sectionTitleText}>技能养成目标</Text>
          <Text className={styles.countBadge}>可选</Text>
        </View>
        <Text className={styles.hint}>为每个技能设置 1-10 级的养成等级要求，可不填</Text>
        <View className={styles.skillRows}>
          {Object.values(ReversalSkillType).map((type) => {
            const level = skillTargets[type];
            return (
              <View key={type} className={styles.skillRow}>
                <View className={classnames(styles.skillTag, skillTagClass[type])}>
                  <Text>{ReversalSkillNames[type]}</Text>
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
                    className={classnames(styles.stepBtn, level === REVERSAL_SKILL_MAX_LEVEL && styles.stepBtnDisabled)}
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

      {/* 卡带选择（12选1，可选） */}
      <View className={styles.sectionCard}>
        <View className={styles.sectionTitle}>
          <Text className={styles.sectionTitleText}>卡带选择</Text>
          <Text className={styles.countBadge}>{selectedCassette ? '12选1' : '可选'}</Text>
        </View>
        {renderCassetteGroup('元素专属卡带', REVERSAL_ELEMENT_CASSETTES)}
        {renderCassetteGroup('通用卡带', REVERSAL_UNIVERSAL_CASSETTES)}
      </View>

      {/* 空幕主词条配置（可选） */}
      <View className={styles.sectionCard}>
        <View className={styles.sectionTitle}>
          <Text className={styles.sectionTitleText}>空幕主词条配置</Text>
          <Text className={styles.countBadge}>可选</Text>
        </View>
        <View className={styles.slotBlock}>
          <Text className={styles.selectorLabel}>主词条优先级</Text>
          <StatPrioritySelector title="主词条优先级" availableStats={mainStats} value={mainSelected} onChange={setMainSelected} />
        </View>
      </View>

      {/* 空幕副词条配置（可选） */}
      <View className={styles.sectionCard}>
        <View className={styles.sectionTitle}>
          <Text className={styles.sectionTitleText}>空幕副词条配置</Text>
          <View className={styles.titleActions}>
            <View className={styles.presetBtn} onClick={applySubPreset}>
              <Text>通用配置</Text>
            </View>
            <Text className={styles.countBadge}>可选</Text>
          </View>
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
          {Object.values(ReversalSubStatType).map((type) => {
            const selected = panelStats[type] !== undefined;
            return (
              <View
                key={type}
                className={classnames(styles.panelChip, selected && styles.panelChipSelected)}
                onClick={() => togglePanelStat(type)}
              >
                <Text>{ReversalSubStatNames[type]}</Text>
              </View>
            );
          })}
        </View>
        {selectedPanelTypes.length > 0 && (
          <View className={styles.panelRows}>
            {selectedPanelTypes.map((type) => (
              <View key={type} className={styles.panelRow}>
                <Text className={styles.panelRowName}>{ReversalSubStatNames[type]}</Text>
                <Input
                  className={styles.panelRowInput}
                  type="text"
                  value={panelStats[type] ?? ''}
                  placeholder="如 22220 / 73.00%"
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

export default ReversalEditPage;
