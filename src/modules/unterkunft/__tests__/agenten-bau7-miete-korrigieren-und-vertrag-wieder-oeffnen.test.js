// ============================================================
//  04.09.2026 · CONSTRUCTEUR R7 — L'EURO MAL TAPÉ, LA FORFAITE QUI NE
//  PARTAIT PAR AUCUN ÉCRAN, ET LE CONTRAT FERMÉ PAR ERREUR.
//
//  CE QUI A FAIT NAÎTRE CE FICHIER — la ronde 6 laisse trois lignes NOMMÉES
//  dans docs/AUTOPILOT/V10/RUNDEN/ronde-6-offen.md, section
//  [material+fuhrpark+unterkunft+fahrgemeinschaft], verbatim :
//
//    « 14. Unterkunft — paiement PARTIEL corrigeable : […] une ligne saisie
//      a un mauvais MONTANT ne se corrige que par suppression + ressaisie.
//      A ecrire : zahlungKorrigieren […] la doctrine "la difference reste
//      lisible, jamais gommee" impose de tracer vorher/nachher »
//
//    « 15. Unterkunft — vertragWiederOeffnen(id, grund, akteur) : […] un
//      contrat termine par erreur met le loyer du a ZERO (monatsKostenAm).
//      ARGENT — premier de la liste Unterkunft restante. »
//
//    « 16. […] et cabler le 🗑 de l echeance (`_zahlungen.loeschen` :783,
//      doctrine :782, aucun appelant JSX). »
//
//  — et la garde G8 du jour, porte ROUGE ⑨ :
//    « unterkunft/unterkunftZahlungRepository.loeschen — écriture sans
//      appelant d'écran (terminale) ».
//
//  CE QUE MESURE CE BANC — les portes RÉELLES jouées sur le magasin en
//  mémoire (MEM/DEMO), et l'écran RENDU par react-dom/server. Rien n'est
//  supposé : le refus sans motif, le refus du mois clos, la ligne de
//  Verlauf avant → après relue, et le bouton présent pour le rôle qui
//  écrit, absent pour celui qui ne fait que lire.
//
//  RÈGLE APPLIQUÉE (le propriétaire, 04.09.2026) : « toute décision tranchée reste
//  RÉVISABLE par un rôle habilité, avec un MOTIF obligatoire, une ligne de
//  Verlauf avant/après, la cloche au demandeur quand il y en a un, et le
//  verrou du mois clos qui refuse. »
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { unterkunftRepository, unterkunftVertragRepository,
  unterkunftZahlungRepository } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import UnterkunftVertraege from "../components/UnterkunftVertraege.jsx";

const AKTEUR = "P-R7-UNTERKUNFT";
const MONAT = "2026-07";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});

async function hausVertragUndFaelligkeit() {
  const u = await unterkunftRepository.anlegen(
    { name: "R7-Haus", adresse: "Mietstr. 7", plaetze: 4, kostenMonat: 900 }, AKTEUR);
  const v = await unterkunftVertragRepository.anlegen(
    { unterkunftId: u.id, partner: "H. Berger", von: "2026-06-01", bis: "",
      betrag: 900, nebenkosten: 100 }, AKTEUR);
  const z = await unterkunftZahlungRepository.planen(
    { unterkunftId: u.id, vertragId: v.id, monat: MONAT,
      faelligAm: `${MONAT}-01`, betragSoll: 1000 }, AKTEUR);
  return { uId: u.id, vId: v.id, zId: z.id };
}

const zahlung = async (id) => (await unterkunftZahlungRepository.liste()).find((x) => x.id === id);
const vertrag = async (id) => (await unterkunftVertragRepository.liste()).find((x) => x.id === id);

