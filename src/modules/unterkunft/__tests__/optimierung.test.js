// ============================================================
//  UNTERKUNFT — Konzept Optimierung 08.08 §4.4 au banc.
//  « Réduire le Leerstand et les coûts inutiles » : le score
//  d'occupation, le regroupement (l'exemple A 3/10 + B 4/8 à 6 km),
//  et la résiliation à ne pas rater.
// ============================================================
import { describe, it, expect } from "vitest";
import { auslastungsScore, AUSLASTUNG_WORT, unterkunftZusammenlegung,
  kuendigungsEmpfehlung } from "../logic.js";

const U = (id, name, plaetze, o = {}) => ({ id, name, plaetze, adresse: "Hauptstr. 1, 67346 Speyer",
  kostenMonat: 1200, status: "Aktiv", ...o });
const Z = (id, unterkunftId, koepfe, o = {}) => ({ id, unterkunftId, baustelle: "Speyer Bf",
  von: "2026-08-01", bis: "", geplant: koepfe, tatsaechlich: koepfe, ...o });

describe("§4.4 — l'Auslastungs-Score : quatre états", () => {
  const HEUTE = "2026-08-15";
  it("bien rempli : Optimal", () => {
    const s = auslastungsScore(U("a", "A", 4), [Z("z", "a", 3)], HEUTE);
    expect(s.stufe).toBe("optimal");
    expect(s.quote).toBe(0.75);
    expect(s.text).toContain("3/4");
  });
  it("moins de la moitié : Unterbelegt — le seuil est RÉGLABLE", () => {
    expect(auslastungsScore(U("a", "A", 10), [Z("z", "a", 3)], HEUTE).stufe).toBe("unterbelegt");
    expect(auslastungsScore(U("a", "A", 10), [Z("z", "a", 3)], HEUTE,
      { warnAuslastung: 0.2 }).stufe, "seuil abaissé : ça devient acceptable").toBe("optimal");
  });
  it("personne dedans : Kritisch leer ; trop de monde : Überbelegt", () => {
    expect(auslastungsScore(U("a", "A", 8), [], HEUTE).stufe).toBe("kritisch_leer");
    expect(auslastungsScore(U("a", "A", 4), [Z("z", "a", 6)], HEUTE).stufe).toBe("ueberbelegt");
  });
  it("sans capacité renseignée on ne juge PAS — un score inventé ferait décider faux", () => {
    const s = auslastungsScore(U("a", "A", 0), [Z("z", "a", 3)], HEUTE);
    expect(s.stufe).toBe("unbekannt");
    expect(s.quote).toBe(null);
  });
  it("les quatre mots du concept existent", () => {
    expect(Object.values(AUSLASTUNG_WORT)).toContain("Kritisch leer");
    expect(Object.values(AUSLASTUNG_WORT)).toContain("Überbelegt");
  });
});

