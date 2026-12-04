# ProgramBench Pro 项目页

路由 `/programbench-pro/`（论文首页地址 `https://lab.einsia.ai/programbench-pro`）。页面为英文，所有数值以当前论文为准。主结果、成本与应用统计来自 2026-11-18 快照；人工验证与自我评估分析采用论文后续数据（截至 2026-11-25），行为构成与多智能体分析采用 2026-12-03 的分析（论文 §3.3.2–§3.3.3）。

## 页面结构

| 区块 | 文件 | 内容来源 |
| --- | --- | --- |
| 开头（深色全屏） | `src/components/programbench-pro/AppWall.astro` | 37 个参考软件的录制画面；窗口周期性从紫色线稿“重建”为真实界面（示意动画，页面已标注） |
| 作者 | `src/lib/programbench-pro.ts` | 论文作者顺序与标记（2026-11-19 定稿、11-20 修订） |
| 任务概览 | `src/pages/programbench-pro/index.astro` | 论文 §1–2；框架图由当前论文 `Figures/framework.pdf` 导出 |
| 排行榜 | `src/components/programbench-pro/Leaderboard.astro` | 论文 Table 1（21 个配置，分类分数与总分） |
| 成本–分数 | `src/components/programbench-pro/ScoreCost.astro` | 论文 Figure 3（每任务平均模型成本，对数坐标；Pareto 前沿） |
| 37 个应用 | `src/components/programbench-pro/TaskCatalog.astro` | 附录 Table 6（stars、代码行、episode、frontend/backend points）+ 发布仓库 `docs/tasks.md`（黑盒接口） |
| Episode 判定 | `index.astro` | 论文 §2.3；有效性数字来自 §3.4（oracle 98.4%、人工一致 92.80%、换 verifier r=0.9998） |
| 主要发现 | `index.astro` | 论文 §3.3（模态差异、动作构成、subagent 消融、时间与完成度误判） |

只展示论文中出现过的数字。逐任务分数未在论文中公开，页面不展示。

## 中文编辑稿与英文同步

作者使用项目父目录的 `../programbench-pro-主页中文对照.md` 修改文案。该文件是手工编辑稿，不得用生成脚本覆盖。收到同步请求时，将中文修改和 `【修改说明：……】` 作为编辑依据；英文引用块仅供参考，不要求作者同时修改。初始对照基线保存在 `../output/homepage_review_20261130/homepage-edit-baseline.md`，用于识别作者修改。

将确认的改动翻译并同步到对应英文页面、组件、数据或 Research 卡片，按当前论文核对数值，构建验证后再更新中文编辑稿中的英文对照和同步基线。此编辑稿用于网页，不表示授权修改论文正文或发布网站。

## 数据与图片

```sh
node scripts/programbench-pro/build-data.mjs --paper-data ../overleaf/Tables/data
# → src/data/programbench-pro/benchmark.json；不带 --paper-data 时读取 .local/programbench-pro/paper/
node scripts/programbench-pro/build-media.mjs    # → public/programbench-pro/apps/ + src/data/programbench-pro/media.json
npm run validate:programbench-pro
```

- `resources/programbench-pro/bench/`：发布仓库的公开文件（`docs/tasks.md`、`results/paper-results.json`）。
- `resources/programbench-pro/media-selection.json`：每个任务选用的一帧参考画面（发布仓库内路径 + SHA-256；JSON Editor 有裁剪）。
- `resources/programbench-pro/terminal-frames/`：8 个终端任务的录制屏幕（字符网格 + 样式），由 `scripts/programbench-pro/terminal-frame.mjs` 渲染成终端窗口。渲染需要 DejaVu Sans Mono、Noto Sans SC、Noto Emoji 字体。
- 以下输入不提交，放在 Git 忽略的 `.local/programbench-pro/`：
  - `paper/`：论文 `Tables/data/` 的快照 JSON（含集群内部路径，不能公开），供 `build-data.mjs` 读取；包括 formal_rollout、benchmark_composition、score_cost、multi_agent_ablation、self_assessment_corrected、`human_validation_20261124/metrics.json` 与 `behavior_analysis_20261203/analysis.json`；
  - `candidates/tasks/<category>/<task>/tests/data/reference/...`：发布仓库参考截图的本地副本，供 `build-media.mjs` 读取并校验 SHA-256。

每个任务三种图片：`<task>.webp`（≤720 px，卡片与开头）、`<task>-wire.webp`（边缘线稿，开头“重建”动画）、`large/<task>.webp`（原尺寸，弹窗）。37 个任务合计约 3.8 MB。`og.jpg` 是开头画面的 1200×630 截图（减少动态效果模式下截取，全部窗口显示真实界面）。

模型图标 `public/programbench-pro/logos/` 与论文表格相同，来源与许可见同目录 `SOURCES.md`、`LICENSE-LobeHub`。

`public/programbench-pro/framework.webp` 与 Research 卡片共用论文主图。2026-11-30 从论文提交 `3a253de` 的 `Figures/framework.pdf` 导出，采用新版黑盒探索与从零重建的中间栏（没有底部时间预算横幅）。导出方式：Poppler 渲染为 2600 × 1125 PNG，再用 Pillow 转为 RGB WebP（quality=94, method=6）。源 PDF SHA-256：`5bc99683e2eb4cec259473aa2073ee7d8dd1d812f81e476612c00b8ed970a0e8`。更新主图时同时维护页面图片尺寸和两处替代文字。

数据生成保留论文聚合数据的完整数值精度，仅在页面展示时格式化为一位小数。不要先将分数舍入成两位小数再展示：这会让边界值偏离论文（例如 GPT-6.1 Sol max 的 64.6）。排行榜、成本提示和说明使用同一份数据；Opus 消融按论文的 24 次重跑加 13 个复用正式结果计算。人工一致率取最终裁决标签对应的加权指标，时间与自测统计取校正后的分析数据。生成 JSON 的 `sources` 仅保存源文件相对名称和 SHA-256，不导出内部路径或逐任务模型得分。

## 校验

`npm run build` 末尾运行 `scripts/validate-programbench-pro.mjs`：核对 37 个任务、21 个配置和最佳分数，全部聚合分数的精度，图片与 `media.json` 的字节数与 SHA-256，构建后的排行榜、成本提示、应用弹窗，以及本地资源链接、GitHub 链接、BibTeX 和 Research 卡片主图。

有论文源码时，构建后还应运行：

```sh
node scripts/validate-programbench-pro.mjs --paper-dir ../overleaf
```

该模式直接核对当前论文 Table 1 的 126 个显示分数、任务目录的 37 条版本和统计记录、21 个配置的成本与 Pareto 归属、消融及分析数据，以及源数据哈希。普通站点部署仍不需要私有论文文件。

## 待定

- 论文尚未公开：开头与 Research 卡片的 Paper 按钮标为 coming soon（`paperUrl = null`）。arXiv 发布后填入 `src/lib/programbench-pro.ts` 的 `paperUrl`，把 BibTeX 改为 `@article` + `journal = {arXiv preprint arXiv:…}`，并把 Research 卡片的 Paper 链接改为正式地址。
- Research 卡片日期 `publishDate` 暂为 2026-11-26，正式上线前按发布日期调整。
