// ============================================================
//  R16 · BATTERIE V10, JOUEE EN MACHINE LE 03.09.2026
//  A1 (les droits du lieu) · A3 (le cycle de vie) · A5 (les bords) ·
//  A6 (la repetition) · A7 (la panne) · A12 (le temps) ·
//  TRANSVERSAL : repetition, panne, concurrence.
//
//  CE QUI EST JOUE ICI : le geste d'ENVOI, par la porte reelle
//  (`chatRepository.senden`), sur le magasin en memoire — et les DEUX graves
//  restes ouverts autour de MaChatSchichten.jsx l.144 apres la nuit du
//  02-03.09 :
//   ① la cle d'envoi de Q31 etait une GARDE MORTE (aucun appelant n'en
//     fabriquait : `grep sendeSchluessel src/` ne trouvait que le module) ;
//   ② le verdict rendu par le repository (`{ verboten }`, `{ leer }`) n'etait
//     lu par PERSONNE : un envoi refuse effacait le brouillon en silence.
//  Les deux sont reparees dans la propriete R16 ; ce banc en est la preuve.
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setDemo, MEM, sGet } from "../../../lib/storage.js";
import { chatRepository, CHAT_KONV_KEY } from "../repository.js";
import { neuerSendeSchluessel, sendeGelungen, darfSenden, konvArchiviert,
  nachrichtLeer, direktKonvId } from "../logic.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";

const ICH = { id: "ma-dorian", name: "Dorian Hellmann" };
const FADEN = "konv-r16-a6";
const SCHIRM = path.join(process.cwd(), "src", "modules", "chat", "components", "MaChatSchichten.jsx");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

