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
  sections: Array<{id: string; name: string; category?: string; iconId?: string; families: IconFamily[]}>;
  categoryIcons?: Record<string, string>;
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
  /** Defaults to Japanese for picker controls and bundled catalog labels. */
  locale?: "ja" | "en";
  selected?: string;
  /** Whether the host provides its own color dialog. Omit to use the legacy palette, if supplied. */
  colorPicker?: boolean;
  selectedColor?: string;
  /** Optional six-digit hex preview color for a host-owned color ID. */
  selectedColorValue?: string;
  /** @deprecated Prefer colorPicker and a host dialog. */
  palette?: IconPickerColor[];
  history?: Array<string | {id: string; colorId?: string; colorValue?: string}>;
}
export interface IconPickerOpenColorMessage {
  type: "open-color-picker";
  requestId: number;
  /** Selected icon ID. */
  id: string;
  colorId?: string;
  /** Position relative to the picker's own viewport. */
  anchor: {x: number; y: number; width: number; height: number};
}
export interface IconPickerColorResultMessage {
  type: "color-picker-result";
  requestId: number;
  /** Omit to cancel; use null to reset to the default color. */
  color?: {id: string; value?: string} | null;
}
/** Optional persistence reply from a host that stores selection history. */
export type IconPickerHistoryResultMessage =
  | {type: "history-cleared"}
  | {type: "clear-history-failed"};
export type IconPickerMessage =
  | {type: "ready"}
  | {type: "clear-history"}
  | IconPickerOpenColorMessage
  | {type: "selected"; id: string; colorId?: string; colorValue?: string}
  | {type: "cancel"};
