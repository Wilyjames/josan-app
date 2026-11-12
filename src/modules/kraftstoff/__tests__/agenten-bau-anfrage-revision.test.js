// ============================================================
//  04.09.2026 — LA DEMANDE TRANCHÉE QUI NE POUVAIT PLUS ÊTRE REPRISE
//
//  LE PROPRIÉTAIRE, 02 h 40, devant la carte « T4-MA-STORNO — ABGELEHNT »
//  (Vorschlag 6,98 €, « Freigegeben — », Ablehnungsgrund) :
//    « Ce n'est pas possible de WIEDER BEARBEITEN quelque chose de déjà
//      tranché ; il y a des écrans et fonctions manquantes ; et il y a
//      beaucoup de situations exactement semblables dans l'application. »
//
//  CE QUI ÉTAIT MESURÉ (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG, § 1 KRAFTSTOFF) :
//    · `LeitstandAnfragen.jsx` — `const offen = a.status === "eingereicht"`,
//      et TOUT le bloc d'actions vivait dans `{offen && (…)}`. Décidée, la
//      carte n'avait plus un seul bouton, et « Freigegeben » redevenait un
//      `<b>` figé ;
//    · `repository.js#ablehnen` / `#annehmen` — « Anfrage bereits bearbeitet » ;
//    · bilan du module : 2 révisables · 9 IRRÉVERSIBLES · 0 à dessein — dont
//      la retenue sur salaire confirmée, l'argent d'un homme, sans recours.
//
//  LA RÈGLE POSÉE PAR LE PROPRIÉTAIRE (04.09) : toute décision tranchée reste
//  RÉVISABLE par un rôle habilité, avec un MOTIF obligatoire, une ligne de
//  Verlauf avant/après (n°158), la cloche au demandeur, et le refus quand le
//  mois de paie est clos.
//
//  CE BANC JOUE LES PORTES SUR LE VRAI MAGASIN (MEM/DEMO, `lib/storage.js`),
//  par le chemin réel : einreichen → annehmen/ablehnen → révision. Il lit ce
//  que lisent les écrans (`leitstand()`, `uebersicht()`), le Verlauf de la
//  maison (`verlaufListe`) et la cloche du Mitarbeiter — jamais l'état interne.
//  Et il REND le composant de production (react-dom/server) : le bouton doit
//  être là pour le Kraftstoff-Manager, absent pour tous les autres.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import LeitstandAnfragen from "../components/LeitstandAnfragen.jsx";
import { berlinTag } from "../../../lib/dates.js";

// L'identité et l'euro mesurés à l'écran par le propriétaire le 04.09.2026.
const MA = { id: "t4-ma-storno", name: "T4-MA-STORNO" };
const VORSCHLAG = 6.98;
const MONAT = berlinTag(new Date()).slice(0, 7);  //  mois/jour de Berlin, comme le code (bancs datés, A.q-waechter)
const MOTIF = "Beleg nachgereicht — die Ablehnung war ein Irrtum";

const txt = (n) => (n.titel || "") + " " + (n.text || "");
const beimMa = async () => notificationsRepository.list({ art: "ma", id: MA.id });
const kraftstoffVerlauf = async () => (await verlaufListe("kraftstoff")) || [];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

/** Le chemin RÉEL du dépôt — une Besonderheit se passe de Schicht confirmée,
 *  c'est le cas joué à l'écran (« ⭐ Besonderheit »). */
async function eingereicht(betrag = VORSCHLAG) {
  return kraftstoffRepository.einreichen({
    maId: MA.id, maName: MA.name, name: MA.name, schichtId: null,
    besonderheit: true, besonderheitGrund: "Materialabholung",
    betragVorschlag: betrag,
    startAdresse: "Hauptstr. 12, 67059 Ludwigshafen",
    zielAdresse: "Industriestr. 40, 68169 Mannheim",
  });
}

