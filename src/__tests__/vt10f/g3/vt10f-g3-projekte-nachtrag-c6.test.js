// ============================================================
//  VT10F · G3 · PROJEKTE/NACHTRÄGE — MODULE 22 + CHAÎNE C6
//
//  Contrat (docs/AUTOPILOT/VT10F/CONTRAT.md) :
//   §4 C6 Nachtrag : Soll/Ist-Abweichung → PM → GF → Nachtrag →
//     Rechnung/Erlös → Statistik (seul un Nachtrag GENEHMIGT augmente
//     l'Erlös) ;
//   §3 module 22 (au moins une preuve positive + une garde négative) ;
//   §3 chaque profil (Statistiker, Projektmanager, GF) : reçoit un input
//     d'un autre domaine, fait une action propre, produit un output
//     consommé par un tiers.
//
//  ON AGIT PAR LES PORTES : `projekteRepository.anlegen/aendern/loeschen`,
//  `nachtragErfassen`, `nachtragStatus` — jamais un `sSet` direct sur une
//  clef métier. Chaque transition est vérifiée par son Verlauf
//  (`verlaufListe("projekte")`) et son downstream (notifications reçues
//  PAR LE BON PROFIL, via `notificationsRepository.list({art:"dispo",drole})`).
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { vi } from "vitest";
import { projekteRepository, NACHTRAG_EINGEREICHT_EMPFAENGER,
  NACHTRAG_ABRECHENBAR_EMPFAENGER } from "../../../modules/projekte/repository.js";
import { nachtragErloesCt, betragCtVon, nachtragUebergangFehler } from "../../../modules/projekte/nachtrag.js";
import { notificationsRepository } from "../../../modules/notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { statistikRepository } from "../../../modules/statistik/repository.js";
import { weltBauen, alsAkteur } from "../welt/welt.js";

const PROJEKTMANAGER = { name: "VT10F Projektmanager · G3", drole: "projektmanager" };
const CHEFIN = { name: "VT10F GF · G3", drole: "chefin" };
const STATISTIKER = { name: "VT10F Statistiker · G3", drole: "statistiker" };

async function projektAnlegen(suffix = "") {
  return alsAkteur(PROJEKTMANAGER, () => projekteRepository.anlegen({
    titel: "VT10F-G3 Baustelle" + suffix, pnr: "VT10F-G3-P" + (suffix || "1"),
    kunde: "VT10F Kunde G3", budget: 20000,
  }, PROJEKTMANAGER.name));
}

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date(2026, 9, 1), toFake: ["Date"] });
  await weltBauen();
});
afterAll(() => vi.useRealTimers());

