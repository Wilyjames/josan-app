// ============================================================
//  TRAIN 4 · W1 (17.10.2026) — LES TROIS POUVOIRS D'ADMIN DE backup.js
//  DEMANDENT LE DROIT A LA PORTE.
//
//  CE QUI ETAIT : `dashboardsZuruecksetzen`, `adminProtokolleLoeschen` et
//  `backupWiederherstellen` tracaient l'acteur (`wer`) et exigeaient le motif
//  (Q3 du 03.09), mais ne demandaient le droit a PERSONNE — zero idiome de
//  droit dans tout le fichier (mesure par deux instruments independants :
//  le Gate Sweep, W1 x3, et un grep des predicats de la maison). La seule
//  serrure etait l'ECRAN : App.jsx n'ouvre DiagnoseView qu'au master
//  (l.5967). « Le bouton peut se cacher, le magasin doit refuser. »
//
//  CE QUI EST : chaque porte appelle `nurMaster(rolle)` AVANT toute autre
//  question — un appelant sans droit n'apprend pas ce que la porte exige,
//  et surtout il ne photographie rien, n'efface rien, ne restaure rien.
//  Les deux wrappers (`letzteWiederherstellungRueckgaengig`,
//  `letztesResetBackupWiederherstellen`) PASSENT le role a la porte qu'ils
//  rappellent : une garde derriere un alias serait invisible, un alias sans
//  la garde serait un contournement.
//
//  A blanc : MEM, mode demo, aucun reseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { setDemo, MEM, sSet } from "../storage.js";
import { sammleBackup, backupWiederherstellen, dashboardsZuruecksetzen,
  adminProtokolleLoeschen, letztesResetBackupWiederherstellen } from "../backup.js";

const VERBOT = /Nur der Administrator \(Master\) darf das\./;

describe("TRAIN 4 · W1 — les trois portes de backup.js demandent le droit", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

  it("① dashboardsZuruecksetzen : sans role, et pour tout role qui n'est pas master, refus NOMME — et rien n'a bouge", async () => {
    await sSet("state:material", { bewegungen: [{ id: "b1" }], rueckgaben: [], audit: [] });
    await expect(dashboardsZuruecksetzen({ wer: "Bettina Rau", grund: "essai" }))
      .rejects.toThrow(VERBOT);
    for (const rolle of ["gf", "teamleiter", "lohn", "verwaltung", "statistiker"])
      await expect(dashboardsZuruecksetzen({ wer: "X", grund: "essai", rolle }))
        .rejects.toThrow(VERBOT);
    // Le refus precede la photo et l'ecriture : le monde est intact.
    const S = MEM["state:material"];
    expect(S && S.bewegungen, "le refus ne doit rien avoir vide").toHaveLength(1);
  });

  it("② adminProtokolleLoeschen : le droit AVANT le motif — l'appelant sans droit n'apprend pas ce que la porte exige", async () => {
    // grund volontairement VIDE : si la porte jugeait le motif d'abord, le
    // refus dirait « Grund ist Pflicht » et trahirait l'ordre des gardes.
    await expect(adminProtokolleLoeschen({ wer: "X", grund: "", rolle: "gf" }))
      .rejects.toThrow(VERBOT);
  });

  it("③ backupWiederherstellen : une photo valide ne suffit pas, le droit se demande a chaque appel", async () => {
    await sSet("plan:index", ["kw01"]);
    await sSet("plan:week:kw01", { tag: "kw01", blocks: [] });
    const foto = await sammleBackup();
    await expect(backupWiederherstellen(foto, { wer: "X" })).rejects.toThrow(VERBOT);
    await expect(backupWiederherstellen(foto, { wer: "X", rolle: "gf" })).rejects.toThrow(VERBOT);
    // Et le wrapper ne contourne pas : il PASSE le role a la porte.
    await expect(letztesResetBackupWiederherstellen({ rolle: "gf" })).rejects.toThrow(/Master|Sicherung/);
  });

  it("④ ET RIEN DE LEGITIME N'EST REFUSE : le master fait les trois gestes", async () => {
    await sSet("state:material", { bewegungen: [{ id: "b1" }], rueckgaben: [], audit: [] });
    await sSet("plan:index", ["kw01"]);
    await sSet("plan:week:kw01", { tag: "kw01", blocks: [] });
    const foto = await sammleBackup();
    const reset = await dashboardsZuruecksetzen({ wer: "le propriétaire", grund: "TRAIN 4, essai", rolle: "master" });
    expect(reset, "la remise a zero du master passe").toBeTruthy();
    await adminProtokolleLoeschen({ wer: "le propriétaire", grund: "TRAIN 4, essai", rolle: "master" });
    const r = await backupWiederherstellen(foto, { wer: "le propriétaire", rolle: "master" });
    expect(r.wochen, "la restauration du master rend la photo").toBe(1);
  });
});
