// ============================================================
//  H3 (backup) — LA RESTAURATION SANS FILET NE PART PLUS D'ELLE-MÊME.
//
//  DÉFAUT (ca85b48a4, backup.js l.1673-1709) : quand l'instantané d'avant la
//  restauration tombait, le `catch` notait la perte (RUECKWEG_VERLOREN_KEY) et
//  CONTINUAIT — toutes les clés de la photo écrites, les semaines absentes de
//  la photo mises à `null`, les tranches du journal vidées. Un geste présenté
//  comme réversible devenait irréversible sans que personne l'ait choisi.
//
//  ATTENDU (fail-closed) : par défaut la restauration REFUSE avant de bâtir
//  ou d'écrire le plan ; la maison reste telle quelle, la perte est dite.
//  Seul `ohneRueckweg: true` (seconde confirmation, côté appelant) laisse
//  passer le geste sans filet.
//
//  Le magasin est la mémoire de démo ; seul `sSet` est enveloppé pour refuser
//  les clés du filet. Aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const PANNE = { praefix: null, reste: 0 };
vi.mock("../storage.js", async (importOriginal) => {
  const orig = await importOriginal();
  return {
    ...orig,
    sSet: async (k, ...rest) => {
      if (PANNE.praefix && PANNE.reste > 0 && String(k).startsWith(PANNE.praefix)) {
        PANNE.reste -= 1;
        throw new Error("Speicher voll: " + k);
      }
      return orig.sSet(k, ...rest);
    },
  };
});

import { MEM, setDemo, sGet, sSet } from "../storage.js";
import {
  sammleBackup, backupWiederherstellen, verlorenerRueckweg,
  vorWiederherstellungVoll, letzteWiederherstellungRueckgaengig,
  vorWiederherstellungBackup, VOR_WIEDERHERSTELLUNG_KEY,
} from "../backup.js";
import { EVENTLOG_KEY } from "../verlauf.js";

async function maison() {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "P-MA-01" }] });
  await sSet("plan:index", ["KW38"]);
  await sSet("plan:week:KW38", { tag: "KW38", monday: "2026-09-14", blocks: [] });
  await sSet("state:fileindex", ["f1"]);
  await sSet("file:f1", { name: "P-DOC-1.pdf", data: "…" });
}

/** La maison hors des clés techniques `backup:*` et du journal (et de son compteur). */
function etatMaison() {
  const out = {};
  for (const k of Object.keys(MEM).sort()) {
    if (k.startsWith("backup:") || k.startsWith(EVENTLOG_KEY)) continue;
    out[k] = JSON.stringify(MEM[k]);
  }
  return out;
}

