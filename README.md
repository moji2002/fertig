# fertig

[![minified size](https://img.shields.io/bundlephobia/min/fertig?label=minified&cacheSeconds=86400)](https://bundlephobia.com/package/fertig)
[![min+gzip size](https://img.shields.io/bundlephobia/minzip/fertig?label=min%2Bgzip&cacheSeconds=86400)](https://bundlephobia.com/package/fertig)

A fertig plain-CSS interface system for semantic HTML. Link one file and
write ordinary markup; fertig styles typography, forms, tables, dialogs,
popovers, navigation, feedback, and common layout patterns.

**44.0 KB raw · 9.2 KB gzipped · no build step · no dependencies · no JavaScript.**

## Use

```sh
npm install fertig
```

```css
@import "fertig";
```

Or use the CDN:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/fertig@6/fertig.min.css">
```

The optional explicit-scheme layer is a separate file:

```css
@import "fertig-themes";
```

## Semantic markup

The base stylesheet works without classes. Use native elements and these hooks
when a component needs additional behavior or anatomy:

- `[data-card]` and `[data-surface]` for panels; use `flat` or `outline` for quieter surfaces.
- `[data-badge]` for pill labels and `data-tone="ok|warn|err|info"` for status colors.
- `[data-field]` and `[data-input-group]` for compound fields.
- `[data-row]` and `[data-grid]` for layout when semantic HTML is not enough.
- `[data-item]`, `[data-empty]`, `[data-avatar]`, and `[data-skeleton]` for common feedback patterns.
- `[data-hero]`, `[data-stats]`, and `[data-divider]` for display patterns;
  `[data-breadcrumbs]` and `[data-pagination]` for navigation;
  `[data-loading]`, `[data-rating]`, `[data-chat]`, and `[data-timeline]` for
  feedback; `[data-mockup]`, `[data-mask]`, and `[data-indicator]` for media.
- `[data-stack]` for stacked cards, `nav[data-dock]` for bottom navigation, and
  `table[data-calendar]` for calendars; `[data-swap]` for on/off toggles.
  Style `input[type=color]` directly, and use `:user-invalid` for validation.
  `role="group"` with `aria-pressed` buttons gives a segmented filter.
- ARIA hooks for tabs, listboxes, segmented controls, menus, dialogs, and switches.

```html
<section data-card>
  <header>Invoices</header>
  <p>Three invoices need attention.</p>
  <span data-badge data-tone="warn">pending</span>
  <button type="submit">Review</button>
</section>
```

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

## Themes and tokens

The base follows the operating system color scheme. Load `fertig-themes.css`
and set a `data-theme` attribute on `<html>` for an explicit choice:
`fertig-light`, `fertig-dark`, `fertig-ocean`, `fertig-ember`, `fertig-violet`,
`fertig-graphite`, `fertig-lagoon`, `fertig-obsidian`, `fertig-paper`,
`fertig-mint`, `fertig-lavender`, `fertig-blush`, `fertig-sky`, `fertig-fog`,
`fertig-sakura`, `fertig-moss`, `fertig-noir`, `fertig-solar`, `fertig-arctic`,
or `fertig-terracotta`.
No legacy named themes or token aliases are included.

Override fertig tokens in your own unlayered CSS:

```css
:root {
  --fertig-accent-solid: #5b6a3e;
  --fertig-r-sm: 8px;
  --fertig-content-width: 72rem;
}
```

The main tokens are `--fertig-bg`, `--fertig-surface`, `--fertig-ink`, `--fertig-muted`,
`--fertig-accent-solid`, `--fertig-focus-ring`, `--fertig-r-sm`, `--fertig-r-md`,
`--fertig-r-lg`, and `--fertig-r-pill`.

## Development

```sh
npm install
npm run build       # regenerate all minified CSS files
npm test            # library and site tests
npm run check:sizes # verify managed size claims
npm run check:package
```

The package publishes all four CSS outputs, this README, and the MIT license.
The Astro documentation site uses the same fertig tokens and semantic hooks as
the published package.

## License

MIT
