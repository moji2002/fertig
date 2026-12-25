# Classless daisyUI-Style Components Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand fertig into a daisyUI-style, batteries-included component system that works classless-first through semantic HTML and `data-*` hooks, while pruning the utility tail from the optional classes layer so Tailwind remains the utilities companion.

**Architecture:** New components land in the classless base `fertig.css` inside `@layer fertig`, following the existing `[data-*]` hook pattern and Sage tokens. `fertig-classes.css` loses its entire utility section (`.sage-row` through `.sage-wide`); its component classes stay untouched. The Astro site replaces utility-class markup with site-local helpers and semantic hooks, and the documentation shows Tailwind as the utilities layer. No new dependencies, no JavaScript, no build step for consumers; the six output files remain.

**Tech Stack:** Plain CSS (cascade layers, logical properties, `light-dark()` tokens), Astro 5, Node.js test runner, Python size tooling.

## Global Constraints

- Classless-first: every new component works on semantic HTML alone; `data-*` hooks are optional anatomy, never required classes.
- No new `.sage-*` classes for the new components; the classes layer only loses utilities, it does not grow.
- Utilities are a Tailwind concern: Tailwind is documentation-only here — not a package dependency, not a site dependency.
- Keep the six CSS output filenames and the package as plain CSS with no runtime code.
- WCAG AA text, visible focus, reduced motion, RTL-safe logical properties, forced-colors support.
- The `sage-spin` keyframes already exist (fertig.css:424); reuse them for `[data-loading]` — do not define a second spin animation.
- Keep the managed size-claim sentence shapes in `README.md`, `llms.txt`, `src/pages/docs.astro`, `src/pages/components.astro`, `src/pages/index.astro`, and `src/components/SiteFooter.astro` unchanged so `tools/sizes.py` keeps working.
- Do not publish, deploy, or cut a release; version bumps happen through the existing release tooling. The breaking removal of utility classes ships as v7.0.0.
- In new documentation snippets, use the unpinned CDN URL `https://cdn.jsdelivr.net/npm/fertig/fertig.min.css` so the major-version pin test in `test/site.test.js` is unaffected.

## File Map

```text
fertig.css                      New classless component hooks, inserted before the [hidden] rule
fertig-classes.css              Remove the utility section (.sage-row through .sage-wide)
site.css                        Add .site-* helpers mirroring the utilities the site chrome uses
src/pages/docs.astro            Replace utility classes, add the Tailwind combo section
src/pages/components.astro      Replace utility classes, add 12 catalogue cards, count 38 -> 50
src/pages/playground.astro      Replace utility classes with .site-* helpers
src/pages/blocks.astro          Rewrite copy-paste examples to semantic hooks
README.md                       New hooks list, drop layout-utilities mention, Tailwind section
llms.txt                        Same hook and Tailwind updates
test/sage-contract.test.js      v7 hook presence tests and utility-removal tests
tools/sizes.json                Regenerated measurements (via tools/sizes.py)
```

## Task 1: v7 contract tests

**Files:**
- Modify: `test/sage-contract.test.js`

- [ ] **Step 1: Append the two v7 tests**

