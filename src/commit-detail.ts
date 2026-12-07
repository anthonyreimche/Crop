// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// What a crop or straighten step says it did, for History: the values as the
// panel shows them, since the stored straighten has the slider's opposite sign.

import type { CropRect } from "./safelight";

const percent = (fraction: number): string => `${Math.round(fraction * 100)}%`;

/** The crop's size as a share of the photo. */
export const cropDetail = (crop: CropRect): string => `${percent(crop.width)} × ${percent(crop.height)}`;

/** The angle as the Straighten slider shows it. */
export const straightenDetail = (stored: number): string => `${Math.round(-stored * 10) / 10}°`;

export const RESET_DETAIL = "Whole photo, level";
