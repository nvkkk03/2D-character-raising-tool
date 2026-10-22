/**
 * TabBar 图标生成脚本：SVG -> PNG
 * 微信原生 tabBar 仅支持 png/jpg/jpeg，本脚本将 src/assets/tabbar/*.svg
 * 渲染为 81x81 的 PNG（微信官方推荐尺寸）。
 *
 * 用法：node scripts/generate-tabbar-png.js
 * 依赖：@resvg/resvg-js（复用 JiaTengShopping 项目中已安装的依赖）
 */
const fs = require('fs');
const path = require('path');
const { Resvg } = require('D:/Users/zhang/Desktop/code/JiaTengShopping/node_modules/@resvg/resvg-js');

const SRC_DIR = path.resolve(__dirname, '../src/assets/tabbar');
const SIZE = 81; // 微信官方推荐的 tabBar 图标尺寸

const svgFiles = fs
  .readdirSync(SRC_DIR)
  .filter((file) => file.endsWith('.svg'));

if (svgFiles.length === 0) {
  console.error('[fail] 未在 src/assets/tabbar 下找到 SVG 文件');
  process.exit(1);
}

let failed = false;

for (const file of svgFiles) {
  const svgPath = path.join(SRC_DIR, file);
  const pngPath = path.join(SRC_DIR, file.replace(/\.svg$/, '.png'));
  try {
    const svg = fs.readFileSync(svgPath, 'utf-8');
    const resvg = new Resvg(svg, {
      fitTo: { mode: 'width', value: SIZE },
      background: 'rgba(255,255,255,0)' // 透明背景
    });
    const png = resvg.render().asPng();
    fs.writeFileSync(pngPath, png);
    console.log(`[ok] ${file} -> ${path.basename(pngPath)} (${png.length} bytes)`);
  } catch (err) {
    failed = true;
    console.error(`[fail] ${file}:`, err.message);
  }
}

process.exit(failed ? 1 : 0);
