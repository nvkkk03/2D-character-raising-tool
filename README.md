# 二游养成工具

一款微信小程序，用于管理《绝区零》与《异环》的角色养成方案：以游戏立绘为卡面背景，正面展示词条优先级与养成目标，翻转卡片查看毕业面板数值。所有数据仅保存在本机。

## 功能特性

### 绝区零
- **角色名称**：全量下拉选择（62 名角色）+ 输入实时联想过滤
- **立绘选择**：原皮 / 皮肤多套切换（22 名角色含皮肤，来自游戏解包图）
- **驱动盘套装**（可选）：最多 3 个多选，编号标记选择顺序
- **技能养成目标**（可选）：普通攻击 / 闪避 / 支援技 / 特殊技 / 连携技，1-16 级步进输入
- **词条优先级**（可选）：4 / 5 / 6 号位主词条 + 副词条，支持同等优先级分组
- **毕业面板**（可选）：11 项属性（双暴/攻击/生命/防御/穿透/异常/能量等），暴击率、暴击伤害排最前；新角色/新属性请同步维护 `ZZZPanelStatType`

### 异环
- **角色名称**：下拉选择 + 输入联想（16 名角色）
- **技能养成目标**（可选）：普通攻击 / 变轨技能 / 极轨终结 / 援护技，1-10 级步进输入
- **卡带选择**（可选）：元素专属 / 通用卡带 12 选 1，可随时取消重选
- **词条优先级**（可选）：空幕主词条 + 副词条，副词条支持一键「通用配置」（暴击率 > 暴击伤害 > 通用伤害增强 > 大攻击 > 小攻击 > 环合强度）
- **毕业面板**（可选）：属性池 = 副词条全量 11 项，按通用配置顺序排列（暴击率/暴击伤害/通用伤害增强/大攻击/小攻击/环合强度在前）

### 通用
- **角色卡片**：立绘铺满整卡作背景（长图完整展示、宽图高度优先左右裁切）；点击卡片 3D 翻转查看毕业面板；正面信息栏透明度可调
- **卡片排序**：设置页内按游戏分别调整卡片展示顺序
- **置顶约定**：新建卡片自动置顶展示；`src/data/characters.ts` 新增角色名请**插到数组最前面**（角色选择框随之置顶）
- **本地存储**：数据通过 Zustand 持久化到小程序 Storage，不上传服务器

## 技术栈

| 类别 | 选型 |
| --- | --- |
| 框架 | Taro 4.1.9（weapp）+ React 18 + TypeScript |
| 状态管理 | Zustand 4 + Taro Storage 持久化 |
| 样式 | CSS Modules（SCSS）+ 全局变量 `src/styles/variables.scss` |
| 素材图床 | GitHub 仓库 `nvkkk03/gacha-tool-assets` + jsDelivr CDN |
| 工具库 | classnames、dayjs |

## 快速开始

```bash
# 环境要求：Node.js >= 16，微信开发者工具（导入项目根目录）
npm install

# 开发构建（watch 模式，保持运行）
npm run dev:weapp

# 微信开发者工具导入项目根目录（appid 见 project.config.json），
# 编译产物位于 dist/，日常改动由 watch 自动重编译。

# 生产构建
npm run build:weapp
```

> ⚠️ **重要：Taro 增量编译不可靠**。如果修改了 `src/` 代码（尤其是新增角色、更新映射表）但小程序里看不到变化、或报莫名编译错误，是增量构建失效了。标准修复流程：
>
> ```powershell
> # 1. 在 dev:weapp 终端按 Ctrl+C 停止监听
> # 2. 删除编译产物
> Remove-Item -Recurse -Force dist
> # 3. 重新启动构建
> npm run dev:weapp
> ```
>
> 等编译到 100% 后，在微信开发者工具里点「编译」刷新。**日常开发请保持 dev:weapp 终端常驻运行。**

## 目录结构

```
├── src/
│   ├── app.config.ts            # 页面注册 + tabBar（绝区零/异环/设置）
│   ├── components/
│   │   ├── CharacterCard/       # 角色卡片（立绘背景、翻转、技能、毕业面板）
│   │   ├── CharacterNameInput/  # 角色名输入 + 全量下拉联想
│   │   └── StatPrioritySelector/# 词条优先级选择器
│   ├── data/
│   │   ├── characters.ts        # 两个游戏的角色名单
│   │   ├── characterImages.ts   # CDN 立绘映射表（脚本生成，勿手改）
│   │   └── equipmentSets.ts     # 驱动盘 / 卡带数据
│   ├── pages/
│   │   ├── zzz/                 # 绝区零列表页（tabBar）
│   │   ├── zzz-edit/            # 绝区零创建/编辑页
│   │   ├── reversal/            # 异环列表页（tabBar）
│   │   ├── reversal-edit/       # 异环创建/编辑页
│   │   ├── settings/            # 设置页（透明度/卡片排序/数据说明）
│   │   └── character-detail/    # 角色详情页（休眠中，无入口）
│   ├── store/
│   │   ├── character.ts         # 养成方案 store（增删改/排序/持久化）
│   │   └── settings.ts          # 设置 store（透明度）
│   ├── styles/variables.scss    # 设计变量（颜色/间距/字号/圆角）
│   └── types/index.ts           # 全局类型与词条/技能/面板枚举
├── assets-cdn/                  # CDN 素材仓库（独立 git 仓库，推送到 GitHub）
│   ├── zzz/characters|skins|sets/
│   ├── reversal/characters/
│   └── manifest.json            # 素材清单（脚本维护）
├── ZZZ立绘/                     # ZZZ 立绘图源（原皮/皮肤，游戏解包图）
├── scripts/                     # 素材同步与检查脚本
└── project.config.json          # 微信开发者工具项目配置
```

