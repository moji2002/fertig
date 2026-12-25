const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { version } = require('../package.json');

const root = path.resolve(__dirname, '..');
const pages = ['index.html', 'docs.html', 'components.html', 'blocks.html', 'playground.html'];
const major = version.split('.')[0];
const build = spawnSync('npm', ['run', 'site', '--silent'], {
  cwd: root,
  encoding: 'utf8',
});
const read = file => readFileSync(path.join(root, file), 'utf8');
const html = page => read(path.join('dist', page));

test('every generated page uses the shared fertig shell and footer', () => {
  assert.equal(build.status, 0, build.stderr || build.stdout);
  const footers = pages.map(page => {
    const footer = html(page).match(/<footer class="fertig-footer">[\s\S]*?<\/footer>/)?.[0];
    assert.ok(footer, `${page} has no fertig footer`);
    return footer.replace(/\s+/g, ' ').trim();
  });
  assert.equal(new Set(footers).size, 1, 'generated footers have drifted apart');

  for (const page of pages.slice(1)) {
    const source = html(page);
    assert.match(source, /<header class="fertig-page-head">/, `${page} has no fertig page header`);
    assert.match(source, /<nav aria-label="Breadcrumb">/, `${page} has no breadcrumb`);
    assert.match(source, /<h1 class="fertig-page-head__title">/, `${page} has no page title`);
    assert.match(source, /<p class="fertig-page-head__intro">/, `${page} has no page introduction`);
  }

  const layout = read('src/layouts/SiteLayout.astro');
  assert.doesNotMatch(layout, /fertig-classes\.css/);
  assert.match(layout, /fertig-theme/);
  assert.match(layout, /dark/);
});

test('documentation links to the visual catalogue instead of repeating it', () => {
  assert.equal(build.status, 0, build.stderr || build.stdout);
  assert.match(html('docs.html'), /href="components\.html"[^>]*>Browse the component catalogue/);
});

test('catalogue filters hide cards and the initial count is accurate', () => {
  assert.equal(build.status, 0, build.stderr || build.stdout);
  const source = html('components.html');
  const cards = (source.match(/data-card class="fertig-component-card"/g) || []).length;
  const initialCount = Number(source.match(/id="comp-count-num">(\d+)</)?.[1]);
  assert.equal(initialCount, cards, 'the catalogue count has drifted from its cards');

  const css = read('site.css');
  assert.match(css, /\.fertig-component-card\[hidden\][^{]*\{[^}]*display:\s*none/);
  assert.match(css, /@media \(width <= 46rem\)[\s\S]*?\.fertig-component-search-wrap\s*\{[^}]*flex-basis:\s*auto/);
  assert.match(css, /@media \(width <= 46rem\)[\s\S]*?\.fertig-component-filters\s*\{[^}]*overflow:\s*visible/);
});

test('documentation code reflows and the CDN pin follows the package major', () => {
  const css = read('site.css');
  const source = read('src/pages/docs.astro');
  assert.match(css, /\.fertig-doc-section pre\s*\{[^}]*white-space:\s*pre-wrap;[^}]*overflow-wrap:\s*anywhere/);
  assert.match(source, new RegExp(`https://cdn\\.jsdelivr\\.net/npm/fertig@${major}/fertig\\.min\\.css`));
});

test('every catalogue component exposes a working copy action', () => {
  assert.equal(build.status, 0, build.stderr || build.stdout);
  const source = html('components.html');
  const script = read('site.js');
  const css = read('site.css');
  const cards = (source.match(/data-card class="fertig-component-card"/g) || []).length;
  const snippets = (source.match(/class="fertig-component-card__code"/g) || []).length;
  assert.equal(snippets, cards, 'every component card needs copyable markup');
  assert.match(script, /document\.querySelectorAll\("\.fertig-component-card__code"\)\.forEach/);
  assert.match(script, /navigator\.clipboard\.writeText\(code\.textContent\)/);
  assert.match(script, /button\.dataset\.copyComponent = ""/);
  assert.match(css, /\.fertig-component-copy\[data-copied\]/);
});

