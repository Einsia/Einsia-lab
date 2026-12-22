/** Verify ProgramBench Pro's data, application images and built page before deployment. */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const repo = fileURLToPath(new URL('../', import.meta.url));
const read = file => fs.readFileSync(path.join(repo, file), 'utf8');
const data = JSON.parse(read('src/data/programbench-pro/benchmark.json'));
const media = JSON.parse(read('src/data/programbench-pro/media.json'));
const pub = path.join(repo, 'public/programbench-pro');
const dist = path.join(repo, 'dist');
const { values } = parseArgs({ options: { 'paper-dir': { type: 'string' } } });
const configKey = c => `${c.model}|${c.effort}`;
const configByKey = new Map(data.configs.map(c => [configKey(c), c]));

// The public aggregate export preserves the paper's precision. Catch accidental
// intermediate rounding even on CI, where private manuscript inputs are absent.
const published = JSON.parse(read('resources/programbench-pro/bench/paper-results.json'));
for (const r of published.configurations) {
  const c = configByKey.get(`${r.display_name}|${r.effort}`);
  assert(c, `Missing paper configuration: ${r.display_name}/${r.effort}`);
  assert(Math.abs(c.overall - r.overall) < 1e-9, `Overall precision changed: ${configKey(c)}`);
  for (const category of data.categories) assert(Math.abs(c.categories[category.id] - r.categories[category.id]) < 1e-9, `Category precision changed: ${configKey(c)}/${category.id}`);
}

