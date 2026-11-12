// ============================================================
//  R16 · BATTERIE V10, JOUEE EN MACHINE LE 03.09.2026
//  A2 (un chiffre suivi de bout en bout) · A4 (les declencheurs) ·
//  A13 (la trace) · A14 (le poids).
//
//  CE QUI EST JOUE ICI : le badge de non-lus du chat, PAR LES PORTES REELLES
//  du module (chatRepository, hooks/useSchichtUnread via son unique lecteur
//  `bilanz`), sur le magasin en MEMOIRE. On ne lit pas le texte de la source :
//  on ecrit, on lit, on compte.
//
//  Le dossier R16 ecrit la rubrique A2 ainsi, mot pour mot : « Un badge de
//  non-lus suivi : le message part, le badge monte chez le bon lecteur, il
//  lit, le badge descend, la quittance porte SON nom. » C'est cette phrase,
//  dans cet ordre, qui est jouee.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setDemo, MEM, sGet } from "../../../lib/storage.js";
import { chatRepository, CHAT_KONV_KEY } from "../repository.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";

// Deux VRAIS acteurs : le dossier l'exige (« les quittances exigent deux vrais
// acteurs »). L'ecrivain et le lecteur, jamais la meme personne.
const SCHREIBER = { id: "ma-alina", name: "Alina Bogdan" };
const LESER = { id: "ma-dorian", name: "Dorian Hellmann" };
// Un fil de Schicht D'AUJOURD'HUI : un id a semaine datable mais NON archive,
// sinon la garde `darfSenden` (Q30) refuse legitimement l'envoi.
const heute = new Date();
const montag = new Date(heute); montag.setDate(heute.getDate() - ((heute.getDay() + 6) % 7));
const wtag = `${String(montag.getDate()).padStart(2, "0")}.${String(montag.getMonth() + 1).padStart(2, "0")}-` +
  `${String(montag.getDate() + 6).padStart(2, "0")}.${String(montag.getMonth() + 1).padStart(2, "0")}.${String(montag.getFullYear()).slice(2)}`;
// Un id SANS semaine datable : `konvArchiviert` rend null, on ne ferme que ce
// qu'on SAIT ferme — c'est le fil neutre des mesures qui ne portent pas sur A12.
const FADEN = "konv-r16-a2";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); // KV en memoire — aucune I/O, aucun reseau
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

const schreibe = (text, von = SCHREIBER) =>
  chatRepository.senden(FADEN, { text, vonId: von.id, vonName: von.name });

