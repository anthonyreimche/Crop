// A stand-in Safelight API over real React and zustand. It has only what this
// extension uses: reading any other member throws, naming it. The develop store holds
// the crop, straighten and transform the way core's does and records every
// write; the catalogue store holds the open photo's stored size; the canvas
// tool, slots, cursors and the shared variables are kept as core would keep
// them. Core's Panel draws its children, and core's Slider is a stub that keeps
// the props it was last rendered with, so a test can drive it the way the real
// one would. The extension's own settings are kept in a map, as core persists
// them. The UI kit's controls draw the elements core's do (a Toggle is a
// switch), and a Button marks itself active the way core's fills.

import * as React from "react";
import { create, type StoreApi, type UseBoundStore } from "zustand";
import type {
  ButtonProps,
  CanvasTool,
  CatalogPhoto,
  CatalogState,
  CursorContribution,
  DevelopOverlayState,
  DevelopParams,
  DevelopState,
  KeyActionContribution,
  NumberInputProps,
  PanelContribution,
  PanelProps,
  ProcessingStageContribution,
  RowProps,
  SafelightAPI,
  SectionProps,
  SettingsContribution,
  SliderProps,
  SlotContribution,
  StackProps,
  StylesheetContribution,
  TextInputProps,
  ToggleProps,
  UITokens,
  VariableSnapshot,
} from "../../src/safelight";
import { DEFAULT_CROP, DEFAULT_TRANSFORM } from "../../src/defaults";

/** The develop params this extension reads and writes. */
export type HeldParams = Pick<DevelopParams, "crop" | "straighten" | "transform">;

interface FakeDevelop {
  /** Holds only HeldParams, behind paramsOf. */
  params: DevelopParams;
  /** Holds only width and height, behind sourceSizeOf. */
  sourceSize: DevelopState["sourceSize"];
  bypassedPanels: DevelopState["bypassedPanels"];
  setParam: DevelopState["setParam"];
  commitEdit: DevelopState["commitEdit"];
  resetParams: DevelopState["resetParams"];
}

interface FakeCatalog {
  /** Each holds only id, width and height, behind photoOf. */
  photos: CatalogPhoto[];
  activePhotoId: string | null;
}

type FakeOverlay = Pick<DevelopOverlayState, "rect" | "imageRect" | "region" | "imageAspect">;

type FakeStore<T> = UseBoundStore<StoreApi<T>>;

/** A fake of `T` from the members a test needs: reading any other member
 *  throws, naming it. `T` is assignable to `Partial<T>`, so the assertion
 *  narrows rather than converts. */
export function fake<T extends object>(members: Partial<T>, path: string): T {
  return new Proxy(members, {
    get(obj, key, receiver) {
      if (typeof key === "symbol" || key === "then" || key === "toJSON" || key === "$$typeof") return Reflect.get(obj, key, receiver);
      if (!(key in obj)) throw new Error(`The fake API has no ${path}.${key}. Add it to test/support/fake-api.ts.`);
      return Reflect.get(obj, key, receiver);
    },
  }) as T;
}

/** The decoded source's size: reading any other field throws. */
export function sourceSizeOf(width: number, height: number): DevelopState["sourceSize"] {
  return fake<DevelopState["sourceSize"]>({ width, height }, "develop sourceSize");
}

/** A catalogue photo holding only its id and stored size. */
export function photoOf(id: string, width: number, height: number): CatalogPhoto {
  return fake<CatalogPhoto>({ id, width, height }, "catalog photo");
}

/** Develop params holding only `held`: reading any other field throws. */
export function paramsOf(held: HeldParams): DevelopParams {
  return fake<DevelopParams>(held, "develop params");
}

/** A store as the extension sees it: the fake's state behind the strict proxy,
 *  so reading a member the fake lacks throws. */
