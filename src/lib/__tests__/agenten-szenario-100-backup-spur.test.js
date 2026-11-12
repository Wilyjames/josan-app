// ============================================================
//  S100 « Die ganze Nacht: Panne, Demo, Foto, Werksausgang » — LA PREUVE DE
//  LA PHOTO A (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, AUTEUR 5).
//
//  CE QUE LA MESURE A RENDU (05.09.2026, remesure voie5, rendu S100, acte
//  « Clic réel sur Backup herunterladen ») : « clic confirmé, toast lu vide
//  1800 ms après » → verdict « preuve du succès INCONCLUANTE ». Le tableau
//  d'impact du scénario lit la cellule Backup ainsi : « photo A prise 18:05 ·
//  où on le lit : DiagnoseView · valeur attendue : la DATE de A affichée, pas
//  la clé ». L'écran n'offrait qu'un toast — trois secondes de preuve pour le
//  seul geste dont la trace ne peut PAS se reconstituer après coup (les
//  autres laissent l'app changée ; celui-ci ne laisse rien).
//
//  LA TRACE, ELLE, EXISTAIT (ronde ABC du 04.09 : `backupSpur` écrit sa ligne
//  de Verlauf et sonne à la chefin). Famille (ii) — un fait écrit que
//  personne ne relit. Ce banc tient le LECTEUR qui manquait, et les deux
//  refus qui le rendent honnête.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../storage.js";
import { letzteBackupSpurAus, letzteBackupSpur, backupHerunterladen } from "../backup.js";
import { EVENTLOG_KEY } from "../verlauf.js";

const ligne = (o) => ({
  id: o.id || Math.random().toString(36).slice(2),
  ts: o.ts, domaene: o.domaene || "system", aktion: o.aktion || "backup_erstellt",
  akteur: o.akteur || null, rolle: null, ref: null,
  details: { schluessel: o.schluessel ?? 0, wochen: o.wochen ?? 0,
    welt: o.welt || "real", quelle: o.quelle || "download" },
  demo: !!o.demo,
});

describe("S100 · la photo A laisse une preuve qui survit au toast", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; });
  afterEach(() => { setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; });

  it("① rend la DERNIÈRE photo volontaire : sa date, son auteur, son poids", () => {
    const spur = letzteBackupSpurAus([
      ligne({ ts: "2026-09-27T16:05:00.000Z", akteur: "le propriétaire", schluessel: 71, wochen: 12 }),
      ligne({ ts: "2026-09-27T18:05:00.000Z", akteur: "le propriétaire", schluessel: 74, wochen: 13 }),
      ligne({ ts: "2026-09-27T17:00:00.000Z", akteur: "Sandra", schluessel: 72, wochen: 13 }),
    ]);
    expect(spur).toEqual({ ts: "2026-09-27T18:05:00.000Z", wer: "le propriétaire", schluessel: 74, wochen: 13 });
  });

  it("② ne rend JAMAIS un nom de clé — la signature d'échec du scénario", () => {
    // « le toast final qui nomme `backup:werksreset:latest` » : ce que le
    // lecteur rend est une date, un nom de personne et deux comptes. Aucune
    // valeur ne porte de clé technique.
    const spur = letzteBackupSpurAus([ligne({ ts: "2026-09-27T18:05:00.000Z", akteur: "le propriétaire", schluessel: 74, wochen: 13 })]);
    for (const v of Object.values(spur)) {
      expect(String(v)).not.toMatch(/^(backup|state|plan|app):/);
    }
  });

  it("③ les filets AUTOMATIQUES ne sont la photo de personne", () => {
    // Avant un reset, avant un Werksreset, avant une restauration : la maison
    // se photographie toute seule. L'afficher comme « la dernière sauvegarde »
    // ferait croire qu'un humain l'a prise — et personne ne l'a prise.
    const log = [
      ligne({ ts: "2026-09-27T21:00:00.000Z", akteur: "System", quelle: "werksreset" }),
      ligne({ ts: "2026-09-27T20:00:00.000Z", akteur: "System", quelle: "wiederherstellung" }),
    ];
    expect(letzteBackupSpurAus(log)).toBe(null);
    log.push(ligne({ ts: "2026-09-27T18:05:00.000Z", akteur: "le propriétaire", schluessel: 74 }));
    expect(letzteBackupSpurAus(log).wer).toBe("le propriétaire");
  });

  it("④ une photo prise en Globale Demo ne prouve rien du monde réel", () => {
    const log = [ligne({ ts: "2026-09-27T19:20:00.000Z", akteur: "le propriétaire", welt: "demo" })];
    expect(letzteBackupSpurAus(log)).toBe(null);
    // et le drapeau d'entrée du Verlauf suffit aussi, seul
    expect(letzteBackupSpurAus([ligne({ ts: "2026-09-27T19:21:00.000Z", demo: true })])).toBe(null);
  });

  it("⑤ un journal absent ou illisible rend « aucune », jamais une erreur", () => {
    expect(letzteBackupSpurAus(null)).toBe(null);
    expect(letzteBackupSpurAus([null, 7, { domaene: "system" }, { aktion: "backup_erstellt" }])).toBe(null);
    // sans ts, une entrée ne peut pas dater la photo : elle ne compte pas.
    expect(letzteBackupSpurAus([ligne({ ts: "" })])).toBe(null);
  });

  it("⑥ le geste RÉEL écrit la ligne que l'écran relit ensuite", async () => {
    setDemo(true);                       // le monde démo : tout tient dans MEM
    await backupHerunterladen({ wer: "le propriétaire" });
    const log = MEM[EVENTLOG_KEY] || [];
    const posee = log.filter((e) => e.aktion === "backup_erstellt");
    expect(posee.length).toBe(1);                       // la porte a bien tracé
    expect(posee[0].details.quelle).toBe("download");   // le geste HUMAIN
    // … et le lecteur de l'écran refuse pourtant cette photo-là : elle a été
    // prise dans le monde démo (④). Les deux moitiés de la règle, sur la
    // MÊME ligne réellement écrite par la porte.
    expect(await letzteBackupSpur()).toBe(null);
  });
});
