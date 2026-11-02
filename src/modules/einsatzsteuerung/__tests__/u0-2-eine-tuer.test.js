// ============================================================
//  E0 · U0.2 — UNE SEULE PORTE POUR LA COUCHE A.
//
//  Source : KONZEPT-EINSATZSTEUERUNG-360, prérequis 4 —
//      « Une seule porte pour la couche A (C1) — appelée par l'écran et par
//        l'écriture. »
//  Et la garde n°1 du registre §8 :
//      « Le cockpit montre vert, l'écriture refuse → une seule porte pour la
//        couche A, appelée par l'écran ET par `setP`.
//        C1 — panne déjà vécue (JOSAN-P1-022). »
//
//  L'ÉTAT MESURÉ AVANT CETTE UNITÉ. Les deux côtés jugeaient la même
//  question avec deux codes différents :
//
//    écran  `freieKandidaten` : busy · isAbsent(map) · inSchulung(MAP) ·
//                               gesperrt(planbarGrund) · verfuegbar!=="nein"
//    écrit  `setP`            : planbarGrund · absenzGrund, qui refait
//                               À LA MAIN les congés, les formations
//                               (BALAYAGE DE TABLEAU, pas la Map) et la
//                               disponibilité.
//
//  « En formation » avait donc DEUX implémentations. Deux codes pour une
//  règle, c'est une divergence qui attend son cas limite — et l'app a déjà
//  payé celle-là une fois (JOSAN-P1-022 : l'assistant classait n°1 quelqu'un
//  que `setP` refusait au clic suivant).
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  chaque verrou de la couche A refuse, et refuse EN SE NOMMANT.
//       Un refus sans motif est un défaut à lui seul (doctrine du 09.08).
//   F2  la porte juge la personne RÉSOLUE (U0.1), pas une chaîne : deux
//       homonymes ont chacun SES formations et SES documents.
//   F3  LA SYMÉTRIE — l'écran écarte exactement qui l'écriture refuse.
//   F4  LA PREUVE DEMANDÉE : retirer un verrou DANS la porte le retire des
//       DEUX côtés à la fois. Un seul endroit à changer, jamais deux.
//   F5  « déjà planifié ce jour » n'est PAS un interdit : la Doppelschicht
//       est un cas métier réel (la Wochenbilanz lui consacre une table, le
//       plan affiche « DOPPEL: 2× »). C'est un filtre de PROPOSITION, nommé
//       à part — sinon l'écran interdirait ce que la maison facture.
//   F6  un nom qui ne désigne personne ne franchit rien en silence : la
//       porte dit qu'elle n'a pas pu juger.
//
//  Aucune assertion n'est tirée de l'implémentation : elle n'existait pas
//  quand ce fichier a été écrit.
// ============================================================
import { describe, it, expect } from "vitest";
import { darfEingeplantWerden, sperrPraedikat, SPERRE } from "../logic.js";
import { freieKandidaten } from "../../../lib/planungsAssistent.js";

const ANNA = { id: "ma-anna", name: "Anna Weber", start: "Beispielweg 7, Rodgau" };
const BERND = { id: "ma-bernd", name: "Bernd Klein", start: "Musterweg 5, Mainz" };
// deux homonymes : la porte doit juger CHACUN sur SES propres faits
const TOM_A = { id: "ma-tom-a", name: "Tom Fischer", start: "Musterweg 1, Kassel" };
const TOM_B = { id: "ma-tom-b", name: "Tom Fischer", start: "Hafenstrasse 2, Hamburg" };

const SD = { mitarbeiter: [ANNA, BERND, TOM_A, TOM_B] };
const DATUM = new Date(2026, 7, 19);           // mercredi 19.08.2026
const ISO = "2026-08-19";

/** Contexte complet, tous verrous armés sur ANNA sauf mention contraire. */
const ktx = (over = {}) => ({
  stammdaten: SD,
  maDokumente: [], dokumentTypen: [], maFunktionen: [],
  antraege: [], schulungen: [], verfuegbarkeit: {},
  ...over,
});

const schicht = (funktion = null) => ({ datum: DATUM, funktion });

/** Un titre obligatoire, contrôlé, périmé le 30.09.2026.
 *  `pflicht` (pas `voraussetzung`) et `pruefung:{status}` (pas une chaîne) —
 *  ce sont les formes que `maPlanbar` lit réellement. */
const DOK_KTX = ktx({
  dokumentTypen: [{ id: "t1", name: "Sicherungsposten-Schein", pflicht: true }],
  maDokumente: [{ id: "d1", mitarbeiterId: ANNA.id, typId: "t1",
    ablaufAm: "2026-09-30", pruefung: { status: "geprueft" } }],
});