## 素材 CDN 与立绘管理

角色立绘、皮肤、套装图标托管在 GitHub 仓库，通过 jsDelivr 访问；URL 统一携带 `?v=CDN_VERSION` 时间戳参数，素材更新后自动穿透 jsDelivr 与微信图片缓存。

常用脚本：

```bash
# 同步 ZZZ 立绘（唯一图源：ZZZ立绘/原皮 + ZZZ立绘/皮肤）
# 清空重建 assets-cdn/zzz/，更新 manifest.json，重新生成 characterImages.ts
node scripts/sync-portraits-to-cdn.js

# 检查皮肤在 CDN 上是否可用
node scripts/check-skins.js

# tabBar 图标：src/assets/tabbar/*.svg 转换为 PNG（本地构建不自动转换）
node scripts/generate-tabbar-png.js
```

新增 / 更新立绘的完整流程：

1. 将 `{角色名}.png` 放入 `ZZZ立绘/原皮/`（皮肤命名 `{角色名}-皮肤{n}.png` 放入 `ZZZ立绘/皮肤/`）
2. 运行 `node scripts/sync-portraits-to-cdn.js` 重新生成映射表
3. 在 `assets-cdn/` 仓库内 `git add -A && git commit && git push`
4. 修改 `src/data/characters.ts` 名单（新增角色加进去）
5. **全量重建小程序**：停止 dev:weapp → 删除 `dist/` → 重新 `npm run dev:weapp`（增量编译可能不生效，见上方警告）
6. 微信开发者工具点「编译」刷新后生效

异环立绘位于 `assets-cdn/reversal/characters/`（文件名 = 角色名，png/jpg 均可），更新流程：

0. **自动检测/抓取新增角色**（图源 `https://wiki.mysqil.com/characters`）：
   - `npm run sync:reversal`：只比对报告（新增 / 名单缺 / 名单多），不落盘
   - `npm run sync:reversal:apply`：下载立绘 `.webp` → 转 `.png`，并自动更新 manifest、`REVERSAL_CHARACTERS` 名单、映射表
   - `node scripts/sync-reversal-characters.js --apply --force 小吱`：强制重抓指定角色（覆盖本地）
   - 过滤清单 `EXCLUDED_CHARACTERS`（当前：塔吉多）内的角色不参与同步，wiki 收录也不下载
1. 图片放入该目录（文件名 = 角色名）
2. 同步维护 `src/data/characters.ts` 的 `REVERSAL_CHARACTERS` 名单
3. 重建 manifest 与映射表：临时脚本扫描文件夹更新 `assets-cdn/manifest.json` 的 `reversalCharacters` 并调用 `scripts/lib-cdn-mapping.js` 的 `generateMapping`（或跑 `node scripts/fetch-wiki-assets.js --map-only` 前先手动核对 manifest）
4. 在 `assets-cdn/` 仓库内 `git add -A && git commit && git push`（若被 `127.0.0.1:7890` 代理残留拦截：`git -c http.proxy= -c https.proxy= push`）
5. **全量重建小程序**（同上第 5 步）

## 一键发布立绘到 CDN（推荐）

`assets-cdn/` 即唯一图源，新立绘按规则放入后一条命令完成「manifest 更新 → 角色名单插入 → 映射表重生成 → git push → jsDelivr 探测」：

```bash
npm run publish:assets          # 完整发布（含 git push）
node scripts/publish-assets.js --skip-push   # 只本地同步，不执行 git 操作
node scripts/publish-assets.js --dry-run     # 只检测变更，不改任何文件
```

放置规则（文件名 = 角色名）：

| 游戏 | 目录 | 命名 |
| --- | --- | --- |
| ZZZ 原皮 | `assets-cdn/zzz/characters/` | `{角色名}.png` |
| ZZZ 皮肤 | `assets-cdn/zzz/skins/` | `{角色名}-皮肤{n}.png` 或 `{角色名}-变体-xxx.png` |
| 异环 | `assets-cdn/reversal/characters/` | `{角色名}.png` / `.jpg` / `.webp` |

发布完成后：全量重建小程序（见上方警告）→ 开发者工具「编译」→ 应用内创建同名角色即可获取立绘。push 被 `127.0.0.1:7890` 代理残留拦截时脚本会自动降级为 `git -c http.proxy= -c https.proxy= push` 重试。

## 数据说明

- 养成方案与设置仅存于本机 Storage（key：`gacha-tool-config`），卸载小程序即清空
- **配置备份**：设置页底部可将全部角色方案 + 设置导出到剪贴板（JSON），粘贴到微信收藏 / 备忘录保存；导入时从剪贴板读取、校验并确认后覆盖当前数据
- 卡片顺序按游戏独立维护；删除角色不影响其他卡片
- 立绘加载失败时自动降级为游戏主题渐变封面
- **图片本地持久缓存**：CDN 图片首次访问后由 `src/utils/imageCache.ts` 下载落地到用户文件目录（key：`gacha-tool-image-cache-v1`），此后直接读本地文件秒开；素材更新时 `?v=CDN_VERSION` 变化，启动时自动清理旧版本缓存
- **CDN 多镜像容错**：主域 `cdn.jsdelivr.net` 加载失败时自动切换 `fastly.jsdelivr.net` → `gcore.jsdelivr.net` 重试，会话内记住可用线路（展示与后台落地下载均生效）
- 注意：小程序无法控制宿主代理 —— **开发者工具**请在「设置 → 代理设置」中配置正确（代理软件关闭后残留的 `127.0.0.1:7890` 会导致全部请求失败）；**真机正式版**需在微信公众平台配置 `cdn.jsdelivr.net` 为合法下载域名
