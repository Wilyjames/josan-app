// ============================================================
//  R16 — CHAT, BRETT ET MESSAGES · les deux backends du chat.
//
//  CE QUI A FAIT NAITRE CE BANC : le module chat porte DEUX backends pour
//  les MEMES gestes — `kv` (le local, la demo) et `tables` (Supabase). La
//  facade `chatRepository` choisit l'un ou l'autre selon un levier
//  (`chatBackend()`, repository.js l.26-29) que la Disposition peut bouger
//  depuis System-Health. Le meme clic, le meme jour, n'ecrit donc pas la
//  meme chose selon un reglage que le lecteur ne voit pas.
//
//  CE QUI EST MESURE ICI : le TEXTE des deux blocs, lu VERBATIM a la source
//  (readFileSync), et la logique pure exercee sur ses bords. On ne suppose
//  pas ce que le backend `tables` fait : on lit ce qu'il est ecrit qu'il
//  fait, et on compare a la regle que la maison a elle-meme ecrite en
//  commentaire au-dessus de `invalidate` (l.34-37) et dans la garde de
//  `kv.senden` (l.49-50).
//
//  Territoire R16, rubriques A1 (ecran ET reseau), A2 (un chiffre suivi de
//  bout en bout), A5 (le message vide), A7 (la panne), A13 (l'auteur reel).
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setDemo, MEM } from "../../../lib/storage.js";
import { chatRepository, CHAT_KONV_KEY } from "../repository.js";
import { chatBilanz, sortNachrichten, baueChatNachricht, direktKonvId } from "../logic.js";

const REPO_PFAD = path.join(process.cwd(), "src", "modules", "chat", "repository.js");
const LOGIK_PFAD = path.join(process.cwd(), "src", "modules", "chat", "logic.js");
const TEXTE = readFileSync(REPO_PFAD, "utf8");
const LOGIK_TEXTE = readFileSync(LOGIK_PFAD, "utf8");

// Les deux blocs, decoupes a leurs charnieres reelles (commentaires de section).
const BLOC_KV = TEXTE.slice(TEXTE.indexOf("const kv = {"), TEXTE.indexOf("//  Backend TABLES"));
const BLOC_TABLES = TEXTE.slice(TEXTE.indexOf("const tables = {"), TEXTE.indexOf("//  Facade") >= 0
  ? TEXTE.indexOf("//  Facade")
  : TEXTE.indexOf("const backends = {"));

/** Corps d'une methode d'un bloc backend : de `async <nom>(` a la suivante. */
function methode(bloc, name, nachfolger) {
  const a = bloc.indexOf("async " + name + "(");
  if (a < 0) return "";
  const b = nachfolger ? bloc.indexOf("async " + nachfolger + "(", a + 1) : -1;
  return bloc.slice(a, b > a ? b : bloc.length);
}

describe("R16 · les deux blocs backend existent bien la ou on les lit", () => {
  it("le decoupage du fichier source est valide (sinon les bancs suivants ne mesurent rien)", () => {
    expect(BLOC_KV.length).toBeGreaterThan(200);
    expect(BLOC_TABLES.length).toBeGreaterThan(200);
    expect(BLOC_KV).toContain("async alsGelesen(");
    expect(BLOC_TABLES).toContain("async alsGelesen(");
  });
});

// ------------------------------------------------------------
//  A2 · LE BADGE QUI NE REDESCEND PAS EN MODE TABLES
//
//  La maison a ecrit sa regle au-dessus de `invalidate` (repository.js
//  l.34-37) : « Les badges non-lus (useSchichtUnread, queryKey
//  ["chat-unread", ...]) doivent suivre CHAQUE senden/alsGelesen — sinon
//  ils restent figes apres lecture. »
//  `kv.alsGelesen` (l.75) appelle `invalidate(konvId)`. `tables.alsGelesen`
//  (l.175-185) ne l'appelle pas : il ecrit `letzte_lesung_am` et s'arrete.
//  Le badge « 3 neu » reste donc a 3 apres que l'homme a tout lu.
// ------------------------------------------------------------
describe("R16 A2 · le badge doit suivre CHAQUE alsGelesen — la regle que la maison s'est donnee", () => {
  it("kv.alsGelesen tient la regle : il invalide le badge", () => {
    expect(methode(BLOC_KV, "alsGelesen", "bilanz")).toContain("invalidate(");
  });

  it.fails("tables.alsGelesen tient la MEME regle", () => {
    // Aujourd'hui : le corps de tables.alsGelesen ne contient aucun
    // `invalidate(` — le badge reste fige apres lecture en mode tables.
    expect(methode(BLOC_TABLES, "alsGelesen", "bilanz")).toContain("invalidate(");
  });

  it.fails("tables.alsGelesen regarde si le serveur a REFUSE son ecriture", () => {
    // `await supabase.from(...).update(...).eq(...).eq(...)` — la reponse
    // `{ error }` n'est jamais lue. Hors ligne, ou 401 (session morte), la
    // quittance de lecture n'est ecrite NULLE PART et l'app n'en dit rien :
    // le lecteur croit avoir lu, le serveur ne le sait pas.
    const korpus = methode(BLOC_TABLES, "alsGelesen", "bilanz");
    expect(korpus).toMatch(/error/);
  });
});

