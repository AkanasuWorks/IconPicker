export type PageKind = "organizer" | "picker";
export function renderPage(kind: PageKind, options: {
  nonce: string;
  cspSource: string;
  bridgeAsset: string;
  asset(name: string): string;
}): string;
export const model: {
  validate(layout: unknown, icons: Array<{id: string}>): boolean;
};

export const defaultLayout: unknown;

export type IconDirection = "center" | "up" | "up-right" | "right" | "down-right" |
  "down" | "down-left" | "left" | "up-left";
export interface IconAppearance {
  id: string;
  name: string;
  ids: string[];
  basicIcon?: string | null;
}
export interface IconFamily {
  ids: string[];
  representative?: string;
  representativeKind?: "letter" | "number";
  basicIcon?: string | null;
  appearances?: IconAppearance[];
}
export interface IconLayout {
  version: 1;
  sections: Array<{id: string; name: string; category?: string; families: IconFamily[]}>;
  matrix?: Record<string, unknown>;
  iconDetails?: Record<string, {
    direction?: IconDirection | "";
    placementAngle?: number;
    symbolKind?: "letter" | "number" | "none" | "";
    symbolValue?: string;
  }>;
}
export const variants: {
  validate(layout: IconLayout): boolean;
  appearances(family: IconFamily): IconAppearance[];
  addAppearance(layout: IconLayout, familyId: string, id: string, name: string): IconLayout;
  moveToAppearance(layout: IconLayout, familyId: string, ids: string[], targetId: string): IconLayout;
  mergeAppearance(layout: IconLayout, familyId: string, sourceId: string, targetId: string): IconLayout;
  bindModifier(layout: IconLayout, id: string, modifierId: string, keepInOther?: boolean): IconLayout;
  promoteModifier(layout: IconLayout, modifierId: string): IconLayout;
  radialPositions<T extends {id: string; direction?: IconDirection}>(items: T[], innerRadius?: number): Array<T & {x: number; y: number}>;
};

export interface IconPickerColor {
  id: string;
  label: string;
  value: string;
}
export interface IconPickerLoadMessage {
  type: "load";
  layout: IconLayout;
  selected?: string;
  selectedColor?: string;
  palette?: IconPickerColor[];
  history?: Array<string | {id: string; colorId?: string}>;
}
export type IconPickerMessage =
  | {type: "ready"}
  | {type: "selected"; id: string; colorId?: string}
  | {type: "cancel"};
