// ============================================================
//  M13 · 05.12.2026 — DOUBLE CLOCHE des rappels d'échéance (todo:frist_erinnerung + T44 notify:auto_taeglich).
//  Mesuré en prod par M3 (lecture seule, 08:00Z) : 8 tâches sonnées côté client ET côté serveur — 8 doublons sur 8.
//  Décision M3 : option A (client seulement, module todo). Ce banc joue les VRAIS chemins : la carte des interrupteurs
//  posée par `_readFromFuerBank` et la cloche serveur posée dans le flux de cloches chargé (cache react-query
//  ["notifications", …]) — il tourne donc tel quel sur la base afd5b1e51c, où il est ROUGE.
//   ① tâche échue avant le passage serveur, cloche serveur dans le flux, envoi client à 09:00Z : 1 cloche, pas 2 ;
//   ② même tâche, cloche serveur INVISIBLE pour ce client (autre destinataire) : le client se tait, le serveur l'a portée ;
//   ③ tâche créée APRÈS le passage serveur (10:00Z) et échue aujourd'hui : le client sonne, une fois ;
//   ④ avant le passage serveur (05:00Z) : le client sonne (le serveur se taira ensuite, son contrôle schon_heute) ;
//   ⑤ notify:auto_taeglich AUS : rien ne change, le client sonne comme avant.
//   ⑥ la Vorschau du bouton « Erinnerungen senden » compte la même chose que l'envoi.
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
const serverGlockeLaden = (t) => queryClient.setQueryData(["notifications", "m13-banc"], [
  { id: `auto-taeglich:${HEUTE}:todo:${t.id}`, quelle_id: `auto-taeglich:${HEUTE}:todo:${t.id}`, an: "dispo:" + TRAEGER,
    typ: "aufgabe_erinnerung", titel: "Aufgabe heute fällig", text: "Aufgabe heute fällig: " + t.titel }]);
const serverGlocken = (t) => (queryClient.getQueriesData({ queryKey: ["notifications"] }).flatMap(([, d]) => (Array.isArray(d) ? d : []))
  .filter((n) => n.id === `auto-taeglich:${HEUTE}:todo:${t.id}`).length);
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
  it("② cloche serveur invisible pour ce client : le client se tait (le serveur l'a portée à 06:41 UTC)", async () => {
    karte(true);
    const t = await lege("2026-12-04T10:00:00.000Z");
    await senden("2026-12-05T09:00:00.000Z");
    expect(await clientGlocken(t)).toBe(0);
  });
  it("③ tâche créée après le passage serveur et échue aujourd'hui : le client sonne, une fois", async () => {
    karte(true);
    const t = await lege("2026-12-05T10:00:00.000Z");
    await senden("2026-12-05T10:30:00.000Z");
    await senden("2026-12-05T11:30:00.000Z");
    expect(await clientGlocken(t)).toBe(1);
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
    vi.setSystemTime(new Date("2026-12-05T10:30:00.000Z"));
    const v = await todoRepository.aufgabeErinnerungenVorschau({ now: new Date("2026-12-05T10:30:00.000Z") });
    await senden("2026-12-05T10:30:00.000Z");
    expect(v.neu).toBe(await clientGlocken(alt) + await clientGlocken(neu));
    expect(v.neu).toBe(1);
  });
});