function storeOf<Full extends object, Held extends Partial<Full>>(store: FakeStore<Held>, path: string): FakeStore<Full> {
  const view = (s: Held) => fake<Full>(s, path);
  return fake<FakeStore<Full>>(
    Object.assign(<U>(selector: (s: Full) => U): U => store((s) => selector(view(s))), {
      getState: () => view(store.getState()),
      subscribe: (listener: (state: Full, prev: Full) => void) => store.subscribe((s, prev) => listener(view(s), view(prev))),
    }),
    `${path} store`,
  );
}

export type DevelopCall =
  | { setParam: keyof DevelopParams; value: unknown }
  | { commitEdit: string }
  | { resetParams: (keyof DevelopParams)[]; label: string };

export const TOKENS: UITokens = fake<UITokens>({ textPrimary: "var(--color-text-primary)", surface0: "var(--color-surface-0)", textMuted: "var(--color-text-muted)", textSm: "var(--sl-text-sm)" }, "api.ui.tokens");

/** Core's default cursor tokens the crop box uses, as CSS. */
const CURSORS: Record<string, string> = {
  "crop-move": "move",
  "crop-resize-nwse": "nwse-resize",
  "crop-resize-nesw": "nesw-resize",
  "crop-resize-ns": "ns-resize",
  "crop-resize-ew": "ew-resize",
  "crop-rotate": 'url("core-rotate.svg") 12 12, grab',
  crosshair: "crosshair",
};

export const PARAMS: HeldParams = { crop: { ...DEFAULT_CROP }, straighten: 0, transform: { ...DEFAULT_TRANSFORM } };

export interface Rig {
  api: SafelightAPI;
  develop: FakeStore<FakeDevelop>;
  catalog: FakeStore<FakeCatalog>;
  overlay: FakeStore<FakeOverlay>;
  calls: DevelopCall[];
  /** The detail each commitEdit gave, in order; undefined for none. */
  details: (string | undefined)[];
  panels: PanelContribution[];
  stages: ProcessingStageContribution[];
  stylesheets: StylesheetContribution[];
  keys: KeyActionContribution[];
  settingsSections: SettingsContribution[];
  slots: SlotContribution[];
  cursors: CursorContribution[];
  /** Set one of the extension's settings, as Preferences would. */
  setSetting(key: string, value: unknown): void;
  /** The canvas tool this extension holds, or null. */
  held(): CanvasTool | null;
  /** Another extension's on-image tool (or picker) takes the canvas. */
  takeCanvas(): void;
  /** The latest props of each slider drawn in `root`, in document order. */
  sliders(root: ParentNode): SliderProps[];
  /** Interface scale as framePoint applies it. */
  setFrameZoom(zoom: number): void;
  /** Every key the extension asked api.i18n for, in any language. */
  asked: Set<string>;
}

/** Fills `{name}` placeholders the way core does; plural forms aren't needed here. */
const fill = (text: string, values?: Readonly<Record<string, string | number>>): string =>
  text.replace(/\{(\w+)\}/g, (token, name: string) => (values?.[name] === undefined ? token : String(values[name])));

function Button({ active, variant: _variant, size: _size, full: _full, type = "button", children, ...rest }: ButtonProps) {
  return React.createElement("button", { ...rest, type, "data-active": active ? "true" : undefined }, children);
}

function NumberInput({ value, onChange, width, style, ...rest }: NumberInputProps) {
  return React.createElement("input", {
    ...rest,
    type: "number",
    value,
    style: { width, ...style },
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const n = parseFloat(e.target.value);
      if (Number.isFinite(n)) onChange(n);
    },
  });
}

function TextInput({ value, onChange, suggestions: _suggestions, onAccept: _onAccept, ...rest }: TextInputProps) {
  return React.createElement("input", {
    ...rest,
    type: "text",
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value),
  });
}

function Toggle({ checked, onChange, label, ariaLabel, title }: ToggleProps) {
  return React.createElement(
    "button",
    {
      type: "button",
      role: "switch",
      "aria-checked": checked,
      "aria-label": ariaLabel ?? (typeof label === "string" ? label : undefined),
      title,
      onClick: () => onChange(!checked),
    },
    label,
  );
}