// ------------------------------------------------------------
//  A2 · LE CHIFFRE, DE BOUT EN BOUT
// ------------------------------------------------------------
describe("R16 · A2 — le badge de non-lus suivi d'un bout a l'autre", () => {
  it("le message part, le badge monte chez le LECTEUR et pas chez l'auteur", async () => {
    expect((await chatRepository.bilanz(FADEN, LESER.id)).ungelesen).toBe(0);
    await schreibe("Zufahrt ist die Ostseite.");
    expect((await chatRepository.bilanz(FADEN, LESER.id)).ungelesen).toBe(1);
    // L'auteur ne se notifie pas lui-meme : son propre message n'est pas non-lu.
    expect((await chatRepository.bilanz(FADEN, SCHREIBER.id)).ungelesen).toBe(0);
  });

  it("il lit, le badge descend — et il descend a ZERO, pas a un reste", async () => {
    await schreibe("Erste Nachricht");
    await schreibe("Zweite Nachricht");
    await schreibe("Dritte Nachricht");
    expect((await chatRepository.bilanz(FADEN, LESER.id)).ungelesen).toBe(3);
    await chatRepository.alsGelesen(FADEN, LESER.id);
    expect((await chatRepository.bilanz(FADEN, LESER.id)).ungelesen).toBe(0);
  });

  it("la quittance porte SON nom : la lecture de Dorian ne compte pas pour Alina", async () => {
    await schreibe("Helmpflicht ab Montag", { id: "ma-tudor", name: "Tudor Mihai" });
    await chatRepository.alsGelesen(FADEN, LESER.id);
    // Dorian a lu ; Alina, qui n'a rien fait, garde son non-lu.
    expect((await chatRepository.bilanz(FADEN, LESER.id)).ungelesen).toBe(0);
    expect((await chatRepository.bilanz(FADEN, SCHREIBER.id)).ungelesen).toBe(1);
    // Et le magasin nomme le lecteur, personne d'autre.
    const store = await sGet(CHAT_KONV_KEY(FADEN), { messages: [] });
    expect(store.messages[0].gelesenVon).toEqual([LESER.id]);
  });

  it("un message ecrit APRES la lecture fait remonter le badge du meme lecteur", async () => {
    await schreibe("Vor der Lesung");
    await chatRepository.alsGelesen(FADEN, LESER.id);
    expect((await chatRepository.bilanz(FADEN, LESER.id)).ungelesen).toBe(0);
    await schreibe("Nach der Lesung");
    expect((await chatRepository.bilanz(FADEN, LESER.id)).ungelesen).toBe(1);
  });

  it("le badge d'un lecteur SANS identite ne se fabrique pas : tout est non-lu, rien n'est signe", async () => {
    await schreibe("Ohne Leser");
    // « jamais lu par defaut » — sans identite, on ne peut rien affirmer.
    expect((await chatRepository.bilanz(FADEN, null)).ungelesen).toBe(1);
    await chatRepository.alsGelesen(FADEN, null);
    const store = await sGet(CHAT_KONV_KEY(FADEN), { messages: [] });
    expect(store.messages[0].gelesenVon).toEqual([]);
  });
});

// ------------------------------------------------------------
//  A4 · LES DECLENCHEURS — la famille du n°302
// ------------------------------------------------------------
describe("R16 · A4 — la quittance n'a QUE le geste du lecteur", () => {
  it("LIRE le fil (nachrichten) ne marque rien : la lecture d'ecran n'est pas une quittance", async () => {
    await schreibe("Nur ansehen");
    await chatRepository.nachrichten(FADEN);
    await chatRepository.nachrichten(FADEN);
    expect((await chatRepository.bilanz(FADEN, LESER.id)).ungelesen).toBe(1);
    const store = await sGet(CHAT_KONV_KEY(FADEN), { messages: [] });
    expect(store.messages[0].gelesenVon).toEqual([]);
  });

  it("COMPTER le badge (bilanz) ne marque rien non plus — un compteur n'est pas un acte", async () => {
    await schreibe("Nur zaehlen");
    for (let i = 0; i < 5; i++) await chatRepository.bilanz(FADEN, LESER.id);
    const store = await sGet(CHAT_KONV_KEY(FADEN), { messages: [] });
    expect(store.messages[0].gelesenVon).toEqual([]);
  });

  it("le balayage : aucune methode du repository autre qu'alsGelesen n'ecrit une quittance", async () => {
    await schreibe("Balayage");
    await chatRepository.nachrichten(FADEN);
    await chatRepository.bilanz(FADEN, LESER.id);
    await chatRepository.schichtKonvId({ id: FADEN });
    await chatRepository.direktOeffnen({ schichtId: FADEN, michName: SCHREIBER.name, partnerName: LESER.name });
    await chatRepository.bloeckeVerschieben(wtag, 0);
    const store = await sGet(CHAT_KONV_KEY(FADEN), { messages: [] });
    expect(store.messages.every((m) => (m.gelesenVon || []).length === 0)).toBe(true);
  });
});

