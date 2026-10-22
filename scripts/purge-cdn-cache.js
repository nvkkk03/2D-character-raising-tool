/**
 * jsDelivr CDN 缓存检查与清除工具
 *
 * 功能：
 *  1. 校验远端仓库是否已同步（抽检新文件是否存在）
 *  2. 对比 CDN 内容与本地文件，找出被缓存的旧图
 *  3. 对全部文件执行 purge 清除 jsDelivr 缓存
 *
 * 用法：node scripts/purge-cdn-cache.js
 */
const fs = require('fs');
const path = require('path');

const REPO = 'nvkkk03/gacha-tool-assets';
const BRANCH = 'main';
const CDN_DIR = path.resolve(__dirname, '../assets-cdn/zzz/characters');

const enc = (p) => p.split('/').map(encodeURIComponent).join('/');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchBuffer(url) {
  const res = await fetch(url);
  if (!res.ok) return { status: res.status, size: 0 };
  const buf = await res.arrayBuffer();
  return { status: res.status, size: buf.byteLength };
}

async function main() {
  const files = fs.readdirSync(CDN_DIR).filter((f) => /\.png$/i.test(f));
  console.log(`本地文件: ${files.length} 张\n`);

  // 1. 校验远端同步状态（抽检一个仅新版本才有的文件）
  const probeName = '真斗.png';
  const probeUrl = `https://cdn.jsdelivr.net/gh/${REPO}@${BRANCH}/${enc('zzz/characters/' + probeName)}`;
  const probe = await fetchBuffer(probeUrl);
  if (probe.status === 404) {
    console.error(`[阻断] ${probeName} 在远端 404 —— 仓库还没推送成功，请先确认 git push 完成`);
    process.exit(1);
  }
  console.log(`[远端] 仓库同步正常（${probeName} 存在, ${Math.round(probe.size / 1024)}KB）\n`);

  // 2. 对比同路径文件的 CDN 内容与本地（识别缓存旧图）
  const localSizes = new Map(files.map((f) => [f, fs.statSync(path.join(CDN_DIR, f)).size]));
  const checkFiles = ['妮可.png', '莱卡恩.png', '露西.png', '11号.png', '南宫羽.png', '千夏.png', '仪玄.png', '叶瞬光.png', '蕾米埃尔.png', '维琳娜.png'];
  let stale = 0;
  for (const f of checkFiles) {
    const url = `https://cdn.jsdelivr.net/gh/${REPO}@${BRANCH}/${enc('zzz/characters/' + f)}`;
    const r = await fetchBuffer(url);
    const local = localSizes.get(f) || 0;
    if (r.status !== 200) {
      console.log(`[异常] ${f}: HTTP ${r.status}`);
      continue;
    }
    const isStale = Math.abs(r.size - local) > 2048; // 允许 2KB 误差
    if (isStale) stale++;
    console.log(`[${isStale ? '旧缓存' : '已更新'}] ${f}: CDN ${Math.round(r.size / 1024)}KB vs 本地 ${Math.round(local / 1024)}KB`);
    await sleep(150);
  }

  // 3. 全量 purge
  console.log(`\n开始清除 jsDelivr 缓存（${files.length} 个文件）...`);
  let purged = 0;
  for (const f of files) {
    const purgeUrl = `https://purge.jsdelivr.net/gh/${REPO}@${BRANCH}/${enc('zzz/characters/' + f)}`;
    try {
      const res = await fetch(purgeUrl);
      const json = await res.json();
      if (json.success) {
        purged++;
      } else {
        console.log(`[purge失败] ${f}: ${JSON.stringify(json).slice(0, 120)}`);
      }
    } catch (err) {
      console.log(`[purge异常] ${f}: ${err.message}`);
    }
    await sleep(120);
  }
  console.log(`\npurge 完成: ${purged}/${files.length}${stale ? `（此前发现 ${stale} 个旧缓存文件）` : '（未发现旧缓存）'}`);
}

main().catch((err) => {
  console.error('[fatal]', err.message);
  process.exit(1);
});
