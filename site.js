/* site.js — behaviour for fertig's own website.
   NOT part of the library: fertig is a stylesheet and ships no JavaScript.
   Everything here is delegated from the document, so the markup stays free of
   event attributes and the pages work with a strict Content-Security-Policy. */

/* The only public schemes are the two explicit fertig color schemes. */
const BASE_THEMES = ["fertig-light", "fertig-dark"];
const THEME_LABELS = {
  "fertig-light": "fertig light",
  "fertig-dark": "fertig dark",
};
const STORAGE_KEY = "fertig-theme";
const currentTheme = () => {
  const theme = document.documentElement.dataset.theme;
  return BASE_THEMES.includes(theme) ? theme : "fertig-dark";
};
const isDarkTheme = () => currentTheme() === "fertig-dark";
const themeButton = document.querySelector("[data-theme-toggle]");

const syncThemeMenu = () => {
  const theme = currentTheme();
  document.querySelectorAll("[data-theme-pick]").forEach(button => {
    button.setAttribute("aria-checked", String(button.dataset.themePick === theme));
  });
  const themeColor = document.getElementById("theme-color");
  if (themeColor) themeColor.content = theme === "fertig-light" ? "#f4f4f3" : "#1a1c19";
  if (themeButton) {
    const label = THEME_LABELS[theme];
    themeButton.setAttribute("aria-label", label
      ? `Choose a colour theme — currently ${label}`
      : "Choose a colour theme");
  }
};
addEventListener("DOMContentLoaded", syncThemeMenu);

/* Pick a theme from the menu. The theme lives on <html data-theme>, so fertig
   does the restyling — this only moves the attribute and remembers the choice
   for the next visit. Transitions are cut for the one frame the palette flips
   in, the same frame-rule the old day/night toggle used. */
addEventListener("click", e => {
  const pick = e.target.closest("[data-theme-pick]");
  if (!pick) return;
  const root = document.documentElement;
  const next = pick.dataset.themePick;
  if (!BASE_THEMES.includes(next)) return;
  if (next !== root.dataset.theme) {
    root.dataset.themeSwitching = "";
    root.dataset.theme = next;
    try { localStorage.setItem(STORAGE_KEY, next); } catch {}
    requestAnimationFrame(() => requestAnimationFrame(() => {
      delete root.dataset.themeSwitching;
    }));
  }
  syncThemeMenu();
  /* the hero preview, the playground, and the customiser all follow the theme */
  dispatchEvent(new Event("themechange"));
  pick.closest("[popover]")?.hidePopover?.();
});

/* Keep aria-expanded truthful while the native popover toggles itself open. */
addEventListener("toggle", e => {
  const menu = e.target;
  if (!(menu instanceof HTMLElement) || menu.id !== "theme-menu") return;
  const open = e.newState === "open" || menu.matches(":popover-open");
  themeButton?.setAttribute("aria-expanded", String(open));
}, true);

/* Every form here is a demo with nowhere to submit to. */
addEventListener("submit", e => e.preventDefault());

/* highlight.js ships no CSS here on purpose: fertig themes the tokens. Keep
   one deterministic path for every example so snippets never depend on
   language auto-detection and copied text always stays source, not markup. */
const codeLanguage = code => [...code.classList]
  .find(name => name.startsWith("language-"))?.slice("language-".length);

const highlightCode = (code, source = code.textContent, language = codeLanguage(code)) => {
  code.textContent = source;
  if (!window.hljs || !language || !hljs.getLanguage(language)) return false;
  code.innerHTML = hljs.highlight(source, { language, ignoreIllegals: true }).value;
  code.classList.add("hljs");
  code.dataset.highlighted = "";
  return true;
};

addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(
    "pre > code:not([data-highlighted]), .fertig-component-card__code > code:not([data-highlighted])",
  ).forEach(code => highlightCode(code));
});

/* Every catalogue card gets the same progressively enhanced copy action. The
   button lives in the card header while its source remains a plain code block,
   so the catalogue is still useful if Clipboard access is unavailable. */
addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".fertig-component-card__code").forEach(block => {
    const card = block.closest(".fertig-component-card");
    const head = card?.querySelector(".fertig-component-card__head");
    const code = block.querySelector(":scope > code");
    if (!head || !code || head.querySelector("[data-copy-component]")) return;

    const name = head.querySelector("h3")?.textContent.trim() || "component";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "fertig-btn fertig-btn--sm fertig-component-copy";
    button.dataset.copyComponent = "";
    button.textContent = "Copy";
    button.setAttribute("aria-label", `Copy ${name} markup`);
    head.append(button);

    let feedbackTimer;
    button.addEventListener("click", async () => {
      let feedback = "Copied";
      try {
        await navigator.clipboard.writeText(code.textContent);
      } catch {
        const range = document.createRange();
        const selection = getSelection();
        range.selectNodeContents(code);
        selection?.removeAllRanges();
        selection?.addRange(range);
        feedback = selection ? "Selected" : "Try again";
      }

      button.textContent = feedback;
      button.dataset.copied = "";
      button.setAttribute("aria-label", `${name} markup ${feedback.toLowerCase()}`);
      clearTimeout(feedbackTimer);
      feedbackTimer = setTimeout(() => {
        button.textContent = "Copy";
        button.removeAttribute("data-copied");
        button.setAttribute("aria-label", `Copy ${name} markup`);
      }, 1600);
    });
  });
});

/* The hero is a small, real HTML playground. It renders into a sandboxed
   iframe so visitors can freely edit markup without letting that markup reach
   or restyle the surrounding site. Native controls (including dialogs) keep
   working in the preview without allowing scripts to run there. */
addEventListener("DOMContentLoaded", () => {
  const editor = document.querySelector("[data-hero-editor]");
  const editorStack = document.querySelector("[data-hero-editor-stack]");
  const highlightedCode = document.querySelector("[data-hero-highlight]");
  const preview = document.querySelector("[data-hero-preview]");
  const reset = document.querySelector("[data-hero-reset]");
  if (!(editor instanceof HTMLTextAreaElement) || !(preview instanceof HTMLIFrameElement)) return;

  const initialMarkup = editor.value;
  const escapeAttribute = value => value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

  const paintEditor = () => {
    if (!(editorStack instanceof HTMLElement) ||
        !(highlightedCode instanceof HTMLElement)) return;
    const scrollbarWidth = editor.offsetWidth - editor.clientWidth;
    editorStack.style.setProperty("--workbench-editor-gutter", `${scrollbarWidth}px`);
    if (!highlightCode(highlightedCode, `${editor.value}\n`, "html")) return;
    editorStack.dataset.highlighted = "";
    const mirror = highlightedCode.parentElement;
    if (mirror) {
      mirror.scrollTop = editor.scrollTop;
    }
  };

  const render = () => {
    const theme = currentTheme();
    const sheets = [new URL(preview.dataset.stylesheet || "fertig.css", document.baseURI)];
    if (preview.dataset.themesheet) {
      sheets.push(new URL(preview.dataset.themesheet, document.baseURI));
    }
    const origins = [...new Set(sheets.map(sheet => sheet.origin))].join(" ");
    const policy = `default-src 'none'; style-src ${origins}; form-action 'none'; base-uri 'none'`;
    preview.srcdoc = `<!doctype html>
<html data-theme="${theme}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta http-equiv="Content-Security-Policy" content="${escapeAttribute(policy)}">
    ${sheets.map(sheet => `<link rel="stylesheet" href="${escapeAttribute(sheet.href)}">`).join("\n    ")}
  </head>
  <body>${editor.value}</body>
</html>`;
  };

  let updateFrame = 0;
  const update = () => {
    paintEditor();
    render();
  };
  const scheduleUpdate = () => {
    cancelAnimationFrame(updateFrame);
    updateFrame = requestAnimationFrame(update);
  };

  const stageThrough = marker => {
    const end = initialMarkup.indexOf(marker);
    return end < 0
      ? initialMarkup
      : `${initialMarkup.slice(0, end + marker.length)}\n</main>`;
  };
  const idleStages = ["</hgroup>", "</section>", "</table>"]
    .map(stageThrough)
    .concat(initialMarkup);
  const workbench = editor.closest(".fertig-workbench");
  let idleTimer = 0;
  let idleObserver;
  let idleStopped = false;

  const syncEditorScroll = () => {
    const mirror = highlightedCode?.parentElement;
    if (mirror) mirror.scrollTop = editor.scrollTop;
  };
  const cancelIdleDemo = () => {
    idleStopped = true;
    clearTimeout(idleTimer);
    idleObserver?.disconnect();
    if (workbench instanceof HTMLElement) delete workbench.dataset.demoRunning;
  };
  const showIdleStage = index => {
    if (idleStopped) return;
    editor.value = idleStages[index];
    update();
    requestAnimationFrame(() => {
      if (idleStopped) return;
      editor.scrollTop = editor.scrollHeight;
      syncEditorScroll();
    });

    if (index < idleStages.length - 1) {
      idleTimer = setTimeout(() => showIdleStage(index + 1), 1050);
    } else if (workbench instanceof HTMLElement) {
      delete workbench.dataset.demoRunning;
    }
  };
  const startIdleDemo = () => {
    if (idleStopped) return;
    idleObserver?.disconnect();
    if (workbench instanceof HTMLElement) workbench.dataset.demoRunning = "";
    showIdleStage(0);
  };

  editor.addEventListener("input", () => {
    cancelIdleDemo();
    scheduleUpdate();
  });
  ["focus", "pointerdown", "keydown"].forEach(type => {
    editor.addEventListener(type, cancelIdleDemo);
  });
  ["beforeinput", "paste", "drop"].forEach(type => {
    editor.addEventListener(type, cancelIdleDemo);
  });
  editor.addEventListener("scroll", () => {
    syncEditorScroll();
  });
  editor.addEventListener("keydown", event => {
    if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    editor.setRangeText("  ", editor.selectionStart, editor.selectionEnd, "end");
    scheduleUpdate();
  });
  reset?.addEventListener("click", () => {
    cancelIdleDemo();
    editor.value = initialMarkup;
    update();
    editor.focus();
  });
  addEventListener("themechange", render);

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animationTarget = workbench || editor;
  const targetRect = animationTarget.getBoundingClientRect();
  const visibleHeight = Math.max(0,
    Math.min(targetRect.bottom, innerHeight) - Math.max(targetRect.top, 0));
  const visibleRatio = visibleHeight / Math.max(targetRect.height, 1);
  if (reducedMotion) {
    update();
  } else if (visibleRatio >= .25) {
    startIdleDemo();
  } else if ("IntersectionObserver" in window) {
    update();
    idleObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= .25)) {
        startIdleDemo();
      }
    }, { threshold: .25 });
    idleObserver.observe(animationTarget);
  } else {
    startIdleDemo();
  }
});

