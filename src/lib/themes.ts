export interface SiteTheme {
  name: string;
  label: string;
  scheme: "light" | "dark";
  color: string;
}

/* The explicit schemes shipped in fertig-themes.css. The site picker, the
   playground preview, and the head theme bootstrap all read this list.
   Names are the public data-theme values; labels are picker display text. */
export const themes: SiteTheme[] = [
  { name: "light", label: "Light", scheme: "light", color: "#f4f4f3" },
  { name: "dark", label: "Dark", scheme: "dark", color: "#1a1c19" },
  { name: "ocean", label: "Ocean", scheme: "dark", color: "#0c1622" },
  { name: "ember", label: "Ember", scheme: "dark", color: "#1c120c" },
  { name: "violet", label: "Violet", scheme: "dark", color: "#161022" },
  { name: "graphite", label: "Graphite", scheme: "dark", color: "#141414" },
  { name: "lagoon", label: "Lagoon", scheme: "dark", color: "#0b1c1c" },
  { name: "obsidian", label: "Obsidian", scheme: "dark", color: "#0e0d12" },
  { name: "paper", label: "Paper", scheme: "light", color: "#f7f3ec" },
  { name: "mint", label: "Mint", scheme: "light", color: "#f0f7f2" },
  { name: "lavender", label: "Lavender", scheme: "light", color: "#f5f2fa" },
  { name: "blush", label: "Blush", scheme: "light", color: "#faf1f2" },
  { name: "sky", label: "Sky", scheme: "light", color: "#f0f5fa" },
  { name: "fog", label: "Fog", scheme: "light", color: "#f2f4f5" },
  { name: "sakura", label: "Sakura", scheme: "dark", color: "#1d1218" },
  { name: "moss", label: "Moss", scheme: "dark", color: "#101a10" },
  { name: "noir", label: "Noir", scheme: "dark", color: "#000000" },
  { name: "solar", label: "Solar", scheme: "light", color: "#faf5e8" },
  { name: "arctic", label: "Arctic", scheme: "light", color: "#eef7f8" },
  { name: "terracotta", label: "Terracotta", scheme: "light", color: "#faf0e9" },
  { name: "vintage", label: "Vintage", scheme: "light", color: "#ececec" },
  { name: "spartan", label: "Spartan", scheme: "light", color: "#fafafa" },
  { name: "gilded", label: "Gilded", scheme: "dark", color: "#141210" },
  { name: "faceted", label: "Faceted", scheme: "light", color: "#f5f5f5" },
  { name: "dial-up", label: "Dial-up", scheme: "light", color: "#c0c0c0" },
];
