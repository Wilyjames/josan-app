// ============================================================
//  H2-ter · §13.8 point 8 (mineur déclaré) — « Prüfen & senden » n'est
//  atteignable que HORS LIGNE : OfflineLeiste (`if (online) return null`) le
//  porte, le tiroir du bureau (App.jsx, WarteschlangeFuss, ligne `fuss-halt`)
//  n'offre que « Verwerfen ». En ligne, une entrée retenue (kollision,
//  verweigert, et demain les retenues des points 1-4) n'a donc qu'une sortie :
//  la jeter. BANC ROUGE du plan : épingle de source, le geste doit exister
//  dans la ligne `fuss-halt` du tiroir, hors des entrées `spur_zu_gross`
//  (tour 5 : jamais d'envoi pour elles).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { stubWelt, stubLocalStorage, montieren, A } from "../h2/_file-konten-welt.js";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const app = readFileSync(fileURLToPath(new URL("../../legacy/App.jsx", import.meta.url)), "utf8");

describe("H2-ter · 8 — le tiroir du bureau offre « Prüfen & senden » en ligne", () => {
  const start = app.indexOf("{halt.map(x=>{const z=haltZeile(x);");
  const zeile = start < 0 ? "" : app.slice(start, app.indexOf("{korb.length>0&&", start));

  it("la ligne fuss-halt existe (repère)", () => {
    expect(start, "repère du tiroir").toBeGreaterThan(0);
    expect(zeile).toContain("fuss-verwerfen");
  });

  it("la ligne fuss-halt porte le geste « Prüfen & senden » (pruefenUndSenden → ausstandBestaetigen)", () => {
    expect(zeile).toContain('tt("Prüfen & senden")');
    expect(zeile).toMatch(/m\.pruefenUndSenden\(/);
  });

  it("le geste n'est pas offert à une entrée spur_zu_gross (après ses deux boutons, dans l'autre branche)", () => {
    const i = zeile.indexOf('tt("Prüfen & senden")');
    expect(i).toBeGreaterThan(zeile.indexOf('tt("Version des Kollegen behalten")'));
    expect(zeile).toMatch(/pruefenUndSenden\(x\.key\)/);
  });
});

describe("H2-ter · 8 — pruefenUndSenden (ausstandDatei.js), le geste du tiroir", () => {
  let welt, ls;
  beforeEach(() => { vi.spyOn(console, "warn").mockImplementation(() => {}); welt = stubWelt(); ls = stubLocalStorage(); });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
  const garer = (ursache) => ls.setItem("ausstand:schreiben", JSON.stringify({ "state:buero": { json: JSON.stringify({ kosten: 1 }), ts: Date.now(), grund: "kollision", konto: A, geparkt: { ursache, am: Date.now() } } }));

  it("une entrée retenue « kollision » : le geste l'envoie et le dit", async () => {
    garer("fusion"); welt.anmelden(A);
    await montieren(welt, ls);
    const D = await import("../../lib/ausstandDatei.js");
    const r = await D.pruefenUndSenden("state:buero");
    expect(r.ok).toBe(true);
    expect(welt.schreibungen.map((s) => s.k)).toEqual(["state:buero"]);
  });

  it("réseau coupé pendant le geste : l'échec est dit (pas « Gesendet »)", async () => {
    garer("fusion"); welt.anmelden(A);
    await montieren(welt, ls);
    const D = await import("../../lib/ausstandDatei.js");
    welt.wirf(new TypeError("Failed to fetch"));
    const r = await D.pruefenUndSenden("state:buero");
    expect(r.ok).toBe(false);
    expect(welt.schreibungen).toHaveLength(0);
  });

  it("une entrée spur_zu_gross : refusé, rien ne part, l'échec est dit", async () => {
    garer("spur_zu_gross"); welt.anmelden(A);
    await montieren(welt, ls);
    const D = await import("../../lib/ausstandDatei.js");
    const r = await D.pruefenUndSenden("state:buero");
    expect(r.ok).toBe(false);
    expect(r.meldung).toBeTruthy();
    expect(welt.schreibungen).toHaveLength(0);
  });
});

// r2-mi-1 (PREUVE 01aec10ed) : le catch de « Prüfen & senden » (App.jsx:3947) parle, en erreur — tue R1 (catch muet)
// et R4 (sans « err »).
describe("H2-ter · 8 — r2-mi-1 : l'échec du geste se dit à l'écran", () => {
  it("le catch du bouton fuss-pruefen dit « nicht gesendet » en erreur", () => {
    const z = readFileSync(fileURLToPath(new URL("../../legacy/App.jsx", import.meta.url)), "utf8").split("\n")[3946];
    const i = z.indexOf('className="fuss-verwerfen fuss-pruefen"');
    expect(i).toBeGreaterThan(0);
    expect(z.slice(i)).toContain('.catch(()=>sagen(tt("nicht gesendet"),"err"))');
  });
});
