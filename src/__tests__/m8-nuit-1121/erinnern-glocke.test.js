// ============================================================
//  NUIT 21.11.2026 (M8.planung) — « UNBESTÄTIGTE ERINNERN » ÉCRIT UNE MITTEILUNG
//  ET NE SONNE PAS.
//
//  Board « Wer hat nicht bestätigt » (vue `unbest`, UnbestaetigtBoard.jsx, `alleErinnern`) :
//  la relance groupée pose une Mitteilung par Mitarbeiter joignable dans state:msgs, monte le
//  cran d'escalade — et n'émet AUCUNE cloche. Toutes les autres Mitteilungen de la Disposition
//  sonnent (`mitteilungNotif` : MsgsView, MaFaden, MatTeamMsg). Celui qu'on relance est
//  justement celui qui n'a pas ouvert son plan : sans cloche, la relance attend qu'il ouvre
//  de lui-même l'onglet des Mitteilungen.
//
//  Sous la clé NEUVE `bestaetigung:erinnern_glocke_1121` (AUS par défaut, accord M6) :
//   · la même cloche que les autres Mitteilungen, une par destinataire, id par message,
//     en TÂCHE DE FOND (le geste n'attend jamais la cloche — règle du train n°1) ;
//   · la liste s'écrit par FONCTION sur la valeur fraîche (le tableau du rendu, pris avant
//     la boîte de question et avant l'attente du magasin, écrasait ce qui était arrivé entre-temps) ;
//   · « Erinnerung gesendet » ne se dit que si l'écriture des Mitteilungen n'a pas été refusée.
//  Clé AUS : le geste d'aujourd'hui, à l'identique.
//
//  L'écran ne se clique pas au banc (pas de DOM au dépôt) : le geste vit dans une fonction
//  voisine, jouée ici contre le backend KV réel des cloches, et le câblage se lit dans la source
//  (idiome de bugs947/l09/S095-S096-board.test.js). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { _kvBackend, _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const KLE = "bestaetigung:erinnern_glocke_1121";
const SRC = fs.readFileSync(path.resolve(process.cwd(),
  "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx"), "utf8");
const lade = () => import("../../modules/bestaetigung/erinnernGlocke.js").catch(() => ({}));

function korpus(src, deklaration) {
  const i = src.indexOf(deklaration);
  if (i < 0) return "";
  const open = src.indexOf("{", i + deklaration.length - 1);
  let tiefe = 0;
  for (let j = open; j < src.length; j++) {
    if (src[j] === "{") tiefe++;
    else if (src[j] === "}") { tiefe--; if (!tiefe) return src.slice(i, j + 1); }
  }
  return "";
}

const DISPO = { art: "dispo", drole: "einsatzleiter", name: "Bank-Dispo" };
const TEXT = "⏰ Erinnerung · KW 48 · Bitte bestätige deinen Wochenplan: Mi 07:00-15:00 BST-BANK-NORD";
const nachricht = (id, maId, name) => ({ id, maId, name, from: "dispo", topic: "allgemein",
  text: TEXT, ts: "2026-11-21T02:00:00.000Z", rd: true, rm: false });
const ADD = [nachricht("e1", "M1", "P-Bank-Ali"), nachricht("e2", "M2", "P-Bank-Bea")];
const ruhe = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); await new Promise((r) => { setTimeout(r, 8); }); };
const glockenVon = async (maId) => (await _kvBackend.list({ art: "ma", id: maId })).filter((n) => n.typ === "mitteilung");
/** Le setter de l'app, réduit à son contrat : une fonction est jouée sur la liste FRAÎCHE, le verdict revient. */
const magazin = (frisch, verdikt = true) => {
  const m = { liste: frisch, rufe: [] };
  m.setMsgs = vi.fn(async (v) => { m.rufe.push(v); if (verdikt === false) return false;
    m.liste = typeof v === "function" ? v(m.liste) : v; return verdikt; });
  return m;
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur(DISPO);
});
afterEach(() => { _readFromFuerBank(null); vi.restoreAllMocks(); });

