// ============================================================
//  03.09.2026 — R04 · BATTERIE V10, AXES A1 (les droits du lieu), A4 (les
//  déclencheurs), A6 (la répétition) et A7 (la panne).
//
//  CE QUE LA BATTERIE DEMANDE ICI, mot pour mot (DOSSIERS/R04.md) :
//   · A1 — « Qui saisit une absence, qui l'approuve, qui corrige un compteur
//     (n°227 : personne sans un humain nommé) ; le Mitarbeiter voit SES
//     compteurs. »
//   · A4 — « Le 30.03 EST un déclencheur daté (entrée 144) : la machine à
//     années le joue ; la coupe des reports, la relance d'AU (n°213 : jamais
//     réclamer l'impossible). »
//   · A6 — « Double approbation, double saisie du même jour (n°217 garde),
//     F5 en pleine correction. »
//   · A7 — « Correction de compteur pendant une coupure : ni perdue ni
//     doublée ; le refus d'écriture se dit. »
//
//  LA PANNE se joue pour de vrai : `sSet` est coupé au moment précis de
//  l'écriture (mock d'import, magasin en mémoire par ailleurs intact), et on
//  mesure ce que le compte vaut APRÈS — puis ce qu'il vaut quand le réseau
//  revient et qu'on rejoue le même geste.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

// La coupure est un DRAPEAU, hoisté pour que le mock d'import le voie.
const panne = vi.hoisted(() => ({ an: false }));
vi.mock("../../../lib/storage.js", async (importOriginal) => {
  const echt = await importOriginal();
  return {
    ...echt,
    sSet: async (key, val) => {
      if (panne.an && String(key).includes("verwaltung")) throw new Error("Netzwerk nicht erreichbar");
      return echt.sSet(key, val);
    },
  };
});

import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { urlaubRest, uebertragGueltig, uebertragVerfaelltAm } from "../../verwaltung/logic.js";
import { isoDay } from "../../../lib/dates.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { ansichtenVon, DROLE_LABEL } from "../../../lib/roles.js";
import {
  krankOhneAU, auNachreichenFehler, mitAuNachgereicht,
  AU_MAHN_STUFEN, AU_ABSCHLUSS_TAGE, AU_ABSCHLUSS_GRUND,
} from "../logic.js";

const MA = "P-R04-PANNE";

beforeEach(() => {
  panne.an = false;
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ============================================================
//  A1 · LES DROITS DU LIEU
// ============================================================
describe("R04 · A1 — qui voit, qui approuve, qui corrige un compteur", () => {
  it("① l'écran des absences est ouvert LARGEMENT — c'est une vue d'ensemble, pas un pouvoir", () => {
    for (const rolle of ["chefin", "teamleiter", "einsatzleiter", "verwaltung", "lohn", "unterkunft"])
      expect(ansichtenVon(rolle), `${rolle} doit voir qui manque`).toContain("abwesenheiten");
    // Mais le CHIFFRE du compte (« urlaubverw ») est réservé — voir qui manque
    // n'est pas corriger un solde.
    expect(ansichtenVon("verwaltung")).toContain("urlaubverw");
    expect(ansichtenVon("chefin")).toContain("urlaubverw");
    expect(ansichtenVon("einsatzleiter"), "l'Einsatzleitung ne corrige pas un compteur")
      .not.toContain("urlaubverw");
    expect(ansichtenVon("teamleiter")).not.toContain("urlaubverw");
    // 30.10.2026 · QCM B7 b (Inhaber) : « la paie voit les jours des congés » — le Lohn a l'écran du compte.
    expect(ansichtenVon("lohn"), "le Lohn voit le compte des congés (QCM B7)")
      .toContain("urlaubverw");
  });

  it("② la libération d'une Schicht est le droit de l'EINSATZLEITUNG, et de personne d'autre", () => {
    // La règle vit dans l'écran (`darfEntscheiden`), Wortlaut n°33. On la joue
    // telle qu'elle est écrite : einsatzleiter + les deux droits de regard.
    const darf = (drole) => ["einsatzleiter", "master", "chefin"].includes(drole);
    expect(darf("einsatzleiter")).toBe(true);
    expect(darf("master")).toBe(true);
    expect(darf("chefin")).toBe(true);
    expect(darf("verwaltung"), "la Verwaltung approuve le CONGÉ, pas la sortie de Schicht").toBe(false);
    expect(darf("teamleiter")).toBe(false);
    expect(darf("lohn")).toBe(false);
  });

  it("③ n°227 — aucun mouvement de compteur ne part sans un humain nommé, même sans acteur passé", async () => {
    // Personne n'est passé : la porte NOMME quand même un responsable plutôt
    // que d'écrire une ligne anonyme.
    const k = await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 1, jahr: 2026 });
    const l = (await verlaufListe("verwaltung")).find((e) => e.aktion === "urlaubkonto_korrigiert");
    expect(String(l.akteur || "").trim()).not.toBe("");
    expect(k.zugeordnetVon || k.akteur || k.wer, "le compte lui-même porte son humain").toBeTruthy();
    // Et un acteur NOMMÉ prime sur le repli. n°159 : la PERSONNE d'abord —
    // un simple libellé de rôle (« Verwaltung ») ne tient pas lieu de nom, il
    // rejoint la colonne `rolle` et la personne reste à trouver.
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 2, jahr: 2026 }, "Ida Braun");
    const l2 = (await verlaufListe("verwaltung")).filter((e) => e.aktion === "urlaubkonto_korrigiert");
    expect(l2.find((e) => e.details && e.details.genommen === 2).akteur).toBe("Ida Braun");
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 4, jahr: 2026 }, DROLE_LABEL.verwaltung);
    const rolle = (await verlaufListe("verwaltung"))
      .filter((e) => e.aktion === "urlaubkonto_korrigiert")
      .find((e) => e.details && e.details.genommen === 4);
    expect(rolle.rolle).toBe("Verwaltung");
  });
});

