// ============================================================
//  LOT DE SUITE dispomsgs-garde — BANC ROUGE CLIENT.
//  Avec la garde serveur (20261106150400), le client n'écrit plus la ligne
//  state:dispomsgs : `uebernehmen(alt, neu)` traduit le DIFF en appels RPC.
//  Contrat d'un module pur `dispomsgsGarde.js` (à écrire) :
//    rpcAusDiff(alt, neu, ich) → [[name, args], …] ou Error.
//  - message nouveau        → dispo_nachricht_senden { p_msg } (sans from, fromId, readBy, zugestellt, reaktionen)
//  - readBy gagne MOI       → dispo_nachricht_vermerken { p_ids, p_was: "gelesen" }   (groupé)
//  - zugestellt gagne MOI   → dispo_nachricht_vermerken { p_ids, p_was: "zugestellt" } (groupé)
//  - ma réaction change     → dispo_nachricht_reagieren { p_id, p_emoji }
//  - suppression, texte d'autrui modifié, readBy/zugestellt/réaction d'un AUTRE → Error, aucun appel.
//  Et en mode serveur, `_nachrichtenRoh.uebernehmen` n'appelle jamais sSet("state:dispomsgs").
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { gelesenSetzen, antwortSetzen, antwortenGesehen, aufgabeErledigtSetzen, aufgabeVermerkt, nachrichtBauen } from "../logic.js";
import { zugestelltSetzen, reaktionUmschalten } from "../modern.js";

const ICH = { email: "eva.einsatz@example.test", id: "k-eva", kontoId: "k-eva" };
const TOM = { email: "tom.leiter@example.test", id: "k-tom" };
const d1 = { id: "d1", from: TOM.email, fromId: TOM.id, to: [ICH.email], toIds: [ICH.id], text: "Tor 3", ts: "2026-11-06T07:00:00Z", readBy: [], zugestellt: {} };
const d2 = { id: "d2", from: TOM.email, fromId: TOM.id, to: [ICH.email], toIds: [ICH.id], text: "Kran", ts: "2026-11-06T07:05:00Z", readBy: [], zugestellt: {} };
const ALT = [d1, d2];
const garde = () => import("../dispomsgsGarde.js");

