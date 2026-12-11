// Set the real abstract URL after the paper is available on arXiv.
const ARXIV_URL = "";

if (ARXIV_URL) {
  document.querySelectorAll("[data-paper-link]").forEach((link) => {
    link.href = ARXIV_URL;
    link.target = "_blank";
    link.rel = "noopener";
    link.removeAttribute("aria-disabled");
    link.removeAttribute("title");
    link.removeAttribute("role");
    link.removeAttribute("tabindex");
    [...link.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).forEach((node) => {
      node.textContent = node.textContent.replace("arXiv (soon)", "arXiv");
    });
  });
}

const configurations = [
  { model: "GPT-6.2-Astra", harness: "Codex CLI", effort: "max", eng: 11.71, media: 11.09, office: 9.24, system: 21.90, overall: 13.06, main: true },
  { model: "GPT-6.2-Astra", harness: "Codex CLI", effort: "high", eng: 6.49, media: 7.13, office: 5.16, system: 16.09, overall: 8.35 },
  { model: "GPT-6.2-Astra", harness: "Codex CLI", effort: "low", eng: 0.36, media: 1.58, office: 1.63, system: 6.78, overall: 2.47 },
  { model: "GPT-6.2-Sol", harness: "Codex CLI", effort: "max", eng: 7.21, media: 7.72, office: 8.02, system: 22.29, overall: 10.94, main: true },
  { model: "GPT-6.2-Sol", harness: "Codex CLI", effort: "high", eng: 4.14, media: 5.15, office: 3.53, system: 9.50, overall: 5.36 },
  { model: "GPT-6.2-Sol", harness: "Codex CLI", effort: "low", eng: 1.98, media: 1.98, office: 1.09, system: 5.43, overall: 2.47 },
  { model: "Claude Opus 5.5", harness: "Claude Code", effort: "max", eng: 5.05, media: 4.95, office: 4.62, system: 17.25, overall: 7.61, main: true },
  { model: "Claude Opus 5.5", harness: "Claude Code", effort: "high", eng: 4.50, media: 3.96, office: 3.53, system: 11.43, overall: 5.62 },
  { model: "Claude Opus 5.5", harness: "Claude Code", effort: "low", eng: 1.80, media: 1.39, office: 1.09, system: 6.78, overall: 2.60 },
  { model: "Claude Sonnet 5.5", harness: "Claude Code", effort: "max", eng: 3.60, media: 4.36, office: 2.45, system: 9.69, overall: 4.76, main: true },
  { model: "Claude Sonnet 5.5", harness: "Claude Code", effort: "high", eng: 1.44, media: 0.99, office: 1.77, system: 5.04, overall: 2.25 },
  { model: "Claude Sonnet 5.5", harness: "Claude Code", effort: "low", eng: 0.36, media: 0.40, office: 0.41, system: 1.36, overall: 0.61 },
  { model: "GPT-6-Luna", harness: "Codex CLI", effort: "max", eng: 0.36, media: 0.79, office: 0.41, system: 3.10, overall: 1.08, main: true },
  { model: "GPT-6-Luna", harness: "Codex CLI", effort: "high", eng: 0.36, media: 0.00, office: 0.00, system: 0.39, overall: 0.17 },
  { model: "GPT-6-Luna", harness: "Codex CLI", effort: "low", eng: 0.00, media: 0.00, office: 0.00, system: 0.19, overall: 0.04 },
  { model: "Kimi K3.1 Pro", harness: "Claude Code", effort: "max", eng: 2.16, media: 2.57, office: 2.17, system: 8.14, overall: 3.59, main: true },
  { model: "DeepSeek-V4.1-Flash-1017", harness: "Claude Code", effort: "max", eng: 3.24, media: 1.78, office: 1.22, system: 4.65, overall: 2.60, main: true },
  { model: "GLM 5.3 Flash", harness: "Claude Code", effort: "max", eng: 0.90, media: 0.20, office: 0.82, system: 2.13, overall: 0.99, main: true },
  { model: "Qwen4 Max", harness: "Claude Code", effort: "xhigh", eng: 1.80, media: 1.39, office: 1.36, system: 4.26, overall: 2.12, main: true },
  { model: "Tencent HY4", harness: "Claude Code", effort: "high", eng: 2.52, media: 1.98, office: 1.90, system: 7.17, overall: 3.24, main: true },
  { model: "Doubao-Seed-Evolving-1105", harness: "Claude Code", effort: "high", eng: 0.72, media: 0.99, office: 1.22, system: 3.68, overall: 1.60, main: true },
];

const leaderboardBody = document.querySelector("#leaderboard-body");
const domainSelect = document.querySelector("#domain-select");
const configCount = document.querySelector("#config-count");
const configButtons = [...document.querySelectorAll("button[data-config]")];
let configMode = "main";