describe("H3 · un instantané d'avant qui tombe arrête la restauration", () => {
  beforeEach(async () => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    PANNE.praefix = null; PANNE.reste = 0;
    await maison();
  });
  afterEach(() => { PANNE.praefix = null; PANNE.reste = 0; });

  async function apresLaPhoto() {
    const photo = await sammleBackup();
    // la maison continue de vivre APRÈS la photo
    await sSet("plan:week:KW39", { tag: "KW39", monday: "2026-09-21", blocks: [{ id: "b1" }] });
    await sSet("plan:index", ["KW38", "KW39"]);
    await sSet("file:f2", { name: "P-DOC-2.pdf", data: "…" });
    await sSet("state:fileindex", ["f1", "f2"]);
    return photo;
  }

  it("par défaut : REFUS, et rien de la maison n'est écrit", async () => {
    const photo = await apresLaPhoto();
    const avant = etatMaison();

    PANNE.praefix = "backup:vor_wiederherstellung"; PANNE.reste = 999;
    const err = await backupWiederherstellen(photo, { rolle: "master", wer: "P-ADMIN" })
      .then(() => null, (e) => e);

    expect(err, "la restauration sans filet est refusée").toBeTruthy();
    expect(err.code).toBe("RUECKWEG_NICHT_GESICHERT");
    expect(String(err.rueckwegVerloren || "")).toMatch(/Speicher voll/);

    // fail-closed : la semaine née après la photo est toujours là, l'index aussi
    expect(etatMaison(), "la maison est intacte").toEqual(avant);
    expect(await sGet("plan:week:KW39", null)).toBeTruthy();
    expect(await sGet("plan:index", [])).toEqual(["KW38", "KW39"]);
    expect(await sGet("file:f2", null)).toBeTruthy();

    // tour 2 : RIEN n'a été écrit, aucun filet d'avant n'existait — la mémoire
    // « chemin de retour perdu » n'a rien à dire ; le refus, lui, a sa ligne
    expect(await verlorenerRueckweg(), "aucune perte déposée : rien n'a été écrasé").toBe(null);
    const log = await sGet(EVENTLOG_KEY, []);
    expect((Array.isArray(log) ? log : []).some((e) => e && e.aktion === "backup_wiederherstellung_abgelehnt"),
      "le refus a sa ligne de Verlauf").toBe(true);
    expect((Array.isArray(log) ? log : []).some((e) => e && e.aktion === "backup_wiederhergestellt"),
      "aucune restauration n'est journalisée").toBe(false);
  });

  it("avec ohneRueckweg:true (seconde confirmation) : le geste passe sans filet, et le dit", async () => {
    const photo = await apresLaPhoto();
    PANNE.praefix = "backup:vor_wiederherstellung"; PANNE.reste = 999;
    const r = await backupWiederherstellen(photo, { rolle: "master", wer: "P-ADMIN", ohneRueckweg: true });
    expect(r.geschrieben).toBeGreaterThan(0);
    expect(r.rueckwegVerloren).toMatch(/Speicher voll/);
    expect(await sGet("plan:index", [])).toEqual(["KW38"]);
    expect(await sGet("plan:week:KW39", null)).toBe(null);
  });

  it("l'annulation qui ne peut pas re-photographier ne perd pas le filet qu'elle allait rendre", async () => {
    const photo = await apresLaPhoto();
    // une première restauration, saine : le filet de l'état « après la photo » est posé
    await backupWiederherstellen(photo, { rolle: "master", wer: "P-ADMIN" });
    const filet = await vorWiederherstellungVoll();
    expect(filet, "le filet est posé").toBeTruthy();
    const avant = etatMaison();

    // l'annulation re-photographie : UN morceau du nouveau filet tombe
    PANNE.praefix = "backup:vor_wiederherstellung:t:"; PANNE.reste = 1;
    const err = await letzteWiederherstellungRueckgaengig({ wer: "P-ADMIN", grund: "falsche Photo", rolle: "master" })
      .then(() => null, (e) => e);
    expect(err, "l'annulation sans filet est refusée").toBeTruthy();
    expect(err.code).toBe("RUECKWEG_NICHT_GESICHERT");
    expect(etatMaison(), "la maison est intacte").toEqual(avant);

    // le filet d'avant est toujours là, entier : l'annulation reste possible
    const encore = await vorWiederherstellungVoll();
    expect(encore, "le filet n'est pas perdu").toBeTruthy();
    expect(encore.keys).toEqual(filet.keys);
    const r = await letzteWiederherstellungRueckgaengig({ wer: "P-ADMIN", grund: "falsche Photo", rolle: "master" });
    expect(r.geschrieben).toBeGreaterThan(0);
    expect(await sGet("plan:index", [])).toEqual(["KW38", "KW39"]);
  });

  it("tour 2 : un filet d'avant DÉTRUIT par la tentative refusée est dit (la mémoire nomme la perte)", async () => {
    const photo = await apresLaPhoto();
    await backupWiederherstellen(photo, { rolle: "master", wer: "P-ADMIN" });   // filet posé
    expect(await vorWiederherstellungBackup()).toBeTruthy();
    expect(await verlorenerRueckweg()).toBe(null);
    // la tentative suivante efface l'index, puis UN morceau tombe : l'ancien
    // filet n'existe plus — ce n'est pas « rien », la carte doit le dire
    PANNE.praefix = "backup:vor_wiederherstellung:t:"; PANNE.reste = 1;
    const err = await backupWiederherstellen(photo, { rolle: "master", wer: "P-ADMIN" }).then(() => null, (e) => e);
    expect(err && err.code).toBe("RUECKWEG_NICHT_GESICHERT");
    expect(await vorWiederherstellungBackup(), "l'ancien filet est perdu").toBe(null);
    const m = await verlorenerRueckweg();
    expect(m, "la perte est déposée").toBeTruthy();
    expect(m.wer).toBe("P-ADMIN");
  });
});

