export const THEMES = ["dust", "haldi", "mitti", "baarish", "kaajal"] as const;

export type ThemeName = (typeof THEMES)[number];

export type Colorway = {
  id: Exclude<ThemeName, "dust">;
  name: string;
  devanagari: string;
  line: string;
};

export const COLORWAYS: readonly Colorway[] = [
  { id: "haldi", name: "HALDI", devanagari: "हल्दी", line: "Turmeric yellow. Loud on grey monsoon days." },
  { id: "mitti", name: "MITTI", devanagari: "मिट्टी", line: "Clay red. The colour of the first rain on dry earth." },
  { id: "baarish", name: "BAARISH", devanagari: "बारिश", line: "Storm blue. Built for the heaviest weeks." },
  { id: "kaajal", name: "KAAJAL", devanagari: "काजल", line: "Soot black. Mud does not show. Nothing does." },
] as const;

export const THEME_ATTR = "data-theme";

export const META_THEME_COLOR = "#e8dfd0";
