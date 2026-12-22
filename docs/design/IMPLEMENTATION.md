# Einsia UI v0.4 实施记录

日期：2026-11-27。范围：Navers Lab 主站、13 个 Research 项目入口、各项目的结果与任务页，以及 RoboUniverse、WorkflowArena 独立 HTML。

## 设计依据与维护入口

- `approved-v0.4.html` 原样保存用户提供的评审文件，SHA-256 与下载目录原件一致：`e3cf6141b66184a799b7ce3631a68e20bb5a6ac8131f12e8b21c331cf5d838c1`。
- `AGENT-GUIDELINE.md` 是正式 Agent 规范，覆盖字体、颜色、布局、控件状态、表单、Tabs、弹窗、表格、媒体、错误状态和验收。
- 根目录 `AGENTS.md` 和 `.cursor/rules/lab-design.mdc` 均指向正式规范。旧 v0.1 文件仅作历史记录。
- `src/design/tokens.json` 是 83 个生产 token 的唯一编辑源。`scripts/design-tokens.mjs` 生成共享 CSS 和评审文件中的两套本地标题字体。
- `public/design/site.css`、`site.js` 提供共享基础样式与行为；`DesignAssets.astro` 接入 Astro 和独立 EmbodiedEvo 文档。10 个静态 HTML 通过同步脚本接入同一套资源。

## 已完成的改造

全站采用纸色背景、深绿色操作、Hanken Grotesk 英文标题、Noto Sans SC 中文标题和系统正文字体。共享容器、移动导航、控件尺寸、可见焦点、标题换行和最小 HTML 字号统一；移除了 Inter 和 Google Fonts 的运行时加载。

Research 改成一致的项目行，保留 13 个项目、日期、摘要、真实缩略图及各自资源链接。各项目继续使用其研究内容所需的信息结构，绘图数据和系列颜色保持原有含义。

Frontier3D 与 RoboUniverse 的视频移到摘要和资源之后，使用海报、原生播放控件与 metadata 预加载，默认暂停。Frontier3D 的模拟编辑器组件改成真实输入参考图与生成结果比较；保留交互 3D 查看器、静态预览和模型资源。视频和论文图不再按页面主题裁切或混色。

自动图集改成可手动滚动、可键盘进入的证据集合。取消图表滚动入场和分数揭示效果。EmbodiedEvo 方法动画有显式播放／暂停控件；WorkflowArena 默认暂停建造过程和自动旋转，取消跨模型后台预取，暂停时扫描效果也停止推进。

主站图片预览使用原生 dialog，支持键盘打开、焦点约束、Escape、关闭按钮和焦点返回。Astro 与静态站点共用带 `aria-expanded` 的移动菜单，支持 Escape，禁用 JavaScript 时仍可访问导航。AI4AI 筛选补上明确空状态、状态播报及 Back／刷新恢复。

共享兼容样式负责现有页面的迁移。新组件应直接使用 token，不能以旧页面中遗留的局部 CSS 数值建立新主题。

## 构建与内容验证

- `npm run build`：通过，生成 402 个 Astro 页面；完整站点输出约 771.0 MB。
- `npm run validate:design`：83 个 token、2 个本地字体及 10 个独立 HTML 接入检查通过。
- 构建内 WorkflowArena 验证：通过，42 个发布文件，约 0.603 MB；媒体和数据保留在原有资源体系中。
- 构建内 Visual Cipher Bench 验证：通过，40 个任务、67 张原始谜题图，论文链接有效。
- `npm run validate:embodiedevo`：通过，54 个 gallery task、162 条轨迹、486 个视频、4,566 次执行、22,967 个公开事件；完整评估仍为 44.48 Score / 37.82% SR。
- `npm run validate:phys-last-exam`：通过，7,823 个资产校验，1,278 个原始视频、1,272 个叠加视频、191 个初始化记录。
- `npm run validate:ai4ai`：通过，290 个配置、792 个 artifact。
- `npm run validate:ai4ai-site`：通过，290 个案例路由、首页、Explorer、checkpoint 规则、诊断限定和公开内容检查。
- `git diff --check`：通过。已跟踪的研究 JSON／CSV、图片、视频、PDF、模型和压缩数据文件没有改动；WorkflowArena 发布 manifest 按源码同步更新。

AI4AI 的旧站点校验曾要求早先首页的统计文案和 teaser 文件名。当前首页和 Research 元数据在本次改造前已使用新的叙述和 logo-banner；校验已对齐当前生产数据和路由，并同时支持 Astro 内联或外置脚本。案例诊断和公开内容检查继续保留。

## 浏览器验收

环境：macOS 系统 Chrome、隔离安装的 Playwright、Astro 构建产物预览 `http://127.0.0.1:4322`。

`scripts/validate-design-browser.mjs` 对 48 个代表路由逐一检查 320 / 390 / 768 / 1024 / 1440px，共 **240 次，通过**。包含所有项目首页、结果／列表页、独立子站、别名入口，以及 AI4AI、Frontier Engineering、SWE Refactor 的动态任务／案例模板。

检查结果：无整页横向溢出、无脚本异常、无默认播放的视频、无持续运行的 CSS 动画；可见 HTML 文字没有低于 12px 的标签或旧 Georgia／Inter Variable 字体。这里的文字统计排除论文图片、SVG、Canvas、隐藏内容、上标和下标。

