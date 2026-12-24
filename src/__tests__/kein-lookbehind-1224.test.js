// 24.12.2026 (Z2, COORD4) : Safari vor iOS 16.4 lehnt eine Datei mit « lookbehind » ganz ab ; das Stück der App lädt dann nicht.
import { it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
const SRC = join(new URL(".", import.meta.url).pathname, "..");
const dateien = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === "__tests__" ? [] : dateien(join(d, e.name))) : /\.jsx?$/.test(e.name) ? [join(d, e.name)] : []));
it("kein lookbehind im Code der App", () => {
  const alle = dateien(SRC); expect(alle.length).toBeGreaterThan(1000);
  expect(alle.filter((f) => /\(\?<[!=]/.test(readFileSync(f, "utf8")))).toEqual([]);
});
