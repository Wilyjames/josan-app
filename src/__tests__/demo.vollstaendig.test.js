// ============================================================
//  LA DÉMO EST COMPLÈTE — Wortlaut 92 (« je veux une version demo qui
//  respecte toutes les fontionalité de l app ») et 94 (« même dans la
//  demo les notification ne fonctionne pas »).
//
//  Ce fichier garde les DEUX promesses :
//   A · chaque module seedé a vraiment des données (aucun écran vide) ;
//   B · LA CLOCHE : le seed écrit les notifications dans le sidecar KV —
//       la cause du trou était que la démo chargée depuis un compte réel
//       lit le KV (state:notifv2), qui n'était jamais rempli. Chaque
//       profil ET chaque Mitarbeiter doit trouver sa cloche pleine.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../lib/storage.js";
import {
  seedeDemoNotifications, KV_NOTIF_V2_KEY, KV_STATUS_KEY, _resetDemo,
} from "../modules/notifications/repository.js";
import { wirdGeliefert } from "../modules/notifications/logic.js";
import { seedeDemoLohn } from "../modules/lohn/repository.js";
import { seedeDemoBuero, BUERO_KEY } from "../modules/lohn/buero.js";
import { LOHN_KLAERUNG_KEY } from "../modules/lohn/klaerung.js";
import { seedeDemoLnKlaerung, KLAERUNG_KEY } from "../modules/ln/klaerung.js";
import { seedeDemoUnterkunft } from "../modules/unterkunft/repository.js";
import { seedeDemoFahrgemeinschaft } from "../modules/fahrgemeinschaft/repository.js";
import { unterkunftRepository } from "../modules/unterkunft/repository.js";
import { fahrgemeinschaftRepository } from "../modules/fahrgemeinschaft/repository.js";
import { lohnKlaerungRepository } from "../modules/lohn/klaerung.js";
import { klaerungRepository } from "../modules/ln/klaerung.js";

const DISPO_ROLLEN = ["einsatzleiter", "lohn", "lnb", "kraftstoff", "material", "verwaltung", "teamleiter", "chefin", "master"];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A · LA CLOCHE DE LA DÉMO (n°94)
// ============================================================
describe("A · la cloche de la démo — le trou du n°94", () => {
  it("A1 · le seed ÉCRIT les notifications dans le sidecar KV (state:notifv2)", async () => {
    expect(await sGet(KV_NOTIF_V2_KEY, [])).toHaveLength(0); // avant : vide — le trou
    await seedeDemoNotifications();
    const v2 = await sGet(KV_NOTIF_V2_KEY, []);
    expect(v2.length).toBeGreaterThanOrEqual(12);
    expect(v2.every((n) => n.id && n.an && n.titel)).toBe(true);
  });

  it("A2 · CHAQUE profil Dispo trouve au moins une notification qui le concerne", async () => {
    await seedeDemoNotifications();
    const v2 = await sGet(KV_NOTIF_V2_KEY, []);
    for (const drole of DISPO_ROLLEN) {
      const meine = v2.filter((n) => wirdGeliefert(n, { art: "dispo", drole }));
      expect(meine.length, `Cloche vide pour ${drole}`).toBeGreaterThan(0);
    }
  });

  it("A3 · le ROUTAGE STRICT tient : le domaine d'un profil n'atteint pas les autres", async () => {
    await seedeDemoNotifications();
    const v2 = await sGet(KV_NOTIF_V2_KEY, []);
    const nurFuer = (drole) => v2.filter((n) => n.an === "dispo:" + drole).map((n) => n.id);
    const geliefertAn = (drole) => v2.filter((n) => wirdGeliefert(n, { art: "dispo", drole })).map((n) => n.id);
    for (const [drole, fremd] of [["lnb", "kraftstoff"], ["kraftstoff", "lohn"], ["material", "lnb"]]) {
      for (const id of nurFuer(drole)) expect(geliefertAn(fremd), `${id} a fuité vers ${fremd}`).not.toContain(id);
    }
  });

  it("A4 · le MITARBEITER a sa cloche : les notifs 'ma:*' plus les siennes", async () => {
    await seedeDemoNotifications();
    const v2 = await sGet(KV_NOTIF_V2_KEY, []);
    const meine = v2.filter((n) => wirdGeliefert(n, { art: "ma", id: "daniel-hebinger" }));
    expect(meine.length).toBeGreaterThanOrEqual(4);
    expect(meine.some((n) => n.an === "ma:*")).toBe(true);
    expect(meine.some((n) => n.an === "ma:daniel-hebinger")).toBe(true);
  });

  it("A5 · un AUTRE Mitarbeiter ne reçoit PAS les affaires de Daniel", async () => {
    await seedeDemoNotifications();
    const v2 = await sGet(KV_NOTIF_V2_KEY, []);
    const fremd = v2.filter((n) => wirdGeliefert(n, { art: "ma", id: "franck-nami" }));
    expect(fremd.length).toBeGreaterThan(0);              // il a bien les 'ma:*'
    expect(fremd.every((n) => n.an !== "ma:daniel-hebinger")).toBe(true);
  });

  it("A6 · la démo a de quoi TRAVAILLER : des notifs à traiter, pas que des infos", async () => {
    await seedeDemoNotifications();
    const v2 = await sGet(KV_NOTIF_V2_KEY, []);
    expect(v2.some((n) => n.prioritaet === "kritisch" && !n.bestaetigt_am)).toBe(true);
    expect(v2.some((n) => n.prioritaet === "wichtig" && !n.gelesen_am)).toBe(true);
    expect(v2.some((n) => n.deadline)).toBe(true);
  });

  it("A7 · le statut lu/accusé repart à ZÉRO — un ancien « lu » ne masque pas le seed", async () => {
    await seedeDemoNotifications();
    expect(await sGet(KV_STATUS_KEY, { x: 1 })).toEqual({});
  });

  it("A8 · re-seeder la démo ne DUPLIQUE rien (les ids restent uniques)", async () => {
    await seedeDemoNotifications();
    await seedeDemoNotifications();
    const v2 = await sGet(KV_NOTIF_V2_KEY, []);
    expect(new Set(v2.map((n) => n.id)).size).toBe(v2.length);
  });
});