```js
test('v7 classless component hooks are present', () => {
  for (const selector of [
    '[data-hero]', '[data-stats]', '[data-divider]',
    '[data-breadcrumbs]', '[data-pagination]',
    '[data-loading]', '[data-rating]', '[data-chat]', '[data-chat-bubble]', '[data-timeline]',
    '[data-mockup]', '[data-mask]', '[data-indicator]',
  ]) {
    assert.ok(base.includes(selector), `missing ${selector}`);
  }
});

test('the classes layer no longer ships utility classes', () => {
  for (const utility of [
    '.sage-row', '.sage-grid', '.sage-flex', '.sage-gap-', '.sage-items-',
    '.sage-justify-', '.sage-mx-auto', '.sage-ms-auto', '.sage-me-auto',
    '.sage-w-full', '.sage-max-w-prose', '.sage-hidden', '.sage-muted',
    '.sage-center', '.sage-wide',
  ]) {
    assert.ok(!classes.includes(utility), `utility ${utility} must be removed`);
  }
  assert.match(classes, /\.sage-btn\s*\{/);
  assert.match(classes, /\.sage-card\s*\{/);
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `node --test test/sage-contract.test.js`
Expected: two failures — missing `[data-hero]` (etc.) and `.sage-row` still present.

## Task 2: Display components — hero, stats, divider

**Files:**
- Modify: `fertig.css` (insert before the `[hidden]:not([hidden=until-found])` rule)
- Test: `test/sage-contract.test.js`

- [ ] **Step 1: Insert the component CSS**

```css
  [data-hero] { display: grid; justify-items: center; gap: 1rem; padding-block: clamp(3rem, 10vw, 6rem); text-align: center; }
  [data-hero] > * { max-inline-size: 42rem; margin-block: 0; }
  [data-stats] { display: grid; grid-auto-flow: column; grid-template-columns: none; grid-auto-columns: minmax(0, 1fr); gap: 0; border: 1px solid var(--sage-hairline); border-radius: var(--sage-r-md); background: var(--sage-surface); box-shadow: var(--sage-shadow-1); overflow-x: auto; }
  [data-stats] > * { padding: 1rem 1.25rem; }
  [data-stats] > * + * { border-inline-start: 1px solid var(--sage-hairline); }
  [data-stats] dt { color: var(--sage-muted); font: 500 11px/1.4 var(--sage-font-mono); text-transform: uppercase; letter-spacing: .08em; }
  [data-stats] dd { margin: .35rem 0 0; font: 600 1.6rem/1.1 var(--sage-font-mono); letter-spacing: -.02em; }
  @media (width <= 40rem) {
    [data-stats] { grid-auto-flow: row; grid-template-columns: 1fr; }
    [data-stats] > * + * { border-inline-start: 0; border-block-start: 1px solid var(--sage-hairline); }
  }
  [data-divider] { display: flex; align-items: center; gap: .8rem; margin: 1.5rem 0; color: var(--sage-muted); font-size: .85em; }
  [data-divider]::before, [data-divider]::after { content: ""; flex: 1; border-block-start: 1px solid var(--sage-hairline); }
  [data-divider]:empty::after { display: none; }
  hr[data-divider] { border: 0; }
```

- [ ] **Step 2: Run the contract tests**

Run: `node --test test/sage-contract.test.js`
Expected: the hook-presence test still fails only on the components from later tasks; `[data-hero]`, `[data-stats]`, `[data-divider]` no longer reported.

- [ ] **Step 3: Commit**

```bash
git add fertig.css test/sage-contract.test.js
git commit -m "Add classless hero, stats, and divider components"
```

## Task 3: Navigation components — breadcrumbs, pagination

**Files:**
- Modify: `fertig.css` (insert before the `[hidden]:not([hidden=until-found])` rule, after the Task 2 block)
- Test: `test/sage-contract.test.js`

- [ ] **Step 1: Insert the component CSS**

```css
  [data-breadcrumbs] ol { display: flex; flex-wrap: wrap; align-items: center; gap: .4rem; list-style: none; padding: 0; margin: 0; font-size: .9em; }
  [data-breadcrumbs] li { display: inline-flex; align-items: center; gap: .4rem; color: var(--sage-muted); }
  [data-breadcrumbs] li + li::before { content: "/"; color: var(--sage-muted-2); }
  [data-breadcrumbs] a { color: var(--sage-ink-2); text-decoration: none; }
  [data-breadcrumbs] a:hover { color: var(--sage-accent-solid); text-decoration: underline; }
  [data-breadcrumbs] [aria-current] { color: var(--sage-ink); font-weight: 500; }
  [data-pagination] ul { display: flex; flex-wrap: wrap; gap: .35rem; list-style: none; padding: 0; margin: 0; }
  [data-pagination] :is(a, button) { display: inline-flex; align-items: center; justify-content: center; min-width: 36px; min-height: 36px; padding: .35rem .6rem; border: 1px solid var(--sage-hairline); border-radius: var(--sage-r-sm); background: var(--sage-surface); color: var(--sage-ink-2); font: 500 13px/1 var(--sage-font-sans); text-decoration: none; cursor: pointer; }
  [data-pagination] :is(a, button):hover:not(:disabled) { background: var(--sage-pill-bg); color: var(--sage-ink); }
  [data-pagination] [aria-current] { background: var(--sage-accent); border-color: transparent; color: var(--sage-accent-ink); font-weight: 600; }
  [data-pagination] :disabled { opacity: .5; cursor: not-allowed; }
