// ============================================================
//  L-REFUS-7 · F-BA02-01b (12.11.2026) — `offenePosten` ignorait la
//  Sollbesetzung : un Kasten « 3 × 100 SI » avec un seul homme nommé et
//  aucune autre ligne ne comptait AUCUN poste ouvert, alors que l'écran le
//  peint incomplet (« 100 SI · 2 fehlt »).
//   P1  3 × 100 SI, un seul nommé, pas d'autre ligne → 2 postes ouverts le lundi ;
//   P2  une ligne ouverte déjà posée compte : 1 ligne + 1 virtuel = 2, pas 3 ;
//   P3  Soll rempli → aucun poste virtuel ; jour au repos → rien ;
//   P4  le compte de zuTun les voit ; le brouillon les garde vides, avec motif
//       (la porte de l'hôte ne sait pas ajouter une ligne) ;
//   P5  les clés `bi|pi|d` restent uniques (l'écran s'en sert comme clé).
// ============================================================
import { describe, it, expect } from "vitest";
import { offenePosten, zuTun, wochenVorschlag, offenText, OFFEN_GRUND } from "../../lib/planung/wochenVorschlag.js";

const tag = () => ({ uhrzeit: "07:00-16:00", kunde: "Bank", anr: "A-1" });
function woche({ soll = [{ funktion: "100 SI", anzahl: 3 }], pers = null } = {}) {
  const days = Array.from({ length: 7 }, (_, d) => (d === 0 ? tag() : {}));
  const zelle = (z) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d === 0 ? z : {})) });
  return {
    monday: "2026-11-09", tag: "09.11-15.11.26",
    blocks: [{ titles: ["Baustelle Bank"], addr: "Bankweg 1", days, soll,
      pers: (pers || [{ funktion: "100 SI", gemeldet: "Person Eins" }]).map(zelle) }],
  };
}

describe("P1 · la Sollbesetzung ouvre des postes", () => {
  it("3 × 100 SI, un seul nommé → 2 postes ouverts le lundi", () => {
    const p = offenePosten(woche());
    expect(p.length).toBe(2);
    expect(p.every((x) => x.d === 0 && x.bi === 0 && x.funktion === "100 SI" && x.virtuell === true)).toBe(true);
    expect(p[0].datum).toBe("2026-11-09");
    expect(p[0].baustelle).toBe("Baustelle Bank");
    expect(p[0].grund).toBe(OFFEN_GRUND.SOLL_OHNE_ZEILE);
  });
});

describe("P2 · une ligne ouverte déjà posée compte pour le Soll", () => {
  it("1 nommé + 1 ligne ouverte 100 SI → 2 postes : la ligne et 1 virtuel", () => {
    const p = offenePosten(woche({ pers: [{ funktion: "100 SI", gemeldet: "Person Eins" }, { funktion: "100 SI" }] }));
    expect(p.length).toBe(2);
    expect(p.filter((x) => x.virtuell).length).toBe(1);
    expect(p.filter((x) => !x.virtuell)[0].pi).toBe(1);
  });
});

describe("P3 · pas de poste inventé", () => {
  it("Soll rempli → aucun virtuel", () => {
    const n = (i) => ({ funktion: "100 SI", gemeldet: `Person ${i}` });
    expect(offenePosten(woche({ pers: [n(1), n(2), n(3)] }))).toEqual([]);
  });
  it("sans Sollbesetzung → comme avant", () => {
    expect(offenePosten(woche({ soll: null }))).toEqual([]);
  });
  it("jour au repos (mardi) → rien", () => {
    expect(offenePosten(woche(), { tage: [1] })).toEqual([]);
  });
});

describe("P4 · compte et brouillon", () => {
  it("zuTun compte les 2 postes", () => {
    expect(zuTun({ week: woche() }).zahl.offen).toBe(2);
  });
  it("le brouillon garde les postes vides avec leur motif", () => {
    const r = wochenVorschlag({ week: woche(), ctxFuer: () => ({}) });
    expect(r.gemessen).toBe(true);
    expect(r.zahl).toEqual({ offen: 2, vorgeschlagen: 0, leer: 2 });
    expect(r.zeilen.every((z) => z.vorschlag === null && z.offenGrund === OFFEN_GRUND.SOLL_OHNE_ZEILE)).toBe(true);
    expect(offenText(r.zeilen[0])).toMatch(/Sollbesetzung/);
  });
});

describe("P5 · des clés uniques", () => {
  it("bi|pi|d distincts", () => {
    const p = offenePosten(woche({ soll: [{ funktion: "100 SI", anzahl: 3 }, { funktion: "150 SA", anzahl: 2 }] }));
    const k = p.map((x) => `${x.bi}|${x.pi}|${x.d}`);
    expect(p.length).toBe(4);
    expect(new Set(k).size).toBe(k.length);
  });
});
