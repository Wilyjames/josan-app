// ============================================================
//  M13 · 05.12.2026 — DOUBLE CLOCHE des rappels d'échéance (todo:frist_erinnerung + T44 notify:auto_taeglich).
//  Mesuré en prod par M3 (lecture seule, 08:00Z) : 8 tâches sonnées côté client ET côté serveur — 8 doublons sur 8.
//  Décision M3 : option A (client seulement, module todo). Ce banc joue les VRAIS chemins : la carte des interrupteurs
//  posée par `_readFromFuerBank` et la cloche serveur posée dans le flux de cloches chargé (cache react-query
//  ["notifications", …]) — il tourne donc tel quel sur la base afd5b1e51c, où il est ROUGE.
//  RÈGLE (a) SEULE (relecture M3 08:46Z) : le client ne se tait que SUR PREUVE — la cloche serveur du jour de Berlin
//  est dans le flux chargé. Sans cette preuve, il sonne comme avant (un rappel perdu est pire qu'un doublon).
//   ① tâche échue avant le passage serveur, cloche serveur dans le flux, envoi client à 09:00Z : 1 cloche, pas 2 ;
//   ② même tâche, cloche serveur ABSENTE du flux de ce client : le client sonne (aucune perte silencieuse) ;
//   ③ tâche créée APRÈS 06:41 UTC (10:00Z), cloche serveur dans le flux : 1 cloche (ROUGE sur afd5b1e51c) ;
//   ④ avant le passage serveur (05:00Z), flux vide : le client sonne ;
//   ⑤ notify:auto_taeglich AUS : rien ne change, le client sonne comme avant ;
//   ⑥ la Vorschau du bouton « Erinnerungen senden » compte la même chose que l'envoi ;
//   ⑦ fenêtre de minuit Berlin (23:30Z = 00:30 le lendemain à Berlin) : la cloche d'HIER ne fait pas taire, celle du jour oui ;
//   ⑧ changement d'heure (25.10.2026 et 28.03.2027) : le jour de Berlin est pris au bon décalage.
//  Dates : décembre (Berlin = UTC+1). Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { queryClient } from "../../data/queryClient.js";
import { koordinationRepository } from "../../modules/koordination/repository.js";
import { todoRepository } from "../../modules/todo/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { erinnerungsId } from "../../modules/todo/aufgabe.js";

const TRAEGER = "lohn";
const HEUTE = "2026-12-05";
const lege = async (erstellt, deadline = "2026-12-05T00:00:00.000Z") => {
  vi.setSystemTime(new Date(erstellt));
  const t = await koordinationRepository.todoSpeichern({ titel: "Frist-Test " + erstellt, besitzerRolle: TRAEGER,
    quelle: "zugewiesen", zugewiesenVon: "teamleiter", deadline });
  return t;
};
const clientGlocken = async (t) => (await notificationsRepository.list({ art: "dispo", drole: TRAEGER })).filter((n) => n.id === erinnerungsId(t.id)).length;
const serverGlockeLaden = (t, tag = HEUTE) => queryClient.setQueryData(["notifications", "m13-banc"], [
  { id: `auto-taeglich:${tag}:todo:${t.id}`, quelle_id: `auto-taeglich:${tag}:todo:${t.id}`, an: "dispo:" + TRAEGER,
    typ: "aufgabe_erinnerung", titel: "Aufgabe heute fällig", text: "Aufgabe heute fällig: " + t.titel }]);
const serverGlocken = (t) => (queryClient.getQueriesData({ queryKey: ["notifications"] }).flatMap(([, d]) => (Array.isArray(d) ? d : []))
  .filter((n) => n.id.startsWith("auto-taeglich:") && n.id.endsWith(`:todo:${t.id}`)).length);
const senden = (iso) => todoRepository.aufgabeErinnerungenSenden({ drole: "teamleiter", now: new Date(iso) });
const karte = (serverAn) => _readFromFuerBank({ "todo:frist_erinnerung": "an", "notify:auto_taeglich": serverAn ? "an" : "aus" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); _resetDemo(); queryClient.clear();
  vi.useFakeTimers({ toFake: ["Date"] });
});
afterEach(() => { vi.useRealTimers(); _readFromFuerBank(null); queryClient.clear(); });