```

- [ ] **Step 2: Run the contract tests**

Run: `node --test test/sage-contract.test.js`
Expected: `[data-breadcrumbs]` and `[data-pagination]` no longer reported missing.

- [ ] **Step 3: Commit**

```bash
git add fertig.css test/sage-contract.test.js
git commit -m "Add classless breadcrumbs and pagination components"
```

## Task 4: Feedback components — loading, rating, chat, timeline

**Files:**
- Modify: `fertig.css` (insert before the `[hidden]:not([hidden=until-found])` rule, after the Task 3 block)
- Test: `test/sage-contract.test.js`

- [ ] **Step 1: Insert the component CSS**

```css
  [data-loading] { display: inline-block; inline-size: 1.25rem; block-size: 1.25rem; border: 2px solid var(--sage-hairline); border-inline-start-color: var(--sage-accent-solid); border-radius: 50%; }
  [data-loading][data-size=sm] { inline-size: .9rem; block-size: .9rem; border-width: 1.5px; }
  [data-loading][data-size=lg] { inline-size: 2rem; block-size: 2rem; border-width: 3px; }
  @media (prefers-reduced-motion: no-preference) and (update: fast) { [data-loading] { animation: sage-spin .8s linear infinite; } }
  [data-rating] { display: inline-flex; gap: .35rem; }
  [data-rating] > input[type=radio] { position: absolute; width: 1px; height: 1px; margin: 0; opacity: 0; }
  [data-rating] > label { display: inline-grid; place-items: center; min-width: 2.2rem; block-size: 2.2rem; padding-inline: .5rem; border: 1px solid var(--sage-hairline); border-radius: var(--sage-r-sm); background: var(--sage-surface); color: var(--sage-ink-2); font: 600 13px/1 var(--sage-font-mono); cursor: pointer; }
  [data-rating] > input:checked + label { background: var(--sage-accent); border-color: transparent; color: var(--sage-accent-ink); }
  [data-rating] > input:focus-visible + label { box-shadow: var(--sage-focus-ring); }
  [data-chat] { display: flex; flex-direction: column; gap: .6rem; max-inline-size: 36rem; }
  [data-chat-bubble] { align-self: flex-start; max-inline-size: 80%; padding: .6rem .9rem; border: 1px solid var(--sage-hairline); border-radius: var(--sage-r-lg); border-end-start-radius: var(--sage-r-sm); background: var(--sage-surface-2); }
  [data-chat-bubble][data-align=end] { align-self: flex-end; background: var(--sage-accent); border-color: transparent; color: var(--sage-accent-ink); border-end-start-radius: var(--sage-r-lg); border-end-end-radius: var(--sage-r-sm); }
  [data-timeline] { list-style: none; margin: 0; padding: 0; }
  [data-timeline] > li { position: relative; margin-inline-start: .35rem; padding: 0 0 1.4rem 1.6rem; border-inline-start: 2px solid var(--sage-hairline); }
  [data-timeline] > li:last-child { border-inline-start-color: transparent; padding-bottom: 0; }
  [data-timeline] > li::before { content: ""; position: absolute; inset-block-start: .35rem; inset-inline-start: -3.5px; inline-size: 9px; block-size: 9px; border-radius: 50%; background: var(--sage-accent-solid); }
  [data-timeline] time { display: block; color: var(--sage-muted); font: 500 11px/1.4 var(--sage-font-mono); text-transform: uppercase; letter-spacing: .08em; }
  [data-timeline] p { margin: .25rem 0 0; }
