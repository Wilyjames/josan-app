import { describe, it, expect, beforeEach } from "vitest";
import { setDemo, MEM, sSet, sGet } from "../storage.js";
import { sammleBackup, backupPruefen, backupWiederherstellen, backupDateiname, BACKUP_VERSION,
  dashboardsZuruecksetzen, dashboardResetAudit, letztesResetBackup, letztesResetBackupWiederherstellen } from "../backup.js";

describe("backup KV", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

  it("sammleBackup ramasse index + semaines + sidecars non vides", async () => {
    await sSet("plan:index", ["kw01"]);
    await sSet("plan:week:kw01", { tag: "kw01", blocks: [] });
    await sSet("app:stammdaten", { mitarbeiter: [{ id: "a" }] });
    await sSet("state:antraege", [{ id: "x" }]);
    const bk = await sammleBackup();
    expect(bk.app).toBe("josan-cockpit");
    expect(bk.version).toBe(BACKUP_VERSION);
    expect(bk.wochen).toBe(1);
    expect(bk.keys["plan:week:kw01"]).toEqual({ tag: "kw01", blocks: [] });
    expect(bk.keys["state:antraege"]).toEqual([{ id: "x" }]);
    // Une clé vide reste présente mais à null (schluessel ne compte que les non-vides).
    expect(bk.schluessel).toBeGreaterThanOrEqual(4);
  });

  it("backupPruefen rejette les fichiers étrangers", () => {
    expect(backupPruefen(null)).toBeTruthy();
    expect(backupPruefen({ app: "autre" })).toBeTruthy();
    // Q04 (02.09) : la porte relit la VERSION — une photo sans version n'est plus valide
    expect(backupPruefen({ app: "josan-cockpit", typ: "backup", keys: {} })).toMatch(/Version/);
    expect(backupPruefen({ app: "josan-cockpit", typ: "backup", version: 2, keys: {} })).toBeNull();
  });

  it("round-trip : wiederherstellen réinjecte tout", async () => {
    await sSet("plan:index", ["kw07"]);
    await sSet("plan:week:kw07", { tag: "kw07" });
    await sSet("state:notation", { bewertungEreignisse: [1] });
    const bk = await sammleBackup();
    for (const k of Object.keys(MEM)) delete MEM[k]; // vide tout
    const r = await backupWiederherstellen(bk, { rolle: "master" });
    expect(r.wochen).toBe(1);
    expect(await sGet("plan:index", null)).toEqual(["kw07"]);
    expect(await sGet("plan:week:kw07", null)).toEqual({ tag: "kw07" });
    expect(await sGet("state:notation", null)).toEqual({ bewertungEreignisse: [1] });
  });

  it("backupDateiname horodaté et .json", () => {
    expect(backupDateiname("2026-07-19T08:05:00")).toMatch(/^josan-backup_2026-07-19_\d{4}\.json$/);
  });

  it("reset global préserve planning/stammdaten/réglages et crée un backup restaurable", async () => {
    await sSet("plan:index",["kw01"]);await sSet("app:stammdaten",{mitarbeiter:[{id:"m"}]});
    await sSet("state:dispoprofiles",{admin:{name:"Romuald"}});await sSet("state:antraege",[{id:"a"}]);
    await sSet("state:lohnkonfig",{stundenlohn:21});
    await sSet("state:fuhrpark",{fahrzeuge:[{id:"f"}],einstellungen:{km:1},zuordnungen:[{id:"z"}],ereignisse:[{id:"e"}]});
    await sSet("state:verwaltung",{dokumentTypen:[{id:"d"}],maFunktionen:{m:["SIPO"]},psaArtikel:[{id:"p"}],kostenPositionen:[{id:"k"}]});
    await sSet("state:material",{inventar:[{id:"g",name:"GMSR"}],bewegungen:[{id:"b"}],qrEinzelKategorien:{signalmittel:true}});
    await dashboardsZuruecksetzen({ rolle: "master", wer:"Romuald Nya",grund:"Nouvel exercice"});
    expect(await sGet("plan:index",null)).toEqual(["kw01"]);
    expect(await sGet("app:stammdaten",null)).toEqual({mitarbeiter:[{id:"m"}]});
    expect(await sGet("state:dispoprofiles",null)).toEqual({admin:{name:"Romuald"}});
    expect(await sGet("state:lohnkonfig",null)).toEqual({stundenlohn:21});
    expect(await sGet("state:fuhrpark",null)).toMatchObject({fahrzeuge:[{id:"f"}],einstellungen:{km:1},zuordnungen:[],ereignisse:[]});
    expect(await sGet("state:verwaltung",null)).toMatchObject({dokumentTypen:[{id:"d"}],maFunktionen:{m:["SIPO"]},psaArtikel:[{id:"p"}],kostenPositionen:[]});
    expect(await sGet("state:antraege","x")).toEqual([]);
    expect(await sGet("state:anschlaege",null)).toEqual({items:[]});
    expect(await sGet("state:fuelreq",null)).toMatchObject({anfragen:[],belege:[],konten:{}});
    expect(await sGet("state:material",null)).toMatchObject({inventar:[{id:"g",name:"GMSR"}],bewegungen:[],qrEinzelKategorien:{signalmittel:true}});
    // Les protocoles opérationnels sont vidés — MAIS la trace de cette remise
    // à zéro doit survivre, sinon plus personne ne peut dire qui a effacé quoi.
    const audit = await dashboardResetAudit();
    expect(audit, "la remise à zéro se documente elle-même").toHaveLength(1);
    expect(audit[0].aktion).toBe("dashboards_zurueckgesetzt");
    expect(audit[0].wer, "avec son auteur").toBeTruthy();
    expect(audit[0].grund, "et son motif").toBeTruthy();
    expect((await letztesResetBackup()).keys["state:antraege"]).toEqual([{id:"a"}]);
    await letztesResetBackupWiederherstellen({ rolle: "master" });
    expect(await sGet("state:antraege",null)).toEqual([{id:"a"}]);
  });

  it("recupere automatiquement une ancienne valeur null avec le fallback attendu", async () => {
    await sSet("state:antraege", null);
    await sSet("state:hinweise", null);
    expect(await sGet("state:antraege", [])).toEqual([]);
    expect(await sGet("state:hinweise", {})).toEqual({});
  });
});