describe("R7 · ① l'acompte mal tapé se CORRIGE — il ne se détruit plus", () => {
  it("sans MOTIF, la porte refuse — et l'euro faux reste au registre, visible", async () => {
    const { zId } = await hausVertragUndFaelligkeit();
    await unterkunftZahlungRepository.erfassen(zId, { betrag: 1500 }, AKTEUR);
    await expect(unterkunftZahlungRepository.korrigieren(zId, { betragIst: 150 }, "", AKTEUR))
      .rejects.toThrow(/Grund/i);
    expect((await zahlung(zId)).betragIst, "rien n'a bougé").toBe(1500);
  });

  it("avec MOTIF, le VERSÉ change, le SOLL ne bouge pas, et le Verlauf porte les deux montants", async () => {
    const { zId } = await hausVertragUndFaelligkeit();
    await unterkunftZahlungRepository.erfassen(zId, { betrag: 1500 }, AKTEUR);
    const nz = await unterkunftZahlungRepository.korrigieren(zId,
      { betragIst: 150 }, "Zahlendreher — die Bank zeigt 150,00 €", AKTEUR);
    expect(nz.betragIst).toBe(150);
    expect(nz.betragSoll, "le Soll vient du contrat — il ne se corrige pas ici").toBe(1000);
    expect((await zahlung(zId)).betragIst).toBe(150);
    const e = (await verlaufListe("unterkunft")).find((x) => x.aktion === "zahlung_korrigiert");
    expect(e, "le geste porte son nom au Verlauf").toBeTruthy();
    expect(e.grund).toMatch(/Zahlendreher/);
    expect(String(e.vorher), "l'avant nomme le montant faux").toMatch(/1\.?500/);
    expect(String(e.nachher), "l'après nomme le montant vrai").toMatch(/150/);
  });

  it("corriger vers la MÊME valeur ne fabrique pas de trace", async () => {
    const { zId } = await hausVertragUndFaelligkeit();
    await unterkunftZahlungRepository.erfassen(zId, { betrag: 400 }, AKTEUR);
    const avant = (await verlaufListe("unterkunft")).length;
    await unterkunftZahlungRepository.korrigieren(zId, { betragIst: 400 }, "sans objet", AKTEUR);
    expect((await verlaufListe("unterkunft")).length, "un non-geste ne se journalise pas").toBe(avant);
  });

  it("LE MOIS CLOS REFUSE — un mois payé ne se recorrige plus en silence", async () => {
    const { zId } = await hausVertragUndFaelligkeit();
    await unterkunftZahlungRepository.erfassen(zId, { betrag: 1500 }, AKTEUR);
    await abschlussRepository.schliessen({ monat: MONAT, akteur: AKTEUR, rolle: "master" });
    expect(await abschlussRepository.istGeschlossen(MONAT)).toBe(true);
    await expect(unterkunftZahlungRepository.korrigieren(zId, { betragIst: 150 }, "Irrtum", AKTEUR))
      .rejects.toThrow(/geschlossen/i);
    expect((await zahlung(zId)).betragIst, "le mois clos a tenu").toBe(1500);
  });
});

describe("R7 · ② l'échéance a enfin sa porte de retrait — motivée, gardée", () => {
  it("sans MOTIF, la Forderung ne part pas", async () => {
    const { zId } = await hausVertragUndFaelligkeit();
    await expect(unterkunftZahlungRepository.loeschen(zId, AKTEUR, ""))
      .rejects.toThrow(/Grund/i);
    expect(await zahlung(zId), "la dette est toujours là").toBeTruthy();
  });

  it("avec MOTIF, elle part — et le Verlauf garde le Soll et l'Ist", async () => {
    const { zId } = await hausVertragUndFaelligkeit();
    await unterkunftZahlungRepository.erfassen(zId, { betrag: 300 }, AKTEUR);
    expect(await unterkunftZahlungRepository.loeschen(zId, AKTEUR,
      "doppelt geplant — derselbe Monat stand zweimal")).toBe(true);
    expect(await zahlung(zId)).toBeUndefined();
    const e = (await verlaufListe("unterkunft")).find((x) => x.aktion === "zahlung_geloescht"
      && String(x.ref) === String(zId));
    expect(e).toBeTruthy();
    expect(e.grund).toMatch(/doppelt geplant/);
    expect(String(e.vorher)).toMatch(/Soll/);
    expect(String(e.vorher)).toMatch(/300/);
    expect(e.nachher).toBe("gelöscht");
  });

  it("LE MOIS CLOS REFUSE — une dette d'un mois payé ne s'efface plus", async () => {
    const { zId } = await hausVertragUndFaelligkeit();
    await abschlussRepository.schliessen({ monat: MONAT, akteur: AKTEUR, rolle: "master" });
    await expect(unterkunftZahlungRepository.loeschen(zId, AKTEUR, "Irrtum"))
      .rejects.toThrow(/geschlossen/i);
    expect(await zahlung(zId), "la dette a survécu au clic").toBeTruthy();
  });
});