function renderLeaderboard() {
  if (!leaderboardBody) return;
  const domain = ["overall", "eng", "media", "office", "system"].includes(domainSelect?.value)
    ? domainSelect.value
    : "overall";
  const rows = configurations
    .filter((item) => configMode === "all" || item.main)
    .sort((a, b) => b[domain] - a[domain] || b.overall - a.overall);
  const fragment = document.createDocumentFragment();

  rows.forEach((item, index) => {
    const tr = document.createElement("tr");
    for (const [className, value] of [
      ["rank", String(index + 1).padStart(2, "0")],
      ["model", item.model],
      ["harness", item.harness],
      ["effort", item.effort],
    ]) {
      const td = document.createElement("td");
      td.className = className;
      td.textContent = value;
      tr.append(td);
    }

    const rate = document.createElement("td");
    rate.className = "discovery-rate";
    const track = document.createElement("div");
    track.className = "rate-track";
    track.setAttribute("aria-hidden", "true");
    const fill = document.createElement("div");
    fill.className = "rate-fill";
    fill.style.width = `${Math.min((item[domain] / 25) * 100, 100)}%`;
    track.append(fill);
    const value = document.createElement("span");
    value.className = "rate-value";
    value.textContent = `${item[domain].toFixed(2)}%`;
    const rateCell = document.createElement("div");
    rateCell.className = "rate-cell";
    rateCell.append(track, value);
    rate.append(rateCell);
    tr.append(rate);
    fragment.append(tr);
  });

  leaderboardBody.replaceChildren(fragment);
  if (configCount) configCount.textContent = `${rows.length} configurations`;
}

configButtons.forEach((button) => {
  button.addEventListener("click", () => {
    configMode = button.dataset.config === "all" ? "all" : "main";
    configButtons.forEach((control) => control.setAttribute("aria-pressed", String(control.dataset.config === configMode)));
    renderLeaderboard();
  });
  button.setAttribute("aria-pressed", String(button.dataset.config === configMode));
});
domainSelect?.addEventListener("change", renderLeaderboard);
renderLeaderboard();

const conditions = [
  { title: "Open-ended", description: "No bug hints; agents decide what to test and how to test it.", astra: "4.2%", opus: "0.0%", astraCount: "1/24", opusCount: "0/24" },
  { title: "Functional area", description: "Agents receive only a feature or menu worth testing in depth, without inputs, steps, or symptoms.", astra: "25.0%", opus: "16.7%", astraCount: "6/24", opusCount: "4/24" },
  { title: "Triggering scenario", description: "Agents receive preconditions and operation steps, without expected outcomes or observed anomalies.", astra: "91.7%", opus: "70.8%", astraCount: "22/24", opusCount: "17/24" },
];
const conditionButtons = [...document.querySelectorAll("button[data-condition]")];

function setText(selector, value) {
  const element = document.querySelector(selector);
  if (element) element.textContent = value;
}

function renderCondition(index) {
  const condition = conditions[index];
  if (!condition) return;
  setText("#condition-title", condition.title);
  setText("#condition-description", condition.description);
  setText("#astra-value", condition.astra);
  setText("#opus-value", condition.opus);
  setText("#astra-count", condition.astraCount);
  setText("#opus-count", condition.opusCount);
  for (const [selector, value] of [["#astra-bar", condition.astra], ["#opus-bar", condition.opus]]) {
    const bar = document.querySelector(selector);
    if (bar) bar.style.width = value;
  }
  conditionButtons.forEach((button) => button.setAttribute("aria-pressed", String(Number(button.dataset.condition) === index)));
}

conditionButtons.forEach((button) => button.addEventListener("click", () => renderCondition(Number(button.dataset.condition))));
renderCondition(0);

const figureDialog = document.querySelector("#figure-dialog");
const dialogImage = document.querySelector("#dialog-image");
const dialogCaption = document.querySelector("#dialog-caption");
let figureTrigger = null;
let previousOverflow = "";

document.querySelectorAll("button[data-zoom]").forEach((button) => {
  button.addEventListener("click", () => {
    if (!figureDialog || !dialogImage || !button.dataset.zoom) return;
    figureTrigger = button;
    dialogImage.src = button.dataset.zoom;
    dialogImage.alt = button.dataset.caption || "Figure";
    if (dialogCaption) dialogCaption.textContent = button.dataset.caption || "";
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    figureDialog.showModal();
    document.querySelector("#close-dialog")?.focus();
  });
});

document.querySelector("#close-dialog")?.addEventListener("click", () => figureDialog?.close());
figureDialog?.addEventListener("click", (event) => {
  if (event.target === figureDialog) figureDialog.close();
});
figureDialog?.addEventListener("close", () => {
  document.body.style.overflow = previousOverflow;
  figureTrigger?.focus();
});

const copyButton = document.querySelector("#copy-citation");
const originalCopyMarkup = copyButton?.innerHTML;
let copiedTimer;

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Local file and non-secure contexts may require the selection fallback.
    }
  }
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.append(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  if (!copied) throw new Error("Copy failed");
}

copyButton?.addEventListener("click", async () => {
  const citation = document.querySelector("#citation-code")?.textContent;
  if (!citation) return;
  try {
    await copyText(citation);
    copyButton.textContent = "Copied";
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => { copyButton.innerHTML = originalCopyMarkup; }, 1800);
  } catch {
    copyButton.textContent = "Copy failed, please copy manually";
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => { copyButton.innerHTML = originalCopyMarkup; }, 1800);
  }
});

const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");

function setMenuOpen(open) {
  if (!menuToggle || !siteNav) return;
  siteNav.dataset.open = String(open);
  menuToggle.setAttribute("aria-expanded", String(open));
}

menuToggle?.addEventListener("click", () => setMenuOpen(siteNav?.dataset.open !== "true"));
siteNav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenuOpen(false)));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && siteNav?.dataset.open === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});
setMenuOpen(false);