describe("dispomsgs-garde · le diff devient des RPC", () => {
  it("message nouveau → dispo_nachricht_senden, sans champs que le serveur impose", async () => {
    const { rpcAusDiff } = await garde();
    const n = { id: "n1", from: "faux@example.test", fromId: "k-faux", to: [TOM.email], toIds: [TOM.id], text: "Hallo", ts: "2026-11-06T09:00:00Z", readBy: [ICH.email], zugestellt: { x: 1 } };
    const r = rpcAusDiff(ALT, [...ALT, n], ICH);
    expect(r).toEqual([["dispo_nachricht_senden", { p_msg: { id: "n1", to: [TOM.email], toIds: [TOM.id], text: "Hallo", ts: "2026-11-06T09:00:00Z" } }]]);
  });
  it("lu / zugestellt pour MOI → un seul appel groupé par geste", async () => {
    const { rpcAusDiff } = await garde();
    const neu = ALT.map((m) => ({ ...m, readBy: [ICH.email], zugestellt: { [ICH.id]: "2026-11-06T09:00:00Z" } }));
    expect(rpcAusDiff(ALT, neu, ICH)).toEqual([
      ["dispo_nachricht_vermerken", { p_ids: ["d1", "d2"], p_was: "zugestellt" }],
      ["dispo_nachricht_vermerken", { p_ids: ["d1", "d2"], p_was: "gelesen" }],
    ]);
  });
  it("ma réaction → dispo_nachricht_reagieren ; retrait = emoji vide", async () => {
    const { rpcAusDiff } = await garde();
    const mit = [{ ...d1, reaktionen: { "👍": [ICH.id] } }, d2];
    expect(rpcAusDiff(ALT, mit, ICH)).toEqual([["dispo_nachricht_reagieren", { p_id: "d1", p_emoji: "👍" }]]);
    expect(rpcAusDiff(mit, ALT, ICH)).toEqual([["dispo_nachricht_reagieren", { p_id: "d1", p_emoji: "" }]]);
  });
  it("refusé, aucun appel : suppression, texte d'autrui, vermerk ou réaction d'un autre", async () => {
    const { rpcAusDiff } = await garde();
    expect(() => rpcAusDiff(ALT, [d2], ICH)).toThrow();
    expect(() => rpcAusDiff(ALT, [{ ...d1, text: "anders" }, d2], ICH)).toThrow();
    expect(() => rpcAusDiff(ALT, [{ ...d1, readBy: [TOM.email] }, d2], ICH)).toThrow();
    expect(() => rpcAusDiff(ALT, [{ ...d1, zugestellt: { [TOM.id]: "x" } }, d2], ICH)).toThrow();
    expect(() => rpcAusDiff(ALT, [{ ...d1, reaktionen: { "👍": [TOM.id] } }, d2], ICH)).toThrow();
    expect(() => rpcAusDiff(ALT, [{ ...d1, from: ICH.email }, d2], ICH)).toThrow();
  });
  it("rien ne change → aucun appel", async () => {
    const { rpcAusDiff } = await garde();
    expect(rpcAusDiff(ALT, ALT.map((m) => ({ ...m })), ICH)).toEqual([]);
  });
  it("en mode serveur, uebernehmen passe par rpcAusDiff + dispoRpc, plus jamais sSet de la ligne", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/dispoteam/nachrichtenRepository.js"), "utf8");
    // 06.11 (port h2-bis) : l'écriture vit dans `schreiben` ; `uebernehmen` et chaque geste passent par elle.
    const koerper = src.slice(src.indexOf("async function schreiben("), src.indexOf("const _nachrichtenRoh = {"));
    expect(koerper).toMatch(/rpcAusDiff\(/);
    expect(koerper).toMatch(/dispoRpc\(/);
    expect(koerper.slice(koerper.indexOf("if (DEMO)"), koerper.indexOf("rpcAusDiff(")).match(/sSet\(/g) || []).toHaveLength(1);   // le seul sSet : la démo
    const ueb = src.slice(src.indexOf("async uebernehmen("), src.indexOf("async zuruecknehmen("));
    expect(ueb).toMatch(/await schreiben\(alt, neu, ich\)/);
    expect(src.slice(src.indexOf("const _nachrichtenRoh = {"))).not.toMatch(/sSet\(NACHRICHTEN_KEY/);
    expect(src).not.toMatch(/KEINE Garde hier/);
  });
  it("les gestes RÉELS du client passent tous (aucun refus) : lu, zugestellt, réaction, réponse, tâche, Showroom", async () => {
    const { rpcAusDiff } = await garde();
    expect(rpcAusDiff(ALT, gelesenSetzen(ALT, ICH, ["d1"]), ICH)).toEqual([
      ["dispo_nachricht_vermerken", { p_ids: ["d1"], p_was: "zugestellt" }], ["dispo_nachricht_vermerken", { p_ids: ["d1"], p_was: "gelesen" }]]);
    expect(rpcAusDiff(ALT, zugestelltSetzen(ALT, ICH, ["d1", "d2"]), ICH)).toEqual([["dispo_nachricht_vermerken", { p_ids: ["d1", "d2"], p_was: "zugestellt" }]]);
    const r1 = reaktionUmschalten(ALT, "d2", "❤️", ICH);
    expect(rpcAusDiff(ALT, r1, ICH)).toEqual([["dispo_nachricht_reagieren", { p_id: "d2", p_emoji: "❤️" }]]);
    const r2 = reaktionUmschalten(r1, "d2", "👍", ICH);
    expect(rpcAusDiff(r1, r2, ICH)).toEqual([["dispo_nachricht_reagieren", { p_id: "d2", p_emoji: "👍" }]]);
    expect(rpcAusDiff(r2, reaktionUmschalten(r2, "d2", "❤️", ICH), ICH)).toEqual([["dispo_nachricht_reagieren", { p_id: "d2", p_emoji: "❤️" }]]);
    const F = [{ ...d1, art: "frage", antworten: ["Ja", "Nein"] }];
    const fa = antwortSetzen(F, "d1", "Ja", ICH);
    expect(rpcAusDiff(F, fa, ICH)).toEqual([["dispo_nachricht_feld", { p_id: "d1", p_was: "antwort", p_wert: "Ja" }]]);
    expect(rpcAusDiff(fa, antwortenGesehen(fa, TOM, ICH), TOM)).toEqual([["dispo_nachricht_vermerken", { p_ids: ["d1"], p_was: "antwort_gesehen" }]]);
    const av = aufgabeVermerkt(ALT, "d1", "a7");
    expect(rpcAusDiff(ALT, av, ICH)).toEqual([["dispo_nachricht_feld", { p_id: "d1", p_was: "aufgabe_vermerkt", p_wert: "a7" }]]);
    expect(rpcAusDiff(av, aufgabeErledigtSetzen(av, "d1"), ICH)).toEqual([["dispo_nachricht_feld", { p_id: "d1", p_was: "aufgabe_erledigt" }]]);
    // Showroom (App.jsx) : un message avec readBy:[moi] et fromName ; puis « lu » par l'adresse seule.
    const sr = { id: "s1", from: ICH.email, fromName: "Eva", to: [TOM.email], cc: [], text: "Showroom", ts: "2026-11-06T10:00:00Z", readBy: [ICH.email] };
    expect(rpcAusDiff(ALT, [...ALT, sr], ICH)).toEqual([["dispo_nachricht_senden", { p_msg: { id: "s1", to: [TOM.email], cc: [], text: "Showroom", ts: "2026-11-06T10:00:00Z" } }]]);
    expect(rpcAusDiff(ALT, [{ ...d1, readBy: [ICH.email] }, d2], ICH)).toEqual([["dispo_nachricht_vermerken", { p_ids: ["d1"], p_was: "gelesen" }]]);
    // une Erinnerung encore planifiée, la mienne : annulée par la geste ; nachrichtBauen → senden
    const mE = { ...nachrichtBauen({ id: "e9", von: ICH, an: [ICH], text: "Kran", art: "erinnerung", sichtbarAb: "2099-01-01T07:00:00Z" }), id: "e9" };
    expect(rpcAusDiff([...ALT, mE], ALT, ICH)).toEqual([["dispo_nachricht_feld", { p_id: "e9", p_was: "absagen" }]]);
    expect(rpcAusDiff(ALT, [...ALT, mE], ICH)[0][0]).toBe("dispo_nachricht_senden");
  });
  it("h2-bis · zuruecknehmen : le message vidé et marqué par SON auteur → dispo_nachricht_feld « zuruecknehmen » ; par un autre → refus", async () => {
    const { rpcAusDiff } = await garde();
    const mein = { ...d1, from: ICH.email, fromId: ICH.id, to: [TOM.email], toIds: [TOM.id], dateiId: "f1", dateiName: "plan.pdf" };
    const leer = { ...mein, text: "", titel: "", dateiId: null, dateiName: null, bezug: null, zurueckgezogen: true, zurueckgezogenAm: "2026-11-06T10:00:00Z", zurueckgezogenVon: ICH.email };
    expect(rpcAusDiff([mein, d2], [leer, d2], ICH)).toEqual([["dispo_nachricht_feld", { p_id: "d1", p_was: "zuruecknehmen" }]]);
    expect(() => rpcAusDiff([mein, d2], [leer, d2], TOM)).toThrow();
    expect(() => rpcAusDiff(ALT, [{ ...d1, text: "", zurueckgezogen: true }, d2], ICH)).toThrow();   // pas le mien
    expect(rpcAusDiff([leer, d2], [leer, d2], ICH)).toEqual([]);
  });
});