/** Ce que l'écran du gestionnaire lit — le modèle de lecture, pas le magasin. */
const ausLeitstand = async (id) =>
  (await kraftstoffRepository.leitstand()).anfragen.find((x) => x.id === id);

// ------------------------------------------------------------
//  ① LA CARTE REFUSÉE — « Entscheidung zurücknehmen »
// ------------------------------------------------------------
describe("PORTE — une Anfrage refusée se rouvre, avec motif et trace", () => {
  it("le refus repart dans la file, le motif est écrit, le refus n'est pas effacé", async () => {
    const a = await eingereicht();
    await kraftstoffRepository.ablehnen({
      anfrageId: a.id, grund: "Privatfahrt", bearbeiter: "Murat Krug" });
    expect((await ausLeitstand(a.id)).status).toBe("abgelehnt");

    const neu = await kraftstoffRepository.anfrageWiederOeffnen({
      anfrageId: a.id, grund: MOTIF, bearbeiter: "Murat Krug", rolle: "kraftstoff" });

    expect(neu.status, "la demande retourne dans la file du gestionnaire").toBe("eingereicht");
    const k = await ausLeitstand(a.id);
    expect(k.status).toBe("eingereicht");
    expect(k.ablehnungsgrund, "le motif du refus ne s'affiche plus comme verdict en cours").toBe(null);
    expect(k.revisionen, "…mais il n'est pas effacé : il descend dans l'histoire de la carte")
      .toHaveLength(1);
    expect(k.revisionen[0].ablehnungsgrundAlt).toBe("Privatfahrt");
    expect(k.revisionen[0].grund).toBe(MOTIF);
    expect(k.revisionen[0].akteur).toBe("Murat Krug");
  });

  it("SANS DROIT — le magasin refuse, même si l'écran offrait le bouton", async () => {
    const a = await eingereicht();
    await kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "Privatfahrt", bearbeiter: "Murat Krug" });

    await expect(kraftstoffRepository.anfrageWiederOeffnen({
      anfrageId: a.id, grund: MOTIF, bearbeiter: "Dispo", rolle: "einsatzleiter" }),
    "le droit se lit dans la matrice — domaine `kraftstoff`")
      .rejects.toThrow(/Nur der Kraftstoff-Manager/);

    expect((await ausLeitstand(a.id)).status, "un refus n'écrit rien").toBe("abgelehnt");
  });

  it("SANS MOTIF — rien ne bouge (la règle du Monatsabschluss, appliquée ici)", async () => {
    const a = await eingereicht();
    await kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "Privatfahrt", bearbeiter: "Murat Krug" });

    await expect(kraftstoffRepository.anfrageWiederOeffnen({
      anfrageId: a.id, grund: "   ", bearbeiter: "Murat Krug", rolle: "kraftstoff" }))
      .rejects.toThrow(/Grund ist Pflicht/);
    expect((await ausLeitstand(a.id)).status).toBe("abgelehnt");
  });

  it("MOIS CLOS — la porte refuse et NOMME le mois", async () => {
    const a = await eingereicht();
    await kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "Privatfahrt", bearbeiter: "Murat Krug" });
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Frau Josan", rolle: "master" });

    await expect(kraftstoffRepository.anfrageWiederOeffnen({
      anfrageId: a.id, grund: MOTIF, bearbeiter: "Murat Krug", rolle: "kraftstoff" }),
    "le verrou du mois n'avait AUCUN consommateur dans ce module (audit)")
      .rejects.toThrow(new RegExp(MONAT));
    expect((await ausLeitstand(a.id)).status).toBe("abgelehnt");

    // …et il se lève par la porte de la maison : le mois rouvert, la révision passe.
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "Korrektur Kraftstoff",
      akteur: "Frau Josan", rolle: "master" });
    const neu = await kraftstoffRepository.anfrageWiederOeffnen({
      anfrageId: a.id, grund: MOTIF, bearbeiter: "Murat Krug", rolle: "kraftstoff" });
    expect(neu.status).toBe("eingereicht");
  });

  it("VERLAUF et CLOCHE — l'acte est daté, signé, motivé, et le demandeur l'apprend", async () => {
    const a = await eingereicht();
    await kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "Privatfahrt", bearbeiter: "Murat Krug" });
    await kraftstoffRepository.anfrageWiederOeffnen({
      anfrageId: a.id, grund: MOTIF, bearbeiter: "Murat Krug", rolle: "kraftstoff" });

    const e = (await kraftstoffVerlauf()).find((x) => x.aktion === "anfrage_wieder_geoeffnet");
    expect(e, "n°158 : aucun acte sans trace").toBeTruthy();
    expect(e.vorher).toBe("abgelehnt");
    expect(e.nachher).toBe("eingereicht");
    expect(e.grund).toBe(MOTIF);
    expect(e.ref).toBe(a.id);

    const n = (await beimMa()).filter((x) => /erneut geprüft/i.test(txt(x)));
    expect(n, "c'est SA demande : il apprend qu'elle repart").toHaveLength(1);
    expect(txt(n[0])).toContain(MOTIF);
  });
});

