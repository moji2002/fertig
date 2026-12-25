const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const base = readFileSync(path.join(root, 'fertig.css'), 'utf8');
const themes = readFileSync(path.join(root, 'fertig-themes.css'), 'utf8');

test('fertig tokens replace the old visual contract', () => {
  assert.match(base, /--fertig-bg:\s*light-dark\(#f4f4f3, #1a1c19\)/);
  assert.match(base, /--fertig-surface:\s*light-dark\(#ffffff, #232620\)/);
  assert.match(base, /--fertig-accent-solid:\s*light-dark\(#5b6a3e, #8aa05a\)/);
  assert.match(base, /--fertig-muted:\s*light-dark\(#6f6f6f, #999790\)/);
  assert.doesNotMatch(base, /\[data-accent=/);
  assert.doesNotMatch(themes, /data-theme=["']?(?:forest|aqua|retro|coffee|night|cyberpunk|synthwave|blossom)/);
});

test('the theme entry point exists', () => {
  assert.match(themes, /data-theme="light"/);
  assert.match(themes, /data-theme="dark"/);
});

test('twenty-five explicit themes ship', () => {
  for (const name of [
    'light', 'dark', 'ocean', 'ember', 'violet',
    'graphite', 'lagoon', 'obsidian', 'paper', 'mint',
    'lavender', 'blush', 'sky', 'fog', 'sakura',
    'moss', 'noir', 'solar', 'arctic', 'terracotta',
    'classic', 'flat', 'elegant', 'sharp', 'windows-98',
  ]) {
    assert.match(themes, new RegExp(`data-theme="${name}"`), `${name} missing from fertig-themes.css`);
  }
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

test('fertig semantic color pairs clear WCAG AA', () => {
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

test('every tinted theme clears WCAG AA', () => {
  let checked = 0;
  for (const [, name, body] of themes.matchAll(/:root\[data-theme="([^"]+)"\]\s*\{([^}]*)\}/g)) {
    const token = tokenName => body.match(new RegExp(`--fertig-${tokenName}:\\s*(#[0-9a-f]{6})`))?.[1];
    const bg = token('bg');
    if (!bg) continue; // light/dark only set color-scheme; their pairs are covered above
    const pairs = [
      [token('ink'), bg, 'ink/bg'],
      [token('ink-2'), token('surface'), 'ink-2/surface'],
      [token('muted'), bg, 'muted/bg'],
      [token('accent-solid'), bg, 'accent-solid/bg'],
      [token('accent-ink'), token('accent'), 'accent-ink/accent'],
    ];
    for (const [foreground, background, label] of pairs) {
      assert.ok(contrast(foreground, background) >= 4.5,
        `${name} ${label}: ${foreground} on ${background} has contrast ${contrast(foreground, background).toFixed(2)}`);
    }
    checked += 1;
  }
  assert.equal(checked, 23, 'expected twenty-three tinted themes');
});

test('shape themes restyle radii, shadows, and fonts', () => {
  const block = name =>
    themes.match(new RegExp(`:root\\[data-theme="${name}"\\]\\s*\\{([^}]*)\\}`))?.[1] ?? '';
  for (const name of ['sharp', 'windows-98']) {
    const body = block(name);
    for (const token of ['r-xs', 'r-sm', 'r-md', 'r-lg', 'r-pill']) {
      assert.match(body, new RegExp(`--fertig-${token}:\\s*0\\b`),
        `${name} should zero --fertig-${token}`);
    }
  }
  for (const name of ['flat', 'windows-98']) {
    const body = block(name);
    for (const token of ['shadow-1', 'shadow-2', 'shadow-3']) {
      assert.match(body, new RegExp(`--fertig-${token}:\\s*none\\b`),
        `${name} should remove --fertig-${token}`);
    }
  }
  assert.match(block('windows-98'), /--fertig-font-sans:\s*Tahoma/);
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

test('the classes layer is not shipped', () => {
  for (const file of ['fertig-classes.css', 'fertig-classes.min.css']) {
    assert.ok(!existsSync(path.join(root, file)), `${file} must be removed`);
  }
});
