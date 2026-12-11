/**
 * 一键发布立绘到 CDN（GitHub 仓库 + jsDelivr）
 *
 * 图源约定：assets-cdn/ 即唯一图源，新立绘按以下规则放入后运行本脚本即可：
 *  - ZZZ 原皮:  assets-cdn/zzz/characters/{角色名}.png
 *  - ZZZ 皮肤:  assets-cdn/zzz/skins/{角色名}-{皮肤n|变体-xxx}.png
 *  - 异环:      assets-cdn/reversal/characters/{角色名}.png|jpg|webp
 *
 * 脚本流程：
 *  1. 扫描 assets-cdn 各目录，对比 manifest.json 找出新增/更新的图片
 *  2. 新文件写入 manifest 对应分区（zzzCharacters / zzzSkins / reversalCharacters）
 *  3. 新角色名自动插入 src/data/characters.ts 对应名单最前（README 约定）
 *  4. 重新生成 src/data/characterImages.ts（CDN_VERSION 自动更新，穿透 jsDelivr 与微信图片缓存）
 *  5. assets-cdn 仓库 git add + commit + push 到 GitHub；代理残留导致 push 失败时
 *     自动降级为 `git -c http.proxy= -c https.proxy= push`（README 记录的修复方式）
 *  6. 探测 jsDelivr 是否已生效（best-effort，不阻断）
 *
 * 用法：
 *  npm run publish:assets                     # 完整发布（同步 + push）
 *  node scripts/publish-assets.js --skip-push # 本地同步，不执行 git 操作
 *  node scripts/publish-assets.js --dry-run   # 只检测变更，不做任何修改
 *
 * 发布后在应用内「创建图片对应名称的角色」即可获取新立绘。
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { generateMapping } = require('./lib-cdn-mapping.js');

const ROOT = path.resolve(__dirname, '..');
const CDN_DIR = path.join(ROOT, 'assets-cdn');
const ZZZ_CHAR_DIR = path.join(CDN_DIR, 'zzz/characters');
const ZZZ_SKIN_DIR = path.join(CDN_DIR, 'zzz/skins');
const ZZZ_SET_DIR = path.join(CDN_DIR, 'zzz/sets');
const REV_DIR = path.join(CDN_DIR, 'reversal/characters');
const MANIFEST_PATH = path.join(CDN_DIR, 'manifest.json');
const CHARACTERS_TS = path.join(ROOT, 'src/data/characters.ts');
const GITHUB_REPO = 'nvkkk03/gacha-tool-assets';

const args = new Set(process.argv.slice(2));
let DRY_RUN = args.has('--dry-run');
let SKIP_PUSH = args.has('--skip-push');
const MENU_MODE = args.has('--menu');

const IMAGE_EXTS = /\.(png|jpe?g|webp)$/i;
const SKIN_LABEL_RE = /^(.+?)-(皮肤\d+|变体-.+)\.(png|jpe?g|webp)$/i;

function log(step, msg) {
  console.log(`[${step}] ${msg}`);
}

function listImages(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => IMAGE_EXTS.test(f));
}

// ============ 1. 变更检测（assets-cdn 对比 manifest） ============
function detectChanges(manifest) {
  const changes = { zzz: [], zzzSkins: [], reversal: [], missing: [], unknownSets: [] };

  // ZZZ 原皮：新文件或尺寸变化
  const prevZzz = manifest.zzzCharacters || {};
  const zzzFiles = listImages(ZZZ_CHAR_DIR);
  for (const file of zzzFiles) {
    const name = file.replace(IMAGE_EXTS, '');
    const prev = prevZzz[name];
    const size = fs.statSync(path.join(ZZZ_CHAR_DIR, file)).size;
    if (!prev || !prev.ok || prev.size !== size) changes.zzz.push(name);
  }
  for (const name of Object.keys(prevZzz)) {
    if (!zzzFiles.includes(prevZzz[name].file || `${name}.png`)) {
      changes.missing.push(`zzz/characters/${prevZzz[name].file || name}`);
    }
  }

  // ZZZ 皮肤：解析 {角色名}-{label}.png
  const prevSkins = manifest.zzzSkins || {};
  const skinFiles = listImages(ZZZ_SKIN_DIR);
  for (const file of skinFiles) {
    const m = file.match(SKIN_LABEL_RE);
    if (!m) {
      changes.missing.push(`zzz/skins/${file}（命名无法解析）`);
      continue;
    }
    const [, name, label] = m;
    const prev = prevSkins[name] && prevSkins[name][label];
    const size = fs.statSync(path.join(ZZZ_SKIN_DIR, file)).size;
    if (!prev || !prev.ok || prev.size !== size) {
      changes.zzzSkins.push(`${name}-${label}`);
    }
  }

  // 异环：文件名 = 角色名
  const prevRev = manifest.reversalCharacters || {};
  const revFiles = listImages(REV_DIR);
  for (const file of revFiles) {
    const name = file.replace(IMAGE_EXTS, '');
    const prev = prevRev[name];
    const size = fs.statSync(path.join(REV_DIR, file)).size;
    if (!prev || !prev.ok || prev.size !== size) changes.reversal.push(name);
  }
  for (const [name, entry] of Object.entries(prevRev)) {
    if (!revFiles.includes(entry.file || `${name}.png`)) {
      changes.missing.push(`reversal/characters/${entry.file || name}`);
    }
  }

  // 驱动盘图标：新文件仅告警（setId/名称无法自动推断，仍需手动登记 manifest.zzzSets）
  // 注意：映射表 URL 用 {setId}.png，manifest.zzzSets 的 file 字段是历史源文件名，不参与比对
  const knownSetFiles = new Set(Object.keys(manifest.zzzSets || {}).map((id) => `${id}.png`));
  for (const file of listImages(ZZZ_SET_DIR)) {
    if (!knownSetFiles.has(file)) changes.unknownSets.push(file);
  }

  return changes;
}

// ============ 2. characters.ts 名单更新（新名插到数组最前） ============
function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function insertNamesToList(content, listName, names) {
  let updated = content;
  const inserted = [];
  for (const name of names) {
    // 已存在（带引号精确匹配）则跳过
    if (new RegExp(`'${escapeRegex(name)}'`).test(updated)) continue;
    const re = new RegExp(`(export const ${listName}: string\\[\\] = \\[\\n)`);
    if (!re.test(updated)) {
      throw new Error(`characters.ts 中找不到名单 ${listName}`);
    }
    updated = updated.replace(re, (m) => `${m}  '${name}',\n`);
    inserted.push(name);
  }
  return { updated, inserted };
}

// ============ 3. git 提交与推送 ============
function gitInCdn(cmd) {
  return execSync(cmd, { cwd: CDN_DIR, encoding: 'utf-8' }).trim();
}

function commitAndPush(summary) {
  gitInCdn('git add -A');
  if (!gitInCdn('git status --porcelain')) {
    log('git', 'assets-cdn 无变更需要提交');
    return true;
  }
  const branch = gitInCdn('git rev-parse --abbrev-ref HEAD');
  const message = `feat: 新增立绘 ${summary}`;
  gitInCdn(`git commit -m ${JSON.stringify(message)}`);
  log('git', `已提交到 ${branch}: ${message}`);

  try {
    execSync('git push', { cwd: CDN_DIR, stdio: 'inherit' });
    return true;
  } catch (err) {
    log('git', 'push 失败（多为 127.0.0.1:7890 代理残留），尝试绕过代理重推...');
    try {
      execSync('git -c http.proxy= -c https.proxy= push', { cwd: CDN_DIR, stdio: 'inherit' });
      return true;
    } catch (err2) {
      console.error('[fail] 两种方式 push 均失败，提交已保留在本地，请手动执行：');
      console.error('  cd assets-cdn && git -c http.proxy= -c https.proxy= push');
      return false;
    }
  }
}

// ============ 4. jsDelivr 生效探测（best-effort） ============
const enc = (p) => p.split('/').map(encodeURIComponent).join('/');

async function probeCdn(relPath) {
  const url = `https://cdn.jsdelivr.net/gh/${GITHUB_REPO}@main/${enc(relPath)}`;
  for (let i = 1; i <= 6; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        log('cdn', `jsDelivr 已生效（第 ${i} 次探测）: ${relPath}`);
        return;
      }
    } catch (err) {
      // 网络不通（如本机代理拦截 Node 直连）不阻断流程
    }
    await new Promise((r) => setTimeout(r, 10000));
  }
  log('cdn', `⚠️ 探测超时，${relPath} 可能尚未被 jsDelivr 刷新，稍后可重跑 node scripts/purge-cdn-cache.js 检查`);
}

// ============ 主流程 ============
async function main() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    console.error(`[fail] manifest 不存在: ${MANIFEST_PATH}`);
    process.exit(1);
  }
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));

  const changes = detectChanges(manifest);

  log('检测', `ZZZ 原皮新增/更新 ${changes.zzz.length} 个，皮肤 ${changes.zzzSkins.length} 个，异环 ${changes.reversal.length} 个`);
  if (changes.zzz.length) log('检测', `  ZZZ: ${changes.zzz.join('、')}`);
  if (changes.zzzSkins.length) log('检测', `  皮肤: ${changes.zzzSkins.join('、')}`);
  if (changes.reversal.length) log('检测', `  异环: ${changes.reversal.join('、')}`);
  if (changes.unknownSets.length) {
    log('检测', `⚠️ 新驱动盘图标未登记 manifest.zzzSets（需手动补登记）: ${changes.unknownSets.join('、')}`);
  }
  if (changes.missing.length) {
    log('检测', `⚠️ manifest 已登记但本地文件缺失（不影响本次发布）: ${changes.missing.join('、')}`);
  }

  const hasChanges = changes.zzz.length + changes.zzzSkins.length + changes.reversal.length > 0;
  if (!hasChanges) {
    log('完成', '没有检测到新资源，无需发布');
    return;
  }

  if (DRY_RUN) {
    log('dry-run', '仅检测模式，未做任何修改。去掉 --dry-run 执行完整发布。');
    return;
  }

  // ---- 更新 manifest ----
  const newManifest = { ...manifest };
  if (changes.zzz.length) {
    newManifest.zzzCharacters = { ...(manifest.zzzCharacters || {}) };
    for (const name of changes.zzz) {
      const file = listImages(ZZZ_CHAR_DIR).find((f) => f.replace(IMAGE_EXTS, '') === name);
      newManifest.zzzCharacters[name] = {
        ok: true,
        file,
        size: fs.statSync(path.join(ZZZ_CHAR_DIR, file)).size,
        source: 'assets-cdn/zzz/characters'
      };
    }
    log('manifest', `zzzCharacters +${changes.zzz.length}`);
  }
  if (changes.zzzSkins.length) {
    newManifest.zzzSkins = JSON.parse(JSON.stringify(manifest.zzzSkins || {}));
    for (const key of changes.zzzSkins) {
      const m = key.match(SKIN_LABEL_RE);
      if (!m) continue;
      const [, name, label, ext] = m;
      const file = `${name}-${label}.${ext}`;
      if (!fs.existsSync(path.join(ZZZ_SKIN_DIR, file))) continue;
      if (!newManifest.zzzSkins[name]) newManifest.zzzSkins[name] = {};
      newManifest.zzzSkins[name][label] = {
        ok: true,
        file,
        size: fs.statSync(path.join(ZZZ_SKIN_DIR, file)).size,
        source: 'assets-cdn/zzz/skins'
      };
    }
    log('manifest', `zzzSkins +${changes.zzzSkins.length}`);
  }
  if (changes.reversal.length) {
    newManifest.reversalCharacters = { ...(manifest.reversalCharacters || {}) };
    for (const name of changes.reversal) {
      const file = listImages(REV_DIR).find((f) => f.replace(IMAGE_EXTS, '') === name);
      newManifest.reversalCharacters[name] = {
        ok: true,
        file,
        size: fs.statSync(path.join(REV_DIR, file)).size,
        source: 'assets-cdn/reversal/characters'
      };
    }
    log('manifest', `reversalCharacters +${changes.reversal.length}`);
  }
  newManifest.generatedAt = new Date().toISOString();
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(newManifest, null, 2), 'utf-8');
  log('manifest', 'manifest.json 已写回');

  // ---- characters.ts 名单插入（新名插到最前，README 约定） ----
  let charTs = fs.readFileSync(CHARACTERS_TS, 'utf-8');
  if (changes.zzz.length > 0) {
    const r = insertNamesToList(charTs, 'ZZZ_CHARACTERS', changes.zzz);
    charTs = r.updated;
    if (r.inserted.length) log('名单', `ZZZ_CHARACTERS 前插: ${r.inserted.join('、')}`);
  }
  if (changes.reversal.length > 0) {
    const r = insertNamesToList(charTs, 'REVERSAL_CHARACTERS', changes.reversal);
    charTs = r.updated;
    if (r.inserted.length) log('名单', `REVERSAL_CHARACTERS 前插: ${r.inserted.join('、')}`);
  }
  fs.writeFileSync(CHARACTERS_TS, charTs, 'utf-8');

  // ---- 重新生成映射表（CDN_VERSION 随之更新） ----
  generateMapping(newManifest);
  log('映射', 'characterImages.ts 已重新生成（CDN_VERSION 已更新）');

  // ---- git 提交推送 ----
  const summaryParts = [];
  if (changes.zzz.length) summaryParts.push(`ZZZ:${changes.zzz.join('/')}`);
  if (changes.zzzSkins.length) summaryParts.push(`皮肤:${changes.zzzSkins.join('/')}`);
  if (changes.reversal.length) summaryParts.push(`异环:${changes.reversal.join('/')}`);
  const summary = summaryParts.join(' ').slice(0, 80);

  let pushed = false;
  if (SKIP_PUSH) {
    log('git', '--skip-push 模式：请手动执行');
    console.log(`  cd assets-cdn && git add -A && git commit -m "feat: 新增立绘 ${summary}"`);
    console.log('  git -c http.proxy= -c https.proxy= push');
  } else {
    pushed = commitAndPush(summary);
    if (!pushed) process.exit(1);
    // ---- jsDelivr 生效探测 ----
    const probeRel = changes.reversal.length > 0
      ? `reversal/characters/${newManifest.reversalCharacters[changes.reversal[0]].file}`
      : `zzz/characters/${newManifest.zzzCharacters[changes.zzz[0]].file}`;
    await probeCdn(probeRel);
  }

  // ---- 总结 ----
  console.log('\n========== 发布完成 ==========');
  if (changes.zzz.length) console.log(`ZZZ 新立绘: ${changes.zzz.join('、')}`);
  if (changes.zzzSkins.length) console.log(`ZZZ 新皮肤: ${changes.zzzSkins.join('、')}`);
  if (changes.reversal.length) console.log(`异环新立绘: ${changes.reversal.join('、')}`);
  console.log('\n后续步骤：');
  console.log('  1. 重新构建小程序（停止 dev:weapp → 删除 dist → npm run dev:weapp，见 README 警告）');
  console.log('  2. 微信开发者工具点「编译」');
  console.log('  3. 应用内创建与图片同名的角色即可自动获取立绘');
}

async function promptMenu() {
  const readline = require('readline');
  console.log('================================================');
  console.log('   二游养成Tool - 一键发布立绘到 CDN');
  console.log('================================================');
  console.log('   放图规则（文件名 = 角色名）:');
  console.log('     ZZZ 原皮  assets-cdn\\zzz\\characters\\角色名.png');
  console.log('     ZZZ 皮肤  assets-cdn\\zzz\\skins\\角色名-皮肤1.png');
  console.log('     异环      assets-cdn\\reversal\\characters\\角色名.png');
  console.log('================================================');
  console.log('   [1] 完整发布（同步 + git push 到 GitHub）');
  console.log('   [2] 仅本地同步，不 push');
  console.log('   [3] 仅检测变更，不改任何文件');
  console.log('================================================');

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const choice = await new Promise((resolve) => {
    rl.question('请选择 [1-3]: ', (ans) => {
      rl.close();
      resolve(ans.trim());
    });
  });

  if (choice === '3') {
    DRY_RUN = true;
  } else if (choice === '2') {
    SKIP_PUSH = true;
  } else if (choice !== '1') {
    console.error(`[错误] 无效选项: ${choice || '(空)'}`);
    process.exit(1);
  }
}

(async () => {
  if (MENU_MODE) await promptMenu();
  await main();
})().catch((err) => {
  console.error('[fail]', err.message);
  process.exit(1);
});
