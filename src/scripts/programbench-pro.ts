/** ProgramBench Pro page behaviour: hero motion, leaderboard, task catalogue, citation. */

/**
 * The hero wall moves only while it is on screen, the tab is visible and the
 * reader has not asked for reduced motion.
 */
export function initHero() {
  const hero = document.querySelector<HTMLElement>('.pbp-hero');
  if (!hero) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = true;
  const refresh = () => {
    const moving = !reduced.matches && visible && !document.hidden;
    hero.classList.toggle('is-paused', !moving);
  };
  reduced.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); }).observe(hero);
  refresh();
}

/** View toggle (best per model / all configurations) and column sorting; ranks follow the visible rows. */
export function initLeaderboard() {
  const board = document.querySelector<HTMLElement>('.pbp-lb');
  const body = board?.querySelector('tbody');
  if (!board || !body) return;
  const rows = [...body.querySelectorAll<HTMLTableRowElement>('tr')];
  const headers = [...board.querySelectorAll<HTMLElement>('th')];
  let key = 'overall';
  const render = () => {
    const sorted = [...rows].sort((a, b) => Number(b.dataset[camel(key)]) - Number(a.dataset[camel(key)]) || Number(b.dataset.overall) - Number(a.dataset.overall));
    body.append(...sorted);
    let rank = 0;
    for (const row of sorted) {
      const shown = board.dataset.view === 'all' || row.hasAttribute('data-best');
      if (shown) row.querySelector('.pbp-lb-rank')!.textContent = String(++rank);
    }
    for (const th of headers) {
      const button = th.querySelector<HTMLButtonElement>('[data-sort-key]');
      if (button?.dataset.sortKey === key) th.setAttribute('aria-sort', 'descending');
      else th.removeAttribute('aria-sort');
    }
  };
  board.querySelectorAll<HTMLButtonElement>('[data-view-set]').forEach(button => button.addEventListener('click', () => {
    board.dataset.view = button.dataset.viewSet!;
    board.querySelectorAll('[data-view-set]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    render();
  }));
  board.querySelectorAll<HTMLButtonElement>('[data-sort-key]').forEach(button => button.addEventListener('click', () => {
    key = button.dataset.sortKey!;
    render();
  }));
  render();
}
const camel = (s: string) => s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

/** Score–cost points: a small tooltip on hover and keyboard focus (title text remains the fallback). */
export function initScoreCost() {
  const plot = document.querySelector<HTMLElement>('.pbp-sc-plot');
  const tip = plot?.querySelector<HTMLElement>('.pbp-sc-tip');
  const guide = plot?.querySelector<SVGGElement>('.pbp-sc-guide');
  if (!plot || !tip || !guide) return;
  const [gx, gy] = ['x', 'y'].map(k => guide.querySelector<SVGLineElement>(`[data-guide="${k}"]`)!);
  const axis = plot.querySelector<SVGLineElement>('.pbp-sc-grid line.is-axis')!;
  const set = (line: SVGLineElement, a: Record<string, string>) => Object.entries(a).forEach(([k, v]) => line.setAttribute(k, v));
  const gap = 12;
  // The readout sits above the point, or below it when the plot's top edge is too close,
  // and never past the plot's left or right edge.
  const show = (point: SVGGElement) => {
    const { x, y } = point.dataset;
    const [x0, y0] = [axis.getAttribute('x1')!, axis.getAttribute('y1')!];
    set(gx, { x1: x!, x2: x!, y1: y!, y2: y0 });
    set(gy, { x1: x0, x2: x!, y1: y!, y2: y! });
    guide.classList.add('is-on');
    tip.textContent = point.dataset.tip ?? '';
    tip.hidden = false;
    const box = point.getBoundingClientRect();
    const frame = plot.getBoundingClientRect();
    const cx = box.left + box.width / 2 - frame.left + plot.scrollLeft;
    const [tw, th] = [tip.offsetWidth, tip.offsetHeight];
    let top = box.top - frame.top - gap - th;
    if (top < gap) top = box.bottom - frame.top + gap;
    const left = Math.min(Math.max(cx - tw / 2, plot.scrollLeft + gap), plot.scrollLeft + plot.clientWidth - tw - gap);
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  };
  const hide = () => { tip.hidden = true; guide.classList.remove('is-on'); };
  plot.querySelectorAll<SVGGElement>('.pbp-sc-point').forEach(point => {
    point.querySelector('title')?.remove();
    point.addEventListener('mouseenter', () => show(point));
    point.addEventListener('focus', () => show(point));
    point.addEventListener('mouseleave', hide);
    point.addEventListener('blur', hide);
  });
}

type TaskDetail = {
  id: string; name: string; version: string; categoryLabel: string; color: string; repository: string;
  stars: number; codeLines: number; episodes: number; programEpisodes: number; guiEpisodes: number;
  frontend: number; backend: number; interfaces: string[]; large: string; size: { width: number; height: number };
};

/** Category filter and the application dialog. */
export function initCatalog() {
  const root = document.querySelector<HTMLElement>('.pbp-cat');
  const dialog = root?.querySelector<HTMLDialogElement>('.pbp-dialog');
  const dataEl = document.getElementById('pbp-task-data');
  if (!root || !dialog || !dataEl) return;
  const tasks: Record<string, TaskDetail> = JSON.parse(dataEl.textContent || '{}');
  const n = (v: number) => v.toLocaleString('en-US');

  root.querySelectorAll<HTMLButtonElement>('[data-filter-set]').forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filterSet!;
    root.querySelectorAll('[data-filter-set]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    root.querySelectorAll<HTMLElement>('.pbp-cards > li').forEach(li => { li.hidden = filter !== 'all' && li.dataset.category !== filter; });
    root.querySelector<HTMLElement>('.pbp-cat-blurb')!.hidden = filter === 'all';
    root.querySelectorAll<HTMLElement>('[data-blurb]').forEach(p => { p.hidden = p.dataset.blurb !== filter; });
  }));

  const field = (name: string) => dialog.querySelector<HTMLElement>(`[data-field="${name}"]`)!;
  let opener: HTMLElement | null = null;
  root.querySelectorAll<HTMLButtonElement>('[data-task]').forEach(card => card.addEventListener('click', () => {
    const t = tasks[card.dataset.task!];
    if (!t) return;
    opener = card;
    dialog.style.setProperty('--c', t.color);
    const img = dialog.querySelector<HTMLImageElement>('.pbp-dialog-shot img')!;
    img.src = t.large;
    img.width = t.size.width;
    img.height = t.size.height;
    img.alt = `${t.name} ${t.version}, a recorded reference frame`;
    field('categoryLabel').textContent = t.categoryLabel;
    field('name').textContent = t.name;
    field('version').textContent = t.version;
    field('episodes').textContent = n(t.episodes);
    field('split').textContent = `${n(t.programEpisodes)} program · ${n(t.guiEpisodes)} GUI`;
    field('checkpoints').textContent = n(t.frontend + t.backend);
    field('points').textContent = `${n(t.frontend)} frontend · ${n(t.backend)} backend`;
    field('stars').textContent = n(t.stars);
    field('codeLines').textContent = n(t.codeLines);
    field('interfaces').replaceChildren(...t.interfaces.map(text => Object.assign(document.createElement('li'), { textContent: text })));
    field('repository').setAttribute('href', t.repository);
    dialog.showModal();
  }));
  dialog.addEventListener('click', event => {
    if (event.target === dialog || (event.target as HTMLElement).closest('[data-close]')) dialog.close();
  });
  dialog.addEventListener('close', () => opener?.focus());
}

/** Copy BibTeX; the button appears only where the Clipboard API is available. */
export function initCopy() {
  const button = document.querySelector<HTMLButtonElement>('[data-copy]');
  const code = document.getElementById('pbp-bibtex');
  if (!button || !code || !navigator.clipboard) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent ?? '');
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Copy failed';
    }
    window.setTimeout(() => { button.textContent = 'Copy'; }, 1800);
  });
}