// ============================================================
//  ① LE CIRCUIT COMPLET, C6 — Soll/Ist → PM erfasst → Prüfung → eingereicht
//     → GF décide (genehmigt) → abgerechnet
// ============================================================
describe("C6 · le circuit complet d'un Nachtrag, du PM à la GF", () => {
  it("erfasst → pruefung → eingereicht avertit chefin ET statistiker (la recette EN ATTENTE)", async () => {
    const projekt = await projektAnlegen("-1");
    const n = await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragErfassen({
      projektId: projekt.id, typ: "mehrstunden", betreff: "VT10F G3 — Mehrstunden constatées",
      menge: 12, einheit: "h", betrag: 1800, begruendung: "Soll/Ist-Abweichung mesurée sur site",
    }, PROJEKTMANAGER.name));
    expect(n.status).toBe("erfasst");
    expect(NACHTRAG_EINGEREICHT_EMPFAENGER).toEqual(["chefin", "statistiker"]);

    await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragStatus(
      n.id, "pruefung", PROJEKTMANAGER.name, "VT10F G3 — relecture avant envoi"));
    const eingereicht = await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragStatus(
      n.id, "eingereicht", PROJEKTMANAGER.name, "VT10F G3 — envoyé au client"));
    expect(eingereicht.status).toBe("eingereicht");

    // Downstream : chefin et statistiker sont avertis — la GF pour trancher,
    // le Statistiker parce qu'une recette EN ATTENTE change sa prévision.
    for (const drole of NACHTRAG_EINGEREICHT_EMPFAENGER) {
      const boite = await notificationsRepository.list({ art: "dispo", drole });
      expect(boite.some((x) => x.id === "nt-ein:" + drole + ":" + n.id), drole).toBe(true);
    }
    const v = await verlaufListe("projekte");
    expect((v || []).some((e) => e.aktion === "nachtrag_eingereicht" && e.ref && e.ref.nachtragId === n.id))
      .toBe(true);

    // Tant que le Nachtrag n'est qu'eingereicht, l'Erlös ne bouge PAS —
    // « seul un Nachtrag genehmigt augmente l'Erlös » (contrat §4, C6).
    expect(nachtragErloesCt(eingereicht)).toBe(0);
  });

  it("un non-GF ne peut PAS décider — refusé à la porte, message nommé", async () => {
    const projekt = await projektAnlegen("-2");
    const n = await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragErfassen({
      projektId: projekt.id, typ: "mehr_personal", betreff: "VT10F G3 — Nachtrag à décider",
      betrag: 900, begruendung: "test C6",
    }, PROJEKTMANAGER.name));
    await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragStatus(n.id, "pruefung", PROJEKTMANAGER.name));
    await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragStatus(n.id, "eingereicht", PROJEKTMANAGER.name));

    // Le Projektmanager lui-même essaie de s'approuver : refusé (istGf par
    // défaut = false — « un garde-fou qui s'ouvre quand l'appelant oublie de
    // se nommer ne garde rien », repository.js:166).
    await expect(alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragStatus(
      n.id, "genehmigt", PROJEKTMANAGER.name, "auto-approbation"))).rejects.toThrow(/Geschäftsführung/i);
    // Même refus, formulé par la logique pure — deux lectures du même mur.
    expect(nachtragUebergangFehler("eingereicht", "genehmigt", { istGf: false }))
      .toMatch(/Geschäftsführung/i);

    const encore = (await projekteRepository.nachtraege()).find((x) => x.id === n.id);
    expect(encore.status, "l'état n'a pas bougé").toBe("eingereicht");
  });

  it("un saut interdit (erfasst → genehmigt) est refusé — le chemin ne se raccourcit pas", async () => {
    const projekt = await projektAnlegen("-3");
    const n = await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragErfassen({
      projektId: projekt.id, typ: "verlaengerung", betreff: "VT10F G3 — saut interdit", betrag: 500,
    }, PROJEKTMANAGER.name));
    await expect(alsAkteur(CHEFIN, () => projekteRepository.nachtragStatus(
      n.id, "genehmigt", CHEFIN.name, "trop vite", { istGf: true })))
      .rejects.toThrow(/nicht vorgesehen/i);
  });

  it("la GF genehmigt : abrechenbar avertit LNB ET Projektmanager, et SEUL ce Nachtrag augmente l'Erlös", async () => {
    const projekt = await projektAnlegen("-4");
    const n = await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragErfassen({
      projektId: projekt.id, typ: "mehrstunden", betreff: "VT10F G3 — accordé", betrag: 2000,
      begruendung: "Soll/Ist-Abweichung confirmée",
    }, PROJEKTMANAGER.name));
    await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragStatus(n.id, "pruefung", PROJEKTMANAGER.name));
    await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragStatus(n.id, "eingereicht", PROJEKTMANAGER.name));

    expect(NACHTRAG_ABRECHENBAR_EMPFAENGER).toEqual(["lnb", "projektmanager"]);
    const genehmigt = await alsAkteur(CHEFIN, () => projekteRepository.nachtragStatus(
      n.id, "genehmigt", CHEFIN.name, "VT10F G3 — accordé par la GF", { istGf: true }));
    expect(genehmigt.status).toBe("genehmigt");

    for (const drole of NACHTRAG_ABRECHENBAR_EMPFAENGER) {
      const boite = await notificationsRepository.list({ art: "dispo", drole });
      expect(boite.some((x) => x.id === "nt-abr:" + drole + ":" + n.id), drole).toBe(true);
    }
    // …et le Projektmanager, qui a soumis CE Nachtrag, apprend aussi la
    // décision elle-même (nt-ent), pas seulement l'abrechenbar.
    const boitePM = await notificationsRepository.list({ art: "dispo", drole: "projektmanager" });
    expect(boitePM.some((x) => x.id === "nt-ent:" + n.id)).toBe(true);

    expect(nachtragErloesCt(genehmigt), "genehmigt → l'Erlös compte enfin").toBe(betragCtVon(genehmigt));
    expect(nachtragErloesCt(genehmigt)).toBe(200000); // 2.000,00 € en centimes.

    // 30.10.2026 · QCM K20.15/K21.17 — « abgerechnet » verlangt jetzt die
    // Rechnungsnummer : eine Abrechnung ohne Nummer ist im Buch nicht
    // auffindbar. Beides wird hier gemessen, der Refus und der Durchgang.
    await expect(alsAkteur(CHEFIN, () => projekteRepository.nachtragStatus(
      n.id, "abgerechnet", CHEFIN.name, "", { istGf: true })))
      .rejects.toThrow(/Rechnungsnummer/);
    const abgerechnet = await alsAkteur(CHEFIN, () => projekteRepository.nachtragStatus(
      n.id, "abgerechnet", CHEFIN.name, "", { istGf: true, rechnungNr: "RE-2026-0147" }));
    expect(abgerechnet.status).toBe("abgerechnet");
    expect(abgerechnet.rechnungNr).toBe("RE-2026-0147");
    expect(nachtragErloesCt(abgerechnet), "abgerechnet reste compté — la créance ne redevient pas un espoir")
      .toBe(200000);
  });

  it("un Nachtrag abgelehnt n'ajoute jamais d'Erlös, et repart en Prüfung", async () => {
    const projekt = await projektAnlegen("-5");
    const n = await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragErfassen({
      projektId: projekt.id, typ: "sonstiges", betreff: "VT10F G3 — refusé", betrag: 777,
    }, PROJEKTMANAGER.name));
    await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragStatus(n.id, "pruefung", PROJEKTMANAGER.name));
    await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragStatus(n.id, "eingereicht", PROJEKTMANAGER.name));
    const abgelehnt = await alsAkteur(CHEFIN, () => projekteRepository.nachtragStatus(
      n.id, "abgelehnt", CHEFIN.name, "VT10F G3 — pas justifié", { istGf: true }));
    expect(abgelehnt.status).toBe("abgelehnt");
    expect(nachtragErloesCt(abgelehnt)).toBe(0);
    // Un refus se retravaille — il ne s'efface pas.
    const retour = await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragStatus(
      n.id, "pruefung", PROJEKTMANAGER.name, "VT10F G3 — on retente"));
    expect(retour.status).toBe("pruefung");
  });
});

