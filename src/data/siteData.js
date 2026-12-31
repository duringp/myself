export const PROFILE = {
  name: 'Du',
  handle: 'duringp',
  displayNameZh: 'Du（duringp）',
  displayNameEn: 'Du (duringp)',
  roleZh: '多模态软硬件系统构建者 · 708 实验室成员',
  roleEn: 'Multimodal Hardware-Software Builder · 708 Lab',
  tagline: 'Creative Systems & AI Builder',
  email: 'hello@duringp.dev',
  githubUrl: 'https://github.com/duringp',
  liveStoreUrl: 'https://zhuangdianxh.store',
  locationZh: '中国 · 高校实验室 / 独立工程实践',
  locationEn: 'China · University Lab & Independent Builds',
  portraitSlot: 'avatar/portrait',
  portraitHint: 'src/assets/media/avatar/portrait.jpg',
  headlineLines: ['DURINGP', 'BUILDER'],
  microMetrics: [
    'STM32 <10MS INT8',
    'H3 60FPS MASTER',
    '55/55 SQLITE TESTS'
  ]
};

export const GLYPHS_8BIT = {
  A: ['.####.', '##..##', '##..##', '######', '##..##', '##..##', '##..##'],
  B: ['#####.', '##..##', '##..##', '#####.', '##..##', '##..##', '#####.'],
  C: ['.#####', '##....', '##....', '##....', '##....', '##....', '.#####'],
  D: ['#####.', '##..##', '##..##', '##..##', '##..##', '##..##', '#####.'],
  E: ['######', '##....', '##....', '#####.', '##....', '##....', '######'],
  G: ['.#####', '##....', '##....', '##.###', '##..##', '##..##', '.#####'],
  I: ['######', '..##..', '..##..', '..##..', '..##..', '..##..', '######'],
  L: ['##....', '##....', '##....', '##....', '##....', '##....', '######'],
  M: ['##...##', '###.###', '#######', '##.#.##', '##...##', '##...##', '##...##'],
  N: ['##..##', '###.##', '######', '##.###', '##..##', '##..##', '##..##'],
  O: ['.####.', '##..##', '##..##', '##..##', '##..##', '##..##', '.####.'],
  P: ['#####.', '##..##', '##..##', '#####.', '##....', '##....', '##....'],
  R: ['#####.', '##..##', '##..##', '#####.', '##.##.', '##..##', '##..##'],
  S: ['.#####', '##....', '##....', '.####.', '....##', '....##', '#####.'],
  T: ['######', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..'],
  U: ['##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '.####.'],
  Y: ['##..##', '##..##', '.####.', '..##..', '..##..', '..##..', '..##..'],
  '.': ['..', '..', '..', '..', '..', '##', '##'],
  '_': ['......', '......', '......', '......', '......', '......', '######'],
  ' ': ['...', '...', '...', '...', '...', '...', '...']
};

export function buildPixelHeadlineModel(lines = PROFILE.headlineLines) {
  let maxCols = 0;
  const rects = [];

  lines.forEach((line, rowIdx) => {
    let cursorX = 0;
    const baseY = rowIdx * 9;
    for (const ch of String(line).toUpperCase()) {
      const glyph = GLYPHS_8BIT[ch] || GLYPHS_8BIT[' '];
      const w = glyph[0].length;
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < w; c++) {
          if (glyph[r][c] === '#') {
            rects.push({
              key: `${rowIdx}-${cursorX + c}-${baseY + r}`,
              x: cursorX + c,
              y: baseY + r,
              width: 1.03,
              height: 1.03
            });
          }
        }
      }
      cursorX += w + 1;
    }
    if (cursorX > maxCols) maxCols = cursorX;
  });

  const totalH = lines.length * 9 - 2;
  return {
    viewBox: `0 0 ${Math.max(1, maxCols - 1)} ${Math.max(1, totalH)}`,
    rects
  };
}

export const ABOUT_DATA = {
  leadZh:
    '你好，我是 Du（duringp）。一名习惯把想法从原理图与第一行代码一路落到真实硬件、3D 仿真、线上产品和 AI 工作流的综合型工程构建者。',
  leadEn:
    'Hi, I am Du (duringp) — a multidisciplinary engineering builder who takes ideas from bare-metal silicon and PCB layouts all the way to 3D digital twins, shipped web products, and industrialized AI workflows.',
  storyZh:
    '本科期间扎根 708 人工智能与具身智能实验室，围绕嵌入式端侧智能、工业 3D 可视化、全栈系统研发以及学科竞赛不断迭代自己的技术边界。我更看重“可验证的工程闭环”——无论是把神经网络塞进无 Cache 单片机的 64KB CCM-RAM，还是从零写出零依赖事务型实验室平台与商业零售系统，每个阶段的学习与踩坑都记录在这座个人档案站里。',
  storyEn:
    'Grounded in the 708 AI & Embodied Intelligence Lab, my learning path spans embedded edge AI, procedural 3D simulation, full-stack production apps, and high-pressure engineering competitions. I value measurable engineering closure — whether squeezing INT8 neural nets into 64KB of cacheless CCM-RAM or shipping zero-dependency lab and retail platforms.',
  facts: [
    { labelZh: '展示代号', labelEn: 'HANDLE', valueZh: 'Du / duringp', valueEn: 'Du / duringp' },
    { labelZh: '所属实验室', labelEn: 'LAB', valueZh: '708 人工智能与具身智能实验室', valueEn: '708 AI & Embodied Intelligence Lab' },
    { labelZh: '核心方向', labelEn: 'FOCUS', valueZh: '端侧 AI 硬件 × 3D 仿真 × 全栈 × AI 工程', valueEn: 'Edge AI × 3D Twins × Full-Stack × AI Ops' },
    { labelZh: '公开联络', labelEn: 'CONTACT', valueZh: 'hello@duringp.dev', valueEn: 'hello@duringp.dev', copyable: true }
  ],
  nowTitleZh: 'NOW // 当下正在推进',
  nowTitleEn: 'NOW // CURRENT FOCUS',
  nowUpdated: '2026.12',
  nowItems: [
    {
      zh: '本科毕设冲刺：STM32F469 端侧 36 类手写字符识别终端联调与 CCM-RAM / SDRAM 消融实验。',
      en: 'Capstone thesis sprint: STM32F469 offline 36-class handwriting terminal integration & CCM-RAM latency benchmarks.'
    },
    {
      zh: 'AI 工业化产线迭代：维护 MiniMax-H3 多 Agent 影视管线与 Qwen4-35B 大显存算力 CLI。',
      en: 'AI production infra: refining the MiniMax-H3 multi-agent cinema pipeline & Qwen4-35B high-VRAM CLI.'
    },
    {
      zh: '持续沉淀个人学习与竞赛档案：整理历次备赛复盘、证书扫描件与可复现技术方法论。',
      en: 'Documenting competition postmortems, hardware prototypes, and reusable engineering playbooks.'
    }
  ],
  capabilities: [
    {
      code: 'CAP_01',
      titleZh: '端侧 AI 与硬件工程',
      titleEn: 'EDGE AI & HARDWARE',
      itemsZh: ['STM32F469 / Cortex-M4F 裸机与外设驱动', 'X-CUBE-AI INT8 量化部署与 CCM-RAM 调优', 'LVGL v8.3 + DMA2D 触控交互界面', '立创 EDA PCB 重绘、微动改装与测试座'],
      itemsEn: ['STM32F469 / Cortex-M4F bare-metal firmware', 'X-CUBE-AI INT8 quantization & CCM-RAM mapping', 'LVGL v8.3 + DMA2D touch UI pipelines', 'PCB layout, tactile micro-switch mods & test jigs']
    },
    {
      code: 'CAP_02',
      titleZh: '3D 仿真与空间交互',
      titleEn: '3D & SPATIAL COMPUTING',
      itemsZh: ['Three.js 程序化建模与日光建筑沙盘美学', 'Planar Union 道路防闪烁与静态合批优化', '纯 JS 固定步长状态机与渲染彻底解耦', 'MediaPipe 实时手势追踪与原生 Web Audio'],
      itemsEn: ['Procedural Three.js architectural digital twins', 'Planar Union zero-flicker roads & static batching', 'Headless fixed-timestep JS simulation FSMs', 'Offline MediaPipe hand tracking & Web Audio']
    },
    {
      code: 'CAP_03',
      titleZh: '全栈产品与运维交付',
      titleEn: 'FULL-STACK & OPS',
      itemsZh: ['Vue 3 + Vite 模块化前端架构与双色系统', 'Node.js 24 零第三方依赖 + 原生 SQLite 事务', 'Python Flask 商业零售后端与价签打印系统', 'Nginx / Docker 部署、自动备份与端到端测试'],
      itemsEn: ['Vue 3 + Vite modular frontend architecture', 'Zero-dependency Node.js 24 + native SQLite', 'Python Flask live retail & label printing backend', 'Nginx / Docker ops, backups & automated tests']
    },
    {
      code: 'CAP_04',
      titleZh: 'AI 工程化与工具链',
      titleEn: 'AI PIPELINES & TOOLING',
      itemsZh: ['多 Agent 协同影视生产线与三道质检门禁', 'A100/H100 大显存 CLI 调度与 600s 止损守护', 'Remotion 程序化视频与 FFmpeg 帧级母带合片', '跨端单真源 Skill 体系与证据驱动逆向分析'],
      itemsEn: ['Multi-agent AI cinema crew & 3-gate QC audits', 'A100/H100 CLI orchestration & 600s idle cutoffs', 'Remotion programmatic video & FFmpeg mastering', 'Single-source symlink Skill infra & REA tooling']
    }
  ]
};

export const JOURNEY_CATEGORIES = [
  { id: 'all', zh: '全部历程', en: 'ALL MILESTONES' },
  { id: 'competition', zh: '比赛攻坚', en: 'COMPETITIONS' },
  { id: 'learning', zh: '学习与实验室', en: 'LAB & LEARNING' },
  { id: 'build', zh: '实战交付', en: 'SHIPPED BUILDS' }
];

