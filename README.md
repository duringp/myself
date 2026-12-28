# DURINGP // Personal Portfolio (Vue 3 + JavaScript + Vite)

基于 `https://thanor.ai/` **Rookery (Tuki)** 1:1 复刻视觉体系构建的个人综合展示站：严格保持冷冰灰纸面 `#E6ECEF` × 午夜靛黑墨 `#111726` 纯双色极简架构，内置本地离线字体（`Silkscreen` + `JetBrains Mono`），涵盖 **1:1 企鹅首屏、个人介绍与当下状态、学习与比赛历程时间轴、个人项目工程复盘、荣誉证书灯箱、学习笔记精读** 六大完整板块，支持中英双语切换。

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

## 文案与条目修改入口

所有个人档案、比赛时间轴、项目案例、荣誉清单与中英双语字典均集中于 [`src/data/siteData.js`](./src/data/siteData.js)。