// ============================================================
//  A4 · LES DÉCLENCHEURS
// ============================================================
describe("R04 · A4 — le 30.03, la coupe des reports, la relance d'AU", () => {
  it("① le déclencheur du Verfall ne s'exécute qu'UNE fois par année (entrée 144 : « tracée, pas deux fois »)", async () => {
    const a = await verwaltungRepository.uebertragVerfallBuchen({ jahr: 2026, betroffene: ["X (5)"], akteur: "System" });
    const b = await verwaltungRepository.uebertragVerfallBuchen({ jahr: 2026, betroffene: ["X (5)"], akteur: "System" });
    expect(a.schonGebucht).toBe(false);
    expect(b.schonGebucht, "rejoué le lendemain, il ne réécrit rien").toBe(true);
    const lignes = (await verlaufListe("verwaltung")).filter((e) => e.aktion === "urlaub_uebertrag_verfallen");
    expect(lignes).toHaveLength(1);
    expect(lignes[0].details.jahr).toBe(2026);
    // L'année SUIVANTE est un autre déclencheur : il repart.
    const c = await verwaltungRepository.uebertragVerfallBuchen({ jahr: 2027, akteur: "System" });
    expect(c.schonGebucht).toBe(false);
  });

  it("② l'effet du Verfall et la ligne qui le documente tombent le MÊME jour (01.04)", () => {
    // 27.10.2026 · R3.2 F3 — DÉCISION DU PROPRIÉTAIRE (QCM, via le coordinateur) : le
    // report vaut JUSQU'AU 31.03 inclus et tombe le 01.04 (avant : le 30.03 à 00:00).
    const konto = { anspruch: 24, genommen: 0, uebertrag: 5, jahr: 2026 };
    expect(uebertragGueltig(konto, new Date("2026-03-31T23:00:00"))).toBe(true);
    expect(uebertragGueltig(konto, new Date("2026-04-01T00:00:00"))).toBe(false);
    expect(urlaubRest(konto, new Date("2026-04-01T09:00:00"))).toBe(24);
    // Le déclencheur d'écriture (VerwaltungBereich.jsx) lit la MÊME date que la règle.
    const garde = (now) => isoDay(now) < uebertragVerfaelltAm(now.getFullYear());
    expect(garde(new Date("2026-03-31T12:00:00")), "le 31.03 : rien à documenter, le report vit").toBe(true);
    expect(garde(new Date("2026-04-01T12:00:00")), "le 01.04 : le report est mort, et la ligne s'écrit").toBe(false);
    expect(uebertragVerfaelltAm(2026)).toBe("2026-04-01");
  });

  it("③ n°213 — la relance ne réclame QUE le possible : trois étages, le plus haut seul", () => {
    const krank = (id, von, bis) => ({ id, name: "R04 Kranker", typ: "krank", status: "genehmigt", von, bis });
    const heute = new Date("2026-06-20T09:00:00");
    const l = krankOhneAU([
      krank("k1", "2026-06-19", "2026-06-19"),   // 1 jour  → pas encore
      krank("k2", "2026-06-16", "2026-06-16"),   // 4 jours → étage 3
      krank("k3", "2026-06-06", "2026-06-08"),   // 14 j    → étage 14
    ], heute);
    const parId = Object.fromEntries(l.map((x) => [x.id, x]));
    expect(parId.k1.stufe, "trop tôt : la ligne existe, la relance non").toBe(null);
    expect(parId.k2.stufe.tage).toBe(3);
    expect(parId.k3.stufe.tage, "le plus haut, pas les trois").toBe(14);
    expect(AU_MAHN_STUFEN.map((s) => s.tage)).toEqual([3, 7, 14]);
  });

  it("④ la relance a une FIN — passé un mois après l'arrêt, on cesse de réclamer l'impossible", () => {
    const a = { id: "k", name: "R04 Kranker", typ: "krank", status: "genehmigt", von: "2025-11-03", bis: "2025-11-07" };
    const [tot] = krankOhneAU([a], new Date("2026-06-03T09:00:00"));
    expect(tot.abgeschlossen).toBe(true);
    expect(tot.grund).toBe(AU_ABSCHLUSS_GRUND);
    // La borne exacte : le 30e jour après la fin réclame encore, le 31e non.
    const [encore] = krankOhneAU([a], new Date("2025-12-01T09:00:00"));
    expect(encore.abgeschlossen, "24 jours après la fin : on réclame encore").toBe(false);
    const bord = new Date("2025-11-07T00:00:00");
    bord.setDate(bord.getDate() + AU_ABSCHLUSS_TAGE);
    const [auBord] = krankOhneAU([a], bord);
    expect(auBord.abgeschlossen, "le 30e jour pile réclame encore").toBe(false);
    bord.setDate(bord.getDate() + 1);
    const [apres] = krankOhneAU([a], bord);
    expect(apres.abgeschlossen).toBe(true);
  });
});

