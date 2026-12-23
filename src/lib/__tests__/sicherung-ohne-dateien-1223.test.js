// SRV2-SCHNELL (23.12.2026) — sicherung:ohne_dateien_1223 : die automatischen Fotos kopieren die Dateien nicht mehr. DONNÉES INVENTÉES.
//  ① clé AUS : la photo d'hier, fichiers compris ; ② AN : la même photo, sans « file: », leur nombre et leur index dedans ;
//  ③ remettre une photo sans fichiers : tout revient, chaque fichier présent reste, celui né après la photo part, comme hier ;
//  ④ une photo légère remplace une photo lourde à données égales, jamais une photo plus pleine en données ;
//  ⑤ la sauvegarde téléchargée et le filet d'une restauration gardent les fichiers, clé allumée comprise.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../storage.js";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { adminProtokolleLoeschen, AUTO_RESET_BACKUP_KEY, backupGewicht, backupPruefen, backupWiederherstellen, monatOeffnenSicherung, sammleBackup, sicherungAblegen, VOR_MONAT_OEFFNEN_KEY, vorMonatOeffnenBackup, vorWiederherstellungVoll } from "../backup.js";
import { SICHERUNG_OHNE_DATEIEN_SCHALTER as K } from "../sicherungOhneDateien.js";

const GROSS = "data:application/pdf;base64," + "QUJD".repeat(20000), DATEI = (n) => ({ name: `${n}.pdf`, type: "application/pdf", data: GROSS });
let karte = {};
const an = () => { karte = { [K]: "an" }; };
const foto = () => monatOeffnenSicherung({ monat: "2026-11", grund: "Probe", wer: "Probe" });
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); karte = {}; schalterLeserSetzen(() => karte);
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "Probe Eins" }] }); await sSet("foto:m1", "data:image/png;base64,AAAA"); await sSet("plan:index", []);
  await sSet("state:msgs", [{ id: "n1", text: "eins" }]); await sSet("state:fileindex", ["f1", "f2"]); await sSet("file:f1", DATEI("f1")); await sSet("file:f2", DATEI("f2"));
});
afterEach(() => { schalterLeserSetzen(null); });
const ohneZeit = (bk) => { const x = JSON.parse(JSON.stringify(bk)); delete x.erstelltAm; return x; };

describe("sicherung:ohne_dateien_1223", () => {
  it("① aus : die Dateien liegen im Foto, wie gestern", async () => {
    await foto(); const b = await vorMonatOeffnenBackup(); expect(b.keys["file:f1"].data).toBe(GROSS); expect("ohneDateien" in b).toBe(false);
  });
  it("② an : dasselbe Foto ohne die Dateien ; Index, Zahl und Vignetten sind da ; ein Bruchteil der Größe", async () => {
    await foto(); const voll = await vorMonatOeffnenBackup(); delete MEM[VOR_MONAT_OEFFNEN_KEY]; an(); await foto(); const leicht = await vorMonatOeffnenBackup();
    expect(Object.keys(leicht.keys).filter((k) => k.startsWith("file:"))).toEqual([]); expect(leicht.ohneDateien).toBe(2); expect(leicht.keys["state:fileindex"]).toEqual(["f1", "f2"]); expect(leicht.keys["foto:m1"]).toBeTruthy();
    const v = ohneZeit(voll); delete v.keys["file:f1"]; delete v.keys["file:f2"]; v.schluessel -= 2; const l = ohneZeit(leicht); delete l.ohneDateien; expect(l).toEqual(v);
    expect(JSON.stringify(leicht).length).toBeLessThan(JSON.stringify(voll).length / 10); expect(() => backupPruefen(leicht)).not.toThrow();
    await adminProtokolleLoeschen({ wer: "Probe", grund: "Probe", rolle: "master" }); expect((await sGet(AUTO_RESET_BACKUP_KEY, null)).ohneDateien).toBe(2); expect((await sGet("file:f1", null)).data).toBe(GROSS);
  });
  it("③ zurückgeholt : die Daten kommen wieder, jede Datei bleibt, die danach geborene geht", async () => {
    an(); await foto(); const b = await vorMonatOeffnenBackup();
    await sSet("state:msgs", []); await sSet("file:f3", DATEI("f3")); await sSet("state:fileindex", ["f1", "f2", "f3"]);
    await backupWiederherstellen(b, { wer: "Probe", rolle: "master" });
    expect(await sGet("state:msgs", null)).toEqual([{ id: "n1", text: "eins" }]); expect(await sGet("state:fileindex", null)).toEqual(["f1", "f2"]);
    expect((await sGet("file:f1", null)).data).toBe(GROSS); expect((await sGet("file:f2", null)).data).toBe(GROSS); expect(await sGet("file:f3", null)).toBeNull(); expect(await sGet("foto:m1", null)).toBeTruthy();
    const filet = await vorWiederherstellungVoll(); expect(filet.keys["file:f3"].data).toBe(GROSS);   // ⑤ das Foto vor einer Wiederherstellung behält sie
  });
  it("④ gewogen werden die Daten : leicht ersetzt schwer bei gleichen Daten, nie ein volleres", async () => {
    await foto(); an(); expect((await foto()).neu).toBe(true); expect((await vorMonatOeffnenBackup()).ohneDateien).toBe(2);
    await sSet("state:msgs", []); expect((await foto()).behalten).toBe(true); expect((await vorMonatOeffnenBackup()).keys["state:msgs"]).toHaveLength(1);
    const voll = { keys: { a: [1], "file:x": { data: "x", name: "y" } } }; expect(backupGewicht(voll)).toBe(3); expect(backupGewicht(voll, { ohneDateien: true })).toBe(1);
    karte = {}; await sSet("backup:probe", { keys: { a: [1, 2] } }); expect((await sicherungAblegen("backup:probe", voll)).neu).toBe(true);   // aus : wie gestern, die Dateien wiegen mit
  });
  it("⑤ das Backup zum Herunterladen behält die Dateien", async () => { an(); const b = await sammleBackup({ quelle: "download" }); expect(b.keys["file:f2"].data).toBe(GROSS); expect("ohneDateien" in b).toBe(false); });
});
