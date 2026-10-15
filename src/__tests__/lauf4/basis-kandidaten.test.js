// ============================================================
//  LAUF 4 · LA GARDE DES CANDIDATS DE `eingabe.basis` (phase C, 15.10.2026).
//
//  CE BANC JOUE LA RÈGLE, IL NE LA RECOPIE PAS : il importe `rangeFaits`,
//  `estCloche` et `faitAlsZiel` du vrai outil. Une règle écrite deux fois
//  divergerait, et c'est précisément la faute que l'outil voisin
//  (`aufrufer.mjs` / `objet-exposition.mjs`) a mis une journée à payer.
//
//  CE QU'IL TIENT DEBOUT, et pourquoi chaque clause existe :
//   ① Le journal d'audit n'est JAMAIS le sujet d'un essai interdit. Toute
//     porte de la maison l'écrit ; viser le journal ferait refuser ou accepter
//     la base pour une raison étrangère au droit contrôlé, donc un FAUX VERT.
//   ② La cloche non plus — SAUF chez la porte à qui elle appartient. C'est
//     une faute que ce fichier a réellement commise le 15.10 : la première
//     version rangeait `tabelle:notifications` dans la cloche sans regarder
//     QUI écrit, et `notificationsRepository.ablehnungGrundKorrigieren` était
//     déclarée « sans sujet » alors que son sujet EST la table des avis. Une
//     garde qui surveille un NOM se contourne.
//   ③ `kv:state:notation` est un SUJET. Elle avait été rangée dans la cloche
//     par assonance avec « notification », sans mesure. Ce banc interdit que
//     l'assonance revienne.
//   ④ Un fait à motif (`kv:demo:*`) ne se traduit pas en filtre PostgREST :
//     il est nommé et jamais proposé comme cible.
//   ⑤ « Aucun sujet » n'accuse pas le Drehbuch mais le REGISTRE. Les deux
//     n'ont pas le même propriétaire, et confondre les deux ferait porter la
//     faute au mauvais lot.
// ============================================================
import { describe, it, expect } from "vitest";
import { rangeFaits, estCloche, faitAlsZiel, JOURNAL, CLOCHE }
  from "../../../scripts/v10/lauf4/basis-kandidaten.mjs";

describe("LAUF 4 · les candidats de eingabe.basis", () => {
  it("① le journal d'audit n'est jamais un sujet", () => {
    const r = rangeFaits(["kv:state:auditmappen", "kv:state:eventlog", "kv:state:eventlog_stand"],
      "auditMappeRepository.befundSetzen", "src/data/repositories/auditMappe.js");
    expect(r.sujet).toEqual(["kv:state:auditmappen"]);
    expect(r.journal.sort()).toEqual(["kv:state:eventlog", "kv:state:eventlog_stand"]);
    expect(r.manque).toBe(false);
  });

  it("② la cloche n'est pas un sujet chez les autres", () => {
    const r = rangeFaits(["kv:state:verwaltung", "kv:state:notifv2", "tabelle:notifications"],
      "verwaltungRepository.dokumentSpeichern", "src/data/repositories/verwaltung.js");
    expect(r.sujet).toEqual(["kv:state:verwaltung"]);
    expect(r.cloche.sort()).toEqual(["kv:state:notifv2", "tabelle:notifications"]);
  });

  it("② bis — ET ELLE EST LE SUJET CHEZ SON PROPRIÉTAIRE : le cas réel qui a mordu", () => {
    // Le registre ne connaît à cette porte QUE `tabelle:notifications`. Rangée
    // dans la cloche, elle rendait la porte « sans sujet » : la faute partait
    // alors au registre alors qu'il avait raison.
    const r = rangeFaits(["tabelle:notifications"],
      "notificationsRepository.ablehnungGrundKorrigieren", "src/data/repositories/notifications.js");
    expect(r.sujet, "la table des avis EST le sujet du dépôt des avis").toEqual(["tabelle:notifications"]);
    expect(r.cloche).toEqual([]);
    expect(r.manque).toBe(false);
    // et la même ligne reste la cloche ailleurs : la garde discrimine.
    expect(estCloche("tabelle:notifications", "lohnRepository.nachweisErzeugt", "src/data/repositories/lohn.js")).toBe(true);
    expect(estCloche("tabelle:notifications", "notificationsRepository.x", "src/data/repositories/notifications.js")).toBe(false);
  });

  it("③ state:notation est un sujet, pas la cloche — l'assonance ne revient pas", () => {
    expect(CLOCHE.has("kv:state:notation"), "notation n'est pas notification").toBe(false);
    const r = rangeFaits(["kv:state:notation", "kv:state:eventlog"], "notationRepository.x", "src/data/repositories/notation.js");
    expect(r.sujet).toEqual(["kv:state:notation"]);
  });

  it("④ un fait à motif est nommé et jamais proposé comme cible", () => {
    const r = rangeFaits(["kv:demo:*", "kv:app:demoglobal", "kv:state:eventlog"],
      "global.globalDemoAktivieren", "src/lib/global.js");
    expect(r.joker).toEqual(["kv:demo:*"]);
    expect(r.sujet).toEqual(["kv:app:demoglobal"]);
    expect(faitAlsZiel("kv:demo:*"), "aucun filtre ne s'écrit sur une clef à motif").toBe(null);
  });

  it("⑤ aucun sujet se dit, et ne se déguise pas en sujet", () => {
    const r = rangeFaits(["kv:state:eventlog", "kv:state:eventlog_stand"],
      "dokumentationRepository.erstellen", "src/data/repositories/dokumentation.js");
    expect(r.sujet).toEqual([]);
    expect(r.manque, "le registre ne connaît aucun fait métier : c'est LUI qu'il faut compléter").toBe(true);
  });

  it("la traduction d'un fait en requête : le KV vit dans app_state sous sa clef", () => {
    expect(faitAlsZiel("kv:state:auditmappen")).toEqual({ tabelle: "app_state", filter: { key: "eq.state:auditmappen" } });
    expect(faitAlsZiel("tabelle:notifications")).toEqual({ tabelle: "notifications" });
    expect(faitAlsZiel("autre:chose")).toBe(null);
  });

  it("le journal est exactement deux faits, et ils ne se devinent pas", () => {
    expect([...JOURNAL].sort()).toEqual(["kv:state:eventlog", "kv:state:eventlog_stand"]);
  });
});
