"use strict";

const GITHUB_LOGIN = "hectorgutierrezz";
const LANGUAGES = ["ca", "en"];
const LANGUAGE_KEY = "portfolio-language";
const LIVE_CACHE_KEY = "portfolio-github-live-v1";
const LIVE_CACHE_TTL = 10 * 60 * 1000;
const MAX_ACTIVITY_ITEMS = 8;

const STRINGS = {
  ca: {
    locale: "ca-ES",
    title: "Hèctor Gutiérrez — Enginyer de software · Back-end",
    description:
      "Portfolio d'Hèctor Gutiérrez, enginyer de software en formació (UPC) centrat en back-end. Experiència, projectes desplegats i activitat a GitHub.",
    menuOpen: "Obre el menú",
    menuClose: "Tanca el menú",
    copied: "Copiat",
    heatmapTitle: (total) => `${total} contribucions l'últim any`,
    heatmapCell: (count, date) =>
      count === 0 ? `Cap contribució el ${date}` : `${count} ${count === 1 ? "contribució" : "contribucions"} el ${date}`,
    updated: (when) => `Actualitzat ${when}`,
    stars: (count) => `${count} ${count === 1 ? "estrella" : "estrelles"}`,
    demo: "Demo",
    loadError: `No s'ha pogut carregar l'activitat. <a href="https://github.com/${GITHUB_LOGIN}" target="_blank" rel="noreferrer">Consulta-la a GitHub</a>.`,
    events: {
      push: ({ repo, count }) => (count > 1 ? `He pujat canvis a ${repo} (${count} vegades)` : `He pujat canvis a ${repo}`),
      prOpened: ({ repo, pr }) => `He obert la PR ${pr} a ${repo}`,
      prMerged: ({ repo, pr }) => `He fusionat la PR ${pr} a ${repo}`,
      review: ({ repo, pr }) => `He revisat la PR ${pr} a ${repo}`,
      comment: ({ repo, pr }) => `He comentat a ${pr} de ${repo}`,
      createRepo: ({ repo }) => `He creat el repositori ${repo}`,
      public: ({ repo }) => `He fet públic el repositori ${repo}`,
      release: ({ repo }) => `He publicat una versió de ${repo}`,
    },
  },
  en: {
    locale: "en-GB",
    title: "Hèctor Gutiérrez — Software Engineer · Back-end",
    description:
      "Portfolio of Hèctor Gutiérrez, software engineering student at UPC focused on back-end development. Experience, live projects and GitHub activity.",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    copied: "Copied",
    heatmapTitle: (total) => `${total} contributions in the last year`,
    heatmapCell: (count, date) =>
      count === 0 ? `No contributions on ${date}` : `${count} ${count === 1 ? "contribution" : "contributions"} on ${date}`,
    updated: (when) => `Updated ${when}`,
    stars: (count) => `${count} ${count === 1 ? "star" : "stars"}`,
    demo: "Demo",
    loadError: `Couldn't load the activity. <a href="https://github.com/${GITHUB_LOGIN}" target="_blank" rel="noreferrer">See it on GitHub</a>.`,
    events: {
      push: ({ repo, count }) => (count > 1 ? `Pushed to ${repo} (${count} times)` : `Pushed to ${repo}`),
      prOpened: ({ repo, pr }) => `Opened PR ${pr} in ${repo}`,
      prMerged: ({ repo, pr }) => `Merged PR ${pr} in ${repo}`,
      review: ({ repo, pr }) => `Reviewed PR ${pr} in ${repo}`,
      comment: ({ repo, pr }) => `Commented on ${pr} in ${repo}`,
      createRepo: ({ repo }) => `Created repository ${repo}`,
      public: ({ repo }) => `Made ${repo} public`,
      release: ({ repo }) => `Published a release of ${repo}`,
    },
  },
};

