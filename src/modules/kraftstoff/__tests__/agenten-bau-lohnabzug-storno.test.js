// ============================================================
//  04.09.2026 — L'ARGENT RETENU SUR UN SALAIRE, SANS RECOURS
//
//  Audit ENTSCHEIDUNGEN-OHNE-RUECKWEG, RANG 1 — « l'argent qu'on prend à un
//  homme, sans recours » :
//    · `repository.js#lohnabzugBestaetigen`, garde « Lohnabzug bereits
//      bearbeitet » → **IRRÉVERSIBLE**. Une erreur de personne, de mois ou de
//      montant restait acquise : le salarié était coupé, et rien dans
//      l'application ne pouvait le défaire ;
//    · `repository.js#lohnabzugAblehnen` → **IRRÉVERSIBLE + INVISIBLE** :
//      `MeineAnfragen.jsx` filtrait `l.status !== "abgelehnt"`. L'app avait
//      écrit au Mitarbeiter « die Lohnbuchhaltung prüft; du wirst informiert »,
//      puis se taisait. « Un refus qu'on cache au salarié n'est pas un refus,
//      c'est un secret. »
//
//  CE QUI EST CONSTRUIT :
//    ① `lohnabzugStornieren({ id, grund, bearbeiter, rolle })` — rôle de la
//       PAIE (celui qui a tranché, ou plus haut), motif obligatoire, verrou du
//       mois clos, CONTRE-ÉCRITURE (jamais une suppression : une écriture
//       comptable ne disparaît pas), Verlauf n°158, cloche au Mitarbeiter ;
//    ② l'écran du Mitarbeiter montre les QUATRE issues — proposée, retenue,
//       refusée, reprise.
//
//  Portes réelles empruntées : le magasin `kraftstoffRepository` sur MEM/DEMO
//  (einreichen → annehmen → Beleg plus petit = la dette), `abschlussRepository`
//  pour le verrou du mois, `notificationsRepository` pour la cloche,
//  `verlaufListe` pour la trace, et le composant `MeineAnfragen` RENDU.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import MeineAnfragen from "../components/MeineAnfragen.jsx";

const ANNA = { id: "ma-anna", name: "Anna Muster" };
const MONAT = new Date().toISOString().slice(0, 7);
const MOTIF = "Falscher Mitarbeiter — der Abzug gehörte zu einem anderen Konto";

const txt = (n) => (n.titel || "") + " " + (n.text || "");
const beimMa = async () => notificationsRepository.list({ art: "ma", id: ANNA.id });
const saldo = async () => (await kraftstoffRepository.uebersicht(ANNA.id)).saldo;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

