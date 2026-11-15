// ============================================================
//  Test final 10.08 · S-077 — LE COVOITURAGE NE SURVIT PAS À SA MISSION.
//
//  Wortlaut (grand scénario n°8) : « Fahrgemeinschaft → dissoute / invalide ».
//
//  Mesuré avant correction, FINALTEST-BAU-009 du 10.08 passée en Storniert,
//  FG confirmée (Enno Sandmark conducteur, Sverre Morgental passager) :
//
//                              avant storno    après storno
//    maFgStatusAm(Dorian)        fahrer          fahrer      ← inchangé
//    maFgStatusAm(Milan)         mitfahrer       mitfahrer   ← inchangé
//    fgAktualitaet               0 problème      2 problèmes ← mais jamais joué
//
//  Le contrôle existait ; son seul déclencheur était l'ouverture de l'onglet
//  Fahrgemeinschaft sur ce jour précis. Entre l'annulation et cette visite, le
//  conducteur lisait « Dieser Einsatz findet nicht statt » dans sa cloche et un
//  covoiturage confirmé sur sa carte. Et quand le contrôle finissait par
//  tourner, il annonçait deux fois « n'est plus planifié » — comme si on avait
//  retiré des gens — puis demandait un arbitrage là où il n'y avait plus rien
//  à arbitrer.
// ============================================================
import { describe, it, expect } from "vitest";
import { fgStornoWirkung, stornoBetroffeneFgs, nochGeplantNamen, fgAktualitaet, fgWirksam,
  fahrtStornoWirkung, fahrtenOhneSchicht } from "../modules/fahrgemeinschaft/logic.js";

const DATUM = "2026-08-10";
const mkFg = (over = {}) => ({
  id: "FG1", status: "Bestätigt", datum: DATUM, baustelle: "FINALTEST-BAU-009",
  fahrzeugId: "privat", plaetze: 3,
  fahrer: { maId: "ma-1", name: "Enno Sandmark" },
  mitfahrer: [{ maId: "ma-2", name: "Sverre Morgental" }],
  ...over,
});

const eintrag = (name, status = "", baustelle = "FINALTEST-BAU-009") => ({ name, baustelle, status });
const ALLE_DA = [eintrag("Enno Sandmark"), eintrag("Sverre Morgental")];
const ALLE_WEG = [eintrag("Enno Sandmark", "Storniert"), eintrag("Sverre Morgental", "Storniert")];
const HALB = [eintrag("Enno Sandmark", "Storniert"), eintrag("Sverre Morgental")];

