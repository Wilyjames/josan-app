import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  R35 · 27.10.2026 (Staging 3.3.1, G1) — « Grundlohn 30,9 h × 44,40 =
//  1 371,96 € » portait déjà les 8 h d'Urlaub, et « Urlaub 8 × 44,40 =
//  355,20 € » se répétait dessous : les lignes faisaient 1 740,36 € pour un
//  « Lohnkosten-Gesamt » (juste) de 1 385,16 €.
//
//  INVARIANT DUR, à l'écran comme au PDF : la somme des lignes = Gesamt =
//  Brutto du Lohn-Monat. La ligne Grundlohn ne porte que les Einsätze ;
//  chaque catégorie payée porte son euro. Fixtures inventées (monde e2b :
//  Urlaub, Zusatz de fonction, Zuschlag de nuit/dimanche, Mindest).
//
//  28.10.2026 · train-r35 (Komposition G1, Koordinator (A)) : 3.4 a résolu le
//  même constat autrement (Écran G1, `ecran-g1-urlaub-nicht-doppelt`) et part
//  en Prod d'abord ; Prod ne doit pas sauter entre 3.4 et 3.5. La ligne
//  Grundlohn porte donc TOUTES les heures payées (`n.lohnkosten.grundlohn`), et
//  la ligne d'une catégorie payée dit « im Grundlohn », sans euro. L'INVARIANT
//  DUR ne change pas : Σ lignes = Lohnkosten-Std. + Zulagen = Gesamt = Brutto.
//  `grundlohnZeile` (ci-dessous ①②) n'est plus lu ni par l'écran ni par le PDF.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { nachweisMonat } from "../nachweis.js";
import { nachweisVorlageDaten } from "../nachweisVorlage.js";
import { grundlohnZeile } from "../nachweisGrundzeile.js";
import { berechneLohnMonat } from "../logic.js";
import { SD, MA_A, MA_B, welt, einsaetzeVon, KATEGORIEN_A, kategorienJeMa } from "./e2b-welt.js";

const R2 = (x) => Math.round(x * 100) / 100;

/** La somme des lignes de Lohnkosten que le PDF imprime (AZK : compteurs, sans euro). */
function zeilenSumme(d) {
  const lk = d.lohnkosten;
  const zeilen = lk.zeilen.filter((z) => z.summe != null).reduce((s, z) => s + (+z.summe || 0), 0);
  return { stdUndZulagen: R2(zeilen), gesamt: R2(zeilen + (lk.mindest || 0) + (lk.vmaAusgezahlt || 0)) };
}

describe("R35 G1 — la ligne Grundlohn ne compte plus les absences deux fois", () => {
  it("le cas d'Andrei : 30,9 h dont 8 h Urlaub → Grundlohn 22,9 h = 1 016,76 €", () => {
    const lk = { grundlohn: { stunden: 30.9, satz: 44.4, summe: 1371.96 },
      kategorien: { urlaub: { stunden: 8, bezahlt: true, satz: 44.4, summe: 355.2 } } };
    expect(grundlohnZeile(lk)).toEqual({ stunden: 22.9, satz: 44.4, summe: 1016.76 });
    expect(R2(grundlohnZeile(lk).summe + 13.2 + 355.2), "lignes = Gesamt du Lohn-Monat").toBe(1385.16);
  });

  it("une catégorie NON payée (documentée seulement) ne retire rien au Grundlohn", () => {
    const lk = { grundlohn: { stunden: 40, satz: 18, summe: 720 },
      kategorien: { krank: { stunden: 8, bezahlt: false, satz: 0, summe: 0 } } };
    expect(grundlohnZeile(lk)).toEqual({ stunden: 40, satz: 18, summe: 720 });
  });
});