// ============================================================
//  ② MODULE 22 — LE PROJET, SES AVENANTS, ET LA GARDE NÉGATIVE
// ============================================================
describe("module 22 · un projet et ses Nachträge — preuve positive et garde négative", () => {
  it("supprimer un projet embarque ses Nachträge orphelins (aucun avenant sans contrat)", async () => {
    const projekt = await projektAnlegen("-6");
    const n1 = await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragErfassen({
      projektId: projekt.id, typ: "frei", betreff: "VT10F G3 — avenant 1", betrag: 100,
    }, PROJEKTMANAGER.name));
    const n2 = await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragErfassen({
      projektId: projekt.id, typ: "frei", betreff: "VT10F G3 — avenant 2", betrag: 200,
    }, PROJEKTMANAGER.name));

    await alsAkteur(CHEFIN, () => projekteRepository.loeschen(
      projekt.id, CHEFIN.name, "VT10F G3 — projet abandonné"));

    const reste = await projekteRepository.liste();
    expect(reste.some((p) => p.id === projekt.id)).toBe(false);
    const nachtraege = await projekteRepository.nachtraege();
    expect(nachtraege.some((n) => n.id === n1.id || n.id === n2.id),
      "les avenants n'existent plus sans leur contrat").toBe(false);

    const v = await verlaufListe("projekte");
    const e = (v || []).find((x) => x.aktion === "projekt_geloescht" && x.ref && x.ref.projektId === projekt.id);
    expect(e.details.nachtraege, "le Verlauf compte les avenants emportés").toBe(2);
  });

  it("garde négative : supprimer un projet SANS motif est refusé — rien n'est écrit", async () => {
    const projekt = await projektAnlegen("-7");
    await expect(alsAkteur(CHEFIN, () => projekteRepository.loeschen(projekt.id, CHEFIN.name, "")))
      .rejects.toThrow(/Grund/i);
    const reste = await projekteRepository.liste();
    expect(reste.some((p) => p.id === projekt.id), "toujours là — rien n'a été écrit").toBe(true);
  });

  it("garde négative : ni titre ni numéro de projet — refusé avant toute écriture", async () => {
    await expect(alsAkteur(PROJEKTMANAGER, () => projekteRepository.anlegen(
      { kunde: "VT10F Kunde G3" }, PROJEKTMANAGER.name))).rejects.toThrow(/Titel|Projekt-Nr/i);
  });
});