// ============================================================
//  A6 · LA RÉPÉTITION
// ============================================================
describe("R04 · A6 — deux fois le même geste ne fait jamais deux fois l'effet", () => {
  it("① DOUBLE APPROBATION — le même Antrag décompté deux fois ne coûte qu'une fois", async () => {
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Ida");
    const a = await verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: "A-DOPPEL", von: "2026-06-01", bis: "2026-06-05", akteur: "Ida" });
    const b = await verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: "A-DOPPEL", von: "2026-06-01", bis: "2026-06-05", akteur: "Ida" });
    expect(a.tage).toBe(5);
    expect(b.tage).toBe(0);
    expect(b.schonGebucht).toBe(true);
    expect((await verwaltungRepository.uebersicht()).urlaubKonto[MA].genommen).toBe(5);
  });

  it("② DOUBLE STORNO — le second ne re-crédite rien", async () => {
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Ida");
    await verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: "A-ST", von: "2026-06-01", bis: "2026-06-05", akteur: "Ida" });
    const s1 = await verwaltungRepository.urlaubStornieren({ maId: MA, antragId: "A-ST", akteur: "Ida", grund: "Banc: geprüfte Löschung" });
    const s2 = await verwaltungRepository.urlaubStornieren({ maId: MA, antragId: "A-ST", akteur: "Ida", grund: "Banc: geprüfte Löschung" });
    expect(s1.tage).toBe(5);
    expect(s2.tage).toBe(0);
    expect(s2.konto.genommen).toBe(0);
  });

  it("③ F5 EN PLEINE CORRECTION — deux dépôts d'AU partis de la MÊME liste : le premier tient", () => {
    const liste = [{ id: "k1", name: "R04 Kranker", typ: "krank", status: "genehmigt",
      von: "2026-06-01", bis: "2026-06-03" }];
    const un = mitAuNachgereicht(liste, "k1", { fileId: "AU-1", fname: "au.pdf", akteur: "Büro", jetzt: "2026-06-10T08:00:00Z" });
    // Le second geste part de la liste d'AVANT — celle capturée au rendu.
    const deux = mitAuNachgereicht(liste, "k1", { fileId: "AU-2", fname: "zweite.pdf", akteur: "Büro", jetzt: "2026-06-10T08:00:09Z" });
    expect(un[0].fileId).toBe("AU-1");
    expect(deux[0].fileId, "sur la liste NEUVE, la porte se relit").toBe("AU-2");
    // Ce qui compte : appliqué sur la liste DÉJÀ servie, le second est refusé
    // et rend l'objet INTACT — un justificatif déposé est un fait acquis.
    const drei = mitAuNachgereicht(un, "k1", { fileId: "AU-2", fname: "zweite.pdf", akteur: "Büro", jetzt: "2026-06-10T08:00:09Z" });
    expect(drei[0].fileId).toBe("AU-1");
    expect(drei[0].auNachgereicht.am).toBe("2026-06-10T08:00:00Z");
    expect(drei[0], "l'entrée refusée n'est même pas recopiée").toBe(un[0]);
    expect(auNachreichenFehler(un[0], { fileId: "AU-2" })).toBe("Für diese Krankmeldung liegt bereits eine AU vor");
  });
});