test('every code example declares its language and uses one highlighter', () => {
  assert.equal(build.status, 0, build.stderr || build.stdout);
  const script = read('site.js');
  let examples = 0;
  for (const page of pages) {
    const blocks = [...html(page).matchAll(/<(?:pre\b[^>]*|div class="fertig-component-card__code")>\s*<code\b([^>]*)>/g)];
    examples += blocks.length;
    blocks.forEach(([, attributes]) => {
      assert.match(attributes, /class="[^"]*language-[^"]+"/, `${page} has a code example without a language`);
    });
  }
  assert.ok(examples >= 70, 'the code example inventory unexpectedly shrank');
  assert.match(script, /pre > code:not\(\[data-highlighted\]\), \.fertig-component-card__code > code:not\(\[data-highlighted\]\)/);
  assert.equal((script.match(/hljs\.highlight(?:Element)?\(/g) || []).length, 1);
});

test('syntax tokens are themed with fertig colors', () => {
  const css = read('site.css');
  const pairs = [
    ['.hljs-comment', 'var(--fertig-muted)'],
    ['.hljs-keyword', 'var(--fertig-info-ink)'],
    ['.hljs-string', 'var(--fertig-pos-ink)'],
    ['.hljs-number', 'var(--fertig-warn-ink)'],
    ['.hljs-name', 'var(--fertig-neg-ink)'],
    ['.hljs-title', 'var(--fertig-accent-solid)'],
  ];
  for (const [selector, color] of pairs) {
    const rule = css.split('}').find(block => block.includes(selector));
    assert.ok(rule && rule.includes(color), `${selector} should use ${color}`);
  }
});

test('the catalogue retains accessible form and list primitives', () => {
  const source = read('src/pages/components.astro');
  assert.match(source, /data-name="checkbox radio switch toggle"/);
  assert.match(source, /<input type="checkbox" role="switch" checked> Email updates/);
  assert.match(source, /&lt;input type="checkbox" role="switch" checked&gt;/);
  assert.match(source, /<fieldset>[\s\S]*?<label[^>]*for="c-workspace"[\s\S]*?<div data-input-group>/);
  assert.match(source, /<input\b[^>]*\bdata-otp\b[^>]*>/);
  assert.match(source, /autocomplete="one-time-code"/);
  assert.match(source, /inputmode="numeric"/);
  assert.match(source, /<ul\b[^>]*\brole="listbox"[^>]*>/);
  assert.match(source, /aria-label="Assignee"/);
  assert.match(source, /aria-activedescendant=/);
  assert.match(source, /role="option"[^>]*aria-selected="true"/);
});

test('navigation, skip links, and social metadata remain intact', () => {
  assert.equal(build.status, 0, build.stderr || build.stdout);
  for (const page of pages) {
    const source = html(page);
    assert.doesNotMatch(source, /<a[^>]*role="button"/, `${page} has a link exposed as a button`);
    assert.match(source, /<a class="skip-link" href="#main-content">Skip to main content<\/a>/);
    assert.equal((source.match(/<main\b/g) || []).length, 1, `${page} must have one main landmark`);
    assert.match(source, /<main\b[^>]*id="main-content"/);
    assert.match(source, /<meta property="og:image" content="https:\/\/moji2002\.github\.io\/fertig\/og\.png">/);
    assert.match(source, /<meta name="twitter:card" content="summary_large_image">/);
  }
});

test('catalogue search keeps a visible keyboard focus ring', () => {
  const css = read('site.css');
  assert.doesNotMatch(css, /\.fertig-component-search:focus\s*\{/);
  assert.match(css, /\.fertig-component-search:focus-visible\s*\{/);
  assert.doesNotMatch(css, /\.fertig-component-search:focus-visible\s*\{[^}]*outline:\s*none/);
});

test('the shared navigation uses aligned controls', () => {
  const css = read('site.css');
  assert.match(css, /\.fertig-topbar__nav a\s*\{[^}]*display:\s*inline-flex;[^}]*align-items:\s*center/);
});

test('block and catalogue previews keep usable code and dialog chrome', () => {
  const css = read('site.css');
  assert.match(css, /\.doc-nav a\[aria-current\]/);
  assert.match(css, /\.block-preview > form\s*\{[^}]*inline-size:\s*min\(100%, 30rem\);[^}]*margin-inline:\s*auto/);
  assert.match(css, /\.block-preview dialog\s*\{[^}]*width:\s*min\(36rem,/);
  assert.match(css, /\.block-code > summary\s*\{[^}]*padding-inline-end:\s*6rem/);
  assert.match(css, /\.block-code > button\s*\{[^}]*inset-block-start:\s*\.3rem/);
  assert.match(css, /\.block-code pre\s*\{[^}]*white-space:\s*pre-wrap;[^}]*overflow-wrap:\s*anywhere/);
  assert.match(css, /\.fertig-component-card__code code\s*\{[^}]*min-width:\s*0;[^}]*white-space:\s*pre-wrap;[^}]*overflow-wrap:\s*anywhere/);
});

