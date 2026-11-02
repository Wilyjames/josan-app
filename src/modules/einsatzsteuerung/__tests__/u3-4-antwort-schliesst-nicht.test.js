// ============================================================
//  E3 · U3.4 — L'ABTEILUNG RÉPOND DANS LE CAS. LA RÉPONSE NE LE FERME PAS.
//
//  Contrat, verbatim :
//
//      « the Abteilung answers inside the case. the answer does not close it
//        (U3.2 does). »
//
//  POURQUOI C'EST LA CHOSE IMPORTANTE DE L'UNITÉ.
//  Répondre et résoudre sont deux actes différents, et les confondre est le
//  défaut le plus courant des outils de ce genre : quelqu'un écrit « c'est
//  fait », le cas se ferme, et personne ne vérifie jamais que c'était vrai.
//
//  Ici une réponse est une PAROLE ; seul un FAIT ferme (U3.2). Le service
//  peut écrire « erledigt » cent fois : tant qu'aucune Belegung ne couvre
//  ces gens à cette date, le cas reste ouvert et continue d'escalader.
//
//  C'est l'exigence de la cloche poussée d'un cran : la notification ne
//  disparaît pas quand elle a été LUE ; le cas ne se ferme pas quand il a
//  été RÉPONDU.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  répondre ne change PAS le statut — quel que soit le statut de départ.
//   F2  même « erledigt », « gelöst », « fertig » ne ferment rien : ce sont
//       des mots, pas des faits.
//   F3  seul U3.2 ferme, et il le fait sur la Belegung — démonstration
//       bout à bout : cent réponses n'y font rien, une Belegung suffit.
//   F4  `antwort` est un FIL : la deuxième réponse n'écrase pas la première.
//   F5  une réponse porte un NOM — anonyme = refusée, cas INCHANGÉ.
//   F6  une réponse vide est refusée : « a répondu » sans rien dire est une
//       trace qui ment sur son propre contenu.
//   F7  une réponse venue d'un autre service est acceptée mais SIGNALÉE.
//   F8  « répondu mais toujours ouvert » est un état nommé — c'est celui où
//       l'on croit à tort que quelque chose est réglé.
//   F9  un refus laisse le cas strictement inchangé (pas de demi-écriture).
// ============================================================
import { describe, it, expect } from "vitest";
import {
  FALL_ART, FALL_STATUS, fallAnlegen, fallBeantworten, letzteAntwort,
  beantwortetAberOffen, faelleAbgleichen,
} from "../logic.js";

const DATUM = "2026-08-19";
const CAS = fallAnlegen({
  art: FALL_ART.UNTERKUNFT, baustelle: "T4-BAU-STORNO", datum: DATUM,
  betroffene: ["ma-anna", "ma-bernd"], zielBereich: "unterkunft",
});
const heim = (...ids) => [{
  id: "uk-1", name: "Pension Sonnenhof",
  belegungen: ids.map((maId) => ({ maId, von: "2026-08-17", bis: "2026-08-22" })),
}];
const rep = (text, wer = "Sabrina K.", bereich = "unterkunft") =>
  ({ bereich, wer, text, am: "2026-08-15" });

