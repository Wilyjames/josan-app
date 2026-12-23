// MA-TELEFON 23.12.2026 — deux personnes décident le même Antrag : la première décision tient, et l'écran de la seconde se relit seul.
import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { leseFehlerRelesenSetzen } from "../../../lib/leseFehler.js";
import { abwesenheitTor, ABWESENHEIT_KEY, ANTRAG_FEHLT_MELDUNG, ANTRAG_UEBERHOLT_MELDUNG } from "../repository.js";

const relesen = vi.fn(async () => {}); const warte = () => new Promise((r) => setTimeout(r, 5));
beforeEach(async () => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); relesen.mockClear(); leseFehlerRelesenSetzen(relesen);
  await sSet(ABWESENHEIT_KEY, [{ id: "a1", typ: "krank", name: "Übung Person", von: "2026-12-01", bis: "2026-12-02", status: "genehmigt" }]); });
afterAll(() => leseFehlerRelesenSetzen(null));
const los = (o, vorher) => abwesenheitTor.entscheiden({ grund: "Übung", schreibe: async () => { throw new Error("darf nicht schreiben"); }, ...o }, { vorher });

describe("Zwei Personen, ein Antrag", () => {
  it("① refus d'un Antrag déjà accordé ailleurs : rien d'écrit, la liste est relue, la phrase ne demande plus de recharger", async () => {
    const r = await los({ id: "a1", status: "abgelehnt" }, "eingereicht"); await warte();
    expect(r).toMatchObject({ ok: false, ueberholt: true, meldung: ANTRAG_UEBERHOLT_MELDUNG }); expect(relesen).toHaveBeenCalledWith([ABWESENHEIT_KEY]);
    expect((await sGet(ABWESENHEIT_KEY, []))[0].status).toBe("genehmigt"); for (const m of [ANTRAG_UEBERHOLT_MELDUNG, ANTRAG_FEHLT_MELDUNG]) expect(m).not.toMatch(/bitte| ;/);
  });
  it("② même décision des deux côtés, ou Antrag disparu : la liste est relue aussi", async () => {
    await los({ id: "a1", status: "genehmigt" }, "eingereicht").catch(() => {}); await warte(); expect(relesen).toHaveBeenCalledTimes(1);
    await los({ id: "weg", status: "genehmigt" }, "eingereicht"); await warte(); expect(relesen).toHaveBeenCalledTimes(2);
  });
  it("③ écran à jour : aucune lecture de plus", async () => { await los({ id: "a1", status: "genehmigt" }, "genehmigt").catch(() => {}); await warte(); expect(relesen).not.toHaveBeenCalled(); });
});
