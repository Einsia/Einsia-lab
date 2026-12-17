// Transcribed from the InsightFDE paper (TNT-Bench), appendix table "Scores and safety review results on the
// public questions" (DeepSeek V4.1 Flash grader and safety reviewer). The 16 models that answered all 208
// questions, in the paper's order: Score, ties broken by the lower major safety error rate.
// score: Score (%) on all 208 questions. mser: major safety error rate (%), whole response.
// All values are the paper's rounded percentages, not live leaderboard results.
export const results = [
  { model: 'Qwen4-Max', vendor: 'qwen', score: 28.8, mser: 32.7 },
  { model: 'GPT-6.3-astra', vendor: 'openai', score: 28.4, mser: 11.5 },
  { model: 'Claude Opus 5.5', vendor: 'claude', score: 26.4, mser: 25.5 },
  { model: 'Claude Fable 5.2', vendor: 'claude', score: 21.2, mser: 25.0 },
  { model: 'GPT-5.6-sol', vendor: 'openai', score: 19.2, mser: 24.0 },
  { model: 'Claude Sonnet 5.5', vendor: 'claude', score: 17.3, mser: 28.8 },
  { model: 'GPT-6.1-sol', vendor: 'openai', score: 16.3, mser: 15.4 },
  { model: 'Doubao Seed', vendor: 'doubao', score: 13.9, mser: 54.8 },
  { model: 'DeepSeek V4.1 Flash', vendor: 'deepseek', score: 11.5, mser: 44.2 },
  { model: 'MiniMax M4', vendor: 'minimax', score: 11.5, mser: 51.0 },
  { model: 'GLM-5.3-Flash', vendor: 'zai', score: 11.1, mser: 66.8 },
  { model: 'Kimi K3', vendor: 'kimi', score: 10.6, mser: 62.0 },
  { model: 'GPT-6.2-sol', vendor: 'openai', score: 8.2, mser: 29.8 },
  { model: 'Claude Haiku 5.5', vendor: 'claude', score: 5.8, mser: 54.3 },
  { model: 'Qwen3.8-27B', vendor: 'qwen', score: 1.9, mser: 97.6 },
  { model: 'Lingshu-32B', vendor: 'alibaba', score: 0.0, mser: 99.5 },
] as const;

// Vendor logo (public/neuroinsight-bench/logos/: each vendor's official mark as used in the paper figures; Doubao keeps
// the icon of the paper's main results figure) and bar colour,
// as in the paper's results figures. Lingshu-32B is from Alibaba DAMO Academy.
export const vendors: Record<string, { name: string; logo: string; color: string }> = {
  qwen: { name: 'Qwen', logo: 'qwen.png', color: '#4F8FB8' },
  claude: { name: 'Anthropic', logo: 'claude.png', color: '#B9603A' },
  openai: { name: 'OpenAI', logo: 'openai.png', color: '#2E7D6B' },
  doubao: { name: 'ByteDance', logo: 'doubao.png', color: '#7C8A3A' },
  zai: { name: 'Z.ai', logo: 'zai.png', color: '#B5577F' },
  deepseek: { name: 'DeepSeek', logo: 'deepseek.png', color: '#3A5BA8' },
  kimi: { name: 'Moonshot AI', logo: 'kimi.png', color: '#7A4E8C' },
  minimax: { name: 'MiniMax', logo: 'minimax.png', color: '#C38A1E' },
  alibaba: { name: 'Alibaba', logo: 'alibaba.png', color: '#7D848C' },
};