export const JOURNEY_ITEMS = [
  {
    id: 'journey-2026-capstone',
    period: '2026.09 — NOW',
    category: 'build',
    badgeZh: '毕设与全栈收敛',
    badgeEn: 'CAPSTONE & SHIP',
    titleZh: '端侧深度学习毕设冲刺 & 实验室/零售双线落地',
    titleEn: 'Edge-AI Capstone Sprint & Live Lab / Retail Deployments',
    summaryZh:
      '将前期积累的嵌入式、AI 量化与全栈工程能力汇流：一方面攻克无 L1 Cache 单片机 <10ms 离线手写识别闭环，另一方面完成芯栈 Lab 与妆点女装的正式上线运维。',
    summaryEn:
      'Converged embedded AI and full-stack skills: pushing offline <10ms handwriting inference on cacheless STM32 while maintaining live deployments for CoreStack Lab and Zhuangdian Retail.',
    challengeZh:
      'STM32F469I-DISCO 新批次屏幕驱动 IC 为 NT35510（非旧版 OTM8009A），且外部 SDRAM 同时承载 LTDC 显存与 AI 激活会导致总线带宽严重争用。',
    challengeEn:
      'Newer STM32F469I-DISCO boards ship with NT35510 panels instead of OTM8009A, and sharing external SDRAM between LTDC and AI activations causes severe bus contention.',
    takeawayZh:
      '将 AI 激活池硬映射至 64KB 零等待片内 CCM-RAM、显示双缓冲隔离至外部 SDRAM + DMA2D，彻底建立硬件级内存规划与实测数据驱动调试思维。',
    takeawayEn:
      'Hard-mapping AI activations into 64KB zero-wait CCM-RAM while isolating LVGL framebuffers in SDRAM + DMA2D reinforced hardware-level memory budgeting.',
    photoSlot: 'journey/capstone-01',
    photoHint: 'src/assets/media/journey/capstone-01.jpg',
    photoCaptionZh: 'STM32F469 开发板与端侧识别联调实拍（待放入图片）',
    photoCaptionEn: 'STM32F469 board & edge inference bench photo (drop-in slot)',
    linkedProjectId: 'stm32-edge-ai',
    linkedHonorId: null
  },
  {
    id: 'journey-comp-01',
    period: '2026.04 — 2026.08',
    category: 'competition',
    badgeZh: '核心竞赛 · 待填入实绩',
    badgeEn: 'FLAGSHIP CONTEST · SLOT',
    titleZh: '【预留位 01】重点学科竞赛备赛与现场攻坚复盘',
    titleEn: '[Slot 01] Flagship Engineering Competition & On-Site Sprint',
    summaryZh:
      '这里为你预留了最具代表性的一次竞赛历程（如电赛 / 嵌入式 / 机器人 / 挑战杯等）：记录赛前方案选型、连续通宵联调与最终答辩收获。',
    summaryEn:
      'Reserved for your signature competition milestone (e.g., National Electronics / Embedded / Robotics contest): architecture tradeoffs, sleepless integration sprints, and defense outcomes.',
    challengeZh:
      '待替换为真实赛题瓶颈（例：现场光照/电磁干扰导致识别波动、板卡供电复位或机械结构公差问题及应急修复策略）。',
    challengeEn:
      'Ready for your real competition bottleneck (e.g., field interference, power rail drops, or mechanical tolerance fixes under strict clock pressure).',
    takeawayZh:
      '待替换为你的赛后复盘总结：在高约束限时环境下，如何做模块解耦、冗余兜底与团队高效分工。',
    takeawayEn:
      'Ready for your postmortem lessons on modular fallback design, rapid bench debugging, and team coordination under tight deadlines.',
    photoSlot: 'journey/comp-01',
    photoHint: 'src/assets/media/journey/comp-01.jpg',
    photoCaptionZh: '竞赛现场 / 示波器与作品调试实拍（待放入图片）',
    photoCaptionEn: 'Competition bench & prototype photo (drop-in slot)',
    linkedProjectId: 'stm32-edge-ai',
    linkedHonorId: 'honor-01'
  },
  {
    id: 'journey-2025-lab',
    period: '2025.09 — 2026.03',
    category: 'learning',
    badgeZh: '708 实验室建设',
    badgeEn: '708 LAB LEADERSHIP',
    titleZh: '扎根 708 人工智能与具身智能实验室：招新、基建与 3D 仿真',
    titleEn: '708 AI & Embodied Intelligence Lab: Recruitment, Infra & 3D Twins',
    summaryZh:
      '深度参与 708 实验室日常建设与 2026 招新考核体系设计；独立开发并部署零依赖的芯栈 Lab 器材借还与比赛管理平台，同时沉淀 CELLPORT 数字孪生与 Aurora Noël 两套 3D 工程方法论。',
    summaryEn:
      'Contributed to 708 Lab operations and 2026 recruitment assessments; built and deployed CoreStack Lab (zero-dependency Node.js 24 + SQLite) alongside two Three.js engineering playbooks.',
    challengeZh:
      '实验室器材借还长期依赖表格登记、易丢件且缺审批追踪；同时 3D 工业沙盘在路口共面处出现严重 Z-fighting 闪烁。',
    challengeEn:
      'Lab hardware checkouts lacked transactional tracking; meanwhile, procedural 3D industrial roads suffered severe coplanar Z-fighting at intersections.',
    takeawayZh:
      '用原生 SQLite 事务 + 55 项自动化测试根除并发借还漏洞；用 Planar Union 与纯 JS 固定步长状态机实现 0 闪烁高稳态数字孪生。',
    takeawayEn:
      'Native SQLite transactions + 55 automated tests secured inventory integrity; Planar Union + headless JS FSMs achieved rock-solid zero-flicker 3D simulation.',
    photoSlot: 'journey/lab-01',
    photoHint: 'src/assets/media/journey/lab-01.jpg',
    photoCaptionZh: '708 实验室日常 / 招新与团队合影（待放入图片）',
    photoCaptionEn: '708 Lab workspace / recruitment photo (drop-in slot)',
    linkedProjectId: 'corestack-zhuangdian',
    linkedHonorId: 'honor-04'
  },
  {
    id: 'journey-comp-02',
    period: '2025.03 — 2025.08',
    category: 'competition',
    badgeZh: '专项竞赛 · 待填入实绩',
    badgeEn: 'CONTEST SPRINT · SLOT',
    titleZh: '【预留位 02】软件 / 算法 / 创新创业类竞赛实战历程',
    titleEn: '[Slot 02] Software / Algorithm / Innovation Contest Milestone',
    summaryZh:
      '为你预留的第二段核心竞赛故事（如蓝桥杯、人工智能/创新创业大赛或校外专项赛），用来展现从单兵写代码到完整产品化答辩的跨越。',
    summaryEn:
      'Reserved for your second key competition story — highlighting the leap from standalone coding to end-to-end productized demo and judging defense.',
    challengeZh:
      '待替换为真实参赛难点（例：算力受限下的模型推理提速、高并发接口稳定性、或跨学科成员需求对齐）。',
    challengeEn:
      'Ready for your real competition challenge (latency constraints, system stability, or cross-disciplinary integration).',
    takeawayZh:
      '待替换为该赛段的核心成长点，可直接关联下方对应的荣誉证书。',
    takeawayEn:
      'Ready for your key reflection from this contest, directly linked to its matching certificate below.',
    photoSlot: 'journey/comp-02',
    photoHint: 'src/assets/media/journey/comp-02.jpg',
    photoCaptionZh: '比赛答辩 / 团队协作现场照片（待放入图片）',
    photoCaptionEn: 'Contest presentation / team photo (drop-in slot)',
    linkedProjectId: 'cellport-digital-twin',
    linkedHonorId: 'honor-02'
  },
  {
    id: 'journey-2024-hardware',
    period: '2024.09 — 2025.02',
    category: 'build',
    badgeZh: '硬件打板 × 全栈跨界',
    badgeEn: 'PCB & FULL-STACK',
    titleZh: '从 PCB 打板改装到真实商业网站交付',
    titleEn: 'From Custom PCB Fabrication to Live Commercial Web Delivery',
    summaryZh:
      '一边动手完成立创 EDA 微动肩键重绘、花明楼测试座等真实硬件打板与改装，一边用 Vue 3 + Flask / Node.js 交付「海洋手柄工坊」与「妆点女装」真实业务系统。',
    summaryEn:
      'Combined hands-on PCB redesign (tactile micro-switch triggers & test jigs) with full-stack production web builds for custom hardware studio and brick-and-mortar retail.',
    challengeZh:
      '从“自己能跑通的 Demo”走向“真实门店与客户天天用的线上系统”，必须直面幂等防重、库存一致性、图片存储与每日自动备份等真实运维问题。',
    challengeEn:
      'Moving from personal demos to daily-use retail systems demanded idempotent inventory mutations, clean authentication, media management, and automated backups.',
    takeawayZh:
      '建立了“软硬通吃 + 面向真实用户交付”的全局视角，开始把每类项目提炼成可复用的 SOP 与提示词资产。',
    takeawayEn:
      'Built a production-first mindset across both physical hardware and web backends, distilling repeatable SOPs along the way.',
    photoSlot: 'journey/hardware-01',
    photoHint: 'src/assets/media/journey/hardware-01.jpg',
    photoCaptionZh: '定制 PCB / 微动改装与测试座实拍（待放入图片）',
    photoCaptionEn: 'Custom PCB / tactile mod & test jig photo (drop-in slot)',
    linkedProjectId: 'hardware-pcb-studio',
    linkedHonorId: null
  },
  {
    id: 'journey-2023-origin',
    period: '2023.09 — 2024.08',
    category: 'learning',
    badgeZh: '起点与筑基',
    badgeEn: 'FOUNDATION ERA',
    titleZh: '嵌入式与工程化学习起点（可按实际入学年份微调）',
    titleEn: 'Embedded & Software Engineering Foundations',
    summaryZh:
      '从 C/C++、单片机外设寄存器与基础电路起步，通过大量拆解、复现与小项目打磨，逐步形成“先跑通最小闭环、再量化指标打磨”的自学方法。',
    summaryEn:
      'Started with C/C++, microcontroller peripherals, and circuit fundamentals — forming a habit of shipping minimal working loops first, then iterating with real benchmarks.',
    challengeZh:
      '初期面对庞大的嵌入式与 Web 知识树容易碎片化学习，缺乏系统性的工程文档与复盘机制。',
    challengeEn:
      'Early self-study risked fragmented tutorials without structured engineering documentation or regression checklists.',
    takeawayZh:
      '养成了将每次实战拆解沉淀进个人 Wiki 与方法论手册的习惯，为后续跨界 AI 工程、3D 与竞赛打下底座。',
    takeawayEn:
      'Started documenting every project into a structured personal knowledge base and reusable checklists — fueling rapid cross-domain growth.',
    photoSlot: 'journey/origin-01',
    photoHint: 'src/assets/media/journey/origin-01.jpg',
    photoCaptionZh: '早期开发板 / 学习笔记纪念照（待放入图片）',
    photoCaptionEn: 'Early dev-board / study desk photo (drop-in slot)',
    linkedProjectId: null,
    linkedHonorId: null
  }
];

