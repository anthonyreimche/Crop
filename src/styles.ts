// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// The look core gave the Crop & Straighten panel and the crop box with
// Tailwind utilities, as plain CSS (the app's Tailwind build never scans an
// extension). `:where()` drops every rule to zero specificity, so a stylesheet
// that restyles the panel or its buttons wins over them.

import type { UITokens } from "./safelight";

const P = "safelight-crop";

export const cls = {
  grid: `${P}-grid`,
  colon: `${P}-colon`,
  customButton: `${P}-custom-button`,
  stack: `${P}-stack`,
  savedRow: `${P}-saved-row`,
  grow: `${P}-grow`,
  saveForm: `${P}-save-form`,
  canvas: `${P}-canvas`,
  layer: `${P}-layer`,
  dim: `${P}-dim`,
  box: `${P}-box`,
  handle: `${P}-handle`,
  readout: `${P}-readout`,
  guide: `${P}-guide`,
  guideHalo: `${P}-guide-halo`,
  photoGrid: `${P}-photo-grid`,
} as const;

export function cropCss(t: UITokens): string {
  return `
:where(.${cls.grid}) { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.25rem; }
:where(.${cls.colon}) { font-size: ${t.textSm}; color: ${t.textMuted}; }
:where(.${cls.customButton}) { min-width: 0; flex: 1 1 0%; }
/* The saved ratios' list and name field, as Export lists and names its presets. */
:where(.${cls.stack}) { display: flex; flex-direction: column; gap: 0.25rem; }
:where(.${cls.savedRow}) { display: flex; align-items: center; gap: 0.25rem; }
:where(.${cls.grow}) { flex: 1; min-width: 0; }
:where(.${cls.saveForm}) { display: flex; gap: 0.25rem; }
:where(.${cls.canvas}) { position: absolute; inset: 0; touch-action: none; }
:where(.${cls.layer}) { pointer-events: none; position: absolute; inset: 0; }
/* Translucent so the cropped-out image stays visible, darkened, rather than hidden. */
:where(.${cls.dim}) { fill: rgba(0, 0, 0, 0.55); }
:where(.${cls.box}) { pointer-events: none; position: absolute; border: 1px solid ${t.textPrimary}; box-shadow: 0 0 0 1px ${t.surface0}, inset 0 0 0 1px ${t.surface0}; }
:where(.${cls.handle}) { pointer-events: none; position: absolute; width: 0.625rem; height: 0.625rem; transform: translate(-50%, -50%); border-radius: 0.125rem; border: 1px solid ${t.surface0}; background: ${t.textPrimary}; }
:where(.${cls.readout}) { pointer-events: none; position: absolute; border-radius: 0.25rem; background: ${t.surface0}; padding: 0.125rem 0.375rem; font-size: 11px; font-variant-numeric: tabular-nums; color: ${t.textPrimary}; white-space: nowrap; }
:where(.${cls.guide}) { stroke: ${t.textPrimary}; stroke-opacity: 0.85; }
:where(.${cls.guideHalo}) { stroke: ${t.surface0}; stroke-width: 3; }
:where(.${cls.photoGrid}) { pointer-events: none; position: absolute; overflow: hidden; }
`;
}