// ------------------------------------------------------------
//  A6 / A7 · LE REJEU APRES COUPURE — ① LA CLE D'ENVOI VIT ENFIN
// ------------------------------------------------------------
describe("R16 · A6+A7 — l'envoi rejoue apres coupure ne fabrique pas un second message", () => {
  it("la meme cle d'envoi, jouee deux fois, laisse UN seul message dans le fil", async () => {
    const k = neuerSendeSchluessel(FADEN, ICH.id);
    const a = await chatRepository.senden(FADEN, { text: "Kran kommt um 06:00", vonId: ICH.id, vonName: ICH.name, sendeSchluessel: k });
    const b = await chatRepository.senden(FADEN, { text: "Kran kommt um 06:00", vonId: ICH.id, vonName: ICH.name, sendeSchluessel: k });
    expect(b.doppelt).toBe(true);
    expect(b.msg.id).toBe(a.msg.id);
    expect((await chatRepository.nachrichten(FADEN)).length).toBe(1);
  });

  it("une cle NEUVE (« ok » reellement retape) pose bien un second message : la repetition volontaire reste possible", async () => {
    await chatRepository.senden(FADEN, { text: "ok", vonId: ICH.id, vonName: ICH.name, sendeSchluessel: neuerSendeSchluessel(FADEN, ICH.id) });
    await chatRepository.senden(FADEN, { text: "ok", vonId: ICH.id, vonName: ICH.name, sendeSchluessel: neuerSendeSchluessel(FADEN, ICH.id) });
    expect((await chatRepository.nachrichten(FADEN)).length).toBe(2);
  });

  it("sans cle (l'ancien monde), deux envois du meme texte font DEUX messages — c'est la faute que ① ferme", async () => {
    await chatRepository.senden(FADEN, { text: "ok", vonId: ICH.id, vonName: ICH.name });
    await chatRepository.senden(FADEN, { text: "ok", vonId: ICH.id, vonName: ICH.name });
    expect((await chatRepository.nachrichten(FADEN)).length).toBe(2);
  });

  it("le rejeu n'ecrit pas une SECONDE trace au Verlauf non plus", async () => {
    const k = neuerSendeSchluessel(FADEN, ICH.id);
    await chatRepository.senden(FADEN, { text: "Einmal", vonId: ICH.id, vonName: ICH.name, sendeSchluessel: k });
    await chatRepository.senden(FADEN, { text: "Einmal", vonId: ICH.id, vonName: ICH.name, sendeSchluessel: k });
    const log = (await verlaufListe("chat")) || [];
    expect(log.filter((x) => x && x.aktion === "nachricht_gesendet").length).toBe(1);
  });

  it("deux cles fabriquees a la suite ne se ressemblent pas — elles nomment deux REDACTIONS", () => {
    const a = neuerSendeSchluessel(FADEN, ICH.id);
    const b = neuerSendeSchluessel(FADEN, ICH.id);
    expect(a).not.toBe(b);
    expect(a.startsWith("s_")).toBe(true);
    expect(a).toContain("ma-dorian");
  });

  it("l'ECRAN fabrique enfin cette cle et la GARDE tant que le brouillon n'est pas parti (garde morte fermee)", () => {
    const src = readFileSync(SCHIRM, "utf8");
    expect(src).toContain("neuerSendeSchluessel(aktiv.konvId, michId)");
    expect(src).toContain("sendeSchluessel: schluesselRef.current");
    // Elle ne se jette QUE sur un envoi reellement pose.
    const bloc = src.slice(src.indexOf("if (verdikt.gesendet)"), src.indexOf("} else {", src.indexOf("if (verdikt.gesendet)")));
    expect(bloc).toContain("schluesselRef.current = null");
  });

  it("SECOND BORD · la piece jointe suit la cle : un rejeu ne re-enregistre pas un fichier orphelin", () => {
    const src = readFileSync(SCHIRM, "utf8");
    // Le fichier n'est prepare/enregistre QUE si la redaction n'en a pas deja un.
    expect(src).toContain("if (!anhangRef.current) {");
    const bloc = src.slice(src.indexOf("if (verdikt.gesendet)"), src.indexOf("} else {", src.indexOf("if (verdikt.gesendet)")));
    expect(bloc).toContain("anhangRef.current = null");
    // Un seul saveFile dans tout l'ecran : aucun second chemin d'ecriture.
    expect(src.split("await saveFile(").length - 1).toBe(1);
  });

  it("SECOND BORD · ouvrir un fil PRIVE hors ligne ne part plus en rejet non capture (RPC de `tables`)", () => {
    const src = readFileSync(SCHIRM, "utf8");
    const bloc = src.slice(src.indexOf("const oeffneDirekt"), src.indexOf("if (aktiv)"));
    expect(bloc).toContain("chatRepository.direktOeffnen(");
    // 12.10.2026 · n°479 — CE QUE CE CAS GARDE EST INTACT : le rejet est
    // CAPTURÉ (pas de rejet non capturé depuis un onClick), il va au journal
    // technique, et un `konvId` nul n'ouvre PAS un fil fantôme. Ce qui
    // s'ajoute est la phrase à l'écran : le geste qui n'aboutit pas le dit
    // désormais à l'homme, au lieu de ne le dire qu'à la console.
    expect(bloc).toContain("catch (e) {");
    expect(bloc).toContain("console.warn(\"[chat] direktOeffnen\", e);");
    expect(bloc, "le rejet ne traverse pas").toMatch(/catch \(e\) \{[\s\S]{0,200}?return;\s*\}/);
    expect(bloc, "un fil introuvable ne s'ouvre pas")
      .toMatch(/if \(!konvId\) \{ setOeffnenFehler\([^)]*\); return; \}/);
    expect(bloc, "et il le dit à l'écran (n°479)").toContain("setOeffnenFehler(");
  });
});

