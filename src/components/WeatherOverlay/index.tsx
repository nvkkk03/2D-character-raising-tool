import React, { useMemo } from 'react';
import { View } from '@tarojs/components';
import styles from './index.module.scss';
import { useSettingsStore } from '@/store/settings';

// 粒子参数（确定性伪随机，避免重渲染抖动）
interface Particle {
  left: number;      // 水平位置（%，可轻微越界）
  delay: number;     // 负值延迟，进入页面时粒子已在半空中
  duration: number;  // 单次下落时长（秒）
  size: number;      // rpx（雨：雨丝长度；雪：雪花直径）
  opacity: number;
}

const RAIN_COUNT = 34;
const SNOW_COUNT = 26;

// 全屏天气氛围层：雨丝快速下落 / 雪花慢落摇摆，不拦截任何触摸操作
const WeatherOverlay: React.FC = () => {
  const weather = useSettingsStore((state) => state.settings.weather);

  const particles = useMemo<Particle[]>(() => {
    if (weather === 'rain') {
      return Array.from({ length: RAIN_COUNT }, (_, i) => ({
        left: ((i * 61) % 104) - 2,
        delay: -(((i * 13) % 30) / 10),
        duration: 0.9 + ((i * 29) % 50) / 100,
        size: 36 + ((i * 23) % 44),
        opacity: 0.22 + ((i * 11) % 26) / 100
      }));
    }
    if (weather === 'snow') {
      return Array.from({ length: SNOW_COUNT }, (_, i) => ({
        left: ((i * 53) % 104) - 2,
        delay: -(((i * 31) % 140) / 10),
        duration: 9 + ((i * 41) % 80) / 10,
        size: 8 + ((i * 37) % 16),
        opacity: 0.35 + ((i * 7) % 40) / 100
      }));
    }
    return [];
  }, [weather]);

  if (weather === 'none') return null;

  const isRain = weather === 'rain';

  return (
    <View className={styles.overlay} aria-hidden>
      {particles.map((p, i) => (
        <View
          key={i}
          className={isRain ? styles.rainDrop : styles.snowFlake}
          style={{
            left: `${p.left}%`,
            width: isRain ? '2rpx' : `${p.size}rpx`,
            height: `${p.size}rpx`,
            opacity: p.opacity,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`
          }}
        />
      ))}
      {/* 环境氛围光：雨=底部湿冷蓝，雪=底部柔白 */}
      <View className={isRain ? styles.rainGlow : styles.snowGlow} />
    </View>
  );
};

export default WeatherOverlay;
