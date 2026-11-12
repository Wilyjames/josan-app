// ============================================================
//  H3 · AUDIT PROD (06.11.2026), lot « écritures automatiques des modules »
//  — lib/backup.js `backupWiederherstellen` : SANS FILET, PAS DE RESTAURATION.
//
//  Le geste promet un retour (« Der gesamte aktuelle Stand wird überschrieben —
//  er wird vorher fotografiert, der Weg zurück bleibt also offen »). Avant,
//  quand la photo d'avant tombait (délai, quota, refus), la restauration
//  continuait quand même : toutes les clés de la photo écrites, les semaines
//  absentes de la photo mises à null — et l'état d'aujourd'hui perdu sans
//  retour, alors que l'utilisateur avait confirmé un geste réversible.
//  Maintenant : la restauration s'ARRÊTE avant sa première écriture et le dit.
//  Elle ne passe sans filet que sur une seconde confirmation explicite, passée
//  par l'option `ohneRueckweg: true` (le cas d'avant, alors nommé comme avant).
//  Ce banc ne parle à aucun serveur : un faux `window.storage`. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { sammleBackup, backupWiederherstellen, verlorenerRueckweg, vorWiederherstellungBackup, vorWiederherstellungVoll, letzteWiederherstellungRueckgaengig,
  VOR_WIEDERHERSTELLUNG_KEY, WIEDERHERSTELLUNG_OHNE_RUECKWEG } from "../../lib/backup.js";

let LAGER = new Map();
let VERWEIGERT = null;
let KAPUTT_LESEN = new Set();
let GESCHRIEBEN = [];
let hatteWindow = false;

async function maison() {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "P-MA-03 Andrei" }] });
  await sSet("plan:index", ["KW38"]);
  await sSet("plan:week:KW38", { tag: "KW38", monday: "2026-09-14", blocks: [] });
  await sSet("state:projekte", [{ id: "pr1", name: "P-PRJ-KASSEL-OST" }]);
}

beforeEach(async () => {
  setDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  LAGER = new Map(); VERWEIGERT = null; GESCHRIEBEN = []; KAPUTT_LESEN = new Set();
  hatteWindow = typeof globalThis.window !== "undefined";
  if (!hatteWindow) globalThis.window = {};
  globalThis.window.storage = {
    async get(key) { if (KAPUTT_LESEN.has(key)) throw Object.assign(new Error("Netzabbruch (Bank): " + key), { status: 503 }); const v = LAGER.get(key); return v == null ? null : { value: v, version: 1 }; },
    async getPraefix(p) {
      const zeilen = [...LAGER].filter(([k]) => k.startsWith(p)).sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, value]) => ({ key, value }));
      return { zeilen, abgeschnitten: false };
    },
    async set(key, json) {
      if (VERWEIGERT && (typeof VERWEIGERT === "function" ? VERWEIGERT(key) : key === VERWEIGERT)) { const e = new Error("Kollision (veraltet): " + key); e.kollision = true; throw e; }
      GESCHRIEBEN.push(key); LAGER.set(key, json); return { version: 2 };
    },
  };
  for (const k of ["plan:index", VOR_WIEDERHERSTELLUNG_KEY]) await sGet(k, null);   // la lecture lève une garde de collision laissée par le cas précédent (état du module)
  await maison();
});
afterEach(() => {
  VERWEIGERT = null;
  if (globalThis.window) delete globalThis.window.storage;
  if (!hatteWindow) delete globalThis.window;
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
});

