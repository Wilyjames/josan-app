// ============================================================
//  03.09.2026 — R20 · BATTERIE DES QUINZE AXES, JOUEE EN MACHINE.
//  Axes A13 (la trace), A10 (orphelins et cascades), A3 (le cycle de vie),
//  A4 (les declencheurs), A6 (la repetition), A1 (les droits du lieu),
//  A7 (la panne) et LE TRANSVERSAL DU LIEU (concurrence, integrite et
//  cascades, panne, repetition).
//
//  R20 est LE territoire de la trace du jugement : « qui a constate, qui a
//  tranche, qui a change le bareme (n206), et l'historique qui decharge
//  aussi (n157) ». Le banc ne relit donc pas le TEXTE du repository — il joue
//  les portes sur le magasin en memoire puis relit par `verlaufListe`, le
//  lecteur REEL de l'ecran Verlauf.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { notationRepository, NOTATION_KEY } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import {
  schuldStand, offeneSchuldfragen, maStellungnahmeHinweise, noteSichtbar,
  notationFuerMa, SCHULD_WORT,
} from "../logic.js";

const MA = "P-MA-SCHULD-1";
const MA2 = "P-MA-SCHULD-2";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

const laden = () => (MEM[NOTATION_KEY] || {});
const stVon = (id) => (laden().stellungnahmen || []).find((s) => s.id === id);
const evVon = (maId) => (laden().bewertungEreignisse || []).filter((e) => e.mitarbeiterId === maId);
const aktionen = async () => (await verlaufListe("notation")).map((e) => e.aktion);

async function fall(verursacher = [MA]) {
  return notationRepository.stellungnahmeSpeichern({
    baustelle: "P-Baustelle-Sued", betreff: "Sicherheitsverstoss",
    text: "Beim Kontrollgang festgestellt.", verursacher, erstelltVon: "P-einsatzleiter",
  });
}

describe("R20 · A13 — LA TRACE DU JUGEMENT", () => {
  it("qui a constate, qui a tranche, qui a change le bareme : les trois se relisent au journal", async () => {
    await notationRepository.regelnSpeichern({ deltas: { stellungnahme: -6 } });
    const st = await fall();
    await notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: MA,
      entscheidung: "verschuldet", begruendung: "Warnweste lag im Fahrzeug.",
      entschiedenVon: "P-einsatzleiter" });

    const log = await verlaufListe("notation");
    const a = log.map((e) => e.aktion);
    expect(a, "le bareme change se dit (n206)").toContain("bewertungsregeln_geaendert");
    expect(a, "le constat ouvert se dit").toContain("stellungnahme_erstellt");
    expect(a, "la decision se dit").toContain("schuldfrage_entschieden");

    const urteil = log.find((e) => e.aktion === "schuldfrage_entschieden");
    // Le point de note ne fait pas une SECONDE ligne : il est nomme DANS la
    // decision qui le pose — un acte, une ligne, le chiffre a l'interieur.
    // Deux lignes pour un geste, ce serait deux autorites pour le meme point.
    expect(urteil.details.malus, "le point pose est nomme dans la decision").toBe(-6);
    expect(urteil.details.bewertungId, "et il est identifie").toBeTruthy();
    expect(a.filter((x) => x === "bewertung_hinzugefuegt").length,
      "aucune ligne en double pour le meme point").toBe(0);
    expect(urteil.vorher, "ancien -> nouveau").toBe("offen");
    expect(urteil.nachher).toBe("verschuldet");
    expect(urteil.akteur, "QUI a tranche — un homme nomme (Wortlaut 117)").toBe("P-einsatzleiter");
    expect(urteil.grund, "POURQUOI — n203").toContain("Warnweste");
    expect(urteil.ts || urteil.zeit || urteil.createdAt, "QUAND").toBeTruthy();

    const barem = log.find((e) => e.aktion === "bewertungsregeln_geaendert");
    expect(barem.vorher["delta.stellungnahme"], "et le bareme dit sa valeur d'AVANT").toBe(-5);
    expect(barem.nachher["delta.stellungnahme"]).toBe(-6);
  });

  it("l'historique inscrit AUSSI ce qui DECHARGE (etalon n157) — pas seulement ce qui charge", async () => {
    const st = await fall();
    await notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: MA,
      entscheidung: "verschuldet", begruendung: "zunaechst so gesehen",
      entschiedenVon: "P-einsatzleiter" });
    // L'acquittement, et la reprise de la decision : deux decharges.
    await notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: MA,
      entscheidung: "kein_verschulden", entschiedenVon: "P-chefin" });
    await notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: MA,
      entscheidung: "offen", entschiedenVon: "P-chefin" });

    const urteile = (await verlaufListe("notation"))
      .filter((e) => e.aktion === "schuldfrage_entschieden")
      .map((e) => e.vorher + "->" + e.nachher);
    expect(urteile.length, "trois decisions, trois lignes").toBe(3);
    expect(urteile, "l'ACQUITTEMENT est ecrit comme la condamnation")
      .toContain("verschuldet->kein_verschulden");
    expect(urteile, "et le RETRAIT de la decision aussi")
      .toContain("kein_verschulden->offen");
    // Et la note a bien ete rendue : la decharge n'est pas qu'une ligne.
    expect(evVon(MA).length, "le malus est repris avec la decision").toBe(0);
    expect(notationFuerMa(evVon(MA), MA, 100).gesamt, "l'homme n'a plus de note a charge").toBe(null);
  });

  it("un bareme reenregistre a l'IDENTIQUE n'ecrit pas de ligne — un journal de non-evenements est illisible", async () => {
    await notationRepository.regelnSpeichern({ deltas: { stellungnahme: -7 } });
    const vor = (await aktionen()).filter((a) => a === "bewertungsregeln_geaendert").length;
    await notationRepository.regelnSpeichern({ deltas: { stellungnahme: -7 } });
    const nach = (await aktionen()).filter((a) => a === "bewertungsregeln_geaendert").length;
    expect(nach, "aucune ligne de plus").toBe(vor);
  });
});

