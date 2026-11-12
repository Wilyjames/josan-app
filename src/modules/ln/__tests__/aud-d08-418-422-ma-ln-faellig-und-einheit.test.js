// ============================================================
//  04.11.2026 · AUD-D08-418 — l'app du salarié demandait un LN pour des
//  Schichten futures et un jour de Krankmeldung genehmigt ; AUD-D08-422 —
//  trois règles d'unité affichées. DONNÉES INVENTÉES (« Berta Muster »).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lnEintraege, lnFehltFuerMa, LN_EINHEIT_REGEL } from "../logic.js";
import { LN_ZENTRALE_MENUES } from "../arZentrale.js";
import { lnArWorte } from "../ausgabeRueckgabe.js";

const MONTAG = new Date(2026, 10, 2);   // lundi 02.11.2026
const tag = (x = {}) => ({ uhrzeit: "07:00-15:30", kunde: "Muster Bahn", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", ...x });
const week = {
  tag: "02.11-08.11.26", monday: MONTAG.toISOString(),
  blocks: [{ titles: ["Musterstrecke", "Musterstrecke", "Musterstrecke", "Musterstrecke", "Musterstrecke", "", ""],
    days: [tag(), tag(), tag(), tag(), tag(), {}, {}],
    pers: [{ perDay: [0, 1, 2, 3, 4].map(() => ({ gemeldet: "Berta Muster", funktion: "150 SA" })) }] }],
};
const HEUTE = new Date(2026, 10, 4, 12, 0);   // mercredi 04.11.2026
const KRANK = [{ id: "a1", name: "Berta Muster", typ: "krank", von: "2026-11-03", bis: "2026-11-03", status: "genehmigt" }];
const tage = (l) => l.map((e) => e.dd.getDate()).sort((a, b) => a - b);

describe("AUD-D08-418 · un LN n'est demandé que pour une Schicht faite", () => {
  it("les Schichten d'après aujourd'hui ne sont pas demandées ; aujourd'hui reste (dépôt du soir)", () => {
    // 07.11 ln-nur-bestaetigt (recalage nommé, décision le propriétaire B w1zj) : le jour même n'est demandé qu'APRÈS Schichtende (15:30).
    const l = lnEintraege({ weeks: [week] }, "Berta Muster", {}, { heute: HEUTE });
    expect(tage(l)).toEqual([2, 3]);
    const abends = lnEintraege({ weeks: [week] }, "Berta Muster", {}, { heute: new Date(2026, 10, 4, 15, 31) });
    expect(tage(abends)).toEqual([2, 3, 4]);
  });
  it("un jour de Krankmeldung genehmigt n'est pas demandé — ni dans Anträge, ni sur Heute", () => {
    const l = lnEintraege({ weeks: [week], antraege: KRANK }, "Berta Muster", {}, { heute: HEUTE });
    expect(tage(l)).toEqual([2]);   // 07.11 ln-nur-bestaetigt (recalage nommé, décision le propriétaire B w1zj) : le 04 est avant Schichtende à 12:00
    expect(lnFehltFuerMa({ weeks: [week], name: "Berta Muster", heute: HEUTE, antraege: KRANK }).map((x) => x.datum)).toEqual(["2026-11-02"]);
  });
  it("une pièce déjà déposée pour un jour à venir reste visible", () => {
    const key = "02.11-08.11.26|0|4";
    const l = lnEintraege({ weeks: [week] }, "Berta Muster", { [key]: { st: "hochgeladen", fileId: "f1" } }, { heute: HEUTE });
    expect(tage(l)).toContain(6);
  });
});

describe("AUD-D08-422 · une seule règle d'unité, dite partout", () => {
  it("LN-Management, Ausgabe·Rückgabe, Postfach et app du salarié disent « je Baustelle und Leistungszeitraum »", () => {
    expect(LN_EINHEIT_REGEL).toMatch(/je Baustelle und Leistungszeitraum.*Periodizität des Kunden/);
    expect(LN_ZENTRALE_MENUES.find((m) => m.id === "ausgabe").unter).toContain("je Baustelle und Leistungszeitraum");
    expect(lnArWorte().ausgabeUnter).toContain("je Baustelle und Leistungszeitraum");
    for (const f of ["src/modules/ln/components/LnPostfach.jsx", "src/modules/ln/components/SakraLnBereich.jsx"]) {
      const s = readFileSync(f, "utf8");
      expect(s, f).toContain("tt(LN_EINHEIT_REGEL)");
      expect(s, f).not.toContain("ist noch nicht festgelegt");
    }
  });
});
