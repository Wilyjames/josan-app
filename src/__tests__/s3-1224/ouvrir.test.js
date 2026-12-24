// K7 · S3 (24.12) — un fichier piégé ne s'ouvre pas comme une page ; un nom ne devient pas une formule.
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import { dateiAusgeben } from "../../lib/dateiAusgabe.js";

afterEach(() => vi.unstubAllGlobals());

describe("liens et fichiers", () => {
  it("« voir » un fichier nommé .pdf l'ouvre comme PDF, quel que soit son type annoncé", async () => {
    let typ = null;
    vi.stubGlobal("window", { open: () => ({}) });
    vi.stubGlobal("navigator", { userAgent: "Bureau", platform: "Win32", maxTouchPoints: 0 });
    const avant = URL.createObjectURL;
    URL.createObjectURL = (b) => { typ = b.type; return "blob:x"; };
    try { await dateiAusgeben({ dataUrl: "data:text/html;base64,PGI+eDwvYj4=", name: "rapport.pdf", ansehen: true }); }
    finally { URL.createObjectURL = avant; }
    expect(typ).toBe("application/pdf");
  });
  it("l'export mensuel neutralise une cellule qui commence par = + @", () => {
    const src = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    const esc = new Function("return " + src.match(/const esc=(\(x\)=>'"'\+String\(x\?\?""\)\.replace\(\/\^\(\?=\[=\+@\\t\\r\]\)\/,"'"\)[^;]*);/)[1])();
    expect(esc("=HYPERLINK(1)")).toBe("\"'=HYPERLINK(1)\"");
    expect(esc(-4)).toBe('"-4"');
    expect(esc("Anna")).toBe('"Anna"');
  });
});