describe("R20 · A4 — LES DECLENCHEURS : un fait ne condamne JAMAIS tout seul", () => {
  it("nommer est automatique, juger ne l'est jamais (Wortlaut 117)", async () => {
    const st = await fall([MA, MA2]);
    // Le fait a ete constate ; deux hommes sont nommes ; RIEN n'est juge.
    expect(evVon(MA).length + evVon(MA2).length, "zero point pose par le seul nommage").toBe(0);
    for (const id of [MA, MA2])
      expect(schuldStand(stVon(st.id), id, laden().bewertungEreignisse).status).toBe("offen");
    // Et le fait ATTERRIT quelque part : la file de travail de la Disposition.
    const file = offeneSchuldfragen(laden().stellungnahmen, laden().bewertungEreignisse);
    expect(file.length, "deux questions ouvertes attendent une main").toBe(2);
    expect(file[0].wort).toBe(SCHULD_WORT.offen);
  });

  it("ajouter un homme a une affaire DEJA ouverte lui reclame sa version — nomme sans etre interroge, jamais", async () => {
    const st = await fall([MA]);
    await notationRepository.stellungnahmeSpeichern({
      id: st.id, baustelle: "P-Baustelle-Sued", betreff: "Sicherheitsverstoss",
      verursacher: [MA, MA2],
    });
    const { notificationsRepository } = await import("../../notifications/repository.js");
    const alle = JSON.stringify(await notificationsRepository.meldungenVomTyp(null));
    expect(alle, "le nouveau nomme est interroge").toContain("ma:" + MA2);
    expect(alle).toContain("stellungnahme_offen");
    expect(evVon(MA2).length, "et il n'est toujours pas condamne").toBe(0);
  });
});

describe("R20 · A3 — LE CYCLE DE VIE D'UN CONSTAT", () => {
  it("nomme, documente, tranche a la main, conteste, revise — le cycle entier tient", async () => {
    // 1) NOMME + DOCUMENTE
    const st = await fall([MA]);
    expect(stVon(st.id).text, "le constat porte son recit").toBeTruthy();
    expect(stVon(st.id).status).toBe("offen");
    // 2) TRANCHE A LA MAIN
    await notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: MA,
      entscheidung: "verschuldet", begruendung: "erste Lesart", entschiedenVon: "P-el" });
    let stand = schuldStand(stVon(st.id), MA, laden().bewertungEreignisse);
    expect(stand.status).toBe("verschuldet");
    expect(stand.bestraft, "la note a effectivement bouge").toBe(true);
    expect(stand.widerspruch, "l'etiquette et la note disent la meme chose").toBe(false);
    // 3) CONTESTE (Stellungnahme du Mitarbeiter, versee au dossier)
    await notationRepository.stellungnahmeSpeichern({
      id: st.id, baustelle: "P-Baustelle-Sued", betreff: "Sicherheitsverstoss",
      text: "Gegendarstellung: Weste war beim Kollegen im Fahrzeug.", verursacher: [MA],
    });
    expect(stVon(st.id).text, "sa version est au dossier").toContain("Gegendarstellung");
    expect(stVon(st.id).schuldfrage[MA].status,
      "et la contestation ne juge pas a la place de l'homme : la decision tient").toBe("verschuldet");
    // 4) REVISE
    await notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: MA,
      entscheidung: "kein_verschulden", entschiedenVon: "P-chefin" });
    stand = schuldStand(stVon(st.id), MA, laden().bewertungEreignisse);
    expect(stand.status).toBe("kein_verschulden");
    expect(stand.bestraft, "et la note est RENDUE").toBe(false);
    // 5) CLOS
    const zu = await notationRepository.stellungnahmeStatus({ id: st.id, status: "erledigt", wer: "P-chefin" });
    expect(zu.status).toBe("erledigt");
    expect(zu.erledigtAm).toBeTruthy();
    expect(offeneSchuldfragen(laden().stellungnahmen, laden().bewertungEreignisse).length,
      "une affaire close ne traine plus dans la file").toBe(0);
    expect(await aktionen(), "chaque etape a laisse sa ligne")
      .toContain("stellungnahme_status_geaendert");
  });
});