test('catalogue and block dialog examples have accessible names', () => {
  assert.equal(build.status, 0, build.stderr || build.stdout);
  for (const page of ['components.html', 'blocks.html']) {
    const dialogs = [...html(page).matchAll(/<dialog\b[^>]*>/g)].map(match => match[0]);
    assert.ok(dialogs.length, `${page} has no dialog example`);
    dialogs.forEach(dialog => assert.match(dialog, /aria-(?:label|labelledby)="[^"]+"/));
  }
});

test('the landing page teaches an escaped quick start without the old workbench', () => {
  assert.equal(build.status, 0, build.stderr || build.stdout);
  const source = html('index.html');
  const script = read('site.js');
  const css = read('site.css');
  assert.doesNotMatch(source, /<dialog\b/);
  assert.match(source, /&lt;link rel="stylesheet" href="fertig\.min\.css"&gt;/);
  assert.match(source, /<h1>/);
  assert.match(source, /href="docs\.html"/);
  assert.match(source, /href="components\.html"/);
  assert.doesNotMatch(script, /data-hero-editor/);
  assert.doesNotMatch(script, /getElementById\("tune"\)/);
  assert.doesNotMatch(css, /\.fertig-workbench/);
  assert.doesNotMatch(css, /\.fertig-token-controls/);
});

test('block copy markup removes Astro development metadata', () => {
  const source = read('src/pages/blocks.astro');
  assert.match(source, /preview\.cloneNode\(true\)/);
  assert.match(source, /name\.startsWith\(['"]data-astro-source-['"]\)/);
  assert.match(source, /removeAttribute\(name\)/);
  assert.match(source, /const formatNode = \(node, depth\) =>/);
  assert.match(source, /const openingTag = element =>/);
  assert.match(source, /return formatHTML\(snapshot\)/);
});

test('the catalogue teaches complete keyboard-operable tabs', () => {
  const source = read('src/pages/components.astro');
  const sample = source.match(/<!-- Tabs -->[\s\S]*?<div class="fertig-component-card__code"><code\b[^>]*>([\s\S]*?)<\/code>/)?.[1];
  assert.ok(sample, 'the Tabs code sample is missing');
  assert.match(sample, /aria-controls=/);
  assert.match(sample, /role="tabpanel"/);
  assert.match(sample, /aria-labelledby=/);
  assert.match(sample, /tabindex=/);

  const script = read('site.js');
  assert.match(script, /item\.tabIndex = on \? 0 : -1/);
  assert.match(script, /event\.key === "Home"/);
  assert.match(script, /event\.key === "End"/);
});

test('the theme and token controls use only the fertig contract', () => {
  const script = read('site.js');
  const css = read('site.css');
  const topbarHtml = html('docs.html');
  assert.match(topbarHtml, /data-mode-pick="light"/);
  assert.match(topbarHtml, /data-mode-pick="dark"/);
  assert.match(topbarHtml, /data-color-pick="ocean"/);
  assert.match(topbarHtml, /data-style-pick="editorial"/);
  assert.match(topbarHtml, /data-radius-pick="none"/);
  const playgroundHtml = html('playground.html');
  assert.match(playgroundHtml, /data-pg-mode/);
  assert.match(playgroundHtml, /data-pg-color/);
  assert.match(playgroundHtml, /data-pg-style/);
  assert.match(playgroundHtml, /data-pg-radius/);
  assert.match(playgroundHtml, /value="ocean"/);
  assert.doesNotMatch(playgroundHtml, /value="(?:forest|aqua|retro|coffee|night|cyberpunk|synthwave|blossom)"/);
  assert.match(script, /fertig-mode/);
  assert.match(script, /fertig-radius/);
  assert.match(css, /--fertig-accent-solid/);
  assert.match(css, /--fertig-r-sm/);
  assert.doesNotMatch(script, /data-accent/);
});
