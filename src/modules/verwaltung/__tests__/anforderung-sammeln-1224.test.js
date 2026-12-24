// JUMEAU-2 · 24.12.2026 — eine Glocke je Person und Durchlauf, mit der Liste der Dokumente (COORD2 : bis zu 8 für eine Person). Erfundene Namen.
import { describe, it, expect, vi } from "vitest";
import { dokumenteAnfordernGesammelt, geregelteSammlungen, offeneStuecke, sammelGlocke, schonAngefordert, typenDerAnforderung } from "../anforderungSammeln.js";
import { mitSammlungen } from "../anforderungGlocke.js";
import { listeAlsKarte } from "../../ma-profil/anforderungKarte.js";
import { gruppeAusfuehren, sammelGruppen } from "../../../lib/vernetzung/sammeln.js";

const TYPEN = [{ id: "t-fs", name: "Führerschein", kategorie: "fahrzeug" }, { id: "t-sipo", name: "SiPo-Schein", kategorie: "bahn" }, { id: "t-g25", name: "G25 Geheimname", kategorie: "medizinisch" }, { id: "t-weg", name: "Weg", kategorie: "bahn", deletedAt: "2026-01-01" }];
const DOCS = [{ id: "d1", mitarbeiterId: "ma-1", typId: "t-fs", ablaufAm: "2026-12-30", createdAt: "2025-01-01" }, { id: "d2", mitarbeiterId: "ma-1", typId: "t-sipo", ablaufAm: "2026-12-28", createdAt: "2025-01-01" }, { id: "d3", mitarbeiterId: "ma-1", typId: "t-g25", ablaufAm: "2026-12-29", createdAt: "2025-01-01" }];
const typVon = (id) => TYPEN.find((t) => t.id === id && !t.deletedAt) || null;
const welt = (glocken = []) => { const w = { glocken: [...glocken], spur: [], einzeln: [] }; w.t = { stand: async () => ({ dokumentTypen: TYPEN, maDokumente: DOCS }), glocken: async () => w.glocken, melde: async (n) => { w.glocken.push({ ...n, created_at: "2026-12-24T10:00:00.000Z" }); return { ok: true }; }, spure: async (s) => { w.spur.push(s); }, einzeln: async (a) => { w.einzeln.push(a); } }; return w; };
const ALLE = [{ typId: "t-fs", dokumentId: "d1" }, { typId: "t-sipo", dokumentId: "d2" }, { typId: "t-g25", dokumentId: "d3" }];

describe("eine Glocke mit der Liste", () => {
  it("drei Dokumente : eine Glocke, drei Zeilen im Verlauf, das medizinische gezählt und nie genannt", async () => {
    const w = welt(), r = await dokumenteAnfordernGesammelt({ mitarbeiterId: "ma-1", stuecke: ALLE }, w.t);
    expect(w.glocken).toHaveLength(1); expect(r.map((x) => x.typId)).toEqual(["t-fs", "t-sipo", "t-g25"]); expect(w.spur.map((s) => s.ref.typId)).toEqual(["t-fs", "t-sipo", "t-g25"]);
    const g = w.glocken[0]; expect(g.text).toBe("Die Verwaltung erwartet 3 Dokumente: Führerschein, SiPo-Schein und ein weiteres Dokument. Bitte in deiner Personalakte hochladen."); expect(g.an).toBe("ma:ma-1"); expect(g.text + g.titel).not.toMatch(/Geheimname|G25/);
    expect(g.id).toBe("dokument-angefordert:ma-1:t-g25");   // der medizinische Typ steht in der id : der Server verdeckt die ganze Glocke wie bei einer einzelnen Anforderung
  });
  it("noch einmal : nichts Neues ; ein Stück mehr : die einfache Anforderung", async () => {
    const w = welt(); await dokumenteAnfordernGesammelt({ mitarbeiterId: "ma-1", stuecke: ALLE.slice(0, 2) }, w.t); const r = await dokumenteAnfordernGesammelt({ mitarbeiterId: "ma-1", stuecke: ALLE }, w.t);
    expect(w.glocken).toHaveLength(1); expect(r.map((x) => !!x.unveraendert)).toEqual([true, true, false]); expect(w.einzeln.map((a) => a.typId)).toEqual(["t-g25"]); expect(w.spur).toHaveLength(2);
  });
  it("ein gelöschter Typ hält die anderen nicht auf ; keine Zustellung : niemand meldet « erledigt »", async () => {
    const w = welt(), r = await dokumenteAnfordernGesammelt({ mitarbeiterId: "ma-1", stuecke: [{ typId: "t-weg" }, ...ALLE.slice(0, 2)] }, w.t);
    expect(r[0]).toBeInstanceOf(Error); expect(r[1].angefordert).toBe(true); expect(w.glocken).toHaveLength(1);
    const k = welt(); k.t.melde = async () => ({ ok: false }); await expect(dokumenteAnfordernGesammelt({ mitarbeiterId: "ma-1", stuecke: ALLE }, k.t)).rejects.toThrow("nicht zugestellt"); expect(k.spur).toEqual([]);
  });
});

