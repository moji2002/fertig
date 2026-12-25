export interface SiteTheme {
  name: string;
  label: string;
  scheme: "light" | "dark";
  color: string;
}

/* The explicit schemes shipped in fertig-themes.css. The site picker, the
   playground preview, and the head theme bootstrap all read this list. */
export const themes: SiteTheme[] = [
  { name: "fertig-light", label: "fertig light", scheme: "light", color: "#f4f4f3" },
  { name: "fertig-dark", label: "fertig dark", scheme: "dark", color: "#1a1c19" },
  { name: "fertig-ocean", label: "fertig ocean", scheme: "dark", color: "#0c1622" },
  { name: "fertig-ember", label: "fertig ember", scheme: "dark", color: "#1c120c" },
  { name: "fertig-violet", label: "fertig violet", scheme: "dark", color: "#161022" },
  { name: "fertig-graphite", label: "fertig graphite", scheme: "dark", color: "#141414" },
  { name: "fertig-lagoon", label: "fertig lagoon", scheme: "dark", color: "#0b1c1c" },
  { name: "fertig-obsidian", label: "fertig obsidian", scheme: "dark", color: "#0e0d12" },
  { name: "fertig-paper", label: "fertig paper", scheme: "light", color: "#f7f3ec" },
  { name: "fertig-mint", label: "fertig mint", scheme: "light", color: "#f0f7f2" },
  { name: "fertig-lavender", label: "fertig lavender", scheme: "light", color: "#f5f2fa" },
  { name: "fertig-blush", label: "fertig blush", scheme: "light", color: "#faf1f2" },
  { name: "fertig-sky", label: "fertig sky", scheme: "light", color: "#f0f5fa" },
  { name: "fertig-fog", label: "fertig fog", scheme: "light", color: "#f2f4f5" },
  { name: "fertig-sakura", label: "fertig sakura", scheme: "dark", color: "#1d1218" },
  { name: "fertig-moss", label: "fertig moss", scheme: "dark", color: "#101a10" },
  { name: "fertig-noir", label: "fertig noir", scheme: "dark", color: "#000000" },
  { name: "fertig-solar", label: "fertig solar", scheme: "light", color: "#faf5e8" },
  { name: "fertig-arctic", label: "fertig arctic", scheme: "light", color: "#eef7f8" },
  { name: "fertig-terracotta", label: "fertig terracotta", scheme: "light", color: "#faf0e9" },
];