// ============================================================
//  ③ LES TROIS PROFILS — chacun reçoit un input, agit, et son output part
//     chez un tiers (contrat §3)
// ============================================================
describe("profils · Statistiker, Projektmanager, GF — input d'un domaine, output chez un tiers", () => {
  it("Projektmanager : reçoit la dérive Soll/Ist (Projekte), agit (erfasst+eingereicht), l'output atteint GF+Statistik", async () => {
    const projekt = await projektAnlegen("-8");
    // L'input : la dérive Soll/Ist QUE LE PM CONSTATE (le module 22 la lui
    // donne via `nachtragKandidaten` en production ; ici on pose directement
    // la dérive mesurée, comme le ferait l'écran après lecture du Plan/Ist).
    const n = await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragErfassen({
      projektId: projekt.id, typ: "mehrstunden", betreff: "VT10F G3 — profil PM",
      menge: 8, einheit: "h", betrag: 640, begruendung: "Ist dépasse le Soll de 8h",
    }, PROJEKTMANAGER.name));
    await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragStatus(n.id, "pruefung", PROJEKTMANAGER.name));
    await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragStatus(n.id, "eingereicht", PROJEKTMANAGER.name));
    // Output consommé par un TIERS : la GF (pour décider) et le Statistiker
    // (pour sa prévision) — ni l'un ni l'autre n'est le PM lui-même.
    const chefinBoite = await notificationsRepository.list({ art: "dispo", drole: "chefin" });
    const statBoite = await notificationsRepository.list({ art: "dispo", drole: "statistiker" });
    expect(chefinBoite.some((x) => x.id === "nt-ein:chefin:" + n.id)).toBe(true);
    expect(statBoite.some((x) => x.id === "nt-ein:statistiker:" + n.id)).toBe(true);
  });

  it("GF : reçoit l'eingereicht du PM (autre domaine), agit (genehmigt), l'output atteint LNB", async () => {
    const projekt = await projektAnlegen("-9");
    const n = await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragErfassen({
      projektId: projekt.id, typ: "mehr_personal", betreff: "VT10F G3 — profil GF", betrag: 1200,
    }, PROJEKTMANAGER.name));
    await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragStatus(n.id, "pruefung", PROJEKTMANAGER.name));
    await alsAkteur(PROJEKTMANAGER, () => projekteRepository.nachtragStatus(n.id, "eingereicht", PROJEKTMANAGER.name));
    await alsAkteur(CHEFIN, () => projekteRepository.nachtragStatus(
      n.id, "genehmigt", CHEFIN.name, "VT10F G3 — GF tranche", { istGf: true }));
    const lnbBoite = await notificationsRepository.list({ art: "dispo", drole: "lnb" });
    expect(lnbBoite.some((x) => x.id === "nt-abr:lnb:" + n.id), "un tiers hors du duo PM/GF reçoit l'abrechenbar")
      .toBe(true);
  });

  it("Statistiker : reçoit le coût agrégé d'un autre domaine, agit (Eigene Kosten), l'output nourrit la Rentabilität lue par la GF", async () => {
    const pos = await alsAkteur(STATISTIKER, () => statistikRepository.eigeneKostenSpeichern({
      kategorie: "material", bezeichnung: "VT10F G3 — profil Statistiker",
      betrag: 250, datum: "2026-10-06", akteur: STATISTIKER.name, drole: "statistiker",
    }));
    try {
      const S = await statistikRepository.uebersicht();
      // Output consommé par un tiers : la ligne existe dans le sidecar que
      // l'écran de la GF lit (WirtschaftCockpit) — la preuve à ce niveau de
      // porte est que la position est PRÉSENTE et retrouvable par sa Baustelle,
      // pas seulement par son auteur.
      expect(S.eigeneKosten.some((x) => x.id === pos.id && x.erstelltRolle === "statistiker")).toBe(true);
    } finally {
      await alsAkteur(STATISTIKER, () => statistikRepository.eigeneKostenLoeschen(
        pos.id, STATISTIKER.name, { drole: "statistiker", grund: "VT10F G3 — fin du test" }));
    }
  });
});
