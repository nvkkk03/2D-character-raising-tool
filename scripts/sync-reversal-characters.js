/**
 * 异环角色同步脚本：wiki.mysqil.com -> assets-cdn/reversal/characters/
 *
 * 职责：
 *  1. 抓取 https://wiki.mysqil.com/characters 角色列表（Astro SSR，HTML 直出）
 *  2. 与本地立绘目录 / src/data/characters.ts 名单做差集，识别新增角色
 *  3. 下载新角色立绘（.webp）并转换为 .png（sharp，无损、原尺寸）
 *  4. 更新 assets-cdn/manifest.json、src/data/characters.ts、CDN 映射表
 *
 * 用法：
 *  node scripts/sync-reversal-characters.js              # 只检查，不落盘（默认）
 *  node scripts/sync-reversal-characters.js --apply      # 下载 + 转 png + 更新 manifest/名单/映射
 *  node scripts/sync-reversal-characters.js --apply --no-list   # 不改 characters.ts 名单
 *  node scripts/sync-reversal-characters.js --apply --force 小吱 塔吉多  # 强制重抓指定角色（会覆盖）
 *  node scripts/sync-reversal-characters.js --json       # 以 JSON 输出检查结果
 *
 * 备注：
 *  - 部分角色无 {slug}.webp 立绘，角色页会复用 {slug}-icon.png，脚本按页面实际 img 取源，不硬猜路径
 *  - 图片源格式可能是 webp / png；webp 才转 png，其余原样落盘（沿用原扩展名）
 */
const fs = require('fs');
const path = require('path');

const { generateMapping } = require('./lib-cdn-mapping.js');

// ==================== 配置 ====================

const WIKI_BASE = 'https://wiki.mysqil.com';
const LIST_URL = `${WIKI_BASE}/characters`;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) GameToolAssetFetcher/1.0';

const REQUEST_TIMEOUT = 30000;
const RETRY_TIMES = 2;
const DELAY_MS = 250;

const ROOT = path.resolve(__dirname, '..');
const CDN_DIR = path.join(ROOT, 'assets-cdn');
const REV_CHAR_DIR = path.join(CDN_DIR, 'reversal/characters');
const MANIFEST_PATH = path.join(CDN_DIR, 'manifest.json');
const CHARACTERS_TS = path.join(ROOT, 'src/data/characters.ts');

const IMAGE_EXTS = ['png', 'jpg', 'jpeg', 'webp'];

// wiki 名称 -> 本地名称（命名约定不一致时在此登记，避免被判为新增）
const NAME_ALIASES = {
  零: '零(女)'
};

// 过滤清单：wiki 收录但不纳入本项目的角色（缺独立立绘 / 不做养成）
const EXCLUDED_CHARACTERS = ['塔吉多'];

// ==================== 基础工具 ====================

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function localNameOf(wikiName) {
  return NAME_ALIASES[wikiName] || wikiName;
}

async function fetchText(url) {
  for (let attempt = 0; attempt <= RETRY_TIMES; attempt++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': UA, Referer: `${WIKI_BASE}/` }
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (err) {
      if (attempt === RETRY_TIMES) throw err;
      console.warn(`  [retry] ${attempt + 1}/${RETRY_TIMES}: ${err.message}`);
      await sleep(2000);
    }
  }
}

async function fetchBinary(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT * 2);
  const res = await fetch(url, {
    signal: controller.signal,
    headers: { 'User-Agent': UA, Referer: `${WIKI_BASE}/` }
  });
  clearTimeout(timer);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return {
    buffer: Buffer.from(await res.arrayBuffer()),
    contentType: res.headers.get('content-type') || ''
  };
}

// ==================== 解析 ====================