const LANGUAGE_COLORS = {
  C: "#555555",
  "C#": "#178600",
  "C++": "#f34b7d",
  CSS: "#563d7c",
  Dart: "#00b4ab",
  HTML: "#e34c26",
  Java: "#b07219",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  Shell: "#89e051",
  TypeScript: "#3178c6",
};

const EVENT_ICONS = {
  push: "i-commit",
  prOpened: "i-pr",
  prMerged: "i-merge",
  review: "i-eye",
  comment: "i-comment",
  createRepo: "i-repo",
  public: "i-repo",
  release: "i-repo",
};

let currentLanguage = "ca";

/* -------------------------------------------------------------------------
   Language
   ------------------------------------------------------------------------- */

function detectLanguage() {
  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  if (LANGUAGES.includes(fromUrl)) return fromUrl;

  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    if (LANGUAGES.includes(saved)) return saved;
  } catch {
    // Storage can be unavailable (private mode, file://); fall through.
  }

  const preferred = navigator.languages ?? [navigator.language ?? "ca"];
  for (const tag of preferred) {
    const base = String(tag).toLowerCase().split("-")[0];
    if (base === "ca" || base === "es") return "ca";
    if (base === "en") return "en";
  }
  return "en";
}

function setLanguage(language, { persist = false } = {}) {
  currentLanguage = language;
  const strings = STRINGS[language];

  document.documentElement.lang = language;
  document.title = strings.title;
  document.querySelector('meta[name="description"]')?.setAttribute("content", strings.description);

  for (const element of document.querySelectorAll("[data-ca][data-en]")) {
    element.innerHTML = element.dataset[language];
  }
  for (const element of document.querySelectorAll("[data-ca-aria][data-en-aria]")) {
    element.setAttribute("aria-label", element.dataset[`${language}Aria`]);
  }
  for (const button of document.querySelectorAll("[data-language]")) {
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
  }

  updateMenuLabel();
  renderGitHub();

  if (persist) {
    try {
      localStorage.setItem(LANGUAGE_KEY, language);
    } catch {
      // Ignore storage errors.
    }
  }
}

for (const button of document.querySelectorAll("[data-language]")) {
  button.addEventListener("click", () => setLanguage(button.dataset.language, { persist: true }));
}

/* -------------------------------------------------------------------------
   Header: mobile menu, scroll state, active section
   ------------------------------------------------------------------------- */

const header = document.querySelector(".site-header");
const nav = document.querySelector("#main-nav");
const menuToggle = document.querySelector(".menu-toggle");

function updateMenuLabel() {
  if (!menuToggle) return;
  const open = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-label", STRINGS[currentLanguage][open ? "menuClose" : "menuOpen"]);
}

function setMenu(open) {
  if (!menuToggle || !nav) return;
  menuToggle.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("is-open", open);
  updateMenuLabel();
}

menuToggle?.addEventListener("click", () => {
  setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
});

nav?.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle?.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuToggle.focus();
  }
});

window.matchMedia("(min-width: 901px)").addEventListener("change", (event) => {
  if (event.matches) setMenu(false);
});

function updateHeaderState() {
  header?.classList.toggle("is-scrolled", window.scrollY > 8);
}
window.addEventListener("scroll", updateHeaderState, { passive: true });
updateHeaderState();

if ("IntersectionObserver" in window) {
  const navLinks = [...document.querySelectorAll(".main-nav a[href^='#']")];
  const targets = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = `#${entry.target.id}`;
        for (const link of navLinks) {
          link.classList.toggle("is-active", link.getAttribute("href") === id);
        }
      }
    },
    { rootMargin: "-35% 0px -60% 0px" },
  );
  for (const target of targets) observer.observe(target);
}

/* -------------------------------------------------------------------------
   Copy email
   ------------------------------------------------------------------------- */