`scripts/validate-design-interactions.mjs` 的 **15 组交互检查全部通过**：

- 主站、EmbodiedEvo、WorkflowArena、RoboUniverse 移动菜单展开、Escape、焦点返回和桌面导航。
- 通用图片预览的键盘打开、焦点约束、关闭及焦点返回；Visual Cipher 谜题预览。
- AI4AI 筛选、Matrix、空结果、Reset、Back、刷新恢复。
- EmbodiedEvo 表格排序、指标切换、类型筛选、Reset；方法动画手动播放与暂停。
- 轨迹相机和记录 Tabs 的方向键／Home／End；真实剪贴板写入及成功反馈；视频手动播放／暂停。
- 人为拦截轨迹请求得到 503，显示错误后解除拦截并重试成功。
- WorkflowArena 3D 初始暂停、自动旋转关闭，Play／Pause 可用。
- 减少动态效果、粗指针下 44px 控件；200% 桌面重排等效检查（720 CSS px、DPR 2）；无 JavaScript 时核心内容与导航。

共享调色板的计算对比度：正文／背景 10.18:1；次要文字在背景、面板和选中底色上分别为 5.26:1、5.02:1、4.83:1；主按钮文字 10.18:1；控件边界／面板 3.11:1。

机器结果和截图保留在忽略目录 `.local/design-check/final/`，构建输出记录在 `.local/design-check/build.log`。最后对媒体预加载和图集边缘遮罩的调整，又复测了受影响的 5 个路由 × 5 档宽度，**25 次全部通过**，结果位于 `.local/design-check/final-followup/`。

## 验证边界与保留例外

- SVG、Canvas、论文图、真实模型、语法高亮和品牌标识保留其证据配色与原始几何。画布内部的密集标注未计入 HTML 字号统计；这不是对所有科研图的可访问性认证。
- 已测的是 macOS Chrome。Windows／Android 系统字体、Safari／Firefox、屏幕阅读器和浏览器菜单中的实际 200% 缩放尚未实机覆盖；缩放验收使用等效 CSS 视口重排。
- Frontier3D 的按需 Three.js chunk 仍有大于 500 kB 的构建提示（约 630 kB，gzip 约 160 kB）。未宣称生产 LCP、INP 或 CDN 性能达标。
- 本记录覆盖本地实现与构建验收。生产部署由仓库发布流程执行；生产 HTTP 状态、缓存和远端媒体网络行为不属于此次本地验证结果。

## 后续维护命令

修改 token 后运行 `npm run design:tokens`；修改独立 HTML 或 WorkflowArena 源码后运行 `npm run design:sync`，然后 `npm run build`。

浏览器脚本使用外置 Playwright，不把测试浏览器包加入生产依赖：

```sh
npm run preview -- --host 127.0.0.1 --port 4322
PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs \
  DESIGN_CHECK_URL=http://127.0.0.1:4322 \
  node scripts/validate-design-browser.mjs
PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs \
  DESIGN_CHECK_URL=http://127.0.0.1:4322 \
  node scripts/validate-design-interactions.mjs
```

宽度脚本支持在命令后追加路由做定向检查；`DESIGN_CHECK_OUT` 可指定独立结果目录。当前启动器使用 macOS 的系统 Chrome 路径。

## Research 缩略图加载修复（2026-11-27）

线上反馈：Research 列表图片加载慢，未加载或失败时外框塌成细条。原先 13 个列表预览直接引用约 7.47 MB 的研究原图，其中 WorkflowArena 使用 GitHub Raw 地址；图片缺少宽高属性，外框依赖图片内容撑开。

- `scripts/build-research-images.mjs` 从原图生成 240 / 480 / 960px WebP，保留完整画面和比例，文件名带内容哈希。WorkflowArena 从仓库内资源生成，列表不再依赖外部图片请求。
- `npm run dev`、`npm start` 和 `npm run build` 自动先生成缩略图；生成目录 `public/research/thumbnails/` 已忽略，不将这些派生文件加入 Git。修改原图或 banner 配置后可运行 `npm run build:research-images` 刷新。
- 列表使用 `srcset` / `sizes` 选择图片尺寸；首图优先加载，其余懒加载。Quant-Arena 的 teaser 配置提取为独立模块，供项目页、列表和 Node 生成脚本共用。
- 外框固定 8:5 比例，图片声明宽高并使用 `object-fit: contain`。加载前已有完整边框，失败时显示 “Preview unavailable”；项目链接继续可用，无 JavaScript 时也保留占位高度。
- 补齐列表资源链接在粗指针下的 44×44px 点击区域。

本地 Chrome 实际选择的 13 张缩略图：768 / 1024 / 1440px、DPR 2 下共 **271.1 kB**，相比原图减少约 **96.4%**；320 / 390px、DPR 2 下共 **717.4 kB**，减少约 **90.4%**。这些数值是滚动遍历完整列表后所选图片的文件字节数，不是首屏下载量或生产网络耗时。全部 39 个派生文件共约 1.08 MB；研究原图保持原样。

验证记录：