/* The docs and blocks sidebars mark the section you are actually in. An
   IntersectionObserver rather than a scroll handler: the browser does the
   hit-testing, and it costs nothing while you are not scrolling.
   rootMargin (px only — it rejects rem) pulls the trigger line up under the
   sticky toolbar, so a heading counts as "current" once it reaches the top of
   the reading area. It is deliberately shorter than the sections'
   scroll-margin-top of 72px: matching it exactly puts a jumped-to heading
   right on the boundary, where sub-pixel rounding decides whether it counts,
   and the section above gets marked instead. */
addEventListener("DOMContentLoaded", () => {
  const links = document.querySelectorAll('.sidebar a[href^="#"]');
  if (!links.length) return;

  const byId = new Map();
  links.forEach(a => {
    const el = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (el) byId.set(el, a);
  });
  if (!byId.size) return;

  let current = null;
  const mark = a => {
    if (a === current) return;
    if (current) current.removeAttribute("aria-current");
    if (a) a.setAttribute("aria-current", "true");
    current = a;
  };

  /* The current section is the last one whose top has passed the trigger line —
     not the topmost one still on screen. A section you have scrolled past has a
     negative top, so "topmost visible" always picks the one above the one you
     are actually reading. The observer is only a cheap trigger; the decision is
     this comparison, which is what makes clicking a link mark the right entry. */
  const LINE = 80;
  const pick = () => {
    let current = null;
    byId.forEach((link, el) => {              // Map keeps document order
      if (el.getBoundingClientRect().top <= LINE) current = link;
    });
    mark(current || byId.values().next().value);
  };

  const io = new IntersectionObserver(pick, {
    rootMargin: "0px 0px -40% 0px", threshold: [0, 1],
  });
  /* an anchor jump can land without changing what intersects, so listen to
     scrolling too — throttled to one check per frame, since the work is a
     read of every section's box */
  let queued = false;
  addEventListener("scroll", () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; pick(); });
  }, { passive: true });

  byId.forEach((_, el) => io.observe(el));
});

