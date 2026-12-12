// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// The Develop "Crop & Straighten" panel: Crop / Done, aspect presets, a
// custom ratio and the saved ones, Straighten, the composition guides, Constrain to image, Show
// grid and Reset. Until Safelight 3.2.0 it was core's built-in.

import { RESET_DETAIL, cropDetail, straightenDetail } from "./commit-detail";
import { React, api } from "./rt";
import type { CropRect } from "./safelight";
import { computeCropForAspect, fitCropToImage } from "./crop-maths";
import { buildInverseTransform } from "./transform";
import { CROP_GUIDES, GRID_SIZES } from "./crop-guides";
import { DEFAULT_CROP, STRAIGHTEN_MAX } from "./defaults";
import {
  deleteRatio,
  ratioText,
  saveRatio,
  savedLabel,
  setCropOptions,
  setCustomRatio,
  setCropping,
  setGridSize,
  setGuide,
  setShowGrid,
  useCropMode,
  useCropOptions,
  useCustomRatio,
  useGridOptions,
  useImageAspect,
  useLevelWith,
  useSavedRatios,
} from "./state";
import { cls } from "./styles";

// ratio is width:height in pixels. 0 = Free (no lock); -1 = Original (locks to
// the source image's own aspect, resolved per photo). Locked ratios can be
// dragged into either orientation (3:2 ⇄ 2:3) from the handles.
export const ASPECTS: { label: string; ratio: number }[] = [
  { label: "Free", ratio: 0 },
  { label: "Original", ratio: -1 },
  { label: "1:1", ratio: 1 },
  { label: "3:2", ratio: 3 / 2 },
  { label: "4:3", ratio: 4 / 3 },
  { label: "16:9", ratio: 16 / 9 },
];