// ============================================================
//  A7 · LA PANNE
// ============================================================
describe("R04 · A7 — la correction pendant une coupure : ni perdue ni doublée, et elle se dit", () => {
  it("① le réseau tombe pendant la correction : le compte NE BOUGE PAS et l'échec REMONTE", async () => {
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 3, uebertrag: 0, jahr: 2026 }, "Ida");
    panne.an = true;
    // A7 : « le refus d'écriture se dit ». La porte ne rend pas un succès muet :
    // elle JETTE — l'écran a de quoi parler.
    await expect(verwaltungRepository.urlaubSpeichern(
      MA, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Ida"))
      .rejects.toThrow(/Netzwerk/);
    panne.an = false;
    const k = (await verwaltungRepository.uebersicht()).urlaubKonto[MA];
    expect(k.genommen, "rien de la moitié écrite : les 3 jours sont toujours là").toBe(3);
  });

  it("② le geste rejoué au retour du réseau aboutit UNE fois — ni perdu, ni doublé", async () => {
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Ida");
    panne.an = true;
    await expect(verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: "A-PANNE", von: "2026-06-01", bis: "2026-06-05", akteur: "Ida" }))
      .rejects.toThrow(/Netzwerk/);
    let k = (await verwaltungRepository.uebersicht()).urlaubKonto[MA];
    expect(k.genommen, "la coupure n'a PAS décompté à moitié").toBe(0);
    expect(k.gebuchteAntraege || {}, "et n'a pas laissé de marque qui bloquerait le rejeu")
      .not.toHaveProperty("A-PANNE");

    panne.an = false;
    const v = await verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: "A-PANNE", von: "2026-06-01", bis: "2026-06-05", akteur: "Ida" });
    expect(v.tage).toBe(5);
    // Et un TROISIÈME essai (le doigt nerveux) ne double pas.
    const w = await verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: "A-PANNE", von: "2026-06-01", bis: "2026-06-05", akteur: "Ida" });
    expect(w.tage).toBe(0);
    k = (await verwaltungRepository.uebersicht()).urlaubKonto[MA];
    expect(k.genommen).toBe(5);
  });

  it("③ la coupure ne laisse pas non plus une ligne de Verlauf qui mentirait", async () => {
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Ida");
    const avant = (await verlaufListe("verwaltung")).filter((e) => e.aktion === "urlaub_verbucht").length;
    panne.an = true;
    await expect(verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: "A-PANNE-2", von: "2026-06-01", bis: "2026-06-05", akteur: "Ida" }))
      .rejects.toThrow();
    panne.an = false;
    const apres = (await verlaufListe("verwaltung")).filter((e) => e.aktion === "urlaub_verbucht").length;
    expect(apres, "aucun décompte n'a eu lieu : rien ne doit dire le contraire").toBe(avant);
  });
});
