/* ==========================================================================
   AI 时代的软件开发 — Slide Deck Controller & P03 Timeline Data
   Works 100% offline via file:// (no fetch, no ES module imports).
   ========================================================================== */

(function () {
  "use strict";

  // ------------------------------------------------------------------------
  // P03 Timeline Milestone Configuration
  // To swap tapcat.gif -> typing.gif, edit beat 2 in index.html (#p02-beat-2)
  // ------------------------------------------------------------------------
  const P02_MILESTONES = [
    { id: "2018",   label: "2018" },
    { id: "2020",   label: "约 2020" },
    { id: "2022",   label: "2022" },
    { id: "2023",   label: "2023" },
    { id: "2025",   label: "2025" },
    { id: "2025e",  label: "2025 底" },
    { id: "2026",   label: "2026" }
  ];

  // Maps each timeline beat (0..13) to its active milestone index in P02_MILESTONES
  const P02_BEAT_TO_MILESTONE = [
    0, // Beat 0:  entry — 2018 & start dot only
    0, // Beat 1:  2018 — 黑皮书梗图「年轻人，渴望力量吗」
    0, // Beat 2:  2018 — Java, IntelliJ IDEA, Eclipse
    0, // Beat 3:  2018 — getter/setter + tapcat.gif
    1, // Beat 4:  约 2020 — VS Code + language icons burst
    1, // Beat 5:  约 2020 — CSDN + Stack Overflow + Ctrl+C / Ctrl+V
    1, // Beat 6:  约 2020 — "Talk is cheap. Show me the code."
    2, // Beat 7:  2022.11 — ChatGPT 横空出世
    2, // Beat 8:  2022 — ChatGPT + Ctrl+C / Ctrl+V
    3, // Beat 9:  2023 — GitHub Copilot + Tab
    4, // Beat 10: 2025 — Cursor + Coding Agent Diff -> Accept
    5, // Beat 11: 2025 年底 — Claude Code + confused.gif
    6, // Beat 12: 2026 — ChatGPT, Antigravity, Claude, Kimi, 豆包输入法
    6  // Beat 13: 2026 — "Code is cheap. Show me the talk (prompt)."
  ];

  const P02_MAX_BEAT = 13;

  // Slide metadata (P01 - P18)
  // projNode: -1 (hidden) | 0 (Snatcher 2025-2026) | 1 (COMP 4531 2026 H1) | 2 (Signal Hunter 2026.05-) | 3 (汉末争锋 2026.12.13-)
  const SLIDE_META = [
    { id: "P01", theme: "intro",    maxStep: 0, projNode: -1 }, // Cover
    { id: "P02", theme: "intro",    maxStep: 0, projNode: -1 }, // 抛砖引玉
    { id: "P03", theme: "intro",    maxStep: P02_MAX_BEAT, projNode: -1 }, // Timeline (12 beats)
    { id: "P04", theme: "project",  maxStep: 0, projNode: 0 }, // Snatcher Kotlin -> Accept
    { id: "P05", theme: "project",  maxStep: 4, projNode: 0 }, // Snatcher AI showcase: 4 cards
    { id: "P06", theme: "project",  maxStep: 0, projNode: 1 }, // COMP 4531
    { id: "P07", theme: "project",  maxStep: 2, projNode: 2 }, // Signal Hunter: 3 views
    { id: "P08", theme: "pivot",    maxStep: 0, projNode: -1 }, // Pivot question + xQc slop prompt (single screen)
    { id: "P09", theme: "workflow", maxStep: 1, projNode: -1 }, // Git / GitHub / Overleaf
    { id: "P10", theme: "workflow", maxStep: 0, projNode: -1 }, // Handoff meta-case
    { id: "P11", theme: "workflow", maxStep: 0, projNode: -1 }, // Copy deeplink
    { id: "P12", theme: "rts",      maxStep: 0, projNode: -1 }, // PART 3 · DEMO
    { id: "P13", theme: "finale",   maxStep: 0, projNode: -1 }, // AI 还原赤壁之战 (Bilibili embed)
    { id: "P14", theme: "finale",   maxStep: 0, projNode: -1 }, // 29 部 4K AI 动画封面墙
    { id: "P15", theme: "rts",      maxStep: 0, projNode: 3 }, // 汉末争锋游戏介绍 (揭晓时间轴终点!)
    { id: "P16", theme: "rts",      maxStep: 0, projNode: 3 }, // 10-Min Live Demo & Devlog links
    { id: "P17", theme: "pivot",    maxStep: 0, projNode: -1 }, // Core Takeaway (70% vs 30%)
    { id: "P18", theme: "finale",   maxStep: 0, projNode: -1 }  // Closing: Code is cheap. Show me the prompt.
  ];

  // DOM References
  const stageEl = document.getElementById("stage");
  const counterEl = document.getElementById("slide-counter");
  const slideEls = Array.from(document.querySelectorAll(".slide"));
  const timelineSlideEl = document.getElementById("slide-P03");
  const p02BeatEls = Array.from(document.querySelectorAll(".p02-beat"));
  const p02NodeEls = Array.from(document.querySelectorAll(".tl-node"));
  const p02FillEl = document.getElementById("timeline-fill");
  const snatcherSlideEl = document.getElementById("slide-P05");
  const snatcherCardEls = Array.from(document.querySelectorAll(".p04-card"));
  const shStepEls = Array.from(document.querySelectorAll(".p06-view"));
  const pivotSlideEl = document.getElementById("slide-P08");
  const gitStepEls = Array.from(document.querySelectorAll(".p08-view"));
  const projTimelineEl = document.getElementById("proj-timeline");
  const projFillEl = document.getElementById("proj-tl-fill");
  const projNodeEls = Array.from(document.querySelectorAll(".proj-node"));
  const biliIframeEl = document.getElementById("bili-iframe");
  const themeToggleBtn = document.getElementById("theme-toggle");
  const themeToggleIcon = document.getElementById("theme-toggle-icon");
  const themeToggleLabel = document.getElementById("theme-toggle-label");

  // ------------------------------------------------------------------------
  // Light (default) / Dark (Black-Background) Mode Toggle
  // ------------------------------------------------------------------------
  function applyMode(mode) {
    const isDark = mode === "dark";
    document.documentElement.dataset.mode = isDark ? "dark" : "light";
    if (themeToggleIcon) {
      themeToggleIcon.textContent = isDark ? "☀️" : "🌙";
    }
    try {
      window.localStorage.setItem("workshop-slide-mode", isDark ? "dark" : "light");
    } catch (_) {}
  }

  function toggleMode() {
    const cur = document.documentElement.dataset.mode === "dark" ? "dark" : "light";
    applyMode(cur === "dark" ? "light" : "dark");
    if (themeToggleBtn) themeToggleBtn.blur();
  }

  window.__TOGGLE_THEME__ = toggleMode;

  // Single source of truth state
  let currentSlide = 0; // 0..17 (P01..P18)
  let currentStep = 0;  // sub-step within currentSlide

  // ------------------------------------------------------------------------
  // Responsive 16:9 Stage Scaling (1280x720 logical -> exact fit)
  // ------------------------------------------------------------------------
  function fitStage() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const scale = Math.min(vw / 1280, vh / 720);
    stageEl.style.transform = "scale(" + scale.toFixed(6) + ")";
  }

  // ------------------------------------------------------------------------
  // Render Engine (100% deterministic — rapid clicks never overlap or skip)
  // ------------------------------------------------------------------------
  function render(syncHash) {
    const meta = SLIDE_META[currentSlide];

    stageEl.dataset.theme = meta.theme;
    stageEl.dataset.slide = meta.id;

    for (let i = 0; i < slideEls.length; i++) {
      slideEls[i].classList.toggle("is-active", i === currentSlide);
    }

    // Unique sequential page number for EVERY screen state (no two steps share a number)
    let totalPages = 0;
    let currentPage = 0;
    for (let i = 0; i < SLIDE_META.length; i++) {
      const span = SLIDE_META[i].maxStep + 1;
      if (i < currentSlide) {
        currentPage += span;
      }
      totalPages += span;
    }
    currentPage += currentStep + 1;
    counterEl.textContent = String(currentPage).padStart(2, "0") + " / " + String(totalPages).padStart(2, "0");

    // Unified Project Timeline Ribbon
    const showProj = meta.projNode >= 0;
    stageEl.classList.toggle("has-proj-timeline", showProj);
    projTimelineEl.classList.toggle("is-visible", showProj);
    if (showProj) {
      const pct = meta.projNode === 0 ? 4 : (meta.projNode / (projNodeEls.length - 1)) * 100;
      projFillEl.style.width = pct.toFixed(2) + "%";
      for (let i = 0; i < projNodeEls.length; i++) {
        projNodeEls[i].classList.toggle("is-current", i === meta.projNode);
        projNodeEls[i].classList.toggle("is-reached", i < meta.projNode);
      }
    }

    if (meta.id === "P03") {
      renderTimeline(currentStep);
    }

    if (meta.id === "P05") {
      snatcherSlideEl.dataset.step = String(currentStep);
      for (let i = 0; i < snatcherCardEls.length; i++) {
        snatcherCardEls[i].classList.toggle("is-shown", i + 1 <= currentStep);
      }
    }

    if (meta.id === "P07") {
      for (let i = 0; i < shStepEls.length; i++) {
        shStepEls[i].classList.toggle("is-active", i === currentStep);
      }
    }

    if (meta.id === "P08") {
      pivotSlideEl.dataset.revealed = "true";
    }

    if (meta.id === "P09") {
      for (let i = 0; i < gitStepEls.length; i++) {
        gitStepEls[i].classList.toggle("is-active", i === currentStep);
      }
    }

    // Lazy-load Bilibili iframe only when on P13, and unload when leaving so audio stops automatically
    if (biliIframeEl) {
      if (meta.id === "P13") {
        const targetSrc = biliIframeEl.dataset.src || "";
        if (targetSrc && biliIframeEl.getAttribute("src") !== targetSrc) {
          biliIframeEl.setAttribute("src", targetSrc);
        }
      } else if (biliIframeEl.getAttribute("src") !== "about:blank") {
        biliIframeEl.setAttribute("src", "about:blank");
      }
    }

    if (syncHash !== false) {
      const targetHash = "#" + String(currentPage).padStart(2, "0");
      if (window.location.hash !== targetHash) {
        try {
          window.history.replaceState(null, "", targetHash);
        } catch (_) {}
      }
    }
  }

  function renderTimeline(beat) {
    timelineSlideEl.dataset.beat = String(beat);

    for (let i = 0; i < p02BeatEls.length; i++) {
      const beatNum = i + 1;
      const el = p02BeatEls[i];
      el.classList.toggle("is-active", beatNum === beat);
      el.classList.toggle("is-past", beatNum < beat);
    }

    const activeMilestoneIdx = P02_BEAT_TO_MILESTONE[beat] || 0;
    const totalSegments = P02_MILESTONES.length - 1;
    const pct = totalSegments > 0 ? (activeMilestoneIdx / totalSegments) * 100 : 0;
    p02FillEl.style.width = pct.toFixed(2) + "%";

    for (let i = 0; i < p02NodeEls.length; i++) {
      const node = p02NodeEls[i];
      node.classList.toggle("is-current", i === activeMilestoneIdx);
      node.classList.toggle("is-reached", i < activeMilestoneIdx);
    }
  }

  function next() {
    const meta = SLIDE_META[currentSlide];
    if (currentStep < meta.maxStep) {
      currentStep += 1;
      render();
      return;
    }
    if (currentSlide < SLIDE_META.length - 1) {
      currentSlide += 1;
      currentStep = 0;
      render();
    }
  }

  function prev() {
    if (currentStep > 0) {
      currentStep -= 1;
      render();
      return;
    }
    if (currentSlide > 0) {
      currentSlide -= 1;
      currentStep = SLIDE_META[currentSlide].maxStep;
      render();
    }
  }

  function goToSlide(index, step) {
    const clampedIndex = Math.max(0, Math.min(SLIDE_META.length - 1, index));
    const maxStep = SLIDE_META[clampedIndex].maxStep;
    const clampedStep = Math.max(0, Math.min(maxStep, step || 0));
    currentSlide = clampedIndex;
    currentStep = clampedStep;
    render();
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      const target = document.documentElement;
      if (target.requestFullscreen) {
        target.requestFullscreen().catch(function () {});
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(function () {});
    }
  }

  function applyHash() {
    const raw = (window.location.hash || "").replace(/^#/, "").trim().toUpperCase();
    if (!raw) return false;

    // 1. Direct sequential page number (#01 .. #38) — matches bottom-right counter 1-to-1!
    const pageMatch = raw.match(/^(\d{1,2})$/);
    if (pageMatch) {
      let targetPage = parseInt(pageMatch[1], 10);
      let acc = 0;
      for (let i = 0; i < SLIDE_META.length; i++) {
        const span = SLIDE_META[i].maxStep + 1;
        if (targetPage >= acc + 1 && targetPage <= acc + span) {
          currentSlide = i;
          currentStep = targetPage - acc - 1;
          render(false);
          return true;
        }
        acc += span;
      }
    }

    // 2. Backwards-compatible section hash (#P03-7, #P08)
    const match = raw.match(/^P(\d{1,2})(?:-(\d+))?$/);
    if (!match) return false;
    const slideNum = parseInt(match[1], 10);
    const stepNum = match[2] ? parseInt(match[2], 10) : 0;
    if (slideNum >= 1 && slideNum <= SLIDE_META.length) {
      currentSlide = slideNum - 1;
      currentStep = Math.max(0, Math.min(SLIDE_META[currentSlide].maxStep, stepNum));
      render(false);
      return true;
    }
    return false;
  }

  window.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.repeat) {
      if (e.code === "Space" || e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
      }
      return;
    }

    switch (e.code) {
      case "Space":
      case "ArrowRight":
      case "PageDown":
        e.preventDefault();
        next();
        break;
      case "ArrowLeft":
      case "PageUp":
        e.preventDefault();
        prev();
        break;
      case "KeyF":
        e.preventDefault();
        toggleFullscreen();
        break;
      case "KeyT":
        e.preventDefault();
        toggleMode();
        break;
      case "Home":
        e.preventDefault();
        goToSlide(0, 0);
        break;
      case "End":
        e.preventDefault();
        goToSlide(SLIDE_META.length - 1, 0);
        break;
      default:
        break;
    }
  });

  window.addEventListener("resize", fitStage);
  document.addEventListener("fullscreenchange", fitStage);
  window.addEventListener("hashchange", applyHash);

  window.__DECK__ = {
    getState: function () {
      return {
        slideIndex: currentSlide,
        slideId: SLIDE_META[currentSlide].id,
        step: currentStep,
        maxStep: SLIDE_META[currentSlide].maxStep,
        totalSlides: SLIDE_META.length
      };
    },
    next: next,
    prev: prev,
    goTo: goToSlide
  };

  // Boot (default to pure white light mode unless user toggled dark)
  try {
    const saved = window.localStorage.getItem("workshop-slide-mode");
    applyMode(saved === "dark" ? "dark" : "light");
  } catch (_) {
    applyMode("light");
  }
  fitStage();
  if (!applyHash()) {
    render(false);
  }
})();
