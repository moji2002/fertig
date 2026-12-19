# Sage UI Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace fertig's current visual system and documentation UI with a clean-slate Sage-inspired design across the published CSS and the Astro site, with no backward compatibility or migration layer.

**Architecture:** Port Sage's visual language into plain CSS; do not import its React, Tailwind, HeroUI, or runtime code. `fertig.css` owns the new Sage tokens and semantic HTML base, `fertig-classes.css` owns the new optional `.sage-*` classes, and `fertig-themes.css` owns explicit `sage-light` and `sage-dark` scheme selection. The Astro site consumes the same tokens and classes through a new responsive Sage shell. Legacy visual tokens, named themes, aliases, and site class hooks are intentionally removed.

**Tech Stack:** Plain CSS, Astro 5, vanilla JavaScript for the documentation site, Node.js test runner, npm, and the existing Python size tooling. Sage in `ncc-api` is a read-only visual reference.

## Global Constraints

- This is a breaking v6 redesign. Do not preserve `--fertig-*` aliases, old accent mappings, old named themes, old class aliases, migration shims, or compatibility comments.
- Both the published package and the Astro documentation site are in scope. Do not modify `ncc-api`.
- Keep the package as plain CSS with semantic HTML as its base. The new optional classes use `.sage-*` names; do not add a runtime dependency or a build step for consumers.
- Keep the six existing CSS output filenames as delivery paths, but replace their contents and public visual contract. Regenerate their minified counterparts.
- Preserve accessibility and usability: WCAG AA text, visible focus, reduced motion, RTL-safe layout, responsive tables and controls, keyboard-operable tabs, and no horizontal page overflow.
- Sage's muted values need two accessibility corrections: use `#6f6f6f` for light muted text and `#999790` for dark muted text. Keep `--sage-muted-2` decorative only.
- Keep the managed size-claim sentence shapes in `README.md`, `llms.txt`, `src/pages/docs.astro`, `src/pages/components.astro`, `src/pages/index.astro`, and `src/components/SiteFooter.astro` unchanged so `tools/sizes.py` can update the measurements without a tooling rewrite.
- Do not publish, deploy, or cut a release as part of this plan.

## File Map

```text
fertig.css                         New Sage tokens and semantic HTML base
fertig-classes.css                 New optional .sage-* component classes
fertig-themes.css                  Explicit sage-light and sage-dark schemes
fertig.min.css                     Generated from fertig.css
fertig-classes.min.css             Generated from fertig-classes.css
fertig-themes.min.css              Generated from fertig-themes.css
site.css                           New Sage documentation-site shell and page styles
site.js                            New theme, editor, catalogue, tabs, and playground behavior
src/layouts/SiteLayout.astro       New font, stylesheet, theme, and shell composition
src/components/SiteNav.astro       Sage sidebar navigation
src/components/SiteTopbar.astro    New top bar and Sage theme menu
src/components/PageHeader.astro    Sage page heading and breadcrumb
src/components/SiteFooter.astro    Sage footer
src/components/TabDemo.astro       Sage tab markup with unchanged ARIA behavior
src/pages/index.astro              Sage landing page and live workbench
src/pages/docs.astro               Sage documentation and new token reference
src/pages/components.astro         Sage component catalogue
src/pages/blocks.astro             Sage copy-paste blocks
src/pages/playground.astro         Sage HTML/CSS playground
test/sage-contract.test.js         New package contract and contrast tests
test/library.test.js               Replace obsolete visual assertions
test/site.test.js                  Replace obsolete shell and class assertions
README.md                          New Sage API and theme documentation
llms.txt                           New Sage API and theme documentation
tools/sizes.json                   Regenerated measurements
```

## Task 1: Define the breaking Sage contract with failing tests

**Files:**
- Create: `test/sage-contract.test.js`
- Modify: `test/library.test.js`
- Modify: `test/site.test.js`

**Interfaces:**
- Consumes: the six root CSS files and the generated `dist/*.html` pages.
- Produces: tests that require `--sage-*` tokens, `.sage-*` classes, and `sage-light`/`sage-dark` themes, and reject the old visual contract.

