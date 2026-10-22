import React, { useRef, useState } from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import type { ITouchEvent } from '@tarojs/components';

export interface DragSortItem {
  id: string;
  label: string;
}

interface DragSortListProps {
  items: DragSortItem[];
  onReorder: (orderedIds: string[]) => void;
  /** 行右侧自定义操作区（如删除按钮），渲染在拖拽手柄左侧 */
  renderActions?: (item: DragSortItem, index: number) => React.ReactNode;
}

// 行高常量（rpx，需与 index.module.scss 中 .row 的 height / .list 的 gap 严格一致）
const ROW_HEIGHT_RPX = 88;
const ROW_GAP_RPX = 12;
const STEP_RPX = ROW_HEIGHT_RPX + ROW_GAP_RPX;
// 拖拽激活位移阈值（px），过滤手指抖动误触
const DRAG_SLOP = 10;

const rpxToPx = (rpx: number): number => (rpx * Taro.getSystemInfoSync().windowWidth) / 750;

// 通用拖拽排序列表：手柄触摸拖动跟手，其余行平滑让位，松手一次性提交新顺序
const DragSortList: React.FC<DragSortListProps> = ({ items, onReorder, renderActions }) => {
  const [dragId, setDragId] = useState<string | null>(null);
  const [offsetY, setOffsetY] = useState(0); // 被拖行跟手位移（px）
  const [toIndex, setToIndex] = useState(-1); // 当前目标插入索引
  const startRef = useRef({ y: 0, from: -1, active: false });

  const canDrag = items.length > 1;
  const stepPx = rpxToPx(STEP_RPX);

  const handleTouchStart = (index: number, id: string) => (e: ITouchEvent) => {
    if (!canDrag) return;
    startRef.current = { y: e.touches[0].clientY, from: index, active: false };
    setDragId(id);
    setOffsetY(0);
    setToIndex(index);
  };

  const handleTouchMove = (e: ITouchEvent) => {
    const { y, from, active } = startRef.current;
    if (from < 0) return;
    const delta = e.touches[0].clientY - y;
    // 位移超过阈值才进入拖拽态
    if (!active && Math.abs(delta) < DRAG_SLOP) return;
    startRef.current.active = true;
    const max = items.length - 1;
    // 目标索引 = 起始索引 + 相对位移 ÷ 固定步长（与滚动位置无关）
    const next = Math.max(0, Math.min(max, from + Math.round(delta / stepPx)));
    setOffsetY(delta);
    setToIndex(next);
  };

  const handleTouchEnd = () => {
    const { from, active } = startRef.current;
    if (from < 0) return;
    if (active && toIndex !== from && dragId) {
      const ids = items.map((item) => item.id);
      const [moved] = ids.splice(from, 1);
      ids.splice(toIndex, 0, moved);
      onReorder(ids);
    }
    startRef.current = { y: 0, from: -1, active: false };
    setDragId(null);
    setOffsetY(0);
    setToIndex(-1);
  };

  return (
    <View className={styles.list}>
      {items.map((item, index) => {
        const isDragging = dragId === item.id && startRef.current.active;
        // 让位计算：被拖行从 from 向 toIndex 移动，中间行整体挪一格
        let shift = 0;
        if (dragId && !isDragging && startRef.current.active) {
          const from = startRef.current.from;
          if (from < toIndex && from < index && index <= toIndex) shift = -1;
          else if (toIndex < from && toIndex <= index && index < from) shift = 1;
        }
        const rowStyle: React.CSSProperties = isDragging
          ? { transform: `translateY(${offsetY}px)`, transition: 'none', zIndex: 10 }
          : shift !== 0
            ? { transform: `translateY(${shift * stepPx}px)` }
            : {};
        return (
          <View
            key={item.id}
            className={classnames(
              styles.row,
              isDragging && styles.rowDragging,
              shift !== 0 && styles.rowShifting
            )}
            style={rowStyle}
          >
            <Text className={styles.index}>{String(index + 1).padStart(2, '0')}</Text>
            <Text className={styles.name}>{item.label}</Text>
            {renderActions && (
              <View className={styles.actions}>{renderActions(item, index)}</View>
            )}
            {/* ☰ 拖拽手柄：catchMove 阻止拖拽期间页面滚动穿透，行其余区域仍可正常滚动页面 */}
            <View
              className={classnames(styles.handle, !canDrag && styles.handleDisabled)}
              catchMove
              onTouchStart={handleTouchStart(index, item.id)}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onTouchCancel={handleTouchEnd}
            >
              <Text>☰</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
};

export default DragSortList;