export const PROJECT_CATEGORIES = [
  { id: 'all', zh: '全部项目', en: 'ALL SYSTEMS' },
  { id: 'edge-hw', zh: '端侧与硬件', en: 'EDGE & HARDWARE' },
  { id: '3d-spatial', zh: '3D 与交互', en: '3D & SPATIAL' },
  { id: 'fullstack-ai', zh: '全栈与 AI 工程', en: 'FULLSTACK & AI' }
];

export const PROJECTS = [
  {
    id: 'stm32-edge-ai',
    code: 'SYS_01 // EDGE_SILICON',
    category: 'edge-hw',
    metric: '< 10MS INT8',
    statusZh: '本科毕设 · 核心推进',
    statusEn: 'THESIS · ACTIVE',
    zh: '端侧深度学习手写交互终端',
    en: 'Edge Deep-Learning Handwriting Terminal (STM32F469)',
    descZh:
      '180MHz 无 L1 Cache Cortex-M4F 离线跑 36 类手写字符 INT8 量化识别；AI 激活池硬映射 64KB CCM-RAM，LTDC/LVGL 双缓冲走外部 16MB SDRAM + DMA2D，配串口样本微调与舵机硬件联动。',
    descEn:
      'Offline 36-class INT8 quantized recognition (<10ms) on cacheless 180MHz STM32F469; activations pinned to 64KB CCM-RAM with 16MB SDRAM + DMA2D LVGL v8.3 UI.',
    stack: 'STM32F469 ▪ X-CUBE-AI ▪ LVGL v8.3 ▪ DMA2D',
    tags: ['Edge AI', 'STM32F469', 'X-CUBE-AI', 'LVGL v8.3', 'CCM-RAM', 'DMA2D'],
    imageSlot: 'projects/sys-01',
    imageHint: 'src/assets/media/projects/sys-01.jpg',
    metricsList: [
      { labelZh: '单次推理耗时', labelEn: 'Inference Latency', value: '< 10 ms (INT8)' },
      { labelZh: '识别字符类别', labelEn: 'Character Classes', value: '36 (0-9 / A-Z)' },
      { labelZh: '片内零等待激活池', labelEn: 'Core-Coupled RAM', value: '64 KB CCM-RAM' }
    ],
    architectureZh: [
      '内存分级硬映射：将 X-CUBE-AI 推理激活张量锁定在 64KB 零等待片内 CCM-RAM，避开外部总线争用。',
      '显示流水线解耦：800×480 NT35510 LTDC + LVGL v8.3 双帧缓冲部署于外部 16MB SDRAM，借助 DMA2D 硬件加速图层混合。',
      '实采闭环与外设联动：串口回传真实触控笔迹微调分类头（目标 ≥95%），联动 SG90 舵机 / PWM 调光 / ADC 物理反馈。'
    ],
    architectureEn: [
      'Deterministic memory tiering: X-CUBE-AI activation pool hard-mapped into 64KB zero-wait-state on-chip CCM-RAM.',
      'Display pipeline decoupling: dual-buffered NT35510 LVGL v8.3 framebuffer placed in 16MB SDRAM accelerated via DMA2D.',
      'Hardware-in-the-loop fine-tuning: UART stroke capture pipeline (target ≥95%) driving servo/PWM/ADC peripherals.'
    ],
    challengeZh:
      '解决无 L1 Cache 条件下模型推理与高分辨率 RGB 屏刷新的内存总线冲突，同时引入语法掩码缓解手写 0/O、1/I、5/S 同形混淆。',
    challengeEn:
      'Resolved external SDRAM bandwidth contention between 800×480 LTDC refresh and CNN inference while adding grammar-masking for ambiguous glyph pairs (0/O, 1/I, 5/S).',
    url: 'https://github.com/duringp',
    links: [
      { labelZh: 'GitHub 主页 (@duringp)', labelEn: 'GitHub Profile (@duringp)', url: 'https://github.com/duringp' }
    ],
    bubbleZh: 'SYS_01 // STM32F469\nINT8 推理 < 10ms，64KB CCM-RAM 就绪。',
    bubbleEn: 'SYS_01 // STM32F469\nINT8 < 10ms, 64KB CCM-RAM nominal.'
  },
  {
    id: 'hardware-pcb-studio',
    code: 'SYS_02 // PCB_&_CUSTOM_HW',
    category: 'edge-hw',
    metric: 'PCB + WEB',
    statusZh: '硬件实战 · 全链路',
    statusEn: 'HARDWARE · FULL LOOP',
    zh: '定制 PCB 微动改造、测试座与海洋手柄工坊',
    en: 'Custom PCB Mods, Test Jigs & Gamepad Studio Platform',
    descZh:
      '覆盖立创 EDA 原理图与 PCB 重绘（尊界微动肩键、花明楼测试座）、物理焊接与工装采购体系，并配套开发「海洋手柄工坊」定制展示官网、移动端预览与后台管理系统。',
    descEn:
      'End-to-end physical hardware engineering (custom tactile micro-switch shoulder PCBs & test jigs) paired with a bespoke studio storefront and admin platform.',
    stack: '立创 EDA ▪ PCB 打板 ▪ 测试座 ▪ Node.js Web',
    tags: ['PCB Design', 'JLCPCB', 'Tactile Micro-Switch', 'Test Jig', 'Node.js'],
    imageSlot: 'projects/sys-02',
    imageHint: 'src/assets/media/projects/sys-02.jpg',
    metricsList: [
      { labelZh: '硬件交付形态', labelEn: 'Hardware Output', value: 'Custom PCB + Jig' },
      { labelZh: '配套业务系统', labelEn: 'Studio Web Stack', value: 'Storefront + Admin' },
      { labelZh: '工程覆盖链路', labelEn: 'Pipeline Scope', value: 'EDA → Solder → Web' }
    ],
    architectureZh: [
      '硬件重绘与结构适配：针对 TTC 大/小微动肩键重新规划走线与结构孔位，输出可直接贴片打板的 Gerber 生产包。',
      '产测工装设计：同步设计测试座与改装工具材料清单，降低手工排查与批量调试成本。',
      '线上官网与管理端：配套前后端分离的定制官网、报价单与后台系统，打通从硬件改装到线上获客展示的完整闭环。'
    ],
    architectureEn: [
      'Precision PCB redesign: re-routed tactile micro-switch shoulder boards with mechanical mounting clearance ready for fabrication.',
      'Testing fixtures: engineered repeatable test jigs and BOM toolkits to streamline bench validation.',
      'Bespoke studio web app: built the accompanying storefront, mobile preview, pricing sheet, and admin panel.'
    ],
    challengeZh:
      '紧凑型手柄腔体内空间公差以毫米计，需要反复核对微动按键行程、焊盘受力强度与测试座探针接触可靠性。',
    challengeEn:
      'Tight millimeter tolerances inside controller shells required iterative validation of switch travel, pad shear strength, and test-jig contact repeatability.',
    url: 'https://github.com/duringp',
    links: [
      { labelZh: 'GitHub 主页 (@duringp)', labelEn: 'GitHub Profile (@duringp)', url: 'https://github.com/duringp' }
    ],
    bubbleZh: 'SYS_02 // PCB & STUDIO\n从立创 EDA 打板到工坊全栈官网闭环。',
    bubbleEn: 'SYS_02 // PCB & STUDIO\nFrom custom PCB fab to studio web platform.'
  },
  {
    id: 'cellport-digital-twin',
    code: 'SYS_03 // DIGITAL_TWIN',
    category: '3d-spatial',
    metric: '12/12 TESTS',
    statusZh: '已归档 · GitHub 开源',
    statusEn: 'ARCHIVED · OPEN SOURCE',
    zh: 'CELLPORT · 电池模组装配基地 3D 数字孪生',
    en: 'CELLPORT · Battery Base 3D Digital Twin',
    descZh:
      '全离线程序化建模工业沙盘，Planar Union 共面道路消除 Z-fighting，静态合批 + 视距微细节裁剪，配合独立于 WebGL 的纯 JS 固定步长 AGV 车队状态机。',
    descEn:
      'Offline procedural 3D architectural twin with Planar Union zero-flicker roads, static batching + LOD culling, and headless JS fixed-timestep AGV fleet FSM.',
    stack: 'Three.js ▪ Vite ▪ Planar Union ▪ node:test',
    tags: ['Three.js', 'Vite', 'Digital Twin', 'Planar Union', 'AGV FSM', 'node:test'],
    imageSlot: 'projects/sys-03',
    imageHint: 'src/assets/media/projects/sys-03.jpg',
    metricsList: [
      { labelZh: '自动化稳态测试', labelEn: 'Automated Suite', value: '12 / 12 GREEN' },
      { labelZh: '共面道路闪烁率', labelEn: 'Road Z-Fighting', value: '0% (Planar Union)' },
      { labelZh: '外部模型依赖', labelEn: 'External Assets', value: '0 (100% Procedural)' }
    ],
    architectureZh: [
      '日光建筑沙盘美学：100% 纯代码程序化生成厂房、产线与路网几何体，通过 Planar Union 布尔共面根除路口 Z-fighting。',
      '渲染性能优化：按材质静态合批（Static Batching）配合相机距离微细节分级裁剪，保障高帧率巡游。',
      '仿真与渲染解耦：独立于 WebGL 的纯 JS 固定步长 AGV 车队状态机，由 12 项 node:test 净空与长时稳态测试守护。'
    ],
    architectureEn: [
      'Daylight architectural maquette aesthetic: 100% procedural geometry with Planar Union road topology eliminating Z-fighting.',
      'Draw-call discipline: material-grouped static batching paired with camera-distance micro-detail culling.',
      'Headless simulation core: pure JS fixed-timestep AGV fleet FSM verified by 12 automated clearance & soak tests.'
    ],
    challengeZh:
      '将仿真逻辑彻底剥离出 Three.js 渲染循环，使 AGV 路径净空、避让与长时稳态可在无浏览器环境下 1 秒跑完确定性回归测试。',
    challengeEn:
      'Decoupled AGV routing and clearance math completely from WebGL so deterministic soak tests run headlessly in milliseconds.',
    url: 'https://github.com/duringp/js-jianmo',
    links: [
      { labelZh: '开源仓库 (duringp/js-jianmo)', labelEn: 'GitHub Repo (duringp/js-jianmo)', url: 'https://github.com/duringp/js-jianmo' }
    ],
    bubbleZh: 'SYS_03 // CELLPORT 3D\n12/12 AGV 稳态测试全绿，零道路闪烁。',
    bubbleEn: 'SYS_03 // CELLPORT 3D\n12/12 AGV soak tests green, zero flicker.'
  },
  {
    id: 'aurora-noel',
    code: 'SYS_04 // SPATIAL_AUDIO',
    category: '3d-spatial',
    metric: 'ZERO-BUILD',
    statusZh: '已归档 · 零构建交互',
    statusEn: 'ARCHIVED · ZERO-BUILD',
    zh: 'Aurora Noël · 手指开花极光圣诞树',
    en: 'Aurora Noël · Hand-Blooming Particle Tree',
    descZh:
      '零外部依赖全离线 3D 粒子圣诞树 ↔ 3 臂星光漩涡双形态变形；MediaPipe 实时手势（捏合抓相框、握拳聚拢、张掌旋转）+ 原生 Web Audio 八音盒泛音合成。',
    descEn:
      'Zero-build 3D particle Christmas tree morphing into a 3-arm starlight spiral; MediaPipe hand gestures + procedural Web Audio music-box synthesis.',
    stack: 'Three.js r180 ▪ MediaPipe ▪ Web Audio ▪ IndexedDB',
    tags: ['Three.js r180', 'MediaPipe Hand', 'Web Audio API', 'IndexedDB', 'GLSL'],
    imageSlot: 'projects/sys-04',
    imageHint: 'src/assets/media/projects/sys-04.jpg',
    metricsList: [
      { labelZh: '构建与云端依赖', labelEn: 'Build / Cloud Deps', value: 'ZERO (Offline)' },
      { labelZh: '粒子空间形态', labelEn: 'Morph Targets', value: '2-State Float32' },
      { labelZh: '音频合成引擎', labelEn: 'Audio Synthesis', value: 'Native Web Audio' }
    ],
    architectureZh: [
      '双形态粒子插值：预计算圆锥圣诞树与 3 臂星光漩涡两组 Float32Array 空间靶点，实现丝滑阻尼变形。',
      '防抖手势状态机：基于 MediaPipe Hand 关键点引入迟滞阈值滤波，稳定识别捏合抓相框、握拳聚拢与张掌旋转。',
      '原生八音盒与本地持久化：纯 Web Audio 泛音列实时合成八音盒旋律与频谱律动，照片离线持久化于 IndexedDB。'
    ],
    architectureEn: [
      'Dual-topology particle morphing: precomputed Float32Array targets smoothly interpolating between conical tree and 3-arm galaxy.',
      'Hysteresis gesture FSM: MediaPipe hand tracking stabilized against jitter for pinch-grabbing frames, fist gather, and palm orbit.',
      'Procedural audio & persistence: zero-sample Web Audio music-box synthesizer paired with offline IndexedDB photo storage.'
    ],
    challengeZh:
      '原始手势坐标在弱光摄像头下抖动严重，通过双阈值迟滞状态机 + 指数平滑阻尼彻底消除误触发，并总结出 7 条视觉调优避坑手册。',
    challengeEn:
      'Eliminated webcam landmark jitter via hysteresis thresholds and spring damping, distilling 7 visual polish guidelines into a reusable playbook.',
    url: 'https://github.com/duringp',
    links: [
      { labelZh: 'GitHub 主页 (@duringp)', labelEn: 'GitHub Profile (@duringp)', url: 'https://github.com/duringp' }
    ],
    bubbleZh: 'SYS_04 // AURORA NOËL\n双形态粒子靶点 + MediaPipe 手势就绪。',
    bubbleEn: 'SYS_04 // AURORA NOËL\nDual particle morph + MediaPipe ready.'
  },
  {
    id: 'corestack-zhuangdian',
    code: 'SYS_05 // LIVE_FULLSTACK',
    category: 'fullstack-ai',
    metric: '55/55 GREEN',
    statusZh: '双线生产运行中',
    statusEn: 'LIVE IN PRODUCTION',
    zh: '芯栈 Lab（708 实验室）& 妆点女装 · 线上全栈产品',
    en: 'CoreStack Lab & Zhuangdian Live Retail',
    descZh:
      '芯栈 Lab 采用零第三方依赖 Node.js 24 + 原生内置 SQLite 事务驱动 708 实验室器材借还与比赛管理；妆点女装（zhuangdianxh.store）提供 Vue 3 + Flask 实体零售商品册、库存与价签打印。',
    descEn:
      'Zero-dependency Node.js 24 + native SQLite lab management (55/55 tests) alongside live zhuangdianxh.store Vue 3 + Flask retail inventory & label printing.',
    stack: 'Node.js 24 ▪ SQLite ▪ Vue 3 ▪ Flask',
    tags: ['Node.js 24', 'node:sqlite', 'Vue 3', 'Flask', 'Production Ops'],
    imageSlot: 'projects/sys-05',
    imageHint: 'src/assets/media/projects/sys-05.jpg',
    metricsList: [
      { labelZh: '芯栈自动化测试', labelEn: 'CoreStack Tests', value: '55 / 55 PASSED' },
      { labelZh: '芯栈第三方运行时包', labelEn: 'Runtime NPM Deps', value: '0 (Node.js 24 Native)' },
      { labelZh: '商业零售站点状态', labelEn: 'Retail Store Status', value: 'LIVE Production' }
    ],
    architectureZh: [
      '零依赖后端工程（芯栈 Lab）：基于 Node.js 24 原生 node:sqlite 事务实现器材借还全生命周期、请假联动、赛事管理、24h 自动备份与双维限流。',
      '全量回归保障：55/55 项端到端与事务并发自动化测试全绿通过，彻底摆脱 npm 供应链膨胀隐患。',
      '实体零售落地（妆点女装）：线上运行于 zhuangdianxh.store，基于 Vue 3 + Flask 支撑门店日常商品册、幂等库存流水与服务端价签/二维码打印。'
    ],
    architectureEn: [
      'Zero-dependency backend (CoreStack Lab): built purely on Node.js 24 + native node:sqlite transactions with 24h backups & rate limiting.',
      'Full regression discipline: 55/55 automated concurrency and API tests passing with zero third-party runtime dependencies.',
      'Live commercial retail (Zhuangdian): running at zhuangdianxh.store with Vue 3 + Flask catalog, idempotent inventory ledger, and label printing.'
    ],
    challengeZh:
      '针对多人并发申请最后一件实验模块、以及实体店弱网重复提交出库单两类高危场景，分别通过 SQLite 串行事务与幂等请求号机制实现零脏数据。',
    challengeEn:
      'Prevented race conditions on last-item lab checkouts and duplicate mobile stock updates via strict SQLite transactions and idempotent request keys.',
    url: 'https://zhuangdianxh.store',
    links: [
      { labelZh: '妆点女装线上站 (zhuangdianxh.store)', labelEn: 'Live Store (zhuangdianxh.store)', url: 'https://zhuangdianxh.store' },
      { labelZh: '芯栈 Lab 开源仓 (duringp/shiyanshi)', labelEn: 'Lab Repo (duringp/shiyanshi)', url: 'https://github.com/duringp/shiyanshi' }
    ],
    bubbleZh: 'SYS_05 // FULL_STACK\n芯栈 55/55 测试全绿，zhuangdianxh.store 在线。',
    bubbleEn: 'SYS_05 // FULL_STACK\n55/55 SQLite tests green, live store online.'
  },
  {
    id: 'ai-cinema-infra',
    code: 'SYS_06 // AI_PIPELINE_&_INFRA',
    category: 'fullstack-ai',
    metric: '60FPS + 113GB',
    statusZh: '主力工程体系',
    statusEn: 'ACTIVE AI INFRA',
    zh: 'MiniMax-H3 AI 影视生产线 & Qwen4-35B 算力工作站',
    en: 'MiniMax-H3 AI Cinema Pipeline & Qwen4-35B GPU Infra',
    descZh:
      '多 Agent 导演制片体系（开卡三道审图门禁、0.25s 口型测算、两阶段锁帧、18 格 + 3× 显微镜质检与两级熔断止损），搭配 A100/H100 算力 CLI（113GB 权重直拉 NVMe + 600s 自动断卡）。',
    descEn:
      'Multi-agent AI cinema crew with 3 pre-GPU gates, 0.25s lip-sync metering & 18-grid 3x microscope QC, paired with A100/H100 CLI streaming 113GB weights to NVMe.',
    stack: 'A100/H100 ▪ Multi-Agent ▪ Remotion ▪ FFmpeg',
    tags: ['AI Cinema', 'Colab GPU CLI', 'QLoRA', 'Remotion', 'Multi-Agent', 'FFmpeg'],
    imageSlot: 'projects/sys-06',
    imageHint: 'src/assets/media/projects/sys-06.jpg',
    metricsList: [
      { labelZh: '单镜显微镜质检', labelEn: 'Microscope QC', value: '≥18 Grid + 3× Zoom' },
      { labelZh: '模型权重内网直拉', labelEn: 'NVMe Weight Pull', value: '113 GB (aria2c)' },
      { labelZh: '算力空闲止损守护', labelEn: 'Idle GPU Cutoff', value: '600 s Watchdog' }
    ],
    architectureZh: [
      '开卡前门禁与两阶段锁帧：Pre-GPU 三道审图门禁拦截 80% 废片，Stage1 低分锁首中尾构图，Stage2 高分放开中帧顺滑动作。',
      '大显存算力调度 CLI：封装 A100/H100/G4 实例，113GB 权重经内网 aria2c 多线程直拉本地 NVMe，彻底避开 FUSE 瓶颈并挂载 600s 空闲断卡。',
      '代表成片产出：《湖南湘西》60fps 宣传片、《古风动漫·红梅剑影》、奔驰 E300L 高铁转场、AIGC 裂空现影、《等你下课》歌词 MV。'
    ],
    architectureEn: [
      'Pre-GPU 3-gate audit & 2-stage frame lock: catches 80% of defects before GPU spin-up, followed by high-res unlocked motion refinement.',
      'High-VRAM CLI orchestrator: streams 113GB weights via multi-connection aria2c into local NVMe with an automatic 600s idle cutoff.',
      'Shipped films: Hunan Xiangxi 60fps promo, Red Plum Sword Shadow anime, E300L HSR transition, and Remotion lyric MVs.'
    ],
    challengeZh:
      '早期 AI 视频生成存在烧卡不可控与人物面部漂移两大顽疾，通过“先审图后开卡 + 单镜 2 连败/全局 3 镜熔断 + 关机二次离线核验”将其收敛为可复制工业流程。',
    challengeEn:
      'Tamed unpredictable GPU burn and character drift by enforcing pre-GPU visual gates, 2-strike/3-shot circuit breakers, and verified post-shutdown audits.',
    url: 'https://github.com/duringp/rea',
    links: [
      { labelZh: '开源工具仓 (duringp/rea)', labelEn: 'Tooling Repo (duringp/rea)', url: 'https://github.com/duringp/rea' },
      { labelZh: 'GitHub 主页 (@duringp)', labelEn: 'GitHub Profile (@duringp)', url: 'https://github.com/duringp' }
    ],
    bubbleZh: 'SYS_06 // AI PIPELINE\n18 格 3× 显微镜质检 + 113GB NVMe 就绪。',
    bubbleEn: 'SYS_06 // AI PIPELINE\n18-grid 3x QC + 113GB NVMe ready.'
  }
];

