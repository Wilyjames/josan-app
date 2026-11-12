// REV-LN 1111 · D1 — TRANCHÉ (délégation de le propriétaire du 10.11) : archiver un
// dossier de plusieurs jours écrit la phase sur TOUS ses jours dus. Avant :
// seul le premier jour, toast « Phase gesetzt », dossier toujours « akzeptiert ».
// Données inventées.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { setActiveLang } from "../../i18n.js";
import { lnKey } from "../../modules/ln/logic.js";
import { lnDossier } from "../../modules/ln/dossier.js";
import { lnDossierRepository } from "../../modules/ln/dossierRepository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";
import { phaseAufAlleTage } from "../../modules/ln/dossierPhase.js";

const TAG = "28.09-04.10.26";
const leer = () => ({ uhrzeit: "", kunde: "", anr: "", status: "", ln: "", re: "", pers: [] });
const tag = (extra = {}) => ({ ...leer(), uhrzeit: "06:00-14:00", kunde: "Musterbahn AG", anr: "A-9001", ln: "X", ...extra });
const woche = (d2 = {}) => ({ tag: TAG, monday: "2026-09-28", blocks: [{
  titles: ["Probebau Nord", "Probebau Nord", "Probebau Nord", "", "", "", ""],
  days: [tag(), tag(), tag(d2), leer(), leer(), leer(), leer()] }] });
const K = [0, 1, 2].map((d) => lnKey(TAG, 0, d));
const gepr = (id) => ({ st: "geprueft", fileId: id, fname: id + ".pdf", ts: "2026-10-01T09:00:00Z", wer: "S", pruefer: "LNM", pruefTs: "2026-10-01T10:00:00Z" });
const setzen = (t) => lnDossierRepository.phaseSetzen({ key: t.key, phase: "archiviert", grund: "fertig", akteur: "LNM" });
const zurueck = (t) => lnDossierRepository.phaseZuruecknehmen({ key: t.key, grund: "doch nicht", akteur: "LNM" });

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setActiveLang("de"); });

describe("D1 · une phase de dossier vaut pour tous ses jours", () => {
  it("trois jours acceptés → « archiviert » sur les trois, le dossier se lit archivé", async () => {
    await sSet("state:ln", { [K[0]]: gepr("f1"), [K[1]]: gepr("f2"), [K[2]]: gepr("f3") });
    const d = lnDossier(woche(), 0, await sGet("state:ln", {}));
    expect(d.status).toBe("akzeptiert");
    const ziel = d.tage.find((t) => t.pflichtig);
    const r = await phaseAufAlleTage(d, ziel, setzen);
    expect(r).toEqual({ gesetzt: 3, gesamt: 3 });
    const st = await sGet("state:ln", {});
    expect(K.map((k) => st[k].phase)).toEqual(["archiviert", "archiviert", "archiviert"]);
    expect(lnDossier(woche(), 0, st).status).toBe("archiviert");
    // le retour défait les mêmes jours
    const d2 = lnDossier(woche(), 0, st);
    await phaseAufAlleTage(d2, d2.tage.find((t) => t.pflichtig), zurueck, (t) => !!(t.rec && t.rec.phase));
    const st2 = await sGet("state:ln", {});
    expect(K.map((k) => st2[k].phase || null)).toEqual([null, null, null]);
    expect(lnDossier(woche(), 0, st2).status).toBe("akzeptiert");
  });

  it("jours acceptés par le Leistungszeitraum (box), sans rec propre : ils s'archivent aussi", async () => {
    await sSet("state:ln", { [K[0]]: { st: "hochgeladen", fileId: "f1", fname: "f1.pdf", ts: "2026-10-01T09:00:00Z", wer: "S" } });
    await lnManagementRepository.boxAkzeptieren({ tag: TAG, bi: 0, von: "2026-09-28", bis: "2026-09-30", vonD: 0, bisD: 2, tage: [0, 1, 2], baustelle: "Probebau Nord", akteur: "LNM" });
    const d = lnDossier(woche(), 0, await sGet("state:ln", {}));
    expect(d.status).toBe("akzeptiert");
    expect(await phaseAufAlleTage(d, d.tage.find((t) => t.pflichtig), setzen)).toEqual({ gesetzt: 3, gesamt: 3 });
    expect(lnDossier(woche(), 0, await sGet("state:ln", {})).status).toBe("archiviert");
  });

  it("un jour storniert n'est pas touché ; un premier jour refusé n'écrit RIEN (comme avant)", async () => {
    await sSet("state:ln", { [K[0]]: gepr("f1"), [K[1]]: gepr("f2") });
    const d = lnDossier(woche({ status: "Storniert" }), 0, await sGet("state:ln", {}));
    expect(await phaseAufAlleTage(d, d.tage.find((t) => t.pflichtig), setzen)).toEqual({ gesetzt: 2, gesamt: 2 });
    expect((await sGet("state:ln", {}))[K[2]]).toBeUndefined();
    // premier jour non accepté → refus, rien d'écrit
    Object.keys(MEM).forEach((k) => delete MEM[k]);
    await sSet("state:ln", { [K[0]]: { st: "hochgeladen", fileId: "f1", ts: "2026-10-01T09:00:00Z" }, [K[1]]: gepr("f2") });
    const e = lnDossier(woche(), 0, await sGet("state:ln", {}));
    await expect(phaseAufAlleTage(e, e.tage.find((t) => t.pflichtig), setzen)).rejects.toThrow();
    expect((await sGet("state:ln", {}))[K[1]].phase).toBeUndefined();
  });
});
