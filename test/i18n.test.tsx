// Reference View in the interface's language (Safelight 3.2.11, #326). Its
// text is keyed by the English: the toolbar button and the pane read it
// through api.i18n, and what it registers (the photo menu item, the shortcut's
// name) Safelight translates under the same keys. Every locale file translates
// every key the extension shows.

import * as React from "react";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import manifest from "../safelight.json";
import { activate, deactivate } from "../src/index";
import { PANE_ID, TOOLBAR_ID } from "../src/model";
import { fakeApi, photo, type FakeLanguage, type Rig } from "./support/fake-api";

const LOCALES = join(dirname(fileURLToPath(import.meta.url)), "..", "locales");
const locale = (code: string): Record<string, string> => JSON.parse(readFileSync(join(LOCALES, `${code}.json`), "utf8"));
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

class FixedObserver {
  constructor(private readonly cb: ResizeObserverCallback) {}
  observe(target: Element) {
    this.cb([{ target, contentRect: { width: 600, height: 800 } } as ResizeObserverEntry], this as unknown as ResizeObserver);
  }
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", FixedObserver);
  URL.createObjectURL = vi.fn(() => "blob:1");
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  cleanup();
  deactivate();
  vi.unstubAllGlobals();
});

/** Reference View started on photo A, shown, its preview ready. */
function start(language: FakeLanguage = {}): Rig {
  const rig = fakeApi([photo("A"), photo("B")], language);
  for (const [k, v] of Object.entries({ photoId: "A", shown: true })) rig.settings.set(k, v);
  rig.previews.set("A", new Blob(["a"]));
  activate(rig.api);
  return rig;
}

const slot = (rig: Rig, id: string) => rig.slots.find((s) => s.id === id)!.component;

/** Every key Reference View shows: its name, what it registers, and what the
 *  toolbar button and the pane ask for, beside and above, with the shortcut
 *  bound and unbound. */
async function shownKeys(): Promise<Set<string>> {
  const rig = start();
  const keys = new Set<string>([manifest.name, ...rig.keybindings.map((k) => k.label)]);
  for (const m of rig.menuItems) if (typeof m.label === "string") keys.add(m.label);
  const Toolbar = slot(rig, TOOLBAR_ID);
  const Pane = slot(rig, PANE_ID);
  render(<Toolbar />);
  render(<Pane />);
  await waitFor(() => expect(screen.getByRole("img")).toBeTruthy());
  act(() => rig.setFromElsewhere("layout", "above"));
  cleanup();
  rig.keybindings.length = 0;
  render(<Toolbar />);
  for (const k of rig.asked) keys.add(k);
  return keys;
}

describe("Reference View in other languages", () => {
  it("declares the languages it ships, and needs the Safelight that reads them", () => {
    const files = readdirSync(LOCALES).map((f) => f.replace(/\.json$/, "")).sort();
    expect([...manifest.languages.available].sort()).toEqual(files);
    expect(manifest.minAppVersion).toBe("3.2.11");
  });

  it("translates every key it shows, in every language, with the same placeholders", async () => {
    const keys = [...(await shownKeys())].sort();
    for (const code of manifest.languages.available) {
      const table = locale(code);
      expect(keys.filter((k) => !(k in table)), `${code} is missing`).toEqual([]);
      expect(Object.keys(table).filter((k) => !keys.includes(k)), `${code} has unused`).toEqual([]);
      for (const k of keys) expect(placeholders(table[k]), `${code} ${k}`).toEqual(placeholders(k));
    }
  });

  it("labels the button and the pane in the language in use", async () => {
    const fr = locale("fr");
    const rig = start({ language: "fr", messages: fr });
    const Toolbar = slot(rig, TOOLBAR_ID);
    const Pane = slot(rig, PANE_ID);
    render(<Toolbar />);
    render(<Pane />);
    expect(screen.getAllByText(fr.Reference)).toHaveLength(2);
    expect(screen.queryByText("Reference")).toBeNull();
    expect(screen.getByRole("button", { name: fr["Close the reference"] })).toBeTruthy();
    expect(screen.getByRole("button", { name: fr["Show the reference above"] })).toBeTruthy();
    await waitFor(() => expect(screen.getByRole("img", { name: fr["Reference photo {name}"].replace("{name}", "A.NEF") })).toBeTruthy());
  });
});
