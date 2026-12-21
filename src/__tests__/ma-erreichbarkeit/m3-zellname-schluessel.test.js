// ============================================================
//  LAUF 4 · ma-erreichbarkeit · M3 (reste) — « GANZE WOCHE » SOUS LE NOM DE LA
//  CELLULE.
//
//  Décision de la coordination (06.11) : ni clé conf2 par maId, ni réécriture
//  des noms du plan dans ce lot. Pour une Schicht trouvée par maId, faellige et
//  « Ganze Woche bestätigen » écrivent et lisent conf2 sous wKey(tag, nom de la
//  CELLULE) — pas le nom de la session ; wochen_bestaetigungen prend le même
//  namens_schluessel (miroir du KV). Dispo (wochenStatus), Lohn, rappels D4 et
//  projection droits-fuites relisent sous la clé qu'ils cherchent déjà.
//  La normalisation des noms de cellule sur la fiche : train 22.
//  DONNÉES INVENTÉES.
// ============================================================
process.env.TZ = "Europe/Berlin";   // m6 (tour 5) : le banc fixe son fuseau, il ne dépend pas de la commande
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => true }));   // D5 (39) : ce banc juge le lot SOUS la clé mae:client (EIN)
import { readFileSync } from "node:fs";
import { quelle } from "../_quelle.js";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { wKey, sKey, schnappschuss, wochenStatus, faelligeVon, offeneVon, wochenAuftraege, neueSeitBestaetigung, gehoertZu }
  from "../../modules/bestaetigung/logic.js";

// la forme que le hook envoie (hooks.js, 477 : le maId effectif voyage)
const auftrag = (liste) => liste.map((e) => ({ name: e.name, schichtKey: sKey(e), snap: schnappschuss(e, WEEK.monday), maId: e.maId || null }));
import { wocheNachZellenBestaetigen } from "../../modules/bestaetigung/befehle.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const QUELLE = quelle();   // T36 : MaPlan est sorti d App.jsx (src/modules/ma/MaPlan.jsx)
const HOOK = readFileSync(new URL("../../modules/bestaetigung/hooks.js", import.meta.url), "utf8");

const TAG = "16.11-22.11.26";
const tagPlan = () => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "" });
const z = (gm, maId) => ({ funktion: "SAKRA", gemeldet: gm, maId });
const WEEK = { tag: TAG, monday: "2026-11-15T23:00:00.000Z", blocks: [{
  addr: "Strecke", titles: ["B", "B", "B", "B", "", "", ""],
  days: [tagPlan(), tagPlan(), tagPlan(), tagPlan(), {}, {}, {}],
  pers: [
    // John Doe (fiche ma-7) : lundi la cellule dit « Jon Doe », mardi « John Doe »
    { perDay: [z("Jon Doe", "ma-7"), z("John Doe", "ma-7"), {}, {}, {}, {}, {}] },
    // deux homonymes « Max Muster » : ma-1 mercredi, ma-2 jeudi
    { perDay: [{}, {}, z("Max Muster", "ma-1"), z("Max Muster", "ma-2"), {}, {}, {}] },
  ],
}] };
const JOHN = { name: "John Doe", maId: "ma-7" };
const JETZT = new Date("2026-11-12T08:00:00.000Z");

const lesen = async () => ({ conf: await sGet("state:conf", {}), conf2: await sGet("state:conf2", {}) });
const statut = (map, tag) => {
  for (const [id, v] of map) if (id.includes(`_${tag}_`) || id.endsWith(`-${tag}`)) return v.st;
  return null;
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); _resetDemo();
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
});
afterEach(() => { vi.useRealTimers(); setVerlaufAkteur(null); });

async function johnConfirme(akteur = { name: "John Doe", drole: "mitarbeiter", rolle: "mitarbeiter", maId: "ma-7" }) {
  setVerlaufAkteur(akteur);
  const map = wochenStatus(WEEK, {}, {});
  const proj = [];
  const n = await wocheNachZellenBestaetigen({ week: WEEK, maId: "ma-7",
    eigene: auftrag(faelligeVon(WEEK, JOHN, map, JETZT)), beiProjektion: (g, zelle) => proj.push([zelle, g]) });
  return { n, proj };
}

