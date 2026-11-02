// ============================================================
//  EXT-02b · L4 (28.10.2026) — « VORSCHLAG AKZEPTIEREN » ANTWORTET SOFORT,
//  ET LA KOPFZAHL DIT CE QU'ELLE COMPTE.
//
//  Test d'écran 3.5 (lnb) : après « ✓ Vorschlag akzeptieren », rien ne
//  bougeait avant le rechargement. Le geste attend la porte (deux verrous de
//  mois, la RPC, le KV, le miroir, le journal) avant son seul signe, le toast
//  du hook — pendant ce temps le bouton restait tel quel et se laissait
//  recliquer. Désormais le bouton dit « ⏳ Wird bestätigt … », se désactive
//  le temps du geste, et revient seul (succès comme refus).
//
//  Les pastilles des onglets (« Ohne LN (Zeitraum) » 73, Rechnungen,
//  Tankbelege) étaient des nombres nus : chacune nomme ce qu'elle compte.
//
//  La vue ne se monte pas ici (aucune bibliothèque de rendu interactif) : la
//  mesure lit la source, comme S158-4 pour les gestes du même hook.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SRC = fs.readFileSync(path.resolve(process.cwd(),
  "src/modules/ln/components/LnManagementView.jsx"), "utf8");

function knopf(anker) {
  const i = SRC.indexOf(`data-anker="${anker}"`);
  if (i < 0) return "";
  const a = SRC.lastIndexOf("<button", i);
  const e = SRC.indexOf("</button>", i);
  return SRC.slice(a, e);
}

describe("EXT-02b · L4 — la confirmation répond tout de suite", () => {
  it("le bouton se met en route et se désactive pendant le geste", () => {
    const k = knopf("lnb-box-akzeptieren");
    expect(k).not.toBe("");
    expect(k).toMatch(/disabled=\{boxLaeuft === box\.key\}/);
    expect(k).toContain("Wird bestätigt");
    expect(k.indexOf("setBoxLaeuft(box.key)")).toBeGreaterThan(-1);
    expect(k.indexOf("setBoxLaeuft(box.key)")).toBeLessThan(k.indexOf("mgmt.boxAkzeptieren(box)"));
  });

  it("il revient seul, après succès comme après refus", () => {
    const k = knopf("lnb-box-akzeptieren");
    expect(k).toMatch(/\.catch\([^)]*\)[^]*\.finally\(\(\) => setBoxLaeuft\(null\)\)/);
  });

  it("chaque pastille d'onglet nomme ce qu'elle compte", () => {
    const pastilles = [...SRC.matchAll(/<span className="seg-badge"[^]*?<\/span>/g)].map((m) => m[0]);
    expect(pastilles.length).toBeGreaterThanOrEqual(3);
    for (const p of pastilles) {
      expect(p, p).toMatch(/title=\{/);
      expect(p, p).toMatch(/aria-label=\{/);
    }
    expect(SRC).toContain('tt("Baustellen ohne LN in dieser Woche")');
  });
});