/** Le chemin réel jusqu'à la dette : 50 € versés, un Tankbeleg de 40 €. */
async function macheSchuld() {
  const a = await kraftstoffRepository.einreichen({
    maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", betragVorschlag: 50 });
  await kraftstoffRepository.annehmen({
    anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
  const u = await kraftstoffRepository.uebersicht(ANNA.id);
  const tx = u.anfragen.find((x) => x.id === a.id).transaktion;
  await kraftstoffRepository.belegEinreichen({
    maId: ANNA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });
}

/** Dette → proposition → confirmation : l'état IRRÉVERSIBLE de l'audit. */
async function abgezogen() {
  await macheSchuld();
  const v = await kraftstoffRepository.lohnabzugVorschlagen({
    maId: ANNA.id, maName: ANNA.name, monat: MONAT, bearbeiter: "Kraftstoff-Manager" });
  await kraftstoffRepository.lohnabzugBestaetigen({ id: v.id, bearbeiter: "Irina Lohn" });
  return v.id;
}

describe("PORTE — un Lohnabzug confirmé se reprend, par une contre-écriture", () => {
  it("la dette revient EXACTEMENT comme avant, sans effacer la ligne d'origine", async () => {
    const id = await abgezogen();
    expect(await saldo(), "la confirmation avait remis le compte à zéro").toBe(0);

    const r = await kraftstoffRepository.lohnabzugStornieren({
      id, grund: MOTIF, bearbeiter: "Irina Lohn", rolle: "lohn" });

    expect(r.lohnabzug.status).toBe("storniert");
    expect(r.lohnabzug.stornoGrund).toBe(MOTIF);
    expect(r.gegenbewegung.grund,
      "une écriture comptable ne disparaît pas : on écrit sa contre-écriture").toBe("lohnabzug_storno");
    expect(await saldo(), "la différence carburant est de nouveau ouverte : −10,00 €").toBe(-10);

    const liste = await kraftstoffRepository.lohnabzuege(null);
    expect(liste, "la ligne d'origine reste lisible").toHaveLength(1);
    expect(liste[0].betrag, "…avec son montant intact").toBe(10);
  });

  it("SANS DROIT — ni le Kraftstoff-Manager ni la Dispo ne reprennent la paie", async () => {
    const id = await abgezogen();
    for (const rolle of ["kraftstoff", "einsatzleiter", "teamleiter"])
      await expect(kraftstoffRepository.lohnabzugStornieren({
        id, grund: MOTIF, bearbeiter: "X", rolle }))
        .rejects.toThrow(/Nur die Lohnbuchhaltung/);
    expect(await saldo(), "trois refus, zéro écriture").toBe(0);
  });

  it("SANS MOTIF, DEUX FOIS, MOIS CLOS — les trois refus", async () => {
    const id = await abgezogen();

    await expect(kraftstoffRepository.lohnabzugStornieren({
      id, grund: "  ", bearbeiter: "Irina Lohn", rolle: "lohn" }))
      .rejects.toThrow(/Grund ist Pflicht/);

    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Frau Josan", rolle: "master" });
    await expect(kraftstoffRepository.lohnabzugStornieren({
      id, grund: MOTIF, bearbeiter: "Irina Lohn", rolle: "lohn" }),
    "le mois de paie est fermé : la retenue ne se rejoue pas dans le dos de la clôture")
      .rejects.toThrow(new RegExp(MONAT));
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "Korrektur Abzug",
      akteur: "Frau Josan", rolle: "master" });

    await kraftstoffRepository.lohnabzugStornieren({
      id, grund: MOTIF, bearbeiter: "Irina Lohn", rolle: "lohn" });
    await expect(kraftstoffRepository.lohnabzugStornieren({
      id, grund: MOTIF, bearbeiter: "Irina Lohn", rolle: "lohn" }),
    "un storno ne se rejoue pas : la dette serait rétablie deux fois")
      .rejects.toThrow(/bestätigter Lohnabzug/);
    expect(await saldo(), "une seule contre-écriture").toBe(-10);
  });

  it("VERLAUF et CLOCHE — l'homme apprend que la retenue ne vaut plus", async () => {
    const id = await abgezogen();
    await kraftstoffRepository.lohnabzugStornieren({
      id, grund: MOTIF, bearbeiter: "Irina Lohn", rolle: "lohn" });

    const e = (await verlaufListe("kraftstoff")).find((x) => x.aktion === "lohnabzug_storniert");
    expect(e, "n°158 — une décision d'argent laisse sa trace").toBeTruthy();
    expect(e.vorher).toBe("bestaetigt");
    expect(e.nachher).toBe("storniert");
    expect(e.grund).toBe(MOTIF);
    expect(e.details.betrag, "…avec son chiffre : une retenue sans son montant ne se relit pas")
      .toBe("10,00 €");

    const n = (await beimMa()).filter((x) => /zur[üu]ckgenommen/i.test(txt(x)));
    expect(n, "même id que la proposition : l'annonce est remplacée, jamais doublée").toHaveLength(1);
    expect(txt(n[0])).toContain(MOTIF);
  });
});

// ------------------------------------------------------------
//  L'ÉCRAN DU MITARBEITER — les quatre issues, plus aucune cachée
// ------------------------------------------------------------
describe("SCHIRM — ce que le salarié voit de la retenue sur SON salaire", () => {
  /** On rend le VRAI composant avec un cache déjà rempli : ce que l'écran
   *  affiche vient donc du même modèle de lecture que la production. */
  function rendere(lohnabzuege) {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(["kraftstoff", "uebersicht", ANNA.id],
      { anfragen: [], bewegungen: [], saldo: 0, chats: [], lohnabzuege });
    return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
      createElement(MeineAnfragen, { me: ANNA, toast: null })));
  }

  const BASIS = { id: "l1", maId: ANNA.id, betrag: 10, monat: MONAT,
    grund: "Tankbeleg-Differenz" };

  it("LE DÉFAUT — un refus ne se cache plus : le motif est à l'écran", () => {
    const html = rendere([{ ...BASIS, status: "abgelehnt",
      abgelehntGrund: "Der Beleg wurde nachgereicht" }]);
    expect(html, "audit : « IRRÉVERSIBLE + invisible » — MeineAnfragen.jsx filtrait `abgelehnt`")
      .toContain("Der Beleg wurde nachgereicht");
  });

  it("une retenue REPRISE se lit aussi, avec son motif et son auteur", () => {
    const html = rendere([{ ...BASIS, status: "storniert", stornoGrund: MOTIF,
      storniertVon: "Irina Lohn" }]);
    expect(html).toContain(MOTIF);
    expect(html).toContain("Irina Lohn");
  });

  it("les deux issues déjà visibles le restent — rien n'est perdu au passage", () => {
    const bestaetigt = rendere([{ ...BASIS, status: "bestaetigt", bestaetigtVon: "Irina Lohn" }]);
    expect(bestaetigt).toContain("Irina Lohn");
    const offen = rendere([{ ...BASIS, status: "vorgeschlagen" }]);
    expect(offen).toContain("Tankbeleg-Differenz");
  });
});
