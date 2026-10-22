/**
 * 游戏素材抓取脚本：B站游戏 wiki (MediaWiki API) -> assets-cdn/
 *
 * 职责：
 *  1. 异环角色立绘（命名不统一，按「竖图优先、跳过 GIF」策略智能挑选）
 *  2. 绝区零驱动盘套装图标（wiki 文件名规律：驱动盘-{套装名}.png，原图下载）
 *  3. 生成 assets-cdn/manifest.json（抓取报告）
 *  4. 生成 src/data/characterImages.ts（角色名/套装ID -> jsDelivr CDN URL 映射）
 *
 * 注意：绝区零角色立绘已改用游戏解包原图（立绘/原皮），
 *       由 scripts/sync-portraits-to-cdn.js 管理，本脚本不再抓取。
 *
 * 用法：
 *  node scripts/fetch-wiki-assets.js             # 完整抓取 + 生成映射表
 *  node scripts/fetch-wiki-assets.js --retry-missed  # 补救未命中的异环角色
 *  node scripts/fetch-wiki-assets.js --map-only  # 只根据本地已下载文件重新生成映射表
 */
const fs = require('fs');
const path = require('path');

// ==================== 配置 ====================

const { generateMapping } = require('./lib-cdn-mapping.js');

const ZZZ_WIKI_API = 'https://wiki.biligame.com/zzz/api.php';
const YH_WIKI_API = 'https://wiki.biligame.com/yh/api.php';

const CHAR_THUMB_WIDTH = 1000; // 立绘缩略图宽度
const REQUEST_TIMEOUT = 30000;
const RETRY_TIMES = 2;
const DELAY_MS = 300; // 请求间隔，对 wiki 保持礼貌

const ROOT = path.resolve(__dirname, '..');
const CDN_DIR = path.join(ROOT, 'assets-cdn');

// ==================== 目标清单（与 src/data 保持一致） ====================

const ZZZ_SETS = [
  ['zzz_thorn_rose', '荆棘玫瑰'],
  ['zzz_prophecy_oath', '谶羽之誓'],
  ['zzz_dawn_chronicle', '拂晓行纪'],
  ['zzz_howling_salon', '呼啸沙龙'],
  ['zzz_aurora_aria', '流光咏叹'],
  ['zzz_ocean_ballad', '沧浪行歌'],
  ['zzz_moonlight_ballad', '月光骑士颂'],
  ['zzz_dawn_blossom', '拂晓生花'],
  ['zzz_shadow_companion', '如影相随'],
  ['zzz_phaethon_song', '法厄同之歌'],
  ['zzz_serene_song', '静听嘉音'],
  ['zzz_branch_song', '折枝剑歌'],
  ['zzz_shatter_disco', '震星迪斯科'],
  ['zzz_soul_rock', '灵魂摇滚'],
  ['zzz_freedom_blues', '自由蓝调'],
  ['zzz_swing_jazz', '摇摆爵士'],
  ['zzz_pufferfish', '河豚电音'],
  ['zzz_woodpecker', '啄木鸟电音'],
  ['zzz_hormone_punk', '激素朋克'],
  ['zzz_fang_metal', '獠牙重金属'],
  ['zzz_chaos_metal', '混沌重金属'],
  ['zzz_thunder_metal', '雷暴重金属'],
  ['zzz_polar_metal', '极地重金属'],
  ['zzz_inferno_metal', '炎狱重金属'],
  ['zzz_mountain_king', '山大王'],
  ['zzz_immovable_self', '云岿如我'],
  ['zzz_snow_rabbit_wonderland', '雪兔梦游仙境'],
  ['zzz_prisoners_notes', '囚徒手记']
];

// 异环立绘已改为手动维护（assets-cdn/reversal/characters/，文件名 = 角色名），
// 此清单仅用于新增角色的补充抓取；本地已存在的文件会被跳过，不会被覆盖。
const REVERSAL_CHARACTERS = [
  '九原', '伊洛伊', '哈索尔', '娜娜莉', '安魂曲', '早雾', '残虹', '浔',
  '灵可', '白藏', '真红', '薄荷', '达芙蒂尔', '零(女)'
];