describe("R35 G1 — invariant : Σ lignes = Gesamt = Brutto du Lohn-Monat (chaque MA, chaque mois)", () => {
  const data = welt();
  const einsaetze = einsaetzeVon(data);
  for (const monat of ["2026-09", "2026-10"]) {
    // le Lohn-Monat reçoit les catégories DU mois, comme ses appelants (e2b-3)
    const kats = new Map([...kategorienJeMa()].map(([k, v]) => [k, v.filter((x) => x.datum.slice(0, 7) === monat)]));
    const res = berechneLohnMonat({ einsaetze, sd: SD, konfig: {}, monat, kategorienJeMa: kats });
    for (const ma of [MA_A, MA_B]) {
      it(`${ma.name} · ${monat}`, () => {
        const n = nachweisMonat({ monat, name: ma.name, sd: SD, einsaetze,
          kategorien: ma === MA_A ? KATEGORIEN_A.filter((k) => k.datum.slice(0, 7) === monat) : [] });
        const d = nachweisVorlageDaten(n);
        const s = zeilenSumme(d);
        expect(s.stdUndZulagen, "Σ lignes = « Lohnkosten-Std. + Zulagen »").toBe(R2(n.lohnkosten.stdUndZulagen));
        expect(s.gesamt, "Σ lignes + Mindest + VMA versé = « Lohnkosten-Gesamt »").toBe(R2(n.lohnkosten.gesamt));
        const row = res.rows.find((r) => r.name === ma.name);
        expect(R2(n.lohnkosten.gesamt), "Gesamt = Brutto du Lohn-Monat").toBe(R2(row ? row.brutto : 0));
        // 28.10.2026 · train-r35 (Komposition G1) : la ligne Grundlohn imprimée porte toutes les
        // heures payées ; chaque catégorie payée y renvoie (« im Grundlohn », sans euro) — une fois.
        // 07.11.2026 · lohn-mineurs m11/m11b : un mois à deux taux imprime une ligne Grundlohn PAR taux — leur somme est la ligne.
        const gzs = d.lohnkosten.zeilen.filter((z) => z.label === "Grundlohn"), gz = { total: R2(gzs.reduce((t, z) => t + z.total, 0)), summe: R2(gzs.reduce((t, z) => t + z.summe, 0)) };
        expect([gz.total, gz.summe]).toEqual([n.lohnkosten.grundlohn.stunden, n.lohnkosten.grundlohn.summe]);
        if (gzs.length > 1) for (const z of gzs) expect(R2(z.total * z.menge), "chaque ligne Grundlohn se refait à la calculette").toBe(z.summe);
        const bezahlt = ["up", "krank", "urlaub", "feiertag", "buero"].filter((id) => { const x = n.lohnkosten.kategorien[id]; return x && x.bezahlt && x.summe; });
        const imGrundlohn = d.lohnkosten.zeilen.filter((z) => z.imGrundlohn);
        expect(imGrundlohn).toHaveLength(bezahlt.length);
        expect(imGrundlohn.every((z) => z.summe == null)).toBe(true);
      });
    }
  }
  it("le mois d'octobre de P-E2B-Muster porte bien un Urlaub payé (le cas se joue)", () => {
    const n = nachweisMonat({ monat: "2026-10", name: MA_A.name, sd: SD, einsaetze,
      kategorien: KATEGORIEN_A.filter((k) => k.datum.slice(0, 7) === "2026-10") });
    expect(n.lohnkosten.kategorien.urlaub.bezahlt).toBe(true);
    expect(n.lohnkosten.kategorien.urlaub.summe).toBeGreaterThan(0);
    expect(nachweisVorlageDaten(n).lohnkosten.zeilen.filter((z) => z.imGrundlohn).length).toBeGreaterThan(0);
  });
});

describe("R35 G1 — l'écran imprime la MÊME ligne que le PDF", () => {
  it("NachweisTab lit la ligne Grundlohn comme nachweisVorlage : `n.lohnkosten.grundlohn` (28.10.2026 · train-r35, Komposition G1)", () => {
    const tab = readFileSync(new URL("../components/NachweisTab.jsx", import.meta.url), "utf8");
    const vorlage = readFileSync(new URL("../nachweisVorlage.js", import.meta.url), "utf8");
    expect(tab).toMatch(/\{fh\(n\.lohnkosten\.grundlohn\.stunden\)\}/);
    expect(tab).toMatch(/\{euro\(n\.lohnkosten\.grundlohn\.summe\)\}/);
    expect(vorlage).toMatch(/lz\.push\(\{ label: "Grundlohn", total: n\.lohnkosten\.grundlohn\.stunden,/);
    expect(tab + vorlage, "une seule représentation, celle de 3.4").not.toContain("grundlohnZeile");
    expect(tab).toContain('tt("im Grundlohn")');
    // 07.11.2026 · lohn-mineurs m11/m11b (VERDICT C.rel-lohn T1) : deux taux → l'écran parcourt `grundlohn.versionen`, comme la Vorlage.
    expect(tab).toMatch(/\(n\.lohnkosten\.grundlohn\.versionen \|\| \[\]\)\.length > 1 \? n\.lohnkosten\.grundlohn\.versionen : \[\]\)\.map\(\(v, i\)/);
    expect(tab).toContain("{fh(v.stunden)}"); expect(tab).toContain("{euro(v.satz)}"); expect(tab).toContain("{euro(v.summe)}");
    expect(vorlage).toMatch(/const gv = n\.lohnkosten\.grundlohn\.versionen \|\| \[\]; if \(gv\.length > 1\) for \(const v of gv\)/);
  });
});
