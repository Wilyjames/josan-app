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

    // la perte du chemin de retour est dite, et le refus a sa ligne
    expect(await verlorenerRueckweg(), "la perte est déposée").toBeTruthy();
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
});