describe("U3.4 — répondre n'est pas résoudre", () => {
  it("F1 · répondre ne change pas le statut, quel qu'il soit", () => {
    for (const statut of Object.values(FALL_STATUS)) {
      const avant = { ...CAS, status: statut };
      const r = fallBeantworten(avant, rep("Wir schauen es uns an."));
      expect(r.ok).toBe(true);
      expect(r.fall.status, `depart ${statut}`).toBe(statut);
    }
  });

  it("F2 · « erledigt » est un mot, pas un fait", () => {
    // Le defaut le plus courant des outils de ce genre : quelqu'un ecrit
    // « c'est fait », le cas se ferme, et personne ne verifie jamais.
    for (const mot of ["erledigt", "gelöst", "fertig", "alles ok", "DONE"]) {
      const r = fallBeantworten(CAS, rep(mot));
      expect(r.fall.status, `« ${mot} » ne ferme rien`).toBe(FALL_STATUS.OFFEN);
    }
  });

  it("F3 · cent réponses n'y font rien, une Belegung suffit", () => {
    // Demonstration bout a bout de la separation U3.4 / U3.2.
    let f = CAS;
    for (let i = 0; i < 100; i++) f = fallBeantworten(f, rep("erledigt " + i)).fall;
    expect(f.antwort).toHaveLength(100);
    expect(f.status, "cent paroles").toBe(FALL_STATUS.OFFEN);

    // …et le FAIT, lui, ferme.
    const { faelle } = faelleAbgleichen([f],
      { unterkuenfte: heim("ma-anna", "ma-bernd") });
    expect(faelle[0].status, "un fait").toBe(FALL_STATUS.GELOEST);
    expect(faelle[0].antwort, "et le fil survit a la fermeture").toHaveLength(100);
  });

  it("F4 · `antwort` est un fil : la deuxième n'écrase pas la première", () => {
    // Un service qui repond « on regarde » le lundi puis « trois sur quatre
    // sont loges » le jeudi raconte quelque chose que l'ecrasement effacerait.
    let f = fallBeantworten(CAS, rep("Wir schauen es uns an.")).fall;
    f = fallBeantworten(f, rep("Drei von vier sind untergebracht.")).fall;
    expect(f.antwort).toHaveLength(2);
    expect(f.antwort[0].text).toBe("Wir schauen es uns an.");
    expect(letzteAntwort(f).text).toBe("Drei von vier sind untergebracht.");
  });

  it("F5 · une réponse porte un nom — anonyme = refusée", () => {
    for (const vide of ["", "   ", null, undefined]) {
      const r = fallBeantworten(CAS, { ...rep("Text"), wer: vide });
      expect(r.ok, `« ${vide} » n'est pas un auteur`).toBe(false);
      expect(r.grund).toBe("kein_absender");
    }
  });

  it("F6 · une réponse vide est refusée", () => {
    // « a repondu » sans rien dire est une trace qui ment sur son contenu :
    // elle ferait croire qu'un service s'est prononce.
    for (const vide of ["", "   ", null, undefined]) {
      const r = fallBeantworten(CAS, { ...rep("x"), text: vide });
      expect(r.ok).toBe(false);
      expect(r.grund).toBe("kein_text");
    }
  });

  it("F7 · une réponse d'un autre service est acceptée mais signalée", () => {
    // On ne l'interdit pas — quelqu'un d'autre peut savoir. On le MONTRE.
    const bon = fallBeantworten(CAS, rep("Gebucht.", "Sabrina K.", "unterkunft"));
    expect(bon.fall.antwort[0].vomZielbereich).toBe(true);

    const autre = fallBeantworten(CAS, rep("Ich weiß was.", "Tom B.", "fuhrpark"));
    expect(autre.ok, "acceptee").toBe(true);
    expect(autre.fall.antwort[0].vomZielbereich, "…mais signalee").toBe(false);
    expect(autre.fall.antwort[0].bereich).toBe("fuhrpark");
  });

  it("F8 · « répondu mais toujours ouvert » est un état nommé", () => {
    // C'est l'etat ou l'on croit A TORT que quelque chose est regle : une
    // reponse est visible, donc l'oeil s'apaise. Un tableau de bord doit
    // savoir le montrer.
    expect(beantwortetAberOffen(CAS), "pas encore de reponse").toBe(false);
    const f = fallBeantworten(CAS, rep("erledigt")).fall;
    expect(beantwortetAberOffen(f)).toBe(true);

    const ferme = faelleAbgleichen([f],
      { unterkuenfte: heim("ma-anna", "ma-bernd") }).faelle[0];
    expect(beantwortetAberOffen(ferme), "resolu : plus d'ambiguite").toBe(false);
  });

  it("F9 · un refus laisse le cas strictement inchangé", () => {
    // Une reponse rejetee ne doit pas laisser un cas a moitie modifie.
    const gele = JSON.stringify(CAS);
    for (const mauvais of [{ wer: "" }, { text: "" }]) {
      const r = fallBeantworten(CAS, { ...rep("Text"), ...mauvais });
      expect(r.ok).toBe(false);
      expect(JSON.stringify(r.fall)).toBe(gele);
    }
    // …et un cas absent ne fabrique rien
    const rien = fallBeantworten(null, rep("Text"));
    expect(rien.ok).toBe(false);
    expect(rien.grund).toBe("kein_fall");
  });
});
