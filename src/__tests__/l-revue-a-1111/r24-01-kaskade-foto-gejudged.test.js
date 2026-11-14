// ============================================================
//  A.l-revue-a (11.11.2026) · R24-01 suite — src/lib/baustelleCascade.js:3077
//  `verwaisteBaustellendatenBereinigen` posait comme chemin de retour une photo
//  NON jugée (`sammleBackup`) : une lecture tombée (503) y entrait comme `null`
//  et la restauration remettait ce magasin à vide. Règle de backup.js : « UNE
//  LECTURE TRONQUÉE OU TOMBÉE ARRÊTE LA PHOTO ». La photo d'avant suppression
//  passe par la porte jugée `sammleBackupSicher` ; quand elle refuse, rien n'est
//  écrit (ni le filet, ni le plan). Le jugement lui-même est tenu par les bancs
//  de backup.js (l-f12-1111) : ici, le câblage. DONNÉES INVENTÉES.
// ============================================================
import { beforeEach, describe, expect, it, vi } from "vitest";

const GERUFEN = [];
vi.mock("../../lib/backup.js", async (orig) => {
  const echt = await orig();
  return { ...echt,
    sammleBackup: async () => { GERUFEN.push("ungeprueft"); return { ungeprueft: true }; },
    sammleBackupSicher: async (_opt, was) => { GERUFEN.push("sicher:" + was); throw new Error(was + " nicht vollständig lesbar (state:projekte)"); },
  };
});

const S = await import("../../lib/storage.js");
const { AUTO_RESET_BACKUP_KEY } = await import("../../lib/backup.js");
const { verwaisteBaustellendatenBereinigen } = await import("../../lib/baustelleCascade.js");

const TAG = "14.09-20.09.26";
const ZIEL = "T4-WAISE-R24-01";
const leererBlock = (t) => ({ titles: [t, "", "", "", "", "", ""], days: Array.from({ length: 7 }, () => ({})), pers: [], mat: [] });

beforeEach(() => {
  S.setDemo(true);
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  GERUFEN.length = 0;
});

describe("R24-01 · la photo d'avant suppression des chantiers orphelins est jugée", () => {
  it("une lecture tombée arrête le geste avant la première écriture", async () => {
    await S.sSet("state:material", { bewegungen: [{ id: "m1", baustelle: ZIEL }], rueckgaben: [], audit: [] });
    await S.sSet(AUTO_RESET_BACKUP_KEY, { alt: 1 });
    let fehler = null;
    try { await verwaisteBaustellendatenBereinigen([{ tag: TAG, blocks: [leererBlock(ZIEL)] }]); } catch (e) { fehler = e; }
    expect(GERUFEN).toEqual(["sicher:Löschen abgebrochen: Stand"]);
    expect(fehler && fehler.message).toMatch(/^Löschen abgebrochen: Stand nicht vollständig lesbar/);
    expect(await S.sGet(AUTO_RESET_BACKUP_KEY, null)).toEqual({ alt: 1 });
    expect((await S.sGet("state:material", null)).bewegungen).toHaveLength(1);
  });
});