/* The homepage token preview edits the same fertig tokens consumers use. */
addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("tune");
  if (!form) return;

  const $ = id => document.getElementById(id);
  const preview = $("t-preview"), out = $("t-css"), verdict = $("t-contrast");
  const accent = $("t-accent"), radius = $("t-r");
  let touched = false;

  const rgb = hex => {
    const value = Number.parseInt(hex.slice(1), 16);
    return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
      .map(channel => channel / 255);
  };
  const luminance = color => {
    const [r, g, b] = rgb(color).map(channel =>
      channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => {
    const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (high + 0.05) / (low + 0.05);
  };
  const seed = () => {
    accent.value = isDarkTheme() ? "#8aa05a" : "#5b6a3e";
    radius.value = 8;
  };

  const apply = () => {
    const accentValue = accent.value;
    const radiusValue = Number(radius.value);
    const dark = isDarkTheme();
    const page = dark ? "#1a1c19" : "#f4f4f3";
    const surface = dark ? "#232620" : "#ffffff";

    preview.style.setProperty("--fertig-accent-solid", accentValue);
    preview.style.setProperty("--fertig-r-sm", `${radiusValue}px`);
    $("o-accent").textContent = accentValue;
    $("o-r").textContent = `${radiusValue}px`;

    const css = `:root {\n  --fertig-accent-solid: ${accentValue};\n  --fertig-r-sm: ${radiusValue}px;\n}`;
    out.textContent = css;
    highlightCode(out, css, "css");

    const linkRatio = contrast(accentValue, page);
    const surfaceRatio = contrast(accentValue, surface);
    const ok = Math.min(linkRatio, surfaceRatio) >= 4.5;
    verdict.innerHTML =
      `<span data-badge data-tone="${ok ? "ok" : "err"}">${ok ? "AA" : "fails AA"}</span> ` +
      `<small>link on page ${linkRatio.toFixed(2)}:1 · ` +
      `accent on surface ${surfaceRatio.toFixed(2)}:1</small>`;
  };

  form.addEventListener("input", () => { touched = true; apply(); });
  addEventListener("themechange", () => { if (!touched) seed(); apply(); });
  $("t-reset").addEventListener("click", () => {
    touched = false;
    form.reset();
    seed();
    apply();
  });
  $("t-copy").addEventListener("click", async event => {
    const button = event.currentTarget;
    try {
      await navigator.clipboard.writeText(out.textContent);
      button.textContent = "Copied";
    } catch {
      getSelection().selectAllChildren(out);
      button.textContent = "Selected — copy";
    }
    setTimeout(() => (button.textContent = "Copy the CSS"), 1400);
  });

  seed();
  apply();
});

/* The docs and blocks sidebar is a <details>. It ships open, so it works with
   no JavaScript at any width — but open-by-default on a phone means scrolling
   past the whole section list to reach the content. Collapse it there, and
   keep it in step if the window is resized across the breakpoint. */
addEventListener("DOMContentLoaded", () => {
  const panel = document.querySelector(".sidebar details");
  if (!panel) return;
  const wide = matchMedia("(width >= 60rem)");
  const sync = () => { panel.open = wide.matches };
  wide.addEventListener("change", sync);
  sync();
});

/* ARIA tabs are a behavior contract, not a visual hook. Every tab on the site
   owns a labelled panel, only the selected tab is in the Tab sequence, and
   arrow/Home/End keys move and activate focus without trapping it. */
addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[role=tablist]").forEach(list => {
    const tabs = [...list.querySelectorAll(":scope > [role=tab]")];
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));
    if (!tabs.length || panels.some(panel => !panel)) return;

    const show = tab => tabs.forEach((item, index) => {
      const on = item === tab;
      item.setAttribute("aria-selected", String(on));
      item.tabIndex = on ? 0 : -1;
      panels[index].hidden = !on;
    });

    show(tabs.find(tab => tab.getAttribute("aria-selected") === "true") || tabs[0]);
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => show(tab));
      tab.addEventListener("keydown", event => {
        let next;
        if (event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
        if (event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
        if (event.key === "Home") next = tabs[0];
        if (event.key === "End") next = tabs.at(-1);
        if (!next) return;
        event.preventDefault();
        show(next);
        next.focus();
      });
    });
  });
});