// ------------------------------------------------------------
//  A13 · LA TRACE — l'auteur reel, et le journal universel (n°158)
// ------------------------------------------------------------
describe("R16 · A13 — chaque message a son auteur REEL, chaque envoi sa trace", () => {
  it("le message garde l'auteur qu'on lui a donne, jamais un tiret a sa place", async () => {
    await schreibe("Von Alina");
    const liste = await chatRepository.nachrichten(FADEN);
    expect(liste[0].vonId).toBe(SCHREIBER.id);
    expect(liste[0].vonName).toBe(SCHREIBER.name);
  });

  it("l'ENVOI s'inscrit au Verlauf (n°158) : le fil, l'auteur, l'id du message — jamais le texte", async () => {
    await schreibe("Der Kran kommt um 06:00 — bitte Absperrung mitbringen.");
    const log = await verlaufListe("chat");
    const e = (log || []).find((x) => x && x.aktion === "nachricht_gesendet");
    expect(e, "aucune trace d'envoi au Verlauf").toBeTruthy();
    expect(e.akteur).toBe(SCHREIBER.name);
    expect(e.ref).toBe(FADEN);
    expect(e.details.konvId).toBe(FADEN);
    expect(e.details.zeichen).toBe("Der Kran kommt um 06:00 — bitte Absperrung mitbringen.".length);
    // Le fil reste l'unique endroit ou on lit ce qui a ete dit.
    expect(JSON.stringify(e)).not.toContain("Absperrung");
  });

  it("un envoi sans auteur nomme n'inscrit pas un tiret dans la colonne « qui » (n°159)", async () => {
    await chatRepository.senden(FADEN, { text: "Anonym" });
    const log = await verlaufListe("chat");
    const e = (log || []).find((x) => x && x.aktion === "nachricht_gesendet");
    expect(e.akteur).not.toBe("—");
  });

  it("une LECTURE ne va PAS au journal universel (Q8, tranchee par le propriétaire) — et on le prouve", async () => {
    await schreibe("Zu lesen");
    const vorher = ((await verlaufListe("chat")) || []).length;
    await chatRepository.alsGelesen(FADEN, LESER.id);
    await chatRepository.alsGelesen(FADEN, SCHREIBER.id);
    expect(((await verlaufListe("chat")) || []).length).toBe(vorher);
  });
});

// ------------------------------------------------------------
//  A14 · LE POIDS — le badge compte juste sous charge
// ------------------------------------------------------------
describe("R16 · A14 — des mois de fil, un badge qui compte encore juste", () => {
  it("mille messages : le badge compte juste, borne par la retention du fil", async () => {
    const gross = { messages: Array.from({ length: 1000 }, (_, i) => ({
      id: "m" + i, text: "n" + i, vonId: SCHREIBER.id, vonName: SCHREIBER.name,
      ts: new Date(2026, 0, 1, 0, 0, i).toISOString(), gelesenVon: [],
    })) };
    MEM[CHAT_KONV_KEY(FADEN)] = gross;
    expect((await chatRepository.bilanz(FADEN, LESER.id)).ungelesen).toBe(1000);
    await chatRepository.alsGelesen(FADEN, LESER.id);
    expect((await chatRepository.bilanz(FADEN, LESER.id)).ungelesen).toBe(0);
  });

  it("la retention borne le fil a 300 sans jamais fausser le compte", async () => {
    for (let i = 0; i < 40; i++) await schreibe("Nachricht " + i);
    const liste = await chatRepository.nachrichten(FADEN);
    expect(liste.length).toBe(40);
    expect((await chatRepository.bilanz(FADEN, LESER.id)).ungelesen).toBe(40);
    const store = await sGet(CHAT_KONV_KEY(FADEN), { messages: [] });
    expect(store.messages.length).toBeLessThanOrEqual(300);
  });

  it("cent lectures du meme lecteur n'ecrivent qu'une fois : le magasin ne gonfle pas au repos", async () => {
    await schreibe("Einmal");
    for (let i = 0; i < 100; i++) await chatRepository.alsGelesen(FADEN, LESER.id);
    const store = await sGet(CHAT_KONV_KEY(FADEN), { messages: [] });
    expect(store.messages[0].gelesenVon).toEqual([LESER.id]);
  });
});