- [ ] **Step 1: Write the package contract tests**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const base = readFileSync(path.join(root, 'fertig.css'), 'utf8');
const classes = readFileSync(path.join(root, 'fertig-classes.css'), 'utf8');
const themes = readFileSync(path.join(root, 'fertig-themes.css'), 'utf8');

test('Sage tokens replace the old visual contract', () => {
  assert.match(base, /--sage-bg:\s*light-dark\(#f4f4f3, #1a1c19\)/);
  assert.match(base, /--sage-surface:\s*light-dark\(#ffffff, #232620\)/);
  assert.match(base, /--sage-accent-solid:\s*light-dark\(#5b6a3e, #8aa05a\)/);
  assert.match(base, /--sage-muted:\s*light-dark\(#6f6f6f, #999790\)/);
  assert.doesNotMatch(base, /--fertig-/);
  assert.doesNotMatch(base, /\[data-accent=/);
  assert.doesNotMatch(classes, /--fertig-/);
  assert.doesNotMatch(themes, /data-theme=["']?(?:forest|aqua|retro|coffee|night|cyberpunk|synthwave|blossom)/);
});

test('the new class and theme entry points exist', () => {
  assert.match(classes, /\.sage-btn\s*\{/);
  assert.match(classes, /\.sage-btn--primary\s*\{/);
  assert.match(classes, /\.sage-pill\s*\{/);
  assert.match(themes, /data-theme="sage-light"/);
  assert.match(themes, /data-theme="sage-dark"/);
});
```

- [ ] **Step 2: Add the contrast test**

```js
const rgb = hex => {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
    .map(channel => channel / 255);
};
const luminance = color => {
  const [r, g, b] = color.map(channel =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [high, low] = [luminance(rgb(a)), luminance(rgb(b))].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

test('Sage semantic color pairs clear WCAG AA', () => {
  const pairs = [
    ['#0a0a0a', '#f4f4f3'],
    ['#6f6f6f', '#f4f4f3'],
    ['#5b6a3e', '#f4f4f3'],
    ['#ffffff', '#5b6a3e'],
    ['#2a3318', '#dde3cf'],
    ['#f0eee8', '#1a1c19'],
    ['#999790', '#232620'],
    ['#8aa05a', '#1a1c19'],
    ['#1a1c19', '#8aa05a'],
    ['#136f2e', '#d5f4dc'],
    ['#9a2418', '#fbd9d5'],
    ['#84541a', '#fde9c8'],
    ['#1d4a7a', '#d9e6f5'],
  ];
  for (const [foreground, background] of pairs) {
    assert.ok(contrast(foreground, background) >= 4.5,
      `${foreground} on ${background} has contrast ${contrast(foreground, background)}`);
  }
});
```

- [ ] **Step 3: Run the new tests and confirm the expected failure**

Run: `node --test test/sage-contract.test.js`
Expected: FAIL because the current files contain the old `--fertig-*` contract and no Sage entry points.

- [ ] **Step 4: Replace obsolete assertions in the existing tests**

In `test/library.test.js`, remove assertions for `--fertig-fg`, `--fertig-r: 10px`, the old blue palette, and `data-accent` selectors. Keep structural tests for semantic HTML, disabled controls, body-level layout, and ARIA hooks, but change their token references to the Sage equivalents.

In `test/site.test.js`, replace the old `.band.page-head`, `.page-title`, `.page-intro`, `.bar`, `.comp-card`, and `.pg-*` assertions with the new Sage shell and class names defined in Tasks 4 through 6. Keep the existing checks for one `main`, one `h1`, skip links, local links, social metadata, labelled dialogs, copy actions, and keyboard tabs.

- [ ] **Step 5: Commit the contract tests**

```bash
git add test/sage-contract.test.js test/library.test.js test/site.test.js
git commit -m "$(cat <<'EOF'
test: define the breaking Sage UI contract

Generated by Mistral Vibe.
Co-Authored-By: Mistral Vibe <vibe@mistral.ai>
EOF
)"
```

## Task 2: Replace the package base with the Sage system

**Files:**
- Modify: `fertig.css`
- Test: `test/sage-contract.test.js`
- Test: `test/library.test.js`

**Interfaces:**
- Consumes: the token and contrast contract from Task 1.
- Produces: `:root` Sage tokens and semantic element rules consumed by `fertig-classes.css`, `fertig-themes.css`, and `site.css`.

- [ ] **Step 1: Replace the root token block**

Use the following token contract. The muted values are the deliberate AA corrections to Sage's palette.

```css
:root {
  color-scheme: light dark;
  --sage-bg: light-dark(#f4f4f3, #1a1c19);
  --sage-surface: light-dark(#ffffff, #232620);
  --sage-surface-2: light-dark(#fafafa, #2a2d27);
  --sage-ink: light-dark(#0a0a0a, #f0eee8);
  --sage-ink-2: light-dark(#404040, #c4c1b6);
  --sage-muted: light-dark(#6f6f6f, #999790);
  --sage-muted-2: light-dark(#a3a3a3, #5e5d56);
  --sage-hairline: light-dark(#ececea, #353830);
  --sage-hairline-2: light-dark(#f3f3f1, #2b2e27);
  --sage-pill-bg: light-dark(#f1f1ef, #2a2d27);
  --sage-pill-bg-2: light-dark(#e9e9e6, #353830);
  --sage-accent: light-dark(#dde3cf, #4a5c34);
  --sage-accent-deep: light-dark(#c5d0ad, #5a6d42);
  --sage-accent-ink: light-dark(#2a3318, #e2e8d2);
  --sage-accent-solid: light-dark(#5b6a3e, #8aa05a);
  --sage-pos-bg: light-dark(#d5f4dc, #102818);
  --sage-pos-ink: light-dark(#136f2e, #6dd58b);
  --sage-pos-line: #4caf6f;
  --sage-neg-bg: light-dark(#fbd9d5, #2a1410);
  --sage-neg-ink: light-dark(#9a2418, #e58a7e);
  --sage-neg-line: #d75c4d;
  --sage-warn-bg: light-dark(#fde9c8, #2a2010);
  --sage-warn-ink: light-dark(#84541a, #d6a85a);
  --sage-warn-line: #cb8c34;
  --sage-info-bg: light-dark(#d9e6f5, #101e2e);
  --sage-info-ink: light-dark(#1d4a7a, #85b3e2);
  --sage-info-line: #5586bf;
  --sage-focus-ring: 0 0 0 2px var(--sage-surface), 0 0 0 4px var(--sage-accent-solid);
  --sage-r-xs: 6px;
  --sage-r-sm: 8px;
  --sage-r-md: 10px;
  --sage-r-lg: 14px;
  --sage-r-pill: 999px;
  --sage-shadow-1: 0 1px 0 rgba(0, 0, 0, .02), 0 1px 3px rgba(0, 0, 0, .03);
  --sage-shadow-2: 0 2px 0 rgba(0, 0, 0, .02), 0 8px 22px -10px rgba(0, 0, 0, .08);
  --sage-shadow-3: 0 10px 40px -8px rgba(0, 0, 0, .18), 0 2px 6px rgba(0, 0, 0, .06);
  --sage-font-sans: Inter, ui-sans-serif, system-ui, -apple-system, sans-serif;
  --sage-font-mono: "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
  --sage-font-display: "Geist Variable", Geist, Inter, ui-sans-serif, system-ui, sans-serif;
}
```

- [ ] **Step 2: Replace the semantic base rules**

Apply these exact mappings throughout `fertig.css`; do not retain selectors that depend on the old token names.

| Element or hook | Sage rule |
| --- | --- |
| `html`, `body` | `font-family: var(--sage-font-sans)`, `background: var(--sage-bg)`, `color: var(--sage-ink)` |
| Headings | `font-family: var(--sage-font-display)`, tight tracking, balanced wrapping |
| Links and focus | `color: var(--sage-accent-solid)`; `:focus-visible { outline: 0; box-shadow: var(--sage-focus-ring) }` |
| Buttons and submit controls | Pill radius, 13px/500 type, 8px 14px padding, hairline border, Sage shadow |
| Primary and submit buttons | `background: var(--sage-ink); color: var(--sage-surface)` |
| Secondary and ghost buttons | `background: var(--sage-pill-bg); color: var(--sage-ink-2)` |
| Inputs, selects, textareas | `background: var(--sage-surface)`, `border: 1px solid var(--sage-hairline)`, `border-radius: var(--sage-r-sm)`, 36px control height |
| Cards, surfaces, dialogs, popovers | `background: var(--sage-surface)`, `border: 1px solid var(--sage-hairline)`, `border-radius: var(--sage-r-lg)`, `box-shadow: var(--sage-shadow-1)` |
| Badges, tabs, segmented controls | `border-radius: var(--sage-r-pill)` and Sage pill background tokens |
| Tables | Hairline rows, `--sage-surface-2` header, 8px/14px radii, horizontal scroll below 40rem |
| Status tones | Use `--sage-pos-*`, `--sage-neg-*`, `--sage-warn-*`, and `--sage-info-*` directly |

Remove the old `@property --fertig-*` registrations, old accent ramps, old named-accent selectors, old shadow tokens, and old font tokens. Keep `@layer fertig, fertig-a11y` unchanged; do not add a compatibility alias.

- [ ] **Step 3: Replace the below-floor color fallback**

```css
@supports not (color: light-dark(#000, #fff)) {
  :root {
    --sage-bg: #f4f4f3;
    --sage-surface: #ffffff;
    --sage-surface-2: #fafafa;
    --sage-ink: #0a0a0a;
    --sage-ink-2: #404040;
    --sage-muted: #6f6f6f;
    --sage-hairline: #ececea;
    --sage-accent-solid: #5b6a3e;
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="sage-light"]) {
      --sage-bg: #1a1c19;
      --sage-surface: #232620;
      --sage-surface-2: #2a2d27;
      --sage-ink: #f0eee8;
      --sage-ink-2: #c4c1b6;
      --sage-muted: #999790;
      --sage-hairline: #353830;
      --sage-accent-solid: #8aa05a;
    }
  }
}
```

- [ ] **Step 4: Run the package tests and build**

Run: `node --test test/sage-contract.test.js test/library.test.js && npm run build`
Expected: PASS for the tests; all six CSS outputs are regenerated with balanced braces.

- [ ] **Step 5: Commit the package base**

```bash
git add fertig.css fertig.min.css fertig-classes.min.css fertig-themes.min.css test/library.test.js test/sage-contract.test.js
git commit -m "$(cat <<'EOF'
feat: replace the base UI with Sage

Generated by Mistral Vibe.
Co-Authored-By: Mistral Vibe <vibe@mistral.ai>
EOF
)"
```

## Task 3: Replace the optional classes and theme layer

**Files:**
- Modify: `fertig-classes.css`
- Modify: `fertig-themes.css`
- Test: `test/sage-contract.test.js`

**Interfaces:**
- Consumes: the `--sage-*` tokens produced by Task 2.
- Produces: `.sage-btn`, `.sage-icon-btn`, `.sage-pill`, `.sage-input`, `.sage-textarea`, `.sage-field`, `.sage-card`, `.sage-data-card`, `.sage-banner`, `.sage-empty`, `.sage-tabs`, and `.sage-table` classes plus the two explicit scheme selectors.

- [ ] **Step 1: Replace legacy aliases with the Sage class contract**

```css
@layer fertig {
  .sage-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    padding: 8px 14px;
    border: 1px solid transparent;
    border-radius: var(--sage-r-pill);
    background: var(--sage-pill-bg);
    color: var(--sage-ink-2);
    font: 500 13px/1 var(--sage-font-sans);
    cursor: pointer;
  }
  .sage-btn:focus-visible { outline: 0; box-shadow: var(--sage-focus-ring); }
  .sage-btn--primary { background: var(--sage-ink); color: var(--sage-surface); }
  .sage-btn--secondary { background: var(--sage-pill-bg); color: var(--sage-ink-2); }
  .sage-btn--ghost { background: transparent; color: var(--sage-ink-2); }
  .sage-btn--outline { background: var(--sage-surface); border-color: var(--sage-hairline); color: var(--sage-ink); }
  .sage-btn--destructive { background: var(--sage-neg-ink); color: var(--sage-surface); }
  .sage-btn--sm { padding: 6px 10px; font-size: 12px; }
  .sage-btn--lg { padding: 12px 22px; font-size: 15px; }
  .sage-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    border-radius: var(--sage-r-pill);
    background: var(--sage-pill-bg);
    color: var(--sage-ink-2);
    font: 500 11.5px/1.4 var(--sage-font-mono);
  }
  .sage-card {
    padding: 16px;
    border: 1px solid var(--sage-hairline);
    border-radius: var(--sage-r-lg);
    background: var(--sage-surface);
    box-shadow: var(--sage-shadow-1);
  }
}
```

Add the remaining classes with the same token-based patterns: icon buttons use 34px square pill targets; inputs use 36px height and 8px radius; data cards use `--sage-shadow-2`; banners use the appropriate status background and ink; empty states use a dashed hairline and `--sage-r-lg`; tabs and tables use the same pill/hairline language as the semantic base.

- [ ] **Step 2: Replace all named themes with the two Sage schemes**

```css
@layer fertig {
  :root[data-theme="sage-light"] { color-scheme: light; }
  :root[data-theme="sage-dark"] { color-scheme: dark; }
}
```

Delete the forest, aqua, retro, coffee, night, cyberpunk, synthwave, and blossom blocks. Do not leave redirects or aliases for them.

- [ ] **Step 3: Run the contract tests and regenerate outputs**

Run: `node --test test/sage-contract.test.js && npm run build`
Expected: PASS and regenerated `fertig-classes.min.css` and `fertig-themes.min.css`.

- [ ] **Step 4: Commit the optional layer**

```bash
git add fertig-classes.css fertig-classes.min.css fertig-themes.css fertig-themes.min.css test/sage-contract.test.js
git commit -m "$(cat <<'EOF'
feat: add the Sage class and theme layers

Generated by Mistral Vibe.
Co-Authored-By: Mistral Vibe <vibe@mistral.ai>
EOF
)"
```

## Task 4: Rebuild the Astro shell around Sage

**Files:**
- Modify: `src/layouts/SiteLayout.astro`
- Modify: `src/components/SiteNav.astro`
- Create: `src/components/SiteTopbar.astro`
- Modify: `src/components/PageHeader.astro`
- Modify: `src/components/SiteFooter.astro`
- Modify: `site.css`
- Modify: `site.js`
- Test: `test/site.test.js`

**Interfaces:**
- Consumes: `fertig.css`, `fertig-classes.css`, and `fertig-themes.css` through the existing hashes in `src/lib/site.ts`.
- Produces: a `.sage-app` shell with `.sage-sidebar`, `.sage-topbar`, `.sage-page-head`, and `.sage-theme-menu`; all pages share it.

- [ ] **Step 1: Compose the new shell**

Import `SiteTopbar` in `SiteLayout.astro` and move the skip link out of `SiteNav.astro` into the layout:

```astro
import SiteTopbar from "../components/SiteTopbar.astro";
```

```astro
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <div class="sage-app">
    <SiteNav active={active} />
    <div class="sage-app__main">
      <SiteTopbar />
      {pageTitle && pageIntro && <PageHeader title={pageTitle} intro={pageIntro} />}
      <slot />
    </div>
  </div>
  <SiteFooter />
</body>
```

Load `fertig-classes.css` in `SiteLayout.astro` in addition to the base and theme files. Replace the font request with:

```html
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@300..700&family=Geist+Mono:wght@400..600&display=swap" rel="stylesheet" />
```

- [ ] **Step 2: Move navigation and theme controls**

`SiteNav.astro` becomes the sidebar brand and page links. `SiteTopbar.astro` owns the theme button and menu. Use only these theme values:

```astro
const themes = [
  ['sage-light', 'Sage light'],
  ['sage-dark', 'Sage dark'],
] as const;
```

Keep native `popover`, `aria-haspopup`, `aria-expanded`, and `role="menuitemradio"` behavior. Remove the old named-theme swatches and all old theme labels.

- [ ] **Step 3: Replace the site stylesheet**

Rewrite `site.css` around the new shell. Use `--sage-bg` for the canvas, `--sage-surface` for cards and top bars, `--sage-hairline` for borders, `--sage-accent` for selected navigation, and `--sage-r-pill` for top-bar controls. Use a 248px sidebar at `width >= 60rem`, a single column below that breakpoint, and a horizontally scrollable mobile navigation row. Replace every `--fertig-*` reference and every old site-only visual token with Sage tokens or new site-specific Sage-named variables.

- [ ] **Step 4: Replace theme behavior**

```js
const BASE_THEMES = ['sage-light', 'sage-dark'];
const THEME_LABELS = {
  'sage-light': 'Sage light',
  'sage-dark': 'Sage dark',
};
const STORAGE_KEY = 'sage-theme';
```

Set `currentTheme()` to fall back to `sage-dark`, remove `isNamedTheme()`, and make `isDarkTheme()` compare against `sage-dark`. Update the initial theme script in `SiteLayout.astro` to read `sage-theme`, default to `sage-dark`, and write the same key when the user picks a theme. Update hero and playground iframe rendering to emit `data-theme="sage-light"` or `data-theme="sage-dark"` instead of the old values.

- [ ] **Step 5: Build and test the shell**

Run: `npm run site && node tools/check-site.js && node --test test/site.test.js`
Expected: PASS for all five generated pages and the updated shared-shell tests.

- [ ] **Step 6: Commit the shell**

```bash
git add src/layouts/SiteLayout.astro src/components/SiteNav.astro src/components/SiteTopbar.astro src/components/PageHeader.astro src/components/SiteFooter.astro site.css site.js test/site.test.js
git commit -m "$(cat <<'EOF'
feat: rebuild the documentation shell with Sage

Generated by Mistral Vibe.
Co-Authored-By: Mistral Vibe <vibe@mistral.ai>
EOF
)"
```

## Task 5: Migrate the landing page and documentation

**Files:**
- Modify: `src/pages/index.astro`
- Modify: `src/pages/docs.astro`

**Interfaces:**
- Consumes: the Sage shell and package tokens from Tasks 2 through 4.
- Produces: Sage landing-page sections and documentation that describe only the new API.

- [ ] **Step 1: Replace the landing-page visual system**

Use a Sage hero with the new display font, a restrained accent wash, pill actions, and the existing editable HTML workbench. Replace old `.hero`, `.home-hero`, `.band`, `.card`, `.row`, `.primary`, `.badge`, and old accent-dot markup with Sage classes or semantic elements. Keep the workbench editor, sandboxed preview, reset action, and proof metrics.

```astro
<header class="sage-hero">
  <p class="sage-sc">FERTIG / PLAIN CSS</p>
  <h1>Write HTML. It comes out finished.</h1>
  <p class="sage-lede">A clean Sage-inspired interface system for semantic HTML.</p>
  <p class="sage-actions">
    <a class="sage-btn sage-btn--primary" href="docs.html">Start building</a>
    <a class="sage-btn sage-btn--outline" href="components.html">Browse components</a>
  </p>
</header>
```

Replace the old named-accent customizer with a Sage token preview that changes `--sage-accent-solid` and `--sage-r-sm`; do not retain `data-accent` or the old seven-accent controls.

- [ ] **Step 2: Rewrite the documentation reference**

Replace every old token and recipe with the new contract. The token table must include `--sage-bg`, `--sage-surface`, `--sage-ink`, `--sage-muted`, `--sage-accent-solid`, `--sage-r-sm`, `--sage-r-lg`, and `--sage-focus-ring`. Replace the named-accent section with the two explicit theme values `sage-light` and `sage-dark`. Remove old `--fertig-*` examples and old theme names from prose, code samples, and tables.

Keep every managed claim string listed in `tools/sizes.py` unchanged, including the size table row in `src/pages/docs.astro` and the title, description, proof, FAQ, and footer claims in the other managed files. Change only the surrounding visual copy so `tools/sizes.py` can rewrite the measurements without a tooling rewrite.

- [ ] **Step 3: Build and check both pages**

Run: `npm run site && node tools/check-site.js`
Expected: PASS; no generated page contains `--fertig-`, `data-accent=`, or an old named theme.

- [ ] **Step 4: Commit the page migration**

```bash
git add src/pages/index.astro src/pages/docs.astro
git commit -m "$(cat <<'EOF'
feat: migrate the landing page and docs to Sage

Generated by Mistral Vibe.
Co-Authored-By: Mistral Vibe <vibe@mistral.ai>
EOF
)"
```

## Task 6: Migrate the catalogue, blocks, tabs, and playground

**Files:**
- Modify: `src/pages/components.astro`
- Modify: `src/pages/blocks.astro`
- Modify: `src/pages/playground.astro`
- Modify: `src/components/TabDemo.astro`
- Modify: `site.js`
- Test: `test/site.test.js`

**Interfaces:**
- Consumes: the Sage classes and semantic base from Tasks 2 through 4.
- Produces: catalogue previews and copyable code that use the same new markup, plus a playground that emits Sage themes.

- [ ] **Step 1: Update the shared tab component**

Use `sage-tabs` for the tab list and `sage-tab` for each tab while preserving `role="tab"`, `aria-controls`, `aria-selected`, `tabindex`, and labelled `tabpanel` elements. Keep the existing keyboard controller in `site.js`; only change selectors that target old visual classes.

- [ ] **Step 2: Replace catalogue examples**

Use `.sage-card` for catalogue cards, `.sage-pill` for category badges, `.sage-btn` for actions, and semantic HTML or the new Sage field classes for demos. Remove `.comp-card`, `.comp-filter`, `.primary`, `.badge`, `.row`, `.grid`, `.muted`, `data-accent`, and old token examples from the new markup. Keep `data-category`, `data-name`, search, filtering, copy actions, and the empty state behavior.

```astro
<article class="sage-card sage-component-card" data-category="forms" data-name="input">
  <div class="sage-component-card__head">
    <h3>Input</h3>
    <span class="sage-pill">forms</span>
  </div>
  <label for="c-email">Email</label>
  <input id="c-email" type="email" placeholder="you@example.com" />
  <div class="sage-component-card__code"><code class="language-html">&lt;input type="email" /&gt;</code></div>
</article>
```

Update the site-only catalogue selectors in `site.css` to the new `.sage-component-card` and `.sage-component-card__*` names. Keep the initial component count equal to the number of rendered cards.

- [ ] **Step 3: Replace block previews and generated snippets**

Migrate every block preview to the same semantic/Sage contract. Keep the existing DOM-to-HTML formatter and copy button, but ensure the generated code contains no old classes or token names. Preserve accessible dialog names, tab relationships, and language declarations on every code sample.

- [ ] **Step 4: Replace playground defaults and theme options**

Use Sage markup and Sage tokens in the default HTML and CSS editors. Change the theme select to only `sage-light` and `sage-dark`, and update reset behavior to select `sage-dark`. Keep the classes-layer and themes-layer checkboxes, but point them at the new optional files and new default markup.

- [ ] **Step 5: Run the full site tests**

Run: `npm run site && node tools/check-site.js && node --test test/site.test.js`
Expected: PASS; catalogue counts, copy actions, tab keyboard behavior, dialog names, and playground rendering all pass.

- [ ] **Step 6: Commit the remaining page migration**

```bash
git add src/pages/components.astro src/pages/blocks.astro src/pages/playground.astro src/components/TabDemo.astro site.css site.js test/site.test.js
git commit -m "$(cat <<'EOF'
feat: migrate catalogue blocks and playground to Sage

Generated by Mistral Vibe.
Co-Authored-By: Mistral Vibe <vibe@mistral.ai>
EOF
)"
```

## Task 7: Regenerate package assets and refresh managed documentation

**Files:**
- Modify: `fertig.min.css`
- Modify: `fertig-classes.min.css`
- Modify: `fertig-themes.min.css`
- Modify: `tools/sizes.json`
- Modify: `README.md`
- Modify: `llms.txt`
- Modify: managed size claims in `src/pages/docs.astro`, `src/pages/components.astro`, `src/pages/index.astro`, and `src/components/SiteFooter.astro`

**Interfaces:**
- Consumes: the six CSS files and the existing `tools/sizes.py` claim templates.
- Produces: synchronized minified files, measurements, and documentation claims.

- [ ] **Step 1: Build all CSS outputs**

Run: `npm run build`
Expected: PASS; the build reports all six CSS files with balanced braces.

- [ ] **Step 2: Refresh size measurements and managed claims**

Run: `npm run sizes`
Expected: PASS; `tools/sizes.json`, `README.md`, `llms.txt`, and the managed claims in the page/footer files contain the new measurements. Do not change the claim templates in `tools/sizes.py`.

- [ ] **Step 3: Update the public documentation**

Rewrite the README and `llms.txt` usage sections to show `sage-light`/`sage-dark`, `--sage-*` tokens, and `.sage-*` optional classes. Remove old accent, named-theme, and `--fertig-*` documentation. Keep the existing no-build-step and no-runtime-dependency claims accurate.

- [ ] **Step 4: Verify sizes and package contents**

Run: `npm run check:sizes && npm run check:package`
Expected: PASS; the npm dry run contains the six CSS outputs, README, license, and no Sage React/Tailwind dependencies.

- [ ] **Step 5: Commit generated assets and documentation**

```bash
git add fertig.min.css fertig-classes.min.css fertig-themes.min.css tools/sizes.json README.md llms.txt src/pages/docs.astro src/pages/components.astro src/pages/index.astro src/components/SiteFooter.astro
git commit -m "$(cat <<'EOF'
chore: regenerate Sage package assets and docs

Generated by Mistral Vibe.
Co-Authored-By: Mistral Vibe <vibe@mistral.ai>
EOF
)"
```

## Task 8: Run final verification and review the result

**Files:**
- Test: all files in `test/`
- Test: generated files in `dist/`
- Review: the complete diff

- [ ] **Step 1: Run the complete local test suite**

Run: `npm test`
Expected: PASS, including build, library, release-fixture, size, and site tests.

- [ ] **Step 2: Run site and package checks**

Run: `npm run check:site && npm run check:sizes && npm run check:package`
Expected: PASS for all five pages, size claims, and npm package contents.

- [ ] **Step 3: Smoke-test the rendered UI**

Serve the Astro site with `npm run site:serve` and inspect the home, docs, components, blocks, and playground pages at desktop and phone widths. Verify Sage light and Sage dark, keyboard navigation, theme persistence, editors, copy buttons, filters, tabs, dialogs, and playground previews. Check for horizontal overflow, missing assets, console errors, and unreadable muted text. Do not publish the result.

- [ ] **Step 4: Review the diff for the breaking-contract requirement**

Confirm that no `--fertig-*` token, old named theme, old class alias, or migration shim remains in the package or site source. Confirm that the only theme values are `sage-light` and `sage-dark`, and that the optional classes use `.sage-*` names. Confirm that generated minified files match the source CSS.

- [ ] **Step 5: Report the result**

Report the files changed, the verification commands that passed, and any browser checks that could not be run. Do not claim a release or deployment.