describe("NUIT 21.11 · Unbestätigte erinnern — la relance sonne chez le Mitarbeiter (clé an)", () => {
  it("une cloche « Neue Mitteilung » NON LUE par destinataire, id par message", async () => {
    const { erinnerungenAblegenMitGlocke } = await lade();
    expect(typeof erinnerungenAblegenMitGlocke).toBe("function");
    const m = magazin([]);
    expect(await erinnerungenAblegenMitGlocke({ add: ADD, msgs: [], setMsgs: m.setMsgs })).toBe(true);
    await ruhe();
    const g1 = await glockenVon("M1"); const g2 = await glockenVon("M2");
    expect(g1).toHaveLength(1); expect(g2).toHaveLength(1);
    expect(g1[0].id).toBe("mitteilung:e1:ma:M1");
    expect(g2[0].id).toBe("mitteilung:e2:ma:M2");
    expect(g1[0].gelesen_am || null).toBeNull();
    expect(g1[0].titel).toBe("Neue Mitteilung · Allgemein");
    expect(g1[0].text).toMatch(/^Disposition: ⏰ Erinnerung · KW 48/);
    expect(g1[0].ziel).toEqual({ tab: "chat" });
  });

  it("la liste s'écrit par FONCTION : un message arrivé pendant la question n'est pas écrasé", async () => {
    const { erinnerungenAblegenMitGlocke } = await lade();
    expect(typeof erinnerungenAblegenMitGlocke).toBe("function");
    const ZWISCHEN = { id: "x9", maId: "M3", name: "P-Bank-Cem", from: "ma", topic: "problem", text: "Bin krank", ts: "2026-11-21T02:00:30.000Z" };
    const m = magazin([ZWISCHEN]);                       // le magasin porte déjà ce que le rendu (msgs = []) n'a pas vu
    await erinnerungenAblegenMitGlocke({ add: ADD, msgs: [], setMsgs: m.setMsgs });
    expect(typeof m.rufe[0]).toBe("function");
    expect(m.liste.map((x) => x.id)).toEqual(["x9", "e1", "e2"]);
  });

  it("écriture des Mitteilungen REFUSÉE : verdict false, aucune cloche", async () => {
    const { erinnerungenAblegenMitGlocke } = await lade();
    expect(typeof erinnerungenAblegenMitGlocke).toBe("function");
    const sendeAlle = vi.fn(async () => []);
    expect(await erinnerungenAblegenMitGlocke({ add: ADD, msgs: [], setMsgs: magazin([], false).setMsgs, sendeAlle })).toBe(false);
    expect(await erinnerungenAblegenMitGlocke({ add: ADD, msgs: [], setMsgs: async () => { throw new Error("zu"); }, sendeAlle })).toBe(false);
    await ruhe();
    expect(sendeAlle).not.toHaveBeenCalled();
    expect(await glockenVon("M1")).toHaveLength(0);
  });

  it("porte MUETTE : la cloche ne répond jamais, le geste finit quand même", async () => {
    const { erinnerungenAblegenMitGlocke } = await lade();
    expect(typeof erinnerungenAblegenMitGlocke).toBe("function");
    const sendeAlle = vi.fn(() => new Promise(() => {}));
    const fertig = await Promise.race([
      erinnerungenAblegenMitGlocke({ add: ADD, msgs: [], setMsgs: magazin([]).setMsgs, sendeAlle }),
      new Promise((r) => { setTimeout(() => r("haengt"), 200); }),
    ]);
    expect(fertig).toBe(true);
    await ruhe();
    expect(sendeAlle).toHaveBeenCalledTimes(1);
    expect(sendeAlle.mock.calls[0][0].map((n) => n.an)).toEqual(["ma:M1", "ma:M2"]);
  });

  it("porte QUI LÈVE (rejet, puis exception immédiate) : le geste finit, rien ne remonte", async () => {
    const { erinnerungenAblegenMitGlocke } = await lade();
    expect(typeof erinnerungenAblegenMitGlocke).toBe("function");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const offen = []; const horcher = (e) => offen.push(e);
    process.on("unhandledRejection", horcher);
    try {
      expect(await erinnerungenAblegenMitGlocke({ add: ADD, msgs: [], setMsgs: magazin([]).setMsgs,
        sendeAlle: async () => { throw new Error("42501"); } })).toBe(true);
      expect(await erinnerungenAblegenMitGlocke({ add: ADD, msgs: [], setMsgs: magazin([]).setMsgs,
        sendeAlle: () => { throw new Error("sofort"); } })).toBe(true);
      await ruhe();
    } finally { process.off("unhandledRejection", horcher); }
    expect(offen).toHaveLength(0);
  });

  it("le défaut des cloches passe par la porte de la maison (notificationsRepository.sendeAlle)", async () => {
    const { erinnerungenAblegenMitGlocke } = await lade();
    expect(typeof erinnerungenAblegenMitGlocke).toBe("function");
    const spion = vi.spyOn(notificationsRepository, "sendeAlle");
    await erinnerungenAblegenMitGlocke({ add: ADD, msgs: [], setMsgs: magazin([]).setMsgs });
    await ruhe();
    expect(spion).toHaveBeenCalledTimes(1);
  });
});

