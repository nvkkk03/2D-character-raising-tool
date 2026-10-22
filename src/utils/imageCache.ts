import Taro from '@tarojs/taro';
import { CDN_VERSION } from '@/data/characterImages';

/**
 * 图片本地持久缓存：
 * - 首次访问网络图片时，先按原 URL 正常展示，同时后台下载并落地到用户文件目录
 * - 之后所有访问直接读本地文件，不受 CDN 版本号 / 网络影响
 * - 缓存清单按完整 URL（含 ?v= 版本号）作键；素材更新后旧版本条目自动清理
 */

const CACHE_STORAGE_KEY = 'gacha-tool-image-cache-v1';
const MAX_CONCURRENCY = 4; // 后台下载并发上限

type CacheMap = Record<string, string>; // CDN URL -> 本地落地文件路径

let cacheMap: CacheMap | null = null;
const inflight = new Set<string>();
const queue: string[] = [];
let activeCount = 0;

function loadCache(): CacheMap {
  if (cacheMap) return cacheMap;
  try {
    const stored = Taro.getStorageSync(CACHE_STORAGE_KEY);
    cacheMap = stored && typeof stored === 'object' ? (stored as CacheMap) : {};
  } catch (err) {
    console.error('[ImageCache] 读取缓存清单失败:', err);
    cacheMap = {};
  }
  return cacheMap;
}

// ==================== CDN 多镜像容错 ====================

// jsDelivr 镜像域列表（同内容不同线路，主域不可达时按序切换）
const MIRROR_HOSTS = ['cdn.jsdelivr.net', 'fastly.jsdelivr.net', 'gcore.jsdelivr.net'];
let preferredMirror = 0; // 会话内最后一次成功的镜像序号，后续请求优先使用

export const getMirrorCount = (): number => MIRROR_HOSTS.length;

// 生成同内容的多镜像候选 URL（非 jsDelivr 链接原样返回单项）
export const getUrlCandidates = (url: string): string[] => {
  if (!url.includes(MIRROR_HOSTS[0])) return [url];
  return MIRROR_HOSTS.map((_, i) =>
    url.replace(MIRROR_HOSTS[0], MIRROR_HOSTS[(preferredMirror + i) % MIRROR_HOSTS.length])
  );
};

// 某个镜像加载成功后，会话内记住它，后续请求优先走该线路
export const noteMirrorSuccess = (successfulUrl: string): void => {
  const host = MIRROR_HOSTS.find((h) => successfulUrl.includes(h));
  if (host) {
    preferredMirror = MIRROR_HOSTS.indexOf(host);
  }
};

export const isCachedImage = (url: string): boolean => {
  if (!url) return false;
  return !!loadCache()[url];
};

function persistCache(): void {
  if (!cacheMap) return;
  try {
    Taro.setStorageSync(CACHE_STORAGE_KEY, cacheMap);
  } catch (err) {
    console.error('[ImageCache] 写入缓存清单失败:', err);
  }
}

async function downloadAndSave(url: string): Promise<void> {
  // 多镜像依次尝试，全部失败才抛错；缓存清单始终以原始 URL 作键
  const candidates = getUrlCandidates(url);
  let lastError: unknown = null;
  for (let i = 0; i < candidates.length; i += 1) {
    try {
      const downloaded = await Taro.downloadFile({ url: candidates[i] });
      if (downloaded.statusCode !== 200 || !downloaded.tempFilePath) {
        lastError = new Error(`HTTP ${downloaded.statusCode}`);
        continue;
      }
      noteMirrorSuccess(candidates[i]);
      const savedPath = await new Promise<string>((resolve, reject) => {
        Taro.getFileSystemManager().saveFile({
          tempFilePath: downloaded.tempFilePath,
          success: (res) => resolve(res.savedFilePath),
          fail: (err) => reject(new Error(err.errMsg || 'saveFile 失败'))
        });
      });
      const map = loadCache();
      map[url] = savedPath;
      persistCache();
      return;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError ?? new Error('所有 CDN 镜像下载失败');
}

function pumpQueue(): void {
  while (activeCount < MAX_CONCURRENCY && queue.length > 0) {
    const url = queue.shift();
    if (!url || inflight.has(url)) continue;
    inflight.add(url);
    activeCount += 1;
    downloadAndSave(url)
      .catch((err) => console.warn('[ImageCache] 后台下载失败:', url, err))
      .finally(() => {
        inflight.delete(url);
        activeCount -= 1;
        pumpQueue();
      });
  }
}

// 同步解析：命中返回本地路径；未命中先返回原 URL 并排队后台落地（下次生效）
export const resolveImageUrl = (url: string): string => {
  if (!url) return url;
  const map = loadCache();
  const cached = map[url];
  if (cached) return cached;
  if (!inflight.has(url)) {
    queue.push(url);
    pumpQueue();
  }
  return url;
};

// 移除指定 URL 的缓存条目（本地文件失效时自愈）
export const removeCachedImage = (url: string): void => {
  const map = loadCache();
  if (map[url]) {
    try {
      Taro.getFileSystemManager().unlinkSync(map[url]);
    } catch {
      /* 文件已不存在，忽略 */
    }
    delete map[url];
    persistCache();
  }
};

// 启动初始化：清理已失效的旧版本缓存条目（素材更新后 ?v= 变化，旧文件成为垃圾）
export const initImageCache = (): void => {
  const map = loadCache();
  const fs = Taro.getFileSystemManager();
  let changed = false;
  for (const [url, savedPath] of Object.entries(map)) {
    if (!url.endsWith(`?v=${CDN_VERSION}`)) {
      try {
        fs.unlinkSync(savedPath);
      } catch {
        /* 文件已不存在，忽略 */
      }
      delete map[url];
      changed = true;
    }
  }
  if (changed) {
    persistCache();
    console.info(`[ImageCache] 已清理旧版本缓存，当前 ${Object.keys(map).length} 张`);
  }
};