describe("R7 · ③ le contrat fermé par erreur se ROUVRE — le loyer reprend", () => {
  it("sans MOTIF, la porte refuse ; avec, le contrat redevient Aktiv au terme d'avant", async () => {
    const { vId } = await hausVertragUndFaelligkeit();
    await unterkunftVertragRepository.beenden(vId, "2026-08-31", AKTEUR, "falsche Karte");
    expect((await vertrag(vId)).status).toBe("Beendet");
    await expect(unterkunftVertragRepository.wiederOeffnen(vId, "  ", AKTEUR))
      .rejects.toThrow(/Grund/i);
    const nv = await unterkunftVertragRepository.wiederOeffnen(vId,
      "Der Vertrag der Nachbarwohnung war gemeint", AKTEUR);
    expect(nv.status).toBe("Aktiv");
    expect(nv.bis, "le terme d'AVANT la clôture revient — pas la date de clôture").toBe("");
    const e = (await verlaufListe("unterkunft")).find((x) => x.aktion === "vertrag_wieder_geoeffnet");
    expect(e).toBeTruthy();
    expect(String(e.vorher)).toMatch(/Beendet/);
    expect(String(e.nachher)).toMatch(/Aktiv/);
    expect(e.grund).toMatch(/Nachbarwohnung/);
  });

  it("LA CLOCHE part chez ceux que la clôture avait prévenus", async () => {
    const { vId } = await hausVertragUndFaelligkeit();
    await unterkunftVertragRepository.beenden(vId, "2026-08-31", AKTEUR, "falsche Karte");
    await unterkunftVertragRepository.wiederOeffnen(vId, "Irrtum der Verwaltung", AKTEUR);
    const n = await notificationsRepository.list({ art: "dispo", drole: "unterkunft" });
    const m = n.find((x) => x.typ === "unterkunft_vertrag_wieder_geoeffnet");
    expect(m, "le profil Unterkunft apprend le démenti").toBeTruthy();
    expect(m.text).toMatch(/Irrtum der Verwaltung/);
  });

  it("rouvrir un contrat DÉJÀ actif ne fabrique pas de trace", async () => {
    const { vId } = await hausVertragUndFaelligkeit();
    const avant = (await verlaufListe("unterkunft")).length;
    await unterkunftVertragRepository.wiederOeffnen(vId, "sans objet", AKTEUR);
    expect((await verlaufListe("unterkunft")).length).toBe(avant);
  });

  it("LE MOIS CLOS du terme effacé REFUSE", async () => {
    const { vId } = await hausVertragUndFaelligkeit();
    await unterkunftVertragRepository.beenden(vId, `${MONAT}-31`, AKTEUR, "falsche Karte");
    await abschlussRepository.schliessen({ monat: MONAT, akteur: AKTEUR, rolle: "master" });
    await expect(unterkunftVertragRepository.wiederOeffnen(vId, "Irrtum", AKTEUR))
      .rejects.toThrow(/geschlossen/i);
    expect((await vertrag(vId)).status, "le mois clos a tenu").toBe("Beendet");
  });
});

describe("R7 · ④ l'écran RENDU : le droit décide, la lecture ne change pas", () => {
  const props = (drole) => ({
    unterkuenfte: [{ id: "u1", name: "R7-Haus", plaetze: 4, kostenMonat: 900 }],
    vertraege: [
      { id: "v1", unterkunftId: "u1", partner: "H. Berger", von: "2026-06-01", bis: "",
        betrag: 900, nebenkosten: 100, status: "Aktiv" },
      { id: "v2", unterkunftId: "u1", partner: "WEG Rheinhafen", von: "2026-01-01",
        bis: "2026-08-31", betrag: 500, nebenkosten: 0, status: "Beendet" },
    ],
    zahlungen: [{ id: "z1", vertragId: "v1", unterkunftId: "u1", monat: MONAT,
      faelligAm: `${MONAT}-01`, betragSoll: 1000, betragIst: 400, bezahltAm: "2026-07-03" }],
    regeln: {}, toast: () => {}, akteur: AKTEUR, drole,
  });

  it("verwaltung voit les trois gestes ; teamleiter (menu ouvert, main liée) ne les voit pas", () => {
    const mitRecht = renderToStaticMarkup(createElement(UnterkunftVertraege, props("verwaltung")));
    const ohneRecht = renderToStaticMarkup(createElement(UnterkunftVertraege, props("teamleiter")));
    expect(mitRecht).toMatch(/Betrag korrigieren/);
    expect(ohneRecht).not.toMatch(/Betrag korrigieren/);
    expect(mitRecht, "le 🗑 de l'échéance existe enfin — G8 ⑨").toMatch(/edp-del/);
    expect(ohneRecht).not.toMatch(/edp-del/);
    expect(mitRecht).toMatch(/Vertrag wieder öffnen/);
    expect(ohneRecht).not.toMatch(/Vertrag wieder öffnen/);
    // LA LECTURE NE CHANGE PAS.
    expect(ohneRecht, "le partenaire reste lisible").toMatch(/H\. Berger/);
    expect(ohneRecht, "le mois de l'échéance reste lisible").toMatch(/07\.2026/);   // 04.11.2026 · AUD-D12-005 : MM.JJJJ
  });

  it("le ↺ ne s'offre QUE sur un contrat beendet, et le ⏹ QUE sur un actif", () => {
    const html = renderToStaticMarkup(createElement(UnterkunftVertraege, props("verwaltung")));
    const roh = html.split("WEG Rheinhafen");
    expect(roh.length, "les deux contrats sont rendus").toBe(2);
    expect(roh[0], "le contrat actif n'offre pas la réouverture").not.toMatch(/Vertrag wieder öffnen/);
    expect(roh[1], "le contrat terminé l'offre").toMatch(/Vertrag wieder öffnen/);
    expect(roh[1], "…et n'offre plus la clôture").not.toMatch(/Vertrag beenden/);
  });

  it("le ✎ n'apparaît que là où un euro a été saisi (rien à corriger sinon)", () => {
    const p = props("verwaltung");
    p.zahlungen = [{ ...p.zahlungen[0], betragIst: 0, bezahltAm: "" }];
    const html = renderToStaticMarkup(createElement(UnterkunftVertraege, p));
    expect(html).not.toMatch(/Betrag korrigieren/);
    expect(html, "le retrait de la Forderung reste offert").toMatch(/edp-del/);
  });
});