// Local authoring check: compare to the actual manuscript tables as well as its
// underlying snapshots. Regular deployment needs only the generated site data.
if (values['paper-dir']) {
  const paper = path.resolve(values['paper-dir']);
  const paperRead = file => fs.readFileSync(path.join(paper, file), 'utf8');
  const paperJson = file => JSON.parse(paperRead(`Tables/data/${file}`));
  for (const [file, hash] of Object.entries(data.sources)) {
    assert.equal(crypto.createHash('sha256').update(paperRead(`Tables/data/${file}`)).digest('hex'), hash, `Stale paper source: ${file}`);
  }
  let checked = 0;
  for (const line of paperRead('Tables/rollout_main_body.tex').split('\n')) {
    const match = line.match(/^\\rolloutIcon\{[^}]+\}([^&]+)& \{\\sffamily (\w+)\}/);
    if (!match) continue;
    const key = `${match[1].trim()}|${match[2]}`;
    const c = configByKey.get(key);
    assert(c, `Missing paper row: ${key}`);
    const expected = line.split('&').slice(2).map(cell => {
      const value = cell.replace(/\\cellcolor\{[^}]*\}/g, '').match(/\d+\.\d+/);
      assert(value, `Unreadable paper cell: ${key}/${cell}`);
      return value[0];
    });
    const actual = [...data.categories.map(k => c.categories[k.id]), c.overall].map(v => v.toFixed(1));
    assert.deepEqual(actual, expected, `Displayed score differs from manuscript: ${key}`);
    checked++;
  }
  assert.equal(checked, data.configs.length);
  const catalog = paperRead('Tables/task_catalog.tex');
  const composition = paperJson('benchmark_composition_20261118.json');
  for (const t of data.tasks) {
    const source = composition.tasks.find(s => s.task === t.id);
    assert(source, `Task missing from paper: ${t.id}`);
    for (const [field, original] of Object.entries({ stars: 'github_stars', codeLines: 'code_lines', episodes: 'episodes', programEpisodes: 'program_episodes', guiEpisodes: 'gui_episodes', frontend: 'frontend', backend: 'backend' })) {
      assert.equal(t[field], source[original], `Task data differs from paper: ${t.id}/${field}`);
    }
    const line = catalog.split('\n').find(l => l.startsWith(`${t.name} ${t.version} &`));
    assert(line, `Task name/version differs from manuscript: ${t.name} ${t.version}`);
    const counts = [...line.matchAll(/\$([\d{},]+)\$/g)].map(m => Number(m[1].replace(/[{},]/g, '')));
    assert.deepEqual(counts, [t.stars, t.codeLines, t.episodes, t.frontend, t.backend], `Task counts differ from manuscript: ${t.id}`);
  }
  const costs = paperJson('score_cost_20261118.json');
  for (const c of data.configs) {
    const publicRow = published.configurations.find(r => `${r.display_name}|${r.effort}` === configKey(c));
    const variant = `${publicRow.model === 'deepseek-v4.1-flash' ? 'deepseek-v4.1-flash-1017' : publicRow.model}--${c.effort}`;
    const source = costs.rows.find(r => r.variant === variant);
    assert.equal(c.costUsd, source.cost_usd_per_task, `Cost differs from paper: ${configKey(c)}`);
    assert.equal(c.pareto, source.pareto, `Pareto membership differs from paper: ${configKey(c)}`);
  }
  const ablation = paperJson('multi_agent_ablation_20261117.json');
  for (const [condition, field] of [['baseline', 'with'], ['ablation', 'without']]) {
    const source = ablation.groups.find(g => g.variant === 'claude-sonnet-5-5--max' && g.condition === condition);
    assert.equal(data.ablation.sonnet[field].overall, source.score_percent);
    for (const category of data.categories) assert.equal(data.ablation.sonnet[field].categories[category.id], source.category_scores[category.id].mean_score_percent);
  }
  assert.equal(data.ablation.opus.without.overall.toFixed(1), '60.3', 'Full-benchmark Opus ablation in paper §3.3');
  // §3.3.2–§3.3.3: action composition and delegation multiples (2026-12-03 analysis).
  const behavior = paperJson('behavior_analysis_20261203/analysis.json');
  assert.equal(data.behavior.models.length, behavior.model_order.length);
  behavior.model_order.forEach((slug, i) => {
    const source = behavior.models[slug];
    const model = data.behavior.models[i];
    assert.equal(model.actions, source.mean_total);
    assert.equal(model.actionsPerMinute, source.mean_actions_per_min);
    assert.equal(model.minutes, source.mean_duration_min);
    ['explore', 'edit', 'test', 'other'].forEach((k, j) => {
      assert.equal(model.shares[k], source.mean_share[j], `Behavior share differs: ${slug}/${k}`);
      assert.equal(model.counts[k], source.mean_count[j], `Behavior count differs: ${slug}/${k}`);
    });
  });
  for (const [key, slug] of [['sonnet', 'claude-sonnet-5-5--max'], ['opus', 'claude-opus-5-5--max']]) {
    const paired = behavior.paired[slug];
    const delegation = data.behavior.delegation[key];
    ['explore', 'edit', 'test', 'other'].forEach((k, j) => assert.equal(delegation.ratios[k], paired.ratio_of_means[j]));
    assert.equal(delegation.ratios.all, paired.base.mean_total / paired.disabled.mean_total);
    const web = paired.by_category['fullstack-web-app'];
    assert.equal(delegation.web.exploreWith, web.base.mean_count[0]);
    assert.equal(delegation.web.exploreWithout, web.disabled.mean_count[0]);
    const terminal = paired.by_category['terminal-tui-app'];
    assert.equal(delegation.terminal.scoreWith, terminal.base.score);
    assert.equal(delegation.terminal.scoreWithout, terminal.disabled.score);
  }
  assert.equal(data.behavior.summary.subagentShare.toFixed(1), '88.2', 'Sonnet subagent share of tool calls in paper §3.3.2');
  assert.equal(data.behavior.delegation.sonnet.exploreShareOfGrowth.toFixed(1), '51.5', 'Exploration share of added work in paper §3.3.3');
  assert.equal(data.behavior.delegation.opus.exploreShareOfGrowth.toFixed(1), '50.1');
  const checkCounts = paperJson('behavior_analysis_20261203/differential_counts.json');
  const checkMeans = prefix => {
    const rows = checkCounts.filter(r => r.id.startsWith(`${prefix}__`));
    const mean = key => rows.reduce((s, r) =>
      s + Object.values(r.roles).reduce((t, role) => t + (role[key] ?? 0), 0), 0) / rows.length;
    return { author: mean('prepare'), execute: mean('self_exec') + mean('differential_exec') };
  };
  const checks = data.behavior.delegation.sonnet.checks;
  const checksWith = checkMeans('claude-sonnet-5-5--max');
  const checksWithout = checkMeans('claude-sonnet-5-5--max--no-subagent');
  const close = (actual, expected, label) => assert(Math.abs(actual - expected) < 1e-9, `${label}: ${actual} != ${expected}`);
  close(checks.authorWith, checksWith.author, 'Check authoring mean');
  close(checks.executeWith, checksWith.execute, 'Check execution mean');
  close(checks.authorRatio, checksWith.author / checksWithout.author, 'Check authoring ratio');
  close(checks.executeRatio, checksWith.execute / checksWithout.execute, 'Check execution ratio');
  assert.equal(checks.authorRatio.toFixed(1), '8.3', 'Check-writing multiple in paper §3.3.3');
  const assessment = paperJson('self_assessment_corrected_20261125.json');
  assert.equal(data.selfAssessment.timeRuns, assessment.time_runs.length);
  assert.equal(data.selfAssessment.medianErrorWithoutClock, assessment.time_summary.no_recent_clock_check.median_error_min);
  assert.equal(data.selfAssessment.earlyStops, assessment.early_stop.normal_end_under6h);
  assert.equal(data.selfAssessment.selfTestRuns, assessment.selftest_summary.n);
  assert.equal(data.selfAssessment.selfTestPassRate, assessment.selftest_summary.mean_percent);
  assert.equal(data.selfAssessment.actualTaskScore, assessment.selftest_summary.mean_hidden_score);
  const human = paperJson('human_validation_20261124/metrics.json');
  assert.equal(data.humanValidation.agreement, 100 * human.verifiers.kimi.all.task_equal_agentic_metrics.agreement);
  assert.equal(data.humanValidation.episodes, human.sample_n);
  assert.equal(data.humanValidation.configurations, human.models);
  assert.equal(data.humanValidation.adjudicatedDisagreements, human.human_review.initial_disagreements);
  console.log(`PASS manuscript parity: ${checked * 6} leaderboard scores, 37 task records, 21 costs, ablation and analysis statistics.`);
}