- `npm run build` 和 `npm run validate:ai4ai-site` 通过；构建仍生成 402 个 Astro 页面，内置设计、WorkflowArena 和 Visual Cipher Bench 检查通过。
- `scripts/validate-research-images.mjs` 在 320 / 390 / 768 / 1024 / 1440px 下分别阻塞图片请求、放行请求和返回 404，13 个预览外框与项目行的尺寸、位置在加载前后及失败时一致；禁用 JavaScript 的 390px 失败场景通过。
- 720 CSS px / DPR 2 的 200% 桌面重排等效场景通过，覆盖长中英标题、粗指针下 44px 资源链接，以及缩略图的 Tab / Shift+Tab 焦点与 Enter 跳转；未操作浏览器原生缩放菜单。
- Research 与 Quant-Arena 的通用浏览器检查共 10 次通过，无整页溢出或脚本异常。人工复核了 390 / 1440px 的加载成功和失败截图。
- 结果与截图：`.local/design-check/research-images/`；通用检查：`.local/design-check/research-fix-responsive/`；构建日志：`.local/design-check/research-fix-build.log`。

运行专项复测：

```sh
PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs \
  DESIGN_CHECK_URL=http://127.0.0.1:4322 \
  node scripts/validate-research-images.mjs
```

延迟场景通过拦截并释放图片请求复现；未据此宣称生产 CDN、慢网耗时或 Core Web Vitals 已达标。浏览器范围仍为 macOS Chrome。

## 表头排版与统一图片预览（2026-11-27）

针对后续截图反馈，修复 RoboUniverse 分类表头文字重叠，以及 Visual Cipher 图片预览贴在视口左上角；同时将独立子站的原图链接接入统一预览。

- RoboUniverse 的全分类表此前给每个分类约 77px，而共享 14px 字号下的长标题超过可用宽度。现在给表格保留足够的最小宽度，并限制标题按钮在本列内换行；使用已有的表内横向滚动。手机端不固定模型列，避免其遮住大部分可滚动区域。三个结果视图和两个站点入口使用同一份 CSS，数据与列顺序未修改。
- `.lab-lightbox` 显式设置固定定位、四边定位和自动外边距，覆盖样式重置对原生 dialog 居中的影响；四周至少保留 20px，限制弹窗高度。
- `public/design/site.js` 统一创建和控制图片预览。普通配图、直接指向原图的链接，以及带 `data-lab-preview="原图地址"` 的控件使用同一个居中原生 dialog。Visual Cipher 图集通过这个声明式入口加载原图；Astro Layout 不再维护第二份弹窗逻辑。
- WorkflowArena、RoboUniverse、EmbodiedEvo 等已接入共享设计脚本的独立文档同样生效。普通点击图片链接不会导航或新开标签页；真实项目导航、下载链接和已有媒体操作保留各自含义。禁用 JavaScript 时原图链接仍可使用。
- 预览包含加载提示、失败提示与重试，支持键盘打开、焦点约束、Escape、关闭按钮、点击遮罩关闭和焦点返回。快速关闭后重新打开时，旧的异步 close 事件不会清除新图片。

专项复测命令：

```sh
PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs \
  DESIGN_CHECK_URL=http://127.0.0.1:4322 \
  node scripts/validate-research-layout.mjs
```

结果与截图写入 `.local/design-check/research-layout/`，构建日志为 `.local/design-check/research-layout-build.log`。

实际验收：`npm run build` 通过，生成 402 个 Astro 页面，内置设计、WorkflowArena、Visual Cipher 校验通过。专项脚本通过 30 个表格场景（2 个入口 × 3 个结果视图 × 5 档宽度）和 10 个配图弹窗居中场景（2 个页面 × 5 档宽度），另验证谜题预览、打开时调整视口到 720×450、4 个独立文档入口的原图弹窗、503 失败后重试、遮罩关闭和无 JS 原图链接。表头文字未超出单元格，表头与数据列对齐，所有末列均能通过横向滚动访问；桌面和手机截图已人工复核。

既有 `scripts/validate-design-interactions.mjs` 的 **15/15 组通过**，结果位于 `.local/design-check/research-layout-interactions/`。包括焦点返回、菜单、筛选、轨迹、3D、减少动态效果、粗指针与 200% 桌面重排等效场景。检查环境为本地构建产物、macOS Chrome；未据此宣称跨浏览器、原生缩放或生产网络性能已覆盖。

## EmbodiedEvo 与 PhysLastExam 排版补充修复（2026-11-27）

- EmbodiedEvo 的 `Generalization` 和 `Long-Horizon` 表头原先分别超出单元格约 22px、11px。表格最小宽度调整为桌面 1400px、手机 1200px，指标列约 170px，保留标题、排序箭头和 Score / SR 的间距。类型列加宽，长标题有换行保护；当前六个指标标题在验收宽度下均保持一行。
- 固定模型列的宽度与横向滚动避让使用同一个 CSS 变量，滚动定位到排序按钮时避免被固定列覆盖。键盘聚焦时将按钮完整滚入视口，并为焦点轮廓保留空间，解决浏览器原生聚焦只露出部分末列按钮的问题。手机端模型列随表格滚动；横向滚动提示始终可见，粗指针下排序按钮至少 44px 高。
- PhysLastExam 的模型名和分数／一致性标记保持单行，由表格的固有宽度与局部横向滚动容纳，研究数值没有改变。
- 任务目录底部原有最后一行底边、目录底边和章节底边。改用任务行上边界，目录负责唯一的收尾分隔线；删除任务章节的重复底边与底部内边距，保持下一节的正常间距。筛选为空时仍保留目录边界。

