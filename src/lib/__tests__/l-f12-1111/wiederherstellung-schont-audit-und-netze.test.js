// ============================================================
//  l-f12 (11.11.2026) — UNE PHOTO NE RÉÉCRIT NI L'AUDIT DES REMISES À ZÉRO,
//  NI LES FILETS DE LA MAISON.
//
//  La doctrine est écrite dans `lib/backup.js` :
//   · « l'AUDIT DES REMISES À ZÉRO survit » (Q48 ; r363.7 : `state:admin_
//     reset_audit` reste HORS de la photo, exprès) ;
//   · la coupure se dépose sous `backup:wiederherstellung_abbruch`, « hors de
//     BACKUP_KEYS, donc jamais photographiée ni restaurée » ;
//   · le filet d'avant la restauration (`backup:vor_wiederherstellung:latest`)
//     est le chemin de retour du geste en cours.
//  Or la restauration écrivait TOUTE clé du fichier : une photo d'un ancien
//  état de l'app (ou un fichier retouché) qui porte ces clés vidait le journal
//  des remises à zéro et remplaçait le filet qu'elle venait de poser — le
//  retour arrière rendait alors l'état d'un AUTRE jour.
//  La garde : ces clés ne s'écrivent pas, et le retour les nomme (`geschuetzt`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../storage.js";
import {
  sammleBackup, backupWiederherstellen, BACKUP_KEYS, ADMIN_RESET_AUDIT_KEY,
  VOR_WIEDERHERSTELLUNG_KEY, WIEDERHERSTELLUNG_ABBRUCH_KEY, AUTO_RESET_BACKUP_KEY,
  WERKSRESET_BACKUP_KEY, RUECKWEG_VERLOREN_KEY, VOR_MONAT_OEFFNEN_KEY, vorWiederherstellungVoll,
} from "../../backup.js";

const AUDIT = [{ id: "admin-reset-1", aktion: "dashboards_zurueckgesetzt", wer: "P-ADMIN", grund: "Bank", ts: "2026-11-01T08:00:00.000Z" }];
const NETZE = [VOR_WIEDERHERSTELLUNG_KEY, WIEDERHERSTELLUNG_ABBRUCH_KEY, AUTO_RESET_BACKUP_KEY,
  WERKSRESET_BACKUP_KEY, RUECKWEG_VERLOREN_KEY, VOR_MONAT_OEFFNEN_KEY];

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "P-MA-01" }] });
  await sSet("plan:index", ["KW46"]);
  await sSet("plan:week:KW46", { tag: "KW46", monday: "2026-11-09", blocks: [] });
  await sSet("state:projekte", [{ id: "pr1", name: "P-PRJ-HEUTE" }]);
  await sSet(ADMIN_RESET_AUDIT_KEY, AUDIT);
});

describe("la restauration ne touche ni l'audit des remises à zéro ni les filets", () => {
  it("le périmètre de la photo ne les porte pas (la doctrine, mesurée)", async () => {
    expect(BACKUP_KEYS).not.toContain(ADMIN_RESET_AUDIT_KEY);
    for (const k of NETZE) expect(BACKUP_KEYS, k).not.toContain(k);
    const photo = await sammleBackup();
    expect(Object.keys(photo.keys).filter((k) => k === ADMIN_RESET_AUDIT_KEY || k.startsWith("backup:"))).toEqual([]);
  });

  it("une photo qui porte l'audit (ancien état, fichier retouché) ne le vide pas", async () => {
    const photo = await sammleBackup();
    photo.keys[ADMIN_RESET_AUDIT_KEY] = [];
    const r = await backupWiederherstellen(photo, { rolle: "master", wer: "P-ADMIN" });
    expect(await sGet(ADMIN_RESET_AUDIT_KEY, null), "le journal des remises à zéro survit").toEqual(AUDIT);
    expect(r.geschuetzt, "et le retour le dit").toEqual([ADMIN_RESET_AUDIT_KEY]);
  });

  it("le filet posé par la restauration reste le sien, la coupure et les autres filets ne se réécrivent pas", async () => {
    await sSet(AUTO_RESET_BACKUP_KEY, { marke: "auto-heute" });
    await sSet(WERKSRESET_BACKUP_KEY, { marke: "werk-heute" });
    const photo = await sammleBackup();
    for (const k of NETZE) photo.keys[k] = { marke: "aus-der-datei" };
    await sSet("state:projekte", [{ id: "pr2", name: "P-PRJ-NACH-DER-PHOTO" }]);
    const r = await backupWiederherstellen(photo, { rolle: "master", wer: "P-ADMIN" });
    expect(await sGet("state:projekte", null), "la restauration elle-même a bien eu lieu").toEqual([{ id: "pr1", name: "P-PRJ-HEUTE" }]);
    const filet = await vorWiederherstellungVoll();
    expect(filet && filet.keys && filet.keys["state:projekte"], "le filet porte l'état d'AVANT ce geste").toEqual([{ id: "pr2", name: "P-PRJ-NACH-DER-PHOTO" }]);
    expect(await sGet(AUTO_RESET_BACKUP_KEY, null)).toEqual({ marke: "auto-heute" });
    expect(await sGet(WERKSRESET_BACKUP_KEY, null)).toEqual({ marke: "werk-heute" });
    for (const k of [WIEDERHERSTELLUNG_ABBRUCH_KEY, RUECKWEG_VERLOREN_KEY, VOR_MONAT_OEFFNEN_KEY])
      expect(await sGet(k, null), k).not.toEqual({ marke: "aus-der-datei" });
    expect([...r.geschuetzt].sort()).toEqual([...NETZE].sort());
  });

  it("une photo ordinaire : rien de protégé, le retour le dit par une liste vide", async () => {
    const photo = await sammleBackup();
    const r = await backupWiederherstellen(photo, { rolle: "master", wer: "P-ADMIN" });
    expect(r.geschuetzt).toEqual([]);
    expect(r.geschrieben).toBeGreaterThan(0);
  });
});
