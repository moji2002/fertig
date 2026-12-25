/* site.js — behaviour for fertig's own website.
   NOT part of the library: fertig is a stylesheet and ships no JavaScript.
   Everything here is delegated from the document, so the markup stays free of
   event attributes and the pages work with a strict Content-Security-Policy. */

/* Theme settings — four levels that compose: mode (light/dark), color,
   style, and corner radius. The picker markup is the single list of
   options; everything derives from it. The head bootstrap in the layout
   applies the stored choices before first paint. */
const ROOT = document.documentElement;
const STORAGE = {
  mode: "fertig-mode",
  color: "fertig-color",
  style: "fertig-theme",
  radius: "fertig-radius",
};
const themeButton = document.querySelector("[data-theme-toggle]");
const themeGroups = [
  { picker: "[data-mode-pick]", data: "modePick", attr: "data-mode", key: STORAGE.mode },
  { picker: "[data-color-pick]", data: "colorPick", attr: "data-color", key: STORAGE.color },
  { picker: "[data-style-pick]", data: "stylePick", attr: "data-theme", key: STORAGE.style },
  { picker: "[data-radius-pick]", data: "radiusPick", attr: "data-radius", key: STORAGE.radius },
].map(group => ({
  ...group,
  buttons: [...document.querySelectorAll(group.picker)],
}));

const syncThemeUI = () => {
  for (const group of themeGroups) {
    const current = ROOT.getAttribute(group.attr) || "";
    group.buttons.forEach(button => {
      button.setAttribute("aria-pressed", String((button.dataset[group.data] || "") === current));
    });
  }
  const themeColor = document.getElementById("theme-color");
  if (themeColor) {
    const mode = ROOT.getAttribute("data-mode") || "dark";
    const color = themeGroups[1].buttons.find(button =>
      button.dataset.colorPick === ROOT.getAttribute("data-color"));
    themeColor.content = color
      ? (mode === "light" ? color.dataset.light : color.dataset.dark)
      : mode === "light" ? "#f4f4f3" : "#1a1c19";
  }
};
addEventListener("DOMContentLoaded", syncThemeUI);

/* Pick a setting. The attributes live on <html>, so fertig does the
   restyling — this only moves them and remembers the choices. */