// The paper snapshot: 37 tasks in 5 categories, 21 configurations of 11 models.
assert.equal(data.tasks.length, 37);
assert.equal(new Set(data.tasks.map(t => t.id)).size, 37, 'Duplicate task ids');
assert.deepEqual(data.categories.map(c => c.tasks), [7, 7, 8, 7, 8]);
assert.equal(data.tasks.reduce((n, t) => n + t.episodes, 0), data.totals.episodes);
assert.equal(data.totals.episodes, 3756);
assert.equal(data.configs.length, 21);
assert.equal(new Set(data.configs.map(c => c.model)).size, 11);
const best = data.configs.reduce((a, b) => (b.overall > a.overall ? b : a));
assert.equal(`${best.model} ${best.effort} ${best.overall.toFixed(1)}`, 'Claude Sonnet 5.5 max 69.1');
for (const c of data.configs) assert(fs.existsSync(path.join(pub, 'logos', `${c.vendor}.svg`)), `Missing logo: ${c.vendor}`);

// One recorded frame per task in three sizes, byte-identical to the manifest.
assert.equal(media.baseUrl, '/programbench-pro/apps/');
assert.deepEqual(Object.keys(media.files).sort(), data.tasks.map(t => t.id).sort());
const expected = new Set();
let bytes = 0;
for (const [id, entry] of Object.entries(media.files)) {
  for (const kind of ['small', 'wire', 'large']) {
    const item = entry[kind];
    const file = path.join(pub, 'apps', item.file);
    const buf = fs.readFileSync(file);
    assert.equal(buf.length, item.bytes, item.file);
    assert.equal(crypto.createHash('sha256').update(buf).digest('hex'), item.sha256, item.file);
    assert.equal(buf.toString('ascii', 0, 4), 'RIFF', item.file);
    assert.equal(buf.toString('ascii', 8, 12), 'WEBP', item.file);
    if (kind !== 'large') assert(item.width <= 720, `${item.file} wider than 720 px`);
    expected.add(item.file);
    bytes += buf.length;
  }
  assert(entry.small.bytes < 80_000, `${id}: card image too large`);
}
const onDisk = fs.readdirSync(path.join(pub, 'apps'), { recursive: true }).filter(f => f.endsWith('.webp'));
assert.deepEqual(new Set(onDisk), expected, 'public/programbench-pro/apps/ differs from media.json');
assert(bytes < 6e6, `Application images total ${(bytes / 1e6).toFixed(2)} MB`);