// ------------------------------------------------------------
//  ② LE VERDICT DU REPOSITORY EST ENFIN LU
// ------------------------------------------------------------
describe("R16 · A1+A5 — un envoi refuse est DIT, et le brouillon n'est plus efface en silence", () => {
  it("sendeGelungen lit les quatre retours reels de la maison", () => {
    expect(sendeGelungen({ msg: { id: "c-1" } })).toEqual({ gesendet: true, grund: null });
    expect(sendeGelungen({ ok: true })).toEqual({ gesendet: true, grund: null });
    expect(sendeGelungen({ msg: { id: "c-1" }, doppelt: true })).toEqual({ gesendet: true, grund: null });
    expect(sendeGelungen({ verboten: "archiviert" })).toEqual({ gesendet: false, grund: "archiviert" });
    expect(sendeGelungen({ verboten: "nurLesen" })).toEqual({ gesendet: false, grund: "nurLesen" });
    expect(sendeGelungen({ leer: true })).toEqual({ gesendet: false, grund: "leer" });
  });

  it("un retour absent ou illisible n'est PAS un succes : le brouillon survit au doute", () => {
    expect(sendeGelungen(undefined).gesendet).toBe(false);
    expect(sendeGelungen(null).gesendet).toBe(false);
    expect(sendeGelungen({}).gesendet).toBe(false);
    expect(sendeGelungen("ok").gesendet).toBe(false);
  });

  it("le verdict rendu par la PORTE REELLE sur un fil archive se lit bien comme un refus", async () => {
    const r = await chatRepository.senden("s_13-07-19-07-26_b0_t0", { text: "Zu spaet", vonId: ICH.id }, {});
    expect(r.verboten).toBe("archiviert");
    expect(sendeGelungen(r).gesendet).toBe(false);
  });

  it("l'ECRAN ne vide plus le brouillon que sur un envoi POSE, et dit le motif avec un mot qu'il porte deja", () => {
    const src = readFileSync(SCHIRM, "utf8");
    expect(src).toContain("const verdikt = sendeGelungen(r)");
    expect(src).toContain("if (verdikt.gesendet)");
    // Aucun `setTxt("")` hors de la branche du succes.
    const stellen = src.split("setTxt(\"\")").length - 1;
    expect(stellen).toBe(1);
    // Les deux mots du refus sont ceux, deja traduits, des l.243/247 : aucune
    // phrase allemande neuve n'entre a l'ecran (A8).
    expect(src).toContain("tt(MA_ANSICHT_SPERRWORT)");
    expect(src).toContain("Diese Baustelle ist abgeschlossen");
  });
});

// ------------------------------------------------------------
//  A1 / A3 / A12 · LA LECTURE SEULE VIT DES DEUX COTES
// ------------------------------------------------------------
describe("R16 · A1+A3+A12 — « fil archive = lecture seule », ecran ET reseau", () => {
  it("le repository refuse l'ecriture dans un fil de semaine passee, quel que soit l'appelant", async () => {
    const r = await chatRepository.senden("s_13-07-19-07-26_b0_t0", { text: "Nachtrag", vonId: ICH.id });
    expect(r.verboten).toBe("archiviert");
    expect(await sGet(CHAT_KONV_KEY("s_13-07-19-07-26_b0_t0"), null)).toBe(null);
  });

  it("la vue empruntee (R6) est refusee par le RESEAU meme si l'ecran l'a oubliee", async () => {
    const r = await chatRepository.senden(FADEN, { text: "Im Namen eines anderen", vonId: ICH.id }, { nurLesen: true });
    expect(r.verboten).toBe("nurLesen");
    expect(await sGet(CHAT_KONV_KEY(FADEN), null)).toBe(null);
  });

  it("le fil PRIVE d'une semaine passee est archive lui aussi — il suit son fil porteur", () => {
    const priv = direktKonvId("s_13-07-19-07-26_b0_t0", "Dorian Hellmann", "Alina Bogdan");
    expect(konvArchiviert(priv, new Date(2026, 8, 3))).toBe(true);
  });

  it("un id qui ne porte AUCUNE semaine datable n'est pas ferme d'office — on ne ferme que ce qu'on SAIT ferme", () => {
    expect(konvArchiviert("konv-serveur-uuid")).toBe(null);
    expect(darfSenden({ archiviert: konvArchiviert("konv-serveur-uuid") === true }, {}).ok).toBe(true);
  });

  it("un fil de la semaine EN COURS reste ouvert (le bord du dernier jour)", () => {
    // La Baustelle n'est archivee que quand TOUTES ses journees sont passees.
    expect(konvArchiviert("b_13-07-19-07-26_b0", new Date(2026, 6, 19))).toBe(false);
    expect(konvArchiviert("b_13-07-19-07-26_b0", new Date(2026, 6, 20))).toBe(true);
  });
});