for (const button of document.querySelectorAll(".copy-button")) {
  button.addEventListener("click", async () => {
    const email = button.dataset.email;
    const label = button.querySelector(".copy-label");
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      window.location.href = `mailto:${email}`;
      return;
    }
    button.classList.add("is-copied");
    if (label) label.textContent = STRINGS[currentLanguage].copied;
    window.setTimeout(() => {
      button.classList.remove("is-copied");
      if (label) label.innerHTML = label.dataset[currentLanguage];
    }, 2000);
  });
}

const yearElement = document.querySelector("#year");
if (yearElement) yearElement.textContent = String(new Date().getFullYear());

/* -------------------------------------------------------------------------
   GitHub
   ------------------------------------------------------------------------- */

const snapshot = window.GITHUB_DATA ?? null;
const github = {
  contributions: snapshot?.contributions ?? null,
  repos: snapshot?.repos ?? [],
  events: snapshot?.events ?? [],
  live: false,
  failed: false,
};

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatNumber(value) {
  return new Intl.NumberFormat(STRINGS[currentLanguage].locale).format(value);
}

function formatDate(date, options = { day: "numeric", month: "short", year: "numeric" }) {
  return new Intl.DateTimeFormat(STRINGS[currentLanguage].locale, { timeZone: "UTC", ...options }).format(date);
}

function relativeTime(isoDate) {
  const seconds = (new Date(isoDate).getTime() - Date.now()) / 1000;
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  const formatter = new Intl.RelativeTimeFormat(STRINGS[currentLanguage].locale, { numeric: "auto" });
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size || unit === "minute") {
      return formatter.format(Math.round(seconds / size), unit);
    }
  }
  return "";
}

function heatLevel(count) {
  if (count <= 0) return 0;
  if (count < 4) return 1;
  if (count < 10) return 2;
  if (count < 20) return 3;
  return 4;
}

function renderStats() {
  if (!github.contributions) return;
  for (const element of document.querySelectorAll("[data-gh]")) {
    const value = github.contributions[element.dataset.gh];
    if (typeof value === "number") element.textContent = formatNumber(value);
  }
}

function renderHeatmap() {
  const root = document.querySelector("[data-heatmap]");
  const panel = root?.closest(".heatmap-panel");
  const data = github.contributions;
  if (!root) return;
  if (!data?.days?.length || !data.start) {
    if (panel) panel.hidden = true;
    return;
  }

  const strings = STRINGS[currentLanguage];
  const start = new Date(`${data.start}T00:00:00Z`);
  const weeks = Math.ceil(data.days.length / 7);
  const dayAt = (index) => new Date(start.getTime() + index * 86400000);

  // Month labels: one per month, at the first week that starts in it.
  const labels = [];
  let lastMonth = null;
  for (let week = 0; week < weeks; week += 1) {
    const month = dayAt(week * 7).getUTCMonth();
    if (month !== lastMonth) {
      labels.push({ week, text: formatDate(dayAt(week * 7), { month: "short" }) });
      lastMonth = month;
    }
  }
  const visibleLabels = labels.filter((label, index) => {
    const next = labels[index + 1];
    return !next || next.week - label.week >= 3;
  });

  const monthsHtml = visibleLabels
    .map((label) => `<span style="grid-column: ${label.week + 1} / span 4">${escapeHtml(label.text)}</span>`)
    .join("");

  // Weekday labels on Monday, Wednesday and Friday rows (weeks start on Sunday).
  const daysHtml = Array.from({ length: 7 }, (_, row) => {
    const text = row % 2 === 1 ? formatDate(new Date(Date.UTC(2024, 0, 7 + row)), { weekday: "short" }) : "";
    return `<span>${escapeHtml(text)}</span>`;
  }).join("");

  let cellsHtml = "";
  for (let index = 0; index < weeks * 7; index += 1) {
    if (index >= data.days.length) {
      cellsHtml += '<i class="is-future"></i>';
      continue;
    }
    const count = data.days[index];
    const title = strings.heatmapCell(count, formatDate(dayAt(index)));
    cellsHtml += `<i class="lvl-${heatLevel(count)}" title="${escapeHtml(title)}"></i>`;
  }

  root.style.setProperty("--weeks", String(weeks));
  root.innerHTML = `
    <div class="heatmap-months" aria-hidden="true">${monthsHtml}</div>
    <div class="heatmap-days" aria-hidden="true">${daysHtml}</div>
    <div class="heatmap-grid" aria-hidden="true">${cellsHtml}</div>`;

  const title = document.querySelector("[data-heatmap-title]");
  if (title) title.textContent = strings.heatmapTitle(formatNumber(data.total));

  const scroller = document.querySelector("[data-heatmap-scroll]");
  if (scroller) scroller.scrollLeft = scroller.scrollWidth;
}

