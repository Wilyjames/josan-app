// ============================================================
//  04.09.2026 (20 h 05) — LE PROPRIÉTAIRE : « LES PROFILS NE REÇOIVENT PAS DE
//  NOTIFICATIONS CENTRALES QUAND ILS REÇOIVENT LES MESSAGES. »
//
//  CE QUI ÉTAIT MESURÉ, LES DEUX SENS DU MÊME FIL DE CHANTIER :
//   · `chatRepository.senden` (le chantier écrit au bureau) ne faisait sonner
//     PERSONNE. La question posée depuis le chantier attendait que quelqu'un
//     rouvre l'écran par hasard.
//   · `chatRepository.dispoSenden` (le bureau écrit au chantier) prévenait
//     l'équipe planifiée avec un payload écrit à la main, en
//     `prioritaet:'normal'` — un niveau qui n'existe pas dans la maison
//     (kritisch / wichtig / info) : `istOffen` le lisait « ne bloque jamais »,
//     donc la cloche n'entrait dans AUCUN badge. Et les autres profils du
//     bureau n'apprenaient rien : deux Einsatzleiter sur le même chantier
//     ignoraient ce que l'autre avait promis.
//
//  CE BANC TIENT QUATRE CHOSES :
//   ① la FABRIQUE pure (`chatNachrichtNotifs`) : un destinataire = une cloche,
//     jamais l'émetteur, ids déterministes, `ziel` juste des deux côtés ;
//   ② les DEUX PORTES passent par elle et rien d'autre ;
//   ③ un envoi VIDE ou INTERDIT ne fabrique aucune cloche ;
//   ④ la SOURCE du module `chat` ne construit plus un seul payload — deux
//     fabriques sur le même fait finissent par diverger (n°268/269).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { chatRepository, CHAT_KONV_KEY } from "../repository.js";
import { wochenFaeden, dispoChatRollen, istBaustellenFaden, direktKonvId } from "../logic.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { chatNachrichtNotifs, chatNotifBasis, chatVorschau, chatNotifIdsFuerKanal,
  CHAT_NACHRICHT_TYP, CHAT_VORSCHAU_MAX } from "../../notifications/ereignisse.js";

const QUELLE = readFileSync(
  fileURLToPath(new URL("../repository.js", import.meta.url)), "utf8");

