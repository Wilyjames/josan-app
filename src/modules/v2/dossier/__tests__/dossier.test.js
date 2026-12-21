// V2 · T-A · Dépendances datées aller-retour (L1, 17.1), propagation sans boucle (5.3), identité (5.4, R11), dossier
// d'engagement sur l'exercice fictif du ch. 09 (sites A, B, C). Données inventées.
import { describe, it, expect } from "vitest";
import { schichtSegment, berlinMinuten, nacht } from "../../kern/zeit.js";
import { pruefeVerdikt } from "../../kern/vertrag.js";
import { beziehung, pruefeBeziehung, neuesteJeId, giltAm } from "../beziehung.js";
import { graphBauen, abhaengigkeiten, hinUndZurueck, wasHaengtAb } from "../graph.js";
import { zuordnen, kopieVon, mengenZuordnen, schichtIdentitaet, fahrzeugIdentitaet } from "../identitaet.js";
import { einsatzDossier, postenAusBedarf } from "../einsatzDossier.js";

const NACHT = schichtSegment("2026-12-14", "22:00", "06:00");
const FENSTER = { von: NACHT.von, bis: berlinMinuten("2026-12-16", "06:00") };   // la mission + la nuit du 15 au 16 (lit APRÈS la mission)
const LIT = nacht("2026-12-15").segment;
const b = (von, nach, typ, o = {}) => beziehung({ von, nach, typ, segment: NACHT, quelle: "testdaten", version: "1", gelesenAm: NACHT.von - 60, pruefung: "geprueft", ...o });
const P = (id) => ({ art: "posten", id }), PE = (id) => ({ art: "person", id }), FZ = (id) => ({ art: "fahrzeug", id }), BT = (id) => ({ art: "bett", id });

// P1 du ch. 9.3 : A = R-A + E-A (V-A), B = R-B + S1 (V-R), C = R-C + S2 (V-L), 1 lit garanti + 1 lit à obtenir.
function welt() {
  return [
    b(P("A|R|1"), PE("R-A"), "besetzt"), b(P("A|SI|1"), PE("E-A"), "besetzt", { bindung: "provisorisch", pruefung: "offen" }),
    b(PE("R-A"), FZ("V-A"), "faehrt"),
    b(P("B|R|1"), PE("R-B"), "besetzt"), b(P("B|SI|1"), PE("S1"), "besetzt"), b(PE("R-B"), FZ("V-R"), "faehrt"), b(PE("S1"), FZ("V-R"), "mitfahrt"),
    b(P("C|R|1"), PE("R-C"), "besetzt", { pruefung: "offen" }), b(P("C|SI|1"), PE("S2"), "besetzt"),
    b(PE("R-C"), FZ("V-L"), "faehrt", { bindung: "alternativ", gruppe: "mobil-C", pruefung: "offen" }),
    beziehung({ von: PE("S2"), nach: BT("C#1"), typ: "schlaeft", segment: LIT, quelle: "testdaten", pruefung: "geprueft" }),
    beziehung({ von: PE("R-C"), nach: BT("C#2"), typ: "schlaeft", segment: LIT, quelle: "testdaten", pruefung: "offen" }),
  ];
}

describe("Relation datée (5.3)", () => {
  it("porte début, fin éventuelle, source, version, lecture, vérification et lien ; id stable", () => {
    const r = b(P("A|R|1"), PE("R-A"), "besetzt");
    expect(r).toMatchObject({ segment: NACHT, quelle: "testdaten", version: "1", pruefung: "geprueft", bindung: "pflicht" });
    expect(r.id).toBe(b(P("A|R|1"), PE("R-A"), "besetzt", { version: "2" }).id);
    const offen = beziehung({ von: PE("x"), nach: FZ("y"), typ: "faehrt", segment: { von: 0, bis: null }, quelle: "q" });
    expect(giltAm(offen, 10 ** 9)).toBe(true);
  });
  it("refuse une alternative sans groupe, une boucle sur soi et un segment vide", () => {
    expect(pruefeBeziehung({ von: PE("a"), nach: PE("a"), typ: "t", bindung: "alternativ", segment: { von: 5, bis: 5 }, quelle: "q", pruefung: "offen" }).fehler).toHaveLength(3);
  });
  it("une nouvelle version remplace l'ancienne sans l'effacer", () => {
    const r1 = b(P("A|R|1"), PE("R-A"), "besetzt"), r2 = b(P("A|R|1"), PE("R-A"), "besetzt", { version: "2" });
    const n = neuesteJeId([r1, r2]);
    expect(n.beziehungen).toEqual([r2]);
    expect(n.ersetzt).toEqual([r1]);
  });
});

