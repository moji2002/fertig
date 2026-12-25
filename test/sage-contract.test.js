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
  assert.doesNotMatch(themes, /--fertig-/);
  assert.doesNotMatch(themes, /data-theme=["']?(?:forest|aqua|retro|coffee|night|cyberpunk|synthwave|blossom)/);
});

test('the new class and theme entry points exist', () => {
  assert.match(classes, /\.sage-btn\s*\{/);
  assert.match(classes, /\.sage-btn--primary\s*\{/);
  assert.match(classes, /\.sage-pill\s*\{/);
  assert.match(themes, /data-theme="sage-light"/);
  assert.match(themes, /data-theme="sage-dark"/);
});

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
