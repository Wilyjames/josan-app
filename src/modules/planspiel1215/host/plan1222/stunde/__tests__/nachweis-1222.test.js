// Audit du Chef § 5 (AU-5.1, AU-5.8) : au clic, d'où vient la valeur et d'où vient l'objectif. Données inventées (_probe.js).
import { describe, it, expect } from "vitest";
import { probeStand } from "../_probe.js";
import { herkunft, HERKUNFT, GLIEDER, BEDINGUNGEN } from "../_vertrag.js";
import { nachweisVon, wegeZeilen, zielZeilen, zeitText, GEZAEHLT } from "../nachweis.js";
import { stadtModell } from "../../bild/stadt.js";
const map = (z) => Object.fromEntries(z);
const S = () => probeStand();
const MUSS = ["Gelesen aus", "Gezählt", "Nötiger Stand", "Tage", "Uhrzeit", "Baustellen", "Plan", "Einheit", "Verantwortlich", "Zuletzt gelesen"];

describe("la valeur, au clic", () => {
  it("les sept maillons et les huit conditions disent chacun les dix points, sans vide ni « undefined »", () => {
    const s = S(); for (const x of [...GLIEDER.map((g) => ({ nr: g.nr })), ...BEDINGUNGEN.map((b) => ({ key: b.key }))]) {
      const n = nachweisVon(s, x), z = map(n.zahl); for (const k of MUSS) expect(z[k], `${JSON.stringify(x)} ${k}`).toBeTruthy();
      expect(JSON.stringify(n)).not.toMatch(/undefined|NaN|null|\[object/); if (x.nr) expect(z["Nötiger Stand"]).toBe(GEZAEHLT[x.nr][1]);
    }
  });
  it("les jours en TT.MM.JJJJ, l'heure de Berlin (été et hiver) ; pas lu = dit, jamais une source inventée", () => {
    const s = S(), z = map(nachweisVon(s, { nr: 1 }).zahl); expect(z.Tage).toMatch(/^KW \d+, \d\d\.\d\d\.\d{4} bis \d\d\.\d\d\.\d{4}, /); expect(z.Uhrzeit).toContain("Nachtschicht zählt ganz an dem Tag");
    expect(zeitText("2026-12-22T11:26:00Z")).toBe("22.12.2026, 12:26 Uhr"); expect(zeitText("2026-07-01T22:30:00Z")).toBe("02.07.2026, 00:30 Uhr"); expect(zeitText(null)).toBe(null);
    const g = s.glieder[4]; g.messung = { ...g.messung, ist: null, istZeit: null, nichtGelesen: "Leistungsnachweise" }; delete g.nichtErfasstStunden; expect(map(nachweisVon(s, { nr: 5 }).zahl)["Gelesen aus"]).toBe("nicht gelesen: Leistungsnachweise");
    g.nichtErfasstStunden = 75; expect(map(nachweisVon(s, { nr: 5 }).zahl)["Gelesen aus"]).toContain("noch nicht erfasst"); expect(nachweisVon(null, { nr: 1 })).toBe(null); expect(nachweisVon(s, { nr: 9 })).toBe(null);
  });
  it("la fiche de la ville porte le même texte, gares et conditions", () => { const s = S(), P = stadtModell(s); for (const id of ["g3", "bed.fahrzeug"]) expect(P.fiche[id].nachweis).toEqual(nachweisVon(s, id === "g3" ? { nr: 3 } : { key: "fahrzeug" })); });
});
describe("l'objectif, au clic", () => {
  const g = (h, extra = {}) => ({ messung: { soll: 74.3, sollHerkunft: h, einheit: "h" }, ...extra });
  it("les six origines, leur rang, leur date ou la raison de son absence", () => {
    for (const k of Object.keys(HERKUNFT)) { const z = map(zielZeilen(S(), g({ ...herkunft(k, { stand: k === "leitung" ? "2026-12-01T08:00:00Z" : null }), anteil: 0.9 }))); expect(z.Woher).toBe(`${HERKUNFT[k].text} (Stufe ${HERKUNFT[k].rang} von 6)`); expect(z.Ziel).toBe("74,3 Std. (90 % der beauftragten Stunden)"); expect(z["Ziel vom"]).toMatch(k === "leitung" ? /^01\.12\.2026$/ : /kein Datum/); }
  });
  it("la valeur atteignable, et « nie erreicht »", () => {
    const s = S(); s.summe.stunden = 100; const z = (h) => map(zielZeilen(s, g(h))).Erreichbar;
    expect(z({ ...herkunft("leitung", { erreichbar: 0.88 }), anteil: 0.98, nieErreicht: true })).toBe("88 %, das wären 88 Std. Das Ziel wurde noch nie erreicht.");
    expect(z({ ...herkunft("start"), anteil: 0.95 })).toContain("4 gemessene Wochen");
  });
  it("le contrat reste dit même si le plan ne l'atteint pas, et même si la Leitung a fixé autre chose", () => {
    const z = map(zielZeilen(S(), g({ ...herkunft("leitung"), anteil: 0.9 }, { vertragsZiel: { stunden: 480, woche: true, geplant: 435 } }))); expect(z.Woher).toContain("Leitung"); expect(z["Vertrag, ganze Woche"]).toBe("480 Std. Geplant sind 435 Std., es fehlen 45 Std.");
  });
});

describe("les deux chemins de remontée (AU-5.5)", () => {
  const h = (t, w) => [...t.matchAll(w)].map((m) => Math.round(Number(m[1].replace(",", ".")) * 60));
  it("chaque maillon : les deux chemins donnent le même total à la minute, le reste est dit", () => {
    const s = S(); let n = 0;
    for (const g of s.glieder) { const w = wegeZeilen(s, g); if (!w) { expect(g.verlustStunden || 0).toBe(0); continue; } n += 1;
      for (const [, t] of w.slice(1)) { expect(t).toContain("nicht zugeordnet "); expect(h(t, /Zusammen ([\d,]+) Std/g)).toEqual([Math.round(g.verlustStunden * 60)]); } }
    expect(n).toBeGreaterThan(0);
  });
  it("une perte sans Schicht reste visible comme « nicht zugeordnet », jamais répartie", () => {
    const w = map(wegeZeilen({ schichten: [{ baustelle: "b1", verlorenAn: 3, stunden: 7.5, verlustAn: [{ profil: "einsatzleiter", stunden: 7.5 }] }] }, { nr: 3, verlustStunden: 9.25 }));
    expect(w["Über die Baustellen"]).toBe("1 Schicht auf 1 Baustelle 7,5 Std., nicht zugeordnet 1,75 Std. Zusammen 9,25 Std."); expect(w["Über die Abteilungen"]).toBe("Einsatzleitung 7,5 Std., nicht zugeordnet 1,75 Std. Zusammen 9,25 Std.");
    expect(wegeZeilen({ schichten: [] }, { nr: 3, verlustStunden: 0 })).toBe(null); expect(wegeZeilen({ schichten: [] }, { nr: 3, verlustStunden: null })).toBe(null);
  });
});
