# DURINGP // Personal Portfolio (Vue 3 + JavaScript + Vite)

基于 `https://thanor.ai/` **Rookery (Tuki)** 1:1 复刻视觉体系构建的 **5 页独立频道个人展示与互动站**：严格保持冷冰灰纸面 `#E6ECEF` × 午夜靛黑墨 `#111726` 纯双色极简架构，内置本地离线字体（`Silkscreen` + `JetBrains Mono`），支持中英双语切换。

## 5 页多频道站点结构

- **`#/` — 企鹅首屏**：100vh 零滚动 1:1 Rookery 扫描线企鹅交互舞台，直达「关于与经历」与「互动工坊」。
- **`#/about` — 关于与经历**：个人形象照、简介、708 实验室与当下 `NOW` 状态、4 维软硬能力矩阵，以及可筛选的学习与竞赛成长时间线。
- **`#/projects` — 项目与笔记**：6 个代表工程案例（附 Case Study 复盘抽屉）、`2-Areas` 原创工程蒸馏笔记与 `5-SKILL` 开源仓库入口。
- **`#/honors` — 荣誉展馆**：按国家级 / 省级 / 校级统计并筛选的荣誉与证书陈列馆，支持高清双色灯箱预览与关联项目跳转。
- **`#/playground` — 互动工坊**：专属交互专区，包含 **Rookery 扫描线相机 / 头像转换器**（100% 本地运算，支持拖拽/上传/粘贴/摄像头与 `2×` PNG 下载）与 **访客计数 + 8-bit 像素印章 + 匿名脚印留言墙**，且支持把生成的扫描线头像一键贴入脚印留言卡片。

## 快速开始

```bash
npm install
npm run dev      # 启动本地热更新预览 (http://127.0.0.1:5173)
npm test         # 运行自动化测试与隐私红线断言
npm run build    # 构建纯静态产物至 dist/
npm run preview  # 预览生产构建包
```

## 照片与荣誉证书投放方式（放图即生效，无需改代码）

已预留自动识别素材目录 [`src/assets/media/`](./src/assets/media/README.md)（支持 `.jpg` / `.jpeg` / `.png` / `.webp`）：
- **个人照片**：放入 `src/assets/media/avatar/portrait.jpg`（或任意文件名，自动识别）
- **比赛与学习历程现场图**：放入 `src/assets/media/journey/`（`capstone-01.jpg`、`comp-01.jpg`、`lab-01.jpg`、`comp-02.jpg`、`hardware-01.jpg`、`origin-01.jpg`）
- **代表项目实拍/截图**：放入 `src/assets/media/projects/`（`sys-01.jpg` ~ `sys-06.jpg`）
- **荣誉证书高清原图**：放入 `src/assets/media/certs/`（`cert-01.jpg` ~ `cert-06.jpg`）

## 文案与云端接口说明

- 所有个人档案、比赛时间轴、项目案例、荣誉清单与中英双语字典集中于 [`src/data/siteData.js`](./src/data/siteData.js)。
- **脚印墙与计数器云端升级**：纯静态部署默认使用 `localStorage` / `sessionStorage` 持久化；如后续接入后端数据库（推荐 Netlify DB + Function / Node SQLite / Supabase），配置 `VITE_GUESTBOOK_API`（支持 `GET /state`、`POST /visit`、`POST /stamp`、`POST /note`）即可自动切换为全网实时同步模式。