export const HONOR_LEVELS = [
  { id: 'all', zh: '全部荣誉', en: 'ALL HONORS' },
  { id: 'national', zh: '国家级', en: 'NATIONAL' },
  { id: 'provincial', zh: '省级', en: 'PROVINCIAL' },
  { id: 'university', zh: '校级与专项', en: 'UNIVERSITY & LAB' }
];

export const HONORS = [
  {
    id: 'honor-01',
    code: 'AWD_01',
    level: 'national',
    levelZh: '国家级',
    levelEn: 'NATIONAL',
    date: '2026.08',
    titleZh: '【证书预留 01】国家级学科竞赛奖项（待填写真实赛事与等级）',
    titleEn: '[Slot 01] National Engineering Competition Award',
    eventZh: '例如：全国大学生电子设计竞赛 / 嵌入式芯片与系统设计竞赛',
    eventEn: 'e.g., National Electronics Design / Embedded Systems Contest',
    roleZh: '队长 · 负责端侧算法与硬件联调',
    roleEn: 'Team Lead · Edge AI & Hardware Integration',
    summaryZh: '将证书照片命名为 cert-01.jpg 放入 src/assets/media/certs/ 后，此处点击即可全屏灯箱查看高清原件。',
    summaryEn: 'Drop cert-01.jpg into src/assets/media/certs/ to view the full-resolution certificate in the lightbox.',
    imageSlot: 'certs/cert-01',
    imageHint: 'src/assets/media/certs/cert-01.jpg',
    linkedProjectId: 'stm32-edge-ai'
  },
  {
    id: 'honor-02',
    code: 'AWD_02',
    level: 'national',
    levelZh: '国家级',
    levelEn: 'NATIONAL',
    date: '2025.11',
    titleZh: '【证书预留 02】国家级软件 / AI / 创新类竞赛奖项',
    titleEn: '[Slot 02] National Software / AI Innovation Award',
    eventZh: '例如：蓝桥杯 / 挑战杯 / 中国国际大学生创新大赛',
    eventEn: 'e.g., National Software / AI / Innovation Competition',
    roleZh: '核心开发 · 全栈架构与核心算法',
    roleEn: 'Core Developer · Full-Stack & Algorithms',
    summaryZh: '支持按级别筛选与点击预览高清证书扫描件，并可一键关联跳转到对应代表项目。',
    summaryEn: 'Filterable by award tier with lightbox certificate viewing and direct link to its related project.',
    imageSlot: 'certs/cert-02',
    imageHint: 'src/assets/media/certs/cert-02.jpg',
    linkedProjectId: 'cellport-digital-twin'
  },
  {
    id: 'honor-03',
    code: 'AWD_03',
    level: 'provincial',
    levelZh: '省级',
    levelEn: 'PROVINCIAL',
    date: '2025.06',
    titleZh: '【证书预留 03】省级一等奖 / 专项工程竞赛荣誉',
    titleEn: '[Slot 03] Provincial First Prize · Engineering Track',
    eventZh: '例如：湖南省大学生电子设计 / 机器人 / 计算机设计大赛',
    eventEn: 'e.g., Provincial Electronics / Robotics / CS Design Contest',
    roleZh: '硬件打板与固件主程',
    roleEn: 'PCB & Firmware Lead',
    summaryZh: '将对应证书放入 src/assets/media/certs/cert-03.jpg 即可自动展示，无需修改代码。',
    summaryEn: 'Drop cert-03.jpg into src/assets/media/certs/ to display automatically.',
    imageSlot: 'certs/cert-03',
    imageHint: 'src/assets/media/certs/cert-03.jpg',
    linkedProjectId: 'hardware-pcb-studio'
  },
  {
    id: 'honor-04',
    code: 'AWD_04',
    level: 'provincial',
    levelZh: '省级',
    levelEn: 'PROVINCIAL',
    date: '2025.05',
    titleZh: '【证书预留 04】省级竞赛获奖证书 / 创新项目立项',
    titleEn: '[Slot 04] Provincial Contest Award / Innovation Grant',
    eventZh: '例如：省级大学生创新创业训练计划 / 省级学科竞赛',
    eventEn: 'e.g., Provincial Undergraduate Innovation Grant / Contest',
    roleZh: '项目负责人',
    roleEn: 'Project Lead',
    summaryZh: '预留用于展示省级立项、软件著作权或省级赛事二/一等奖证书。',
    summaryEn: 'Reserved for provincial awards, innovation grants, or software copyright certificates.',
    imageSlot: 'certs/cert-04',
    imageHint: 'src/assets/media/certs/cert-04.jpg',
    linkedProjectId: 'corestack-zhuangdian'
  },
  {
    id: 'honor-05',
    code: 'AWD_05',
    level: 'university',
    levelZh: '校级与专项',
    levelEn: 'UNIVERSITY & LAB',
    date: '2025.12',
    titleZh: '【证书预留 05】奖学金 / 优秀学生 / 科技创新先进个人',
    titleEn: '[Slot 05] Academic Scholarship & Innovation Honor',
    eventZh: '校级年度评优与综合奖学金',
    eventEn: 'University Annual Scholarship & Excellence Award',
    roleZh: '个人荣誉',
    roleEn: 'Individual Honor',
    summaryZh: '预留用于放置奖学金、三好学生或科技创新先进个人证书。',
    summaryEn: 'Reserved for scholarship and academic innovation honors.',
    imageSlot: 'certs/cert-05',
    imageHint: 'src/assets/media/certs/cert-05.jpg',
    linkedProjectId: null
  },
  {
    id: 'honor-06',
    code: 'AWD_06',
    level: 'university',
    levelZh: '校级与专项',
    levelEn: 'UNIVERSITY & LAB',
    date: '2026.03',
    titleZh: '【证书预留 06】708 实验室核心骨干 / 专项技能认证',
    titleEn: '[Slot 06] 708 Lab Core Contributor / Technical Certification',
    eventZh: '708 人工智能与具身智能实验室 / 专项资格证书',
    eventEn: '708 AI & Embodied Intelligence Lab / Certification',
    roleZh: '实验室建设与招新考核',
    roleEn: 'Lab Infra & Recruitment',
    summaryZh: '预留用于放置实验室聘书、软著证书或开源/专业认证证书。',
    summaryEn: 'Reserved for lab appointments, software copyrights, or certifications.',
    imageSlot: 'certs/cert-06',
    imageHint: 'src/assets/media/certs/cert-06.jpg',
    linkedProjectId: 'corestack-zhuangdian'
  }
];

