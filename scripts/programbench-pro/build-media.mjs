/**
 * Build the ProgramBench Pro application images and their manifest.
 *
 * One recorded reference frame per task (resources/programbench-pro/media-selection.json):
 *   public/programbench-pro/apps/<task>.webp        ≤720 px wide, for the hero wall and task cards
 *   public/programbench-pro/apps/<task>-wire.webp   the same frame as violet edge lines (hero "rebuild")
 *   public/programbench-pro/apps/large/<task>.webp  full size, opened from the task catalogue
 *   src/data/programbench-pro/media.json            sizes, bytes and SHA-256 of every file
 *
 * Screenshot sources are read from a local copy of the public release's reference data in
 * .local/programbench-pro/candidates/tasks/<category>/<task>/ (Git-ignored) and checked against
 * the recorded SHA-256. Terminal frames are committed in resources/programbench-pro/terminal-frames/.
 *
 *   node scripts/programbench-pro/build-media.mjs
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { terminalSvg } from './terminal-frame.mjs';

const repo = fileURLToPath(new URL('../../', import.meta.url));
const rel = (...p) => path.join(repo, ...p);
const selection = JSON.parse(fs.readFileSync(rel('resources/programbench-pro/media-selection.json'), 'utf8')).tasks;
const { tasks } = JSON.parse(fs.readFileSync(rel('src/data/programbench-pro/benchmark.json'), 'utf8'));
const outDir = rel('public/programbench-pro/apps');
const SMALL = 720;
const LINE = { r: 180, g: 162, b: 255 };
const PAPER = '#100d1f';

const sha = buf => crypto.createHash('sha256').update(buf).digest('hex');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(path.join(outDir, 'large'), { recursive: true });

const write = (file, buf, info) => {
  fs.writeFileSync(path.join(outDir, file), buf);
  return { file, width: info.width, height: info.height, bytes: buf.length, sha256: sha(buf) };
};

/** Violet edge lines on a dark ground: the frame before it is "rebuilt". */
async function wireframe(png) {
  const { data, info } = await sharp(png).removeAlpha().greyscale().blur(0.55)
    .convolve({ width: 3, height: 3, kernel: [-1, -1, -1, -1, 8, -1, -1, -1, -1] })
    .linear(2.4, -10).raw().toBuffer({ resolveWithObject: true });
  const lines = await sharp({ create: { width: info.width, height: info.height, channels: 3, background: LINE } })
    .joinChannel(data, { raw: { width: info.width, height: info.height, channels: 1 } }).png().toBuffer();
  return sharp({ create: { width: info.width, height: info.height, channels: 3, background: PAPER } })
    .composite([{ input: lines }]).webp({ quality: 68, effort: 6 }).toBuffer({ resolveWithObject: true });
}

const files = {};
for (const task of tasks) {
  const pick = selection[task.id];
  assert(pick, `no frame selected for ${task.id}`);
  let source;
  if (pick.kind === 'terminal') {
    const raw = fs.readFileSync(rel(pick.frame));
    assert.equal(sha(raw), pick.sha256, `terminal frame changed: ${task.id}`);
    source = await sharp(Buffer.from(terminalSvg(JSON.parse(raw), { title: task.name }))).removeAlpha().png().toBuffer();
  } else {
    const file = rel('.local/programbench-pro/candidates/tasks', task.category, task.id, pick.source);
    const raw = fs.readFileSync(file);
    assert.equal(sha(raw), pick.sha256, `screenshot changed: ${task.id}`);
    let img = sharp(raw);
    if (pick.crop) {
      const [left, top, width, height] = pick.crop;
      img = img.extract({ left, top, width, height });
    }
    source = await img.png().toBuffer();
  }
  const meta = await sharp(source).metadata();
  const q = pick.kind === 'terminal' ? { large: 90, small: 84 } : { large: 82, small: 76 };
  const large = await sharp(source).webp({ quality: q.large, effort: 6 }).toBuffer({ resolveWithObject: true });
  const smallPng = await sharp(source).resize({ width: Math.min(SMALL, meta.width) }).png().toBuffer();
  const small = await sharp(smallPng).webp({ quality: q.small, effort: 6 }).toBuffer({ resolveWithObject: true });
  const wire = await wireframe(smallPng);
  files[task.id] = {
    kind: pick.kind,
    small: write(`${task.id}.webp`, small.data, small.info),
    wire: write(`${task.id}-wire.webp`, wire.data, wire.info),
    large: write(`large/${task.id}.webp`, large.data, large.info),
  };
  process.stdout.write('.');
}

const manifest = { baseUrl: '/programbench-pro/apps/', files };
fs.writeFileSync(rel('src/data/programbench-pro/media.json'), JSON.stringify(manifest, null, 1) + '\n');
const sum = key => Object.values(files).reduce((n, f) => n + f[key].bytes, 0);
console.log(`\n${Object.keys(files).length} tasks · small ${(sum('small') / 1e6).toFixed(2)} MB · wire ${(sum('wire') / 1e6).toFixed(2)} MB · large ${(sum('large') / 1e6).toFixed(2)} MB`);