addEventListener("click", e => {
  for (const group of themeGroups) {
    const button = e.target.closest(group.picker);
    if (!button) continue;
    const value = button.dataset[group.data] || "";
    if (value) ROOT.setAttribute(group.attr, value);
    else ROOT.removeAttribute(group.attr);
    try { localStorage.setItem(group.key, value); } catch {}
    syncThemeUI();
    /* page-specific previews can react to the theme change */
    dispatchEvent(new Event("themechange"));
    return;
  }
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

/* Single-line HTML snippets are hard to read. Pretty-print them for display
   (and copying) before highlight.js tokenizes them; multi-line sources and
   other languages pass through untouched. Inline phrasing content stays on
   one line, block children get indented. */
const VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const INLINE_TAGS = new Set(["a", "abbr", "b", "bdi", "bdo", "cite", "code", "data", "dfn", "em", "i", "kbd", "mark", "q", "s", "samp", "small", "span", "strong", "sub", "sup", "time", "u", "var"]);

const formatHtml = source => {
  if (source.includes("\n") || !source.includes("<")) return source;
  const tokens = source.match(/<(?:[^>"']|"[^"]*"|'[^']*')*>|[^<]+/g) ?? [];
  let position = 0;
  const parseNodes = nested => {
    const nodes = [];
    while (position < tokens.length) {
      const token = tokens[position];
      if (token.startsWith("</")) {
        if (nested) return nodes;
        position += 1;
        continue;
      }
      const tag = token.match(/^<([a-zA-Z][a-zA-Z0-9-]*)/);
      if (!tag) {
        nodes.push({ text: token });
        position += 1;
        continue;
      }
      const name = tag[1].toLowerCase();
      position += 1;
      if (VOID_TAGS.has(name) || token.endsWith("/>")) {
        nodes.push({ tag: token });
        continue;
      }
      const children = parseNodes(true);
      if (tokens[position]?.startsWith("</")) position += 1;
      nodes.push({ name, open: token, children });
    }
    return nodes;
  };
  const nodes = parseNodes(false).filter(node => node.text === undefined || node.text.trim());
  const serializeInline = node => {
    if (node.text !== undefined) return node.text;
    if (node.tag !== undefined) return node.tag;
    return `${node.open}${node.children.map(serializeInline).join("")}</${node.name}>`;
  };
  const serialize = (node, level) => {
    const pad = "  ".repeat(level);
    if (node.tag !== undefined) return pad + node.tag;
    const significant = node.children.filter(child => child.text === undefined || child.text.trim());
    const inline = significant.every(child =>
      child.text !== undefined || child.tag !== undefined || INLINE_TAGS.has(child.name));
    if (inline) return `${pad}${serializeInline(node)}`;
    const inner = significant.map(child =>
      child.text !== undefined ? `${pad}  ${child.text.trim()}` : serialize(child, level + 1)).join("\n");
    return `${pad}${node.open}\n${inner}\n${pad}</${node.name}>`;
  };
  if (nodes.every(node => node.text !== undefined || INLINE_TAGS.has(node.name))) return source;
  return nodes.map(node => node.text !== undefined ? node.text.trim() : serialize(node, 0)).join("\n");
};

addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(
    "pre > code:not([data-highlighted]), .fertig-component-card__code > code:not([data-highlighted])",
  ).forEach(code => {
    if (codeLanguage(code) === "html") code.textContent = formatHtml(code.textContent);
    highlightCode(code);
  });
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
    button.className = "fertig-component-copy";
    button.dataset.size = "sm";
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

/* The docs and blocks section nav marks the section you are actually in. An
   IntersectionObserver rather than a scroll handler: the browser does the
   hit-testing, and it costs nothing while you are not scrolling.
   rootMargin (px only — it rejects rem) pulls the trigger line up under the
   sticky toolbar, so a heading counts as "current" once it reaches the top of
   the reading area. The line sits 8px past the sections' 80px scroll-margin:
   matching it exactly puts a jumped-to heading right on the boundary, where
   sub-pixel rounding decides whether it counts, and the section above gets
   marked instead. */
addEventListener("DOMContentLoaded", () => {
  const links = document.querySelectorAll('.doc-nav a[href^="#"]');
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
  const LINE = 88;
  const lastLink = [...byId.values()].at(-1);
  const pick = () => {
    let current = null;
    byId.forEach((link, el) => {              // Map keeps document order
      if (el.getBoundingClientRect().top <= LINE) current = link;
    });
    /* The last section can never reach the trigger line: once the scroll
       ends at the bottom of a scrollable page, mark it explicitly. */
    const doc = document.documentElement;
    if (lastLink && doc.scrollHeight > innerHeight + 1 &&
        innerHeight + scrollY >= doc.scrollHeight - 2) current = lastLink;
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
   the library — so a preview is worth more here than a paragraph. Inline
   styles are allowed on purpose. */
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
  const themesToggle = playground.querySelector("[data-pg-themes]");
  const modeSelect = playground.querySelector("[data-pg-mode]");
  const colorSelect = playground.querySelector("[data-pg-color]");
  const styleSelect = playground.querySelector("[data-pg-style]");
  const radiusSelect = playground.querySelector("[data-pg-radius]");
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
    if (themesToggle?.checked && preview.dataset.themesheet) {
      sheets.push(new URL(preview.dataset.themesheet, document.baseURI));
    }
    const origins = [...new Set(sheets.map(sheet => sheet.origin))].join(" ");
    const policy = `default-src 'none'; style-src 'unsafe-inline' ${origins}; form-action 'none'; base-uri 'none'`;
    const attr = (name, value) => value ? ` ${name}="${value}"` : "";
    preview.srcdoc = `<!doctype html>
<html data-mode="${modeSelect?.value || "dark"}"${attr("data-color", colorSelect?.value)}${attr("data-theme", styleSelect?.value)}${attr("data-radius", radiusSelect?.value)}">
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
  [themesToggle, modeSelect, colorSelect, styleSelect, radiusSelect].forEach(control =>
    control?.addEventListener("input", render));

  resetButton?.addEventListener("click", () => {
    htmlEditor.value = initialHtml;
    cssEditor.value = initialCss;
    if (themesToggle) themesToggle.checked = false;
    if (modeSelect) modeSelect.value = "dark";
    [colorSelect, styleSelect, radiusSelect].forEach(select => {
      if (select) select.value = "";
    });
    update();
  });

  update();
});
