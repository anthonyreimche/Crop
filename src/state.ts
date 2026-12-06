// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// The crop tool's view state, never part of the edit: whether crop mode is on,
// and the composition guide. Ephemeral: it starts closed, on the thirds, each
// session, as core's did. The crop's options (constrain to image, aspect lock)
// live in a shared variable, so the Transform extension refits the crop the
// way this panel would. The level gesture, the grid and the custom and saved
// ratios are the extension's settings, which persist.

import { React, api } from "./rt";
import { GRID_SIZES, nextGuide, type CropGuide } from "./crop-guides";

interface CropMode {
  cropping: boolean;
  guide: CropGuide;
  /** 0-3: identity / mirror-x / mirror-y / 180°. */
  guideFlip: number;
}

let mode: CropMode = { cropping: false, guide: "thirds", guideFlip: 0 };
const listeners = new Set<() => void>();

const set = (partial: Partial<CropMode>) => {
  mode = { ...mode, ...partial };
  for (const listener of listeners) listener();
};

export const cropMode = (): CropMode => mode;
export const setCropping = (cropping: boolean) => mode.cropping !== cropping && set({ cropping });
export const setGuide = (guide: CropGuide) => set({ guide });
export const cycleGuide = () => set({ guide: nextGuide(mode.guide) });
export const cycleGuideFlip = () => set({ guideFlip: (mode.guideFlip + 1) % 4 });

export const subscribeCropMode = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** React hook: the crop tool's view state. */
export const useCropMode = (): CropMode => React.useSyncExternalStore(subscribeCropMode, cropMode);

/** Back to closed, on the thirds (tests, and a new activation). */
export const resetCropMode = () => set({ cropping: false, guide: "thirds", guideFlip: 0 });

/** Whether a crop keeps inside the image, and its aspect lock: -1 the image's
 *  own, 0 free, else width over height in pixels. */
export interface CropOptions {
  constrain: boolean;
  aspect: number;
}

export const OPTIONS = "safelight.crop.options";
const INITIAL: CropOptions = { constrain: true, aspect: -1 };

export function registerOptions(): void {
  api.variables.register<CropOptions>(OPTIONS, {
    initial: INITIAL,
    description: "Crop & Straighten: whether a crop keeps inside the image, and its aspect lock.",
  });
}

export const cropOptions = (): CropOptions => api.variables.get<CropOptions>(OPTIONS)?.value ?? INITIAL;

export const setCropOptions = (partial: Partial<CropOptions>) =>
  void api.variables.update<CropOptions>(OPTIONS, (current) => ({ ...current, ...partial }));

/** React hook: the crop's options. */
export function useCropOptions(): CropOptions {
  const [options, setOptions] = React.useState(cropOptions);
  React.useEffect(() => api.variables.subscribe<CropOptions>(OPTIONS, (s) => setOptions(s.value)), []);
  return options;
}

/** The decoded image's width over its height: the source's own size once it
 *  has a frame, the photo's stored size before. Decode paths disagree on
 *  baking EXIF orientation, so the stored size can be transposed. */
export function imageAspect(): number {
  const { sourceSize } = api.stores.useDevelopStore.getState();
  if (sourceSize.width > 0 && sourceSize.height > 0) return sourceSize.width / sourceSize.height;
  const { photos, activePhotoId } = api.stores.useCatalogStore.getState();
  const photo = photos.find((p) => p.id === activePhotoId);
  return photo && photo.width > 0 && photo.height > 0 ? photo.width / photo.height : 1;
}

/** React hook: imageAspect, kept up to date with the source's first frame and
 *  with a switch or rotate of the open photo. */
export function useImageAspect(): number {
  api.stores.useDevelopStore((s) => s.sourceSize);
  api.stores.useCatalogStore((s) => {
    const photo = s.photos.find((p) => p.id === s.activePhotoId);
    return photo ? `${photo.width}x${photo.height}` : "";
  });
  return imageAspect();
}

/** What draws the level line: Ctrl/⌘-drag, or a right-button drag. A setting
 *  of this extension's, under Preferences ▸ Extensions. */
export type LevelWith = "ctrl" | "right";

export const LEVEL_WITH = "levelWith";

// The grid's settings: its colour and opacity under Preferences, Show grid and
// the grid size from the panel.
export const SHOW_GRID = "showGrid";
export const GRID_SIZE = "gridSize";
export const GRID_COLOUR = "gridColour";
export const GRID_OPACITY = "gridOpacity";

const GRID_KEYS: ReadonlySet<string> = new Set([SHOW_GRID, GRID_SIZE, GRID_COLOUR, GRID_OPACITY]);
const OPACITY = { min: 10, max: 100, initial: 40 } as const;

export function registerPreferences(): void {
  api.registerSettings({
    title: "Crop & Straighten",
    fields: [
      {
        key: LEVEL_WITH,
        label: "Level line",
        hint: "How you draw a line along the horizon or an edge to level the photo while cropping. Right-drag leaves Ctrl-drag to crop as a plain drag.",
        type: "select",
        default: "ctrl",
        options: [
          { value: "ctrl", label: "Ctrl-drag" },
          { value: "right", label: "Right-drag" },
        ],
      },
      {
        key: GRID_COLOUR,
        label: "Grid colour",
        hint: "The colour of the grid's lines. Black shows better over bright photos.",
        type: "select",
        default: "white",
        options: [
          { value: "white", label: "White" },
          { value: "black", label: "Black" },
        ],
      },
      {
        key: GRID_OPACITY,
        label: "Grid opacity",
        hint: "How strongly the grid's lines show, in percent.",
        type: "number",
        default: OPACITY.initial,
        min: OPACITY.min,
        max: OPACITY.max,
        step: 5,
      },
    ],
  });
}