describe("M13 · double cloche — le client ne re-sonne pas ce que le serveur a sonné", () => {
  it("① cloche serveur dans le flux, tâche échue avant 06:41 UTC : 1 cloche en tout, pas 2", async () => {
    karte(true);
    const t = await lege("2026-12-04T10:00:00.000Z");
    serverGlockeLaden(t);
    await senden("2026-12-05T09:00:00.000Z");
    expect(serverGlocken(t) + await clientGlocken(t), "cloches pour la même tâche, le même jour").toBe(1);
  });
  it("② cloche serveur absente du flux de ce client : le client sonne (pas de perte silencieuse)", async () => {
    karte(true);
    const t = await lege("2026-12-04T10:00:00.000Z");
    await senden("2026-12-05T09:00:00.000Z");
    expect(await clientGlocken(t)).toBe(1);
  });
  it("③ tâche créée APRÈS 06:41 UTC, cloche serveur dans le flux : 1 cloche en tout, pas 2", async () => {
    karte(true);
    const t = await lege("2026-12-05T10:00:00.000Z");
    serverGlockeLaden(t);
    await senden("2026-12-05T10:30:00.000Z");
    await senden("2026-12-05T11:30:00.000Z");
    expect(serverGlocken(t) + await clientGlocken(t), "cloches pour la même tâche, le même jour").toBe(1);
  });
  it("④ avant le passage serveur (05:00Z) : le client sonne", async () => {
    karte(true);
    const t = await lege("2026-12-04T10:00:00.000Z");
    await senden("2026-12-05T05:00:00.000Z");
    expect(await clientGlocken(t)).toBe(1);
  });
  it("⑤ notify:auto_taeglich AUS : le client sonne comme avant", async () => {
    karte(false);
    const t = await lege("2026-12-04T10:00:00.000Z");
    await senden("2026-12-05T09:00:00.000Z");
    expect(await clientGlocken(t)).toBe(1);
  });
  it("⑥ la Vorschau du bouton compte ce que l'envoi enverrait", async () => {
    karte(true);
    const alt = await lege("2026-12-04T10:00:00.000Z");
    const neu = await lege("2026-12-05T10:00:00.000Z");
    serverGlockeLaden(alt);
    vi.setSystemTime(new Date("2026-12-05T10:30:00.000Z"));
    const v = await todoRepository.aufgabeErinnerungenVorschau({ now: new Date("2026-12-05T10:30:00.000Z") });
    await senden("2026-12-05T10:30:00.000Z");
    expect(v.neu).toBe(await clientGlocken(alt) + await clientGlocken(neu));
    expect(v.neu).toBe(1);
  });
  for (const [name, jetzt, heute, gestern, deadline] of [
    ["⑦ minuit Berlin, hiver", "2026-12-05T23:30:00.000Z", "2026-12-06", "2026-12-05", "2026-12-03T00:00:00.000Z"],
    ["⑧ heure d'hiver (25.10.2026)", "2026-10-24T22:30:00.000Z", "2026-10-25", "2026-10-24", "2026-10-22T00:00:00.000Z"],
    ["⑧ heure d'été (28.03.2027)", "2027-03-27T23:30:00.000Z", "2027-03-28", "2027-03-27", "2027-03-25T00:00:00.000Z"],
  ]) {
    it(`${name} : la cloche d'hier ne fait pas taire, celle du jour de Berlin oui`, async () => {
      karte(true);
      const t1 = await lege(deadline, deadline);
      serverGlockeLaden(t1, gestern);
      await senden(jetzt);
      expect(await clientGlocken(t1), "cloche serveur d'hier (" + gestern + ")").toBe(1);
      const t2 = await lege(deadline, deadline);
      serverGlockeLaden(t2, heute);
      await senden(jetzt);
      expect(serverGlocken(t2) + await clientGlocken(t2), "cloche serveur du jour de Berlin (" + heute + ")").toBe(1);
    });
  }
});