```

- [ ] **Step 2: Run the contract tests**

Run: `node --test test/sage-contract.test.js`
Expected: only `[data-mockup]`, `[data-mask]`, `[data-indicator]` remain missing.

- [ ] **Step 3: Commit**

```bash
git add fertig.css test/sage-contract.test.js
git commit -m "Add classless loading, rating, chat, and timeline components"
```

## Task 5: Media components — mockup, mask, indicator, plus a11y registration

**Files:**
- Modify: `fertig.css` (component insert before the `[hidden]` rule; transition list near line 544; forced-colors list near lines 593-594)
- Test: `test/sage-contract.test.js`

- [ ] **Step 1: Insert the component CSS**

```css
  [data-mockup] { overflow: hidden; border: 1px solid var(--sage-hairline); border-radius: var(--sage-r-lg); background: var(--sage-surface); box-shadow: var(--sage-shadow-2); }
  [data-mockup]::before { content: ""; display: block; block-size: 2.2rem; border-block-end: 1px solid var(--sage-hairline); background-color: var(--sage-surface-2); }
  [data-mockup=browser]::before, [data-mockup=code]::before { background-image: radial-gradient(circle 4px at 14px 50%, var(--sage-muted-2) 98%, transparent 100%), radial-gradient(circle 4px at 32px 50%, var(--sage-muted-2) 98%, transparent 100%), radial-gradient(circle 4px at 50px 50%, var(--sage-muted-2) 98%, transparent 100%); }
  [data-mockup=phone] { max-inline-size: 20rem; margin-inline: auto; border-radius: 2rem; }
  [data-mockup=phone]::before { background-image: linear-gradient(var(--sage-hairline), var(--sage-hairline)); background-size: 40% 12px; background-position: center; background-repeat: no-repeat; }
  [data-mask] { box-shadow: none; }
  [data-mask=circle] { border-radius: 50%; }
  [data-mask=squircle] { border-radius: 30%; }
  [data-mask=hexagon] { clip-path: polygon(50% 0, 93.25% 25%, 93.25% 75%, 50% 100%, 6.75% 75%, 6.75% 25%); }
  [data-mask=diamond] { clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); }
  [data-indicator] { position: relative; display: inline-grid; }
  [data-indicator] > :first-child { position: absolute; inset-block-start: 0; inset-inline-end: 0; z-index: 1; translate: 35% -35%; }
```

- [ ] **Step 2: Register the interactive hooks in the transition list**

In the `@media (prefers-reduced-motion: no-preference)` transition rule (the selector list containing `[data-card], [data-badge]`), add `[data-pagination] :is(a, button), [data-rating] > label, [data-breadcrumbs] a,` to the selector list.

- [ ] **Step 3: Register the surfaces in forced-colors**

Inside `@layer fertig-a11y` → `@media (forced-colors: active)`, append this line to the existing border rule (the one containing `[data-input-group], [data-empty], [data-item], [role=listbox]`):

```css
    [data-stats], [data-mockup], [data-pagination] :is(a, button), [data-rating] > label { border: 1px solid CanvasText; }