专项脚本 `scripts/validate-results-layout.mjs` 检查标题实际行数和边界、数据对齐、触控与键盘排序控件可见性、全部指标与列的双向排序、任务筛选以及目录收尾。结果与截图目录：`.local/design-check/results-layout/`；构建日志：`.local/design-check/results-layout-build.log`。运行方式与其他浏览器脚本相同，传入 `PLAYWRIGHT_MODULE` 和 `DESIGN_CHECK_URL`。

实际验收：402 页生产构建及内置校验通过；`npm run validate:embodiedevo` 和 `npm run validate:phys-last-exam` 通过。专项检查覆盖两个 EmbodiedEvo 入口与 PhysLastExam 在 320/390/768/1024/1440px 的 15 个页面宽度场景，标题均单行且未超出单元格，数据列对齐、无页面级横向溢出。两个榜单入口的六列、两项指标双向排序、筛选与重置均通过；720/1440px 下 Tab/Shift+Tab 的按钮与焦点框可见，Enter 正常排序。任务目录在完整、筛选、空结果、展开任务和收起目录时均只有一个收尾分隔线。390/1440px 截图已人工复核。

两页另通过 720 CSS px、DPR 2 的无 JS 表头与重排检查，结果保存为 `no-js-reflow.json`；该场景是 200% 桌面重排等效验证，未测试浏览器原生缩放。环境为本地生产预览、macOS Chrome，未验证跨浏览器或生产部署；构建保留既有 Three.js 大 chunk 提示。

## 主导航页面容器对齐（2026-11-27）

状态：此节记录 PR #57 的历史实现与验收；用户随后确认 About 应保留居中文章布局，以下对齐改动已撤回，当前规则见下一节。

About 的外层已经是统一 1120px 容器，但内部仍有 `max-w-3xl mx-auto pt-20`：在 1440px 视口下，Home / Research 的标题坐标为 `(192, 133)`，About 为 `(336, 149)`。问题来自内层 768px 文章再次居中与旧顶部间距，不是外层容器宽度。

- About 文章改为占满外层内容区，使用共享 `lab-hero` 顶部间距；标题和正文分区左对齐，各自使用 `lab-prose` 的 720px 阅读宽度。
- Research 的 `Sectionhead` 原有固定 64px 顶部 margin，手机端比 Home 多 24px；改用共享 `--lab-section-gap` 顶部 padding，桌面 64px、手机 40px。
- Guideline 第 5 节明确区分外层容器和正文阅读宽度，并要求对比同级页面标题坐标、边距和文字宽度；仅检查没有横向溢出无法发现此问题。

实际验收：`npm run build` 通过，生成 402 页及内置设计／集合校验通过。`validate-design-browser.mjs / /research/ /about/` 的 15 个视口场景全部通过。另测量三个页面在 320/390/768/1024/1440px 和 720 CSS px / DPR 2 的 18 个页面宽度场景，标题 x/y 坐标、外层容器宽度与导航左边缘一致；About 文章填满内容区，五个正文分区左对齐且不超过 720px。1440px 下三个标题坐标均为 `(192, 133)`。390/1440px 全页截图已人工复核。

结果目录 `.local/design-check/about-alignment/`，坐标记录 `alignment.json`，构建日志 `.local/design-check/about-alignment-build.log`。检查范围为本地生产预览、macOS Chrome；720px / DPR 2 是 200% 桌面重排等效场景，未验证浏览器原生缩放、跨浏览器与生产部署。

## 恢复 About 居中文章布局（2026-11-27）

根据用户对文章页形式的确认，撤回 PR #57 的页面样式改动。About 恢复 `max-w-3xl mx-auto pt-20 pb-24`，文章整体最大 768px、水平居中、顶部 80px；移除分区新增的 `lab-prose`，恢复原有文字排版。Research 的 Sectionhead 同时恢复原有间距。两个组件源码与 PR #57 之前一致。

Guideline 第 5 节改为允许文章页在共享外层容器中使用居中阅读栏，并明确 About 是 768px 宽度与 80px 顶部间距的已确认例外；不再要求其标题与 Home / Research 左边缘一致。

实际验收：两个组件与 `fad06bb6` 的文件差异为空；402 页生产构建与内置校验通过。About / Research 在 320/390/768/1024/1440px 的 10 个通用浏览器场景通过。另对 About 五档宽度测量居中与文章尺寸，左右留白相等、顶部内边距 80px；1440px 下恢复为 768px 宽、标题坐标 `(336, 149)`。390/1440px 截图已复核。结果位于 `.local/design-check/restore-about/`，构建日志 `.local/design-check/restore-about-build.log`；环境为本地生产预览、macOS Chrome，未验证线上部署和跨浏览器表现。

## Research 图片区域加宽与垂直居中（2026-12-06）

