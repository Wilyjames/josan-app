// ============================================================
//  Test final 10.08 · S-078 — LA CASCADE D'UNE ANNULATION, CÔTÉ KRAFTSTOFF.
//
//  Mesuré avant correction, sur une Schicht Storniert dont l'avance carburant
//  venait d'être acceptée (42,50 € envoyés à Dorian Hellmann) :
//
//    rueckzahlungsFaelle, par statut de la demande
//      eingereicht    0
//      angenommen     0     ← le statut que l'app écrit vraiment
//      ausgezahlt     1     ← le statut que l'app n'écrit JAMAIS
//      beleg_erhalten 1
//      abgeschlossen  1
//
//  L'écran « GELD MUSS ZURÜCK » disait donc « Kein offener Fall — alles
//  sauber » pendant que l'avance dormait chez quelqu'un qui n'irait nulle
//  part. Le cas ne remontait qu'au dépôt du Tankbeleg — c'est-à-dire au
//  moment choisi par celui qui doit l'argent.
//
//  Ces tests tiennent la règle par son sens : l'argent part à
//  l'ACCEPTATION (une transaction est créée, le Beleg naît « fehlt »), donc
//  la cascade d'annulation commence là.
// ============================================================
import { describe, it, expect } from "vitest";
import { rueckzahlungsFaelle, GENEHMIGT_STATUS, KRAFTSTOFF_STATUS,
  schichtKoordinaten, gegenstandsloseAnfragen, gegenstandslosIndex } from "../modules/kraftstoff/logic.js";
import { plausibilitaet } from "../modules/kraftstoff/plausibilitaet.js";
import { emptyBlock } from "../lib/woche.js";

const WEEK_TAG = "10.08-16.08.26";

/** La semaine du test final : lundi FINALTEST-BAU-009, Dorian Hellmann. */
function mkWeek(status) {
  const b = emptyBlock();
  b.titles[0] = "FINALTEST-BAU-009";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-2316", status };
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Dorian Hellmann", abgerechnet: "", auto: "" };
  return { tag: WEEK_TAG, monday: new Date(2026, 7, 10).toISOString(), blocks: [b] };
}

const mkAnfrage = (status) => ({
  id: "A1", schichtId: `${WEEK_TAG}_0_0_0`, status,
  maId: "ma-hellmann", name: "Dorian Hellmann",
  betragFreigegeben: 42.5, betragVorschlag: 42.5,
  schichtInfo: { baustelle: "FINALTEST-BAU-009" },
});

const faelle = (status, dayStatus = "Storniert", rueckzahlungen = []) =>
  rueckzahlungsFaelle({ anfragen: [mkAnfrage(status)], weeks: [mkWeek(dayStatus)], rueckzahlungen });