```

- [ ] **Step 4: Run the contract tests**

Run: `node --test test/sage-contract.test.js`
Expected: the hook-presence test passes.

- [ ] **Step 5: Commit**

```bash
git add fertig.css test/sage-contract.test.js
git commit -m "Add classless mockup, mask, and indicator components"
```

## Task 6: Slim the classes layer and repair the site

**Files:**
- Modify: `fertig-classes.css`
- Modify: `site.css`
- Modify: `src/pages/docs.astro`, `src/pages/components.astro`, `src/pages/playground.astro`, `src/pages/blocks.astro`
- Test: `test/sage-contract.test.js`, `test/site.test.js`

- [ ] **Step 1: Delete the utility section from `fertig-classes.css`**

Remove every rule from `.sage-row {` through `.sage-wide { ... }` (the final block before the closing `}` of `@layer fertig`). Keep `.sage-menu > li:hover` and everything above `.sage-row` untouched.

- [ ] **Step 2: Add site-local helpers to `site.css`**

Append this block so site chrome keeps its current layout. These are site-private classes, not publishedfertig API:

```css
.site-row { display: flex; flex-wrap: wrap; gap: 11px; align-items: center; }
.site-grid { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); }
.site-flex { display: flex; }
.site-flex-col { flex-direction: column; }
.site-flex-wrap { flex-wrap: wrap; }
.site-flex-1 { flex: 1; min-width: 0; }
.site-grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.site-grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.site-grid-cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.site-items-start { align-items: start; }
.site-items-center { align-items: center; }
.site-items-end { align-items: end; }
.site-justify-start { justify-content: start; }
.site-justify-center { justify-content: center; }
.site-justify-end { justify-content: end; }
.site-justify-between { justify-content: space-between; }
.site-gap-0 { gap: 0; }
.site-gap-1 { gap: 4px; }
.site-gap-2 { gap: 8px; }
.site-gap-3 { gap: 12px; }
.site-gap-4 { gap: 16px; }
.site-gap-6 { gap: 24px; }
.site-mx-auto { margin-inline: auto; }
.site-ms-auto { margin-inline-start: auto; }
.site-me-auto { margin-inline-end: auto; }
.site-w-full { width: 100%; }
.site-max-w-prose { max-inline-size: 38rem; }
.site-hidden { display: none; }
.site-muted { color: var(--sage-muted); }
.site-center { text-align: center; }
.site-wide { max-width: 80rem; }
```

- [ ] **Step 3: Rename utility classes in site chrome**

In `src/pages/docs.astro`, `src/pages/components.astro`, and `src/pages/playground.astro`, replace every utility class with its `.site-` equivalent using this mapping (component classes such as `sage-btn`, `sage-card`, `sage-pill` stay as they are):

| From | To |
|---|---|
| `sage-row` | `site-row` |
| `sage-grid` | `site-grid` |
| `sage-flex` / `sage-flex-col` / `sage-flex-wrap` / `sage-flex-1` | `site-flex` / `site-flex-col` / `site-flex-wrap` / `site-flex-1` |
| `sage-grid-cols-N` | `site-grid-cols-N` |
| `sage-gap-N` | `site-gap-N` |
| `sage-items-*` / `sage-justify-*` | `site-items-*` / `site-justify-*` |
| `sage-mx-auto` / `sage-ms-auto` / `sage-me-auto` | `site-mx-auto` / `site-ms-auto` / `site-me-auto` |
| `sage-w-full` | `site-w-full` |
| `sage-max-w-prose` | `site-max-w-prose` |
| `sage-hidden` | `site-hidden` |
| `sage-muted` (class) | `site-muted` |
| `sage-center` | `site-center` |
| `sage-wide` | `site-wide` |

Verify no utility class remains: `grep -rn 'sage-row\|sage-grid\|sage-flex\|sage-gap-\|sage-items-\|sage-justify-\|sage-grid-cols\|sage-w-full\|sage-mx-auto\|sage-ms-auto\|sage-me-auto\|sage-max-w-prose\|sage-hidden\|sage-center\|sage-wide' src/pages/docs.astro src/pages/components.astro src/pages/playground.astro` must return nothing (the `sage-muted` class check is `class="[^"]*sage-muted`).

- [ ] **Step 4: Rewrite `src/pages/blocks.astro` examples to semantic hooks**

These are copy-paste consumer examples, so they must model classless markup, not site helpers. Apply this mapping per occurrence:

| Example markup | Replacement |
|---|---|
| `<div class="sage-row">` / `<p class="sage-row">` | `<div data-row>` / `<p data-row>` (drop the class attribute) |
| `sage-row sage-justify-center` (and other `sage-justify-*` / `sage-items-*`) | `<div data-row>` with the justification utility dropped; the example keeps default alignment |
| `<div class="sage-grid">` | `<div data-grid>` |
| `sage-grid sage-grid-cols-3 sage-gap-4` | `<div data-grid>` (auto-fit columns replace fixed counts) |
| `sage-hidden` | the `hidden` attribute |
| `sage-muted` (class on text) | `<small>` element |
| Any remaining utility class in a code sample | replace with the semantic hook or drop the utility and keep the component class (`sage-btn`, `sage-card`, ...) |

After the sweep, the rendered blocks must contain no `sage-row`, `sage-grid`, `sage-flex`, `sage-gap-`, or other removed utility classes — in both preview markup and escaped code samples.

- [ ] **Step 5: Run the full verification**

Run: `npm test`
Expected: all tests pass, including `the classes layer no longer ships utility classes` and the site tests.

Run: `npm run check:site`
Expected: exit 0.

- [ ] **Step 6: Commit**

```bash
git add fertig-classes.css site.css src/pages/docs.astro src/pages/components.astro src/pages/playground.astro src/pages/blocks.astro test/sage-contract.test.js
git commit -m "Drop utility classes from the classes layer; site uses local helpers and semantic hooks"
```

## Task 7: Documentation — Tailwind combo, hooks lists, catalogue cards

**Files:**
- Modify: `README.md`, `llms.txt`, `src/pages/docs.astro`, `src/pages/components.astro`

- [ ] **Step 1: Add the Tailwind combo section to `README.md`**

Add after the "Optional Sage classes" section:

```markdown
## Utilities with Tailwind

fertig ships components, not utilities. For one-off layout and spacing utilities,
pair it with Tailwind CSS. Load Tailwind after fertig so its utilities layer follows
fertig's `@layer fertig, fertig-a11y` and wins the cascade:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/fertig/fertig.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4/index.css">