function repoDemoUrl(repo) {
  if (!repo.hasPages || repo.name.toLowerCase() === "portfolio") return null;
  return `https://${GITHUB_LOGIN}.github.io/${encodeURIComponent(repo.name)}/`;
}

function renderRepos() {
  const list = document.querySelector("[data-repos]");
  if (!list) return;
  const strings = STRINGS[currentLanguage];

  if (!github.repos.length) {
    list.innerHTML = `<li class="empty-state">${strings.loadError}</li>`;
    return;
  }

  list.innerHTML = github.repos
    .map((repo) => {
      const demoUrl = repoDemoUrl(repo);
      const language = repo.language
        ? `<span><span class="lang-dot" style="--lang: ${LANGUAGE_COLORS[repo.language] ?? "var(--muted)"}"></span>${escapeHtml(repo.language)}</span>`
        : "";
      const stars = repo.stars
        ? `<span title="${escapeHtml(strings.stars(repo.stars))}"><svg class="icon" aria-hidden="true"><use href="#i-star"/></svg>${repo.stars}</span>`
        : "";
      return `
        <li class="repo">
          <div class="repo-top">
            <svg class="icon" aria-hidden="true"><use href="#i-repo"/></svg>
            <a class="repo-name" href="${escapeHtml(repo.url)}" target="_blank" rel="noreferrer">${escapeHtml(repo.name)}</a>
            ${demoUrl ? `<a class="repo-demo" href="${escapeHtml(demoUrl)}" target="_blank" rel="noreferrer">${strings.demo}<svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>` : ""}
          </div>
          ${repo.description ? `<p class="repo-desc">${escapeHtml(repo.description)}</p>` : ""}
          <div class="repo-meta">
            ${language}
            ${stars}
            <span title="${escapeHtml(formatDate(new Date(repo.pushedAt)))}">${escapeHtml(strings.updated(relativeTime(repo.pushedAt)))}</span>
          </div>
        </li>`;
    })
    .join("");
}

function classifyEvent(event) {
  switch (event.type) {
    case "PushEvent":
      return "push";
    case "PullRequestEvent":
      if (event.action === "opened" || event.action === "reopened") return "prOpened";
      if (event.action === "merged") return "prMerged";
      return null;
    case "PullRequestReviewEvent":
      return "review";
    case "IssueCommentEvent":
    case "PullRequestReviewCommentEvent":
      return "comment";
    case "CreateEvent":
      return event.refType === "repository" ? "createRepo" : null;
    case "PublicEvent":
      return "public";
    case "ReleaseEvent":
      return "release";
    default:
      return null;
  }
}

function groupEvents(events) {
  const sorted = [...events].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const items = [];
  for (const event of sorted) {
    const kind = classifyEvent(event);
    if (!kind) continue;
    const last = items.at(-1);
    const sameTarget = kind === "push" || last?.number === event.number;
    if (last && last.kind === kind && last.repo === event.repo && sameTarget) {
      last.count += 1;
      continue;
    }
    if (items.length === MAX_ACTIVITY_ITEMS) break;
    items.push({ kind, repo: event.repo, number: event.number, createdAt: event.createdAt, count: 1 });
  }
  return items;
}

