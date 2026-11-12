// ============================================================
//  03.09.2026 · SPUR / notifications — LA CLOCHE ÉCRIVAIT SANS RIEN DIRE.
//
//  CE QUI L'A FAIT NAÎTRE. La garde n°158 (src/__tests__/n158-kein-akt-ohne-
//  spur.test.js) nommait HUIT écritures muettes pour ce module dans sa dette
//  connue : `sendeAlle`, `_setStatus`, `_setStatusErstmals`,
//  `markAlleGelesen`, `erinnern`, `zurueckziehen`, `sende`,
//  `zurueckziehenAlle`. Les deux retraits ont reçu leur ligne ce matin (banc
//  SPUR A10) ; les deux helpers privés sont EXCLUS PAR Q8, et pour toujours.
//  Restaient QUATRE gestes qui écrivaient `state:notifv2` ou
//  `state:notifstatus` sans un mot au Verlauf :
//
//    sende             — une sentinelle affirme « il y a quelque chose à
//                        faire » et personne ne peut relire quand.
//    sendeAlle         — le même acte, en lot (les Anschläge, les Wächter).
//    markAlleGelesen   — un clic éteint le badge de TOUT ce qui restait,
//                        y compris ce que personne n'a ouvert.
//    erinnern          — quelqu'un repousse une échéance de trois heures,
//                        puis de trois heures, puis de trois heures.
//
//  RÉFÉRENCE : le cahier §1 cité par lib/verlauf.js — « chaque opération doit
//  apparaître dans un Verlauf clair avec : date complète ; heure ;
//  utilisateur ayant effectué l'action ; ancien et nouveau statut ; motif
//  lorsqu'il est obligatoire ». Jamais l'implémentation.
//
//  CE QUI EST MESURÉ : le backend KV réel (`_kvBackend`, exporté « pour le
//  banc : c'est CE chemin qui tourne en production »), sur un stockage
//  mémoire vide, relu par le VRAI lecteur de l'écran Verlauf
//  (`verlaufListe`). Aucun mock, aucun écran supposé.
//
//  CE QUI N'EST PAS TRACÉ, ET POURQUOI — les deux règles négatives sont
//  gardées ici au même titre que les quatre positives, sinon la prochaine
//  main les effacerait par excès de zèle :
//    · `markGelesen` / `_setStatusErstmals` (Q8) : lire n'est pas décider.
//    · une réémission À L'IDENTIQUE : elle n'écrit rien, elle ne dit rien.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { _kvBackend, KV_NOTIF_V2_KEY, _resetDemo } from "../repository.js";

const WHO = { art: "ma", id: "dorian-hellmann" };
const AN = "ma:dorian-hellmann";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); // le chemin KV : celui qui tourne en production
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
  _resetDemo && _resetDemo();
});

/** La forme canonique exigée par le cahier §1, mot pour mot celle du n°158. */
function formGeprueft(e, aktion) {
  expect(e, `aucune entrée « ${aktion} »`).toBeTruthy();
  expect(e.domaene).toBe("notifications");
  expect(e.aktion).toBe(aktion);
  expect(e.ts, "sans horodatage").toMatch(/^\d{4}-\d{2}-\d{2}T/);
  expect(e.akteur, "sans auteur").toBe("le propriétaire");
  expect(e.rolle, "sans rôle — le cahier exige utilisateur ET rôle").toBe("Administrator");
  expect(e.ref, "sans référence d'objet").toBeTruthy();
}