describe("U0.2 — une seule porte pour la couche A", () => {
  it("F1 · chaque verrou refuse, et se nomme", () => {
    // ① congé approuvé
    const urlaub = darfEingeplantWerden(ANNA, schicht(), ktx({
      antraege: [{ typ: "urlaub", status: "genehmigt", name: ANNA.name, von: ISO, bis: ISO, art: "Urlaub" }],
    }));
    expect(urlaub.erlaubt).toBe(false);
    expect(urlaub.gruende.map((g) => g.code)).toContain(SPERRE.ABWESEND);

    // ② formation
    const schulung = darfEingeplantWerden(ANNA, schicht(), ktx({
      schulungen: [{ mitarbeiterId: ANNA.id, von: ISO, bis: ISO, thema: "ATWS" }],
    }));
    expect(schulung.erlaubt).toBe(false);
    expect(schulung.gruende.map((g) => g.code)).toContain(SPERRE.SCHULUNG);

    // ③ déclaré « nein » ce jour-là
    const nein = darfEingeplantWerden(ANNA, schicht(), ktx({
      verfuegbarkeit: { [ANNA.id]: { [ISO]: "nein" } },
    }));
    expect(nein.erlaubt).toBe(false);
    expect(nein.gruende.map((g) => g.code)).toContain(SPERRE.NICHT_VERFUEGBAR);

    // ④ document obligatoire PÉRIMÉ — le régime par défaut de la maison est
    //    `nur_abgelaufen` : un document présent et périmé bloque.
    //    (La première version de ce banc montait un type avec un champ
    //    `voraussetzung` et une `pruefung` en chaîne : ni l'un ni l'autre
    //    n'existe. Le verrou le plus important de la porte n'était donc
    //    exercé nulle part, et le banc s'en excusait au lieu de le corriger.)
    //    La Schicht est datee APRES le 30.09 : avant cette date le titre est
    //    encore valable, et il serait faux de refuser.
    const dok = darfEingeplantWerden(ANNA, { datum: new Date(2026, 10, 20), funktion: "150 SA" }, DOK_KTX);
    expect(dok.erlaubt).toBe(false);
    expect(dok.gruende.map((g) => g.code)).toContain(SPERRE.DOKUMENT);
    expect(dok.gruende.find((g) => g.code === SPERRE.DOKUMENT).text)
      .toBe("Sicherungsposten-Schein");

    // AUCUN refus muet, jamais : chaque motif porte un texte lisible.
    for (const r of [urlaub, schulung, nein, dok]) {
      expect(r.gruende.length).toBeGreaterThan(0);
      for (const g of r.gruende) {
        expect(g.code, "un motif porte son code").toBeTruthy();
        expect(g.text, "un refus sans motif est un defaut a lui seul").toBeTruthy();
      }
    }
  });

  it("F1bis · sans verrou, la porte laisse passer et ne dit rien", () => {
    const ok = darfEingeplantWerden(ANNA, schicht(), ktx());
    expect(ok.erlaubt).toBe(true);
    expect(ok.gruende).toEqual([]);
  });

  it("F2 · la porte juge la personne résolue — deux homonymes, deux verdicts", () => {
    const k = ktx({ schulungen: [{ mitarbeiterId: TOM_B.id, von: ISO, bis: ISO, thema: "BÜP" }] });
    // Tom A n'est pas en formation ; Tom B l'est. Même nom, verdicts opposés.
    expect(darfEingeplantWerden(TOM_A, schicht(), k).erlaubt).toBe(true);
    expect(darfEingeplantWerden(TOM_B, schicht(), k).erlaubt).toBe(false);
  });

  // ---- revue d'etape E0 : l'absence se rattachait par NOM ----
  it("F2bis · le congé d'un homonyme ne bloque pas l'autre", () => {
    // Les Antraege portent `mitarbeiterId` (antragStellen, antraegeVon). La
    // porte les lisait pourtant par le NOM : les deux Tom Fischer
    // partageaient tous leurs conges. L'un se voyait refuser les vacances de
    // l'autre, et l'autre pouvait etre planifie pendant les siennes —
    // exactement le defaut que U0.1 etait cense fermer.
    const k = ktx({ antraege: [{
      typ: "urlaub", status: "genehmigt", mitarbeiterId: TOM_B.id,
      name: "Tom Fischer", von: ISO, bis: ISO, art: "Urlaub",
    }] });
    expect(darfEingeplantWerden(TOM_B, schicht(), k).erlaubt, "celui qui est en conge").toBe(false);
    expect(darfEingeplantWerden(TOM_A, schicht(), k).erlaubt, "et SEULEMENT lui").toBe(true);
  });

  it("F2ter · un Antrag SANS identifiant se lit encore par le nom", () => {
    // Les enregistrements anciens, et ceux saisis par telephone, n'ont pas
    // d'identifiant. Ils ne doivent pas cesser de bloquer du jour au
    // lendemain : meme doctrine que les semaines non migrees.
    const k = ktx({ antraege: [{
      typ: "krank", status: "genehmigt", name: ANNA.name, von: ISO, bis: ISO,
    }] });
    const r = darfEingeplantWerden(ANNA, schicht(), k);
    expect(r.erlaubt).toBe(false);
    expect(r.gruende[0].text).toBe("Krank");
  });

  it("F1ter · les documents se jugent à la date de LA SCHICHT, pas d'aujourd'hui", () => {
    // Decision declaree de la revue E0 : un homme dont le titre expire le
    // 30.09 n'a pas le droit d'etre sur la voie le 20.11. Juger a
    // aujourd'hui le laisserait planifier, et ne bloquerait qu'au moment ou
    // il est trop tard pour replanifier.
    const vorAblauf = darfEingeplantWerden(ANNA, { datum: new Date(2026, 8, 1), funktion: "100 SI" }, DOK_KTX);
    const nachAblauf = darfEingeplantWerden(ANNA, { datum: new Date(2026, 10, 20), funktion: "100 SI" }, DOK_KTX);
    // la meme personne, le meme document, deux dates : le verdict SUIT la date
    expect(vorAblauf.erlaubt).not.toBe(nachAblauf.erlaubt);
    expect(nachAblauf.erlaubt, "apres expiration, la Schicht est refusee").toBe(false);
  });

  it("F6 · un nom qui ne désigne personne ne passe pas en silence", () => {
    const r = darfEingeplantWerden(null, schicht(), ktx());
    expect(r.unbekannt, "la porte declare qu'elle n'a pas pu juger").toBe(true);
  });

  // ---------------------------------------------------------------
  //  La partie qui compte : les DEUX côtés bougent ensemble.
  // ---------------------------------------------------------------
  const leereWoche = () => ({
    tag: "KW34", monday: new Date(2026, 7, 17).toISOString(),
    blocks: [{
      addr: "", rechnr: "", titles: Array(7).fill(""),
      days: Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "" })),
      pers: [], mat: [],
    }],
  });

  /** Le contexte de l'assistant, câblé sur LA MÊME porte que l'écriture. */
  const assistCtx = (kontext) => ({
    sd: SD, stammdaten: SD, namen: SD.mitarbeiter.map((m) => m.name),
    gesperrt: (name, funktion) => {
      const ma = SD.mitarbeiter.find((m) => m.name === name);
      return !sperrPraedikat(kontext)(ma, { datum: DATUM, funktion }).erlaubt;
    },
  });

  it("F3 · l'écran écarte exactement qui l'écriture refuse", () => {
    const kontext = ktx({
      antraege: [{ typ: "urlaub", status: "genehmigt", name: ANNA.name, von: ISO, bis: ISO, art: "Urlaub" }],
    });
    // côté écriture
    expect(darfEingeplantWerden(ANNA, schicht(), kontext).erlaubt).toBe(false);
    expect(darfEingeplantWerden(BERND, schicht(), kontext).erlaubt).toBe(true);
    // côté écran — mercredi = index 2 de la semaine du 17.08
    const liste = freieKandidaten(leereWoche(), 2, assistCtx(kontext), {});
    expect(liste, "un homme en conge n'est jamais un candidat").not.toContain(ANNA.name);
    expect(liste, "…et celui qui n'a rien reste proposable").toContain(BERND.name);
  });

  it("F4 · retirer un verrou DANS la porte le retire des DEUX côtés", () => {
    const avec = ktx({ schulungen: [{ mitarbeiterId: ANNA.id, von: ISO, bis: ISO, thema: "ATWS" }] });
    const sans = ktx({ schulungen: [] });          // le MÊME verrou, désarmé

    // écriture
    expect(darfEingeplantWerden(ANNA, schicht(), avec).erlaubt).toBe(false);
    expect(darfEingeplantWerden(ANNA, schicht(), sans).erlaubt).toBe(true);
    // écran — et il suit, sans qu'une seule ligne d'écran ait changé
    expect(freieKandidaten(leereWoche(), 2, assistCtx(avec), {})).not.toContain(ANNA.name);
    expect(freieKandidaten(leereWoche(), 2, assistCtx(sans), {})).toContain(ANNA.name);
  });

  it("F5 · « déjà planifié ce jour » n'est pas un interdit — la Doppelschicht existe", () => {
    const w = leereWoche();
    w.blocks[0].titles[2] = "Frankfurt";
    w.blocks[0].days[2] = { uhrzeit: "07:00 - 15:00", kunde: "", anr: "" };
    w.blocks[0].pers = [{
      perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })),
    }];
    w.blocks[0].pers[0].perDay[2] = { funktion: "100 SI", gemeldet: ANNA.name, abgerechnet: "", auto: "" };

    const kontext = ktx();
    // la PORTE laisse passer : la deuxieme Schicht du jour est un fait metier
    expect(darfEingeplantWerden(ANNA, schicht(), kontext).erlaubt).toBe(true);
    // l'assistant, lui, ne la PROPOSE pas — filtre de proposition, pas interdit
    expect(freieKandidaten(w, 2, assistCtx(kontext), {})).not.toContain(ANNA.name);
  });
});