function renderActivity() {
  const list = document.querySelector("[data-activity]");
  if (!list) return;
  const strings = STRINGS[currentLanguage];
  const items = groupEvents(github.events);

  const indicator = document.querySelector("[data-live-indicator]");
  if (indicator) indicator.hidden = !github.live;

  if (!items.length) {
    list.innerHTML = `<li class="empty-state">${strings.loadError}</li>`;
    return;
  }

  list.innerHTML = items
    .map((item) => {
      const shortName = item.repo.split("/").pop();
      const repoLink = `<a href="https://github.com/${escapeHtml(item.repo)}" target="_blank" rel="noreferrer" title="${escapeHtml(item.repo)}">${escapeHtml(shortName)}</a>`;
      const path = item.kind === "comment" ? "issues" : "pull";
      const prLink = item.number
        ? `<a href="https://github.com/${escapeHtml(item.repo)}/${path}/${item.number}" target="_blank" rel="noreferrer">#${item.number}</a>`
        : "";
      const text = strings.events[item.kind]({ repo: repoLink, pr: prLink, count: item.count });
      return `
        <li class="activity-item${item.kind === "prMerged" ? " is-merge" : ""}">
          <span class="activity-icon"><svg class="icon" aria-hidden="true"><use href="#${EVENT_ICONS[item.kind]}"/></svg></span>
          <p class="activity-text">${text}
            <time class="activity-time" datetime="${escapeHtml(item.createdAt)}" title="${escapeHtml(formatDate(new Date(item.createdAt)))}">${escapeHtml(relativeTime(item.createdAt))}</time>
          </p>
        </li>`;
    })
    .join("");
}

function renderGitHub() {
  renderStats();
  renderHeatmap();
  renderRepos();
  renderActivity();
}

function normalizeRepo(repo) {
  return {
    name: repo.name,
    description: repo.description,
    language: repo.language,
    stars: repo.stargazers_count,
    pushedAt: repo.pushed_at,
    url: repo.html_url,
    hasPages: repo.has_pages,
  };
}

function normalizeEvent(event) {
  const payload = event.payload ?? {};
  return {
    type: event.type,
    repo: event.repo?.name ?? "",
    createdAt: event.created_at,
    action: payload.action ?? null,
    refType: payload.ref_type ?? null,
    ref: payload.ref ?? null,
    number: payload.number ?? payload.pull_request?.number ?? payload.issue?.number ?? null,
  };
}

function readLiveCache() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(LIVE_CACHE_KEY) ?? "null");
    if (cached && Date.now() - cached.time < LIVE_CACHE_TTL) return cached;
  } catch {
    // Ignore corrupt or unavailable storage.
  }
  return null;
}

async function fetchGitHub(path) {
  const response = await fetch(`https://api.github.com/${path}`, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!response.ok) throw new Error(`GitHub API ${response.status}`);
  return response.json();
}

async function loadLiveGitHub() {
  let live = readLiveCache();

  if (!live) {
    const [repos, events] = await Promise.allSettled([
      fetchGitHub(`users/${GITHUB_LOGIN}/repos?per_page=100&sort=pushed`),
      fetchGitHub(`users/${GITHUB_LOGIN}/events/public?per_page=100`),
    ]);
    live = {
      time: Date.now(),
      repos: repos.status === "fulfilled" ? repos.value.filter((repo) => !repo.fork && repo.size > 0).map(normalizeRepo) : null,
      events: events.status === "fulfilled" ? events.value.map(normalizeEvent) : null,
    };
    if (live.repos && live.events) {
      try {
        sessionStorage.setItem(LIVE_CACHE_KEY, JSON.stringify(live));
      } catch {
        // Ignore storage errors.
      }
    }
  }

  if (live.repos) github.repos = live.repos;
  if (live.events) github.events = live.events;
  github.live = Boolean(live.repos && live.events);
  renderRepos();
  renderActivity();
}

/* -------------------------------------------------------------------------
   Start
   ------------------------------------------------------------------------- */

setLanguage(detectLanguage());
loadLiveGitHub();
