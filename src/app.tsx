import { useEffect } from 'react';
import { useDidShow, useDidHide } from '@tarojs/taro';
// 全局样式
import './app.scss';
import { initImageCache } from '@/utils/imageCache';

function App(props) {
  // 初始化图片本地持久缓存（清理素材更新后的旧版本缓存文件）
  useEffect(() => {
    initImageCache();
  }, []);

  // 对应 onShow
  useDidShow(() => {});

  // 对应 onHide
  useDidHide(() => {});

  // 注意：Taro 的 App 组件不适合渲染 UI（不会进入页面 DOM），
  // 天气氛围层 WeatherOverlay 在各页面内单独挂载
  return props.children;
}

export default App;