// ------------------------------------------------------------
//  TOUR 2 — LA GARDE DE COLLISION NE DOIT PAS SURVIVRE AU REFUS.
//  Magasin d'équipe (même banc que S94 B/C, aucun réseau) : le serveur refuse
//  une clé du filet comme une collision. `sSet` arme alors sa garde n°428
//  (`nachKollision`) : tant que rien ne relit la clé, toute écriture suivante
//  est refusée d'avance. Avant H3 la restauration continuait quand même ; avec
//  H3 elle REFUSE — la garde ne doit donc pas transformer un refus ponctuel en
//  refus permanent pour la session, ni empêcher l'annulation de reposer son
//  filet.
// ------------------------------------------------------------
describe("H3 tour 2 · un refus du filet ne laisse pas la clé verrouillée", () => {
  let LAGER = new Map();
  let VERWEIGERT = null; let RESTE = 0;
  let hatteWindow = false;

  beforeEach(async () => {
    setDemo(false);
    for (const k of Object.keys(MEM)) delete MEM[k];
    LAGER = new Map(); VERWEIGERT = null; RESTE = 0;
    PANNE.praefix = null; PANNE.reste = 0;
    hatteWindow = typeof globalThis.window !== "undefined";
    if (!hatteWindow) globalThis.window = {};
    globalThis.window.storage = {
      async get(key) { const v = LAGER.get(key); return v == null ? null : { value: v, version: 1 }; },
      async getPraefix(p) {
        const zeilen = [...LAGER].filter(([k]) => k.startsWith(p)).sort(([a], [b]) => (a < b ? -1 : 1))
          .map(([key, value]) => ({ key, value }));
        return { zeilen, abgeschnitten: false };
      },
      async set(key, json) {
        if (VERWEIGERT && key === VERWEIGERT && RESTE > 0) {
          RESTE -= 1;
          const e = new Error("Kollision (veraltet): " + key); e.kollision = true; throw e;
        }
        LAGER.set(key, json); return { version: 2 };
      },
    };
    await maison();
  });

  afterEach(() => {
    VERWEIGERT = null; RESTE = 0;
    if (globalThis.window) delete globalThis.window.storage;
    if (!hatteWindow) delete globalThis.window;
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
  });

  it("collision sur l'INDEX du filet : refus, rien d'écrit, pas de perte dite — et la restauration suivante passe sans relecture à la main", async () => {
    const photo = await sammleBackup();
    await sSet("plan:index", ["KW38", "KW39"]);
    VERWEIGERT = VOR_WIEDERHERSTELLUNG_KEY; RESTE = 1;
    const err = await backupWiederherstellen(photo, { rolle: "master", wer: "P-ADMIN" }).then(() => null, (e) => e);
    expect(err && err.code).toBe("RUECKWEG_NICHT_GESICHERT");
    expect(await sGet("plan:index", []), "rien d'écrit").toEqual(["KW38", "KW39"]);
    expect(await verlorenerRueckweg(), "aucun filet n'existait, rien n'est écrasé : pas de perte").toBe(null);

    // le magasin accepte de nouveau : AUCUNE lecture manuelle de la clé
    const r = await backupWiederherstellen(photo, { rolle: "master", wer: "P-ADMIN" });
    expect(r.rueckwegVerloren, "le second geste a son filet").toBe(null);
    expect(await vorWiederherstellungBackup()).toBeTruthy();
    expect(await sGet("plan:index", [])).toEqual(["KW38"]);
  });

  it("collision sur un MORCEAU du filet : idem, la garde du morceau ne fuit pas", async () => {
    const photo = await sammleBackup();
    VERWEIGERT = "backup:vor_wiederherstellung:t:app:stammdaten"; RESTE = 1;
    const err = await backupWiederherstellen(photo, { rolle: "master", wer: "P-ADMIN" }).then(() => null, (e) => e);
    expect(err && err.code).toBe("RUECKWEG_NICHT_GESICHERT");
    const r = await backupWiederherstellen(photo, { rolle: "master", wer: "P-ADMIN" });
    expect(r.rueckwegVerloren, "le second geste a son filet").toBe(null);
    expect((await vorWiederherstellungVoll()).keys["app:stammdaten"]).toBeTruthy();
  });

  it("l'annulation refusée sur collision d'un morceau repose son filet, et l'annulation suivante passe", async () => {
    const photo = await sammleBackup();
    await sSet("plan:index", ["KW38", "KW39"]);
    await sSet("plan:week:KW39", { tag: "KW39", blocks: [] });
    await backupWiederherstellen(photo, { rolle: "master", wer: "P-ADMIN" });
    const filet = await vorWiederherstellungVoll();
    expect(filet).toBeTruthy();

    VERWEIGERT = "backup:vor_wiederherstellung:t:plan:index"; RESTE = 1;
    const err = await letzteWiederherstellungRueckgaengig({ wer: "P-ADMIN", grund: "falsche Photo", rolle: "master" })
      .then(() => null, (e) => e);
    expect(err && err.code).toBe("RUECKWEG_NICHT_GESICHERT");
    const encore = await vorWiederherstellungVoll();
    expect(encore, "le filet est reposé malgré la garde").toBeTruthy();
    expect(encore.keys).toEqual(filet.keys);
    expect(await verlorenerRueckweg(), "le filet est là : aucune perte à dire").toBe(null);

    const r = await letzteWiederherstellungRueckgaengig({ wer: "P-ADMIN", grund: "falsche Photo", rolle: "master" });
    expect(r.geschrieben).toBeGreaterThan(0);
    expect(await sGet("plan:index", [])).toEqual(["KW38", "KW39"]);
  });
});
