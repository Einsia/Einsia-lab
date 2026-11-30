/** ProgramBench Pro page behaviour: hero motion, leaderboard, task catalogue, citation. */

/**
 * The hero wall moves only while it is on screen, the tab is visible, the reader
 * has not asked for reduced motion and has not pressed Pause.
 */
export function initHero() {
  const hero = document.querySelector<HTMLElement>('.pbp-hero');
  const button = hero?.querySelector<HTMLButtonElement>('[data-motion]');
  if (!hero || !button) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let wanted = !reduced.matches;
  let visible = true;
  const refresh = () => {
    const moving = wanted && visible && !document.hidden;
    hero.classList.toggle('is-paused', !moving);
    button.textContent = wanted ? 'Pause' : 'Play';
    button.setAttribute('aria-pressed', String(wanted));
    button.setAttribute('aria-label', wanted ? 'Pause background animation' : 'Play background animation');
  };
  button.addEventListener('click', () => { wanted = !wanted; refresh(); });
  reduced.addEventListener('change', () => { wanted = !reduced.matches; refresh(); });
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
  if (!plot || !tip) return;
  const show = (point: SVGGElement) => {
    const box = point.getBoundingClientRect();
    const frame = plot.getBoundingClientRect();
    tip.textContent = point.dataset.tip ?? '';
    tip.style.left = `${box.left + box.width / 2 - frame.left}px`;
    tip.style.top = `${box.top - frame.top}px`;
    tip.hidden = false;
  };
  plot.querySelectorAll<SVGGElement>('.pbp-sc-point').forEach(point => {
    point.querySelector('title')?.remove();
    point.addEventListener('mouseenter', () => show(point));
    point.addEventListener('focus', () => show(point));
    point.addEventListener('mouseleave', () => { tip.hidden = true; });
    point.addEventListener('blur', () => { tip.hidden = true; });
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

/**
 * The episode diagram plays once each time it scrolls into view: steps light up
 * left to right, then each row shows its verdict. Reduced motion shows the end state.
 */
export function initEpisode() {
  const root = document.querySelector<HTMLElement>('[data-episode]');
  if (!root) return;
  const rows = [...root.querySelectorAll<HTMLElement>('.pbp-episode-row')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const steps = (row: HTMLElement) => [...row.querySelectorAll<HTMLElement>('.pbp-episode-steps li')];
  const finish = () => rows.forEach(row => {
    steps(row).forEach(li => li.classList.add('is-done'));
    row.querySelector<HTMLElement>('.pbp-episode-steps')!.style.setProperty('--progress', '1');
    row.classList.add('is-finished');
  });
  if (reduced) { finish(); return; }
  let timer = 0;
  const play = () => {
    window.clearInterval(timer);
    rows.forEach(row => {
      row.classList.remove('is-finished');
      steps(row).forEach(li => li.classList.remove('is-done'));
      row.querySelector<HTMLElement>('.pbp-episode-steps')!.style.setProperty('--progress', '0');
    });
    const count = steps(rows[0]).length;
    let i = 0;
    timer = window.setInterval(() => {
      rows.forEach(row => {
        const list = steps(row);
        list[i]?.classList.add('is-done');
        row.querySelector<HTMLElement>('.pbp-episode-steps')!.style.setProperty('--progress', String((i + 1) / count));
      });
      if (++i >= count) {
        window.clearInterval(timer);
        window.setTimeout(() => rows.forEach(row => row.classList.add('is-finished')), 350);
      }
    }, 420);
  };
  new IntersectionObserver(([entry]) => { if (entry.isIntersecting) play(); }, { threshold: 0.5 }).observe(root);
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
