// ============================================================
//  BUGS-947 · L04 · S041-8 — LE FILET D AVANT NOMMAIT UN MELANGE.
//  `src/lib/backup.js` vorWiederherstellungAblegen (L430-432).
//
//  Les morceaux du filet portent des noms FIXES : ils ecrasent ceux du filet
//  precedent. L index, lui, s ecrivait EN DERNIER — donc pendant toute la
//  duree de l ecriture, l ANCIEN index restait debout et nommait des morceaux
//  deja remplaces. Une ecriture tombee au milieu laissait cet index-la :
//  `vorWiederherstellungVoll` rendait alors un etat MIXTE — des clefs du
//  nouveau filet, des clefs de l ancien — comme un instant coherent de la
//  maison, et c est sur cet instant-la qu une annulation serait partie.
//
//  La note du fichier promet pourtant l inverse (« un filet coupe au milieu
//  n a pas d index, donc il se lit comme ABSENT »). Ce banc mesure l ORDRE
//  REEL des ecritures par le temoin de `storage.js` : l index part d abord.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet, setzeSchreibBeobachter } from "../../../lib/storage.js";
import { backupWiederherstellen, sammleBackup, vorWiederherstellungVoll,
  VOR_WIEDERHERSTELLUNG_KEY } from "../../../lib/backup.js";

const MONTAG = "2026-08-10";
/** Les morceaux vivent sous `…:t:<clef>`, l index sous `…:latest`. */
const FAMILLE = "backup:vor_wiederherstellung";

beforeEach(async () => {
  setDemo(true); setGlobalDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "Anna" }] });
  await sSet("plan:index", ["KW33"]);
  await sSet("plan:week:KW33", { tag: "KW33", monday: MONTAG, blocks: [{ id: "b1", ma: "m1" }] });
  await sSet("state:wa", { "KW33|0|0": { gemeldet: "Anna" } });
});
afterEach(() => { setzeSchreibBeobachter(null); setGlobalDemo(false); });

// ============================================================
//  H3 · tour 2 (06.11.2026) — LE BUT RESTE, L ORDRE CHANGE. Les morceaux ne
//  portent plus de noms fixes : chaque pose écrit sous une GÉNÉRATION neuve
//  (`…:g:<gen>:t:<clef>`), que l index nomme. Un morceau nommé par l index
//  debout n est donc plus jamais réécrit avant la bascule : l index n a plus à
//  être invalidé d abord, et une pose coupée laisse le filet d AVANT entier
//  (le retour de la restauration précédente n est plus perdu). Ce banc mesure
//  le but, sans rien relâcher : aucun mélange n est jamais nommé.
// ============================================================
describe("BUGS-947 L04 · S041-8 · l index du filet ne nomme jamais un mélange", () => {
  it("① aucun morceau nommé par l index debout n est écrit avant la bascule, et l index neuf est posé APRÈS tous ses morceaux", async () => {
    const photo = await sammleBackup();
    // Un filet d avant existe deja : c est lui qui mentirait.
    await backupWiederherstellen(photo, { rolle: "master" });
    expect(await vorWiederherstellungVoll(), "le premier filet est bien la").toBeTruthy();
    const alt = MEM[VOR_WIEDERHERSTELLUNG_KEY];

    const ordre = [];
    setzeSchreibBeobachter((k) => { if (String(k).startsWith(FAMILLE)) ordre.push(String(k)); });
    await backupWiederherstellen(photo, { rolle: "master" });
    setzeSchreibBeobachter(null);

    const neu = MEM[VOR_WIEDERHERSTELLUNG_KEY];
    expect(neu.gen, "le filet neuf a sa génération").toBeTruthy();
    expect(neu.gen, "et elle n est pas celle d avant").not.toBe(alt.gen);
    const bascule = ordre.indexOf(VOR_WIEDERHERSTELLUNG_KEY);
    expect(ordre.filter((k) => k === VOR_WIEDERHERSTELLUNG_KEY).length, "l index est posé UNE fois").toBe(1);
    const avant = ordre.slice(0, bascule);
    expect(avant.length, "le filet s ecrit bien en morceaux").toBeGreaterThan(1);
    expect(avant.every((k) => k.includes(`:g:${neu.gen}:t:`)), "avant la bascule : seulement des morceaux NEUFS").toBe(true);
    expect(neu.teile.every((t) => avant.includes(`${FAMILLE}:g:${neu.gen}:t:${t}`)), "tous les morceaux de l index sont posés avant lui").toBe(true);
    expect(ordre.slice(bascule + 1).every((k) => !k.includes(`:g:${neu.gen}:`)), "après : on ne touche plus au filet neuf (seuls les morceaux d avant partent)").toBe(true);
  });

  it("② entre les deux, l index nomme l ANCIEN filet, entier : un filet coupe se lit comme l ancien, jamais comme un mélange", async () => {
    const photo = await sammleBackup();
    await backupWiederherstellen(photo, { rolle: "master" });
    const filetAvant = await vorWiederherstellungVoll();
    await sSet("state:wa", { "KW33|0|0": { gemeldet: "Bernd" } });   // la maison change : le filet neuf DIFFÈRE de l ancien

    let gesehen;   // ce que nomme l index au moment ou le premier morceau neuf s ecrit
    setzeSchreibBeobachter((k) => {
      if (gesehen === undefined && String(k).startsWith(FAMILLE + ":g:"))
        gesehen = MEM[VOR_WIEDERHERSTELLUNG_KEY];
    });
    await backupWiederherstellen(await sammleBackup(), { rolle: "master" });
    setzeSchreibBeobachter(null);

    expect(gesehen, "pendant la pose, l index debout est celui d avant").toBeTruthy();
    expect(gesehen.gen, "il nomme l ancienne génération").toBe(filetAvant.gen);
    expect(await sGet(VOR_WIEDERHERSTELLUNG_KEY, null), "et le filet entier finit pose").toBeTruthy();
    expect((await vorWiederherstellungVoll()).keys["state:wa"], "le filet neuf porte la maison d avant la 2e restauration").toEqual({ "KW33|0|0": { gemeldet: "Bernd" } });
  });
});