describe("S-077 · l'effet d'une annulation sur un covoiturage", () => {
  it("① plus personne sur le chantier ce jour-là → la FG est DISSOUTE", () => {
    const w = fgStornoWirkung(mkFg(), { eintraege: ALLE_WEG });
    expect(w.wirkung).toBe("aufloesen");
    expect(w.weg.map((p) => p.name)).toEqual(["Enno Sandmark", "Sverre Morgental"]);
    expect(w.bleiben).toHaveLength(0);
  });

  it("② il en reste un → « Problem » : quelqu'un doit réorganiser", () => {
    const w = fgStornoWirkung(mkFg(), { eintraege: HALB });
    expect(w.wirkung).toBe("pruefen");
    expect(w.weg.map((p) => p.name)).toEqual(["Enno Sandmark"]);
    expect(w.bleiben.map((p) => p.name)).toEqual(["Sverre Morgental"]);
  });

  it("③ tout le monde encore planifié → on ne touche à RIEN", () => {
    expect(fgStornoWirkung(mkFg(), { eintraege: ALLE_DA }).wirkung).toBe("unberuehrt");
  });

  it("④ une FG déjà close ou refusée ne se re-juge pas", () => {
    for (const st of ["Beendet", "Abgelehnt", "Vorschlag"]) // 27.10.2026 · audit FG n°9 : « Problem » sort de la liste — tout le monde annulé, elle se dissout
      expect(fgStornoWirkung(mkFg({ status: st }), { eintraege: ALLE_WEG }).wirkung, st).toBe("unberuehrt");
    // celle qui attend une modification dirige encore des gens : elle compte.
    expect(fgStornoWirkung(mkFg({ status: "Änderung erforderlich" }),
      { eintraege: ALLE_WEG }).wirkung).toBe("aufloesen"); expect(fgStornoWirkung(mkFg({ status: "Problem" }), { eintraege: ALLE_WEG }).wirkung).toBe("aufloesen"); expect(fgStornoWirkung(mkFg({ status: "Problem" }), { eintraege: HALB }).wirkung, "déjà à reprendre : pas rejugée").toBe("unberuehrt");
  });

  it("⑤ la lecture du plan est CELLE de fgAktualitaet — jamais une deuxième", () => {
    const fg = mkFg();
    const namen = nochGeplantNamen(fg, HALB);
    expect([...namen]).toEqual(["sverre morgental"]);
    // et le constat classique dit la même chose des mêmes gens
    const p = fgAktualitaet(fg, { eintraege: HALB, fahrzeuge: [] });
    expect(p.some((x) => x.typ === "fahrer_ausgefallen")).toBe(true);
    expect(p.some((x) => x.typ === "passagier_offen"), "Milan est toujours là").toBe(false);
  });

  it("⑥ déplacé sur un AUTRE chantier vaut retiré — il ne conduit pas ici", () => {
    const ailleurs = [eintrag("Enno Sandmark", "", "FINALTEST-BAU-010"), eintrag("Sverre Morgental", "Storniert")];
    expect(fgStornoWirkung(mkFg(), { eintraege: ailleurs }).wirkung).toBe("aufloesen");
  });
});

describe("S-077 · le ciblage : annuler le lundi ne dissout pas le mardi", () => {
  const autreTag = mkFg({ id: "FG2", datum: "2026-08-11" });
  const autreBaustelle = mkFg({ id: "FG3", baustelle: "FINALTEST-BAU-010" });
  const toutes = [mkFg(), autreTag, autreBaustelle];

  it("⑦ seul le jour ET le chantier annulés sont touchés", () => {
    const r = stornoBetroffeneFgs({ fahrgemeinschaften: toutes, datum: DATUM,
      baustelle: "FINALTEST-BAU-009", eintraege: ALLE_WEG });
    expect(r).toHaveLength(1);
    expect(r[0].fg.id).toBe("FG1");
    expect(r[0].wirkung).toBe("aufloesen");
  });

  it("⑧ une liste vide, absente ou sans correspondance ne produit rien", () => {
    expect(stornoBetroffeneFgs({})).toEqual([]);
    expect(stornoBetroffeneFgs({ fahrgemeinschaften: toutes, datum: "2026-12-24",
      baustelle: "FINALTEST-BAU-009", eintraege: ALLE_WEG })).toEqual([]);
    expect(stornoBetroffeneFgs({ fahrgemeinschaften: [null, {}], datum: DATUM,
      baustelle: "X", eintraege: [] })).toEqual([]);
  });

  it("⑨ sans nom de chantier, on juge sur le jour seul — jamais à l'aveugle sur les gens", () => {
    const r = stornoBetroffeneFgs({ fahrgemeinschaften: toutes, datum: DATUM,
      baustelle: "", eintraege: ALLE_WEG });
    // FG1 (BAU-009) : ses deux membres sont partis → dissoute.
    // FG3 (BAU-010) : ses membres n'apparaissent pas dans la liste du jour
    // pour CE chantier — elle est signalée, pas silencieusement gardée.
    expect(r.map((x) => x.fg.id).sort()).toEqual(["FG1", "FG3"]);
  });

  it("⑩ une FG sans personne dedans ne déclenche rien", () => {
    expect(fgStornoWirkung(mkFg({ fahrer: null, mitfahrer: [] }),
      { eintraege: ALLE_WEG }).wirkung).toBe("unberuehrt");
  });
});

