// ============================================================
//  R355 · 28.10.2026 — lohn STELLT DEN EINSATZBEREICH UM : DER CLIENT FRAGT
//  DAS NACHZIEHEN IN BEIDE RICHTUNGEN (Inhaber #20 6474324135 ; Koordinator
//  #25 6476544541). Baustelle → Büro ging schon (die Fiche ist danach Büro) ;
//  Büro → Baustelle wurde gar nicht gefragt (Filter « neu = Büro »). Die
//  Büro → Baustelle-refs gehen in einem EIGENEN Aufruf : ein 42501 eines nicht
//  reinen Wechsels verwirft nie die gewöhnlichen Büro-refs. Q1 : die Geste
//  `einsatzbereichUmstellen` schreibt genau `einsatzbereich` + `einsatzbereichAb`.
//  Was der Server nachzieht, entscheidet er (r355-einsatzbereich-zeile-pglite).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../storage.js";
import { stammdatenLesen, stammdatenSchreiben, lohnsaetzeVergessen, fichenRechtVergessen,
  STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../lohnsaetze.js";
import { setVerlaufAkteur } from "../verlauf.js";
import { einsatzbereichUmstellen } from "../einsatzbereich.js";

const faux = vi.hoisted(() => ({ aufrufe: [], fehlerFuer: null }));
vi.mock("../../data/backendFlag.js", async (echt) => ({ ...(await echt()), backendFuer: (d) => (d === "verwaltung" ? "tables" : "kv") }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    from: () => { const b = { select: () => b, in: () => b, then: (ok, nein) => Promise.resolve({ data: [], error: null }).then(ok, nein) }; return b; },
    rpc: async (nom, args) => {
      if (nom === "stammdaten_fichen_lesen") return { data: null, error: { code: "42501", message: "Keine Berechtigung" } };
      faux.aufrufe.push({ nom, refs: args && args.p_refs });
      if (faux.fehlerFuer && args && (args.p_refs || []).includes(faux.fehlerFuer)) return { data: null, error: { code: "42501", message: "Keine Berechtigung — nur Büro-Fiches" } };
      return { data: { ok: true, fichen: [] }, error: null };
    },
  },
}));

const BERT = { id: "b1", name: "Bert Brandt", tel: "2" };
const OLGA = { id: "o1", name: "Olga Office", einsatzbereich: "buero", einsatzbereichAb: "2026-10-01" };
const VERA = { id: "v1", name: "Vera Verwaltung", einsatzbereich: "buero", einsatzbereichAb: "2026-10-01" };
const schreiber = async (k, v) => { MEM[k] = JSON.parse(JSON.stringify(v)); return true; };
const nachziehen = () => faux.aufrufe.filter((x) => x.nom === "stammdaten_buero_zeilen_nachziehen").map((x) => x.refs);
const umstellen = (sd, id, ziel) => { const u = einsatzbereichUmstellen(sd, id, ziel, { ab: "2026-11-01" }); expect(u.ok, u.fehler).toBe(true); return u.mutation(sd); };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); lohnsaetzeVergessen(); fichenRechtVergessen(); faux.aufrufe = []; faux.fehlerFuer = null;
  MEM[STAMMDATEN_KEY] = { mitarbeiter: [{ ...BERT }, { ...OLGA }, { ...VERA }] }; MEM[LOHNSAETZE_KEY] = { loehne: {}, funktionsZusaetze: {} };
  setVerlaufAkteur({ name: "Muster", drole: "lohn" });
});
afterEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; lohnsaetzeVergessen(); setVerlaufAkteur(null); });

describe("R355 · lohn stellt um — der Client fragt das Nachziehen in beide Richtungen", () => {
  it("Q1 : die Geste schreibt genau einsatzbereich + einsatzbereichAb (kein Verlauf- oder Stempelfeld in der Fiche)", async () => {
    const sd0 = await stammdatenLesen();
    const neu = umstellen(sd0, "b1", "buero").mitarbeiter.find((m) => m.id === "b1");
    const alt = sd0.mitarbeiter.find((m) => m.id === "b1");
    const anders = [...new Set([...Object.keys(neu), ...Object.keys(alt)])].filter((k) => JSON.stringify(neu[k]) !== JSON.stringify(alt[k])).sort();
    expect(anders).toEqual(["einsatzbereich", "einsatzbereichAb"]);
  });

  it("Baustelle → Büro : ein Nachziehen mit der ref (wie schon in R354)", async () => {
    const sd0 = await stammdatenLesen();
    await stammdatenSchreiben(umstellen(sd0, "b1", "buero"), { schreiben: schreiber, drole: "lohn" });
    expect(nachziehen()).toEqual([["b1"]]);
  });

  it("Büro → Baustelle : die ref wird nachgezogen (rot vor R355 : kein Aufruf)", async () => {
    const sd0 = await stammdatenLesen();
    await stammdatenSchreiben(umstellen(sd0, "o1", "baustelle"), { schreiben: schreiber, drole: "lohn" });
    expect(nachziehen()).toEqual([["o1"]]);
  });

  it("Büro → Baustelle in einem EIGENEN Aufruf : sein 42501 verwirft die gewöhnliche Büro-ref nicht", async () => {
    faux.fehlerFuer = "o1";
    const sd0 = await stammdatenLesen();
    const sd1 = umstellen(sd0, "o1", "baustelle");
    const sd2 = { ...sd1, mitarbeiter: sd1.mitarbeiter.map((m) => (m.id === "v1" ? { ...m, austritt: "2026-12-31" } : m)) };
    await expect(stammdatenSchreiben(sd2, { schreiben: schreiber, drole: "lohn" })).resolves.not.toBe(false);
    expect(nachziehen()).toEqual([["v1"], ["o1"]]);
    expect(MEM[STAMMDATEN_KEY].mitarbeiter.find((m) => m.id === "o1").einsatzbereich).toBe("baustelle");   // der KV gilt
  });

  it("eine Baustellen-Fiche ohne Wechsel wird nie gefragt", async () => {
    const sd0 = await stammdatenLesen();
    await stammdatenSchreiben({ ...sd0, mitarbeiter: sd0.mitarbeiter.map((m) => (m.id === "b1" ? { ...m, tel: "9" } : m)) }, { schreiben: schreiber, drole: "lohn" });
    expect(nachziehen()).toEqual([]);
  });
});