describe("BUGS-947 L04 · S041-8 · H3 tour 2 — une pose COUPÉE se lit entière", () => {
  let LAGER, REFUS, hatteWindow;
  beforeEach(async () => {
    setDemo(false);
    for (const k of Object.keys(MEM)) delete MEM[k];
    LAGER = new Map(); REFUS = null;
    hatteWindow = typeof globalThis.window !== "undefined";
    if (!hatteWindow) globalThis.window = {};
    globalThis.window.storage = {
      async get(key) { const v = LAGER.get(key); return v == null ? null : { value: v, version: 1 }; },
      async getPraefix(p) {
        const zeilen = [...LAGER].filter(([k]) => k.startsWith(p)).sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, value]) => ({ key, value }));
        return { zeilen, abgeschnitten: false };
      },
      async set(key, json) {
        if (REFUS && REFUS(key)) { const e = new Error("Kollision (veraltet): " + key); e.kollision = true; throw e; }
        if (json == null || json === "null") LAGER.delete(key); else LAGER.set(key, json); return { version: 2 };
      },
    };
    for (const k of ["plan:index", VOR_WIEDERHERSTELLUNG_KEY]) await sGet(k, null);
    await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "Anna" }] });
    await sSet("plan:index", ["KW33"]);
    await sSet("plan:week:KW33", { tag: "KW33", monday: MONTAG, blocks: [{ id: "b1", ma: "m1" }] });
    await sSet("state:wa", { "KW33|0|0": { gemeldet: "Anna" } });
  });
  afterEach(() => {
    REFUS = null;
    if (globalThis.window) delete globalThis.window.storage;
    if (!hatteWindow) delete globalThis.window;
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
  });
  it("③ à quelque morceau que la pose tombe, le filet lu est l'ANCIEN, entier — jamais un mélange, jamais un trou", async () => {
    await backupWiederherstellen(await sammleBackup(), { rolle: "master" });
    const filetAvant = await vorWiederherstellungVoll();
    expect(filetAvant && filetAvant.keys["state:wa"]).toEqual({ "KW33|0|0": { gemeldet: "Anna" } });
    await sSet("state:wa", { "KW33|0|0": { gemeldet: "Bernd" } });   // la maison change : un mélange se verrait
    const teile = JSON.parse(LAGER.get(VOR_WIEDERHERSTELLUNG_KEY)).teile;
    for (let i = 0; i < teile.length; i++) {
      REFUS = (k) => k.startsWith(FAMILLE + ":g:") && k.endsWith(":t:" + teile[i]);
      const e = await backupWiederherstellen(await sammleBackup(), { rolle: "master" }).then(() => null, (x) => x);
      REFUS = null;
      expect(e, `morceau ${i} refusé : la restauration s'arrête`).toBeTruthy();
      expect((await vorWiederherstellungVoll()).keys, `morceau ${i} refusé : le filet lu est l'ancien, entier`).toEqual(filetAvant.keys);
    }
  });
});