// ------------------------------------------------------------
//  A5 · LE MESSAGE VIDE
//
//  `kv.senden` (l.49-50) refuse un message sans texte ET sans piece jointe :
//    const t = String((msg && msg.text) || "").trim();
//    if (!t && !(msg && (msg.dateiName || msg.dateiId))) return { leer: true };
//  `tables.senden` (l.162-173) n'a AUCUNE garde : il compose
//    const zeile = { konversation_id: kid, text: (msg && msg.text) || null };
//  et insere. Un message vide part donc, et remonte comme une bulle sans
//  texte dans le fil de toute l'equipe.
// ------------------------------------------------------------
describe("R16 A5 · le message vide", () => {
  it("kv.senden refuse un message sans texte ni piece jointe", () => {
    expect(methode(BLOC_KV, "senden", "alsGelesen")).toContain("leer");
  });

  it.fails("tables.senden refuse le MEME message vide", () => {
    const korpus = methode(BLOC_TABLES, "senden", "alsGelesen");
    expect(korpus).toMatch(/leer|trim\(\)/);
  });
});

// ------------------------------------------------------------
//  A13 · L'AUTEUR REEL
//
//  `tables.nachrichten` (l.157-160) reconstruit chaque message avec
//  `vonName: null` en dur. L'ecran (MaChatSchichten.jsx l.209 et 212) affiche
//  `m.vonName` et le donne a <Initialen name={m.vonName} /> : en mode tables,
//  toutes les bulles des collegues sont ANONYMES.
//  Meme ligne : `gelesenVon: []` en dur — la trace de lecture par personne
//  n'existe pas de ce cote.
// ------------------------------------------------------------
describe("R16 A13 · chaque message porte son auteur reel", () => {
  it.fails("tables.nachrichten ne met pas l'auteur a null en dur", () => {
    expect(methode(BLOC_TABLES, "nachrichten", "senden")).not.toContain("vonName: null");
  });

  it("l'ecran, lui, affiche bien vonName (donc un null se voit)", () => {
    const jsx = readFileSync(
      path.join(process.cwd(), "src", "modules", "chat", "components", "MaChatSchichten.jsx"), "utf8");
    expect(jsx).toContain("m.vonName");
  });
});

// ------------------------------------------------------------
//  A7 · LA PANNE — « ni perdu ni double au retour »
//
//  `baueChatNachricht` (logic.js l.180-181) fabrique l'id du message
//  LUI-MEME : "c-" + Date.now() + "-" + Math.random(). L'appelant ne peut
//  donc pas proposer une cle d'envoi stable. Consequence : un envoi
//  reessaye apres une coupure (l'insert etait passe, la reponse s'est
//  perdue) fabrique un SECOND message. Aucune des deux voies n'a de garde
//  de rejeu.
// ------------------------------------------------------------
describe("R16 A7 · un envoi rejoue apres coupure", () => {
  it("mesure : deux fabrications du MEME texte donnent deux ids differents", () => {
    const a = baueChatNachricht({ text: "Bin da", vonId: "p1", ts: "2026-09-02T05:30:00.000Z" });
    const b = baueChatNachricht({ text: "Bin da", vonId: "p1", ts: "2026-09-02T05:30:00.000Z" });
    expect(a.id).not.toBe(b.id);
  });

  it.fails("le chat accepte une cle d'envoi fournie par l'appelant (idempotence de rejeu)", () => {
    // Il n'existe aucun parametre de deduplication cote envoi : ni dans
    // `senden` (kv comme tables), ni dans `baueChatNachricht`.
    const korpusKv = methode(BLOC_KV, "senden", "alsGelesen");
    const korpusTb = methode(BLOC_TABLES, "senden", "alsGelesen");
    expect(korpusKv + korpusTb).toMatch(/sendeSchluessel|clientId|idempot/i);
  });
});