describe("L1 · du poste à la ressource et en sens inverse, les mêmes dépendances (17.1)", () => {
  const g = graphBauen(welt());
  for (const p of ["A|R|1", "B|R|1", "B|SI|1", "C|R|1", "C|SI|1"]) {
    it(`aller-retour identique pour ${p}`, () => {
      const r = hinUndZurueck(g, `posten:${p}`, { fenster: FENSTER });
      expect(r.ressourcen.length).toBeGreaterThan(0);
      expect(r.gleich).toBe(true);
      expect(r.hin).toEqual(r.rueck);
    });
  }
  it("un clic sur V-R affiche les deux postes de B qui en dépendent, avec leurs chemins", () => {
    const r = wasHaengtAb(g, "fahrzeug:V-R", { fenster: FENSTER });
    expect(r.betroffen.sort()).toEqual(["posten:B|R|1", "posten:B|SI|1"]);
    expect(r.pfade["posten:B|SI|1"]).toHaveLength(1);
  });
  it("le lit d'après la mission n'apparaît que si la fenêtre l'inclut (aucune nuit déduite d'office)", () => {
    expect(hinUndZurueck(g, "posten:C|SI|1", { fenster: NACHT }).ressourcen).toEqual([]);
    expect(hinUndZurueck(g, "posten:C|SI|1", { fenster: FENSTER }).ressourcen).toEqual(["bett:C#1"]);
  });
  it("propagation sans boucle, chemins conservés", () => {
    const zyklus = graphBauen([
      b(PE("x"), FZ("v"), "faehrt"), b(FZ("v"), PE("y"), "transportiert"), b(PE("y"), PE("x"), "vertritt"),
      b(P("p"), PE("x"), "besetzt"), b(P("p"), PE("y"), "besetzt"),
    ]);
    const r = abhaengigkeiten(zyklus, "posten:p", { richtung: "vor" });
    expect(r.erreicht.sort()).toEqual(["fahrzeug:v", "person:x", "person:y"]);
    expect(r.pfade["fahrzeug:v"]).toHaveLength(1);
    const beide = abhaengigkeiten(zyklus, "fahrzeug:v", { richtung: "beide" });
    expect(beide.erreicht).toContain("posten:p");
    expect(beide.pfade["posten:p"].length).toBe(2);                     // via x et via y, deux chemins utiles
  });
});

describe("R11 · identité et continuité (5.4)", () => {
  const leute = [{ art: "person", id: "ma-1", name: "Testperson Muster" }, { art: "person", id: "ma-2", name: "Testperson Muster" }];
  it("deux homonymes : jamais fusionnés, « nicht zugeordnet » avec candidats et fonction responsable", () => {
    const r = zuordnen({ name: "testperson  muster" }, leute);
    expect(r.art).toBe("nicht_zugeordnet");
    expect(r.kandidaten.map((k) => k.id)).toEqual(["ma-1", "ma-2"]);
    expect(r.zustaendig).toBe("Disposition");
  });
  it("l'id natif désigne une seule personne ; un nom seul et unique reste à confirmer", () => {
    expect(zuordnen({ id: "ma-2", name: "Testperson Muster" }, leute)).toMatchObject({ art: "eindeutig", ziel: { id: "ma-2" } });
    expect(zuordnen({ name: "Andere" }, [{ art: "person", id: "ma-3", name: "Andere" }])).toMatchObject({ art: "vorschlag", zustand: "zu_bestaetigen" });
  });
  it("les quantités ambiguës restent « nicht zugeordnet »", () => {
    const r = mengenZuordnen([{ merkmal: { id: "ma-1" }, menge: 8 }, { merkmal: { name: "Testperson Muster" }, menge: 8 }], leute);
    expect(r.jeZiel).toEqual({ "person:ma-1": 8 });
    expect(r.nichtZugeordnet.menge).toBe(8);
  });
  it("duplication de bloc : identité distincte, origine conservée ; identité native de la Schicht et du véhicule", () => {
    const o = schichtIdentitaet({ weekTag: "2026-12-14", bi: 3, tag: 0 });
    expect(o).toMatchObject({ art: "schicht", id: "2026-12-14|3|0", kette: "schicht:2026-12-14|3|0" });
    const k = kopieVon(o, { grund: "block-dupliziert" });
    expect(k.id).not.toBe(o.id);
    expect(k.ursprung).toEqual({ art: "schicht", id: o.id });
    expect(kopieVon(o, { grund: "block-dupliziert" }).id).toBe(k.id);
    expect(() => kopieVon(o, { neueId: o.id })).toThrow();
    expect(fahrzeugIdentitaet("V-R").kette).toBe("fahrzeug-id:V-R");
  });
});

