// ============================================================
//  BANC DE CONSTRUCTION — DIAGNOSE / BACKUP, RONDE 6 (04.09.2026)
//
//  CE QU'IL MESURE. L'audit ENTSCHEIDUNGEN nomme le backup comme « seul
//  recours » de trois actes irréversibles (`App.jsx:7624` la suppression d'un
//  Artikel, `App.jsx:3396` la cascade Baustelle, `DiagnoseView.jsx:769`) — et
//  ce recours lui-même n'avait PAS de recours : `backupWiederherstellen`
//  écrasait toute l'application et rechargeait la page. La mauvaise photo, le
//  mauvais jour, et l'état d'avant n'existait plus nulle part. La maison
//  photographie pourtant déjà avant une remise à zéro et avant un Werksreset :
//  le geste le plus lourd des trois était le seul sans filet.
//
//  ET LA SECONDE MOITIÉ : une photo FABRIQUÉE ne rentre pas. Le contrôle
//  existait (`backupPruefen`) ; ce banc le joue sur le vrai chemin d'écriture,
//  pour qu'il reste impossible d'écrire d'abord et de vérifier ensuite.
//
//  Magasin en mémoire (MEM/DEMO de lib/storage.js), vrai journal universel.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import {
  sammleBackup, backupWiederherstellen, backupPruefen,
  vorWiederherstellungBackup, letzteWiederherstellungRueckgaengig,
  VOR_WIEDERHERSTELLUNG_KEY, BACKUP_VERSION,
} from "../../../lib/backup.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

describe("① une restauration s'annule — l'état d'avant est photographié", () => {
  it("le retour ramène EXACTEMENT ce qui était là avant la restauration", async () => {
    // Monde A — ce que la maison a aujourd'hui.
    await sSet("state:statistik", { zuordnungen: { "kp-1": { status: "manuell", baustelle: "A" } },
      eigeneKosten: [{ id: "x", betrag: 999, kategorie: "frei" }] });
    const fotoA = await sammleBackup();

    // Monde B — une AUTRE photo, plus ancienne, que l'admin va charger.
    await sSet("state:statistik", { zuordnungen: {}, eigeneKosten: [] });
    const fotoB = await sammleBackup();

    // On revient en A, puis on restaure B : c'est le geste réel de l'écran.
    await backupWiederherstellen(fotoA, { rolle: "master" });
    expect((await sGet("state:statistik", null)).eigeneKosten).toHaveLength(1);
    await backupWiederherstellen(fotoB, { rolle: "master" });
    expect((await sGet("state:statistik", null)).eigeneKosten).toHaveLength(0);

    // La photo d'avant existe — c'est elle qui manquait.
    const vor = await vorWiederherstellungBackup();
    expect(vor, "aucun état photographié avant la restauration").toBeTruthy();

    // ↩ le retour, avec son motif.
    await letzteWiederherstellungRueckgaengig({ rolle: "master",  wer: "le propriétaire", grund: "falsche Datei geladen" });
    const zurueck = await sGet("state:statistik", null);
    expect(zurueck.eigeneKosten).toHaveLength(1);
    expect(zurueck.eigeneKosten[0].betrag).toBe(999);
    expect(zurueck.zuordnungen["kp-1"].baustelle).toBe("A");
  });

  it("sans motif : refus. Sans photo : refus nommé, pas un silence.", async () => {
    await sSet("state:statistik", { eigeneKosten: [] });
    await backupWiederherstellen(await sammleBackup(), { rolle: "master" });
    await expect(letzteWiederherstellungRueckgaengig({ rolle: "master",  wer: "le propriétaire" }))
      .rejects.toThrow(/Grund/);
    await expect(letzteWiederherstellungRueckgaengig({ rolle: "master",  wer: "le propriétaire", grund: "   " }))
      .rejects.toThrow(/Grund/);

    // magasin vidé de sa photo : l'écran ne doit pas croire que ça a marché
    await sSet(VOR_WIEDERHERSTELLUNG_KEY, null);
    expect(await vorWiederherstellungBackup()).toBe(null);
    await expect(letzteWiederherstellungRueckgaengig({ rolle: "master",  wer: "le propriétaire", grund: "x" }))
      .rejects.toThrow(/rückgängig|Stand vor/);
  });

  it("le retour laisse sa ligne au Verlauf universel — qui, pourquoi, quel état", async () => {
    await sSet("state:statistik", { eigeneKosten: [{ id: "x", betrag: 12, kategorie: "frei" }] });
    const foto = await sammleBackup();
    await sSet("state:statistik", { eigeneKosten: [] });
    await backupWiederherstellen(foto, { rolle: "master" });
    await letzteWiederherstellungRueckgaengig({ rolle: "master",  wer: "Vera Klein", grund: "Stand vom Vortag war richtig" });

    const log = await verlaufListe("system");
    const e = log.find((x) => x.aktion === "backup_wiederherstellung_rueckgaengig");
    expect(e, "un geste qui réécrit TOUTE l'application sans ligne de Verlauf").toBeTruthy();
    expect(e.akteur).toBe("Vera Klein");
    expect(e.grund).toBe("Stand vom Vortag war richtig");
    expect(e.vorher).toBeTruthy();
    expect(e.nachher).toBeTruthy();
    // la restauration elle-même reste tracée, elle aussi
    expect(log.some((x) => x.aktion === "backup_wiederhergestellt")).toBe(true);
  });

  it("`schnappschuss:false` ne photographie pas — la porte reste utilisable sans filet", async () => {
    await sSet("state:statistik", { eigeneKosten: [] });
    const foto = await sammleBackup();
    await backupWiederherstellen(foto, { rolle: "master",  schnappschuss: false });
    expect(await vorWiederherstellungBackup()).toBe(null);
  });
});

describe("② une photo FABRIQUÉE est refusée AVANT la première écriture", () => {
  const echt = async () => {
    await sSet("state:statistik", { eigeneKosten: [{ id: "x", betrag: 7, kategorie: "frei" }] });
    return sammleBackup();
  };

  it("les cinq falsifications sont nommées, chacune par sa raison", async () => {
    const bk = await echt();
    expect(backupPruefen(null)).toMatch(/JSON/);
    expect(backupPruefen({ ...bk, app: "andere-app" })).toMatch(/Josan/);
    expect(backupPruefen({ ...bk, typ: "export" })).toMatch(/Josan/);
    expect(backupPruefen({ ...bk, keys: undefined })).toMatch(/keys|Daten/);
    expect(backupPruefen({ ...bk, version: undefined })).toMatch(/Version/);
    expect(backupPruefen({ ...bk, version: BACKUP_VERSION + 1 })).toMatch(/Version/);
  });

  it("le refus n'écrit RIEN — pas même la photo de sécurité", async () => {
    const bk = await echt();
    const vorher = await sGet("state:statistik", null);
    const gefaelscht = { ...bk, version: BACKUP_VERSION + 1 };
    await expect(backupWiederherstellen(gefaelscht, { rolle: "master" })).rejects.toThrow(/Version/);
    // le magasin n'a pas bougé…
    expect(await sGet("state:statistik", null)).toEqual(vorher);
    // …et le contrôle passe AVANT le cliché : une photo prise pour une
    // restauration qui n'a jamais eu lieu offrirait un « retour » mensonger.
    expect(await vorWiederherstellungBackup()).toBe(null);
  });
});
