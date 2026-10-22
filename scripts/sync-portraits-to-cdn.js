/**
 * 立绘同步脚本：立绘/原皮 + 立绘/皮肤 -> assets-cdn
 *
 * 功能：
 *  1. 清空并重建 assets-cdn/zzz/characters/（原皮，唯一图源：立绘/原皮）
 *  2. 清空并重建 assets-cdn/zzz/skins/（皮肤，唯一图源：立绘/皮肤）
 *     皮肤文件命名：{中文名}-{皮肤n|变体-xxx}.png
 *  3. 更新 assets-cdn/manifest.json（zzzCharacters / zzzSkins；sets/reversal 保持不变）
 *  4. 重新生成 src/data/characterImages.ts 映射表（含缓存穿透版本号）
 *
 * 用法：node scripts/sync-portraits-to-cdn.js
 */
const fs = require('fs');
const path = require('path');
const { generateMapping } = require('./lib-cdn-mapping.js');

const SRC_BASE_DIR = path.resolve(__dirname, '../立绘/原皮');
const SRC_SKIN_DIR = path.resolve(__dirname, '../立绘/皮肤');
const CDN_DIR = path.resolve(__dirname, '../assets-cdn');
const TARGET_BASE_DIR = path.join(CDN_DIR, 'zzz/characters');
const TARGET_SKIN_DIR = path.join(CDN_DIR, 'zzz/skins');
const MANIFEST_PATH = path.join(CDN_DIR, 'manifest.json');

function main() {
  if (!fs.existsSync(SRC_BASE_DIR)) {
    console.error(`[fail] 原皮目录不存在: ${SRC_BASE_DIR}`);
    process.exit(1);
  }

  const portraits = fs.readdirSync(SRC_BASE_DIR).filter((f) => /\.png$/i.test(f));
  if (portraits.length === 0) {
    console.error('[fail] 原皮目录为空');
    process.exit(1);
  }
  console.log(`[sync] 原皮: ${portraits.length} 张`);

  // ---- 1. 同步原皮 ----
  fs.rmSync(TARGET_BASE_DIR, { recursive: true, force: true });
  fs.mkdirSync(TARGET_BASE_DIR, { recursive: true });
  let baseSize = 0;
  for (const file of portraits) {
    const src = path.join(SRC_BASE_DIR, file);
    fs.copyFileSync(src, path.join(TARGET_BASE_DIR, file));
    baseSize += fs.statSync(src).size;
  }
  console.log(`[sync] 原皮已写入 assets-cdn/zzz/characters/（共 ${Math.round(baseSize / 1024 / 1024)}MB）`);

  // ---- 2. 同步皮肤 ----
  const skinsByCharacter = new Map(); // 中文名 -> Map(label -> {file, size})
  let skinCount = 0;
  if (fs.existsSync(SRC_SKIN_DIR)) {
    fs.rmSync(TARGET_SKIN_DIR, { recursive: true, force: true });
    fs.mkdirSync(TARGET_SKIN_DIR, { recursive: true });

    const skinFiles = fs.readdirSync(SRC_SKIN_DIR).filter((f) => /\.png$/i.test(f));
    for (const file of skinFiles) {
      // 解析 {中文名}-{label}.png
      const m = file.match(/^(.+?)-(皮肤\d+|变体-.+)\.png$/);
      if (!m) {
        console.warn(`[warn] 皮肤文件命名无法解析，跳过: ${file}`);
        continue;
      }
      const [, name, label] = m;
      if (!portraits.includes(`${name}.png`)) {
        console.warn(`[warn] 皮肤 ${file} 没有对应的原皮，跳过`);
        continue;
      }
      const src = path.join(SRC_SKIN_DIR, file);
      fs.copyFileSync(src, path.join(TARGET_SKIN_DIR, file));
      if (!skinsByCharacter.has(name)) {
        skinsByCharacter.set(name, new Map());
      }
      skinsByCharacter.get(name).set(label, { file, size: fs.statSync(src).size });
      skinCount++;
    }
    console.log(`[sync] 皮肤已写入 assets-cdn/zzz/skins/（${skinCount} 张，覆盖 ${skinsByCharacter.size} 个角色）`);
  } else {
    console.log('[sync] 未找到皮肤目录，跳过皮肤同步');
  }

  // ---- 3. 更新 manifest ----
  let manifest = {
    generatedAt: new Date().toISOString(),
    zzzCharacters: {},
    zzzSkins: {},
    reversalCharacters: {},
    zzzSets: {}
  };
  if (fs.existsSync(MANIFEST_PATH)) {
    try {
      const prev = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
      manifest.reversalCharacters = prev.reversalCharacters || {};
      manifest.zzzSets = prev.zzzSets || {};
    } catch (err) {
      console.warn('[warn] 旧 manifest 解析失败，异环/套装信息将丢失:', err.message);
    }
  }
  manifest.generatedAt = new Date().toISOString();

  const zzzCharacters = {};
  for (const file of portraits) {
    const name = file.replace(/\.png$/i, '');
    zzzCharacters[name] = {
      ok: true,
      file,
      source: '立绘/原皮',
      size: fs.statSync(path.join(SRC_BASE_DIR, file)).size
    };
  }
  manifest.zzzCharacters = zzzCharacters;

  const zzzSkins = {};
  for (const [name, labels] of skinsByCharacter) {
    zzzSkins[name] = {};
    for (const [label, info] of labels) {
      zzzSkins[name][label] = { ok: true, file: info.file, source: '立绘/皮肤', size: info.size };
    }
  }
  manifest.zzzSkins = zzzSkins;

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf-8');
  console.log('[sync] manifest.json 已更新');

  // ---- 4. 重新生成映射表 ----
  generateMapping(manifest);
}

main();