describe("R20 · A6 — LA REPETITION : le meme fait, UNE entree", () => {
  it("le meme fait objectif constate deux fois ne fait qu'UN point (bewertungEinmalig)", async () => {
    const arg = { mitarbeiterId: MA, quelle: "ln_verspaetung", delta: -3,
      refTabelle: "leistungsnachweise", refId: "P-LN-4711", notiz: "LN verspaetet" };
    const a = await notationRepository.bewertungEinmalig(arg);
    const b = await notationRepository.bewertungEinmalig(arg);
    const c = await notationRepository.bewertungEinmalig(arg);
    expect(a).toBeTruthy();
    expect(b, "le re-scan du meme fait ne pose rien").toBe(null);
    expect(c).toBe(null);
    expect(evVon(MA).length, "UNE entree pour UN fait").toBe(1);
    expect(notationFuerMa(evVon(MA), MA, 100).gesamt).toBe(97);
  });

  it("le meme JUGEMENT rejoue ne double pas le malus — deux juges, UN verdict", async () => {
    const st = await fall([MA]);
    await notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: MA,
      entscheidung: "verschuldet", begruendung: "Motif", entschiedenVon: "P-el" });
    await notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: MA,
      entscheidung: "verschuldet", begruendung: "Motif", entschiedenVon: "P-chefin" });
    expect(evVon(MA).length, "UN seul point, pas deux").toBe(1);
    expect(notationFuerMa(evVon(MA), MA, 100).gesamt).toBe(95);
  });

  it("deux faits DISTINCTS sur la meme personne restent deux faits", async () => {
    await notationRepository.bewertungEinmalig({ mitarbeiterId: MA, quelle: "tankbeleg_fehlt",
      delta: -2, refId: "P-TB-1" });
    await notationRepository.bewertungEinmalig({ mitarbeiterId: MA, quelle: "tankbeleg_fehlt",
      delta: -2, refId: "P-TB-2" });
    expect(evVon(MA).length, "deux references, deux entrees").toBe(2);
  });
});

describe("R20 · A10 — ORPHELINS ET CASCADES", () => {
  it("l'affaire supprimee emporte SON malus et rien d'autre — les notes ne restent pas orphelines", async () => {
    // Une composante objective, qui n'a rien a voir avec l'affaire.
    await notationRepository.bewertungHinzufuegen({ mitarbeiterId: MA,
      quelle: "puenktlichkeit", delta: -4, notiz: "Check-in" });
    const st = await fall([MA, MA2]);
    for (const id of [MA, MA2])
      await notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: id,
        entscheidung: "verschuldet", begruendung: "Motif", entschiedenVon: "P-el" });
    expect(evVon(MA).length).toBe(2);
    expect(evVon(MA2).length).toBe(1);

    await notationRepository.stellungnahmeLoeschen(st.id, "Vorfall ist geklaert");
    // La cascade a bien couru : DEUX notes bougent d'un coup.
    expect(evVon(MA2).length, "le malus de l'affaire tombe").toBe(0);
    expect(evVon(MA).length, "mais la composante objective, elle, SURVIT").toBe(1);
    expect(evVon(MA)[0].quelle).toBe("puenktlichkeit");
    // Et aucun evenement ne pointe vers une affaire disparue : pas d'orphelin.
    for (const e of (laden().bewertungEreignisse || []))
      if (e.refTabelle === "stellungnahmen")
        expect((laden().stellungnahmen || []).some((s) => s.id === e.refId),
          "un point de note ne survit pas a l'affaire qui le porte").toBe(true);
    // La suppression se relit : c'est l'acte qu'on relit le plus tard.
    const weg = (await verlaufListe("notation")).find((e) => e.aktion === "stellungnahme_geloescht");
    expect(weg, "la suppression est nommee").toBeTruthy();
    expect(weg.details.verursacher, "et elle dit QUI etait nomme").toEqual([MA, MA2]);
  });

  it("retirer un homme de la liste des nommes fait tomber SON malus, et laisse celui des autres", async () => {
    const st = await fall([MA, MA2]);
    for (const id of [MA, MA2])
      await notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: id,
        entscheidung: "verschuldet", begruendung: "Motif", entschiedenVon: "P-el" });
    await notationRepository.stellungnahmeSpeichern({
      id: st.id, baustelle: "P-Baustelle-Sued", betreff: "Sicherheitsverstoss",
      verursacher: [MA2],
    });
    expect(evVon(MA).length, "l'homme retire n'est plus puni").toBe(0);
    expect(evVon(MA2).length, "l'homme encore nomme l'est toujours").toBe(1);
    expect(stVon(st.id).schuldfrage[MA], "et sa decision est effacee avec lui").toBeFalsy();
    expect(stVon(st.id).schuldfrage[MA2].status).toBe("verschuldet");
    // On ne lui reclame plus sa version d'une affaire ou il n'est plus nomme.
    const { notificationsRepository } = await import("../../notifications/repository.js");
    const alle = JSON.stringify(await notificationsRepository.meldungenVomTyp(null));
    expect(alle.includes("stellungnahme:" + st.id + ":" + MA),
      "sa cloche est retiree").toBe(false);
  });
});

