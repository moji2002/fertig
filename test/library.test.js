const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const css = readFileSync(path.join(root, 'fertig.css'), 'utf8');
const classes = readFileSync(path.join(root, 'fertig-classes.css'), 'utf8');
const themes = readFileSync(path.join(root, 'fertig-themes.css'), 'utf8');

test('Sage semantic hooks and optional classes are present', () => {
  for (const selector of [
    '[data-field]', '[data-input-group]', 'input[data-otp]', '[role=listbox]',
    '[role=option]', '[data-surface]', '[data-card]', '[data-item]', '[data-empty]',
    '[data-badge]', '[data-row]', '[data-grid]',
  ]) {
    assert.ok(css.includes(selector), `missing ${selector}`);
  }
  for (const selector of [
    '.sage-btn', '.sage-btn--primary', '.sage-icon-btn', '.sage-pill',
    '.sage-input', '.sage-field', '.sage-card', '.sage-data-card',
    '.sage-banner', '.sage-empty', '.sage-tabs', '.sage-table',
  ]) {
    assert.ok(classes.includes(selector), `missing ${selector}`);
  }
});

test('body-level page containers are not width constrained', () => {
  const shell = css.match(/body > \*,\s*body > :where\([^)]*\) > \* \{([^}]*)\}/)?.[1] ?? '';
  assert.ok(shell, 'missing body-level page container rule');
  assert.doesNotMatch(shell, /max-width/);
  assert.match(shell, /padding-inline:\s*var\(--sage-gutter\)/);
});

test('disabled buttons cannot retain an enabled filled treatment', () => {
  const disabled = css.match(/:is\(button, \[type=submit\], \[type=button\], \[type=reset\]\):disabled \{([^}]*)\}/)?.[1] ?? '';
  assert.ok(disabled, 'missing disabled button override');
  assert.match(disabled, /background:\s*var\(--sage-pill-bg\)/);
  assert.match(disabled, /border-color:\s*var\(--sage-hairline\)/);
  assert.match(disabled, /color:\s*var\(--sage-muted\)/);
  assert.match(disabled, /box-shadow:\s*none/);
  assert.ok(
    css.indexOf(':is(button, [type=submit], [type=button], [type=reset]):disabled') >
      css.indexOf('[type=submit], button[data-variant=primary]'),
    'disabled treatment must follow the primary treatment',
  );
});

test('Sage controls use compact geometry and explicit scheme names', () => {
  assert.match(css, /border-radius:\s*var\(--sage-r-pill\)/);
  assert.match(css, /min-height:\s*36px/);
  assert.match(classes, /\.sage-card\s*\{[\s\S]*?border-radius:\s*var\(--sage-r-md\)/);
  assert.match(classes, /\.sage-input\s*\{[\s\S]*?height:\s*36px/);
  assert.match(themes, /data-theme="sage-light"/);
  assert.match(themes, /data-theme="sage-dark"/);
  assert.doesNotMatch(themes, /data-theme=["']?(?:forest|aqua|retro|coffee|night|cyberpunk|synthwave|blossom)/);
});

test('old visual class aliases are not shipped', () => {
  for (const file of [css, classes, themes]) {
    assert.doesNotMatch(file, /\.primary\s*[{,]/);
    assert.doesNotMatch(file, /\.badge\s*[{,]/);
    assert.doesNotMatch(file, /\.card\s*[{,]/);
    assert.doesNotMatch(file, /\.row\s*[{,]/);
    assert.doesNotMatch(file, /\.grid\s*[{,]/);
  }
});

test('input group buttons keep a visible text color', () => {
  const rule = css.match(/\[data-input-group\] > button \{([^}]*)\}/)?.[1] ?? '';
  assert.ok(rule, 'missing input group button rule');
  assert.match(rule, /background:\s*transparent/);
  assert.match(rule, /color:\s*var\(--sage-ink\)/);
});

test('card children do not double their margins inside the flex gap', () => {
  assert.match(css, /\[data-card\] > \* \{ margin-block: 0; \}/);
  assert.match(css, /\[data-card\] > footer \{ margin-top: auto/);
});

test('popover menu reset is scoped to menu containers', () => {
  assert.doesNotMatch(css, /\[popover\] :is\(a, button\):not\(:disabled\)/);
  assert.match(css, /\[popover\] :is\(ul, menu, \[role=menu\]\) :is\(a, button\):not\(:disabled\)/);
});

test('focus ring outranks component box-shadows', () => {
  assert.match(css, /:focus-visible:focus-visible \{ outline: 0; box-shadow: var\(--sage-focus-ring\); \}/);
});

test('additional classless components are present', () => {
  for (const selector of [
    'input[type=color]', ':user-invalid', '[data-swap]', '[data-swap-on]',
    '[role=group]', 'nav[data-dock]', 'table[data-calendar]', '[data-stack]',
  ]) {
    assert.ok(css.includes(selector), `missing ${selector}`);
  }
});
