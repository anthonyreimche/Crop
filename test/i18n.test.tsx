// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// Crop & Straighten in the interface's language (Safelight 3.2.11, #326). Its
// text is keyed by the English: the panel reads it through api.i18n, and what
// it registers (the panel's title, its shortcuts, Preferences ▸ Crop &
// Straighten) Safelight translates under the same keys. Every locale file
// translates every key the extension shows.

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { activate, deactivate } from "../src/index";
import { CropPanel } from "../src/CropPanel";
import { React, initRuntime } from "../src/rt";
import { LEVEL_WITH, SAVED_RATIOS, SHOW_GRID, resetCropMode, setCropping, setGuide } from "../src/state";
import manifest from "../safelight.json";
import { fakeApi, type Rig } from "./support/fake-api";

const LOCALES = join(dirname(fileURLToPath(import.meta.url)), "..", "locales");
const locale = (code: string): Record<string, string> =>
  JSON.parse(readFileSync(join(LOCALES, `${code}.json`), "utf8"));
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

function start(opts?: Parameters<typeof fakeApi>[0]): Rig {
  const rig = fakeApi(opts);
  initRuntime(rig.api);
  resetCropMode();
  activate(rig.api);
  return rig;
}

afterEach(() => {
  deactivate();
  cleanup();
});

/** Every key Crop & Straighten shows: what it registers, and what the panel
 *  asks for in every state it has. */
function shownKeys(): Set<string> {
  const keys = new Set<string>();
  const rig = start();
  for (const p of rig.panels) keys.add(p.title);
  for (const k of rig.keys) keys.add(k.label);
  for (const s of rig.settingsSections) {
    if (s.title) keys.add(s.title);
    for (const f of s.fields) {
      keys.add(f.label);
      if (f.hint) keys.add(f.hint);
      if (f.type === "select") for (const o of f.options) keys.add(o.label);
    }
  }
  keys.add(manifest.name);
  rig.setSetting(SHOW_GRID, true);
  rig.setSetting(SAVED_RATIOS, [{ name: "", width: 5, height: 4 }]);
  for (const level of ["ctrl", "right"]) {
    rig.setSetting(LEVEL_WITH, level);
    render(<CropPanel />);
    cleanup();
  }
  act(() => {
    setCropping(true);
    setGuide("grid");
  });
  render(<CropPanel />);
  fireEvent.click(screen.getByRole("button", { name: "Save..." }));
  for (const k of rig.asked) keys.add(k);
  return keys;
}

describe("Crop & Straighten in other languages", () => {
  it("declares the languages it ships, and needs the Safelight that reads them", () => {
    const files = readdirSync(LOCALES).map((f) => f.replace(/\.json$/, "")).sort();
    expect([...manifest.languages.available].sort()).toEqual(files);
    expect(manifest.minAppVersion).toBe("3.2.11");
  });

  it("translates every key it shows, in every language, with the same placeholders", () => {
    const keys = [...shownKeys()].sort();
    expect(keys).toContain("Delete ratio {name}");
    expect(keys).toContain("Cancel saving the ratio");
    for (const code of manifest.languages.available) {
      const table = locale(code);
      expect(keys.filter((k) => !(k in table)), `${code} is missing`).toEqual([]);
      expect(Object.keys(table).filter((k) => !keys.includes(k)), `${code} has unused`).toEqual([]);
      for (const k of keys) expect(placeholders(table[k]), `${code} ${k}`).toEqual(placeholders(k));
    }
  });

  it("labels the panel in the language in use, keeping ratios as they are", () => {
    const fr = locale("fr");
    const rig = start({ language: "fr", messages: fr });
    rig.setSetting(SAVED_RATIOS, [{ name: "", width: 5, height: 4 }]);
    act(() => setCropping(true));
    const { container } = render(<CropPanel />);
    for (const name of [fr.Done, fr.Free, fr.Original, "3:2", fr.Custom, fr.Thirds, fr["Reset crop"]]) {
      expect(screen.getByRole("button", { name })).toBeTruthy();
    }
    expect(screen.getByRole("button", { name: fr["Delete ratio {name}"].replace("{name}", "5:4") })).toBeTruthy();
    expect(rig.sliders(container).map((s) => s.label)).toEqual([fr.Straighten]);
    expect(screen.getByRole("switch").getAttribute("aria-label")).toBe(fr["Constrain to image"]);
  });

  it("explains the level gesture in the language in use, and keeps Undo's step names in English", () => {
    const de = locale("de");
    const rig = start({ language: "de", messages: de });
    rig.setSetting(LEVEL_WITH, "right");
    render(<CropPanel />);
    expect(screen.getByRole("button", { name: de.Crop }).getAttribute("title")).toBe(
      de["Drag the edges or corners to crop · Right-drag across a line to level"],
    );
    fireEvent.click(screen.getByRole("button", { name: de["Reset crop"] }));
    expect(rig.calls.filter((c) => "commitEdit" in c)).toEqual([{ commitEdit: "Crop reset" }]);
  });
});