// ------------------------------------------------------------
//  A5 · LES BORDS DU MESSAGE
// ------------------------------------------------------------
describe("R16 · A5 — les bords : le vide, les espaces, la piece jointe seule", () => {
  it("le message vide est refuse, et RIEN n'est ecrit au magasin", async () => {
    const r = await chatRepository.senden(FADEN, { text: "", vonId: ICH.id });
    expect(r.leer).toBe(true);
    expect(await sGet(CHAT_KONV_KEY(FADEN), null)).toBe(null);
  });

  it("« des espaces seuls » est le meme vide", async () => {
    expect((await chatRepository.senden(FADEN, { text: "   \n\t ", vonId: ICH.id })).leer).toBe(true);
    expect(nachrichtLeer({ text: "   " })).toBe(true);
  });

  it("une piece jointe SANS texte passe — c'est la regle ecrite (photo d'acces, LN)", async () => {
    const r = await chatRepository.senden(FADEN, { text: "", dateiId: "f-1", dateiName: "zufahrt.jpg", vonId: ICH.id });
    expect(r.msg).toBeTruthy();
    expect((await chatRepository.nachrichten(FADEN)).length).toBe(1);
  });

  it("le vide refuse n'ecrit AUCUNE trace au Verlauf — un refus n'est pas un acte", async () => {
    await chatRepository.senden(FADEN, { text: "  ", vonId: ICH.id });
    expect(((await verlaufListe("chat")) || []).length).toBe(0);
  });
});

// ------------------------------------------------------------
//  TRANSVERSAL · CONCURRENCE — deux ecrivains dans le meme fil
// ------------------------------------------------------------
describe("R16 · transversal concurrence — deux ecrivains, aucun message perdu", () => {
  it("cinq envois lances ENSEMBLE laissent cinq messages (la file d'ecritures serialisees)", async () => {
    await Promise.all([
      chatRepository.senden(FADEN, { text: "A", vonId: "ma-a", vonName: "Alina" }),
      chatRepository.senden(FADEN, { text: "B", vonId: "ma-b", vonName: "Bogdan" }),
      chatRepository.senden(FADEN, { text: "C", vonId: "ma-c", vonName: "Cristi" }),
      chatRepository.senden(FADEN, { text: "D", vonId: "ma-d", vonName: "Dorian" }),
      chatRepository.senden(FADEN, { text: "E", vonId: "ma-e", vonName: "Elena" }),
    ]);
    const liste = await chatRepository.nachrichten(FADEN);
    expect(liste.length).toBe(5);
    expect(new Set(liste.map((m) => m.vonId)).size).toBe(5);
  });

  it("deux LECTURES simultanees du meme lecteur ne se doublent pas dans gelesenVon", async () => {
    await chatRepository.senden(FADEN, { text: "Gelesen?", vonId: "ma-a", vonName: "Alina" });
    await Promise.all([
      chatRepository.alsGelesen(FADEN, ICH.id),
      chatRepository.alsGelesen(FADEN, ICH.id),
      chatRepository.alsGelesen(FADEN, ICH.id),
    ]);
    const store = await sGet(CHAT_KONV_KEY(FADEN), { messages: [] });
    expect(store.messages[0].gelesenVon).toEqual([ICH.id]);
  });

  it("un envoi et une lecture lances ensemble ne s'ecrasent pas l'un l'autre", async () => {
    await chatRepository.senden(FADEN, { text: "Erste", vonId: "ma-a", vonName: "Alina" });
    await Promise.all([
      chatRepository.senden(FADEN, { text: "Zweite", vonId: "ma-a", vonName: "Alina" }),
      chatRepository.alsGelesen(FADEN, ICH.id),
    ]);
    const liste = await chatRepository.nachrichten(FADEN);
    expect(liste.length).toBe(2);
  });
});