// ==================== 基础工具 ====================

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJson(url) {
  for (let attempt = 0; attempt <= RETRY_TIMES; attempt++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) GameToolAssetFetcher/1.0',
          'Referer': 'https://wiki.biligame.com/'
        }
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      if (attempt === RETRY_TIMES) throw err;
      console.warn(`  [retry] ${attempt + 1}/${RETRY_TIMES}: ${err.message}`);
      await sleep(3000); // 被限流时等待更久
    }
  }
}

async function downloadTo(url, filePath) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT * 2);
  const res = await fetch(url, {
    signal: controller.signal,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) GameToolAssetFetcher/1.0',
      'Referer': 'https://wiki.biligame.com/'
    }
  });
  clearTimeout(timer);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buffer = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, buffer);
  return buffer.length;
}

// 按 wiki 文件名获取 800~1000px 缩略图 URL（MediaWiki imageinfo）
async function getThumbUrl(apiBase, fileName, width) {
  const params = `titles=File:${encodeURIComponent(fileName)}&prop=imageinfo&iiprop=url|size&iiurlwidth=${width}`;
  const data = await fetchJson(`${apiBase}?action=query&format=json&${params}`);
  const pages = Object.values(data.query.pages);
  const info = pages[0] && pages[0].imageinfo && pages[0].imageinfo[0];
  return info ? info.thumburl || info.url : undefined;
}

// 前缀搜索 wiki 文件，返回 [{ name, width, height }]
async function searchImages(apiBase, prefix, limit = 50) {
  const params = `list=allimages&aiprefix=${encodeURIComponent(prefix)}&aiprop=url|size&ailimit=${limit}`;
  const data = await fetchJson(`${apiBase}?action=query&format=json&${params}`);
  return ((data.query || {}).allimages || []).map((item) => ({
    name: item.name,
    width: item.width,
    height: item.height
  }));
}

// 通过角色 wiki 页面反查图片文件名（不受文件名前缀限制）
// 返回 [{ name, width, height }]，name 已去掉「文件:」前缀
async function searchPageImages(apiBase, pageTitle) {
  const params = `prop=images&titles=${encodeURIComponent(pageTitle)}&imlimit=500`;
  const data = await fetchJson(`${apiBase}?action=query&format=json&${params}`);
  const page = Object.values((data.query || {}).pages || {})[0];
  const titles = ((page || {}).images || []).map((item) => item.title.replace(/^文件:/, ''));
  if (titles.length === 0) return [];
  // 再批量查询尺寸信息
  const sizeParams = `titles=${titles
    .slice(0, 50)
    .map((t) => `File:${t}`)
    .map(encodeURIComponent)
    .join('|')}&prop=imageinfo&iiprop=url|size`;
  const sizeData = await fetchJson(`${apiBase}?action=query&format=json&${sizeParams}`);
  const result = [];
  for (const p of Object.values((sizeData.query || {}).pages || {})) {
    const info = p.imageinfo && p.imageinfo[0];
    if (info && p.title) {
      result.push({ name: p.title.replace(/^文件:/, ''), width: info.width, height: info.height });
    }
  }
  return result;
}

// ==================== 抓取策略 ====================

// 绝区零立绘：优先精确匹配 {name}立绘.png，其次 {name}*立绘*.png
async function fetchZZZCharacter(name, outPath) {
  const files = await searchImages(ZZZ_WIKI_API, name);
  const exact = files.find((f) => f.name === `${name}立绘.png`);
  const loose = files.find((f) => f.name.startsWith(name) && f.name.includes('立绘') && f.name.endsWith('.png'));
  const target = exact || loose;
  if (!target) return { ok: false, reason: '未找到立绘文件' };
  const url = await getThumbUrl(ZZZ_WIKI_API, target.name, CHAR_THUMB_WIDTH);
  if (!url) return { ok: false, reason: '未获取到图片 URL' };
  const size = await downloadTo(url, outPath);
  return { ok: true, file: target.name, size };
}