基于当时最新 `origin/main`（`709bba88`）开发。Research 列表此前在 768px 以上统一使用 240px 图片列，并设置 `align-self: start`，长摘要旁的配图偏小且靠上。

- 图片列改为平板（768–1023px）280px、桌面（1024px 起）320px，并使用 `align-self: center` 在整行内容区垂直居中。手机继续使用上图下文的单列布局。
- 保留 8:5 外框、12px 内边距及 `object-fit: contain`。图片 `sizes` 同步为桌面 294px、平板 254px、手机 `calc(100vw - 66px)`，对应去除边框和内边距后的实际图像区域。
- Guideline 第 8 节补充列表配图尺寸、居中、长短摘要与加载／失败状态的检查要求。

实际验收：402 页生产构建及内置设计／集合校验通过；Research 通用浏览器检查在 320/390/768/1024/1440px 的 5 个场景通过。既有 `validate-research-images.mjs` 验证全部 14 张预览在这五档宽度下，延迟加载、加载成功和 404 失败时行与外框几何尺寸稳定；无 JS 的失败占位、项目链接、粗指针目标和键盘导航通过。

另对 320/390/768/1024/1440px 与 720 CSS px / DPR 2 分别检查实际内容和加长中英标题／摘要，共 12 个布局场景，14 张图片均保持完整比例、桌面／平板垂直居中偏差小于 1px，手机上下排列且无整页横向溢出。1440px 无 JS 的图片居中和项目链接也通过。390/768/1440px 截图已人工复核。无 JS 场景的测量不使用 `requestAnimationFrame` 等待，避免禁用脚本时无法完成等待。

坐标与截图：`.local/design-check/research-preview-layout/`；加载状态检查：`.local/design-check/research-images/`；通用检查：`.local/design-check/research-preview-layout-responsive/`；构建日志：`.local/design-check/research-preview-layout-build.log`。环境为本地生产预览、macOS Chrome；720px / DPR 2 是 200% 桌面重排等效检查，未验证原生缩放、跨浏览器或生产网络表现。构建仍保留既有 Three.js 大 chunk 提示。


## SWE-sweep-GUI Astro page (2026-12-12)