describe("§4.4 — le regroupement : l'exemple du concept", () => {
  const HEUTE = "2026-08-15";
  const A = U("a", "Unterkunft A", 10, { kostenMonat: 1500, adresse: "Hauptstr. 1, 67346 Speyer" });
  const B = U("b", "Unterkunft B", 8, { kostenMonat: 1100, adresse: "Bahnhofstr. 9, 67346 Speyer" });
  const ZZ = [Z("z1", "a", 3), Z("z2", "b", 4)];
  const dist = (x, y) => (x === y ? 0 : 6);

  it("A 3/10 et B 4/8 à 6 km → les 7 tiennent dans B, économie chiffrée", () => {
    const v = unterkunftZusammenlegung([A, B], ZZ, { datum: HEUTE, dist, monat: "2026-08" });
    const nachB = v.find((x) => x.nachId === "b");
    expect(nachB).toBeTruthy();
    expect(nachB.koepfe).toBe(7);
    expect(nachB.ersparnisMonat, "on ferme A : 1 500 € de moins").toBe(1500);
    expect(nachB.text).toContain("6 km");
    expect(nachB.text).toContain("passen in Unterkunft B");
  });
  it("A4 23.12 : deux chantiers différents → la proposition le dit ; le même, ou aucun nommé → texte inchangé", () => {
    const mit = (a, b) => unterkunftZusammenlegung([{ ...A, baustelle: a }, { ...B, baustelle: b }], ZZ, { datum: HEUTE, dist, monat: "2026-08" }).find((x) => x.nachId === "b").text;
    expect(mit("Bau Nord", "Bau Süd")).toContain("6 km · verschiedene Baustellen: Bau Nord, Bau Süd — 7 Mitarbeiter");
    expect(mit("Bau Nord", "Bau Nord")).not.toContain("verschiedene Baustellen");
    expect(mit("", "Bau Süd")).not.toContain("verschiedene Baustellen");
  });
  it("trop loin : aucune proposition — un déménagement ne se devine pas", () => {
    expect(unterkunftZusammenlegung([A, B], ZZ,
      { datum: HEUTE, dist: () => 80, maxKm: 25 })).toEqual([]);
  });
  it("ça ne rentre NULLE PART : aucune proposition dans aucun sens", () => {
    // Deux maisons quasi pleines : 5/6 et 5/6 — 10 têtes ne tiennent ni
    // chez l'une ni chez l'autre.
    const voll1 = U("a", "Voll 1", 6);
    const voll2 = U("b", "Voll 2", 6, { adresse: B.adresse });
    expect(unterkunftZusammenlegung([voll1, voll2], [Z("z1", "a", 5), Z("z2", "b", 5)],
      { datum: HEUTE, dist })).toEqual([]);
  });
  it("le regroupement se propose dans les DEUX sens — le meilleur gain gagne", () => {
    const v = unterkunftZusammenlegung([A, B], ZZ, { datum: HEUTE, dist, monat: "2026-08" });
    expect(v.map((x) => x.nachId).sort(), "A→B et B→A tiennent tous deux").toEqual(["a", "b"]);
    expect(v[0].ersparnisMonat, "fermer A (1 500 €) rapporte plus que fermer B (1 100 €)").toBe(1500);
  });
  it("une maison VIDE ne se « regroupe » pas — elle se résilie", () => {
    const v = unterkunftZusammenlegung([U("a", "Leer", 10), B], [Z("z2", "b", 4)],
      { datum: HEUTE, dist });
    expect(v.some((x) => x.vonId === "a")).toBe(false);
  });
  it("sans distance connue, la proximité se juge sur les adresses", () => {
    const v = unterkunftZusammenlegung([A, B], ZZ, { datum: HEUTE, monat: "2026-08" });
    expect(v.length, "même PLZ 67346 = nah").toBeGreaterThan(0);
    const fern = unterkunftZusammenlegung(
      [A, { ...B, adresse: "Alexanderplatz 1, 10178 Berlin" }], ZZ, { datum: HEUTE });
    expect(fern).toEqual([]);
  });
  it("le plus gros gain d'abord", () => {
    const C = U("c", "C", 12, { kostenMonat: 400, adresse: A.adresse });
    const v = unterkunftZusammenlegung([A, B, C],
      [Z("z1", "a", 3), Z("z2", "b", 4), Z("z3", "c", 2)],
      { datum: HEUTE, dist, monat: "2026-08" });
    expect(v[0].ersparnisMonat).toBeGreaterThanOrEqual(v[v.length - 1].ersparnisMonat);
  });
});

describe("§4.4 — la résiliation à ne pas rater", () => {
  const HEUTE = "2026-08-15";
  const U1 = U("a", "Pension Speyer", 6, { kostenMonat: 2400 });
  const V = (o = {}) => ({ id: "v1", unterkunftId: "a", von: "2026-01-01", bis: "2026-12-31",
    betrag: 2400, kuendigungsfristTage: 90, ...o });

  it("le besoin finit le 30.09, le contrat court jusqu'au 31.12 → à résilier", () => {
    const e = kuendigungsEmpfehlung(U1, [Z("z", "a", 4, { bis: "2026-09-30" })], [V()],
      { datum: HEUTE, monat: "2026-08" });
    expect(e).toBeTruthy();
    expect(e.bedarfsEnde).toBe("2026-09-30");
    expect(e.deadline, "31.12 moins 90 jours").toBe("2026-10-02");
    expect(e.unnoetigKosten).toBeGreaterThan(0);
    expect(e.text).toContain("kündbar bis");
  });
  it("une période encore OUVERTE : on ne sait pas — aucune recommandation", () => {
    expect(kuendigungsEmpfehlung(U1, [Z("z", "a", 4)], [V()], { datum: HEUTE })).toBe(null);
  });
  it("le contrat finit AVANT le besoin : rien à résilier", () => {
    expect(kuendigungsEmpfehlung(U1, [Z("z", "a", 4, { bis: "2026-11-30" })],
      [V({ bis: "2026-10-31" })], { datum: HEUTE })).toBe(null);
  });
  it("la Frist déjà passée se dit franchement", () => {
    const e = kuendigungsEmpfehlung(U1, [Z("z", "a", 4, { bis: "2026-09-30" })],
      [V({ bis: "2026-10-31", kuendigungsfristTage: 90 })], { datum: HEUTE });
    expect(e.verpasst).toBe(true);
    expect(e.text).toContain("Frist bereits verstrichen");
  });
  it("sans contrat enregistré : aucune recommandation inventée", () => {
    expect(kuendigungsEmpfehlung(U1, [Z("z", "a", 4, { bis: "2026-09-30" })], [],
      { datum: HEUTE })).toBe(null);
  });
});