// ------------------------------------------------------------
//  ② LA CARTE ACCEPTÉE — le montant libéré se corrige (S71 : 30 → 33,50 €)
// ------------------------------------------------------------
describe("PORTE — le montant freigegeben se corrige, jamais en silence", () => {
  async function angenommen(betrag = 30) {
    const a = await eingereicht(betrag);
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: betrag,
      notiz: "Standardroute", bearbeiter: "Murat Krug" });
    return a;
  }

  it("le nouveau montant descend jusqu'au versement ET jusqu'au Tankbeleg attendu", async () => {
    const a = await angenommen(30);

    const r = await kraftstoffRepository.freigabeKorrigieren({
      anfrageId: a.id, betragNeu: 33.5, grund: "Umweg Baustelle bestätigt",
      bearbeiter: "Murat Krug", rolle: "kraftstoff" });

    expect(r.betragAlt).toBe(30);
    expect(r.betragNeu).toBe(33.5);
    const k = await ausLeitstand(a.id);
    expect(k.betragFreigegeben).toBe(33.5);
    expect(k.transaktion.betrag, "le versement suit le montant").toBe(33.5);
    expect(k.beleg.betragGesendet,
      "sinon on réclamerait au Mitarbeiter un ticket qui ne correspond plus à rien").toBe(33.5);
    expect(k.revisionen[0].betragAlt).toBe(30);
    expect(k.revisionen[0].betragNeu).toBe(33.5);
  });

  it("LE MÊME MONTANT re-signé n'est pas une décision : rien n'est écrit, rien ne sonne", async () => {
    const a = await angenommen(30);
    const vorher = (await kraftstoffVerlauf()).length;

    await kraftstoffRepository.freigabeKorrigieren({
      anfrageId: a.id, betragNeu: 30, grund: "nochmal geprüft",
      bearbeiter: "Murat Krug", rolle: "kraftstoff" });

    expect((await kraftstoffVerlauf()).length,
      "« ne pas journaliser un no-op » — durchfuehrung/repository.js").toBe(vorher);
    expect((await ausLeitstand(a.id)).revisionen || []).toHaveLength(0);
  });

  it("droit, motif et mois clos gardent aussi cette porte", async () => {
    const a = await angenommen(30);

    await expect(kraftstoffRepository.freigabeKorrigieren({
      anfrageId: a.id, betragNeu: 33.5, grund: "…", bearbeiter: "Dispo", rolle: "teamleiter" }))
      .rejects.toThrow(/Nur der Kraftstoff-Manager/);
    await expect(kraftstoffRepository.freigabeKorrigieren({
      anfrageId: a.id, betragNeu: 33.5, grund: " ", bearbeiter: "Murat Krug", rolle: "kraftstoff" }))
      .rejects.toThrow(/Grund ist Pflicht/);

    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Frau Josan", rolle: "master" });
    await expect(kraftstoffRepository.freigabeKorrigieren({
      anfrageId: a.id, betragNeu: 33.5, grund: "Umweg", bearbeiter: "Murat Krug", rolle: "kraftstoff" }))
      .rejects.toThrow(new RegExp(MONAT));

    expect((await ausLeitstand(a.id)).betragFreigegeben, "trois refus, zéro écriture").toBe(30);
  });

  it("le Mitarbeiter apprend le nouveau chiffre et son motif — c'est son argent", async () => {
    const a = await angenommen(30);
    await kraftstoffRepository.freigabeKorrigieren({
      anfrageId: a.id, betragNeu: 33.5, grund: "Umweg Baustelle bestätigt",
      bearbeiter: "Murat Krug", rolle: "kraftstoff" });

    const n = (await beimMa()).filter((x) => /korrigiert/i.test(txt(x)));
    expect(n).toHaveLength(1);
    expect(txt(n[0])).toContain("Umweg Baustelle bestätigt");
    const e = (await kraftstoffVerlauf()).find((x) => x.aktion === "freigabe_korrigiert");
    expect(e.details.betragAlt).toBe(30);
    expect(e.details.betragNeu).toBe(33.5);
    expect(e.grund).toBe("Umweg Baustelle bestätigt");
  });
});