// 列表页：每张角色卡一个 <a href="/characters/{slug}">，内含 icon + alt=中文名
function parseCharacterList(html) {
  const list = [];
  const cardRe = /<a[^>]+href="\/characters\/([a-z0-9_-]+)"[^>]*>([\s\S]*?)<\/a>/g;
  let m;
  while ((m = cardRe.exec(html))) {
    const [, slug, inner] = m;
    const img = inner.match(/<img\b[^>]*src="([^"]+)"[^>]*alt="([^"]*)"/);
    if (!img) continue;
    const name = img[2].trim();
    if (!name) continue;
    if (list.some((c) => c.slug === slug)) continue;
    list.push({ slug, name, icon: img[1] });
  }
  return list;
}

// 角色页：取第一张非 hidden 的角色立绘（立绘位 /images/characters/{slug}.webp，
// 缺失时页面会复用 {slug}-icon.png）
function parsePortrait(html, name) {
  const tags = html.match(/<img\b[^>]*>/g) || [];
  for (const tag of tags) {
    if (!tag.includes('/images/characters/')) continue;
    if (/\shidden\b/.test(tag)) continue;
    const src = (tag.match(/src="([^"]+)"/) || [])[1];
    const alt = (tag.match(/alt="([^"]*)"/) || [])[1];
    if (!src) continue;
    if (alt === name) return src;
  }
  return null;
}

// ==================== 本地状态 ====================

function listLocalCharacters() {
  if (!fs.existsSync(REV_CHAR_DIR)) return [];
  return fs
    .readdirSync(REV_CHAR_DIR)
    .filter((f) => IMAGE_EXTS.includes(path.extname(f).slice(1).toLowerCase()))
    .map((f) => ({ file: f, name: path.basename(f, path.extname(f)) }));
}