// 绝区零驱动盘套装图标：驱动盘-{套装名}.png，缺失时回退 -A 规格
async function fetchZZZSetIcon(setName, outPath) {
  const files = await searchImages(ZZZ_WIKI_API, `驱动盘-${setName}`, 20);
  const base = files.find((f) => f.name === `驱动盘-${setName}.png`);
  const fallback = files.find((f) => f.name.startsWith(`驱动盘-${setName}-`) && f.name.endsWith('.png'));
  const target = base || fallback;
  if (!target) return { ok: false, reason: '未找到套装图标' };
  const url = await getThumbUrl(ZZZ_WIKI_API, target.name, target.width);
  const size = await downloadTo(url || `https://wiki.biligame.com/zzz/Special:FilePath/${encodeURIComponent(target.name)}`, outPath);
  return { ok: true, file: target.name, size };
}

// 异环立绘：命名不统一，挑竖图优先（height > width），跳过 GIF，面积大者优先
async function fetchReversalCharacter(name, outPath) {
  const files = await searchImages(YH_WIKI_API, name, 30);
  const candidates = files.filter((f) => /\.(png|jpg|jpeg)$/i.test(f.name));
  if (candidates.length === 0) return { ok: false, reason: '未找到图片文件' };

  const exactPortrait = candidates.find((f) => f.name === `${name}.png` && f.height > f.width);
  const portraitSorted = candidates
    .filter((f) => f.height > f.width)
    .sort((a, b) => b.width * b.height - a.width * a.height);
  const anySorted = candidates.slice().sort((a, b) => b.width * b.height - a.width * a.height);
  const target = exactPortrait || portraitSorted[0] || anySorted[0];
  if (!target) return { ok: false, reason: '无可用图片' };

  const width = Math.min(CHAR_THUMB_WIDTH, target.width);
  const url = await getThumbUrl(YH_WIKI_API, target.name, width);
  if (!url) return { ok: false, reason: '未获取到图片 URL' };
  const size = await downloadTo(url, outPath);
  return { ok: true, file: target.name, size };
}

// ==================== 二次补救（--retry-missed） ====================

// 对首轮未命中的角色，改用「角色 wiki 页面反查图片」策略
async function retryMissedCharacters(manifest) {
  console.log('==== 补救：异环角色立绘 ====');
  for (const name of REVERSAL_CHARACTERS) {
    if (manifest.reversalCharacters[name] && manifest.reversalCharacters[name].ok) continue;
    try {
      const pageFiles = await searchPageImages(YH_WIKI_API, name);
      // 优先：竖图（含立绘/头像）> 竖图 > 最大图，跳过 GIF/图标/小装饰图
      const images = pageFiles.filter(
        (f) => /\.(png|jpg|jpeg)$/i.test(f.name) && !/图标|logo/i.test(f.name) && f.width >= 300
      );
      const portrait = images.filter((f) => f.height > f.width);
      const sorted = [...portrait, ...images].sort(
        (a, b) => Number(b.height > b.width) - Number(a.height > a.width) || b.width * b.height - a.width * a.height
      );
      const target = sorted[0];
      if (!target) {
        console.log(`[miss] ${name} - 页面无可用图片`);
        await sleep(DELAY_MS);
        continue;
      }
      const width = Math.min(CHAR_THUMB_WIDTH, target.width);
      const url = await getThumbUrl(YH_WIKI_API, target.name, width);
      if (!url) {
        console.log(`[miss] ${name} - 未获取到 URL`);
        await sleep(DELAY_MS);
        continue;
      }
      const size = await downloadTo(url, path.join(CDN_DIR, 'reversal/characters', `${name}.png`));
      manifest.reversalCharacters[name] = { ok: true, file: target.name, size };
      console.log(`[ok] ${name} (${Math.round(size / 1024)}KB, ${target.name})`);
    } catch (err) {
      console.error(`[fail] ${name}: ${err.message}`);
    }
    await sleep(DELAY_MS);
  }
}

