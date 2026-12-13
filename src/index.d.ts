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
