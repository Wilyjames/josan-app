// PLANSPIEL · « FRAGE AN JOSAN » DEPUIS LA CARTE (planspiel:karte_josan_frage_1222). Données INVENTÉES.
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
vi.mock("../../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => /^josan:wissen_(voll|kette)_1213$/.test(k) }));
import { frageStellen } from "../../../../lib/assistent/faktenraum.js";
import { josanFragen, josanSchicht } from "../../lesen/karteJosan1222.js";
import { startFrageLegen, startFrageNehmen, START_FRIST_MS } from "../../../assistent/startFrage.js";
import { karteJosanAn, josanOeffnen, karteFragenPosen, KARTE_JOSAN_SCHALTER, KARTE_FRAGEN_SCHALTER } from "../karteFragen1222.js";

const S = { iso: "2026-12-23", plage: "22:00–06:00", baustelle: "Probe Nord", posten: [{ funktion: "Sipo", besetzt: true }, { funktion: "SA", besetzt: false }] };
const ORTE = [...[1, 2, 3, 4, 5, 7].map((nr) => ({ id: `g${nr}`, art: "bahnhof", nr })),
  ...["person_regel", "einweisung", "fahrzeug", "fahrt", "unterkunft", "material", "kraftstoff", "system", "neu"].map((key) => ({ id: `bed.${key}`, art: "bedingung", key })),
  { id: "prof.einsatzleiter", art: "gebaeude", bahnhoefe: [2, 3, 4], bedingungen: [] }, { id: "org.sinne", art: "gebaeude", bahnhoefe: [], bedingungen: [] }, { id: "bau.nord", art: "baustelle" }];

describe("les phrases", () => {
  it("chaque lieu a une à trois questions, et l'assistant existant les reconnaît toutes", () => {
    const alle = new Set(josanSchicht(S));
    for (const o of ORTE) { const F = josanFragen(o, o.art === "baustelle" ? [S] : []); expect(F.length, o.id).toBeGreaterThan(0); expect(F.length).toBeLessThanOrEqual(3); F.forEach((f) => alle.add(f)); }
    josanFragen({ id: "bau.x", art: "baustelle" }, []).forEach((f) => alle.add(f));
    const welt = { data: { weeks: [], stammdaten: {} }, jetzt: new Date("2026-12-22T08:00:00Z") };
    const stumm = [...alle].filter((f) => { const r = frageStellen(f, { drole: "chefin", person: { name: "Probe Eins" } }, welt); return !r.erkannt || r.refus || r.praezisierung; });
    expect(stumm).toEqual([]);
  });
  it("une Schicht : la fonction libre, son jour, ses heures ; tout besetzt ou sans heure : seulement le jour", () => {
    expect(josanSchicht(S)).toEqual(["Wer kann am 23.12.2026 von 22:00 bis 06:00 Uhr in Probe Nord die SA machen?", "Wer arbeitet am 23.12.2026?"]);
    expect(josanSchicht({ ...S, posten: [{ funktion: "SA", besetzt: true }] })).toEqual(["Wer arbeitet am 23.12.2026?"]);
    expect(josanSchicht({ ...S, plage: "Uhrzeit nicht im Plan" })).toEqual(["Wer arbeitet am 23.12.2026?"]);
    expect(josanSchicht(null)).toEqual([]);
  });
  it("Lohn : aucune question", () => { for (const o of [{ id: "g6", art: "bahnhof", nr: 6 }, { id: "prof.lohn", art: "gebaeude", lohn: true }, null]) expect(josanFragen(o)).toEqual([]); });
});

describe("la phrase portée jusqu'au champ", () => {
  it("lue une fois, puis effacée ; trop vieille ou absente : le champ vide d'hier", () => {
    const Q = []; expect(startFrageNehmen()).toBe("");
    startFrageLegen(" Was droht? ", 0); expect(startFrageNehmen(5, (f) => Q.push(f))).toBe("Was droht?"); expect(startFrageNehmen(5, (f) => Q.push(f))).toBe("Was droht?");
    Q.forEach((f) => f()); expect(startFrageNehmen(6)).toBe("");
    startFrageLegen("Was droht?", 0); expect(startFrageNehmen(START_FRIST_MS + 1, (f) => f())).toBe(""); expect(startFrageLegen("  ")).toBe(false);
  });
  it("ouvre l'écran de l'assistant ; sans fenêtre, rien ne reste déposé", () => {
    const f = { location: { pathname: "/mein_zwilling" }, history: { state: null, pushState: (_s, _t, p) => { f.location.pathname = p; } }, PopStateEvent: class {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
    expect(josanOeffnen("Was droht?", { fenster: f })).toBe(true); expect(f.location.pathname).toBe("/assistent"); expect(startFrageNehmen(Date.now(), (g) => g())).toBe("Was droht?");
    expect(josanOeffnen("Was droht?", { fenster: {} })).toBe(false); expect(startFrageNehmen()).toBe(""); expect(josanOeffnen("", { fenster: f })).toBe(false);
  });
});

describe("la clé", () => {
  it("AN seulement avec la carte ; absente ou en erreur : AUS", () => {
    expect(KARTE_JOSAN_SCHALTER).toBe("planspiel:karte_josan_frage_1222");
    expect(karteJosanAn((k) => k === KARTE_JOSAN_SCHALTER)).toBe(false); expect(karteJosanAn((k) => k === KARTE_FRAGEN_SCHALTER)).toBe(false);
    expect(karteJosanAn(() => true)).toBe(true); expect(karteJosanAn(() => { throw new Error("x"); })).toBe(false);
    expect(karteFragenPosen({}).josan.an()).toBe(false);
  });
  it("la ville générée porte le bloc ; rien n'est écrit", () => {
    const lies = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
    expect(lies("../planspiel.gen.js")).toMatch(/Frage an Josan/);
    for (const p of ["../../lesen/karteJosan1222.js", "../../../assistent/startFrage.js"]) expect(lies(p)).not.toMatch(/supabase|\.rpc\(|upsert|localStorage|sessionStorage|<select/);
  });
});