describe("NUIT 21.11 · Unbestätigte erinnern — l'interrupteur et le câblage de l'écran", () => {
  it("la clé est AUS par défaut (carte absente, vide, « aus », « ein », true) ; seule « an » l'allume, et la lecture rend un booléen strict", async () => {
    const { erinnernGlockeAn, ERINNERN_GLOCKE } = await lade();
    expect(ERINNERN_GLOCKE).toBe(KLE);
    _readFromFuerBank(null); expect(erinnernGlockeAn()).toBe(false);
    _readFromFuerBank({}); expect(erinnernGlockeAn()).toBe(false);
    _readFromFuerBank({ [KLE]: "aus" }); expect(erinnernGlockeAn()).toBe(false);
    _readFromFuerBank({ [KLE]: "ein" }); expect(erinnernGlockeAn()).toBe(false);
    _readFromFuerBank({ [KLE]: true }); expect(erinnernGlockeAn()).toBe(false);
    _readFromFuerBank({ [KLE]: "an" }); expect(erinnernGlockeAn()).toBe(true);
    expect(fs.readFileSync(path.resolve(process.cwd(), "src/modules/bestaetigung/erinnernGlocke.js"), "utf8")).toContain("schalterAn(ERINNERN_GLOCKE) === true");
  });

  const k = korpus(SRC, "const alleErinnern = async () => {");
  it("l'écran prend le chemin neuf SOUS la clé ; clé éteinte, erinnern est attendu d'abord (n°152 : sous la clé, l'échelon monte après l'écriture acceptée, par `danach`)", () => {
    const iErinnern = k.indexOf("const mitGlocke = erinnernGlockeAn(); if (!mitGlocke) await rueckRepository.erinnern(");
    const iNeu = k.indexOf("mitGlocke ? await erinnerungenAblegenMitGlocke({ add, msgs, setMsgs, danach: () => rueckRepository.erinnern(");
    expect(iErinnern).toBeGreaterThan(-1);
    expect(iNeu).toBeGreaterThan(iErinnern);
  });
  it("TÉMOIN AUS : l'autre branche est le geste d'aujourd'hui, mot pour mot, et son toast part toujours", () => {
    expect(k).toContain(": (setMsgs([...(msgs || []), ...add]), true);");
    expect(k).toContain("toast(`${tt(\"Erinnerung gesendet\")} — ${add.length} MA · Stufe +1${rest}`);");
  });
  it("« Erinnerung gesendet » lit le verdict de l'écriture", () => {
    expect(k).toMatch(/if \(abgelegt\) toast\(`\$\{tt\("Erinnerung gesendet"\)\}/);
  });
  it("l'écran n'émet et n'attend lui-même aucune cloche", () => {
    expect(k).not.toMatch(/sendeAlle|mitteilungNotif/);
  });
});
