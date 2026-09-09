# 二游养成工具

专为《绝区零》和《异环》两款游戏设计的离线角色养成配置管理器，提供角色配置编辑、词条优先级排序和 Electron 桌面打包支持，适合玩家用于本地管理角色养成方案。

---

## 目录
- [特性](#特性)
- [演示](#演示)
- [技术栈](#技术栈)
- [快速开始（开发）](#快速开始开发)
- [打包发布（桌面应用）](#打包发布桌面应用)
- [项目结构](#项目结构)
- [使用说明（功能示例）](#使用说明功能示例)
- [图片/立绘放置说明](#图片立绘放置说明)
- [常��问题](#常见问题)
- [贡献](#贡献)
- [许可证](#许可证)

---

## 特性
- 🎮 双游戏支持：分别管理“绝区零 (ZZZ)”与“异环 (Reversal)”角色配置
- ⚙️ 套装/卡带管理：为角色选择驱动盘套装或卡带套装
- 📊 词条优先级：拖拽调整主词条/副词条优先级
- 💾 本地存储：所有配置保存在本地，隐私安全，无需联网
- 🖥️ 桌面应用：基于 Electron 的跨平台桌面打包

---

## 演示
开发时启动的 web 地址（默认）：
http://localhost:5173

（在桌面开发模式下会自动打开一个 Electron 窗口并加载上述地址）

---

## 技术栈
- 语言：Vue 3 + TypeScript
- 打包：Vite
- 桌面：Electron
- 状态管理：Pinia
- 路由：vue-router
- 拖拽：vuedraggable

主要依赖可以在 package.json 中查看。

---

## 快速开始（开发）

前提：已安装 Node.js（建议 18+）和 npm。

1. 克隆仓库并安装依赖
```bash
git clone https://github.com/nvkkk03/2D-character-raising-tool.git
cd 2D-character-raising-tool
npm install
```

2. 启动 Web 开发服务器
```bash
npm run dev
# 打开 http://localhost:5173
```

3. 启动 Electron 开发（会并行启动 Web 服务并打开 Electron 窗口）
```bash
npm run electron:dev
```

---

## 打包发布（桌面应用）

构建 Web 资源并使用 electron-builder 打包成桌面应用：

```bash
# 构建 web 资源
npm run build

# 打包 electron 应用（基于 package.json 中的 build 配置）
npm run electron:build
```

在 package.json 中已配置 appId、productName 与 windows 打包目标（nsis）。

---

## 项目结构（重要顶层条目）
```
.
├─ README.md                 # 本文件
├─ package.json              # 脚本与依赖
├─ vite.config.ts
├─ tsconfig.json
├─ index.html
├─ electron/                 # Electron 主进程与预加载脚本
│  ├─ main.js
│  └─ preload.js
├─ public/                   # 静态资源（立绘、图标等）
│  ├─ ZZZ_Character_Pic/
│  └─ yihuan_Character_Pic/
├─ src/
│  ├─ App.vue                # 应用根组件
│  ├─ main.ts
│  ├─ router/                # vue-router 路由（入口：src/router/index.ts）
│  ├─ stores/                # pinia 状态管理
│  ├─ views/                 # 页面视图
│  ├─ components/            # 可复用组件
│  ├─ data/                  # 词条/套装等静态数据
│  ├─ utils/                 # 公用工具
│  └─ types/                 # TypeScript 类型定义
```

---

## 使用说明（功能示例）
1. 在顶部切换游戏（“绝区零”或“异环”）。
2. 添加角色：
   - 填写角色名称并选择对应的套装/卡带。
   - 在词条面板中选择主词条与副词条，点击添加到已选列表。
   - 在已选词条中通过拖拽调整优先级（vuedraggable 支持）。
3. 在角色列表中查看、编辑或删除已保存的配置。
4. 所有数据保存在本地（浏览器/应用本地存储），退出不会丢失。

---

## 图片 / 立绘放置说明
请将角色立绘放到对应目录中（public 下）：

- 绝区零 立绘：public/ZZZ_Character_Pic/
- 异环 立绘：public/yihuan_Character_Pic/

文件名请使用角色名称（例：妮可.png）。推荐 PNG，分辨率建议宽 800–1200px，高 1000–1600px。详细示例见对应目录下的 README。

---

## 常见问题
Q: 数据是否会上传或同步？
A: 不会，当前实现为完全本地存储。

Q: 如何清除所有配置？
A: 在设置页可找到清除或重置本地数据的选项（若没有可手动删除浏览器/应用存储）。

Q: 打包时遇到权限或签名问题怎么办？
A: electron-builder 打包在不同平台可能需要额外配置（Windows 签名、macOS 签名）。查看 electron-builder 文档并在 CI/本地环境配置相应证书。

---

## 贡献
欢迎提交 issue、PR 或建议。常见贡献流程：
1. Fork 本仓库并建立分支（feature/xxx 或 fix/xxx）。
2. 提交代码并发起 PR，描述变更与复现步骤。
3. 维护者会审阅并合并。

---

## 许可证
MIT License。详见仓库根目录 LICENSE（如果需要可添加）。

---

## 致谢
使用的开源工具包括 Vue、Vite、Electron、Pinia、vuedraggable 等。感谢所有开源社区成员的贡献.