// ------------------------------------------------------------
//  A1 / A3 · LA LECTURE SEULE N'EXISTE QU'A L'ECRAN
//
//  Deux regles de lecture seule vivent dans le JSX et NULLE PART ailleurs :
//    • `nurLesen` (la vue empruntee, frontiere R6) ;
//    • `archiviert` (le fil d'un Schicht passe, A3/A12).
//  MaChatSchichten.jsx : `if (nurLesen || (!t && !anhang) || archiviert || busy) return;`
//  Ni `chat/logic.js` ni `chat/repository.js` ne connaissent ces deux mots :
//  `chatRepository.senden(<fil archive>, msg)` ecrit sans un mot. A1 exige
//  « ecran ET reseau ».
// ------------------------------------------------------------
describe("R16 A1 · la lecture seule doit vivre ailleurs que dans le JSX", () => {
  it("l'ecran, lui, connait les deux mots", () => {
    const jsx = readFileSync(
      path.join(process.cwd(), "src", "modules", "chat", "components", "MaChatSchichten.jsx"), "utf8");
    expect(jsx).toContain("nurLesen");
    expect(jsx).toContain("archiviert");
  });

  it.fails("le repository/la logique pure portent la regle « fil archive = lecture seule »", () => {
    expect(TEXTE + LOGIK_TEXTE).toMatch(/darfSenden|schreibgeschuetzt|(archiviert[\s\S]{0,80}return\s*\{?\s*(leer|verboten))/);
  });
});

// ------------------------------------------------------------
//  Ce qui est SAIN — mesure, pas supposition (backend kv, mode DEMO/memoire)
// ------------------------------------------------------------
describe("R16 · backend kv — ce qui tient", () => {
  const KONV = "s_test-r16_b0_t0";
  beforeEach(() => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
  });
  afterEach(() => { setDemo(false); });

  it("un message vide (espaces seuls, aucune piece jointe) est refuse et n'ecrit rien", async () => {
    const r = await chatRepository.senden(KONV, { text: "   ", vonId: "p1", vonName: "Anna" });
    expect(r).toEqual({ leer: true });
    expect(MEM[CHAT_KONV_KEY(KONV)]).toBeUndefined();
  });

  it("un message a piece jointe SANS texte passe (c'est la regle ecrite)", async () => {
    const r = await chatRepository.senden(KONV, { text: "", dateiId: "f1", dateiName: "LN.pdf", vonId: "p1" });
    expect(r.msg && r.msg.dateiId).toBe("f1");
  });

  it("alsGelesen est idempotent : deux clics ne changent rien la seconde fois", async () => {
    await chatRepository.senden(KONV, { text: "Treffpunkt 05:30", vonId: "ben", vonName: "Ben" });
    await chatRepository.alsGelesen(KONV, "anna");
    const nach1 = JSON.stringify(MEM[CHAT_KONV_KEY(KONV)]);
    await chatRepository.alsGelesen(KONV, "anna");
    expect(JSON.stringify(MEM[CHAT_KONV_KEY(KONV)])).toBe(nach1);
    expect((await chatRepository.bilanz(KONV, "anna")).ungelesen).toBe(0);
  });

  it("le badge : monte chez le lecteur, jamais chez l'auteur, redescend a la lecture", async () => {
    await chatRepository.senden(KONV, { text: "Zufahrt Ostseite", vonId: "ben", vonName: "Ben" });
    expect((await chatRepository.bilanz(KONV, "anna")).ungelesen).toBe(1);
    expect((await chatRepository.bilanz(KONV, "ben")).ungelesen).toBe(0);
    await chatRepository.alsGelesen(KONV, "anna");
    expect((await chatRepository.bilanz(KONV, "anna")).ungelesen).toBe(0);
  });

  it("alsGelesen sans identite n'ecrit rien — jamais « lu par defaut »", async () => {
    await chatRepository.senden(KONV, { text: "Hallo", vonId: "ben", vonName: "Ben" });
    const vorher = JSON.stringify(MEM[CHAT_KONV_KEY(KONV)]);
    await chatRepository.alsGelesen(KONV, null);
    expect(JSON.stringify(MEM[CHAT_KONV_KEY(KONV)])).toBe(vorher);
  });

  it("chatBilanz tient ses bords : store nul, vide, sans lecteur", () => {
    expect(chatBilanz(null, "anna")).toEqual({ gesamt: 0, ungelesen: 0 });
    expect(chatBilanz({ messages: [] }, "anna")).toEqual({ gesamt: 0, ungelesen: 0 });
    expect(chatBilanz({ messages: [{ id: "1", vonId: "ben" }] }, null).ungelesen).toBe(1);
  });

  it("chatBilanz tient la charge : mille messages, le compte reste juste", () => {
    const messages = Array.from({ length: 1000 }, (_, i) => ({
      id: "m" + i, vonId: i % 2 ? "ben" : "anna", gelesenVon: [],
    }));
    expect(chatBilanz({ messages }, "anna")).toEqual({ gesamt: 1000, ungelesen: 500 });
  });

  it("sortNachrichten supporte un message sans ts sans lever", () => {
    const arr = sortNachrichten({ messages: [{ id: "b", ts: "2026-01-02T00:00:00.000Z" }, { id: "a" }] });
    expect(arr.map((m) => m.id)).toEqual(["a", "b"]);
  });

  it("direktKonvId reste symetrique, y compris avec accents et espaces surnumeraires", () => {
    expect(direktKonvId("s_x_b0_t0", "  Renée  Müller ", "Ben Klar"))
      .toBe(direktKonvId("s_x_b0_t0", "Ben Klar", "Renée Müller"));
  });
});