// ------------------------------------------------------------
//  sende — l'émission est l'affirmation symétrique du retrait.
// ------------------------------------------------------------
describe("SPUR · notifications.sende — émettre une cloche laisse sa ligne", () => {
  it("un avis NEUF s'écrit au Verlauf, avec son type, son destinataire et sa priorité", async () => {
    const neu = await _kvBackend.sende({ id: "spur-s1", an: AN, typ: "tankbeleg_fehlt",
      prioritaet: "wichtig", titel: "Tankbeleg fehlt", text: "Transaktion vom Montag ohne Beleg." });
    const log = await verlaufListe("notifications");
    const e = log.find((x) => x.aktion === "notification_gesendet");
    formGeprueft(e, "notification_gesendet");
    expect(e.ref).toBe(neu.id);
    expect(e.vorher, "un avis neuf n'a pas d'« avant »").toBeNull();
    expect(e.nachher).toBe("Tankbeleg fehlt");
    expect(e.details.typ).toBe("tankbeleg_fehlt");
    expect(e.details.an, "le cahier §1 veut savoir à QUI l'app a parlé").toBe(AN);
    expect(e.details.prioritaet).toBe("wichtig");
  });

  it("RÉÉMISSION À L'IDENTIQUE : rien n'est écrit, donc rien n'est dit", async () => {
    const n = { id: "spur-s2", an: AN, typ: "material_bestand_niedrig",
      prioritaet: "kritisch", titel: "Mindestbestand unterschritten" };
    await _kvBackend.sende(n);
    await _kvBackend.sende(n); // le geste normal des Wächter à chaque ouverture
    await _kvBackend.sende(n);
    const log = await verlaufListe("notifications");
    expect(log.filter((x) => x.ref === "spur-s2").length,
      "les sentinelles réémettent à chaque page : le journal s'en remplirait").toBe(1);
  });

  it("un CONTENU qui change s'écrit à part, avec l'ancien titre et le nouveau", async () => {
    await _kvBackend.sende({ id: "spur-s3", an: AN, typ: "ln_eskalation",
      prioritaet: "wichtig", titel: "Leistungsnachweis eingereicht" });
    await _kvBackend.sende({ id: "spur-s3", an: AN, typ: "ln_eskalation",
      prioritaet: "kritisch", titel: "korrigiert — 2. Prüfung" });
    const log = await verlaufListe("notifications");
    const e = log.find((x) => x.aktion === "notification_geaendert");
    formGeprueft(e, "notification_geaendert");
    expect(e.ref).toBe("spur-s3");
    expect(e.vorher, "l'ancien état manque").toBe("Leistungsnachweis eingereicht");
    expect(e.nachher, "le nouvel état manque").toBe("korrigiert — 2. Prüfung");
  });
});

// ------------------------------------------------------------
//  sendeAlle — un lot, une lecture, une écriture… et UNE ligne.
// ------------------------------------------------------------
describe("SPUR · notifications.sendeAlle — le lot laisse UNE ligne, pas vingt", () => {
  it("le lot s'écrit une fois et compte ce qu'il a posé", async () => {
    await _kvBackend.sendeAlle([
      { id: "spur-l1", an: AN, typ: "anschlag", titel: "Schwarzes Brett" },
      { id: "spur-l2", an: AN, typ: "anschlag", titel: "Schwarzes Brett" },
      { id: "spur-l3", an: "dispo", typ: "plan_import", titel: "Einsatzplan importiert" },
    ]);
    const log = await verlaufListe("notifications");
    const lot = log.filter((x) => x.aktion === "notifications_gesendet");
    expect(lot.length, "le lot existe pour n'écrire qu'une fois").toBe(1);
    formGeprueft(lot[0], "notifications_gesendet");
    expect(lot[0].details.anzahl).toBe(3);
    expect(lot[0].details.ids).toEqual(["spur-l1", "spur-l2", "spur-l3"]);
    expect(lot[0].details.typen).toEqual(["anschlag", "plan_import"]);
    expect(lot[0].vorher, "la cloche était vide").toBe("0");
    expect(lot[0].nachher, "…et porte trois avis").toBe("3");
  });

  it("un lot ENTIÈREMENT réémis à l'identique ne dit rien", async () => {
    const lot = [{ id: "spur-l4", an: AN, typ: "anschlag", titel: "Schwarzes Brett" }];
    await _kvBackend.sendeAlle(lot);
    await _kvBackend.sendeAlle(lot);
    const log = await verlaufListe("notifications");
    expect(log.filter((x) => x.aktion === "notifications_gesendet").length).toBe(1);
  });
});

// ------------------------------------------------------------
//  markAlleGelesen — éteindre TOUT le badge n'est pas lire.
// ------------------------------------------------------------
describe("SPUR · notifications.markAlleGelesen — vider la cloche est un geste", () => {
  it("le lot marqué lu s'écrit une fois, avec son compte et son destinataire", async () => {
    await _kvBackend.sende({ id: "spur-g1", an: AN, typ: "schicht_zuweisung", titel: "Neue Schicht" });
    await _kvBackend.sende({ id: "spur-g2", an: AN, typ: "schicht_aenderung", titel: "Schicht geändert" });
    await _kvBackend.markAlleGelesen(WHO);
    const log = await verlaufListe("notifications");
    const e = log.find((x) => x.aktion === "notifications_alle_gelesen");
    formGeprueft(e, "notifications_alle_gelesen");
    expect(e.ref, "l'objet du geste, c'est la cloche du destinataire").toBe(AN);
    expect(e.details.anzahl).toBe(2);
    expect(e.details.empfaenger).toBe(AN);
    expect(e.details.ids).toEqual(["spur-g1", "spur-g2"]);
    expect(e.vorher, "deux avis non lus…").toBe("2");
    expect(e.nachher, "…et plus aucun").toBe("0");
  });

  it("un second clic sur une cloche DÉJÀ vide n'écrit pas une seconde ligne", async () => {
    await _kvBackend.sende({ id: "spur-g3", an: AN, typ: "nachricht", titel: "Neue Mitteilung" });
    await _kvBackend.markAlleGelesen(WHO);
    await _kvBackend.markAlleGelesen(WHO); // F5, double-clic, rejeu
    const log = await verlaufListe("notifications");
    expect(log.filter((x) => x.aktion === "notifications_alle_gelesen").length,
      "clause ③ du n°158 : aucune action n'est écrite DEUX fois").toBe(1);
  });

  it("LIRE UNE cloche ne trace toujours pas (Q8) — seul le lot est un geste", async () => {
    await _kvBackend.sende({ id: "spur-g4", an: AN, typ: "nachricht", titel: "Neue Mitteilung" });
    await _kvBackend.markGelesen(WHO, "spur-g4");
    const log = await verlaufListe("notifications");
    expect(log.filter((x) => /gelesen/.test(x.aktion)).length,
      "tracer chaque ouverture de cloche noierait le journal").toBe(0);
  });
});