describe("M3 · la sélection : la session « John Doe » ma-7 trouve ses deux cellules", () => {
  it("faellige par maId : « Jon Doe » ET « John Doe » ; jamais les Max", () => {
    const f = faelligeVon(WEEK, JOHN, wochenStatus(WEEK, {}, {}), JETZT);
    expect(f.map((e) => [e.tag, e.name]).sort()).toEqual([[0, "Jon Doe"], [1, "John Doe"]]);
  });
  it("une écriture par nom de CELLULE", () => {
    const f = faelligeVon(WEEK, JOHN, wochenStatus(WEEK, {}, {}), JETZT);
    expect(wochenAuftraege(auftrag(f)).map((a) => [a.name, a.faellige.map((x) => x.schichtKey)]))
      .toEqual([["Jon Doe", ["b0:t0:p0"]], ["John Doe", ["b0:t1:p0"]]]);
  });
  it("sans maId (repli), le nom seul : la cellule divergente reste invisible — comme avant", () => {
    expect(gehoertZu({ name: "Jon Doe", maId: "ma-7" }, "John Doe")).toBe(false);
    expect(gehoertZu({ name: "Jon Doe", maId: "" }, JOHN)).toBe(false);
    expect(gehoertZu({ name: "John Doe", maId: "" }, JOHN)).toBe(true);
  });
});

describe("M3 · « Ganze Woche » écrit sous la clé de la CELLULE, et tous les lecteurs l'y trouvent", () => {
  it("conf2 : « Jon Doe » sous wKey(tag, « Jon Doe ») — rien sous un nom de session pour la cellule divergente", async () => {
    const { n, proj } = await johnConfirme();
    expect(n).toBe(2);
    const { conf2 } = await lesen();
    expect(conf2[wKey(TAG, "Jon Doe")].schichten["b0:t0:p0"].st).toBe("bestaetigt");
    expect(conf2[wKey(TAG, "John Doe")].schichten["b0:t1:p0"].st).toBe("bestaetigt");
    expect(conf2[wKey(TAG, "John Doe")].schichten["b0:t0:p0"], "la clé de session ne porte pas la cellule « Jon Doe »").toBeUndefined();
    expect(proj.map(([zelle]) => zelle)).toEqual(["Jon Doe", "John Doe"]);
    expect(proj.every(([, g]) => g === true), "chaque clé v1 est verte").toBe(true);
  });
  it("la Dispo (wochenStatus, lecteur par la cellule) lit les deux Schichten confirmées ; plus rien d'ouvert chez John", async () => {
    await johnConfirme();
    const { conf, conf2 } = await lesen();
    const map = wochenStatus(WEEK, conf, conf2);
    expect(statut(map, 0)).toBe("bestaetigt");
    expect(statut(map, 1)).toBe("bestaetigt");
    expect(offeneVon(WEEK, JOHN, map)).toEqual([]);
    expect(faelligeVon(WEEK, JOHN, map, JETZT)).toEqual([]);
  });
  it("« neue seit Bestätigung » lit les DEUX clés de cellule", async () => {
    await johnConfirme();
    const { conf, conf2 } = await lesen();
    const ns = neueSeitBestaetigung(WEEK, JOHN, conf2, wochenStatus(WEEK, conf, conf2));
    expect(ns.am).toBeTruthy();
    expect(ns.neue).toEqual([]);
  });
  it("la porte du magasin : sans le maId de session, « John Doe » ne peut pas écrire pour la cellule « Jon Doe »", async () => {
    setVerlaufAkteur({ name: "John Doe", drole: "mitarbeiter", rolle: "mitarbeiter", maId: "ma-7" });
    const f = faelligeVon(WEEK, JOHN, wochenStatus(WEEK, {}, {}), JETZT).filter((e) => e.name === "Jon Doe");
    await expect(wocheNachZellenBestaetigen({ week: WEEK, eigene: auftrag(f) })).rejects.toThrow(/Nur die eigene Schicht/);
  });
  it("la porte du magasin : un maId de session qui n'est pas celui de CHAQUE Schicht ne passe pas", async () => {
    setVerlaufAkteur({ name: "John Doe", drole: "mitarbeiter", rolle: "mitarbeiter", maId: "ma-7" });
    const map = wochenStatus(WEEK, {}, {});
    const fremd = faelligeVon(WEEK, "Max Muster", map, JETZT);   // cellules d'autrui sous un autre nom
    await expect(wocheNachZellenBestaetigen({ week: WEEK, eigene: auftrag(fremd), maId: "ma-7" })).rejects.toThrow(/Nur die eigene Schicht/);
    // liste MIXTE sous la clé « Jon Doe » : une Schicht de ma-7, une d'un autre maId → refus entier
    const jon = faelligeVon(WEEK, JOHN, map, JETZT).find((e) => e.name === "Jon Doe");
    const gemischt = [jon, { ...jon, id: "x-fremd", tag: 2, maId: "ma-9" }];
    await expect(wocheNachZellenBestaetigen({ week: WEEK, eigene: auftrag(gemischt), maId: "ma-7" })).rejects.toThrow(/Nur die eigene Schicht/);
    expect((await lesen()).conf2[wKey(TAG, "Jon Doe")], "rien n'est écrit").toBeUndefined();
  });
});