function findLocalFile(name) {
  for (const ext of IMAGE_EXTS) {
    const p = path.join(REV_CHAR_DIR, `${name}.${ext}`);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

// 检查本地文件扩展名与实际编码是否一致（历史手工改名的遗留问题）
async function inspectLocalFormats() {
  let sharp;
  try {
    sharp = require('sharp');
  } catch {
    return [];
  }
  const issues = [];
  for (const f of fs.readdirSync(REV_CHAR_DIR)) {
    const ext = path.extname(f).slice(1).toLowerCase();
    if (!IMAGE_EXTS.includes(ext)) continue;
    try {
      const meta = await sharp(path.join(REV_CHAR_DIR, f)).metadata();
      const expected = ext === 'jpg' ? 'jpeg' : ext;
      if (meta.format !== expected) {
        issues.push({ file: f, ext, actual: meta.format, dim: `${meta.width}x${meta.height}` });
      }
    } catch (err) {
      issues.push({ file: f, ext, actual: 'unreadable', reason: err.message });
    }
  }
  return issues;
}

function readCharacterListFromTs() {
  const src = fs.readFileSync(CHARACTERS_TS, 'utf-8');
  const block = src.match(/export const REVERSAL_CHARACTERS: string\[\]\s*=\s*\[([\s\S]*?)\];/);
  if (!block) throw new Error('未在 src/data/characters.ts 找到 REVERSAL_CHARACTERS');
  return [...block[1].matchAll(/'([^']*)'/g)].map((m) => m[1]);
}

function writeCharacterListToTs(newNames) {
  const src = fs.readFileSync(CHARACTERS_TS, 'utf-8');
  const existing = readCharacterListFromTs();
  const additions = newNames.filter((n) => !existing.includes(n));
  if (additions.length === 0) return [];

  const merged = [...additions, ...existing];
  const body = merged.map((n) => `  '${n}'`).join(',\n');
  const out = src.replace(
    /(export const REVERSAL_CHARACTERS: string\[\]\s*=\s*\[)[\s\S]*?(\];)/,
    `$1\n${body}\n$2`
  );
  fs.writeFileSync(CHARACTERS_TS, out, 'utf-8');
  return additions;
}

// ==================== 下载 + 转换 ====================

async function downloadPortrait(name, srcPath, force) {
  if (!name || name === 'undefined' || name === 'null') {
    throw new Error(`角色名无效（${name}），已中止写入以防污染素材库`);
  }
  const localFile = findLocalFile(name);
  if (localFile && !force) {
    return { name, status: 'exists', file: path.basename(localFile) };
  }

  const url = srcPath.startsWith('http') ? srcPath : `${WIKI_BASE}${srcPath}`;
  const { buffer, contentType } = await fetchBinary(url);

  const isWebp = /webp/i.test(contentType) || path.extname(srcPath).toLowerCase() === '.webp';
  const outName = `${name}.png`;
  const outPath = path.join(REV_CHAR_DIR, outName);
  fs.mkdirSync(REV_CHAR_DIR, { recursive: true });

  if (isWebp) {
    return writeWebpAsPng(buffer, outPath, name, srcPath, localFile);
  }

  // 非 webp（png/jpg）：原样落盘，扩展名沿用源
  const ext = (path.extname(srcPath) || '.png').toLowerCase();
  const rawPath = path.join(REV_CHAR_DIR, `${name}${ext === '.jpeg' ? '.jpg' : ext}`);
  fs.writeFileSync(rawPath, buffer);
  if (localFile && localFile !== rawPath) fs.unlinkSync(localFile);
  return { name, status: 'copied', file: path.basename(rawPath), size: buffer.length, source: url };
}

async function writeWebpAsPng(buffer, outPath, name, srcPath, oldFile) {
  let sharp;
  try {
    sharp = require('sharp');
  } catch (e) {
    throw new Error('缺少 sharp 依赖，请先执行 npm install --save-dev sharp');
  }
  const meta = await sharp(buffer).metadata();
  await sharp(buffer).png({ compressionLevel: 9 }).toFile(outPath);
  if (oldFile && oldFile !== outPath) fs.unlinkSync(oldFile);
  const size = fs.statSync(outPath).size;
  return {
    name,
    status: 'converted',
    file: path.basename(outPath),
    size,
    from: `${meta.format} ${meta.width}x${meta.height} ${Math.round(buffer.length / 1024)}KB`,
    source: `${WIKI_BASE}${srcPath}`
  };
}

// ==================== 主流程 ====================

async function main() {
  const argv = process.argv.slice(2);
  const apply = argv.includes('--apply');
  const jsonOut = argv.includes('--json');
  const noList = argv.includes('--no-list');
  const forceIdx = argv.indexOf('--force');
  const forceNames = forceIdx >= 0 ? argv.slice(forceIdx + 1).filter((a) => !a.startsWith('--')) : [];
  const force = forceNames.length > 0;
  const log = jsonOut ? () => {} : console.log;

  log(`[wiki] ${LIST_URL}`);
  const listHtml = await fetchText(LIST_URL);
  const parsed = parseCharacterList(listHtml);
  if (parsed.length === 0) throw new Error('角色列表解析为空，页面结构可能已变更');
  const excluded = parsed.filter((c) => EXCLUDED_CHARACTERS.includes(c.name));
  const wikiChars = parsed.filter((c) => !EXCLUDED_CHARACTERS.includes(c.name));
  log(
    `[wiki] 解析到 ${parsed.length} 个角色` +
      (excluded.length ? `（已排除 ${excluded.length}：${excluded.map((c) => c.name).join(', ')}）` : '')
  );

  const localFiles = listLocalCharacters();
  const localNames = new Set(localFiles.map((f) => f.name));
  const tsNames = new Set(readCharacterListFromTs());

  const added = []; // wiki 有、本地无立绘
  const missingInTs = []; // 立绘有、名单无
  const noPortrait = [];

  for (const c of wikiChars) {
    const local = localNameOf(c.name);
    if (!localNames.has(local)) added.push({ ...c, local });
    else if (!tsNames.has(local)) missingInTs.push(local);
  }

  const tsOnly = [...tsNames].filter((n) => !wikiChars.some((c) => localNameOf(c.name) === n));
  const formatIssues = await inspectLocalFormats();

  log('');
  log(`==== 检查结果 ====`);
  log(`wiki 角色 ${wikiChars.length} | 本地立绘 ${localNames.size} | 名单 ${tsNames.size}`);
  log(`新增（wiki 有 / 本地无）: ${added.length ? added.map((a) => `${a.name}(${a.slug})`).join(', ') : '无'}`);
  log(`立绘有但名单缺: ${missingInTs.length ? missingInTs.join(', ') : '无'}`);
  log(`名单有但 wiki 未收录: ${tsOnly.length ? tsOnly.join(', ') : '无'}`);
  if (formatIssues.length) {
    log(`⚠ 扩展名与实际格式不符（${formatIssues.length}）: ${formatIssues.map((i) => `${i.file}→${i.actual}`).join(', ')}`);
  }

  const report = {
    checkedAt: new Date().toISOString(),
    wikiCount: parsed.length,
    excluded: excluded.map((c) => c.name),
    localCount: localNames.size,
    added,
    missingInTs,
    tsOnly,
    formatIssues,
    results: []
  };

  if (!apply) {
    if (jsonOut) console.log(JSON.stringify(report, null, 2));
    else if (added.length) console.log('\n加 --apply 下载并入库。');
    return;
  }

  // ---- 下载新增角色立绘 ----
  const targets = (force ? wikiChars.filter((c) => forceNames.includes(c.name) || forceNames.includes(c.slug)) : added).map(
    (c) => ({ ...c, local: c.local || localNameOf(c.name) })
  );
  if (targets.length === 0) {
    log('\n无可下载角色。');
  } else {
    log(`\n==== 下载立绘（${targets.length}）====`);
    for (const c of targets) {
      try {
        const pageHtml = await fetchText(`${WIKI_BASE}/characters/${c.slug}`);
        const src = parsePortrait(pageHtml, c.name) || c.icon;
        if (!src) {
          noPortrait.push(c.name);
          log(`[miss] ${c.name} - 页面无立绘`);
        } else {
          const isIconOnly = /-icon\./.test(src);
          const r = await downloadPortrait(c.local, src, force);
          report.results.push({ ...r, iconOnly: isIconOnly });
          log(
            `[${r.status}] ${c.name} -> ${r.file}` +
              (r.from ? ` (${r.from} -> ${Math.round(r.size / 1024)}KB)` : '') +
              (isIconOnly ? '  ⚠ 该角色仅有 icon，非完整立绘' : '')
          );
        }
      } catch (err) {
        report.results.push({ name: c.name, status: 'error', reason: err.message });
        log(`[fail] ${c.name}: ${err.message}`);
      }
      await sleep(DELAY_MS);
    }
  }

  // ---- 更新 characters.ts 名单 ----
  const downloaded = report.results.filter((r) => r.status === 'converted' || r.status === 'copied').map((r) => r.name);
  if (!noList && downloaded.length) {
    const inserted = writeCharacterListToTs(downloaded);
    log(`\n[list] characters.ts 新增 ${inserted.length} 个：${inserted.join(', ') || '无'}`);
  }

  // ---- 更新 manifest ----
  let manifest = { generatedAt: '', zzzCharacters: {}, zzzSkins: {}, reversalCharacters: {}, zzzSets: {} };
  if (fs.existsSync(MANIFEST_PATH)) {
    manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
    manifest.reversalCharacters = manifest.reversalCharacters || {};
  }
  for (const r of report.results) {
    if (r.status === 'converted' || r.status === 'copied' || r.status === 'exists') {
      manifest.reversalCharacters[r.name] = {
        ok: true,
        file: r.file,
        size: r.size || (fs.existsSync(path.join(REV_CHAR_DIR, r.file)) ? fs.statSync(path.join(REV_CHAR_DIR, r.file)).size : 0),
        source: r.source || 'local'
      };
    }
  }
  manifest.generatedAt = new Date().toISOString();
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf-8');
  log(`[manifest] 已更新`);

  generateMapping(manifest);

  if (jsonOut) console.log(JSON.stringify(report, null, 2));
  log('\n后续：assets-cdn 仓库 git push → 全量重建小程序（删 dist/ 后 npm run dev:weapp）');
}

main().catch((err) => {
  console.error('[fatal]', err.message);
  process.exit(1);
});