<div data-card class="flex items-center gap-4">
  <h2>Invoices</h2>
  <span data-badge data-tone="warn">pending</span>
</div>
```
```

- [ ] **Step 2: Update the README hook list and classes mention**

In the "Semantic markup" list, add one item after the `[data-item]` line:

```markdown
- `[data-hero]`, `[data-stats]`, and `[data-divider]` for display patterns;
  `[data-breadcrumbs]` and `[data-pagination]` for navigation;
  `[data-loading]`, `[data-rating]`, `[data-chat]`, and `[data-timeline]` for
  feedback; `[data-mockup]`, `[data-mask]`, and `[data-indicator]` for media.
```

In "Optional Sage classes", delete the trailing phrase `and Sage-prefixed layout utilities` from the family list sentence.

- [ ] **Step 3: Mirror the changes in `llms.txt`**

Add the same hook item to the "Semantic HTML contract" list, add the same Tailwind section (with the unpinned CDN URLs above) after the optional-layers block, and remove any mention of Sage layout utilities from the classes family list.

- [ ] **Step 4: Add the Tailwind note to `src/pages/docs.astro`**

Add a short docs section with the same HTML snippet as Step 1 (unpinned CDN URLs) and the layer-order sentence. Do not alter the existing managed size-claim table row.

- [ ] **Step 5: Add the twelve catalogue cards to `src/pages/components.astro`**

Insert these articles inside `<div class="sage-component-grid" id="comp-grid">`, before its closing tag. Update `<span id="comp-count-num">38</span>` to `<span id="comp-count-num">50</span>`.

