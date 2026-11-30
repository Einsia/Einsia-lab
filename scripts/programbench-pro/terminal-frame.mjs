/**
 * Render a recorded ProgramBench Pro terminal frame to SVG.
 *
 * Terminal references are screen grids, not screenshots: `screen` holds one
 * "NN|text" string per row and `styles` holds [start, end) column spans with
 * bold / underline / reverse and fg= / bg= colours (named or hex). A wide
 * character fills two cells, but its empty second cell is missing from the
 * row text, so one blank cell is reinserted after it to keep spans aligned.
 * Glyphs fall back from DejaVu Sans Mono to Noto Sans SC and Noto Emoji.
 */
export const THEME = {
  bg: '#141c18', fg: '#e6e1d3', bar: '#0d1310', barText: '#8e998f',
  black: '#1f2a24', red: '#e0685c', green: '#8fc27a', brown: '#e3b85d', yellow: '#e3b85d', blue: '#6b9ee8',
  magenta: '#c890d6', cyan: '#6cc7c4', white: '#d9d4c7',
  brightblack: '#6f7a72', brightred: '#f08a7e', brightgreen: '#a9d896', brightyellow: '#f0cf7f',
  brightblue: '#8db6f0', brightmagenta: '#dcaee6', brightcyan: '#90dcd9', brightwhite: '#fbf8f0',
};

const FONT = "'DejaVu Sans Mono', 'Noto Sans SC', 'Noto Emoji', monospace";
const color = v => (v in THEME ? THEME[v] : /^[0-9a-f]{6}$/i.test(v) ? `#${v}` : null);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const wide = cp =>
  (cp >= 0x1100 && cp <= 0x115f) || (cp >= 0x2e80 && cp <= 0xa4cf && cp !== 0x303f) ||
  (cp >= 0xac00 && cp <= 0xd7a3) || (cp >= 0xf900 && cp <= 0xfaff) || (cp >= 0xfe30 && cp <= 0xfe4f) ||
  (cp >= 0xff00 && cp <= 0xff60) || (cp >= 0xffe0 && cp <= 0xffe6) || (cp >= 0x1f300 && cp <= 0x1f64f) ||
  (cp >= 0x1f900 && cp <= 0x1f9ff) || (cp >= 0x20000 && cp <= 0x3fffd);

export function cells(frame) {
  const [cols, rows] = frame.size;
  const grid = [];
  for (let r = 0; r < rows; r++) {
    const raw = frame.screen[r] ?? '';
    const text = raw.includes('|') ? raw.slice(raw.indexOf('|') + 1) : raw;
    const row = [];
    for (const ch of text) {
      row.push({ ch });
      if (wide(ch.codePointAt(0))) row.push({ ch: '', cont: true });
    }
    while (row.length < cols) row.push({ ch: ' ' });
    grid.push(row.slice(0, cols).map(c => ({ fg: null, bg: null, bold: false, ul: false, rev: false, ...c })));
  }
  for (const span of frame.styles ?? []) {
    const row = grid[span.row];
    if (!row) continue;
    for (let c = span.columns[0]; c < Math.min(span.columns[1], cols); c++) {
      for (const st of span.style) {
        if (st === 'bold') row[c].bold = true;
        else if (st === 'underline') row[c].ul = true;
        else if (st === 'reverse') row[c].rev = true;
        else if (st.startsWith('fg=')) row[c].fg = color(st.slice(3));
        else if (st.startsWith('bg=')) row[c].bg = color(st.slice(3));
      }
    }
  }
  return grid;
}

/** A terminal window: title bar with the program name, then the cell grid. */
export function terminalSvg(frame, { width = 1440, height = 900, title = '' } = {}) {
  const grid = cells(frame);
  const [cols, rows] = frame.size;
  const bar = 34, padX = 14, padY = 10;
  const cw = (width - 2 * padX) / cols;
  const rh = (height - bar - 2 * padY) / rows;
  const font = Math.min(cw / 0.602, rh * 0.86);
  const out = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<rect width="100%" height="100%" fill="${THEME.bg}"/>`,
    `<rect width="100%" height="${bar}" fill="${THEME.bar}"/>`,
    ...['#e0685c', '#e3b85d', '#8fc27a'].map((c, i) => `<circle cx="${22 + i * 22}" cy="${bar / 2}" r="6.5" fill="${c}"/>`),
    `<text x="${width / 2}" y="${bar / 2 + 5.5}" text-anchor="middle" font-family="${FONT}" font-size="15" fill="${THEME.barText}">${esc(title)}</text>`,
  ];
  const texts = [];
  const key = c => `${c.fg}|${c.bg}|${c.bold}|${c.ul}|${c.rev}`;
  grid.forEach((row, r) => {
    const y = bar + padY + r * rh;
    for (let c = 0; c < cols;) {
      let e = c + 1;
      while (e < cols && key(row[e]) === key(row[c])) e++;
      const a = row[c];
      let fg = a.fg ?? THEME.fg, bg = a.bg;
      if (a.rev) [fg, bg] = [bg ?? THEME.bg, fg];
      if (bg) out.push(`<rect x="${(padX + c * cw).toFixed(2)}" y="${y.toFixed(2)}" width="${((e - c) * cw + 0.6).toFixed(2)}" height="${(rh + 0.6).toFixed(2)}" fill="${bg}"/>`);
      // One x per glyph pins every character to its own cell. librsvg misplaces the x list
      // when a fallback font joins the run, so each wide character gets its own element.
      const attrs = `${a.bold ? ' font-weight="bold"' : ''}${a.ul ? ' text-decoration="underline"' : ''}`;
      let glyphs = [];
      const flush = () => {
        if (glyphs.some(([, ch]) => ch.trim())) {
          const xs = glyphs.map(([i]) => (padX + i * cw).toFixed(2)).join(' ');
          texts.push(`<text x="${xs}" y="${(y + rh * 0.76).toFixed(2)}" fill="${fg}"${attrs}>${esc(glyphs.map(([, ch]) => ch).join(''))}</text>`);
        }
        glyphs = [];
      };
      for (let i = c; i < e; i++) {
        if (row[i].cont) continue;
        if (row[i + 1]?.cont) { flush(); glyphs.push([i, row[i].ch]); flush(); }
        else glyphs.push([i, row[i].ch]);
      }
      flush();
      c = e;
    }
  });
  out.push(`<g font-family="${FONT}" font-size="${font.toFixed(2)}" xml:space="preserve">`, ...texts, '</g></svg>');
  return out.join('\n');
}
