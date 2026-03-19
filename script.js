const THEME_KEY = "intro_theme";

function $(selector, parent = document) {
  return parent.querySelector(selector);
}

function $all(selector, parent = document) {
  return Array.from(parent.querySelectorAll(selector));
}

function setTheme(theme) {
  const root = document.documentElement;
  if (theme === "light") root.setAttribute("data-theme", "light");
  else root.removeAttribute("data-theme");
}

function getInitialTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia?.("(prefers-color-scheme: light)")?.matches ? "light" : "dark";
}

function updateThemeToggle(theme) {
  const btn = $("#themeToggle");
  if (!btn) return;
  const isLight = theme === "light";
  btn.setAttribute("aria-pressed", String(isLight));
  $(".btn__label", btn).textContent = isLight ? "라이트" : "다크";
}

function smoothScrollTo(hash) {
  const el = document.querySelector(hash);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function setupNav() {
  const links = $all(".nav__link");
  const sections = links
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  links.forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href?.startsWith("#")) return;
      e.preventDefault();
      history.replaceState(null, "", href);
      smoothScrollTo(href);
    });
  });

  if (sections.length === 0) return;

  const byId = new Map(links.map((a) => [a.getAttribute("href")?.slice(1), a]));

  const obs = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => (b.intersectionRatio ?? 0) - (a.intersectionRatio ?? 0))[0];
      if (!visible) return;
      const id = visible.target.id;
      links.forEach((l) => l.classList.remove("is-active"));
      byId.get(id)?.classList.add("is-active");
    },
    { root: null, threshold: [0.25, 0.4, 0.55], rootMargin: "-20% 0px -65% 0px" },
  );

  sections.forEach((s) => obs.observe(s));
}

function setupTheme() {
  const initial = getInitialTheme();
  setTheme(initial);
  updateThemeToggle(initial);

  $("#themeToggle")?.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = current === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem(THEME_KEY, next);
    updateThemeToggle(next);
  });
}

function setupExpandAll() {
  const btn = $("#expandAll");
  if (!btn) return;

  btn.addEventListener("click", () => {
    const cards = $all("details.card");
    const allOpen = cards.every((d) => d.open);
    cards.forEach((d) => {
      d.open = !allOpen;
    });
    btn.textContent = allOpen ? "모두 펼치기" : "모두 접기";
  });
}

function setupCopySummary() {
  const btn = $("#copySummary");
  const toast = $("#copyToast");
  if (!btn || !toast) return;

  const summaryText = [
    "김민수 | 소프트웨어 개발자",
    "- 사용자에게 가치 있는 서비스 제공 지향",
    "- 강점: 꾸준한 학습, 협업·소통, 문제 해결",
    "- 경험: 해커톤(React Native, 팀장, 우수상), 학회 멘토링",
    "- 포부: 문화/도메인 빠른 적응 → 기술 리더 성장(클라우드/마이크로서비스)",
  ].join("\n");

  let toastTimer = null;
  async function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 1400);
  }

  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      await showToast("복사되었습니다.");
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = summaryText;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        await showToast("복사되었습니다.");
      } catch {
        await showToast("복사에 실패했습니다.");
      }
    }
  });
}

function setupFooter() {
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  $("#backToTop")?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function main() {
  setupTheme();
  setupNav();
  setupExpandAll();
  setupCopySummary();
  setupFooter();

  // 초기 hash가 있으면 부드럽게 이동
  if (location.hash) {
    window.setTimeout(() => smoothScrollTo(location.hash), 50);
  }
}

document.addEventListener("DOMContentLoaded", main);