describe("R20 · A1 — LES DROITS DU LIEU (le cote que le module porte)", () => {
  it("la note n'est visible qu'en Disposition — aucun Mitarbeiter n'a de drole (Wortlaut 32)", () => {
    expect(noteSichtbar("einsatzleiter"), "la Dispo voit").toBe(true);
    expect(noteSichtbar("chefin")).toBe(true);
    expect(noteSichtbar(null), "le Mitarbeiter, non").toBe(false);
    expect(noteSichtbar(undefined)).toBe(false);
    expect(noteSichtbar(""), "et une chaine vide n'est pas un droit").toBe(false);
  });

  it("le signalement qui suit l'homme ne porte AUCUN chiffre — il sert la Dispo, jamais l'interesse", async () => {
    const st = await fall([MA]);
    await notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: MA,
      entscheidung: "verschuldet", begruendung: "Motif", entschiedenVon: "P-el" });
    const [h] = maStellungnahmeHinweise(laden().stellungnahmen, laden().bewertungEreignisse, MA);
    expect(h.text).toContain("Verschulden festgestellt");
    expect(/-?\d/.test(h.text.replace(/P-|\d{4}-\d{2}-\d{2}/g, "")),
      "pas un chiffre de note dans ce que la Dispo lit en planifiant").toBe(false);
    expect(h.delta, "et le delta n'est pas exporte par cette porte").toBe(undefined);
  });

  it("trancher exige une affaire, un homme nomme, une decision connue — trois refus, trois motifs", async () => {
    const st = await fall([MA]);
    await expect(notationRepository.schuldEntscheiden({ id: st.id,
      entscheidung: "verschuldet", begruendung: "x" })).rejects.toThrow(/Mitarbeiter fehlt/);
    await expect(notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: MA,
      entscheidung: "vielleicht" })).rejects.toThrow(/Unbekannte Entscheidung/);
    await expect(notationRepository.schuldEntscheiden({ id: "P-unbekannt", mitarbeiterId: MA,
      entscheidung: "kein_verschulden" })).rejects.toThrow(/nicht gefunden/);
  });
});