describe("Dossier d'engagement · exercice du ch. 09", () => {
  const bedarf = (id) => ({ engagementId: id, baustelle: `Baustelle ${id}`, segment: NACHT, posten: [{ funktion: "R", anzahl: 1, pflicht: true }, { funktion: "SI", anzahl: 1, pflicht: true }] });
  const alleGelesen = { wochenplan: "gelesen", fuhrpark: "gelesen", unterkunft: "gelesen" };
  it("postes individuels, équipe = l'engagement (service indivisible par défaut)", () => {
    expect(postenAusBedarf({ ...bedarf("C"), posten: [{ funktion: "SI", anzahl: 3, pflicht: true }] }).map((p) => [p.id, p.team])).toEqual([["C|SI|1", "C"], ["C|SI|2", "C"], ["C|SI|3", "C"]]);
  });
  it("B : équipe complète, relations vérifiées, sources lues → « bereit » et verdict valide", () => {
    const d = einsatzDossier({ bedarf: bedarf("B"), beziehungen: welt(), quellen: alleGelesen, fenster: FENSTER });
    expect(d.verdikt.zustand).toBe("bereit");
    expect(pruefeVerdikt(d.verdikt).ok).toBe(true);
    expect(d.abhaengigkeitenGleich).toBe(true);
  });
  it("A : E-A provisoire (devis non confirmé) → « zu bestätigen » (R14)", () => {
    const d = einsatzDossier({ bedarf: bedarf("A"), beziehungen: welt(), quellen: alleGelesen });
    expect(d.verdikt.zustand).toBe("zu_bestaetigen");
    expect(d.verdikt.gruende.map((g) => g.code)).toContain("BINDUNG_OFFEN");
  });
  it("B avec une source obligatoire non lue → jamais « bereit » (règle 1)", () => {
    const d = einsatzDossier({ bedarf: bedarf("B"), beziehungen: welt(), quellen: { ...alleGelesen, lager: "nicht gelesen" }, fenster: FENSTER });
    expect(d.verdikt.zustand).toBe("zu_bestaetigen");
    expect(d.verdikt.quellen.lager).toBe("nicht gelesen");
  });
  it("A sans SI (titulaire indisponible, aucun renfort relié) → fehlend 1× SI et équipe de 16 Std. empêchée (règle 2)", () => {
    const ohne = welt().filter((r) => !(r.von.id === "A|SI|1"));
    const d = einsatzDossier({ bedarf: bedarf("A"), beziehungen: ohne, quellen: alleGelesen });
    expect(d.verdikt.fehlend).toEqual([{ funktion: "SI", segment: { von: NACHT.von, bis: NACHT.bis }, anzahl: 1 }]);
    expect(d.verdikt.gruende.find((g) => g.code === "TEAM_UNVOLLSTAENDIG").text).toBe("Team unvollständig: 2 Posten stehen zusammen still (16 Std.).");
  });
  it("C : lit et équipement manquent → 16 Std. exposées une seule fois ; alternative mobilité non vérifiée", () => {
    const d = einsatzDossier({ bedarf: bedarf("C"), beziehungen: welt(), quellen: alleGelesen, fenster: FENSTER,
      signale: [{ id: "s-bett", ursache: "bett", team: "C", segment: NACHT }, { id: "s-funk", ursache: "material", team: "C", segment: NACHT }] });
    expect(d.exposition.direktMinuten).toBe(16 * 60);
    expect(d.verdikt.zustand).toBe("zu_bestaetigen");
    const r = d.posten.find((p) => p.id === "C|R|1");
    expect(r.offeneBindungen.some((x) => x.alternativen)).toBe(true);
  });
  it("le même verdict a le même id (stable : engagement | segment | domaine)", () => {
    const a = einsatzDossier({ bedarf: bedarf("B"), beziehungen: welt(), quellen: alleGelesen });
    const c = einsatzDossier({ bedarf: bedarf("B"), beziehungen: [...welt()].reverse(), quellen: alleGelesen });
    expect(a.verdikt.id).toBe(c.verdikt.id);
    expect(a.verdikt.kopie).toBe(true);
  });
  it("« nicht möglich » seulement sur incompatibilité démontrée fournie par L2", () => {
    const d = einsatzDossier({ bedarf: bedarf("B"), beziehungen: welt(), quellen: alleGelesen, unmoeglich: [{ code: "EIN_SI_ZWEI_POSTEN", text: "Zwei Posten gleichzeitig, nur eine Person zulässig." }] });
    expect(d.verdikt.zustand).toBe("nicht_moeglich");
  });
});
