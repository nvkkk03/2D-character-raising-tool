/**
 * 皮肤图远端诊断 + 缓存清除
 * 1. 对比 jsDelivr 与 raw.githubusercontent 的状态，判断是「未推送」还是「jsDelivr 未同步」
 * 2. 对 jsDelivr 404/异常的皮肤文件执行 purge
 *
 * 用法：node scripts/check-skins.js
 */
const fs = require('fs');
const path = require('path');

const REPO = 'nvkkk03/gacha-tool-assets';
const BRANCH = 'main';
const SKIN_DIR = path.resolve(__dirname, '../assets-cdn/zzz/skins');

const enc = (p) => p.split('/').map(encodeURIComponent).join('/');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const files = fs.existsSync(SKIN_DIR)
    ? fs.readdirSync(SKIN_DIR).filter((f) => /\.png$/i.test(f))
    : [];
  if (files.length === 0) {
    console.error('[fail] 本地 assets-cdn/zzz/skins 为空');
    process.exit(1);
  }

  const needPurge = [];
  let rawOk = 0;
  let cdnOk = 0;

  for (const f of files) {
    const rel = `zzz/skins/${f}`;
    const cdnUrl = `https://cdn.jsdelivr.net/gh/${REPO}@${BRANCH}/${enc(rel)}`;
    const rawUrl = `https://raw.githubusercontent.com/${REPO}/${BRANCH}/${enc(rel)}`;

    let cdnStatus = 0;
    let rawStatus = 0;
    try {
      cdnStatus = (await fetch(cdnUrl)).status;
    } catch (e) {
      cdnStatus = -1;
    }
    try {
      rawStatus = (await fetch(rawUrl, { method: 'HEAD' })).status;
    } catch (e) {
      rawStatus = -1;
    }

    if (rawStatus === 200 && cdnStatus === 200) {
      cdnOk++;
    } else {
      needPurge.push(f);
    }
    if (rawStatus === 200) rawOk++;

    if (cdnStatus !== 200 || rawStatus !== 200) {
      console.log(`[诊断] ${f}: jsDelivr=${cdnStatus} raw=${rawStatus}`);
    }
    await sleep(120);
  }

  console.log(`\n[结果] GitHub(raw) 就绪: ${rawOk}/${files.length} | jsDelivr 可用: ${cdnOk}/${files.length}`);

  if (rawOk === 0) {
    console.error('\n[结论] 远端仓库里没有皮肤文件 —— 需要先推送：');
    console.error('  cd assets-cdn && git add -A && git commit -m "feat: add skins" && git push');
    return;
  }
  if (needPurge.length === 0) {
    console.log('\n[结论] 全部皮肤文件在 jsDelivr 上已可用，无需处理');
    return;
  }

  console.log(`\n开始 purge ${needPurge.length} 个未同步的皮肤文件...`);
  let purged = 0;
  for (const f of needPurge) {
    const purgeUrl = `https://purge.jsdelivr.net/gh/${REPO}@${BRANCH}/${enc(`zzz/skins/${f}`)}`;
    try {
      const json = await (await fetch(purgeUrl)).json();
      if (json.success) purged++;
      else console.log(`[purge失败] ${f}: ${JSON.stringify(json).slice(0, 120)}`);
    } catch (err) {
      console.log(`[purge异常] ${f}: ${err.message}`);
    }
    await sleep(120);
  }
  console.log(`purge 完成: ${purged}/${needPurge.length}`);

  // 复查
  await sleep(1000);
  let ready = 0;
  for (const f of needPurge) {
    const cdnUrl = `https://cdn.jsdelivr.net/gh/${REPO}@${BRANCH}/${enc(`zzz/skins/${f}`)}`;
    try {
      const r = await fetch(cdnUrl);
      if (r.status === 200) ready++;
      else console.log(`[仍不可用] ${f}: HTTP ${r.status}`);
    } catch (e) {
      console.log(`[仍不可用] ${f}: ${e.message}`);
    }
    await sleep(120);
  }
  console.log(`\n[复查] purge 后可用: ${ready}/${needPurge.length}`);
}

main().catch((err) => {
  console.error('[fatal]', err.message);
  process.exit(1);
});
