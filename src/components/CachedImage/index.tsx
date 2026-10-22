import React, { useEffect, useState } from 'react';
import { Image } from '@tarojs/components';
import type { ImageProps } from '@tarojs/components';
import {
  resolveImageUrl,
  removeCachedImage,
  getUrlCandidates,
  isCachedImage,
  noteMirrorSuccess
} from '@/utils/imageCache';

interface CachedImageProps extends Omit<ImageProps, 'src'> {
  src: string;
}

// 带本地持久缓存 + 多镜像容错的图片组件：
// 1. 命中本地缓存直接展示本地文件（秒开）
// 2. 未命中先展示网络图，同时后台下载落地（下次生效）
// 3. 网络加载失败时自动切换 jsDelivr 镜像源重试，会话内记住可用线路
// 4. 本地缓存文件失效（被系统清理等）时自动清除坏条目并回退网络地址
const CachedImage: React.FC<CachedImageProps> = ({ src, onLoad, onError, ...rest }) => {
  // 未命中缓存时首选线路 = 会话内记住的可用镜像（首次为主域）
  const initialDisplay = (): string => {
    const local = resolveImageUrl(src); // 副作用：未命中时排队后台下载落地
    return isCachedImage(src) ? local : getUrlCandidates(src)[0];
  };
  const [display, setDisplay] = useState<string>(initialDisplay);
  const [usingLocal, setUsingLocal] = useState<boolean>(() => isCachedImage(src));
  const [attempt, setAttempt] = useState<number>(0); // 当前镜像候选序号（0 = 首选线路）

  useEffect(() => {
    const local = resolveImageUrl(src);
    const cached = isCachedImage(src);
    setUsingLocal(cached);
    setDisplay(cached ? local : getUrlCandidates(src)[0]);
    setAttempt(0);
  }, [src]);

  const candidates = getUrlCandidates(src);

  return (
    <Image
      {...rest}
      src={display}
      onLoad={(e) => {
        // 远程加载成功：记录实际使用的镜像线路，会话内后续请求优先走它
        if (!usingLocal) {
          noteMirrorSuccess(display);
        }
        onLoad?.(e);
      }}
      onError={(e) => {
        if (usingLocal) {
          // 本地缓存文件加载失败：清除坏条目，回退到网络镜像候选
          removeCachedImage(src);
          setUsingLocal(false);
          setAttempt(0);
          setDisplay(candidates[0]);
          return;
        }
        // 网络加载失败：切换下一个镜像源重试
        if (attempt < candidates.length - 1) {
          const next = attempt + 1;
          setAttempt(next);
          setDisplay(candidates[next]);
          return;
        }
        // 所有镜像均失败，交由上层降级处理（如渐变封面）
        onError?.(e);
      }}
    />
  );
};

export default CachedImage;