```html
      <!-- Hero -->
      <article class="sage-card sage-component-card" data-category="layout" data-name="hero">
        <div class="sage-component-card__head">
          <h3>Hero</h3>
          <span class="sage-pill">layout</span>
        </div>
        <div class="sage-component-card__preview">
          <div data-hero><h4>Ship faster</h4><p>Classless components for semantic HTML.</p></div>
        </div>
        <p class="sage-component-card__desc">A centered display section. Children are capped at a readable measure.</p>
        <div class="sage-component-card__code"><code class="language-html">&lt;div data-hero&gt;&lt;h1&gt;…&lt;/h1&gt;&lt;p&gt;…&lt;/p&gt;&lt;/div&gt;</code></div>
      </article>

      <!-- Stats -->
      <article class="sage-card sage-component-card" data-category="data" data-name="stats">
        <div class="sage-component-card__head">
          <h3>Stats</h3>
          <span class="sage-pill">data</span>
        </div>
        <div class="sage-component-card__preview">
          <dl data-stats>
            <div><dt>Transactions</dt><dd>89K</dd></div>
            <div><dt>Users</dt><dd>12K</dd></div>
          </dl>
        </div>
        <p class="sage-component-card__desc">A description list laid out as stat columns; stacks on small screens.</p>
        <div class="sage-component-card__code"><code class="language-html">&lt;dl data-stats&gt;&lt;div&gt;&lt;dt&gt;…&lt;/dt&gt;&lt;dd&gt;…&lt;/dd&gt;&lt;/div&gt;&lt;/dl&gt;</code></div>
      </article>

      <!-- Divider -->
      <article class="sage-card sage-component-card" data-category="elements" data-name="divider">
        <div class="sage-component-card__head">
          <h3>Divider</h3>
          <span class="sage-pill">elements</span>
        </div>
        <div class="sage-component-card__preview">
          <div data-divider>Section</div>
        </div>
        <p class="sage-component-card__desc">A line with optional centered text; an empty element renders a plain rule.</p>
        <div class="sage-component-card__code"><code class="language-html">&lt;div data-divider&gt;Section&lt;/div&gt; or &lt;hr data-divider&gt;</code></div>
      </article>

      <!-- Breadcrumbs -->
      <article class="sage-card sage-component-card" data-category="navigation" data-name="breadcrumbs">
        <div class="sage-component-card__head">
          <h3>Breadcrumbs</h3>
          <span class="sage-pill">navigation</span>
        </div>
        <div class="sage-component-card__preview">
          <nav data-breadcrumbs aria-label="Breadcrumb">
            <ol>
              <li><a href="#">Home</a></li>
              <li><a href="#">Docs</a></li>
              <li><span aria-current="page">Components</span></li>
            </ol>
          </nav>
        </div>
        <p class="sage-component-card__desc">An ordered list inside a labelled nav; separators are generated, not markup.</p>
        <div class="sage-component-card__code"><code class="language-html">&lt;nav data-breadcrumbs aria-label="Breadcrumb"&gt;&lt;ol&gt;…&lt;/ol&gt;&lt;/nav&gt;</code></div>
      </article>

      <!-- Pagination -->
      <article class="sage-card sage-component-card" data-category="navigation" data-name="pagination">
        <div class="sage-component-card__head">
          <h3>Pagination</h3>
          <span class="sage-pill">navigation</span>
        </div>
        <div class="sage-component-card__preview">
          <nav data-pagination aria-label="Pages">
            <ul>
              <li><a href="#" aria-current="page">1</a></li>
              <li><a href="#">2</a></li>
              <li><a href="#">3</a></li>
            </ul>
          </nav>
        </div>
        <p class="sage-component-card__desc">Page links as a list; `aria-current` marks the active page.</p>
        <div class="sage-component-card__code"><code class="language-html">&lt;nav data-pagination aria-label="Pages"&gt;&lt;ul&gt;…&lt;/ul&gt;&lt;/nav&gt;</code></div>
      </article>

      <!-- Loading -->
      <article class="sage-card sage-component-card" data-category="feedback" data-name="loading">
        <div class="sage-component-card__head">
          <h3>Loading</h3>
          <span class="sage-pill">feedback</span>
        </div>
        <div class="sage-component-card__preview">
          <p><span data-loading role="status" aria-label="Loading"></span> Saving…</p>
        </div>
        <p class="sage-component-card__desc">A CSS spinner on an empty element; `data-size="sm|lg"` changes scale. Static under reduced motion.</p>
        <div class="sage-component-card__code"><code class="language-html">&lt;span data-loading role="status" aria-label="Loading"&gt;&lt;/span&gt;</code></div>
      </article>

      <!-- Rating -->
      <article class="sage-card sage-component-card" data-category="forms" data-name="rating">
        <div class="sage-component-card__head">
          <h3>Rating</h3>
          <span class="sage-pill">forms</span>
        </div>
        <div class="sage-component-card__preview">
          <div data-rating>
            <input type="radio" name="rate" id="rate-1" value="1"><label for="rate-1">1</label>
            <input type="radio" name="rate" id="rate-2" value="2"><label for="rate-2">2</label>
            <input type="radio" name="rate" id="rate-3" value="3"><label for="rate-3">3</label>
          </div>
        </div>
        <p class="sage-component-card__desc">A radio group restyled as selectable values; inputs stay focusable and labelled.</p>
        <div class="sage-component-card__code"><code class="language-html">&lt;div data-rating&gt;&lt;input type="radio" id="…"&gt;&lt;label for="…"&gt;1&lt;/label&gt;…&lt;/div&gt;</code></div>
      </article>

      <!-- Chat -->
      <article class="sage-card sage-component-card" data-category="data" data-name="chat">
        <div class="sage-component-card__head">
          <h3>Chat</h3>
          <span class="sage-pill">data</span>
        </div>
        <div class="sage-component-card__preview">
          <div data-chat>
            <div data-chat-bubble>Hey!</div>
            <div data-chat-bubble data-align="end">Hi there</div>
          </div>
        </div>
        <p class="sage-component-card__desc">Message bubbles aligned start by default; `data-align="end"` sends them to the end.</p>
        <div class="sage-component-card__code"><code class="language-html">&lt;div data-chat&gt;&lt;div data-chat-bubble data-align="end"&gt;…&lt;/div&gt;&lt;/div&gt;</code></div>
      </article>

      <!-- Timeline -->
      <article class="sage-card sage-component-card" data-category="data" data-name="timeline">
        <div class="sage-component-card__head">
          <h3>Timeline</h3>
          <span class="sage-pill">data</span>
        </div>
        <div class="sage-component-card__preview">
          <ul data-timeline>
            <li><time>12:00</time><p>Build started</p></li>
            <li><time>12:05</time><p>Tests passed</p></li>
          </ul>
        </div>
        <p class="sage-component-card__desc">A list with a rail and dots; each item carries a `time` and content.</p>
        <div class="sage-component-card__code"><code class="language-html">&lt;ul data-timeline&gt;&lt;li&gt;&lt;time&gt;…&lt;/time&gt;&lt;p&gt;…&lt;/p&gt;&lt;/li&gt;&lt;/ul&gt;</code></div>
      </article>

      <!-- Mockup -->
      <article class="sage-card sage-component-card" data-category="elements" data-name="mockup">
        <div class="sage-component-card__head">
          <h3>Mockup</h3>
          <span class="sage-pill">elements</span>
        </div>
        <div class="sage-component-card__preview">
          <div data-mockup="browser"><p style="padding:1rem">Preview content</p></div>
        </div>
        <p class="sage-component-card__desc">A device frame around content; `data-mockup="browser|phone|code"` picks the chrome.</p>
        <div class="sage-component-card__code"><code class="language-html">&lt;div data-mockup="browser"&gt;…&lt;/div&gt;</code></div>
      </article>

      <!-- Mask -->
      <article class="sage-card sage-component-card" data-category="elements" data-name="mask">
        <div class="sage-component-card__head">
          <h3>Mask</h3>
          <span class="sage-pill">elements</span>
        </div>
        <div class="sage-component-card__preview">
          <p><img data-mask="hexagon" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Crect width='48' height='48' fill='%235b6a3e'/%3E%3C/svg%3E" alt="Hexagon mask preview" width="48" height="48"></p>
        </div>
        <p class="sage-component-card__desc">Shapes an image; `data-mask="circle|squircle|hexagon|diamond"`.</p>
        <div class="sage-component-card__code"><code class="language-html">&lt;img data-mask="hexagon" src="…" alt=""&gt;</code></div>
      </article>

      <!-- Indicator -->
      <article class="sage-card sage-component-card" data-category="data" data-name="indicator">
        <div class="sage-component-card__head">
          <h3>Indicator</h3>
          <span class="sage-pill">data</span>
        </div>
        <div class="sage-component-card__preview">
          <p><span data-indicator><span data-badge data-tone="ok">5</span><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Crect width='40' height='40' fill='%23a3a3a3'/%3E%3C/svg%3E" alt="Indicator preview" width="40" height="40"></span></p>
        </div>
        <p class="sage-component-card__desc">Pins the first child (usually a badge) to the corner of the wrapped element.</p>
        <div class="sage-component-card__code"><code class="language-html">&lt;span data-indicator&gt;&lt;span data-badge&gt;5&lt;/span&gt;&lt;img src="…" alt=""&gt;&lt;/span&gt;</code></div>
      </article>
```

