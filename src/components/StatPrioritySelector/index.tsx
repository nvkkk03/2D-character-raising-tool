import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import DragSortList from '@/components/DragSortList';
import type { PriorityGroup, StatOption } from '@/types';

interface SelectedStat {
  type: string;
  name: string;
}

interface StatPrioritySelectorProps {
  title: string;
  availableStats: StatOption[];
  value: PriorityGroup<string>[];
  onChange: (value: PriorityGroup<string>[]) => void;
}

// 词条优先级选择器：上方词条池点击添加，下方优先级列表拖拽排序（按住 ☰ 上下拖动）
const StatPrioritySelector: React.FC<StatPrioritySelectorProps> = ({
  title,
  availableStats,
  value,
  onChange
}) => {
  // 将优先级组展开为有序已选列表（每个词条独占一个优先级）
  const selectedStats: SelectedStat[] = [];
  value.forEach((group) => {
    group.stats.forEach((type) => {
      const stat = availableStats.find((item) => item.type === type);
      if (stat && !selectedStats.some((selected) => selected.type === type)) {
        selectedStats.push({ type, name: stat.name });
      }
    });
  });

  const emit = (stats: SelectedStat[]) => {
    onChange(
      stats.map((stat, index) => ({
        priority: index + 1,
        stats: [stat.type]
      }))
    );
  };

  const addStat = (stat: StatOption) => {
    if (selectedStats.some((selected) => selected.type === stat.type)) {
      return;
    }
    emit([...selectedStats, { type: stat.type, name: stat.name }]);
  };

  const removeStat = (index: number) => {
    emit(selectedStats.filter((_, i) => i !== index));
  };

  const reorderStats = (orderedTypes: string[]) => {
    const byType = new Map(selectedStats.map((stat) => [stat.type, stat]));
    const next = orderedTypes
      .map((type) => byType.get(type))
      .filter((stat): stat is SelectedStat => Boolean(stat));
    if (next.length === selectedStats.length) {
      emit(next);
    }
  };

  return (
    <View className={styles.selector}>
      {/* 可选词条池 */}
      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <Text className={styles.sectionTitleText}>可选词条</Text>
          <Text className={styles.sectionTitleHint}>点击添加</Text>
        </View>
        <View className={styles.statPool}>
          {availableStats.map((stat) => {
            const added = selectedStats.some((selected) => selected.type === stat.type);
            return (
              <View
                key={stat.type}
                className={classnames(styles.statChip, added && styles.statChipAdded)}
                onClick={() => addStat(stat)}
              >
                <Text>{stat.name}</Text>
                {added && <Text className={styles.chipCheck}>✓</Text>}
              </View>
            );
          })}
        </View>
      </View>

      {/* 已选优先级列表（拖拽排序） */}
      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <Text className={styles.sectionTitleText}>{title}</Text>
          <Text className={styles.sectionTitleHint}>按住 ☰ 拖动排序</Text>
        </View>
        {selectedStats.length === 0 ? (
          <View className={styles.emptyHint}>
            <Text>点击上方词条，添加到优先级列表</Text>
          </View>
        ) : (
          <DragSortList
            items={selectedStats.map((stat) => ({ id: stat.type, label: stat.name }))}
            onReorder={reorderStats}
            renderActions={(_, index) => (
              <View
                className={styles.removeBtn}
                onClick={() => removeStat(index)}
              >
                <Text>×</Text>
              </View>
            )}
          />
        )}
      </View>
    </View>
  );
};

export default StatPrioritySelector;