/* The playground: two editors and a live preview in its own iframe. The layer
   switches prove the cascade rule the docs describe — unlayered user CSS beats
   the library, and the optional files join the same @layer — so a preview is
   worth more here than a paragraph. Inline styles are allowed on purpose. */
addEventListener("DOMContentLoaded", () => {
  const playground = document.querySelector("[data-playground]");
  const htmlEditor = playground?.querySelector("[data-pg-html]");
  const cssEditor = playground?.querySelector("[data-pg-css]");
  const preview = playground?.querySelector("[data-pg-preview]");
  if (!(htmlEditor instanceof HTMLTextAreaElement) ||
      !(cssEditor instanceof HTMLTextAreaElement) ||
      !(preview instanceof HTMLIFrameElement)) return;

  const editors = [
    {
      editor: htmlEditor,
      mirror: playground.querySelector(".pg-html .pg-hl code"),
      stack: htmlEditor.closest(".pg-editor-stack"),
      language: "html",
    },
    {
      editor: cssEditor,
      mirror: playground.querySelector(".pg-css .pg-hl code"),
      stack: cssEditor.closest(".pg-editor-stack"),
      language: "css",
    },
  ];
  const classesToggle = playground.querySelector("[data-pg-classes]");
  const themesToggle = playground.querySelector("[data-pg-themes]");
  const themeSelect = playground.querySelector("[data-pg-theme]");
  const resetButton = playground.querySelector("[data-pg-reset]");
  const initialHtml = htmlEditor.value;
  const initialCss = cssEditor.value;
  const escapeAttribute = value => value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

  const paint = ({ editor, mirror, stack, language }) => {
    if (!(stack instanceof HTMLElement) || !(mirror instanceof HTMLElement)) return;
    const scrollbarWidth = editor.offsetWidth - editor.clientWidth;
    stack.style.setProperty("--pg-gutter", `${scrollbarWidth}px`);
    if (!highlightCode(mirror, `${editor.value}\n`, language)) return;
    stack.dataset.highlighted = "";
    mirror.parentElement.scrollTop = editor.scrollTop;
  };

  const render = () => {
    const sheets = [new URL(preview.dataset.stylesheet || "fertig.css", document.baseURI)];
    if (classesToggle?.checked && preview.dataset.classesheet) {
      sheets.push(new URL(preview.dataset.classesheet, document.baseURI));
    }
    if (themesToggle?.checked && preview.dataset.themesheet) {
      sheets.push(new URL(preview.dataset.themesheet, document.baseURI));
    }
    const origins = [...new Set(sheets.map(sheet => sheet.origin))].join(" ");
    const policy = `default-src 'none'; style-src 'unsafe-inline' ${origins}; form-action 'none'; base-uri 'none'`;
    preview.srcdoc = `<!doctype html>
<html data-theme="${themeSelect?.value || "fertig-dark"}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta http-equiv="Content-Security-Policy" content="${escapeAttribute(policy)}">
    ${sheets.map(sheet => `<link rel="stylesheet" href="${escapeAttribute(sheet.href)}">`).join("\n    ")}
    <style>${cssEditor.value}</style>
  </head>
  <body>${htmlEditor.value}</body>
</html>`;
  };

  let frame = 0;
  const update = () => {
    editors.forEach(editor => paint(editor));
    render();
  };
  const scheduleUpdate = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  };
  editors.forEach(({ editor }) =>
    editor.addEventListener("input", scheduleUpdate));
  [classesToggle, themesToggle, themeSelect].forEach(control =>
    control?.addEventListener("input", render));

  resetButton?.addEventListener("click", () => {
    htmlEditor.value = initialHtml;
    cssEditor.value = initialCss;
    if (classesToggle) classesToggle.checked = false;
    if (themesToggle) themesToggle.checked = false;
    if (themeSelect) themeSelect.value = "fertig-dark";
    update();
  });

  update();
});
