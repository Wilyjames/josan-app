// ============================================================
//  audit2 restes R3 (10.11.2026) · métier U3 — UNE ABSENCE QUI NE DÉBITE PAS
//  LE COMPTE LE DIT.
//
//  « Unbezahlt frei », « Fortbildung », « Sonstiges » sont des Anträge de
//  type `urlaub` que le compte ne débite pas (`istUrlaubAnrechenbar`). La
//  liste, le CSV et le Personalbuch les montraient « 3 Tage », comme un
//  Urlaub : le lecteur soustrayait trois jours d'un solde qui n'avait pas
//  bougé. Ils se lisent désormais « 3 Tage · nicht vom Konto ».
//  AUCUN COMPTE NE CHANGE : le banc joue la vraie porte (`urlaubVerbuchen`
//  n'est pas appelée pour eux, et le nombre de jours reste le même).
//  Données inventées et anonymes.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { abwesenheitsListe, abwesenheitenCsv, tageMitKonto, NICHT_VOM_KONTO } from "../logic.js";
import { istUrlaubAnrechenbar, urlaubRest } from "../../verwaltung/logic.js";
import { personalbuch } from "../../dokumentation/buecher/verwaltung.js";

const HEUTE = new Date("2026-11-10T10:00:00");
const NOV = { art: "monat", von: "2026-11-01", bis: "2026-11-30" };
const LEUTE = [{ id: "m1", name: "Mia Muster" }, { id: "m2", name: "Ben Beispiel" }];
const A = (id, art, von, bis, name = "Mia Muster") => ({ id, typ: "urlaub", status: "genehmigt", name, maId: name === "Mia Muster" ? "m1" : "m2", von, bis, ...(art === undefined ? {} : { art }) });
const ANTRAEGE = [
  A("u-urlaub", "Urlaub", "2026-11-02", "2026-11-04"),
  A("u-ohne-art", undefined, "2026-11-05", "2026-11-06"),
  A("u-unbezahlt", "Unbezahlt frei", "2026-11-09", "2026-11-11"),
  A("u-fortbildung", "Fortbildung", "2026-11-16", "2026-11-18"),
  A("u-sonstiges", "Sonstiges", "2026-11-23", "2026-11-23"),
];

describe("R3 — « nicht vom Konto » là où les jours se lisent", () => {
  const liste = abwesenheitsListe({ antraege: ANTRAEGE, heute: HEUTE });
  const zeile = (id) => liste.urlaub.find((z) => z.antragId === id);

  it("① la liste : la marque suit exactement `istUrlaubAnrechenbar` ; les jours ne changent pas", () => {
    expect(liste.urlaub.map((z) => [z.antragId, z.tage, !!z.nichtVomKonto])).toEqual([
      ["u-urlaub", 3, false], ["u-ohne-art", 2, false], ["u-unbezahlt", 3, true], ["u-fortbildung", 3, true], ["u-sonstiges", 1, true]]);
    for (const a of ANTRAEGE) expect(!!zeile(a.id).nichtVomKonto, a.id).toBe(!istUrlaubAnrechenbar(a.art));
    expect("nichtVomKonto" in zeile("u-urlaub"), "un Urlaub ordinaire ne porte pas le champ").toBe(false);
  });

  it("② le texte : « 3 · nicht vom Konto » ; un Urlaub reste le nombre nu", () => {
    expect(NICHT_VOM_KONTO).toBe("nicht vom Konto");
    expect(tageMitKonto(zeile("u-unbezahlt"))).toBe("3 · nicht vom Konto");
    expect(tageMitKonto(zeile("u-fortbildung"))).toBe("3 · nicht vom Konto");
    expect(tageMitKonto(zeile("u-urlaub"))).toBe(3);
    expect(tageMitKonto({ tage: null, nichtVomKonto: true })).toBe(null);
  });

  it("③ le CSV : la colonne « Tage » le dit ; l'en-tête et les autres lignes sont inchangés", () => {
    const csv = abwesenheitenCsv(liste).split("\n");
    expect(csv[0]).toBe("Art;Mitarbeiter;von;bis;Tage;Status;Quelle");
    const tage = Object.fromEntries(csv.slice(1).map((l) => l.split(";")).map((c) => [c[2], c[4]]));
    expect(tage).toEqual({ "02.11.2026": "3", "05.11.2026": "2", "09.11.2026": "3 · nicht vom Konto", "16.11.2026": "3 · nicht vom Konto", "23.11.2026": "1 · nicht vom Konto" });
  });

  it("④ l'écran : les deux cellules de jours portent la marque (liste avec et sans « Quelle »)", () => {
    const s = readFileSync(new URL("../components/AbwesenheitenView.jsx", import.meta.url), "utf8");
    expect(s).toContain('· {z.tage} {tt(tageWort(z.tage))}{z.nichtVomKonto ? ` · ${tt(NICHT_VOM_KONTO)}` : ""}</span>');
    expect(s).toContain('data-lbl={tt("Tage")}>{z.tage}{z.nichtVomKonto ? ` · ${tt(NICHT_VOM_KONTO)}` : ""}</td>');
    expect((s.match(/\{z\.tage\}/g) || []).length, "aucune autre cellule ne montre z.tage sans la marque").toBe(2);
  });

  it("⑤ le Personalbuch : la colonne « Tage » le dit ; sans absence de ce genre, elle reste un nombre aligné à droite", () => {
    const tab = (buch, name) => buch.objekte.find((o) => o.titel === name).bloecke.find((b) => b.titel === "Abwesenheiten");
    const { buch } = personalbuch({ verwaltung: {}, antraege: [...ANTRAEGE, A("u-ben", "Urlaub", "2026-11-02", "2026-11-06", "Ben Beispiel")], sonstige: [], verf: {}, mitarbeiter: LEUTE }, { spanne: NOV, jetzt: new Date("2026-11-30T10:00:00") });
    const mia = tab(buch, "Mia Muster"), ben = tab(buch, "Ben Beispiel");
    const i = mia.kopf.indexOf("Tage");
    expect(mia.zeilen.map((z) => z[i])).toEqual(["3", "2", "3 · nicht vom Konto", "3 · nicht vom Konto", "1 · nicht vom Konto"]);
    expect(ben.zeilen.map((z) => z[ben.kopf.indexOf("Tage")])).toEqual(["5"]);
    expect(ben.ausrichtung[ben.kopf.indexOf("Tage")]).toBe("r");
    expect(buch.warnungen.filter((w) => /Abwesenheiten.*Tage/.test(w)), "la colonne « Tage » n'est jamais annoncée vide").toEqual([]);
  });

  it("⑥ aucun compte ne change : la marque est une LECTURE (le solde d'un compte ne dépend pas d'elle)", () => {
    const konto = { jahr: 2026, anspruch: 24, genommen: 5, uebertrag: 0 };
    const vorher = JSON.stringify(konto);
    abwesenheitsListe({ antraege: ANTRAEGE, heute: HEUTE });
    expect(JSON.stringify(konto)).toBe(vorher);
    expect(urlaubRest(konto, HEUTE)).toBe(19);
    expect(JSON.stringify(ANTRAEGE.map((a) => Object.keys(a).sort())), "les Anträge ne sont pas réécrits").not.toContain("nichtVomKonto");
  });
});