// ==================== 主流程 ====================

async function main() {
  const mapOnly = process.argv.includes('--map-only');
  const retryMissed = process.argv.includes('--retry-missed');
  const manifestPath = path.join(CDN_DIR, 'manifest.json');

  // 绝区零角色/皮肤由 sync-portraits-to-cdn.js 管理，重建 manifest 时继承既有数据；
  // 异环立绘为手动维护，同样继承，避免全量抓取时清掉 curated 数据
  let manifest = {
    generatedAt: new Date().toISOString(),
    zzzCharacters: {},
    zzzSkins: {},
    reversalCharacters: {},
    zzzSets: {}
  };
  if (fs.existsSync(manifestPath)) {
    try {
      const prev = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
      manifest.zzzCharacters = prev.zzzCharacters || {};
      manifest.zzzSkins = prev.zzzSkins || {};
      manifest.reversalCharacters = prev.reversalCharacters || {};
    } catch (err) {
      console.warn('[warn] 旧 manifest 读取失败，绝区零部分将置空:', err.message);
    }
  }

  if (mapOnly && fs.existsSync(manifestPath)) {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
    generateMapping(manifest);
    return;
  }

  if (retryMissed && fs.existsSync(manifestPath)) {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
    await retryMissedCharacters(manifest);
    manifest.generatedAt = new Date().toISOString();
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');
    generateMapping(manifest);
    return;
  }

  // ---- 异环角色立绘 ----
  console.log('==== 异环角色立绘 ====');
  for (const name of REVERSAL_CHARACTERS) {
    // 本地已维护的文件（png/jpg）直接跳过，避免覆盖手动整理的立绘
    const existing = ['png', 'jpg', 'jpeg']
      .map((ext) => path.join(CDN_DIR, 'reversal/characters', `${name}.${ext}`))
      .find((p) => fs.existsSync(p));
    if (existing) {
      console.log(`[skip] ${name} - 本地已维护（${path.basename(existing)}）`);
      continue;
    }
    const outPath = path.join(CDN_DIR, 'reversal/characters', `${name}.png`);
    try {
      const result = await fetchReversalCharacter(name, outPath);
      manifest.reversalCharacters[name] = { ok: result.ok, ...result };
      console.log(`[${result.ok ? 'ok' : 'miss'}] ${name}${result.ok ? ` (${Math.round(result.size / 1024)}KB, ${result.file})` : ` - ${result.reason}`}`);
    } catch (err) {
      manifest.reversalCharacters[name] = { ok: false, reason: err.message };
      console.error(`[fail] ${name}: ${err.message}`);
    }
    await sleep(DELAY_MS);
  }

  // ---- 绝区零驱动盘套装图标 ----
  console.log('==== 绝区零驱动盘套装图标 ====');
  for (const [setId, setName] of ZZZ_SETS) {
    const outPath = path.join(CDN_DIR, 'zzz/sets', `${setId}.png`);
    try {
      const result = await fetchZZZSetIcon(setName, outPath);
      manifest.zzzSets[setId] = { ok: result.ok, name: setName, ...result };
      console.log(`[${result.ok ? 'ok' : 'miss'}] ${setName}${result.ok ? ` (${Math.round(result.size / 1024)}KB)` : ` - ${result.reason}`}`);
    } catch (err) {
      manifest.zzzSets[setId] = { ok: false, name: setName, reason: err.message };
      console.error(`[fail] ${setName}: ${err.message}`);
    }
    await sleep(DELAY_MS);
  }

  fs.mkdirSync(CDN_DIR, { recursive: true });
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');
  console.log(`\n[manifest] 已生成 ${path.relative(ROOT, manifestPath)}`);

  generateMapping(manifest);
}

main().catch((err) => {
  console.error('[fatal]', err);
  process.exit(1);
});