export const FIELD_NOTES = [
  {
    id: 'note-threejs-twin',
    code: 'NOTE_01 // 2-AREAS',
    date: '2026.12',
    tagZh: '3D 数字孪生方法论',
    tagEn: '3D DIGITAL TWIN SOP',
    titleZh: '《Three.js 三维建模与数字孪生通用提示词》',
    titleEn: 'Three.js Procedural Modeling & Digital Twin Playbook',
    summaryZh: '提炼自 CELLPORT 的跨行业 3D 沙盘工程规范：日光建筑美学、Planar Union 共面防闪烁与纯 JS 固定步长仿真解耦。',
    summaryEn: 'Distilled from CELLPORT: daylight architectural maquette rules, Planar Union road hygiene, and headless fixed-timestep simulation.',
    highlightsZh: [
      '几何卫生铁律：所有相交路面与标线采用 Planar Union 共面拓扑，从几何层而非 polygonOffset 根除 Z-fighting。',
      '性能预算控制：按材质静态合批（Static Batching）+ 基于视距的微细节 LOD 裁剪，保证普通集显稳定满帧。',
      '可测试仿真内核：AGV 调度与净空碰撞状态机不依赖 Three.js/DOM，通过 node:test 实现毫秒级长时稳态回归。'
    ],
    highlightsEn: [
      'Geometric hygiene: solve road intersections via Planar Union topology rather than fragile depth-offset hacks.',
      'Draw-call budgeting: static batching by material + distance-based micro-detail culling for smooth integrated-GPU framerates.',
      'Testable headless core: keep fleet FSMs independent of Three.js so node:test verifies long-run stability in milliseconds.'
    ]
  },
  {
    id: 'note-aurora-noel',
    code: 'NOTE_02 // 2-AREAS',
    date: '2026.12',
    tagZh: '空间交互与音频',
    tagEn: 'SPATIAL INTERACTION',
    titleZh: '《Aurora Noël 极光圣诞树 · 项目蒸馏手册》',
    titleEn: 'Aurora Noël Spatial Particle & Gesture Distilled Manual',
    summaryZh: '零构建离线单页架构复盘：Float32Array 双形态粒子靶点、MediaPipe 迟滞防抖状态机与 7 条视觉避坑精华。',
    summaryEn: 'Zero-build offline interactive manual: dual Float32Array morph targets, MediaPipe hysteresis FSM, and 7 visual polish lessons.',
    highlightsZh: [
      '零外部构建依赖：纯 ESM 静态部署，本地 IndexedDB 持久化相册，断网环境仍可完整演示。',
      '双阈值迟滞手势滤波：为捏合、握拳、张掌设置进入/退出双阈值，彻底解决摄像头弱光下的状态高频抖动。',
      '原生 Web Audio 泛音合成：无音频样本依赖，实时合成八音盒泛音列并驱动粒子频谱律动。'
    ],
    highlightsEn: [
      'Zero-build portability: pure ESM static deployment with IndexedDB persistence working completely offline.',
      'Hysteresis gesture FSM: separate enter/exit thresholds eliminate rapid flicker under noisy webcam lighting.',
      'Procedural Web Audio: zero external audio files — harmonic overtones drive real-time particle reactivity.'
    ]
  },
  {
    id: 'note-ai-cinema-sop',
    code: 'NOTE_03 // 2-AREAS',
    date: '2026.12',
    tagZh: 'AI 工业化流程',
    tagEn: 'AI PRODUCTION SOP',
    titleZh: '《AI 剧组 · 通用制作与审核标准（SOP 与避坑库）》',
    titleEn: 'AI Film Crew · Production & Microscope QC Standard',
    summaryZh: '沉淀自 5 次大型 AI 视频项目的工业化防翻车手册：开卡前 3 道审图门禁、18 格 3× 显微镜质检与两级止损熔断。',
    summaryEn: 'Battle-tested across 5 AI film builds: 3 pre-GPU gates, 18-grid 3x microscope inspection, and two-tier GPU circuit breakers.',
    highlightsZh: [
      '把 80% 废片拦在开卡前：先通过人物定妆卡、构图连贯性与景别校验，再启动高显存云端 GPU 生成。',
      '两阶段锁帧 + 0.25s 口型测算：Stage1 低分锁首中尾，Stage2 高分放开中帧释放自然动作，精确对齐人声频段。',
      '严格熔断纪律：单镜 2 连败立即停机修图，全局 3 镜系统性偏色/崩坏触发全局止损，关机后执行二次离线核验。'
    ],
    highlightsEn: [
      'Catch 80% of failures pre-GPU: enforce character sheet, framing continuity, and lighting checks before spinning up VRAM.',
      'Two-stage frame lock + 0.25s cadence: lock composition at low-res, then release middle frames for fluid high-res motion.',
      'Hard circuit breakers: 2 consecutive shot failures halt for prompt/reference repair; mandatory post-shutdown offline checks.'
    ]
  },
  {
    id: 'note-competition-log',
    code: 'NOTE_04 // LOG_SLOT',
    date: '2026.12',
    tagZh: '备赛复盘预留',
    tagEn: 'CONTEST POSTMORTEM',
    titleZh: '《比赛期间踩坑与工程复盘笔记（预留位）》',
    titleEn: 'Competition Postmortems & Bench Debugging Log (Slot)',
    summaryZh: '预留用于沉淀你最想分享的竞赛实战复盘：从硬件示波器抓波、电路防干扰到限时答辩的实战经验。',
    summaryEn: 'Reserved for your competition war stories — oscilloscope traces, EMI troubleshooting, and defense lessons learned.',
    highlightsZh: [
      '硬件防翻车清单（预留）：电源纹波排查、共地干扰隔离与上电前必测项。',
      '软件与算法兜底策略（预留）：在极端赛场光线/环境下的降级与容错方案。',
      '答辩与演示节奏（预留）：如何用量化对比数据与稳定现场演示打动评委。'
    ],
    highlightsEn: [
      'Hardware bench checklist (slot): power rail ripple, ground loops, and pre-power-on sanity checks.',
      'Field fallback logic (slot): graceful degradation under harsh venue lighting or sensor noise.',
      'Judging defense cadence (slot): presenting quantitative benchmarks alongside rock-solid live demos.'
    ]
  }
];

