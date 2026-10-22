/**
 * CDN 映射表生成公共模块（供 sync-portraits-to-cdn.js / fetch-wiki-assets.js 共用）
 */
const fs = require('fs');
const path = require('path');

const GITHUB_REPO = 'nvkkk03/gacha-tool-assets';
const GIT_BRANCH = 'main';
const DATA_OUT = path.resolve(__dirname, '../src/data/characterImages.ts');

function cdnUrl(relPath) {
  return `https://cdn.jsdelivr.net/gh/${GITHUB_REPO}@${GIT_BRANCH}/${relPath
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/')}`;
}

// 缓存穿透版本号：每次生成新值，URL 带 ?v= 使 jsDelivr 与微信图片缓存失效
function makeVersion() {
  return new Date()
    .toISOString()
    .replace(/[-:TZ.]/g, '')
    .slice(0, 14);
}

function generateMapping(manifest) {
  const zzzChars = {};
  const zzzSkins = {};
  const revChars = {};
  const setIcons = {};

  for (const [name, entry] of Object.entries(manifest.zzzCharacters || {})) {
    if (entry.ok) zzzChars[name] = cdnUrl(`zzz/characters/${entry.file || `${name}.png`}`);
  }
  for (const [name, skins] of Object.entries(manifest.zzzSkins || {})) {
    const skinMap = {};
    for (const [label, entry] of Object.entries(skins || {})) {
      if (entry.ok) skinMap[label] = cdnUrl(`zzz/skins/${name}-${label}.png`);
    }
    if (Object.keys(skinMap).length > 0) {
      zzzSkins[name] = skinMap;
    }
  }
  for (const [name, entry] of Object.entries(manifest.reversalCharacters || {})) {
    if (entry.ok) revChars[name] = cdnUrl(`reversal/characters/${entry.file || `${name}.png`}`);
  }
  for (const [setId, entry] of Object.entries(manifest.zzzSets || {})) {
    if (entry.ok) setIcons[setId] = cdnUrl(`zzz/sets/${setId}.png`);
  }

  const cdnVersion = makeVersion();

  const ts = `// ============================================
// 游戏素材 CDN 映射表（由 scripts 自动生成，勿手改）
// 图源：立绘/原皮 + 立绘/皮肤（游戏解包原图，版权归原游戏所有）+ B站游戏 wiki（异环/驱动盘）
// 图床：GitHub + jsDelivr（仓库：${GITHUB_REPO}）
// ============================================

export type GameImageMap = Record<string, string>;

// 皮肤立绘映射：角色名 -> { 皮肤标识 -> URL }
export type CharacterSkinMap = Record<string, Record<string, string>>;

// 立绘选项（供选择器使用）
export interface CharacterSkinOption {
  label: string;
  url: string;
}

// CDN 基础路径
export const CDN_BASE = 'https://cdn.jsdelivr.net/gh/${GITHUB_REPO}@${GIT_BRANCH}';

// 缓存穿透版本号（每次同步素材后自动更新）
export const CDN_VERSION = '${cdnVersion}';

// 绝区零角色立绘（角色名 -> URL）
export const ZZZ_CHARACTER_IMAGES: GameImageMap = ${JSON.stringify(zzzChars, null, 2)};

// 绝区零角色皮肤立绘
export const ZZZ_CHARACTER_SKINS: CharacterSkinMap = ${JSON.stringify(zzzSkins, null, 2)};

// 异环角色立绘（角色名 -> URL）
export const REVERSAL_CHARACTER_IMAGES: GameImageMap = ${JSON.stringify(revChars, null, 2)};

// 绝区零驱动盘套装图标（套装ID -> URL）
export const ZZZ_SET_ICONS: GameImageMap = ${JSON.stringify(setIcons, null, 2)};

// 获取角色默认（原皮）立绘 URL
export const getCharacterImageUrl = (name: string, gameType: 'zzz' | 'reversal'): string | undefined => {
  const map = gameType === 'zzz' ? ZZZ_CHARACTER_IMAGES : REVERSAL_CHARACTER_IMAGES;
  const url = map[name];
  return url ? \`\${url}?v=\${CDN_VERSION}\` : undefined;
};

// 获取指定皮肤立绘 URL
export const getCharacterSkinUrl = (name: string, label: string): string | undefined => {
  const url = ZZZ_CHARACTER_SKINS[name]?.[label];
  return url ? \`\${url}?v=\${CDN_VERSION}\` : undefined;
};

// 获取角色可用立绘选项（含皮肤；无皮肤返回空数组）
export const getCharacterSkins = (name: string): CharacterSkinOption[] => {
  const skins = ZZZ_CHARACTER_SKINS[name];
  if (!skins) return [];
  return Object.entries(skins).map(([label, url]) => ({ label, url: \`\${url}?v=\${CDN_VERSION}\` }));
};

// 获取角色最终展示立绘 URL（未选皮肤或皮肤缺失时回退原皮）
export const getCharacterPortraitUrl = (
  name: string,
  gameType: 'zzz' | 'reversal',
  portrait?: string
): string | undefined => {
  if (gameType === 'zzz' && portrait) {
    const skinUrl = ZZZ_CHARACTER_SKINS[name]?.[portrait];
    if (skinUrl) return \`\${skinUrl}?v=\${CDN_VERSION}\`;
  }
  return getCharacterImageUrl(name, gameType);
};

// 获取绝区零驱动盘套装图标 URL
export const getSetIconUrl = (setId: string): string | undefined => {
  const url = ZZZ_SET_ICONS[setId];
  return url ? \`\${url}?v=\${CDN_VERSION}\` : undefined;
};
`;

  fs.writeFileSync(DATA_OUT, ts, 'utf-8');
  console.log(`\n[map] 已生成 ${path.relative(path.resolve(__dirname, '..'), DATA_OUT)}`);
  console.log(`[map] ZZZ 立绘 ${Object.keys(zzzChars).length} | ZZZ 皮肤 ${Object.keys(zzzSkins).length} 个角色 | 异环立绘 ${Object.keys(revChars).length} | 套装图标 ${Object.keys(setIcons).length} | 版本 ${cdnVersion}`);
}

module.exports = { GITHUB_REPO, GIT_BRANCH, generateMapping };