describe("die Liste bleibt, bis das letzte Dokument da ist", () => {
  const g = { ...sammelGlocke("ma-1", DOCS.slice(0, 2).map((d) => ({ typ: d.typId, dok: d.id, bis: d.ablaufAm })), typVon), created_at: "2026-12-24T10:00:00.000Z" };
  const neuFs = { ...DOCS[0], ablaufAm: "2031-12-30" }, neuSipo = { id: "d9", mitarbeiterId: "ma-1", typId: "t-sipo", ablaufAm: "2029-01-01", createdAt: "2026-12-25T08:00:00.000Z" };
  it("erst eins, dann das andere", async () => {
    expect(typenDerAnforderung(g)).toEqual(["t-fs", "t-sipo"]); expect([...schonAngefordert([g])]).toEqual(["ma-1:t-fs", "ma-1:t-sipo"]);
    expect(geregelteSammlungen([g], neuFs, DOCS)).toEqual({ weg: [], bleibt: [g.id] }); expect(geregelteSammlungen([g], neuSipo, [neuFs, DOCS[1]])).toEqual({ weg: [g.id], bleibt: [] });
    const repo = { meldungenVomTyp: async () => [g] };
    expect(await mitSammlungen(["dokument-angefordert:ma-1:t-fs"], neuFs, DOCS, repo)).toEqual([]);   // die id trägt diesen Typ, und trotzdem bleibt die Glocke
    expect(await mitSammlungen(["dokument-angefordert:ma-1:t-sipo"], neuSipo, [neuFs, DOCS[1]], repo)).toEqual(["dokument-angefordert:ma-1:t-sipo", g.id]);
    expect(geregelteSammlungen([g], { ...neuFs, mitarbeiterId: "ma-2" }, DOCS)).toEqual({ weg: [], bleibt: [] });
  });
  it("die Karte der Person nennt nur, was noch fehlt", () => {
    const v = (docs) => listeAlsKarte(g, { dokumentTypen: TYPEN, maDokumente: docs });
    expect(v(DOCS)).toBe(g); expect(v([neuFs, DOCS[1]]).text).toBe("Die Verwaltung erwartet ein Dokument: SiPo-Schein. Bitte in deiner Personalakte hochladen."); expect(v([neuFs, DOCS[1], neuSipo])).toBe(null);
    expect(offeneStuecke(g, [])).toHaveLength(2); const einfach = { id: "dokument-angefordert:ma-1:t-fs", text: "x" }; expect(listeAlsKarte(einfach, null)).toBe(einfach);
  });
});

describe("der Durchlauf : jeder Auftrag behält sein Ergebnis", () => {
  const g = { sammelSchluessel: (e) => e.ma, sammelAusfuehren: vi.fn(async (l) => l.map((e) => (e.typ === "kaputt" ? new Error("weg") : { typ: e.typ }))) }, gv = (id) => (id === "anfordern" ? g : {});
  it("je Person ein Geste ; ein angehaltener Auftrag steht nicht in der Liste und hält niemanden auf", async () => {
    const l = [["1", "ma-1", "a"], ["2", "ma-2", "b"], ["3", "ma-1", "c"], ["4", "ma-1", "stopp"], ["5", "ma-1", "kaputt"]].map(([id, ma, typ]) => ({ id, geste: "anfordern", entwurf: { ma, typ } })), andere = { id: "6", geste: "x", entwurf: {} };
    const gr = sammelGruppen([...l, andere], gv); expect(gr.map((x) => x.map((a) => a.id))).toEqual([["1", "3", "4", "5"], ["2"], ["6"]]);
    const einer = async (a, mit) => { if (a.entwurf.typ === "stopp") return { id: a.id, lief: false, grund: "stopp" }; try { return { id: a.id, lief: true, e: mit ? await mit(a.entwurf) : "allein" }; } catch (x) { return { id: a.id, lief: false, grund: x.message }; } };
    expect(await gruppeAusfuehren(gr[0], g, {}, einer)).toEqual([{ id: "1", lief: true, e: { typ: "a" } }, { id: "3", lief: true, e: { typ: "c" } }, { id: "4", lief: false, grund: "stopp" }, { id: "5", lief: false, grund: "weg" }]);
    expect(g.sammelAusfuehren).toHaveBeenCalledTimes(1); expect(g.sammelAusfuehren.mock.calls[0][0].map((e) => e.typ)).toEqual(["a", "c", "kaputt"]);
    expect(await gruppeAusfuehren(gr[1], g, {}, einer)).toEqual([{ id: "2", lief: true, e: "allein" }]);
  });
  it("alle angehalten : kein Geste", async () => {
    const f = vi.fn(async () => []), l = [{ id: "1" }, { id: "2" }]; await gruppeAusfuehren(l, { sammelAusfuehren: f }, {}, async () => ({ lief: false })); expect(f).not.toHaveBeenCalled();
  });
});