// ------------------------------------------------------------
//  ③ L'ÉCRAN — le bouton est là pour le rôle, absent pour les autres
// ------------------------------------------------------------
describe("SCHIRM — la carte tranchée porte enfin sa porte de retour", () => {
  const lt = (anfragen) => ({ laedt: false, anfragen,
    anfrageWiederOeffnen: async () => {}, freigabeKorrigieren: async () => {} });
  const KARTE = [{ id: "a1", maId: MA.id, name: MA.name, status: "abgelehnt",
    betragVorschlag: VORSCHLAG, betragFreigegeben: null, ablehnungsgrund: "Privatfahrt",
    createdAt: new Date().toISOString(), revisionen: [] }];

  it("Kraftstoff-Manager : « Entscheidung zurücknehmen » est rendu sur la carte ABGELEHNT", () => {
    const html = renderToStaticMarkup(createElement(LeitstandAnfragen,
      { lt: lt(KARTE), fahrzeuge: [], toast: null, weeks: [], drole: "kraftstoff" }));
    expect(html, "le bouton mesuré manquant le 04.09 à 02 h 40")
      .toMatch(/Entscheidung zur/);
    expect(html, "le motif du refus reste lisible à côté").toContain("Privatfahrt");
  });

  it("un autre profil ne reçoit AUCUNE promesse : la carte reste en lecture", () => {
    const html = renderToStaticMarkup(createElement(LeitstandAnfragen,
      { lt: lt(KARTE), fahrzeuge: [], toast: null, weeks: [], drole: "einsatzleiter" }));
    expect(html).not.toMatch(/Entscheidung zur/);
    expect(html, "il voit toujours la décision, il ne peut simplement pas la reprendre")
      .toContain("Privatfahrt");
  });

  it("la carte ACCEPTÉE offre la correction du montant, au même rôle et à lui seul", () => {
    const acceptee = [{ ...KARTE[0], status: "angenommen", ablehnungsgrund: null,
      betragFreigegeben: 30 }];
    const mit = renderToStaticMarkup(createElement(LeitstandAnfragen,
      { lt: lt(acceptee), fahrzeuge: [], toast: null, weeks: [], drole: "kraftstoff" }));
    const ohne = renderToStaticMarkup(createElement(LeitstandAnfragen,
      { lt: lt(acceptee), fahrzeuge: [], toast: null, weeks: [], drole: "lohn" }));
    expect(mit).toMatch(/Korrigieren|Korrig/);
    expect(ohne).not.toMatch(/Korrigieren/);
  });
});
