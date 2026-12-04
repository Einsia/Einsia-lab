/**
 * Build src/data/programbench-pro/benchmark.json for the ProgramBench Pro page.
 *
 * Every number is one the paper reports (Table 1, Figures 3 and 5, Appendix
 * Table 6) or the public benchmark catalogue. Inputs:
 *   resources/programbench-pro/bench/tasks.md            public task catalogue (interfaces)
 *   resources/programbench-pro/bench/paper-results.json  public model names and aggregate cross-check
 *   .local/programbench-pro/paper/*.json                 paper data snapshots (Git-ignored: they
 *                                                         carry internal cluster paths)
 * The generated JSON is committed, so a site build never needs the paper sources.
 *
 *   node scripts/programbench-pro/build-data.mjs --paper-data ../overleaf/Tables/data
 * Omit --paper-data to use the private local snapshots. Only selected aggregates are exported.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { createHash } from 'node:crypto';

const repo = fileURLToPath(new URL('../../', import.meta.url));
const read = file => fs.readFileSync(path.join(repo, file), 'utf8');
const json = file => JSON.parse(read(file));
const out = path.join(repo, 'src/data/programbench-pro/benchmark.json');
const { values } = parseArgs({ options: { 'paper-data': { type: 'string' } } });
const paperData = values['paper-data'] ? path.resolve(values['paper-data']) : path.join(repo, '.local/programbench-pro/paper');
const sources = {};
const paperJson = file => {
  const bytes = fs.readFileSync(path.join(paperData, file));
  sources[file] = createHash('sha256').update(bytes).digest('hex');
  return JSON.parse(bytes);
};

const results = json('resources/programbench-pro/bench/paper-results.json');
const formal = paperJson('formal_rollout_20261118.json');
const composition = paperJson('benchmark_composition_20261118.json');
const scoreCost = paperJson('score_cost_20261118.json');
const ablation = paperJson('multi_agent_ablation_20261117.json');
const assessment = paperJson('self_assessment_corrected_20261125.json');
const human = paperJson('human_validation_20261124/metrics.json');
// Paper §3.3.2–§3.3.3: action composition and the multi-agent ablation, counted over the
// main agent and every subagent of the four max-effort leaders (2026-12-03 analysis).
const behavior = paperJson('behavior_analysis_20261203/analysis.json');
// Per-trial test roles: preparing checks, running self-tests, running differential tests.
const checkCounts = paperJson('behavior_analysis_20261203/differential_counts.json');
const catalogue = read('resources/programbench-pro/bench/tasks.md');

const categories = [
  { id: 'fullstack-web-app', label: 'Full-stack web', short: 'Web' },
  { id: 'browser-frontend-app', label: 'Browser front-end', short: 'Browser' },
  { id: 'desktop-document-app', label: 'Desktop document', short: 'Document' },
  { id: 'desktop-media-app', label: 'Desktop media', short: 'Media' },
  { id: 'terminal-tui-app', label: 'Terminal TUI', short: 'Terminal' },
];

// The catalogue's section blurbs and per-task interface lists.
const blurbs = {};
const interfaces = {};
let section = null;
for (const line of catalogue.split('\n')) {
  const heading = line.match(/^### .*\(`([a-z-]+)`, \d+ tasks\)/);
  if (heading) { section = heading[1]; continue; }
  if (section && !blurbs[section] && line.trim() && !line.startsWith('|')) blurbs[section] = line.trim();
  const row = line.match(/^\| \[([a-z]+)\]\([^)]*\) \| ([^|]+) \| ([^|]+) \|/);
  if (row) interfaces[row[1]] = row[3].trim().split('; ').map(s => s.trim());
}
assert.equal(Object.keys(blurbs).length, 5, 'category blurbs');

const tasks = composition.tasks.map(t => ({
  id: t.task,
  name: t.software_name,
  version: t.reference_version,
  category: t.category,
  repository: t.github_repository ?? t.upstream_repository,
  stars: t.github_stars,
  codeLines: t.code_lines,
  episodes: t.episodes,
  programEpisodes: t.program_episodes,
  guiEpisodes: t.gui_episodes,
  frontend: t.frontend,
  backend: t.backend,
  interfaces: interfaces[t.task],
}));
assert.equal(tasks.length, 37);
for (const t of tasks) assert(t.interfaces?.length, `interfaces for ${t.id}`);
// IT-Tools' release tag carries a commit suffix; the paper prints the date only.
for (const t of tasks) if (t.id === 'ittools') t.version = t.version.replace(/-[0-9a-f]{7}$/, '');
const order = Object.fromEntries(categories.map((c, i) => [c.id, i]));
tasks.sort((a, b) => order[a.category] - order[b.category] || a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));

const totals = composition.aggregation.totals;
assert.equal(tasks.reduce((n, t) => n + t.episodes, 0), totals.episodes);
assert.equal(tasks.reduce((n, t) => n + t.frontend, 0), totals.frontend);
assert.equal(tasks.reduce((n, t) => n + t.backend, 0), totals.backend);

const vendor = model => model.startsWith('claude') ? 'claude'
  : model.startsWith('gpt') ? 'openai'
  : model.startsWith('deepseek') ? 'deepseek'
  : model.startsWith('doubao') ? 'doubao'
  : model.startsWith('glm') ? 'glm'
  : model.startsWith('hy') ? 'hunyuan'
  : model.startsWith('kimi') ? 'kimi'
  : model.startsWith('qwen') ? 'qwen' : null;

const costByVariant = Object.fromEntries(scoreCost.rows.map(r => [r.variant, r]));
const formalByVariant = Object.fromEntries(formal.groups.map(g => [g.variant, g]));
const variantOf = c => `${c.model === 'deepseek-v4.1-flash' ? 'deepseek-v4.1-flash-1017' : c.model}--${c.effort}`;
const displayByVariant = Object.fromEntries(results.configurations.map(c => [variantOf(c), c.display_name]));
const configs = results.configurations.map(c => {
  const variant = variantOf(c);
  const cost = costByVariant[variant];
  const score = formalByVariant[variant];
  assert(score, `paper score for ${variant}`);
  assert(cost, `cost row for ${variant}`);
  assert(Math.abs(cost.score_pct - score.bench_pct) < 1e-9, `cost/score mismatch for ${variant}`);
  assert(Math.abs(c.overall - score.bench_pct) < 1e-9, `public/paper score mismatch for ${variant}`);
  for (const k of categories) assert(Math.abs(c.categories[k.id] - score.categories[k.id].mean_pct) < 1e-9, `public/paper category mismatch for ${variant}/${k.id}`);
  return {
    model: c.display_name,
    vendor: vendor(c.model),
    effort: c.effort,
    // Keep the paper's full precision: rounding here and again in the UI changes displayed scores.
    overall: score.bench_pct,
    categories: Object.fromEntries(categories.map(k => [k.id, score.categories[k.id].mean_pct])),
    costUsd: cost.cost_usd_per_task,
    // recorded: audited model cost; token-price: usage × list price; official-price: provider
    // price estimate, which may undercount when usage records are incomplete.
    costBasis: { 'audited recorded model cost': 'recorded', 'token-price estimate': 'token-price', 'official-price estimate': 'official-price' }[cost.cost_basis],
    pareto: cost.pareto,
  };
});
assert.equal(configs.length, 21);
for (const c of configs) assert(c.vendor && c.costBasis, `vendor and cost basis for ${c.model}`);

const sonnet = Object.fromEntries(ablation.groups.filter(g => g.variant === 'claude-sonnet-5-5--max').map(g => [g.condition, {
  overall: g.score_percent,
  categories: Object.fromEntries(categories.map(k => [k.id, g.category_scores[k.id].mean_score_percent])),
}]));
assert.equal(sonnet.baseline.overall, formalByVariant['claude-sonnet-5-5--max'].bench_pct);
// The paper's Opus panel combines 24 reruns with 13 unchanged formal tasks.
const opus = ablation.rows.filter(r => r.variant === 'claude-opus-5-5--max');
assert.equal(opus.length + ablation.opus_reused_formal_tasks.length, formal.task_count);
const opusWithout = 100 * (
  opus.reduce((s, r) => s + (r.ablation_rule_zero ? 0 : r.ablation_score.passed / r.ablation_score.total), 0)
  + ablation.opus_reused_formal_tasks.reduce((s, r) => s + r.workflow_passed / r.workflow_total, 0)
) / formal.task_count;

// Paper §3.3.2: per-task action counts and within-task shares for the four max-effort leaders.
const behaviorModels = behavior.model_order.map(slug => {
  const b = behavior.models[slug];
  assert(b, `behavior model ${slug}`);
  const model = displayByVariant[slug];
  assert(model, `display name for ${slug}`);
  const [explore, edit, test, other] = b.mean_count;
  const [se, sed, st, so] = b.mean_share;
  return {
    model,
    actions: b.mean_total,
    actionsPerMinute: b.mean_actions_per_min,
    minutes: b.mean_duration_min,
    shares: { explore: se, edit: sed, test: st, other: so },
    counts: { explore, edit, test, other },
  };
});
assert.equal(behaviorModels.length, 4);
const shareRange = key => {
  // Sum the shares as the paper prints them (one decimal), so the combined range lands on
  // the reported 57.9–60.5% rather than drifting to 60.6 through unrounded components.
  const rounded = v => Number(v.toFixed(1));
  const values = behaviorModels.map(m => key === 'exploreTest'
    ? rounded(m.shares.explore) + rounded(m.shares.test)
    : rounded(m.shares[key]));
  return [Math.min(...values), Math.max(...values)];
};
const exploreTestToEdit = behaviorModels.map(m => (m.shares.explore + m.shares.test) / m.shares.edit);
const rates = behaviorModels.map(m => m.actionsPerMinute).sort((a, b) => a - b);
assert.equal(behaviorModels.find(m => m.actionsPerMinute === rates.at(-1)).model, 'Claude Sonnet 5.5');
const minutes = behaviorModels.map(m => m.minutes);
const countCorrelations = Object.values(behavior.count_correlations).map(c => c.rho);
const withinModelTest = behavior.correlation_decomposition.Test;

// Paper §3.3.3: what delegation adds, with and without subagents under the same budget.
const delegationOf = slug => {
  const p = behavior.paired[slug];
  assert(p, `paired delegation run for ${slug}`);
  const [explore, edit, test, other] = p.ratio_of_means;
  const category = id => {
    const c = p.by_category[id];
    return {
      exploreWith: c.base.mean_count[0],
      exploreWithout: c.disabled.mean_count[0],
      exploreRatio: c.base.mean_count[0] / c.disabled.mean_count[0],
      scoreWith: c.base.score,
      scoreWithout: c.disabled.score,
    };
  };
  return {
    model: displayByVariant[slug],
    ratios: { explore, edit, test, other, all: p.base.mean_total / p.disabled.mean_total },
    // Share of the run's tool calls performed by subagents; the paper reports 88.2% for Sonnet.
    subagentShare: 100 * p.sub_mean.reduce((a, b) => a + b, 0) / p.base.mean_total,
    // Exploration's share of the added substantive work; the paper reports about half.
    exploreShareOfGrowth: 100 * (p.base.mean_count[0] - p.disabled.mean_count[0]) /
      [0, 1, 2].reduce((s, i) => s + p.base.mean_count[i] - p.disabled.mean_count[i], 0),
    web: category('fullstack-web-app'),
    terminal: category('terminal-tui-app'),
  };
};

// Paper §3.3.3: the added verification work lands mainly on writing new checks.
const checkTotals = prefix => {
  const rows = checkCounts.filter(r => r.id.startsWith(`${prefix}__`));
  assert.equal(rows.length, formal.task_count, `check counts for ${prefix}`);
  const total = key => rows.reduce((s, r) =>
    s + Object.values(r.roles).reduce((t, role) => t + (role[key] ?? 0), 0), 0);
  return {
    author: total('prepare') / rows.length,
    execute: (total('self_exec') + total('differential_exec')) / rows.length,
  };
};
const sonnetChecks = {
  with: checkTotals('claude-sonnet-5-5--max'),
  without: checkTotals('claude-sonnet-5-5--max--no-subagent'),
};

const data = {
  snapshot: formal.snapshot_beijing.slice(0, 10),
  analysisUpdated: assessment.date,
  sources,
  totals: {
    tasks: tasks.length,
    categories: categories.length,
    episodes: totals.episodes,
    frontend: totals.frontend,
    backend: totals.backend,
    stars: totals.github_stars,
    codeLines: totals.code_lines,
    models: new Set(formal.groups.map(g => g.model)).size,
    configurations: formal.variant_count,
    runs: formal.trials.length,
    hours: results.agent_time_budget_seconds / 3600,
  },
  categories: categories.map(c => ({ ...c, tasks: tasks.filter(t => t.category === c.id).length, blurb: blurbs[c.id] })),
  tasks,
  configs,
  // Figure 5: subagents disabled under the same budget. Opus's panel combines reruns with
  // reused formal runs, so only its overall scores (paper §3.3) are shown.
  ablation: {
    sonnet: { with: sonnet.baseline, without: sonnet.ablation },
    opus: { with: { overall: formalByVariant['claude-opus-5-5--max'].bench_pct }, without: { overall: opusWithout } },
  },
  // Figures 6 and 7: action composition (§3.3.2) and what delegation adds (§3.3.3).
  behavior: {
    models: behaviorModels,
    summary: {
      editShare: shareRange('edit'),
      exploreTestShare: shareRange('exploreTest'),
      exploreTestToEdit: [Math.min(...exploreTestToEdit), Math.max(...exploreTestToEdit)],
      actionRate: { top: rates.at(-1), rest: [rates[0], rates.at(-2)] },
      minutes: [Math.min(...minutes), Math.max(...minutes)],
      countCorrelation: [Math.min(...countCorrelations), Math.max(...countCorrelations)],
      withinModelTest: {
        rho: withinModelTest.across_tasks_within_model,
        low: withinModelTest.across_tasks_ci[0],
        high: withinModelTest.across_tasks_ci[1],
      },
      subagentShare: delegationOf('claude-sonnet-5-5--max').subagentShare,
    },
    delegation: {
      sonnet: {
        ...delegationOf('claude-sonnet-5-5--max'),
        checks: {
          authorWith: sonnetChecks.with.author,
          authorWithout: sonnetChecks.without.author,
          authorRatio: sonnetChecks.with.author / sonnetChecks.without.author,
          executeWith: sonnetChecks.with.execute,
          executeWithout: sonnetChecks.without.execute,
          executeRatio: sonnetChecks.with.execute / sonnetChecks.without.execute,
        },
      },
      opus: delegationOf('claude-opus-5-5--max'),
    },
  },
  selfAssessment: {
    timeRuns: assessment.time_runs.length,
    medianErrorWithoutClock: assessment.time_summary.no_recent_clock_check.median_error_min,
    earlyStops: assessment.early_stop.normal_end_under6h,
    selfTestRuns: assessment.selftest_summary.n,
    selfTestPassRate: assessment.selftest_summary.mean_percent,
    actualTaskScore: assessment.selftest_summary.mean_hidden_score,
  },
  humanValidation: {
    episodes: human.sample_n,
    configurations: human.models,
    agreement: 100 * human.verifiers.kimi.all.task_equal_agentic_metrics.agreement,
    adjudicatedDisagreements: human.human_review.initial_disagreements,
  },
};

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(data, null, 1) + '\n');
console.log(`wrote ${path.relative(repo, out)}: ${tasks.length} tasks, ${configs.length} configurations`);