export function CropPanel() {
  const { Panel, Slider } = api.components;
  const { Button, NumberInput, Row, Section, Stack, TextInput, Toggle } = api.ui;
  const useDevelopStore = api.stores.useDevelopStore;
  const { cropping, guide } = useCropMode();
  const { constrain, aspect: cropAspect } = useCropOptions();
  const levelWith = useLevelWith();
  const grid = useGridOptions();
  const straighten = useDevelopStore((s) => s.params.straighten);
  const transform = useDevelopStore((s) => s.params.transform);
  const crop = useDevelopStore((s) => s.params.crop);
  const setParam = useDevelopStore((s) => s.setParam);
  const commitEdit = useDevelopStore((s) => s.commitEdit);
  const aspect = useImageAspect();
  const held = api.develop.useCanvasToolHeld();
  const t = api.i18n.useT();

  // Another tool or a picker took the canvas: crop mode is left.
  React.useEffect(() => {
    if (cropping && !held) setCropping(false);
  }, [cropping, held]);

  // The crop as it was before a straighten drag began. Fitting against this
  // (rather than the live, shrinking crop) lets rotating back un-crop outward.
  const baseCrop = React.useRef<CropRect | null>(null);

  const custom = useCustomRatio();
  const customRatio = custom.width / custom.height;
  const saved = useSavedRatios();
  const [savingRatio, setSavingRatio] = React.useState(false);
  const [ratioName, setRatioName] = React.useState("");

  const closeSaveForm = () => {
    setSavingRatio(false);
    setRatioName("");
  };

  const applyAspect = (ratio: number) => {
    setCropping(true);
    if (ratio === 0) {
      // Free: unlock the aspect but keep the current box.
      setCropOptions({ aspect: 0 });
      return;
    }
    // Original (-1) resolves to the source image's own aspect. Keep the -1
    // sentinel so "Original" stays selected across photos (and its ratio
    // re-resolves per photo) rather than freezing this photo's aspect.
    const resolved = ratio === -1 ? aspect : ratio;
    setCropOptions({ aspect: ratio === -1 ? -1 : resolved });
    // computeCropForAspect sizes the crop for the unrotated image; if the photo
    // is straightened, shrink it (ratio-preserving) so it fits the rotated
    // image and the handles stay inside.
    let next = computeCropForAspect(resolved, aspect);
    if (constrain) next = fitCropToImage(next, buildInverseTransform(straighten, transform, aspect));
    setParam("crop", next);
    void commitEdit("Crop", { detail: cropDetail(next) });
  };

  const aspectActive = (ratio: number) => {
    if (ratio === 0) return cropAspect === 0;
    if (ratio === -1) return cropAspect === -1;
    return cropAspect > 0 && Math.abs(cropAspect - ratio) < 1e-4;
  };

  const applyOnEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") applyAspect(customRatio);
  };

  const resetCrop = () => {
    setCropOptions({ aspect: -1 });
    setParam("crop", { ...DEFAULT_CROP });
    setParam("straighten", 0);
    void commitEdit("Crop reset", { detail: RESET_DETAIL });
  };

  // Not an edit: the size lives in the extension's settings, so there is
  // nothing to commit.
  const gridSize = (
    <Slider
      label={t("Grid size")}
      value={grid.size}
      min={GRID_SIZES.min}
      max={GRID_SIZES.max}
      step={1}
      defaultValue={GRID_SIZES.initial}
      onChange={setGridSize}
    />
  );

  return (
    <Panel id="Crop & Straighten" title={t("Crop & Straighten")} defaultOpen={false}>
      <Stack gap={8}>
        <Button
          full
          active={cropping}
          aria-pressed={cropping}
          title={t(
            levelWith === "right"
              ? "Drag the edges or corners to crop · Right-drag across a line to level"
              : "Drag the edges or corners to crop · Ctrl-drag across a line to level",
          )}
          onClick={() => setCropping(!cropping)}
        >
          {t(cropping ? "Done" : "Crop")}
        </Button>

        {cropping && (
          <>
            <div className={cls.grid}>
              {ASPECTS.map((a) => (
                <Button key={a.label} size="sm" active={aspectActive(a.ratio)} onClick={() => applyAspect(a.ratio)}>
                  {/* A ratio reads the same in every language. */}
                  {a.ratio > 0 ? a.label : t(a.label)}
                </Button>
              ))}
            </div>

            {saved.length > 0 && (
              <div className={cls.stack}>
                {saved.map((r) => {
                  const label = savedLabel(r);
                  return (
                    <div key={label} className={cls.savedRow}>
                      <div className={cls.grow}>
                        <Button
                          size="sm"
                          full
                          active={aspectActive(r.width / r.height)}
                          title={ratioText(r)}
                          onClick={() => {
                            setCustomRatio({ width: r.width, height: r.height });
                            applyAspect(r.width / r.height);
                          }}
                        >
                          {label}
                        </Button>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => deleteRatio(label)} title={t("Delete ratio")} aria-label={t("Delete ratio {name}", { name: label })}>
                        {"×"}
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}

            <Row gap={4}>
              <NumberInput
                min={1}
                width="3rem"
                aria-label={t("Custom ratio width")}
                title={t("The custom ratio's width. Enter applies it.")}
                value={custom.width}
                onChange={(width) => setCustomRatio({ ...custom, width })}
                onKeyDown={applyOnEnter}
              />
              <span className={cls.colon}>:</span>
              <NumberInput
                min={1}
                width="3rem"
                aria-label={t("Custom ratio height")}
                title={t("The custom ratio's height. Enter applies it.")}
                value={custom.height}
                onChange={(height) => setCustomRatio({ ...custom, height })}
                onKeyDown={applyOnEnter}
              />
              <Button
                size="sm"
                active={aspectActive(customRatio)}
                title={t("Lock the crop to the width and height typed beside it")}
                onClick={() => applyAspect(customRatio)}
                className={cls.customButton}
              >
                {t("Custom")}
              </Button>
              {!savingRatio && (
                <Button size="sm" onClick={() => setSavingRatio(true)} title={t("Save this width and height to the list, to apply in one click")}>
                  {t("Save...")}
                </Button>
              )}
            </Row>

            {savingRatio && (
              <form
                className={cls.saveForm}
                onSubmit={(e) => {
                  e.preventDefault();
                  saveRatio(ratioName, custom);
                  closeSaveForm();
                }}
              >
                <div className={cls.grow}>
                  <TextInput
                    value={ratioName}
                    onChange={setRatioName}
                    placeholder={ratioText(custom)}
                    aria-label={t("Ratio name")}
                    title={t("A name for the list. Left empty, the ratio is listed by its width and height.")}
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Escape") closeSaveForm();
                    }}
                  />
                </div>
                <Button type="submit" size="sm">
                  {t("Save")}
                </Button>
                <Button type="button" variant="ghost" size="sm" title={t("Cancel")} aria-label={t("Cancel saving the ratio")} onClick={closeSaveForm}>
                  {"×"}
                </Button>
              </form>
            )}
          </>
        )}

        <Slider
          label={t("Straighten")}
          // Displayed value is negated so dragging rotates the intuitive way;
          // the stored `straighten` (and leveling) keep their sign convention.
          value={Math.round(-straighten * 10) / 10}
          min={-STRAIGHTEN_MAX}
          max={STRAIGHTEN_MAX}
          step={0.1}
          onChange={(v) => {
            // Core's Slider lets a typed value past min/max.
            const s = -Math.min(STRAIGHTEN_MAX, Math.max(-STRAIGHTEN_MAX, v));
            setParam("straighten", s);
            if (constrain) {
              if (!baseCrop.current) baseCrop.current = crop;
              setParam("crop", fitCropToImage(baseCrop.current, buildInverseTransform(s, transform, aspect)));
            }
          }}
          onCommit={() => {
            baseCrop.current = null;
            void commitEdit("Straighten", { detail: straightenDetail(api.stores.useDevelopStore.getState().params.straighten) });
          }}
        />

        {cropping && (
          <Section title={t("Overlay")}>
            <div className={cls.grid}>
              {CROP_GUIDES.map((g) => (
                <Button key={g.id} size="sm" active={guide === g.id} title={t("O cycles · Shift+O flips")} onClick={() => setGuide(g.id)}>
                  {t(g.label)}
                </Button>
              ))}
            </div>
            {guide === "grid" && gridSize}
          </Section>
        )}

        <Toggle label={t("Constrain to image")} checked={constrain} onChange={(on) => setCropOptions({ constrain: on })} />

        {!cropping && (
          <Toggle
            label={t("Show grid")}
            title={t("A grid over the photo, for checking horizons, verticals and lens distortion. Its shortcut is under Preferences ▸ Shortcuts.")}
            checked={grid.show}
            onChange={setShowGrid}
          />
        )}
        {!cropping && grid.show && gridSize}

        <Button full onClick={resetCrop}>
          {t("Reset crop")}
        </Button>
      </Stack>
    </Panel>
  );
}