// The built page: every local asset resolves, the numbers and links are the paper's.
if (fs.existsSync(dist)) {
  const html = read('dist/programbench-pro/index.html');
  const rows = [...html.matchAll(/<tr\b[^>]*\bdata-overall="[^"]+"[^>]*>([\s\S]*?)<\/tr>/g)];
  assert.equal(rows.length, data.configs.length, 'Built leaderboard rows');
  for (const [, row] of rows) {
    const cells = [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g)].map(m => m[1].replace(/<[^>]*>/g, '').trim());
    const c = configByKey.get(`${cells[1]}|${cells[2]}`);
    assert(c, `Unexpected built row: ${cells[1]}/${cells[2]}`);
    assert.deepEqual(cells.slice(3), [c.overall, ...data.categories.map(k => c.categories[k.id])].map(v => v.toFixed(1)), `Stale built leaderboard: ${configKey(c)}`);
    const cost = c.costUsd.toFixed(c.costUsd < 1 ? 2 : 1);
    assert(html.includes(`Score ${c.overall.toFixed(1)} · $${cost} per task`), `Stale cost tooltip: ${configKey(c)}`);
  }
  const details = JSON.parse(html.match(/<script\b[^>]*id="pbp-task-data"[^>]*>([\s\S]*?)<\/script>/)[1]);
  for (const task of data.tasks) for (const [key, value] of Object.entries(task)) assert.deepEqual(details[task.id][key], value, `Stale task dialog: ${task.id}/${key}`);
  const marker = '/programbench-pro/';
  for (const match of html.matchAll(/\b(?:src|href|data-src)="([^"]+)"/g)) {
    const url = match[1];
    if (url.startsWith('/') && url.includes(marker) && !url.endsWith(marker)) {
      const relative = url.slice(url.indexOf(marker) + marker.length).split(/[?#]/)[0];
      if (relative) assert(fs.existsSync(path.join(dist, 'programbench-pro', relative)), `Missing local asset: ${url}`);
    }
  }
  for (const id of Object.keys(media.files)) assert(html.includes(`programbench-pro/apps/${id}.webp`), `Card image missing: ${id}`);
  assert(html.includes('href="https://github.com/Einsia/ProgramBench-Pro"'), 'Project page should link the GitHub release');
  assert(html.includes('href="https://huggingface.co/datasets/Einsia/ProgramBench-Pro"'), 'Project page should link the Hugging Face dataset');
  assert(html.includes('href="https://huggingface.co/datasets/Einsia/ProgramBench-Pro-Trajectories"'), 'Project page should link the Hugging Face trajectories dataset');
  assert(html.includes('href="https://arxiv.org/abs/2612.33947"'), 'Project page should link the arXiv paper');
  assert(/@article\{hong2026programbenchpro,/.test(html), 'Citation entry missing');
  assert(html.includes('arXiv preprint arXiv:2612.33947'), 'Citation should carry the arXiv number');
  assert(html.includes('69.1'), 'Best score missing');
  const research = read('dist/research/index.html');
  assert(research.includes('href="https://arxiv.org/abs/2612.33947"'), 'Research card should link the arXiv paper');
  // Research cards show thumbnails derived from each entry's banner (scripts/build-research-images.mjs).
  const thumbnails = JSON.parse(fs.readFileSync(path.join(dist, 'research/thumbnails/manifest.json'), 'utf8'));
  const card = thumbnails['/programbench-pro/framework.webp'] ?? [];
  assert(card.length && card.some(v => research.includes(v.src)), 'Research card should use the framework figure');
  assert(!fs.existsSync(path.join(dist, 'programbench-pro/paper.pdf')), 'Manuscript leaked into dist/');
}
console.log(`PASS ProgramBench Pro: 37 tasks, 21 configurations, ${Object.keys(media.files).length * 3} application images (${(bytes / 1e6).toFixed(2)} MB).`);
