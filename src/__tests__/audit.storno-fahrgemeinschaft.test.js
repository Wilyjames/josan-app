// ============================================================
//  Test final 10.08 · S-077 — LE COVOITURAGE NE SURVIT PAS À SA MISSION.
//
//  Wortlaut (grand scénario n°8) : « Fahrgemeinschaft → dissoute / invalide ».
//
//  Mesuré avant correction, FINALTEST-BAU-009 du 10.08 passée en Storniert,
//  FG confirmée (Daniel Hebinger conducteur, Mesut Akbas passager) :
//
//                              avant storno    après storno
//    maFgStatusAm(Daniel)        fahrer          fahrer      ← inchangé
//    maFgStatusAm(Mesut)         mitfahrer       mitfahrer   ← inchangé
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
import { fgStornoWirkung, stornoBetroffeneFgs, nochGeplantNamen, fgAktualitaet, fgWirksam }
  from "../modules/fahrgemeinschaft/logic.js";

const DATUM = "2026-08-10";
const mkFg = (over = {}) => ({
  id: "FG1", status: "Bestätigt", datum: DATUM, baustelle: "FINALTEST-BAU-009",
  fahrzeugId: "privat", plaetze: 3,
  fahrer: { maId: "ma-1", name: "Daniel Hebinger" },
  mitfahrer: [{ maId: "ma-2", name: "Mesut Akbas" }],
  ...over,
});

const eintrag = (name, status = "", baustelle = "FINALTEST-BAU-009") => ({ name, baustelle, status });
const ALLE_DA = [eintrag("Daniel Hebinger"), eintrag("Mesut Akbas")];
const ALLE_WEG = [eintrag("Daniel Hebinger", "Storniert"), eintrag("Mesut Akbas", "Storniert")];
const HALB = [eintrag("Daniel Hebinger", "Storniert"), eintrag("Mesut Akbas")];

describe("S-077 · l'effet d'une annulation sur un covoiturage", () => {
  it("① plus personne sur le chantier ce jour-là → la FG est DISSOUTE", () => {
    const w = fgStornoWirkung(mkFg(), { eintraege: ALLE_WEG });
    expect(w.wirkung).toBe("aufloesen");
    expect(w.weg.map((p) => p.name)).toEqual(["Daniel Hebinger", "Mesut Akbas"]);
    expect(w.bleiben).toHaveLength(0);
  });

  it("② il en reste un → « Problem » : quelqu'un doit réorganiser", () => {
    const w = fgStornoWirkung(mkFg(), { eintraege: HALB });
    expect(w.wirkung).toBe("pruefen");
    expect(w.weg.map((p) => p.name)).toEqual(["Daniel Hebinger"]);
    expect(w.bleiben.map((p) => p.name)).toEqual(["Mesut Akbas"]);
  });

  it("③ tout le monde encore planifié → on ne touche à RIEN", () => {
    expect(fgStornoWirkung(mkFg(), { eintraege: ALLE_DA }).wirkung).toBe("unberuehrt");
  });

  it("④ une FG déjà close ou refusée ne se re-juge pas", () => {
    for (const st of ["Beendet", "Abgelehnt", "Problem", "Vorschlag"])
      expect(fgStornoWirkung(mkFg({ status: st }), { eintraege: ALLE_WEG }).wirkung, st).toBe("unberuehrt");
    // celle qui attend une modification dirige encore des gens : elle compte.
    expect(fgStornoWirkung(mkFg({ status: "Änderung erforderlich" }),
      { eintraege: ALLE_WEG }).wirkung).toBe("aufloesen");
  });

  it("⑤ la lecture du plan est CELLE de fgAktualitaet — jamais une deuxième", () => {
    const fg = mkFg();
    const namen = nochGeplantNamen(fg, HALB);
    expect([...namen]).toEqual(["mesut akbas"]);
    // et le constat classique dit la même chose des mêmes gens
    const p = fgAktualitaet(fg, { eintraege: HALB, fahrzeuge: [] });
    expect(p.some((x) => x.typ === "fahrer_ausgefallen")).toBe(true);
    expect(p.some((x) => x.typ === "passagier_offen"), "Mesut est toujours là").toBe(false);
  });

  it("⑥ déplacé sur un AUTRE chantier vaut retiré — il ne conduit pas ici", () => {
    const ailleurs = [eintrag("Daniel Hebinger", "", "FINALTEST-BAU-010"), eintrag("Mesut Akbas", "Storniert")];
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

describe("S-077 · ce qui marchait déjà ne bouge pas", () => {
  it("⑪ aucune économie réelle sur une Schicht annulée (§15)", () => {
    expect(fgWirksam(mkFg(), "Storniert")).toBe(false);
    expect(fgWirksam(mkFg(), "Ausfallschicht bezahlt")).toBe(false);
    expect(fgWirksam(mkFg(), "")).toBe(true);
  });
});