The English page at `src/pages/SWE-sweep-GUI/index.astro` uses the lab shell and the Visual Cipher Bench chart and results-table patterns. The hero links to the [arXiv PDF](https://arxiv.org/pdf/2612.23840), GitHub and the dataset. Citation shows an expanded `@article` entry for the [arXiv preprint](https://arxiv.org/abs/2612.23840). The page omits Evaluation setup.

- `TaskGallery.astro` shows 26 engineering applications and 28 applications in each remaining row. All rows travel the same distance, wrapping independently at their own lengths. Playback starts on load and slows down for reduced motion. Wheel input over the screenshot grid moves all rows horizontally. Dragging and touch swipes work directly on the cards. Space toggles playback when a card has focus. Each application has one focusable link. Without scripting each row scrolls natively.
- `Authors.astro` and the BibTeX entry follow the December 15 manuscript. All 20 names, affiliation numbers and contribution marks follow its title page. Tsinghua, Peking University and Einsia reuse ProgramBench Pro marks. Illinois uses the RoboUniverse mark. The Nanyang Technological University mark is a proportional WebP export of the [official PNG](https://www.ntu.edu.sg/ResourcePackages/NTU/assets/images/NTU_Logo.png). The [HKUST SVG](https://hkust.edu.hk/sites/default/files/2024-03/HKUST_logo_1.svg) is the original university wordmark. All six marks are served locally.
- All 110 cards use `src/data/swe-sweep-apps.json` for the application name, domain and bug count. Each shows an individually framed 720 × 480 thumbnail at its native 3:2 ratio and links to a full screenshot in `public/SWE-sweep-GUI/assets/apps/`. Capture receipts and source metadata stay outside the public directory.
- The page uses Hanken Grotesk for text and controls, with monospace reserved for the expanded `@article` entry. `Citation.astro` copies the displayed BibTeX. The full results table left-aligns the Model column and centers all other columns. All (%) stays at the far right.
- Key findings pairs each of four analyses with a short conclusion. The time and coverage panels share the paper SVG and stack on smaller screens. The lightbox opens the original combined figure. The reproduction path chart retains its vector artwork and the hints comparison uses a two-model matrix. No manuscript PDF is distributed with the page.

The December 15 production build and token checks passed. Chromium verified the paper byline, six local logos and page width at 320, 360, 390, 720 (DPR 2), 768, 1024, 1280 and 1440 CSS pixels. The copy button returned all 20 authors in paper order on desktop and mobile. The byline and citation remained readable without JavaScript. These local checks did not cover live deployment or other browser engines.

On December 16, the title and all 20 authors matched the arXiv record. The PDF returned HTTP 200 with `application/pdf`. The production build and token checks passed. Chromium verified the PDF link, page width and exact BibTeX clipboard text in the local preview at 320, 390, 720 (DPR 2), 768, 1024 and 1440 CSS pixels. The link and citation also rendered without JavaScript at 390px. These checks did not cover the deployed site.

The Research entry uses the December 15 arXiv date and the project overview image. A production build with the entry on December 16 generated three thumbnail sizes. Chromium verified thumbnail loading and failure at 320, 390, 768, 1024 and 1440px, keyboard navigation at 720px, and the project and leaderboard links on desktop and mobile.

The page is built with the rest of the site. The existing main-branch workflow controls production deployment.

## VideoCutBench leaderboard (2026-12-14)

The Research entry opens `/videocutbench/leaderboard/`. The snapshot exporter reads the release matrix and score receipts in the Neon evaluator, includes systems with valid results on all 225 task IDs, and cross-checks the rounded family and overall means against the master report. This snapshot includes 10 systems.

The design-token check, production build and Research image validator passed. Local Chrome checks at 320, 390, 768, 1024 and 1440px passed on both routes. The rendered numeric columns matched the snapshot, and keyboard sorting in both directions passed on all ten score columns at 390 and 1440px. Desktop and phone screenshots were inspected. With JavaScript disabled, the Research entry opened the ten-row board at 720 CSS px / DPR 2. Verification covered the local production preview.

The Visual Cipher Bench–inspired revision adds a ranked comparison chart, nine input/output examples and a scoring overview on the same route. The design browser sweep passed at all five widths. At 390px and 1440px every chart mode matched the sorted snapshot, the full table sorted by task family, and each gallery image opened in the shared preview and closed with Escape.

The task gallery now loops on request, with pause/resume and reduced-motion support. At 320, 390 and 1440px, local Chrome checks covered wrapping from T09 to T01, pausing, manual navigation, previewing a repeated card and resuming. The comparison selector still uses native input. All nine cover crops were visually checked for baked-in timecodes; the enlarged task sheets retain the original annotations.

The VideoCutBench hero uses four tilted rows of covers from the nine task families. The wall scrolls automatically behind a fixed title while visible. It stays still with reduced motion or JavaScript disabled. The gallery below has its own playback controls.

The ProgramBench Pro-inspired project page places the question and release counts in the hero, followed by nine playable system outputs, the full leaderboard, the scoring method and a comparison derived from the top four systems. The films stream on demand from the public VideoCutBench library. The production build and five-width layout check passed. Chrome played each of the nine outputs from its gallery card both in the local mobile layout and on the independent Pages preview. Local checks also covered opening the selected family reference, changing the chart metric and sorting the full table.

The task category index follows the full leaderboard. Its nine entries open family descriptions, playable outputs and 225 task-specific library links. The build checks that each family's indexed task count agrees with the leaderboard snapshot. Local Chrome checks covered opening and closing every family at 320, 390 and 1440px, dialog widths and keyboard focus restoration. A separate five-width page sweep passed. The review alias served the index, played the T09 example and opened the library filtered to T09-0001.

The category and gallery covers now use frames extracted from the videos they open. Eight releases stream from the public library. The T04 showcase uses the original 33-second MVP LinkUTM edit by Opus 5.5, served with the site. Its release-task directory still lists all 30 T04 tasks. Chrome checks opened each category in the mobile layout and on the public preview, matched the displayed cover to the player poster and verified that playback advanced after the click.

Under “Nine Categories of Video Editing Tasks,” each scrolling card pairs its category code (T01–T09) with its English title and opens the single film shown on its cover. The player stops at the end. The build and token check passed. Local and independent preview checks in Chrome verified all nine poster and video URL pairs and checked for horizontal page overflow at 320, 390, 768, 1024 and 1440px. The network trace showed zero initial media requests and only the selected LinkUTM video URL from the click through the end of playback.

## VideoCutBench leaderboard update (2026-12-17)

The leaderboard snapshot now follows the main results table of the December 17 paper draft (`Sections/3_experiments.tex`). It includes 13 systems with each system's harness. Gemini 4 Neon, Claude Opus 5.5 and CapCut EditPilot are new, and the remaining systems use the paper's model names. Scores for T02–T04 changed for most systems. Every overall score agrees with the mean of its nine family scores to within 0.005. The page copy now states that refusals, timeouts and missing or invalid deliverables score 0.

With thirteen systems, upright bars need about 1020px for their names, so the comparison chart now uses a container query. Narrower charts show one row per system, and each value sits beside its bar so bar lengths stay proportional. The production build and design-token check passed. In local Chrome at 320, 390, 768, 1024, 1084 and 1440px, labels and values did not overlap in the overall, T02 and T04 views, and the page had no horizontal overflow. The table values matched the paper, and sorting by Overall worked in both directions. CapCut EditPilot has no logo.

## VideoCutBench project homepage (2026-12-17)

`/videocutbench/` is now the project homepage. It keeps the cover-wall hero and has four sections: the leaderboard (chart and sortable table, categories as T01–T09 columns with a legend), scope (five design points, the paper's Figure 2 and the three tiers with their evaluation protocols), four key findings and the paper's nine qualitative cases. Category names follow the paper. `/videocutbench/leaderboard/` redirects to `/videocutbench/#leaderboard`, `/finalcutbench` (the homepage address in the paper draft) redirects to `/videocutbench/`, and the Research entry links to the new page. `TaskGallery.astro` and the old leaderboard route are no longer used.

Figures were rendered from the paper PDFs with PyMuPDF and converted to WebP (Figure 2, radar profiles and cost–Pareto, 64–209 KB each). Each qualitative case shows its strip from the appendix figures (39–205 KB, lazy-loaded) with the paper's scores and source credits. Case videos are optional: `scripts/videocutbench/compress-cases.sh` writes `public/videocutbench/cases/<task>/<system>.mp4` (≤480p, CRF 30 capped at 700 kb/s, 64 kb/s AAC, faststart) and a poster, and a Play button appears only for files that exist. The `<video>` element is created on click, and only one plays at a time. No case videos are committed yet: the paper's runs differ from the local 2026-12-08 result snapshot, so the exact deliverables still need to be supplied. A 38 s 1080p sample compressed to 1.24 MB; footage at the bitrate cap needs about 5.7 MB per minute, and the site has about 197 MB left in its Pages budget.

The design-token check and production build passed (797.5 MB). Local Chrome checks at 320, 390, 768, 1024 and 1440px found no horizontal overflow, no clipped case rows or category bars, and aligned tier lists. The first screen requested no video. Tier tabs worked with click, arrow keys and End. With a temporary sample file, the case player requested only the selected video after the click, played, and was removed when stopped; the sample was deleted afterwards. CapCut EditPilot still has no logo.

Later the same day, the qualitative section was hidden behind a `showCases` flag in `src/pages/videocutbench/index.astro`, and the hero's primary action became the leaderboard. Finding 03 is titled “Editing quality remains the main challenge.” Finding 04 now uses the supplied API-cost Pareto chart (`figures/pareto.webp`, 988 × 536). It plots the ten API agents and marks the three native apps only by overall score, so the text no longer quotes native-app spend. The Research entry uses the paper's teaser figure as its banner. The build passed (797.7 MB), and the new Research thumbnails (240, 480 and 960 px) and finding figure were checked in local Chrome at 1440px.

The page is now titled FinalCutBench (route unchanged). The hero keeps only the task and category counts. The four key findings were each cut to a headline and one sentence, with shorter captions; failure-mode examples moved to row tooltips. The playable task carousel from the earlier page now closes the homepage as “Gallery”. It loads no video until a card is selected. The token check and build passed (797.7 MB). In local Chrome at 320, 390, 768, 1024 and 1440px, the page had no horizontal overflow; only the leaderboard table scrolls inside its own frame. The local T04 film played. During this check the remote VideoCutBench library did not respond, so the eight streamed gallery films showed the “Playback unavailable” fallback.

The scope section was shortened the same way. The intro, the five design points, the Figure 2 caption and the closing note on overall scoring are now one short sentence each. Tier cards keep the tier, task count, protocol and category list. The longer protocol descriptions remain in `paper.json`. After a rebuild, local Chrome found no horizontal overflow or clipped category rows at 320, 390, 768, 1024 and 1440px, and the three tier cards were the same height wherever they share a row.

The library was reachable again later the same day: all eight streamed gallery films answered range requests with `206 video/mp4`. The updated review preview was deployed and serves the new title, the shortened copy, the gallery and the local T04 film.

The Document-to-Video (T09) gallery card now plays a 2 min 45 s English explainer of *Attention Is All You Need* (arXiv:1706.03762), made by Claude Opus 5.5 as a ChatCut HTML motion graphic (project “Attention Is All You Need explainer”). It is not a benchmark run, and the card credits Claude Opus 5.5. Its eleven scenes follow the paper: recurrence vs. self-attention on the Figure 3 phrase, query/key/value scoring on the Figure 4 sentence (weights marked as illustrative), the scaled dot-product formula, multi-head attention, the encoder–decoder stack, sinusoidal positions, Table 1, Table 2 and the parsing result. The 1080p export was re-encoded with x264 (CRF 26, `-tune animation`, no audio, faststart) to 3.76 MB with SSIM 0.998 against the master, and served with the site as `films/attention-explainer.mp4` with an 800 × 450 WebP poster. `films.json` entries with a local `file` now carry their own `title`, and may name a `poster`. The FilmWall hero uses the same poster. The build passed (801.5 MB). In local Chrome the card requested no video before the click, then played and seeked. The review preview serves the byte-identical file.

The hero now links to the code (`github.com/Einsia/FrontierCutBench`) and the dataset (`huggingface.co/datasets/Einsia/FrontierCutBench`), placed after the Leaderboard button and opening in a new tab. The GitHub button uses `bx:bxl-github`; the Boxicons set has no Hugging Face logo, so the dataset button uses `bx:data`. In local Chrome the buttons stayed on one row at 768, 1024 and 1440px and wrapped to three rows at 320 and 390px, all at least 44px tall, with no horizontal overflow. The build passed, and the review preview was updated.

The hero's Scope, Findings and Gallery jump buttons were removed, leaving Leaderboard, GitHub and Hugging Face. The buttons fit on one row at 768, 1024 and 1440px and wrap to two rows at 320 and 390px, with no horizontal overflow. The build passed, and the review preview was updated.

The benchmark is now named FrontierCutBench, matching its GitHub repository and Hugging Face dataset. The homepage moved to `/frontiercutbench/`, the project address in the dataset card. `/videocutbench/`, `/videocutbench/leaderboard/` and `/finalcutbench/` redirect there, and media stays under `/videocutbench/`. The title, scope heading, table label and Research entry use the new name. The longer title broke inside “Bench” at 320px, so the hero title no longer breaks inside words. In local Chrome it fits on one line at all five widths with no horizontal overflow. The build passed, and the review preview now serves `/frontiercutbench/` with the old addresses redirecting.

CapCut EditPilot now has a logo (`public/videocutbench/logos/capcut.png`, 96 × 96). It is CapCut's own mark, taken from the favicon on capcut.com and placed on a transparent background, because the white tile left the mark too small at 16px. It appears in the comparison chart and the score table. In local Chrome it loaded at all five widths and the page had no horizontal overflow. The build passed, and the review preview serves the same file.

The page now shows category codes as P01–P09, as in the released dataset card. `familyCode()` in `src/lib/videocutbench.ts` maps them at render time in the table headers and legend, the tier lists, the findings chart and failure table, the gallery cards and their accessible names. Data keys, file names and library links keep T01–T09. The built page contains no visible T codes. In local Chrome, sorting by P02 still ranked GPT-6.3-astra first, the gallery played, and no width from 320 to 1440px overflowed. The paper figures (Figure 2, the radar profiles and the Research teaser) still print T codes inside the images and need re-exported versions. The review preview was updated.

The Research teaser was replaced with the supplied `teaser.pdf`, which is titled FrontierCutBench and labels the categories P01–P09. Its text layer still contains the older FinalCutBench and T-code labels, but they are not drawn, and the rendered image shows only the new labels. The PDF was rendered at 2400 × 941 (same width as before) and encoded with cwebp (q88, `-sharp_yuv`) to 313 KB. The alt text names FrontierCutBench and P01–P09. The thumbnail script picked up the new content hash and regenerated the 240, 480 and 960px cards. In local Chrome the Research card showed the new image with no overflow at 320, 390, 768, 1024 and 1440px. The build passed, and the review preview serves the identical thumbnails.

### FrontierCutBench banner uses the Figure 2 illustrations (2026-12-17)

The banner cards now use the nine category illustrations from the updated `workflow_overview.pdf`, in place of the film posters. Each card shows the illustration with a label strip carrying its P code and category name, matching Figure 2. The illustrations are re-encoded to 560×359 WebP (136 KB for all nine) in `public/videocutbench/figure2/`, with the white rounded corners filled to the card colour. On phones the top of the overlay is darker so the back link and eyebrow stay readable over the light cards. Figure 2 itself was re-rendered from the same PDF (2400×1355) and now reads P01–P09. The token check and build passed (801.7 MB). In local Chrome at 320, 390, 768, 1024 and 1440px there was no horizontal overflow and no truncated card label; all nine images loaded.

### FrontierCutBench project URL (2026-12-18)

The homepage, sitemap entry, canonical URL and Open Graph URL use `https://lab.einsia.ai/frontiercutbench/`. The aliases `/finalcutbench/` and `/videocutbench/` point directly to the homepage. The `/videocutbench/leaderboard/` alias targets its `#leaderboard` section. The production build and local Chrome checks passed for all four routes, including canonical and Open Graph metadata.

### FrontierCutBench Research entry (2026-12-18)

The Research row uses the supplied teaser. Open, the title and the thumbnail lead to `/frontiercutbench/`. GitHub and Hugging Face link to the public releases. arXiv and 机器之心 use the shared pending state.

The design token check, production build (405 pages), asset checks and Pages size check (811.8 MB) passed. Local Chrome checks at 320, 390, 768, 1024 and 1440 CSS px covered delayed and failed thumbnails, resource destinations, the score table, chart selection, keyboard sorting, figure preview and page width. At 320px the title extends 9px into the right gutter and remains fully visible. The thumbnail checks also passed without JavaScript and at 720 CSS px with DPR 2. Native browser zoom and other platforms were outside this check. All nine films started on selection in the 390px preview, with no initial media requests. The three redirect routes resolved to the supplied destinations.

### FrontierCutBench results and teaser (2026-12-18)

The main results table in the supplied arXiv source (61347cc) matches the site across 13 system names, harnesses, ranks and 130 scores. DeepSeek-v4.1-Flash uses DSH. The Research teaser and P08 gallery brief describe 45–180 minutes of input and 1.5–10 minutes of output. The radar profiles use P01–P09 and the score–cost figure includes 95% confidence intervals.

The token check, production build (405 pages), asset and size checks passed. Local Chrome checks covered the Research thumbnail, project navigation, sorting and layout at 320, 390, 768, 1024 and 1440 CSS px, plus 720 CSS px at DPR 2. The ten chart views matched the paper and both result images opened in the shared preview. Thumbnail failure and no-JavaScript checks passed.

### FrontierCutBench publication links (2026-12-17)

The Research date matches the arXiv submission date. The Research entry and project hero both link to arXiv:2612.29424, the GitHub repository and the Hugging Face dataset. Both also link to the 机器之心 article (added 2026-12-22). The leaderboard date records score verification separately.

The token check, production build, size check and Research image tests passed. Local Chrome verified the entry date, resource destinations, project navigation, table sorting and image previews at 320, 390, 768, 1024 and 1440 CSS px and 720 CSS px at DPR 2. The legacy routes resolve to the project and leaderboard.
