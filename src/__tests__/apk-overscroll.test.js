// R3.5.5 EXT-51 (28.10.2026) : die APK ist eine TWA, das Neuladen beim Herunterziehen ist das Pull-to-refresh
// von Chrome. Chrome schaltet es ab, wenn der Wurzel-Scroller overscroll-behavior-y:none hat. Die Regel muss ab
// dem ersten Frame gelten (Inline-<style> in index.html, der Ladebildschirm « WIRD GELADEN » steht vor styles.js)
// und zusätzlich in styles.js stehen. Innere Listen bleiben bei auto (EXT-22).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "..");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const styles = fs.readFileSync(path.join(ROOT, "src", "styles.js"), "utf8");
const inline = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n").replace(/\/\*[\s\S]*?\*\//g, "");

const sperrt = (roh, sel) => {
  const css = roh.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sels = m[1].split(",").map((s) => s.trim());
    if (sels.includes(sel) && /overscroll-behavior-y\s*:\s*none/.test(m[2])) return true;
  }
  return false;
};

describe("APK : Pull-to-refresh aus (Wurzel sperrt den Überlauf)", () => {
  it("index.html (Inline-CSS, erster Frame) : html und body", () => {
    expect(sperrt(inline, "html")).toBe(true);
    expect(sperrt(inline, "body")).toBe(true);
  });
  it("styles.js : html und body", () => {
    expect(sperrt(styles, "html")).toBe(true);
    expect(sperrt(styles, "body")).toBe(true);
  });
});
