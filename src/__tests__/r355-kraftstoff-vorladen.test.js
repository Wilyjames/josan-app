// ============================================================
//  R3.5.5 · EXT-27 · H7 (28.10.2026, Koordinator #35 6478107849 : JA) — DER
//  KRAFTSTOFF-LEITSTAND LIEGT BEREIT, BEVOR MAN IHN ÖFFNET.
//  Prod (Deploy-Agent, warm) : Kraftstoff beim 1. Öffnen 1,5 s auf dem Handy
//  wegen `KraftstoffLeitstand-*.js` (604/1457 ms). Nach « bedienbar », im
//  Leerlauf, nur für Rollen mit der Ansicht `fuel` : derselbe Chunk.
//   ① kraftstoffLeitstandVorladen : ein import(), einmal ; Fehler schweigen ;
//   ② dasselbe Modul wie App.jsx (faul) — sonst ein anderer Chunk ;
//   ③ App.jsx : nur mit allow.includes("fuel"), über imLeerlauf.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { kraftstoffLeitstandVorladen, _kraftstoffVergessen } from "../lib/kraftstoffVorladen.js";

describe("R3.5.5 · H7 : Kraftstoff-Chunk im Leerlauf", () => {
  it("① einmal, Fehler schweigen", async () => {
    _kraftstoffVergessen();
    const lade = vi.fn(() => Promise.reject(new Error("chunk")));
    expect(kraftstoffLeitstandVorladen(lade)).toBe(true);
    expect(kraftstoffLeitstandVorladen(lade)).toBe(false);
    await new Promise((r) => setTimeout(r, 0));
    expect(lade).toHaveBeenCalledTimes(1);
  });
  it("② dasselbe Modul wie App.jsx", () => {
    const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(APP).toContain('const KraftstoffLeitstand=faul(()=>import("../modules/kraftstoff/components/KraftstoffLeitstand.jsx"));');
    const SRC = fs.readFileSync(path.join(process.cwd(), "src/lib/kraftstoffVorladen.js"), "utf8");
    expect(SRC).toContain('import("../modules/kraftstoff/components/KraftstoffLeitstand.jsx")');
  });
  it("③ App.jsx : nur mit fuel, im Leerlauf", () => {
    const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(APP).toContain('useEffect(()=>{if(!allow.includes("fuel"))return undefined;return imLeerlauf(()=>kraftstoffLeitstandVorladen(),4000);},[allow.includes("fuel")]);');
    expect(APP).toMatch(/import \{ imLeerlauf \} from "\.\.\/lib\/imLeerlauf\.js"; import \{ kraftstoffLeitstandVorladen \} from "\.\.\/lib\/kraftstoffVorladen\.js";/);
  });
});