describe("R20 · TRANSVERSAL — concurrence, integrite, panne, repetition", () => {
  it("CONCURRENCE — deux juges lancent leur verdict ensemble : UN seul etat, UN seul malus", async () => {
    const st = await fall([MA]);
    await Promise.all([
      notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: MA,
        entscheidung: "verschuldet", begruendung: "Lesart A", entschiedenVon: "P-el" }),
      notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: MA,
        entscheidung: "verschuldet", begruendung: "Lesart B", entschiedenVon: "P-chefin" }),
    ]);
    expect(evVon(MA).length, "la file d'ecriture tient : UN point, pas deux").toBe(1);
    const stand = schuldStand(stVon(st.id), MA, laden().bewertungEreignisse);
    expect(stand.status).toBe("verschuldet");
    expect(stand.widerspruch, "l'etiquette et la note ne se contredisent pas").toBe(false);
    expect(["Lesart A", "Lesart B"], "le motif retenu est l'un des deux, entier")
      .toContain(stand.begruendung);
  });

  it("CONCURRENCE — un bareme change PENDANT une salve de decisions : chaque point garde le sien", async () => {
    const st1 = await fall([MA]);
    const st2 = await notationRepository.stellungnahmeSpeichern({
      baustelle: "P-Baustelle-Nord", betreff: "Zweiter Fall", verursacher: [MA2] });
    await Promise.all([
      notationRepository.schuldEntscheiden({ id: st1.id, mitarbeiterId: MA,
        entscheidung: "verschuldet", begruendung: "M1", entschiedenVon: "P-el" }),
      notationRepository.regelnSpeichern({ deltas: { stellungnahme: -11 } }),
      notationRepository.schuldEntscheiden({ id: st2.id, mitarbeiterId: MA2,
        entscheidung: "verschuldet", begruendung: "M2", entschiedenVon: "P-el" }),
    ]);
    const alle = [...evVon(MA), ...evVon(MA2)];
    expect(alle.length, "deux decisions, deux points").toBe(2);
    for (const e of alle)
      expect([-5, -11], "chaque point porte un bareme REEL, jamais un melange")
        .toContain(e.delta);
  });

  it("CONCURRENCE — cinq ecritures lancees ensemble atterrissent toutes les cinq", async () => {
    await Promise.all(Array.from({ length: 5 }, (_, i) =>
      notationRepository.bewertungHinzufuegen({ mitarbeiterId: MA, quelle: "manuell",
        delta: -1, notiz: "Punkt " + i })));
    expect(evVon(MA).length).toBe(5);
  });

  it("INTEGRITE — la note et ses faits ne divergent jamais : `widerspruch` reste faux a chaque etape", async () => {
    const st = await fall([MA]);
    const etappen = ["verschuldet", "kein_verschulden", "verschuldet", "offen"];
    for (const e of etappen) {
      await notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: MA,
        entscheidung: e, begruendung: e === "verschuldet" ? "Motif" : null,
        entschiedenVon: "P-el" });
      const stand = schuldStand(stVon(st.id), MA, laden().bewertungEreignisse);
      expect(stand.status, "l'etiquette suit la decision").toBe(e);
      expect(stand.bestraft, "et la note suit l'etiquette").toBe(e === "verschuldet");
      expect(stand.widerspruch, `etape ${e} : l'etiquette et la note s'accordent`).toBe(false);
    }
  });

  it("PANNE — un constat interrompu ne laisse pas une accusation a moitie ecrite", async () => {
    // Le geste part, la validation le refuse : rien ne doit rester.
    await expect(notationRepository.stellungnahmeSpeichern({
      baustelle: "  ", betreff: "Halb geschriebene Anklage", verursacher: [MA],
    })).rejects.toThrow();
    expect((laden().stellungnahmen || []).length, "aucune affaire a moitie nee").toBe(0);
    expect((laden().bewertungEreignisse || []).length, "et aucun point pose").toBe(0);
    expect(await aktionen(), "et le journal ne raconte pas un fait qui n'a pas eu lieu")
      .not.toContain("stellungnahme_erstellt");

    // Le constat existe ; le jugement est interrompu faute de motif (n203).
    const st = await fall([MA]);
    const vorher = JSON.stringify(stVon(st.id));
    await expect(notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: MA,
      entscheidung: "verschuldet", begruendung: "", entschiedenVon: "P-el" })).rejects.toThrow();
    expect(JSON.stringify(stVon(st.id)), "le dossier est EXACTEMENT comme avant").toBe(vorher);
    expect(evVon(MA).length, "aucun point n'a ete pose au passage").toBe(0);
    expect((await aktionen()).filter((a) => a === "schuldfrage_entschieden").length,
      "et rien ne se lit comme une decision").toBe(0);
  });

  it("REPETITION — le meme constat ouvert deux fois reste deux affaires distinctes, chacune tracee une fois", async () => {
    const a = await fall([MA]);
    const b = await fall([MA]);
    expect(a.id).not.toBe(b.id);
    expect((laden().stellungnahmen || []).length).toBe(2);
    expect((await aktionen()).filter((x) => x === "stellungnahme_erstellt").length,
      "deux naissances, deux lignes — jamais une de plus").toBe(2);
    // Et re-enregistrer la MEME affaire ne la duplique pas.
    await notationRepository.stellungnahmeSpeichern({ id: a.id,
      baustelle: "P-Baustelle-Sued", betreff: "Sicherheitsverstoss", verursacher: [MA] });
    expect((laden().stellungnahmen || []).length, "toujours deux").toBe(2);
  });
});