export const levelWith = (): LevelWith => (api.settings.get<string>(LEVEL_WITH, "ctrl") === "right" ? "right" : "ctrl");

/** React hook: the level-line gesture, following a change in Preferences. */
export function useLevelWith(): LevelWith {
  const [value, setValue] = React.useState(levelWith);
  React.useEffect(
    () =>
      api.settings.onChange((key) => {
        if (key === LEVEL_WITH) setValue(levelWith());
      }),
    [],
  );
  return value;
}

export interface GridOptions {
  show: boolean;
  /** Cells each way. */
  size: number;
  colour: "white" | "black";
  /** Percent. */
  opacity: number;
}

/** A stored number, whole and within its range; anything else reads as its
 *  initial value. Preferences and other windows write these too. */
const wholeIn = (value: unknown, range: { min: number; max: number; initial: number }): number =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(range.max, Math.max(range.min, Math.round(value))) : range.initial;

export const gridOptions = (): GridOptions => ({
  show: api.settings.get<unknown>(SHOW_GRID, false) === true,
  size: wholeIn(api.settings.get<unknown>(GRID_SIZE, GRID_SIZES.initial), GRID_SIZES),
  colour: api.settings.get<unknown>(GRID_COLOUR, "white") === "black" ? "black" : "white",
  opacity: wholeIn(api.settings.get<unknown>(GRID_OPACITY, OPACITY.initial), OPACITY),
});

export const setShowGrid = (show: boolean) => api.settings.set(SHOW_GRID, show);
export const toggleGrid = () => setShowGrid(!gridOptions().show);
export const setGridSize = (size: number) => api.settings.set(GRID_SIZE, wholeIn(size, GRID_SIZES));

/** The SVG stroke of the grid's lines. */
export const gridStroke = ({ colour, opacity }: GridOptions): string => {
  const rgb = colour === "black" ? "0, 0, 0" : "255, 255, 255";
  return `rgba(${rgb}, ${opacity / 100})`;
};

/** React hook: the grid's settings, following a change from the panel,
 *  Preferences, the shortcut or another window. */
export function useGridOptions(): GridOptions {
  const [value, setValue] = React.useState(gridOptions);
  React.useEffect(
    () =>
      api.settings.onChange((key) => {
        if (GRID_KEYS.has(key)) setValue(gridOptions());
      }),
    [],
  );
  return value;
}

/** A width:height, each a positive number as typed. */
export interface Ratio {
  width: number;
  height: number;
}

/** A ratio kept in the panel's list. An empty name lists it by its width:height. */
export interface SavedRatio extends Ratio {
  name: string;
}

// The custom ratio's fields and the saved ratios, kept across restarts.
export const CUSTOM_RATIO = "customRatio";
export const SAVED_RATIOS = "savedRatios";

const INITIAL_CUSTOM: Ratio = { width: 16, height: 10 };

const positive = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value > 0;

const asRatio = (value: unknown): Ratio | null =>
  typeof value === "object" && value !== null && "width" in value && "height" in value && positive(value.width) && positive(value.height)
    ? { width: value.width, height: value.height }
    : null;

const asSaved = (value: unknown): SavedRatio | null => {
  const ratio = asRatio(value);
  if (!ratio || typeof value !== "object" || value === null || !("name" in value) || typeof value.name !== "string") return null;
  return { name: value.name, ...ratio };
};

export const ratioText = ({ width, height }: Ratio): string => `${width}:${height}`;

export const savedLabel = (saved: SavedRatio): string => saved.name || ratioText(saved);

export const customRatio = (): Ratio => asRatio(api.settings.get<unknown>(CUSTOM_RATIO, null)) ?? INITIAL_CUSTOM;

export const setCustomRatio = (ratio: Ratio) => api.settings.set(CUSTOM_RATIO, ratio);

export function savedRatios(): SavedRatio[] {
  const stored = api.settings.get<unknown>(SAVED_RATIOS, []);
  if (!Array.isArray(stored)) return [];
  return stored.map(asSaved).filter((s): s is SavedRatio => s !== null);
}

/** Save `ratio` under `name`, trimmed, in place of any saved ratio listed the same way. */
export function saveRatio(name: string, ratio: Ratio): void {
  const next: SavedRatio = { name: name.trim(), width: ratio.width, height: ratio.height };
  const label = savedLabel(next);
  api.settings.set(SAVED_RATIOS, [...savedRatios().filter((s) => savedLabel(s) !== label), next]);
}

export const deleteRatio = (label: string) =>
  api.settings.set(
    SAVED_RATIOS,
    savedRatios().filter((s) => savedLabel(s) !== label),
  );

/** React hook: a setting read through `read`, following a change from the
 *  panel or another window. */
function useSetting<T>(key: string, read: () => T): T {
  const [value, setValue] = React.useState(read);
  React.useEffect(
    () =>
      api.settings.onChange((changed) => {
        if (changed === key) setValue(read());
      }),
    [key, read],
  );
  return value;
}

export const useCustomRatio = (): Ratio => useSetting(CUSTOM_RATIO, customRatio);

export const useSavedRatios = (): SavedRatio[] => useSetting(SAVED_RATIOS, savedRatios);
