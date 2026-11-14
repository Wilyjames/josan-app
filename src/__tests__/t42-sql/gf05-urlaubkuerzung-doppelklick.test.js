// ============================================================
//  14.11.2026 · train 42 · GF-05 / B5 — PREUVE pour DIAG (M5 …pkvk, M4 …7yv2).
//  Le registre régénéré (gate-sweep.json, DIAG @5b72662b70) met
//  urlaubKuerzungRepository.entscheiden ⑦ D1 et zuruecknehmen ⑦ D1 en rouge :
//  « aucun refus entre la relecture et l'écriture ». Le refus EXISTE, mais il
//  est dans la logique pure (urlaubKuerzung.js) que le détecteur textuel ne
//  lit pas : kuerzungEintragen refuse « Bereits entschieden — zuerst
//  zurücknehmen », kuerzungZuruecknehmen refuse « Keine Entscheidung zum
//  Zurücknehmen ». Les écritures sont SÉRIALISÉES sur la clé (seriellesRepository).
//  Ce banc joue le double clic (deux appels en vol) et le rejeu, et mesure le monde.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const MEM = new Map();
const JOURNAL = [];
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()),
  sGet: async (k, d) => (MEM.has(k) ? structuredClone(MEM.get(k)) : d),
  sSet: async (k, v) => { await new Promise((r) => setTimeout(r, 5)); MEM.set(k, structuredClone(v)); return v; },
}));
vi.mock("../../lib/verlauf.js", async (orig) => ({ ...(await orig()),
  logEreignis: async (e) => { JOURNAL.push(e); return e; },
  zugriffVerweigert: async () => {},
}));
vi.mock("../../modules/abschluss/repository.js", async (orig) => ({ ...(await orig()),
  abschlussRepository: { istGeschlossen: async () => false } }));

const UK = await import("../../modules/lohn/urlaubKuerzung.js");
const { urlaubKuerzungRepository: R } = await import("../../modules/lohn/urlaubKuerzungRepository.js");
const zeilen = (aktion) => JOURNAL.filter((e) => e && e.aktion === aktion).length;
const A = { maId: "ma-uk1", name: "Probe Person", jahr: 2026, monat: "2026-10", vorschlag: { tage: 2, kuerzung: 2 },
  entscheidung: "anwenden", tage: 2, grund: "unbezahlte Abwesenheit", anspruch: 30, drole: "lohn", akteur: "Probe Lohn" };

beforeEach(() => { MEM.clear(); JOURNAL.length = 0; UK.urlaubKuerzungEntscheidungSetzen(true); });

describe("GF-05 / B5 · entscheiden ⑦ : le second clic trouve l'état déjà posé", () => {
  it("deux appels en vol : un seul passe, l'autre est refusé « Bereits entschieden », une seule décision, une seule ligne", async () => {
    const rs = await Promise.allSettled([R.entscheiden(A), R.entscheiden(A)]);
    expect(rs.filter((r) => r.status === "fulfilled").length).toBe(1);
    expect(rs.filter((r) => r.status === "rejected").map((r) => r.reason.message)).toEqual(["Bereits entschieden — zuerst zurücknehmen"]);
    const s = await R.liste();
    expect(Object.keys(s)).toEqual(["ma-uk1|2026"]);
    expect(s["ma-uk1|2026"]).toMatchObject({ status: "gilt", tage: 2 });
    expect(s["ma-uk1|2026"].verlauf).toBeUndefined();
    expect(zeilen("urlaubkuerzung_entschieden")).toBe(1);
  });
  it("le rejeu après coup est refusé aussi : le monde ne bouge pas", async () => {
    await R.entscheiden(A);
    const avant = structuredClone([...MEM.entries()]);
    await expect(R.entscheiden(A)).rejects.toThrow("Bereits entschieden");
    expect([...MEM.entries()]).toEqual(avant);
    expect(zeilen("urlaubkuerzung_entschieden")).toBe(1);
  });
});

describe("GF-05 / B5 · zuruecknehmen ⑦ : le second clic ne retire rien de plus", () => {
  it("deux retraits en vol : un seul passe, l'autre est refusé, une seule ligne", async () => {
    await R.entscheiden(A);
    const Z = { maId: A.maId, jahr: A.jahr, monat: A.monat, grund: "Irrtum", drole: "lohn", akteur: "Probe Lohn" };
    const rs = await Promise.allSettled([R.zuruecknehmen(Z), R.zuruecknehmen(Z)]);
    expect(rs.filter((r) => r.status === "fulfilled").length).toBe(1);
    expect(rs.filter((r) => r.status === "rejected").map((r) => r.reason.message)).toEqual(["Keine Entscheidung zum Zurücknehmen"]);
    expect((await R.liste())["ma-uk1|2026"]).toMatchObject({ status: "zurueckgenommen", zurueck: { grund: "Irrtum" } });
    expect(zeilen("urlaubkuerzung_zurueckgenommen")).toBe(1);
  });
});

describe("GF-05 / B5 · le banc mord (sans la garde du second clic)", () => {
  it("si la logique pure laissait passer, deux décisions s'empileraient (verlauf) et deux lignes partiraient", () => {
    // mesure directe sur la logique : la garde est la ligne « status === "gilt" » de kuerzungEintragen
    const s1 = UK.kuerzungEintragen({}, { ...A, von: "x" });
    expect(() => UK.kuerzungEintragen(s1, { ...A, von: "x" })).toThrow("Bereits entschieden");
    const ohneGarde = { ...s1, "ma-uk1|2026": { ...s1["ma-uk1|2026"], status: "zurueckgenommen" } };
    const s2 = UK.kuerzungEintragen(ohneGarde, { ...A, von: "x" });
    expect(s2["ma-uk1|2026"].verlauf).toHaveLength(1);   // l'état d'avant est GARDÉ (preuve que la garde est ce qui empêche l'empilement)
  });
});