// ------------------------------------------------------------
//  erinnern — repousser une échéance est une décision.
// ------------------------------------------------------------
describe("SPUR · notifications.erinnern — le snooze nomme son ancienne Frist", () => {
  it("« Erinnerung » s'écrit avec l'ancienne échéance ET la nouvelle", async () => {
    const frist = new Date(Date.now() + 3600000).toISOString();
    await _kvBackend.sende({ id: "spur-e1", an: AN, typ: "schicht_kritisch",
      prioritaet: "kritisch", titel: "Kritische Schicht unbesetzt", deadline: frist });
    await _kvBackend.erinnern(WHO, "spur-e1", 3);
    const log = await verlaufListe("notifications");
    const e = log.find((x) => x.aktion === "notification_erinnerung");
    formGeprueft(e, "notification_erinnerung");
    expect(e.ref).toBe("spur-e1");
    expect(e.vorher, "l'ancienne Frist manque").toBe(frist);
    expect(e.nachher, "la nouvelle Frist manque").toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(new Date(e.nachher).getTime(), "trois heures de plus, au moins")
      .toBeGreaterThan(new Date(frist).getTime());
    expect(e.details.stunden).toBe(3);
    expect(e.details.empfaenger, "le cahier §1 veut savoir QUI a repoussé").toBe(AN);
    expect(e.details.titel).toBe("Kritische Schicht unbesetzt");
  });

  it("repousser DEUX fois laisse DEUX lignes — c'est bien deux décisions", async () => {
    await _kvBackend.sende({ id: "spur-e2", an: AN, typ: "dokument_ablauf", titel: "Dokument läuft ab" });
    await _kvBackend.erinnern(WHO, "spur-e2", 3);
    await _kvBackend.erinnern(WHO, "spur-e2", 24);
    const log = await verlaufListe("notifications");
    const alle = log.filter((x) => x.aktion === "notification_erinnerung" && x.ref === "spur-e2");
    expect(alle.length, "une Frist reculée de trois heures en trois heures se relit").toBe(2);
    expect(alle.some((x) => x.details.stunden === 24), "le second report dure 24 h").toBe(true);
  });
});

// ------------------------------------------------------------
//  LA CHAÎNE — du repository au lecteur de l'écran Verlauf.
// ------------------------------------------------------------
describe("SPUR · notifications — KETTE : l'acte est relu par l'écran Verlauf", () => {
  it("les quatre gestes arrivent dans le journal universel, dans le bon domaine", async () => {
    await _kvBackend.sende({ id: "spur-k1", an: AN, typ: "nachricht", titel: "Eins" });
    await _kvBackend.sendeAlle([{ id: "spur-k2", an: AN, typ: "nachricht", titel: "Zwei" }]);
    await _kvBackend.erinnern(WHO, "spur-k1", 3);
    await _kvBackend.markAlleGelesen(WHO);
    // le lecteur RÉEL de l'écran (pas une relecture du KV à la main)
    const alle = await verlaufListe();
    const meine = alle.filter((x) => x.domaene === "notifications").map((x) => x.aktion);
    for (const aktion of ["notification_gesendet", "notifications_gesendet",
      "notification_erinnerung", "notifications_alle_gelesen"])
      expect(meine, `${aktion} n'atteint pas l'écran Verlauf`).toContain(aktion);
    // …et le sidecar, lui, n'a pas bougé de contenu à cause du journal
    expect((MEM[KV_NOTIF_V2_KEY] || []).length, "deux avis dans la cloche").toBe(2);
  });
});