- [ ] **Step 6: Run the site tests**

Run: `npm test`
Expected: all tests pass; the catalogue count test confirms 50 cards match the counter.

- [ ] **Step 7: Commit**

```bash
git add README.md llms.txt src/pages/docs.astro src/pages/components.astro
git commit -m "Document v7 hooks and Tailwind combo; add catalogue cards"
```

## Task 8: Build, sizes, and full check

**Files:**
- Modify: all six root CSS builds, `tools/sizes.json`, managed claim files

- [ ] **Step 1: Regenerate the builds**

Run: `npm run build`
Expected: `fertig.min.css`, `fertig-classes.min.css`, and `fertig-themes.min.css` regenerate without errors.

- [ ] **Step 2: Update managed size claims**

Run: `python3 tools/sizes.py`
Expected: `tools/sizes.json` and the managed sentences in `README.md`, `llms.txt`, `src/pages/docs.astro`, `src/pages/components.astro`, `src/pages/index.astro`, and `src/components/SiteFooter.astro` update in place; no sentence shape changes.

- [ ] **Step 3: Run the full check suite**

Run: `npm run check`
Expected: release sync check, size check, all tests, site check, and package dry-run all pass.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Regenerate builds and size claims for the classless component expansion"
```

## Self-Review Checklist (for the implementer)

- Every new hook in Task 1's test is implemented in Tasks 2-5: `[data-hero]`, `[data-stats]`, `[data-divider]`, `[data-breadcrumbs]`, `[data-pagination]`, `[data-loading]`, `[data-rating]`, `[data-chat]`, `[data-chat-bubble]`, `[data-timeline]`, `[data-mockup]`, `[data-mask]`, `[data-indicator]`.
- Drawer and dropdown need no new code: `dialog[data-side]` (fertig.css:464-471) already covers drawers, and `[popover]` + `menu` (fertig.css:470-483) covers dropdowns.
- No task leaves a `TBD`, placeholder, or unreferenced function.
- Selector names are identical across the tests, CSS, docs, and catalogue cards.
