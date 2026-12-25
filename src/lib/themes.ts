export interface ModeOption {
  name: "light" | "dark";
  label: string;
}
export interface ColorOption {
  name: string;
  label: string;
  light: string;
  dark: string;
}
export interface NamedOption {
  name: string;
  label: string;
}

/* The four theme levels, shared by the site picker, the playground preview,
   and the head theme bootstrap. Names are the public data-* values. */
export const modes: ModeOption[] = [
  { name: "light", label: "Light" },
  { name: "dark", label: "Dark" },
];

export const colors: ColorOption[] = [
  { name: "ocean", label: "Ocean", light: "#eef4fa", dark: "#0c1622" },
  { name: "ember", label: "Ember", light: "#faf1e8", dark: "#1c120c" },
  { name: "violet", label: "Violet", light: "#f6f1fc", dark: "#161022" },
  { name: "graphite", label: "Graphite", light: "#f5f5f5", dark: "#141414" },
  { name: "lagoon", label: "Lagoon", light: "#eaf5f3", dark: "#0b1c1c" },
  { name: "paper", label: "Paper", light: "#f7f3ec", dark: "#221c14" },
  { name: "mint", label: "Mint", light: "#f0f7f2", dark: "#0f1a12" },
  { name: "blush", label: "Blush", light: "#faf1f2", dark: "#201016" },
  { name: "moss", label: "Moss", light: "#eef5ea", dark: "#101a10" },
  { name: "noir", label: "Noir", light: "#fafafa", dark: "#000000" },
  { name: "solar", label: "Solar", light: "#faf5e8", dark: "#1c1608" },
];

export const styles: NamedOption[] = [
  { name: "editorial", label: "Editorial" },
  { name: "vintage", label: "Vintage" },
  { name: "spartan", label: "Spartan" },
  { name: "faceted", label: "Faceted" },
  { name: "dial-up", label: "Dial-up" },
];

export const radii: NamedOption[] = [
  { name: "none", label: "None" },
  { name: "sm", label: "Small" },
  { name: "md", label: "Medium" },
  { name: "lg", label: "Large" },
];
