// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark) — KRAFTSTOFF · LE MÊME MOT ÉCRIT DEUX FOIS DANS
//  LE FIL D'UN TANKBELEG NE SONNAIT QU'UNE FOIS.
//
//  `chatSenden` sonne dans les deux sens (correctif du 24.07) sous un id fixe par
//  transaction : `ks-chat:<tx>` vers le Mitarbeiter, `ks-chat-ma:<tx>` vers le
//  Kraftstoff-Manager. Le texte de la cloche est le message. Un deuxième message
//  au MÊME texte (« Bitte Beleg neu fotografieren » relancé, « Ja », « ok ») réémet
//  donc la cloche à l'identique : `sende` la garde telle quelle, LUE (règle des
//  Wächter), et glocke_senden fait de même au serveur. Le message est bien dans le
//  fil, mais personne n'apprend qu'on lui a écrit de nouveau.
//  Le banc joue le backend KV réel (`_kvBackend`). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";
import { _kvBackend, _resetDemo } from "../../modules/notifications/repository.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const MA = { art: "ma", id: "M1", name: "P-Bank-Ali" };
const KF = { art: "dispo", drole: "kraftstoff" };
const WELT = () => ({
  anfragen: [{ id: "a1", maId: "M1", name: "P-Bank-Ali", status: "genehmigt", betragFreigegeben: 40, createdAt: "2026-11-20T07:00:00.000Z" }],
  transaktionen: [{ id: "tx1", anfrageId: "a1", betrag: 40, createdAt: "2026-11-20T08:00:00.000Z" }],
  belege: [], bewegungen: [], chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], konten: {}, verbrauchRegeln: {},
});
const glocke = async (wer, id) => (await _kvBackend.list(wer)).find((n) => n.id === id) || null;
const pause = () => new Promise((r) => { setTimeout(r, 5); });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();   // le chemin KV, celui de la production
  setVerlaufAkteur({ name: "Kraftstoff-Bank", rolle: "kraftstoff", drole: "kraftstoff" });
  await sSet(FUELREQ_KEY, WELT());
});

describe("NUIT 21.11 · Kraftstoff-Chat — chaque message sonne, même répété mot pour mot", () => {
  it("témoin : deux messages DIFFÉRENTS du Manager sonnent deux fois chez le Mitarbeiter", async () => {
    await kraftstoffRepository.chatSenden({ transaktionId: "tx1", von: "kraftstoff", name: "Kraftstoff-Bank", text: "Der Betrag stimmt nicht." });
    await _kvBackend.markGelesen(MA, "ks-chat:tx1");
    await kraftstoffRepository.chatSenden({ transaktionId: "tx1", von: "kraftstoff", name: "Kraftstoff-Bank", text: "Bitte Beleg neu fotografieren." });
    expect((await glocke(MA, "ks-chat:tx1")).gelesen_am).toBeFalsy();
  });
  it("le Manager relance avec le MÊME texte : le Mitarbeiter a une cloche NON LUE", async () => {
    await kraftstoffRepository.chatSenden({ transaktionId: "tx1", von: "kraftstoff", name: "Kraftstoff-Bank", text: "Bitte Beleg neu fotografieren." });
    await _kvBackend.markGelesen(MA, "ks-chat:tx1"); await pause();
    await kraftstoffRepository.chatSenden({ transaktionId: "tx1", von: "kraftstoff", name: "Kraftstoff-Bank", text: "Bitte Beleg neu fotografieren." });
    expect((await sGet(FUELREQ_KEY, null)).chats).toHaveLength(2);   // les deux messages sont au fil
    expect((await glocke(MA, "ks-chat:tx1")).gelesen_am).toBeFalsy();
  });
  it("le Mitarbeiter répond deux fois « Ja » : le Manager a une cloche NON LUE", async () => {
    await kraftstoffRepository.chatSenden({ transaktionId: "tx1", von: "ma", name: "P-Bank-Ali", text: "Ja" });
    await _kvBackend.markGelesen(KF, "ks-chat-ma:tx1"); await pause();
    await kraftstoffRepository.chatSenden({ transaktionId: "tx1", von: "ma", name: "P-Bank-Ali", text: "Ja" });
    expect((await sGet(FUELREQ_KEY, null)).chats).toHaveLength(2);
    expect((await glocke(KF, "ks-chat-ma:tx1")).gelesen_am).toBeFalsy();
  });
});