// ============================================================
//  B · LES MODULES QUI ÉTAIENT VIDES (n°92)
// ============================================================
describe("B · les modules seedés — plus aucun écran vide", () => {
  it("B1 · Lohn-Klärung : les trois moments du circuit sont là", async () => {
    await seedeDemoLohn();
    const faelle = await lohnKlaerungRepository.liste();
    expect(faelle).toHaveLength(3);
    expect(faelle.map((f) => f.status)).toEqual(
      expect.arrayContaining(["Frage gesendet", "Antwort erhalten", "für Lohn freigegeben"]));
    // la question EN ROUTE est celle que l'Einsatzleitung voit sur son board
    expect(faelle.find((f) => f.status === "Frage gesendet").frage).toBeTruthy();
    expect(await sGet(LOHN_KLAERUNG_KEY, [])).toHaveLength(3);
  });

  it("B2 · LN-Klärung : une ouverte (à répondre) + une close (l'historique)", async () => {
    await seedeDemoLnKlaerung("03.08-09.08");
    const liste = await klaerungRepository.liste();
    expect(liste).toHaveLength(2);
    expect(liste.filter((k) => k.status === "offen")).toHaveLength(1);
    expect(liste.find((k) => k.status === "offen").frage).toBeTruthy();
    expect(await sGet(KLAERUNG_KEY, [])).toHaveLength(2);
  });

  it("B3 · Unterkunft : logements, occupations et un paiement", async () => {
    await seedeDemoUnterkunft();
    const uk = await unterkunftRepository.liste();
    expect(uk).toHaveLength(2);
    const belegt = uk.find((u) => (u.belegungen || []).length);
    expect(belegt.belegungen.some((b) => !b.bis), "une occupation EN COURS").toBe(true);
    expect(belegt.zahlungen.length).toBeGreaterThan(0);
  });

  it("B4 · Fahrgemeinschaft : des trajets avec conducteur, places et passagers", async () => {
    await seedeDemoFahrgemeinschaft();
    const f = await fahrgemeinschaftRepository.liste();
    expect(f).toHaveLength(2);
    expect(f.every((x) => x.fahrerName && x.plaetze > 0 && x.zielOrt)).toBe(true);
    expect(f.some((x) => (x.mitfahrer || []).length > 0)).toBe(true);
  });

  it("B5 · Büro : des jours validés (ils remontent au Nachweis) et un jour ouvert", async () => {
    await seedeDemoBuero();
    const tage = await sGet(BUERO_KEY, []);
    expect(tage).toHaveLength(3);
    expect(tage.filter((e) => e.geprueft)).toHaveLength(2);
    expect(tage.filter((e) => !e.geprueft)).toHaveLength(1);
    expect(tage.every((e) => e.datum && e.stunden > 0)).toBe(true);
  });

  it("B6 · un seed rejoué ne double RIEN (idempotence du banc)", async () => {
    await seedeDemoUnterkunft();
    await seedeDemoUnterkunft();
    await seedeDemoFahrgemeinschaft();
    await seedeDemoFahrgemeinschaft();
    expect(await unterkunftRepository.liste()).toHaveLength(2);
    expect(await fahrgemeinschaftRepository.liste()).toHaveLength(2);
  });
});
