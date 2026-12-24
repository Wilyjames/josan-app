// C4 (24.12.) — l'autopilote des documents lit les TÊTES : mêmes faits que sur la liste entière, et la liste entière n'est plus demandée. Données inventées.
import { beforeEach, describe, expect, it, vi } from "vitest";
const R = vi.hoisted(() => ({ aktiv: true, ganz: 0, koepfe: 0, dok: [], faellt: false }));
vi.mock("../../dokument/ablage.js", () => ({ DOKUMENTE_KEY: "state:dokumente", DOKUMENTE_QK: ["d"], dokumentAblage: { liste: async () => { R.ganz += 1; return R.dok; } } }));
vi.mock("../../dokument/listenLeser.js", () => ({ koepfeAktiv: () => R.aktiv }));
vi.mock("../../dokument/koepfe.js", async (echt) => { const m = await echt(); return { ...m, koepfeFuerPlanFolger: async () => { R.koepfe += 1; if (R.faellt) throw new Error("Netz"); return R.dok.map(m.dokumentKopf); } }; });
import { Z_ABGELEHNT, Z_ZURUECK } from "../../dokument/objekt.js";
import { VERW_DOKUMENTE_AUSLOESER } from "../wirkung/verwDokumente.js";

const inhalt = { tabellen: { a: [["x"]] }, felder: { anr: "A-1", bemerkung: "lang" }, unterschriften: [{ rolle: "x", bild: "data:image/png;base64,AAAA" }] };
const DOK = [{ id: "d1", zustand: Z_ZURUECK, rueckgabe: { fileId: "f1" }, version: 2, ...inhalt }, { id: "d2", zustand: Z_ABGELEHNT, version: 1, ...inhalt }, { id: "d3", zustand: Z_ABGELEHNT, version: 1, ...inhalt }, { id: "d4", zustand: "entwurf", vorgaenger: "d3", version: 2, ...inhalt }];
const alle = async () => { const cache = new Map(), r = {}; for (const a of VERW_DOKUMENTE_AUSLOESER) r[a.id] = await a.finden(cache); return r; };
beforeEach(() => { Object.assign(R, { aktiv: true, ganz: 0, koepfe: 0, dok: DOK, faellt: false }); });

describe("documents : les têtes suffisent", () => {
  it("mêmes faits que sur la liste entière, une seule lecture, jamais la liste entière", async () => {
    const k = await alle(); expect([R.koepfe, R.ganz]).toEqual([1, 0]);
    R.aktiv = false; const g = await alle(); expect(R.ganz).toBe(1);
    expect(k).toEqual(g); expect(k["dok.unterschrieben"]).toHaveLength(1); expect(k["dok.neueVersion"].map((f) => f.ctx.id)).toEqual(["d2"]); expect(k["dok.archivieren"]).toEqual([{ schluessel: "dok.archivieren:d3", ctx: { id: "d3", nachfolger: "d4" } }]);
  });
  it("têtes pas lues : aucun fait inventé, et pas de repli sur la liste entière", async () => { R.faellt = true; expect(await alle()).toEqual({ "dok.unterschrieben": [], "dok.neueVersion": [], "dok.archivieren": [] }); expect(R.ganz).toBe(0); });
});