// ============================================================
//  LA FAHRT MANUELLE — l'autre moitié du même écran.
//
//  Mesuré EN PRODUCTION après avoir corrigé la Fahrgemeinschaft : la
//  cascade tenait l'entité à statut, et laissait intacte la Fahrt que
//  l'Einsatzplanung crée à la main — celle que le Fuhrpark lit. Sur la
//  Schicht annulée à 01:29, la carte affichait encore, sans un mot :
//  « 🚗 FINALTEST-BAU-007 · 05:30 · Fahrer Enno Sandmark · DA-AB 1070 ·
//  FINALTEST-MA-04 ». Deux hommes et une voiture de société pointés sur
//  un chantier qui n'existe plus.
// ============================================================
const mkFahrt = (over = {}) => ({
  id: "F1", datum: DATUM, baustelle: "FINALTEST-BAU-007",
  abfahrtZeit: "05:30", fahrzeugId: "imp-da-ab-1070", plaetze: 3,
  fahrerId: "enno-sandmark", fahrerName: "Enno Sandmark",
  mitfahrer: [{ maId: "fx12lpp", name: "FINALTEST-MA-04" }],
  ...over,
});
const eintragBau7 = (name, status = "") => eintrag(name, status, "FINALTEST-BAU-007");

describe("S-077 · la Fahrt manuelle suit la même règle", () => {
  it("⑫ la Schicht annulée → la Fahrt est signalée (elle n'a pas de statut à basculer)", () => {
    const w = fahrtStornoWirkung(mkFahrt(), { eintraege: [
      eintragBau7("Enno Sandmark", "Storniert"), eintragBau7("FINALTEST-MA-04", "Storniert")] });
    expect(w.wirkung).toBe("aufloesen");
    expect(w.weg.map((p) => p.name)).toEqual(["Enno Sandmark", "FINALTEST-MA-04"]);
  });

  it("⑬ le conducteur d'une Fahrt s'appelle `fahrerName` — il compte comme les autres", () => {
    const w = fahrtStornoWirkung(mkFahrt(), { eintraege: [
      eintragBau7("Enno Sandmark", "Storniert"), eintragBau7("FINALTEST-MA-04")] });
    expect(w.wirkung).toBe("pruefen");
    expect(w.weg.map((p) => p.name)).toEqual(["Enno Sandmark"]);
    expect(w.bleiben.map((p) => p.name)).toEqual(["FINALTEST-MA-04"]);
  });

  it("⑭ la Schicht a lieu → aucun signalement", () => {
    expect(fahrtStornoWirkung(mkFahrt(), { eintraege: [
      eintragBau7("Enno Sandmark"), eintragBau7("FINALTEST-MA-04")] }).wirkung).toBe("unberuehrt");
  });

  it("⑮ l'index de l'écran ne retient que les Fahrten touchées", () => {
    const m = fahrtenOhneSchicht({ fahrten: [mkFahrt(), mkFahrt({ id: "F2", baustelle: "FINALTEST-BAU-010" })],
      eintraege: [eintragBau7("Enno Sandmark", "Storniert"), eintragBau7("FINALTEST-MA-04", "Storniert"),
        eintrag("Enno Sandmark", "", "FINALTEST-BAU-010"), eintrag("FINALTEST-MA-04", "", "FINALTEST-BAU-010")] });
    expect([...m.keys()]).toEqual(["F1"]);
    expect(m.get("F1").wirkung).toBe("aufloesen");
  });

  it("⑯ une Fahrt vide, sans id ou absente ne casse rien", () => {
    expect(fahrtStornoWirkung(null, {}).wirkung).toBe("unberuehrt");
    expect(fahrtenOhneSchicht({}).size).toBe(0);
    expect(fahrtenOhneSchicht({ fahrten: [null, { datum: DATUM }], eintraege: [] }).size).toBe(0);
  });
});

describe("S-077 · ce qui marchait déjà ne bouge pas", () => {
  it("⑪ aucune économie réelle sur une Schicht annulée (§15)", () => {
    expect(fgWirksam(mkFg(), "Storniert")).toBe(false);
    expect(fgWirksam(mkFg(), "Ausfallschicht bezahlt")).toBe(false);
    expect(fgWirksam(mkFg(), "")).toBe(true);
  });
});