describe("M3 · deux homonymes : chacun ne confirme que SES cellules (par maId)", () => {
  it("Max ma-1 confirme mercredi ; jeudi (ma-2), même clé de cellule, reste ouvert", async () => {
    setVerlaufAkteur({ name: "Max Muster", drole: "mitarbeiter", rolle: "mitarbeiter", maId: "ma-1" });
    const MAX1 = { name: "Max Muster", maId: "ma-1" };
    const f = faelligeVon(WEEK, MAX1, wochenStatus(WEEK, {}, {}), JETZT);
    expect(f.map((e) => e.tag)).toEqual([2]);
    expect(await wocheNachZellenBestaetigen({ week: WEEK, maId: "ma-1", eigene: auftrag(f) })).toBe(1);
    const { conf, conf2 } = await lesen();
    const map = wochenStatus(WEEK, conf, conf2);
    expect(statut(map, 2)).toBe("bestaetigt");
    expect(statut(map, 3)).toBe("offen");
    expect(conf2[wKey(TAG, "Max Muster")].gedeckt.schluessel, "ce que ma-1 couvre n'inclut pas la cellule de ma-2")
      .not.toContain("b0:t3:p1");
    expect(conf2[wKey(TAG, "Max Muster")].gedeckt.schluessel).toContain("b0:t2:p1");
    expect(faelligeVon(WEEK, { name: "Max Muster", maId: "ma-2" }, map, JETZT).map((e) => e.tag)).toEqual([3]);
  });
});

describe("M3 · le branchement : le hook et l'écran passent par ce chemin", () => {
  it("hooks.js : la sélection par `wer` (maId de session) et l'écriture par wocheNachZellenBestaetigen", () => {
    expect(HOOK).toMatch(/const wer = werFuer\(name, maId\);/); expect(HOOK).toMatch(/return name && maId && maeClientAn\(\) \? \{ name, maId \} : name;/);   // D5 (39) : sous la clé mae:client
    expect(HOOK).toMatch(/const liste = wochenplanListe\(week, wer, statusMap/);   // D5 (39) : au 38 la liste du clic vient de wochenplanListe (même juge que le bouton), avec `wer`
    expect(HOOK).toMatch(/const eigene = faellige\.map\(\(e\) => \(\{ name: e\.name, schichtKey: sKey\(e\)[^\n]*\n[^\n]*\n[^\n]*\n\s+await wocheNachZellenBestaetigen\(\{ week, maId, eigene,/);
    expect(HOOK).toMatch(/faellige: name \? wochenplanListe\(week, wer, statusMap, \{ ausser, conf2: daten\.conf2 \}\)\.faellige : \[\]/);   // D5 (39) : le juge du clic du 38 (hotfix 06.11 b), avec `wer`
  });
  it("MaPlan passe le maId de la fiche de session ; la projection v1 (state:conf) se pose sous le nom de la CELLULE", () => {
    expect(QUELLE).toContain("useBestaetigung(week,name,{ausser:abwesendAm,maId:maeClientAn()?(me&&me.id||null):null,onLegacy:(alleGruen,zelle)=>{");   // D5 (39) : recalé sur la forme sous la clé mae:client
    expect(QUELLE).toContain("const k=wKey(week.tag,zelle||name);");   // D5 (39) : MaPlan.jsx
  });
  it("App.jsx garde exactement 22520 lignes", () => {
    expect(APP.split("\n").length - (APP.endsWith("\n") ? 1 : 0)).toBe(22520);
  });
});
