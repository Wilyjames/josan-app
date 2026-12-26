import { describe, it, expect, beforeEach } from "vitest";
import { nochGueltig, senden, warten } from "../tuer.js";
import { mitWartenden } from "../useWerIstDa.js";
import { personenVon } from "../personen.js";
import { blattStand, werIstDaOeffnen, blattSchliessen } from "../oeffnen.js";

const W = "2026-12-28", z = (ma_id, stand, x = {}) => ({ ma_id, woche: W, stand, tage: null, grund: null, ...x });
const lager = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } }; };
const tot = () => Promise.reject(new TypeError("Failed to fetch"));

describe("Wer ist da? : ohne Netz gedrückt", () => {
  let rufe, netz;
  beforeEach(() => { rufe = []; netz = false; warten._banc({ lager: lager(), uid: "k1", senden: (e, wie) => (netz ? senden(e, wie, async (n, p) => { rufe.push([n, p]); return n.endsWith("lesen") ? { zeilen: [] } : { zeilen: p.p_zeilen, vorher: [] }; }) : tot()) }); });
  it("bleibt auf dem Gerät, gilt hier schon, und geht einmal hinaus, wenn das Netz da ist", async () => {
    const r = await warten.sendenOderWarten({ id: "g1", zeilen: [z("a", "nicht", { erwartet: null })], um: "2026-12-26T16:00:00Z" }); expect(r).toEqual({ wartet: true });
    const w = await warten.wartende(); expect(mitWartenden({ zeilen: [z("a", "da")], geprueft: [] }, w).zeilen).toEqual([z("a", "nicht")]);
    netz = true; expect(await warten.nachholen()).toBe(1); expect(await warten.nachholen()).toBe(0);
    expect(rufe.filter(([n]) => n === "verfuegbarkeit_woche_setzen").map(([, p]) => p.p_zeilen)).toEqual([[z("a", "nicht")]]); expect(rufe[0][0]).toBe("verfuegbarkeit_woche_lesen"); expect(await warten.wartende()).toEqual([]);
  });
  it("ein neueres Wort am Server bleibt : nur der Rest geht hinaus", async () => {
    const server = [{ ...z("a", "da"), am: "T17" }, { ...z("b", "da"), am: "T15" }];
    expect(nochGueltig([z("a", "nicht", { erwartet: "T14" }), z("b", "nicht", { erwartet: "T15" }), z("c", "da", { erwartet: null }), z("a", "da")], server).map((x) => [x.ma_id, x.stand])).toEqual([["b", "nicht"], ["c", "da"], ["a", "da"]]);
    const raus = []; await senden({ zeilen: [z("a", "nicht", { erwartet: null })] }, { nachgeholt: true }, async (n) => { raus.push(n); return { zeilen: server }; }); expect(raus).toEqual(["verfuegbarkeit_woche_lesen"]);
  });
  it("« Woche geprüft » wartet genauso ; ein abgelehnter Druck gilt nicht mehr", async () => {
    await warten.sendenOderWarten({ id: "p", pruefen: W, an: true, um: "2026-12-26T16:00:00Z" }); const w = await warten.wartende(), d = { zeilen: [], geprueft: [] };
    expect(mitWartenden(d, w).geprueft).toEqual([{ woche: W, von_name: "", am: "2026-12-26T16:00:00Z" }]); expect(mitWartenden(d, w.map((e) => ({ ...e, fehler: "nein" })))).toBe(d); expect(mitWartenden(d, [])).toBe(d);
  });
});

describe("Wer ist da? : wer in der Feuille steht", () => {
  const ma = [{ id: "1", name: "Alba Probe" }, { id: "2", name: "Bodo Büro", einsatzbereich: "buero" }, { id: "3", name: "Cleo Fort", austritt: "2026-12-20" }, { id: "4", name: "Dora Letzte", austritt: "2026-12-30" }, { id: "5", name: "Emil Aus", aktiv: false }];
  it("ohne Büro und ohne Ausgetretene ; wer in dieser Woche noch da ist, steht darin", () => { expect(personenVon({ mitarbeiter: ma, woche: W, heute: "2026-12-26" }).map((p) => p.id)).toEqual(["1", "4"]); });
  it("Urlaub, krank und das eigene Nein kommen aus der App, nichts wird zweimal eingegeben", () => {
    const [p] = personenVon({ mitarbeiter: ma, woche: W, heute: "2026-12-26", verf: { 1: { "2026-12-31": "nein" } }, antraege: [{ id: "a", typ: "krank", status: "genehmigt", mitarbeiterId: "1", name: "Alba Probe", von: "2026-12-28", bis: "2026-12-29" }] });
    expect(p.krank).toEqual(["2026-12-28", "2026-12-29"]); expect(p.selbst["2026-12-31"]).toBe("nein");
  });
  it("öffnen : die genannte Woche, sonst die des Plans", () => { werIstDaOeffnen(W); expect(blattStand()).toEqual({ offen: true, woche: W }); werIstDaOeffnen("quatsch"); expect(blattStand().woche).toBeNull(); blattSchliessen(); expect(blattStand().offen).toBe(false); });
});
