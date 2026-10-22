/**
 * 立绘整理脚本：解析 立绘/ 目录的原始文件名，去重后归类输出到 立绘-整理/
 *
 * 命名规律：
 *   {ID}_{EnglishName}.png          原皮
 *   {ID}_{EnglishName}_{NN}.png     皮肤（01/02/03...）
 *   {ID}_{EnglishName}_old.png      旧版立绘
 *   H_{ID}_...                      半身/UI 裁切变体（同等条件下排除）
 *   xxx (PNG8).png                  PNG8 格式重复文件
 *
 * 输出结构：
 *   立绘-整理/原皮/{中文名}.png
 *   立绘-整理/皮肤/{中文名}-皮肤{n}.png
 *   立绘-整理/旧版/{中文名}-旧版{n}.png
 *   立绘-整理/manifest.json         整理清单
 *
 * 用法：node scripts/organize-portraits.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SRC_DIR = path.resolve(__dirname, '../立绘');
const OUT_DIR = path.resolve(__dirname, '../立绘-整理');

// ID -> 中文名
const CN_NAMES = {
  1011: '安比',
  1021: '猫又',
  1031: '妮可',
  1041: '11号',
  1051: '伊迪哈莉',
  1061: '可琳',
  1071: '凯撒',
  1081: '比利',
  1091: '星见雅',
  1101: '珂蕾妲',
  1111: '安东',
  1121: '本',
  1131: '苍角',
  1141: '莱卡恩',
  1151: '露西',
  1161: '莱特',
  1171: '柏妮思',
  1181: '格莉丝',
  1191: '艾莲',
  1201: '晴正',
  1211: '丽娜',
  1221: '柳',
  1241: '朱鸢',
  1251: '青衣',
  1261: '简',
  1271: '赛斯',
  1281: '派派',
  1291: '雨果',
  1301: '奥菲&马格斯',
  1311: '耀嘉音',
  1321: '伊芙琳',
  1331: '薇薇安',
  1341: '照',
  1351: '珀尔芙拉',
  1361: '扳机',
  1371: '仪玄',
  1381: '零号·安比',
  1391: '菊福福',
  1401: '爱丽丝',
  1411: '柚巴',
  1421: '潘引壶',
  1431: '叶瞬光',
  1441: '真斗',
  1451: '卢西娅',
  1461: '席德',
  1471: '般岳',
  1481: '琉音',
  1491: '千夏',
  1501: '爱芮',
  1511: '南宫羽',
  1521: '西西雅',
  1531: '星光比利',
  1541: '普罗米亚',
  1551: '佩洛伊斯',
  1561: '维琳娜',
  1571: '诺姆',
  1581: '蕾米埃尔',
  1591: '希格莉德',
  1611: '克拉雷特',
  1621: '罗克西',
  2011: '哲',
  2021: '铃'
};

function getPngDims(filePath) {
  try {
    const buf = fs.readFileSync(filePath);
    if (buf.length < 24 || buf[0] !== 0x89 || buf[1] !== 0x50) return null;
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  } catch {
    return null;
  }
}

const md5 = (filePath) => crypto.createHash('md5').update(fs.readFileSync(filePath)).digest('hex');

function parseName(fileName) {
  const cleaned = fileName.replace(/\s*\(PNG8\)\.png$/i, '.png');
  const m = cleaned.match(/^(H_)?(\d{4})_(.+?)(?:_(old|Form2|F|M|\d{1,2}))?\.png$/i);
  if (!m) return null;
  return {
    isH: Boolean(m[1]),
    id: m[2],
    base: m[3],
    suffix: m[4] || ''
  };
}

function main() {
  const files = fs.readdirSync(SRC_DIR).filter((f) => /\.png$/i.test(f));
  console.log(`共 ${files.length} 个文件\n`);

  const seenHashes = new Map();
  const chars = new Map();
  let dupCount = 0;
  let unrecognized = 0;

  for (const file of files) {
    const srcPath = path.join(SRC_DIR, file);
    const info = parseName(file);
    const hash = md5(srcPath);

    if (seenHashes.has(hash)) {
      dupCount++;
      console.log(`[去重] ${file} 与 ${seenHashes.get(hash)} 内容相同`);
      continue;
    }
    seenHashes.set(hash, file);

    if (!info) {
      fs.mkdirSync(path.join(OUT_DIR, '未识别'), { recursive: true });
      fs.copyFileSync(srcPath, path.join(OUT_DIR, '未识别', file));
      unrecognized++;
      console.log(`[未识别] ${file}`);
      continue;
    }

    const { isH, id, base, suffix } = info;
    if (!chars.has(id)) {
      chars.set(id, { id, cn: CN_NAMES[id] || base, entries: [] });
    }
    chars.get(id).entries.push({ src: file, isH, base, suffix, dims: getPngDims(srcPath) });
  }

  // ============ 分类与输出 ============
  const manifest = { generatedAt: new Date().toISOString(), characters: {}, excluded: [] };
  const sorted = [...chars.values()].sort((a, b) => Number(a.id) - Number(b.id));

  for (const char of sorted) {
    const cn = char.cn;
    const record = { id: char.id, cn, base: null, skins: [], olds: [] };
    const picked = new Set();

    // 原皮：优先标准无后缀文件，缺失时回退 H_ 无后缀变体
    const baseCandidates = char.entries.filter((e) => !e.suffix);
    const baseEntry = baseCandidates.find((e) => !e.isH) || baseCandidates[0];
    if (baseEntry) {
      picked.add(baseEntry.src);
      if (baseEntry.isH) record.baseFromH = true;
      fs.mkdirSync(path.join(OUT_DIR, '原皮'), { recursive: true });
      fs.copyFileSync(
        path.join(SRC_DIR, baseEntry.src),
        path.join(OUT_DIR, '原皮', `${cn}.png`)
      );
      record.base = {
        file: `${cn}.png`,
        src: baseEntry.src,
        dims: baseEntry.dims,
        size: fs.statSync(path.join(SRC_DIR, baseEntry.src)).size
      };
    }

    // 皮肤/变体：按标签分组，每组优先非 H_ 文件
    const skinEntries = char.entries.filter((e) => e.suffix && e.suffix !== 'old');
    const groups = new Map();
    for (const entry of skinEntries) {
      const label = /^\d{1,2}$/.test(entry.suffix)
        ? `皮肤${parseInt(entry.suffix, 10)}`
        : `变体-${entry.suffix}`;
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label).push(entry);
    }
    for (const [label, candidates] of [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0], 'zh-Hans-CN', { numeric: true }))) {
      const chosen = candidates.find((e) => !e.isH) || candidates[0];
      picked.add(chosen.src);
      fs.mkdirSync(path.join(OUT_DIR, '皮肤'), { recursive: true });
      const outName = `${cn}-${label}.png`;
      fs.copyFileSync(path.join(SRC_DIR, chosen.src), path.join(OUT_DIR, '皮肤', outName));
      record.skins.push({ file: outName, src: chosen.src, dims: chosen.dims, fromH: chosen.isH });
    }

    // 旧版
    const oldEntries = char.entries.filter((e) => e.suffix === 'old');
    oldEntries.forEach((old, index) => {
      picked.add(old.src);
      fs.mkdirSync(path.join(OUT_DIR, '旧版'), { recursive: true });
      const outName = oldEntries.length > 1 ? `${cn}-旧版${index + 1}.png` : `${cn}-旧版.png`;
      fs.copyFileSync(path.join(SRC_DIR, old.src), path.join(OUT_DIR, '旧版', outName));
      record.olds.push({ file: outName, src: old.src, dims: old.dims });
    });

    // 未被选中的 H_ 冗余文件（不输出，仅记录）
    for (const entry of char.entries) {
      if (!picked.has(entry.src)) {
        manifest.excluded.push({ id: char.id, cn, src: entry.src, dims: entry.dims, kind: entry.suffix ? 'H皮肤冗余' : 'H原皮冗余' });
      }
    }

    manifest.characters[char.id] = record;
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf-8');

  // ============ 汇总报告 ============
  console.log('\n========== 整理结果 ==========');
  let baseCount = 0;
  let skinCount = 0;
  let oldCount = 0;
  for (const char of sorted) {
    const record = manifest.characters[char.id];
    const parts = [];
    if (record.base) {
      baseCount++;
      parts.push(record.baseFromH ? '原皮 ✓(H)' : '原皮 ✓');
    } else {
      parts.push('原皮 ✗');
    }
    if (record.skins.length) {
      skinCount += record.skins.length;
      parts.push(`皮肤×${record.skins.length}`);
    }
    if (record.olds.length) {
      oldCount += record.olds.length;
      parts.push(`旧版×${record.olds.length}`);
    }
    console.log(`${char.id} ${char.cn}: ${parts.join(' | ')}`);
  }

  console.log('\n========== 统计 ==========');
  console.log(`角色数: ${sorted.length} | 原皮: ${baseCount} | 皮肤: ${skinCount} | 旧版: ${oldCount}`);
  console.log(`内容级重复去除: ${dupCount} | 未识别: ${unrecognized} | H_ 冗余排除: ${manifest.excluded.length}`);
  console.log(`\n输出目录: ${OUT_DIR}`);
}

main();