describe("H3 backup · sans filet, la restauration s'arrête", () => {
  it("① la photo d'avant tombe → refus nommé, AUCUNE clé de la maison écrite, la semaine d'aujourd'hui reste", async () => {
    const photo = await sammleBackup();
    photo.keys["plan:index"] = [];          // la photo n'a pas KW38 : sans garde, KW38 partirait à null
    delete photo.keys["plan:week:KW38"];
    photo.keys["state:projekte"] = [{ id: "pr0", name: "P-PRJ-ALT" }];
    VERWEIGERT = VOR_WIEDERHERSTELLUNG_KEY;
    GESCHRIEBEN = [];
    const e = await backupWiederherstellen(photo, { rolle: "master", wer: "le propriétaire" }).then(() => null, (x) => x);
    expect(e, "la restauration s'arrête").toBeTruthy();
    expect(typeof WIEDERHERSTELLUNG_OHNE_RUECKWEG, "le refus est exporté").toBe("string");
    expect(String(e && e.message)).toContain(WIEDERHERSTELLUNG_OHNE_RUECKWEG);
    expect(GESCHRIEBEN.filter((k) => k === "plan:week:KW38" || k === "plan:index" || k === "state:projekte"), "rien de la maison n'est écrit").toEqual([]);
    expect(JSON.parse(LAGER.get("plan:week:KW38")).tag, "la semaine d'aujourd'hui est là").toBe("KW38");
    expect(JSON.parse(LAGER.get("state:projekte"))).toEqual([{ id: "pr1", name: "P-PRJ-KASSEL-OST" }]);
    expect(await verlorenerRueckweg(), "rien n'a été perdu : aucune marque de perte").toBe(null);
  });
  it("② seconde confirmation explicite (`ohneRueckweg: true`) → elle passe, et la perte est nommée comme avant", async () => {
    const photo = await sammleBackup();
    VERWEIGERT = VOR_WIEDERHERSTELLUNG_KEY;
    const r = await backupWiederherstellen(photo, { rolle: "master", wer: "le propriétaire", ohneRueckweg: true });
    expect(r.geschrieben).toBeGreaterThan(0);
    expect(r.rueckwegVerloren).toBeTruthy();
    expect((await verlorenerRueckweg() || {}).wer).toBe("le propriétaire");
  });
  it("③ témoin : le filet se pose → la restauration passe, sans rien demander de plus", async () => {
    const photo = await sammleBackup();
    const r = await backupWiederherstellen(photo, { rolle: "master", wer: "le propriétaire" });
    expect(r.geschrieben).toBeGreaterThan(0);
    expect(r.rueckwegVerloren).toBe(null);
    expect(await vorWiederherstellungBackup()).toBeTruthy();
  });
  it("④ tour 2 : une pose NEUVE coupée en route laisse le filet d'AVANT entier — le retour précédent reste, et le refus dit vrai", async () => {
    const photo1 = await sammleBackup();
    photo1.keys["state:projekte"] = [{ id: "pr0", name: "P-PRJ-ALT" }];
    await backupWiederherstellen(photo1, { rolle: "master", wer: "le propriétaire" });   // filet 1 = la maison d'origine (pr1)
    const filet1 = await vorWiederherstellungVoll();
    expect(filet1.keys["state:projekte"]).toEqual([{ id: "pr1", name: "P-PRJ-KASSEL-OST" }]);
    const photo2 = await sammleBackup();
    const teile = JSON.parse(LAGER.get(VOR_WIEDERHERSTELLUNG_KEY)).teile;   // le DERNIER morceau du filet neuf est refusé : tous les autres sont déjà écrits
    VERWEIGERT = (k) => k.startsWith("backup:vor_wiederherstellung:") && k !== VOR_WIEDERHERSTELLUNG_KEY && k.endsWith(":t:" + teile[teile.length - 1]);
    const e = await backupWiederherstellen(photo2, { rolle: "master", wer: "le propriétaire" }).then(() => null, (x) => x);
    expect(String(e && e.message)).toContain(WIEDERHERSTELLUNG_OHNE_RUECKWEG);
    VERWEIGERT = null;
    const filet = await vorWiederherstellungVoll();
    expect(filet, "le filet d'avant est encore là").toBeTruthy();
    expect(filet.keys["state:projekte"], "et il est ENTIER, pas un mélange").toEqual([{ id: "pr1", name: "P-PRJ-KASSEL-OST" }]);
    expect(filet.keys, "morceau par morceau").toEqual(filet1.keys);
  });
  it("④ bis : l'INDEX neuf est refusé — l'ancien index nomme encore des morceaux intacts (on ne vide qu'APRÈS la bascule)", async () => {
    const photo1 = await sammleBackup();
    photo1.keys["state:projekte"] = [{ id: "pr0", name: "P-PRJ-ALT" }];
    await backupWiederherstellen(photo1, { rolle: "master", wer: "le propriétaire" });
    const filet1 = await vorWiederherstellungVoll();
    const photo2 = await sammleBackup();
    VERWEIGERT = VOR_WIEDERHERSTELLUNG_KEY;
    const e = await backupWiederherstellen(photo2, { rolle: "master", wer: "le propriétaire" }).then(() => null, (x) => x);
    expect(String(e && e.message)).toContain(WIEDERHERSTELLUNG_OHNE_RUECKWEG);
    VERWEIGERT = null;
    expect((await vorWiederherstellungVoll()).keys).toEqual(filet1.keys);
  });
  it("⑤ tour 3 : une lecture TOMBE pendant la photo d'avant (clé jamais écrite par ce poste) → pas de filet, la restauration s'arrête, rien n'est écrasé", async () => {
    const photo = await sammleBackup();
    photo.keys["state:projekte"] = [{ id: "pr0", name: "P-PRJ-ALT" }];
    delete MEM["state:projekte"];                 // ce poste ne l'a jamais écrite : pas de copie
    KAPUTT_LESEN.add("state:projekte");
    GESCHRIEBEN = [];
    const e = await backupWiederherstellen(photo, { rolle: "master", wer: "le propriétaire" }).then(() => null, (x) => x);
    expect(String(e && e.message)).toContain(WIEDERHERSTELLUNG_OHNE_RUECKWEG);
    expect(String(e && e.message)).toMatch(/nicht vollständig lesbar \(state:projekte\)/);
    expect(GESCHRIEBEN.filter((k) => k === "state:projekte" || k === "plan:week:KW38" || k === "plan:index"), "rien de la maison").toEqual([]);
    expect(JSON.parse(LAGER.get("state:projekte"))).toEqual([{ id: "pr1", name: "P-PRJ-KASSEL-OST" }]);
  });
  it("⑥ un filet de l'ANCIENNE forme (morceaux sans génération) se lit encore, puis part à la bascule suivante", async () => {
    LAGER.set(VOR_WIEDERHERSTELLUNG_KEY, JSON.stringify({ erstelltAm: "2026-11-01T10:00:00.000Z", teile: ["state:projekte"] }));
    LAGER.set("backup:vor_wiederherstellung:t:state:projekte", JSON.stringify([{ id: "pr9", name: "P-PRJ-FORME-T1" }]));
    for (const k of Object.keys(MEM)) if (k.startsWith("backup:")) delete MEM[k];
    const alt = await vorWiederherstellungVoll();
    expect(alt.keys["state:projekte"]).toEqual([{ id: "pr9", name: "P-PRJ-FORME-T1" }]);
    await backupWiederherstellen(await sammleBackup(), { rolle: "master", wer: "le propriétaire" });
    expect(LAGER.get("backup:vor_wiederherstellung:t:state:projekte"), "le morceau d'avant est vidé après la bascule (ce faux magasin garde « null »)").toBe("null");
    expect((await vorWiederherstellungVoll()).keys["state:projekte"]).toEqual([{ id: "pr1", name: "P-PRJ-KASSEL-OST" }]);
  });
  it("⑦ le BALAYEUR : les morceaux d'une pose coupée ne restent pas au serveur après la pose suivante", async () => {
    await backupWiederherstellen(await sammleBackup(), { rolle: "master", wer: "le propriétaire" });
    const teile = JSON.parse(LAGER.get(VOR_WIEDERHERSTELLUNG_KEY)).teile;
    VERWEIGERT = (k) => k.startsWith("backup:vor_wiederherstellung:g:") && k.endsWith(":t:" + teile[teile.length - 1]);
    await backupWiederherstellen(await sammleBackup(), { rolle: "master", wer: "le propriétaire" }).catch(() => null);
    VERWEIGERT = null;
    const gens = () => new Set([...LAGER].filter(([k, v]) => k.startsWith("backup:vor_wiederherstellung:g:") && v != null && v !== "null").map(([k]) => k).map((k) => k.split(":")[3]));
    expect(gens().size, "la pose coupée a laissé des orphelins").toBe(2);
    await backupWiederherstellen(await sammleBackup(), { rolle: "master", wer: "le propriétaire" });
    const gen = JSON.parse(LAGER.get(VOR_WIEDERHERSTELLUNG_KEY)).gen;
    expect([...gens()], "une seule génération reste : celle que l'index nomme").toEqual([gen]);
  });
  it("⑧ photo CREUSE puis seconde confirmation : la restauration passe, et AUCUN retour n'est offert (ni vers le filet d'avant, ni un retour qui effacerait)", async () => {
    await backupWiederherstellen(await sammleBackup(), { rolle: "master", wer: "le propriétaire" });   // un filet d'avant existe
    expect(await vorWiederherstellungBackup()).toBeTruthy();
    const photo = await sammleBackup();
    photo.keys["state:projekte"] = [{ id: "pr0", name: "P-PRJ-ALT" }];
    delete MEM["state:projekte"]; KAPUTT_LESEN.add("state:projekte");
    const r = await backupWiederherstellen(photo, { rolle: "master", wer: "le propriétaire", ohneRueckweg: true });
    KAPUTT_LESEN.clear();
    expect(r.rueckwegVerloren, "la perte est nommée").toBeTruthy();
    expect(await vorWiederherstellungBackup(), "aucun index : aucun retour n'est offert").toBe(null);
    const e = await letzteWiederherstellungRueckgaengig({ wer: "le propriétaire", grund: "Bank", rolle: "master" }).then(() => null, (x) => x);
    expect(e, "le retour refuse").toBeTruthy();
    expect(JSON.parse(LAGER.get("state:projekte")), "rien n'est effacé").toEqual([{ id: "pr0", name: "P-PRJ-ALT" }]);
  });
  it("⑧ l'index d'avant ne tombe pas : la restauration sans filet ne passe pas non plus, rien n'est écrit", async () => {
    await backupWiederherstellen(await sammleBackup(), { rolle: "master", wer: "le propriétaire" });
    const photo = await sammleBackup();
    photo.keys["state:projekte"] = [{ id: "pr0", name: "P-PRJ-ALT" }];
    VERWEIGERT = (k) => k.startsWith("backup:vor_wiederherstellung");   // ni morceau neuf ni index
    GESCHRIEBEN = [];
    const e = await backupWiederherstellen(photo, { rolle: "master", wer: "le propriétaire", ohneRueckweg: true }).then(() => null, (x) => x);
    VERWEIGERT = null;
    expect(e, "refusé").toBeTruthy();
    expect(GESCHRIEBEN.filter((k) => k === "state:projekte"), "rien de la maison").toEqual([]);
  });
});