export const SKILL_INFRA = {
  titleZh: '5-SKILL // 跨端单真源工具链与公开仓库',
  titleEn: '5-SKILL // SINGLE-SOURCE TOOLING & PUBLIC REPOS',
  summaryZh: '通过单一真源 + 软链接统一管理跨端开发技能栈，覆盖设计系统、程序化视频、逆向取证与多 Agent 编排。',
  summaryEn: 'Unified symlink skill infrastructure spanning design tokens, programmatic video, reverse-engineering forensics, and multi-agent workflows.',
  publicRepos: [
    { label: 'js-jianmo', url: 'https://github.com/duringp/js-jianmo' },
    { label: 'shiyanshi', url: 'https://github.com/duringp/shiyanshi' },
    { label: 'rea', url: 'https://github.com/duringp/rea' },
    { label: 'zhuangdianxh.store', url: 'https://zhuangdianxh.store' }
  ]
};

export const I18N = {
  zh: {
    skipToContent: '跳至主内容',
    navHome: '首页',
    navBackHome: '← 企鹅首屏',
    navHomeAria: '返回 DURINGP 企鹅首屏',
    navAbout: '关于与经历',
    navProj: '项目与笔记',
    navHonors: '荣誉展馆',
    navPlayground: '互动工坊',
    langSwitchLabel: 'EN / 中文',
    heroDesc:
      '横跨端侧 MCU 深度学习、全离线 3D 数字孪生、全栈线上产品与 AI 工业化管线的多模态构建者。记录我的项目、竞赛历程与真实工程。',
    ctaPrimary: '关于与经历',
    ctaPlayground: '互动工坊',
    ctaSecondary: '复制联络邮箱',
    ctaCopied: '已复制 HELLO@DURINGP.DEV',
    bubbleAria: '切换极地企鹅终端状态播报',
    pauseAria: '暂停或恢复水平扫描线动画',

    chAboutKicker: 'CHANNEL 01 // PROFILE & JOURNEY',
    chAboutTitle: 'ABOUT & JOURNEY',
    chAboutDesc: '个人档案、708 实验室日常、软硬件能力矩阵，以及从硬件筑基到学科竞赛的完整成长时间线。',
    chAboutJumpProfile: '01 个人简介',
    chAboutJumpJourney: '02 成长历程',

    chProjectsKicker: 'CHANNEL 02 // ENGINEERING & FIELD NOTES',
    chProjectsTitle: 'PROJECTS & NOTES',
    chProjectsDesc: '从 STM32F469 端侧推理、CELLPORT 3D 孪生到商业全栈与 AI 剧组产线，附带一手工程蒸馏复盘。',
    chProjectsJumpWork: '01 个人项目',
    chProjectsJumpNotes: '02 笔记复盘',

    chHonorsKicker: 'CHANNEL 03 // AWARD ARCHIVE & CERTIFICATES',
    chHonorsTitle: 'HONORS GALLERY',
    chHonorsDesc: '按级别整理的竞赛奖项、荣誉证书原件灯箱与现场留影，每项荣誉均可直达对应实战项目。',

    chPlaygroundKicker: 'CHANNEL 04 // INTERACTIVE ROOKERY LAB',
    chPlaygroundTitle: 'INTERACTIVE PLAYGROUND',
    chPlaygroundDesc: '独立交互专区：在可拖拽 708 实验台上把玩硬件与便签，用扫描线相机蚀刻头像，或用文字与黑白涂鸦在脚印墙留念。',
    chPlaygroundJumpBench: '01 可拖拽实验台',
    chPlaygroundJumpLab: '02 扫描线相机',
    chPlaygroundJumpWall: '03 印章与脚印墙',

    visitorBadgePrefix: '访客 #',
    visitorBadgePrompt: '留个脚印 ✎',
    quickNoteTitle: '随时留个便签 / 涂鸦',
    quickNoteSeeWall: '去脚印墙看全部 >',
    quickNoteModeWrite: '✎ 写一句',
    quickNoteModeDoodle: '▦ 像素涂鸦',
    doodleThinBtn: '细笔',
    doodleThickBtn: '粗笔',
    doodleClearBtn: '清空画布',
    doodleHint: '在网格画纸上自由涂鸦（支持鼠标 / 触控），提交后直接贴进脚印墙。',
    doodleCaptionPlaceholder: '给你的涂鸦配一句话（选填）...',
    doodleEmptyError: '请写至少 2 个字，或在画纸上画几笔涂鸦后再提交。',
    doodleBadgeTag: 'INK DOODLE',

    secBenchKicker: '01 // DRAGGABLE 708 LAB BENCH',
    secBenchTitle: 'INTERACTIVE LAB DESK',
    benchIntro: '灵感来自物理桌面：自由拖拽或点击摆弄桌上的硬件部件与贴纸（微动开关可连按发声，企鹅会回你），点右上角随时一键整理复位。',
    benchDragCue: 'DRAG ME ↘',
    benchResetBtn: '整理实验台 ↺',
    benchResetToast: '实验台部件已归位！',
    benchSwitchClicks: '微动累计敲击',
    benchPinnedLabel: '最新访客脚印便签',
    benchPinnedAction: '去下方留一张 ↓',

    dockStatusText: '708 实验室 · 开放交流与合作',
    dockTipEmail: '一键复制邮箱',
    dockTipNote: '写便签 / 画涂鸦',
    dockTipPlayground: '前往互动工坊',
    dockTipSoundOn: '交互微动音效：已开启',
    dockTipSoundOff: '交互微动音效：已静音',

    footerSurpriseHint: '点一下像素印章试试惊喜 ↘',
    footerSurprise1: '啾！企鹅 Tuki 送你一块满载 64KB CCM-RAM 的极地幸运冰块。',
    footerSurprise2: '咔哒！立创 PCB 一次点亮 Buff 已生效，零飞线零短路。',
    footerSurprise3: '蚀刻完成！76 行扫描线同步率 100%，欢迎去互动工坊拍张头像。',

    pagePrevLabel: '← 上一频道',
    pageNextLabel: '下一频道 →',
    pageNameHome: '企鹅首屏',
    pageNameAbout: '关于与经历',
    pageNameProjects: '项目与笔记',
    pageNameHonors: '荣誉展馆',
    pageNamePlayground: '互动工坊',

    secAboutKicker: '01 // PROFILE, CAPABILITIES & CURRENT STATUS',
    secAboutTitle: 'ABOUT & NOW',
    portraitCaption: 'FIG.01 // DU (DURINGP) ▪ 708 LAB',
    portraitEmptyTitle: '个人形象照预留位',
    capabilitiesHeading: '软硬双栖能力矩阵 // CAPABILITY MATRIX',

    secJourneyKicker: '02 // LEARNING TRAJECTORY & COMPETITION LOG',
    secJourneyTitle: 'LEARNING & CONTEST JOURNEY',
    journeyHint: '按时间线记录从硬件筑基、708 实验室成长到历次竞赛与实战交付 ▪ 点击任意节点展开踩坑复盘',
    journeyExpand: '展开复盘 +',
    journeyCollapse: '收起复盘 −',
    journeyChallengeLabel: '关键难点与踩坑 // CHALLENGE',
    journeyTakeawayLabel: '核心收获与沉淀 // TAKEAWAY',
    journeyLinkProject: '查看关联项目 >',
    journeyLinkHonor: '查看对应证书 >',

    secProjKicker: '01 // VERIFIED ENGINEERING CASE STUDIES',
    secProjTitle: 'PERSONAL PROJECTS',
    ledgerHint: '点击任意卡片展开工程 Case Study 抽屉（含实拍图位、架构拆解与权衡复盘），并同步至企鹅终端',
    cardSpecBtn: '工程复盘 >',
    cardOpenLink: '公开入口 ↗',

    secHonorsKicker: '01 // VERIFIED HONORS & AWARD ARCHIVE',
    secHonorsTitle: 'HONORS & CERTIFICATES',
    honorsHint: '点击任意条目在双色灯箱中预览高清证书原件 ▪ 照片放入 src/assets/media/certs/ 即自动显示',
    honorViewCert: '查看证书 >',
    honorViewProj: '关联项目 >',
    lightboxClose: '关闭 [ESC]',
    lightboxPrev: '< 上一张',
    lightboxNext: '下一张 >',
    lightboxHintTitle: '荣誉证书原图预留位',
    lightboxRoleLabel: '担任角色',
    lightboxEventLabel: '赛事 / 颁发机构',
    lightboxDateLabel: '获奖时间',

    secNotesKicker: '02 // FIELD NOTES & DISTILLED PLAYBOOKS',
    secNotesTitle: 'FIELD NOTES',
    notesHint: '源于 2-Areas 原创蒸馏资产与竞赛实战复盘 ▪ 点击展开站内精读',
    noteReadBtn: '展开精读 >',
    noteDrawerHeading: '核心提炼要点 // KEY TAKEAWAYS',

    secStudioKicker: '02 // ROOKERY SCANLINE HALFTONE STUDIO',
    secStudioTitle: 'SCANLINE AVATAR LAB',
    studioPrivacyBadge: '100% 本地浏览器实时计算 · 照片绝不上传服务器',
    studioIntro: '拖入任意照片、直接 Cmd/Ctrl+V 粘贴截图，或打开摄像头快门，用首页同款水平扫描线蚀刻算法实时生成你的 Rookery 极客双色头像并下载 2× 高清 PNG。',
    studioDropOverlay: '松手即刻蚀刻为 Rookery 双色头像',
    studioDemoTag: 'BUILTIN SAMPLE',
    studioUploadBtn: '选择本地照片 +',
    studioCameraBtn: '摄像头扫描镜',
    studioShutterBtn: '定格拍下 ●',
    studioStopCamBtn: '关闭镜头',
    studioSampleLabel: '试玩样本',
    studioLinesLabel: '扫描线密度',
    studioContrastLabel: '墨色对比度',
    studioWhiteCutLabel: '高光融纸阈值',
    studioAspectLabel: '导出画幅',
    studioStyleLabel: '风格与水印',
    studioModeDay: '极昼白纸 / 切至极夜反色',
    studioModeNight: '极夜反色模式（#111726 底）',
    studioCurtainToggle: '叠加右侧扫描背景帘',
    studioWatermarkToggle: '附带角落像素角标',
    studioDownloadBtn: '下载 2× 高清 PNG 头像',
    studioAttachBtn: '贴入下方脚印墙 ↓',
    studioAttachToast: '已附带当前扫描线头像，留一句脚印吧！',
    studioResetBtn: '重置参数',
    studioPasteTip: '提示：支持拖拽图片到画布、点击画布选图，或直接按 Ctrl/Cmd + V 粘贴剪贴板图片。',
    studioLoadedToast: '已载入本地照片并实时蚀刻完成',
    studioShutterToast: '已定格摄像头扫描线画面',
    studioExportToast: '已导出 2× 高清 Rookery 扫描线 PNG',
    studioInvalidFile: '仅支持 JPG / PNG / WebP 等常见图片格式，请重新选择。',
    studioCameraUnsupported: '当前浏览器不支持调用摄像头，可直接上传或拖拽本地照片。',
    studioCameraDenied: '未获取摄像头权限，你仍可直接拖拽或上传本地照片生成头像。',

    secVisitorKicker: '03 // VISITOR TELEMETRY, PIXEL STAMPS & FOOTPRINTS',
    secVisitorTitle: 'STAMPS & GUESTBOOK',
    visitorModeLocal: '本地持久化模式 · 云端接口已预留',
    visitorModeCloud: '全网云端实时同步中',
    visitorSoundOn: '♪ 微动音效: 开',
    visitorSoundOff: '♪ 微动音效: 关',
    visitorVisitsLabel: 'VISITS // 访客会话计数',
    visitorStampsLabel: 'STAMPS // 累计像素印章',
    visitorNotesLabel: 'FOOTPRINTS // 脚印墙条数',
    visitorStampPrompt: '点按任意一枚 8-bit 像素印章盖章点赞（每枚单次最多连盖 5 次）：',
    visitorStampLimitToast: '这枚像素印章已盖满 5 次，换一枚试试吧',
    guestbookHeading: 'LEAVE A PIXEL FOOTPRINT // 匿名脚印留言墙',
    guestbookAuthorPlaceholder: '你的代号 / 昵称（可留空）',
    guestbookMsgPlaceholder: '留下一句话脚印、打气或技术交流（最多 140 字）...',
    guestbookSubmitBtn: '盖章留印',
    guestbookDeleteBtn: '撤回',
    guestbookMinError: '请至少输入 2 个字符再盖章留印。',
    guestbookPostedToast: '脚印已盖章入墙！',
    guestbookAvatarAttached: '已附带你的 Rookery 扫描线头像（提交后印在留言卡片左侧）',
    guestbookAvatarClear: '移除头像',
    guestbookAvatarPickPrompt: '↑ 去上方扫描线相机生成头像并附带到留言',
    guestbookAvatarTag: 'SCANLINE AVATAR',

    secContactKicker: 'DIRECT LINE // OPEN FOR COLLABORATION',
    secContactTitle: 'GET IN TOUCH',
    contactLead: '无论你是想交流嵌入式端侧 AI、3D 仿真、全栈工程、学科竞赛经验，还是探讨实习与项目合作，都欢迎直接来信。',
    copyInlineBtn: '复制邮箱',
    copiedToast: '已复制 // hello@duringp.dev',
    footerBrand: 'DURINGP // CREATIVE SYSTEMS & AI BUILDER ▪ ARCTIC INK & SCANLINE HALFTONE',
    footerBackHome: '← 返回企鹅首屏',
    footerCopyEmail: 'COPY EMAIL',
    footerTop: 'BACK TO TOP ^',
    footerGithub: 'GITHUB >',
    footerStore: 'LIVE STORE >',

    drawerClose: '关闭 [ESC]',
    drawerVisualHeading: '实拍与运行预览 // VISUAL ARTIFACT',
    drawerMetricsHeading: '量化实测指标 // TELEMETRY',
    drawerArchHeading: '核心架构拆解 // ARCHITECTURE NOTES',
    drawerChallengeHeading: '踩坑与工程权衡 // TRADEOFFS & LESSONS',
    drawerStackHeading: '技术栈 // STACK',
    drawerLinksHeading: '公开验证入口 // PUBLIC ARTIFACTS',
    drawerPingBubble: '同步至企鹅终端 >',
    drawerPingedToast: '已同步至首屏企鹅终端',
    mediaDropPrefix: '投放图片至',
    mediaColorTip: '悬停查看原彩',

    bubbles: [
      '啾！STM32 端侧推理 < 10ms，\n64KB CCM-RAM 巡检全绿。',
      'CELLPORT 12 项 AGV 测试通过，\n共面道路零闪烁。',
      '708 实验室芯栈 55/55 全绿，\n荣誉与历程档案已就位。',
      'MiniMax-H3 18 格显微镜质检，\n113GB 权重直拉 NVMe。'
    ]
  },
  en: {
    skipToContent: 'Skip to main content',
    navHome: 'Home',
    navBackHome: '← Penguin Hero',
    navHomeAria: 'Return to DURINGP Penguin Homepage',
    navAbout: 'About & Journey',
    navProj: 'Projects & Notes',
    navHonors: 'Honors',
    navPlayground: 'Playground',
    langSwitchLabel: '中文 / EN',
    heroDesc:
      'Multimodal builder across bare-metal MCU deep learning, offline 3D digital twins, live web products, and AI pipelines — documenting my projects & learning journey.',
    ctaPrimary: 'ABOUT & JOURNEY',
    ctaPlayground: 'PLAYGROUND',
    ctaSecondary: 'COPY EMAIL',
    ctaCopied: 'COPIED HELLO@DURINGP.DEV',
    bubbleAria: 'Cycle penguin agent status telemetry',
    pauseAria: 'Pause or resume horizontal scanline animation',

    chAboutKicker: 'CHANNEL 01 // PROFILE & JOURNEY',
    chAboutTitle: 'ABOUT & JOURNEY',
    chAboutDesc: 'Personal bio, 708 Lab current focus, hardware-software capability matrix, and a chronological learning & competition log.',
    chAboutJumpProfile: '01 PROFILE',
    chAboutJumpJourney: '02 JOURNEY',

    chProjectsKicker: 'CHANNEL 02 // ENGINEERING & FIELD NOTES',
    chProjectsTitle: 'PROJECTS & NOTES',
    chProjectsDesc: 'Verified case studies across STM32F469 edge AI, CELLPORT 3D twins, full-stack products & AI cinema pipelines, paired with distilled notes.',
    chProjectsJumpWork: '01 PROJECTS',
    chProjectsJumpNotes: '02 FIELD NOTES',

    chHonorsKicker: 'CHANNEL 03 // AWARD ARCHIVE & CERTIFICATES',
    chHonorsTitle: 'HONORS GALLERY',
    chHonorsDesc: 'Tiered competition awards, high-resolution certificate lightbox, and direct cross-links back to each engineering project.',

    chPlaygroundKicker: 'CHANNEL 04 // INTERACTIVE ROOKERY LAB',
    chPlaygroundTitle: 'INTERACTIVE PLAYGROUND',
    chPlaygroundDesc: 'Dedicated interactive space: rearrange artifacts on the 708 Lab Bench, engrave a Rookery scanline portrait, or leave a text/doodle footprint.',
    chPlaygroundJumpBench: '01 LAB BENCH',
    chPlaygroundJumpLab: '02 SCANLINE STUDIO',
    chPlaygroundJumpWall: '03 STAMPS & WALL',

    visitorBadgePrefix: 'VISITOR #',
    visitorBadgePrompt: 'LEAVE A NOTE ✎',
    quickNoteTitle: 'LEAVE A QUICK NOTE / DOODLE',
    quickNoteSeeWall: 'SEE FULL WALL >',
    quickNoteModeWrite: '✎ WRITE',
    quickNoteModeDoodle: '▦ DOODLE',
    doodleThinBtn: 'FINE',
    doodleThickBtn: 'BOLD',
    doodleClearBtn: 'CLEAR',
    doodleHint: 'Sketch freely on the monochrome grid pad (mouse or touch) and pin it straight to the guestbook wall.',
    doodleCaptionPlaceholder: 'Optional caption for your doodle...',
    doodleEmptyError: 'Write at least 2 characters or sketch a doodle before stamping.',
    doodleBadgeTag: 'INK DOODLE',

    secBenchKicker: '01 // DRAGGABLE 708 LAB BENCH',
    secBenchTitle: 'INTERACTIVE LAB DESK',
    benchIntro: 'Drag, toss, and click artifacts across the 708 engineering desk (click the tactile micro-switch or Tuki sticker!) — hit Reset Bench anytime to tidy up.',
    benchDragCue: 'DRAG ME ↘',
    benchResetBtn: 'RESET BENCH ↺',
    benchResetToast: 'LAB BENCH TIDIED UP!',
    benchSwitchClicks: 'SWITCH CLICKS',
    benchPinnedLabel: 'PINNED VISITOR NOTE',
    benchPinnedAction: 'LEAVE ONE BELOW ↓',

    dockStatusText: '708 LAB · OPEN TO COLLAB',
    dockTipEmail: 'Copy email',
    dockTipNote: 'Quick note / doodle',
    dockTipPlayground: 'Open Playground',
    dockTipSoundOn: 'Tactile audio: ON',
    dockTipSoundOff: 'Tactile audio: MUTED',

    footerSurpriseHint: 'CLICK THE STAMPS FOR A SURPRISE ↘',
    footerSurprise1: 'Peep! Tuki just boosted your 64KB CCM-RAM luck by +100%.',
    footerSurprise2: 'Click! First-try PCB bringup buff activated — zero cold solder joints.',
    footerSurprise3: 'Engraved! 76 horizontal scanlines locked — try the Scanline Studio!',

    pagePrevLabel: '← PREVIOUS CHANNEL',
    pageNextLabel: 'NEXT CHANNEL →',
    pageNameHome: 'Penguin Hero',
    pageNameAbout: 'About & Journey',
    pageNameProjects: 'Projects & Notes',
    pageNameHonors: 'Honors Gallery',
    pageNamePlayground: 'Interactive Playground',

    secAboutKicker: '01 // PROFILE, CAPABILITIES & CURRENT STATUS',
    secAboutTitle: 'ABOUT & NOW',
    portraitCaption: 'FIG.01 // DU (DURINGP) ▪ 708 LAB',
    portraitEmptyTitle: 'PORTRAIT PHOTO SLOT',
    capabilitiesHeading: 'HARDWARE-SOFTWARE CAPABILITY MATRIX',

    secJourneyKicker: '02 // LEARNING TRAJECTORY & COMPETITION LOG',
    secJourneyTitle: 'LEARNING & CONTEST JOURNEY',
    journeyHint: 'Chronological log from hardware foundations & 708 Lab to competitions and shipped systems ▪ Expand any node for postmortems',
    journeyExpand: 'READ LOG +',
    journeyCollapse: 'COLLAPSE −',
    journeyChallengeLabel: 'ENGINEERING CHALLENGE',
    journeyTakeawayLabel: 'KEY TAKEAWAY',
    journeyLinkProject: 'LINKED PROJECT >',
    journeyLinkHonor: 'VIEW CERTIFICATE >',

    secProjKicker: '01 // VERIFIED ENGINEERING CASE STUDIES',
    secProjTitle: 'PERSONAL PROJECTS',
    ledgerHint: 'Click any project to open its full engineering case study (visuals, architecture & tradeoffs) and ping the terminal',
    cardSpecBtn: 'CASE STUDY >',
    cardOpenLink: 'ARTIFACT ↗',

    secHonorsKicker: '01 // VERIFIED HONORS & AWARD ARCHIVE',
    secHonorsTitle: 'HONORS & CERTIFICATES',
    honorsHint: 'Click any honor to open the high-res certificate lightbox ▪ Drop files in src/assets/media/certs/ for auto-load',
    honorViewCert: 'VIEW CERT >',
    honorViewProj: 'PROJECT >',
    lightboxClose: 'CLOSE [ESC]',
    lightboxPrev: '< PREV',
    lightboxNext: 'NEXT >',
    lightboxHintTitle: 'CERTIFICATE SCAN SLOT',
    lightboxRoleLabel: 'ROLE',
    lightboxEventLabel: 'COMPETITION / ISSUER',
    lightboxDateLabel: 'DATE',

    secNotesKicker: '02 // FIELD NOTES & DISTILLED PLAYBOOKS',
    secNotesTitle: 'FIELD NOTES',
    notesHint: 'Original 2-Areas playbooks & competition postmortems ▪ Click any entry to read in-app',
    noteReadBtn: 'READ NOTE >',
    noteDrawerHeading: 'DISTILLED TAKEAWAYS',

    secStudioKicker: '02 // ROOKERY SCANLINE HALFTONE STUDIO',
    secStudioTitle: 'SCANLINE AVATAR LAB',
    studioPrivacyBadge: '100% LOCAL IN-BROWSER · PHOTOS NEVER LEAVE YOUR DEVICE',
    studioIntro: 'Drop any photo, paste from clipboard (Cmd/Ctrl+V), or snap via live webcam to engrave a duotone Rookery scanline portrait and export a crisp 2x PNG.',
    studioDropOverlay: 'DROP PHOTO TO ENGRAVE',
    studioDemoTag: 'BUILTIN SAMPLE',
    studioUploadBtn: 'UPLOAD PHOTO +',
    studioCameraBtn: 'LIVE WEBCAM',
    studioShutterBtn: 'CAPTURE FRAME ●',
    studioStopCamBtn: 'STOP CAM',
    studioSampleLabel: 'TRY SAMPLE',
    studioLinesLabel: 'SCANLINE DENSITY',
    studioContrastLabel: 'INK CONTRAST',
    studioWhiteCutLabel: 'PAPER HIGHLIGHT CUT',
    studioAspectLabel: 'OUTPUT RATIO',
    studioStyleLabel: 'STYLE & STAMP',
    studioModeDay: 'ARCTIC DAY / INVERT TO NIGHT',
    studioModeNight: 'POLAR NIGHT INVERTED (#111726)',
    studioCurtainToggle: 'ROOKERY RIGHT CURTAIN',
    studioWatermarkToggle: 'CORNER PIXEL BADGE',
    studioDownloadBtn: 'DOWNLOAD 2× RETINA PNG',
    studioAttachBtn: 'ATTACH TO GUESTBOOK ↓',
    studioAttachToast: 'SCANLINE AVATAR ATTACHED — LEAVE A FOOTPRINT BELOW!',
    studioResetBtn: 'RESET',
    studioPasteTip: 'Tip: drag-and-drop onto canvas, click canvas to browse, or press Ctrl/Cmd + V to paste an image.',
    studioLoadedToast: 'LOCAL PHOTO ENGRAVED IN REAL TIME',
    studioShutterToast: 'WEBCAM FRAME CAPTURED',
    studioExportToast: '2× ROOKERY SCANLINE PNG EXPORTED',
    studioInvalidFile: 'Please provide a valid JPG, PNG, or WebP image file.',
    studioCameraUnsupported: 'Camera capture is unavailable in this browser; drop or upload a photo instead.',
    studioCameraDenied: 'Camera access was denied. You can still upload or drag-and-drop any local image.',

    secVisitorKicker: '03 // VISITOR TELEMETRY, PIXEL STAMPS & FOOTPRINTS',
    secVisitorTitle: 'STAMPS & GUESTBOOK',
    visitorModeLocal: 'LOCAL STORAGE · CLOUD API READY',
    visitorModeCloud: 'LIVE CLOUD SYNC',
    visitorSoundOn: '♪ CLICK AUDIO: ON',
    visitorSoundOff: '♪ CLICK AUDIO: OFF',
    visitorVisitsLabel: 'VISITS // SESSION COUNTER',
    visitorStampsLabel: 'STAMPS // PIXEL REACTIONS',
    visitorNotesLabel: 'FOOTPRINTS // GUESTBOOK',
    visitorStampPrompt: 'Click any 8-bit pixel stamp to react (up to 5 stamps per badge):',
    visitorStampLimitToast: 'Max 5 stamps reached for this badge — try another one',
    guestbookHeading: 'LEAVE A PIXEL FOOTPRINT // ANONYMOUS GUESTBOOK',
    guestbookAuthorPlaceholder: 'Handle / Name (optional)',
    guestbookMsgPlaceholder: 'Leave a quick footprint, note, or hello (max 140 chars)...',
    guestbookSubmitBtn: 'STAMP NOTE',
    guestbookDeleteBtn: 'REMOVE',
    guestbookMinError: 'Please enter at least 2 characters before stamping.',
    guestbookPostedToast: 'FOOTPRINT STAMPED TO WALL!',
    guestbookAvatarAttached: 'Your Rookery scanline avatar is attached (prints alongside your note)',
    guestbookAvatarClear: 'REMOVE AVATAR',
    guestbookAvatarPickPrompt: '↑ Generate a scanline portrait above to attach to your footprint',
    guestbookAvatarTag: 'SCANLINE AVATAR',

    secContactKicker: 'DIRECT LINE // OPEN FOR COLLABORATION',
    secContactTitle: 'GET IN TOUCH',
    contactLead: 'Open to discussions on embedded edge AI, 3D simulation, full-stack engineering, competition experiences, internships, and technical collaborations.',
    copyInlineBtn: 'COPY EMAIL',
    copiedToast: 'COPIED // hello@duringp.dev',
    footerBrand: 'DURINGP // CREATIVE SYSTEMS & AI BUILDER ▪ ARCTIC INK & SCANLINE HALFTONE',
    footerBackHome: '← PENGUIN HERO',
    footerCopyEmail: 'COPY EMAIL',
    footerTop: 'BACK TO TOP ^',
    footerGithub: 'GITHUB >',
    footerStore: 'LIVE STORE >',

    drawerClose: 'CLOSE [ESC]',
    drawerVisualHeading: 'VISUAL ARTIFACT',
    drawerMetricsHeading: 'VERIFIED TELEMETRY',
    drawerArchHeading: 'ARCHITECTURE BREAKDOWN',
    drawerChallengeHeading: 'CHALLENGES & ENGINEERING TRADEOFFS',
    drawerStackHeading: 'TECHNOLOGY STACK',
    drawerLinksHeading: 'PUBLIC ARTIFACTS & REPOS',
    drawerPingBubble: 'BROADCAST TO TERMINAL >',
    drawerPingedToast: 'TELEMETRY SENT TO PENGUIN TERMINAL',
    mediaDropPrefix: 'DROP PHOTO AT',
    mediaColorTip: 'HOVER FOR COLOR',

    bubbles: [
      'Peep! STM32 INT8 < 10ms,\n64KB CCM-RAM nominal.',
      'CELLPORT 12/12 AGV green,\nzero road Z-fighting.',
      '708 Lab 55/55 SQLite green,\nhonors & journey armed.',
      'H3 18-grid 3x QC passed,\n113GB pulled to NVMe.'
    ]
  }
};