describe("S-078 · l'argent part à l'acceptation, pas à un statut fantôme", () => {
  it("① « angenommen » + Schicht Storniert → un cas de remboursement", () => {
    const f = faelle("angenommen");
    expect(f, "c'est le statut que l'app écrit quand l'argent est envoyé").toHaveLength(1);
    expect(f[0].grund).toBe("storniert");
    expect(f[0].betrag).toBe(42.5);
  });

  it("② les trois statuts qui marchaient déjà marchent toujours", () => {
    for (const st of ["ausgezahlt", "beleg_erhalten", "abgeschlossen"])
      expect(faelle(st), st).toHaveLength(1);
  });

  it("③ « eingereicht » ne réclame RIEN — aucun argent n'est encore parti", () => {
    expect(faelle("eingereicht")).toHaveLength(0);
  });

  it("④ « abgelehnt » non plus — la demande a été refusée", () => {
    expect(faelle("abgelehnt")).toHaveLength(0);
  });

  it("⑤ une Schicht qui a bien lieu ne réclame rien, quel que soit le statut", () => {
    for (const st of GENEHMIGT_STATUS)
      expect(faelle(st, ""), st).toHaveLength(0);
  });

  it("⑥ l'Ausfallschicht réclame aussi — et se nomme par son motif", () => {
    for (const s of ["Ausfallschicht", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt"]) {
      const f = faelle("angenommen", s);
      expect(f, s).toHaveLength(1);
      expect(f[0].grund, s).toBe("ausfall");
    }
  });

  it("⑦ un remboursement DÉJÀ demandé ne se redemande pas", () => {
    expect(faelle("angenommen", "Storniert",
      [{ anfrageId: "A1", status: "offen" }])).toHaveLength(0);
  });

  it("⑧ la liste de la cascade EST celle des demandes engagées — pas une copie", () => {
    // La divergence corrigée : trois listes disaient « l'argent est engagé »
    // et une seule oubliait « angenommen ». Il ne doit plus y en avoir qu'une.
    expect(GENEHMIGT_STATUS).toContain("angenommen");
    // …et elle ne contient que des statuts réels du catalogue.
    for (const st of GENEHMIGT_STATUS) expect(KRAFTSTOFF_STATUS, st).toContain(st);
    // Le seul statut de sortie du catalogue qui n'engage rien reste dehors.
    expect(GENEHMIGT_STATUS).not.toContain("abgelehnt");
    expect(GENEHMIGT_STATUS).not.toContain("eingereicht");
  });
});

// ============================================================
//  L'AUTRE MOITIÉ : l'argent qu'on s'apprête à envoyer.
//
//  Wortlaut (grand scénario n°8) : « Kraftstoff → demande ouverte SIGNALÉE ».
//  La notice du module le promettait déjà ; l'écran de décision, lui,
//  n'affichait que l'instantané figé au dépôt (`schichtInfo`) et ignorait
//  l'état du plan. Le gestionnaire accordait donc une avance pour un trajet
//  annulé — et l'app se rattrapait ensuite en réclamant l'argent.
// ============================================================
const ohneSchicht = (status, dayStatus, week = null) =>
  gegenstandsloseAnfragen({ anfragen: [mkAnfrage(status)], weeks: [week || mkWeek(dayStatus)] });

describe("S-078 · la demande encore ouverte est signalée, jamais supprimée", () => {
  it("⑨ Schicht Storniert + demande « eingereicht » → signalée, avec son motif", () => {
    const l = ohneSchicht("eingereicht", "Storniert");
    expect(l).toHaveLength(1);
    expect(l[0].grund).toBe("storniert");
    expect(l[0].grundLabel).toBe("Schicht storniert");
    expect(l[0].anfrage.id, "la demande elle-même reste, entière").toBe("A1");
  });

  it("⑩ signaler n'est pas supprimer : la demande garde son statut", () => {
    const a = mkAnfrage("eingereicht");
    gegenstandsloseAnfragen({ anfragen: [a], weeks: [mkWeek("Storniert")] });
    expect(a.status, "rien n'a été touché").toBe("eingereicht");
  });

  it("⑪ une Schicht qui a lieu ne produit aucun signalement", () => {
    expect(ohneSchicht("eingereicht", "")).toHaveLength(0);
    expect(ohneSchicht("eingereicht", "Erfolgreich")).toHaveLength(0);
  });

  it("⑫ les quatre motifs, chacun sous son nom", () => {
    expect(ohneSchicht("eingereicht", "Storniert")[0].grund).toBe("storniert");
    expect(ohneSchicht("eingereicht", "Ausfallschicht bezahlt")[0].grund).toBe("ausfall");
    // le Kasten a disparu du plan
    const leer = mkWeek(""); leer.blocks = [];
    expect(ohneSchicht("eingereicht", "", leer)[0].grund).toBe("geloescht");
    // le demandeur n'est plus planifié dessus
    const anders = mkWeek("");
    anders.blocks[0].pers[0].perDay[0].gemeldet = "Milan Alder";
    expect(ohneSchicht("eingereicht", "", anders)[0].grund).toBe("nicht_erschienen");
  });

  it("⑬ ce qui est DÉJÀ décidé ne revient pas dans cette file", () => {
    // angenommen → c'est l'affaire du remboursement ; abgelehnt → c'est clos.
    for (const st of ["angenommen", "beleg_erhalten", "abgeschlossen", "abgelehnt"])
      expect(ohneSchicht(st, "Storniert"), st).toHaveLength(0);
    // …et le remboursement, lui, prend bien le relais.
    expect(faelle("angenommen")).toHaveLength(1);
  });

  it("⑭ semaine non chargée → aucun jugement à l'aveugle", () => {
    expect(gegenstandsloseAnfragen({ anfragen: [mkAnfrage("eingereicht")], weeks: [] })).toHaveLength(0);
    expect(gegenstandsloseAnfragen({})).toHaveLength(0);
  });

  it("⑮ une Besonderheit (sans Schicht) n'est jamais signalée", () => {
    const b = { ...mkAnfrage("eingereicht"), schichtId: null, besonderheit: true };
    expect(gegenstandsloseAnfragen({ anfragen: [b], weeks: [mkWeek("Storniert")] })).toHaveLength(0);
  });

  it("⑯ l'index rend la carte de décision : id → motif", () => {
    const idx = gegenstandslosIndex({ anfragen: [mkAnfrage("eingereicht")], weeks: [mkWeek("Storniert")] });
    expect(idx.get("A1").grundLabel).toBe("Schicht storniert");
    expect(idx.get("inconnu")).toBeUndefined();
  });

  it("⑰ le score de plausibilité place le cas en tête — et dit pourquoi", () => {
    const p = plausibilitaet(mkAnfrage("eingereicht"), { schichtEntfaellt: "Schicht storniert" });
    expect(p.stufe, "un point « hoch » suffit à sortir du plausible").not.toBe("plausibel");
    expect(p.punkte.some((x) => x.schwere === "hoch" && /storniert/.test(x.grund))).toBe(true);
    // Rien fourni = aucun soupçon : la règle du module tient.
    expect(plausibilitaet(mkAnfrage("eingereicht"), {}).punkte
      .some((x) => /findet nicht statt/.test(x.grund))).toBe(false);
  });
});

describe("S-078 · un seul décodeur de schichtId", () => {
  it("⑱ lit les trois indices depuis la FIN — un tag de semaine peut porter des « _ »", () => {
    expect(schichtKoordinaten("10.08-16.08.26_2_3_4")).toEqual({ tag: "10.08-16.08.26", bi: 2, d: 3, pi: 4 });
    expect(schichtKoordinaten("KW_33_2026_1_5_0")).toEqual({ tag: "KW_33_2026", bi: 1, d: 5, pi: 0 });
  });

  it("⑲ refuse ce qui n'est pas une coordonnée plutôt que d'inventer", () => {
    for (const bad of ["", null, undefined, "abc", "KW33_0_0", "KW33_0_9_0", "KW33_0_-1_0", "KW33_x_0_0"])
      expect(schichtKoordinaten(bad), String(bad)).toBeNull();
  });
});