// ------------------------------------------------------------
//  Une semaine à VENIR (fil vivant) et une semaine PASSÉE (fil archivé) —
//  bâties à partir d'aujourd'hui : le banc ne vieillit pas.
// ------------------------------------------------------------
const p2 = (n) => String(n).padStart(2, "0");
function wochenTag(montag) {
  const so = new Date(montag); so.setDate(so.getDate() + 6);
  return `${p2(montag.getDate())}.${p2(montag.getMonth() + 1)}`
    + `-${p2(so.getDate())}.${p2(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
}
function baueWoche(montag, namen = ["Dorian Hellmann", "Erika Bauer"]) {
  const tage = [0, 1, 2];
  const days = [];
  for (let d = 0; d < 7; d++) days.push(tage.includes(d) ? { uhrzeit: "07:00-16:00", kunde: "Kunde A" } : {});
  return {
    tag: wochenTag(montag), monday: montag,
    blocks: [{
      titles: ["Musterstraße 1"], addr: "Musterstraße 1", days,
      pers: namen.map((name) => ({
        perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d) ? { gemeldet: name, funktion: "Monteur" } : {})),
      })),
    }],
  };
}
const inTagen = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; };

const WOCHE = baueWoche(inTagen(2));   // dernier jour à venir → fil vivant
const ALT = baueWoche(inTagen(-30));   // toutes les journées passées → archivé
const KONV = () => wochenFaeden(WOCHE)[0].id;
const KONV_ALT = () => wochenFaeden(ALT)[0].id;

// Le lot réellement passé à la cloche — capturé À LA PORTE, sans écrire.
let lots = [];
let spion = null;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  setVerlaufAkteur({ name: "Sabine Einsatz", rolle: "einsatzleiter" });
  lots = [];
  spion = vi.spyOn(notificationsRepository, "sendeAlle")
    .mockImplementation(async (liste) => { lots.push(liste); return liste; });
});
afterEach(() => { if (spion) spion.mockRestore(); });

const alleGlocken = () => lots.flat();
const nachrichten = async (konvId) => ((await sGet(CHAT_KONV_KEY(konvId), { messages: [] })).messages || []);

// ============================================================
//  ① LA FABRIQUE PURE
// ============================================================
describe("CLOCHE CHAT ① — la fabrique pure", () => {
  const BASIS = { konvId: "b_01-01-07-01-27_b0", baustelle: "Musterstraße 1", msgId: "c-42" };

  it("un message du CHANTIER sonne chez CHAQUE profil qui peut répondre + la Teamleitung", () => {
    const rollen = dispoChatRollen(null);
    expect(rollen, "la matrice, pas une liste recopiée")
      .toEqual(["chefin", "einsatzleiter", "master", "material", "teamleiter"]);
    const notifs = chatNachrichtNotifs({ ...BASIS, vonMaId: "dorian-hellmann",
      vonName: "Dorian Hellmann", text: "Die Zufahrt ist gesperrt — was machen wir?",
      empfaengerRollen: rollen });
    expect(notifs).toHaveLength(5);
    expect(notifs.map((n) => n.an)).toEqual(rollen.map((r) => "dispo:" + r));
    for (const n of notifs) {
      expect(n.typ).toBe(CHAT_NACHRICHT_TYP);
      expect(n.prioritaet, "sinon aucun badge ne bouge").toBe("wichtig");
      expect(n.titel).toBe("Neue Nachricht: Musterstraße 1");
      expect(n.text).toBe("Dorian Hellmann: Die Zufahrt ist gesperrt — was machen wir?");
      expect(n.ziel).toEqual({ view: "msgs", konvId: BASIS.konvId });
    }
    expect(notifs.map((n) => n.id))
      .toEqual(rollen.map((r) => `chat:${BASIS.konvId}:c-42:dispo:${r}`));
  });

  it("un message du BUREAU sonne chez l'équipe ET chez les autres profils — jamais chez lui", () => {
    const rollen = dispoChatRollen(null, "einsatzleiter");
    expect(rollen).not.toContain("einsatzleiter");
    const notifs = chatNachrichtNotifs({ ...BASIS, vonRolle: "einsatzleiter",
      vonName: "Sabine Einsatz", text: "Schranke ab morgen zu.",
      empfaengerRollen: dispoChatRollen(null), // l'émetteur y est encore…
      empfaengerMaIds: ["dorian-hellmann", "erika-bauer", "sabine"] });
    // …et la fabrique le retire elle-même : la porte ne peut pas se tromper.
    expect(notifs.map((n) => n.an)).toEqual([
      "dispo:chefin", "dispo:master", "dispo:material", "dispo:teamleiter",
      "ma:dorian-hellmann", "ma:erika-bauer", "ma:sabine",
    ]);
    const ma = notifs.find((n) => n.an === "ma:dorian-hellmann");
    expect(ma.ziel, "le salarié lit ses fils dans son onglet Chat").toEqual({ tab: "chat" });
    expect(ma.id).toBe(`chat:${BASIS.konvId}:c-42:ma:dorian-hellmann`);
  });

  it("l'ÉMETTEUR MITARBEITER ne se prévient pas lui-même", () => {
    const notifs = chatNachrichtNotifs({ ...BASIS, vonMaId: "dorian-hellmann",
      vonName: "Dorian", text: "bin da", empfaengerMaIds: ["dorian-hellmann", "erika-bauer"] });
    expect(notifs.map((n) => n.an)).toEqual(["ma:erika-bauer"]);
  });

  it("LES IDS SONT DÉTERMINISTES — le même message ne fabrique jamais deux cloches", () => {
    const a = chatNachrichtNotifs({ ...BASIS, vonName: "Dorian", text: "eins",
      empfaengerRollen: ["teamleiter"] });
    const b = chatNachrichtNotifs({ ...BASIS, vonName: "Dorian", text: "eins",
      empfaengerRollen: ["teamleiter", "teamleiter"] }); // doublon d'appelant
    expect(b).toHaveLength(1);
    expect(a[0].id).toBe(b[0].id);
    // …un AUTRE message est un autre fait, donc une autre cloche.
    const c = chatNachrichtNotifs({ ...BASIS, msgId: "c-43", vonName: "Dorian",
      text: "zwei", empfaengerRollen: ["teamleiter"] });
    expect(c[0].id).not.toBe(a[0].id);
    expect(chatNotifBasis(BASIS.konvId, "c-42")).toBe(`chat:${BASIS.konvId}:c-42`);
    expect(chatNotifBasis(BASIS.konvId, "")).toBeNull();
  });

  it("SANS FIL, SANS MESSAGE, SANS DESTINATAIRE ou À VIDE : aucune cloche", () => {
    expect(chatNachrichtNotifs()).toEqual([]);
    expect(chatNachrichtNotifs({ konvId: "b_x_b0", empfaengerRollen: ["teamleiter"] })).toEqual([]);
    expect(chatNachrichtNotifs({ ...BASIS, text: "   ", empfaengerRollen: ["teamleiter"] }))
      .toEqual([]);
    expect(chatNachrichtNotifs({ ...BASIS, text: "Hallo" })).toEqual([]);
    // une pièce jointe SEULE se dit quand même : le fait existe.
    const [n] = chatNachrichtNotifs({ ...BASIS, text: "", datei: true, vonName: "Dorian",
      empfaengerRollen: ["teamleiter"] });
    expect(n.text).toBe("Dorian: 📎 Datei");
    // à défaut d'id de message, l'horodatage porte la clé — jamais `undefined`.
    const [t] = chatNachrichtNotifs({ konvId: "b_x_b0", msgId: null, ts: "2026-09-04T18:00:00.000Z",
      vonName: "Dorian", text: "spät", empfaengerRollen: ["teamleiter"] });
    expect(t.id).toBe("chat:b_x_b0:2026-09-04T18:00:00.000Z:dispo:teamleiter");
  });

  it("L'APERÇU EST BORNÉ — la cloche renvoie au fil, elle ne le raconte pas", () => {
    const lang = "A".repeat(200);
    expect(chatVorschau(lang)).toHaveLength(CHAT_VORSCHAU_MAX + 1); // + l'ellipse
    expect(chatVorschau("  zwei   Zeilen\nund mehr ")).toBe("zwei Zeilen und mehr");
    const [n] = chatNachrichtNotifs({ ...BASIS, vonName: "Dorian", text: lang,
      empfaengerRollen: ["teamleiter"] });
    expect(n.text.length).toBeLessThan(100);
  });

  it("UN FIL PRIVÉ n'est pas un fil de chantier", () => {
    expect(istBaustellenFaden("b_01-01_b0")).toBe(true);
    expect(istBaustellenFaden("s_01-01_b0_t2")).toBe(true);
    expect(istBaustellenFaden(direktKonvId("b_01-01_b0", "Dorian", "Erika"))).toBe(false);
    expect(istBaustellenFaden(null)).toBe(false);
  });

  it("LE RETRAIT (§11.1) ne vise que CE fil et CE lecteur", () => {
    const liste = [
      { id: "chat:F1:m1:ma:dorian", typ: CHAT_NACHRICHT_TYP },
      { id: "chat:F1:m2:ma:dorian", typ: CHAT_NACHRICHT_TYP },
      { id: "chat:F1:m1:ma:erika", typ: CHAT_NACHRICHT_TYP },
      { id: "chat:F2:m1:ma:dorian", typ: CHAT_NACHRICHT_TYP },
      { id: "chat:F1:m3:ma:dorian", typ: "anschlag" },
    ];
    expect(chatNotifIdsFuerKanal(liste, "F1", "ma:dorian"))
      .toEqual(["chat:F1:m1:ma:dorian", "chat:F1:m2:ma:dorian"]);
    expect(chatNotifIdsFuerKanal(liste, "F1", null)).toEqual([]);
  });
});

// ============================================================
//  ② LES DEUX PORTES
// ============================================================
describe("CLOCHE CHAT ② — les deux portes émettent le même lot", () => {
  it("`senden` (le chantier) prévient enfin le bureau — et personne d'autre", async () => {
    const konvId = KONV();
    const r = await chatRepository.senden(konvId, { text: "Die Zufahrt ist gesperrt.",
      vonId: "dorian-hellmann", vonName: "Dorian Hellmann", baustelle: "Musterstraße 1",
      sendeSchluessel: "s_eins" });
    expect(r.msg).toBeTruthy();
    expect(lots, "un seul lot pour un seul message").toHaveLength(1);
    const glocken = alleGlocken();
    expect(glocken.map((n) => n.an)).toEqual(
      dispoChatRollen(null).map((x) => "dispo:" + x));
    expect(glocken.every((n) => n.typ === CHAT_NACHRICHT_TYP)).toBe(true);
    expect(glocken[0].titel).toBe("Neue Nachricht: Musterstraße 1");
    expect(glocken[0].text).toContain("Dorian Hellmann:");
    expect(glocken[0].ziel).toEqual({ view: "msgs", konvId });
    // …et l'id porte le message RÉELLEMENT posé.
    expect(glocken[0].id).toBe(`chat:${konvId}:${r.msg.id}:dispo:chefin`);
  });

  it("`dispoSenden` (le bureau) prévient l'équipe ET les autres profils", async () => {
    const konvId = KONV();
    await chatRepository.dispoSenden(konvId,
      { text: "Schranke ist zu.", vonId: "sabine", vonName: "Sabine Einsatz",
        baustelle: "Musterstraße 1" },
      { drole: "einsatzleiter",
        empfaenger: [{ id: "dorian-hellmann" }, { id: "erika-bauer" }] });
    const ans = alleGlocken().map((n) => n.an);
    expect(ans).toContain("ma:dorian-hellmann");
    expect(ans).toContain("ma:erika-bauer");
    expect(ans).toContain("dispo:teamleiter");
    expect(ans).toContain("dispo:material");
    expect(ans, "jamais à l'émetteur").not.toContain("dispo:einsatzleiter");
  });

  it("LE REJEU d'un envoi ne refait pas sonner : même clé, même id de cloche", async () => {
    const konvId = KONV();
    const msg = { text: "Treffpunkt 05:30", vonId: "dorian-hellmann",
      vonName: "Dorian Hellmann", baustelle: "Musterstraße 1", sendeSchluessel: "s_zwei" };
    await chatRepository.senden(konvId, msg);
    const ersteIds = alleGlocken().map((n) => n.id);
    lots = [];
    await chatRepository.senden(konvId, msg);
    expect(alleGlocken().map((n) => n.id), "le rejeu retombe sur la même cloche")
      .toEqual(ersteIds);
    expect(await nachrichten(konvId)).toHaveLength(1);
  });

  it("UN FIL PRIVÉ ne sonne pas au bureau — une messagerie privée n'est pas une écoute", async () => {
    const konvId = direktKonvId(KONV(), "Dorian Hellmann", "Erika Bauer");
    const r = await chatRepository.senden(konvId, { text: "Holst du mich ab?",
      vonId: "dorian-hellmann", vonName: "Dorian Hellmann" });
    expect(r.msg).toBeTruthy();
    expect(lots, "le message est posé, aucune cloche ne part").toEqual([]);
  });

  it("OUVRIR LE FIL SOLDE SA CLOCHE — et seulement celle de ce lecteur", async () => {
    const konvId = KONV();
    spion.mockRestore(); spion = null; // ici on veut la VRAIE cloche
    await chatRepository.dispoSenden(konvId,
      { text: "Schranke ist zu.", vonId: "sabine", vonName: "Sabine Einsatz",
        baustelle: "Musterstraße 1" },
      { drole: "einsatzleiter",
        empfaenger: [{ id: "dorian-hellmann" }, { id: "erika-bauer" }] });
    const boite = async (id) => (await notificationsRepository.list({ art: "ma", id }))
      .filter((n) => n.typ === CHAT_NACHRICHT_TYP);
    expect(await boite("dorian-hellmann")).toHaveLength(1);
    await chatRepository.alsGelesen(konvId, "dorian-hellmann");
    expect(await boite("dorian-hellmann"), "lire, c'est solder").toHaveLength(0);
    expect(await boite("erika-bauer"), "celle du voisin ne bouge pas").toHaveLength(1);
  });
});

// ============================================================
//  ③ RIEN NE SONNE POUR RIEN
// ============================================================
describe("CLOCHE CHAT ③ — un envoi vide ou interdit n'émet rien", () => {
  it("un message VIDE ne pose ni bulle ni cloche (les deux portes)", async () => {
    const konvId = KONV();
    expect(await chatRepository.senden(konvId, { text: "   " })).toEqual({ leer: true });
    expect(await chatRepository.dispoSenden(konvId, { text: "   " },
      { drole: "einsatzleiter" })).toEqual({ leer: true });
    expect(lots).toEqual([]);
    expect(await nachrichten(konvId)).toEqual([]);
  });

  it("un profil SANS DROIT n'écrit pas, donc ne fait sonner personne", async () => {
    const r = await chatRepository.dispoSenden(KONV(), { text: "Ich mische mich ein." },
      { drole: "lohn" });
    expect(r).toEqual({ verboten: "keinRecht" });
    expect(lots).toEqual([]);
  });

  it("un fil ARCHIVÉ et une vue EMPRUNTÉE restent muets", async () => {
    expect(await chatRepository.senden(KONV_ALT(), { text: "zu spät",
      vonId: "dorian-hellmann", vonName: "Dorian" })).toEqual({ verboten: "archiviert" });
    expect(await chatRepository.senden(KONV(), { text: "geliehen",
      vonId: "dorian-hellmann", vonName: "Dorian" }, { nurLesen: true }))
      .toEqual({ verboten: "nurLesen" });
    expect(lots).toEqual([]);
  });
});

// ============================================================
//  ④ UNE SEULE FABRIQUE — LA SOURCE LE DIT
// ============================================================
describe("CLOCHE CHAT ④ — aucun payload n'est bricolé dans le module chat", () => {
  it("`repository.js` appelle la fabrique pure et n'écrit aucun payload à la main", () => {
    expect(QUELLE).toContain("chatNachrichtNotifs");
    // Les marques d'un payload écrit à la main : un titre, un type, une adresse.
    expect(QUELLE, "un titre de cloche écrit ici").not.toMatch(/\btitel\s*:/);
    expect(QUELLE, "un type de cloche écrit ici").not.toMatch(/\btyp\s*:\s*["'`]/);
    expect(QUELLE, "une adresse de cloche écrite ici").not.toMatch(/an\s*:\s*["'`](ma|dispo|konto):/);
    expect(QUELLE, "une priorité écrite ici").not.toMatch(/prioritaet\s*:/);
  });

  it("aucun autre fichier du module ne construit de cloche", () => {
    for (const rel of ["../logic.js", "../hooks.js",
      "../components/MaChatSchichten.jsx", "../components/DispoChatFaeden.jsx"]) {
      const src = readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
      expect(src, rel).not.toMatch(/prioritaet\s*:/);
      expect(src, rel).not.toMatch(/an\s*:\s*["'`](ma|dispo):/);
    }
  });
});