function Section({ title, right, children }: SectionProps) {
  return React.createElement("div", { "data-section": "" }, React.createElement("span", null, title), right, children);
}

function Stack({ children }: StackProps) {
  return React.createElement("div", null, children);
}

function Row({ children }: RowProps) {
  return React.createElement("div", null, children);
}

export function fakeApi({
  params = {} as Partial<HeldParams>,
  source = { width: 0, height: 0 },
  photo = { width: 6000, height: 4000 },
  language = "en",
  messages = {} as Record<string, string>,
} = {}): Rig {
  const asked = new Set<string>();
  const t = (key: string, values?: Readonly<Record<string, string | number>>): string => {
    asked.add(key);
    return fill(messages[key] ?? key, values);
  };
  const calls: DevelopCall[] = [];
  const details: (string | undefined)[] = [];
  const panels: PanelContribution[] = [];
  const stages: ProcessingStageContribution[] = [];
  const stylesheets: StylesheetContribution[] = [];
  const keys: KeyActionContribution[] = [];
  const settingsSections: SettingsContribution[] = [];
  const slots: SlotContribution[] = [];
  const cursors: CursorContribution[] = [];
  const stored = new Map<string, unknown>();
  const settingListeners = new Set<(key: string, value: unknown) => void>();
  const setSetting = (key: string, value: unknown) => {
    stored.set(key, value);
    for (const l of settingListeners) l(key, value);
  };
  const tool = create<{ tool: CanvasTool | null; mine: boolean }>(() => ({ tool: null, mine: false }));
  const variables = new Map<string, unknown>();
  const listeners = new Map<string, Set<(s: VariableSnapshot<unknown>) => void>>();
  const sliderProps = new Map<number, SliderProps>();
  let nextSlider = 0;
  let frameZoom = 1;

  const develop: FakeStore<FakeDevelop> = create<FakeDevelop>()((set) => ({
    params: paramsOf({ ...PARAMS, ...params }),
    sourceSize: sourceSizeOf(source.width, source.height),
    bypassedPanels: {},
    setParam: (key, value) => {
      calls.push({ setParam: key, value });
      set((s) => ({ params: paramsOf({ ...s.params, [key]: value }) }));
    },
    commitEdit: async (label, options) => {
      calls.push({ commitEdit: label });
      details.push(options?.detail);
    },
    resetParams: async (keys, label) => {
      calls.push({ resetParams: keys, label });
      set({ params: paramsOf({ ...PARAMS }) });
    },
  }));
  const catalog: FakeStore<FakeCatalog> = create<FakeCatalog>()(() => ({
    photos: [photoOf("p", photo.width, photo.height)],
    activePhotoId: "p",
  }));
  const overlay: FakeStore<FakeOverlay> = create<FakeOverlay>()(() => ({
    rect: null,
    imageRect: null,
    region: null,
    imageAspect: 1.5,
  }));

  function Panel({ children, title }: PanelProps) {
    return React.createElement("section", { "aria-label": title }, children);
  }

  function Slider(props: SliderProps) {
    const id = React.useRef(nextSlider++).current;
    sliderProps.set(id, props);
    return React.createElement("div", { "data-slider": id }, `${props.label} ${props.value}`);
  }

  const writer = { extension: "safelight.crop", window: "main" };
  let revision = 0;
  const snapshot = <T>(name: string): VariableSnapshot<T> => ({
    name,
    value: variables.get(name) as T,
    revision: { n: revision, window: writer.window },
    writer,
    registeredBy: writer,
  });

  const api = fake<SafelightAPI>(
    {
      version: 1,
      extensionId: "safelight.crop",
      react: React,
      registerPanel: (c) => void panels.push(c),
      registerProcessingStage: (c) => void stages.push(c),
      registerStylesheet: (c) => void stylesheets.push(c),
      registerKeybinding: (c) => void keys.push(c),
      registerSettings: (c) => void settingsSections.push(c),
      registerSlot: (c) => void slots.push(c),
      registerCursor: (c) => void cursors.push(c),
      settings: fake<SafelightAPI["settings"]>(
        {
          get: <T>(key: string, fallback: T) => (stored.has(key) ? (stored.get(key) as T) : fallback),
          set: setSetting,
          onChange: (cb) => {
            settingListeners.add(cb);
            return () => void settingListeners.delete(cb);
          },
        },
        "api.settings",
      ),
      i18n: fake<SafelightAPI["i18n"]>(
        {
          t,
          useT: () => t,
          language: () => language,
          useLanguage: () => language,
          onChange: () => () => {},
        },
        "api.i18n",
      ),
      components: fake<SafelightAPI["components"]>({ Panel, Slider }, "api.components"),
      stores: fake<SafelightAPI["stores"]>(
        {
          useDevelopStore: storeOf<DevelopState, FakeDevelop>(develop, "develop state"),
          useCatalogStore: storeOf<CatalogState, FakeCatalog>(catalog, "catalog state"),
        },
        "api.stores",
      ),
      develop: fake<SafelightAPI["develop"]>(
        {
          useDevelopOverlay: () => fake<DevelopOverlayState>(overlay(), "develop overlay"),
          setCanvasTool: (t) => {
            if (t) tool.setState({ tool: t, mine: true });
            else if (tool.getState().mine) tool.setState({ tool: null, mine: false });
          },
          useCanvasToolHeld: () => tool((s) => s.mine),
          framePoint: (el, clientX, clientY) => {
            const r = el.getBoundingClientRect();
            return { x: (clientX - r.left) / frameZoom, y: (clientY - r.top) / frameZoom };
          },
        },
        "api.develop",
      ),
      cursors: fake<SafelightAPI["cursors"]>(
        {
          resolve: (token) => {
            const own = cursors.find((c) => c.id === token);
            if (own) return `url("${own.id}.svg") ${own.hotspotX ?? 0} ${own.hotspotY ?? 0}, ${own.fallback ?? "auto"}`;
            return CURSORS[token] ?? "default";
          },
        },
        "api.cursors",
      ),
      variables: fake<SafelightAPI["variables"]>(
        {
          register: (name, init) => {
            if (!variables.has(name)) variables.set(name, init.initial);
            return snapshot(name);
          },
          get: (name) => (variables.has(name) ? snapshot(name) : undefined),
          subscribe: (name, listener) => {
            const set = listeners.get(name) ?? new Set();
            listeners.set(name, set);
            set.add(listener as (s: VariableSnapshot<unknown>) => void);
            if (variables.has(name)) listener(snapshot(name));
            return () => void set.delete(listener as (s: VariableSnapshot<unknown>) => void);
          },
          update: (name, fn) => {
            variables.set(name, fn(variables.get(name) as never));
            revision += 1;
            for (const l of listeners.get(name) ?? []) l(snapshot(name));
            return { ok: true, revision: { n: revision, window: writer.window } };
          },
        },
        "api.variables",
      ),
      ui: fake<SafelightAPI["ui"]>({ tokens: TOKENS, Button, NumberInput, TextInput, Toggle, Section, Stack, Row }, "api.ui"),
    },
    "api",
  );

  return {
    api,
    develop,
    catalog,
    overlay,
    calls,
    details,
    panels,
    stages,
    stylesheets,
    keys,
    settingsSections,
    slots,
    cursors,
    setSetting,
    held: () => (tool.getState().mine ? tool.getState().tool : null),
    takeCanvas: () => tool.setState({ tool: null, mine: false }),
    setFrameZoom: (zoom) => {
      frameZoom = zoom;
    },
    asked,
    sliders: (root) =>
      [...root.querySelectorAll("[data-slider]")].map((el) => {
        const props = sliderProps.get(Number(el.getAttribute("data-slider")));
        if (!props) throw new Error("a slider without props");
        return props;
      }),
  };
}
