// ============================================================
//  C2-SPERRE (23.12.2026) — l'écran : « Plansperre: aus / ein » et sa phrase. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import * as F from "../../data/backendFlag.js";
import PlansperreJeFunktion from "../../modules/verwaltung/components/PlansperreJeFunktion.jsx";
import { sperrVorschau } from "../../modules/verwaltung/plansperreLage.js";
import { plansperreHauptSetzen, HAUPT_FEHLER } from "../../modules/verwaltung/plansperreHauptSetzen1223.js";
import { plansperreHauptAn } from "../../modules/verwaltung/plansperreHaupt1223.js";
import { maPlanbar } from "../../modules/verwaltung/logic.js";

const JE = { "plansperre.je_funktion": "ein" };
const MA = [1, 2, 3].map((n) => ({ id: `ma-${n}`, name: `Testperson ${n}`, funktionen: ["100 SI"] }));
const TYPEN = [{ id: "t", name: "Prüfungsschein SiPo", kategorie: "schein", pflicht: false, voraussetzungFuerFunktionen: ["100"] },
  { id: "frei", name: "Bescheinigung", kategorie: "sonstiges", pflicht: false, voraussetzungFuerFunktionen: [] }];
const doc = (ma, typId, ablaufAm) => ({ id: `${ma}-${typId}`, mitarbeiterId: ma, typId, ablaufAm, pruefung: { status: "geprueft" } });
// 1 : échu aujourd'hui · 2 : échu dans 10 jours · 3 : seulement un papier sans Sperre, échu
const DOCS = [doc("ma-1", "t", "2026-12-10"), doc("ma-2", "t", "2026-12-31"), doc("ma-3", "t", "2027-12-31"), doc("ma-3", "frei", "2026-01-01")];
const schirm = (rolle, vw = {}) => renderToStaticMarkup(<PlansperreJeFunktion vw={{ dokumentTypen: TYPEN, maDokumente: DOCS, maFunktionen: {}, ...vw }} mitarbeiter={MA} rolle={rolle} />);
const satz = (html) => /data-testid="plansperre-haupt-satz"[^>]*>([\s\S]*?)<\/div>/.exec(html)[1].replace(/<[^>]+>/g, "");
const basis = { mitarbeiter: MA, maDokumente: DOCS, dokumentTypen: TYPEN, maFunktionen: {}, einstellungen: null };

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-21T09:00:00Z") }); F._readFromFuerBank(JE); });
afterEach(() => { vi.useRealTimers(); F._readFromFuerBank({}); });

describe("l'écran dit en une phrase ce qui est activé", () => {
  it("ein : un type sur deux ferme, 1 personne aujourd'hui, 2 dans 30 jours ; le papier sans Sperre ne compte pas", () => {
    const h = schirm("verwaltung");
    expect(h).toContain("Plansperre: ein"); expect(h).toContain("Ausschalten");
    expect(satz(h)).toBe("1 Dokumenttyp sperrt, wenn er abgelaufen oder nicht geprüft ist; ein fehlender Nachweis sperrt niemanden. Heute gesperrt: 1 Person, in 30 Tagen (20.01.2027): 2 Personen, wenn nichts erneuert wird.");
  });
  it("aus : personne n'est bloqué, et la phrase garde le compte de ce qui le serait", () => {
    F._readFromFuerBank({ ...JE, "plansperre.haupt_1223": "aus" });
    const h = schirm("verwaltung");
    expect(h).toContain("Plansperre: aus"); expect(h).toContain("Einschalten");
    expect(satz(h)).toBe("Kein Nachweis sperrt jemanden, überall nur Erinnerung. Eingeschaltet wären gesperrt: heute 1 Person, in 30 Tagen (20.01.2027) 2 Personen.");
    expect(maPlanbar([DOCS[0]], TYPEN, ["100 SI"], new Date(), null, { maId: "ma-1" }).planbar).toBe(true);
    expect(sperrVorschau(basis).gesperrt).toEqual(["Testperson 1"]);
  });
  it("« sperrt auch wenn fehlt » et aucun type : la phrase le dit", () => {
    expect(satz(schirm("verwaltung", { dokumentTypen: [{ ...TYPEN[0], fehltSperrtFuerFunktionen: ["100"] }], maDokumente: [] }))).toContain("(1 davon auch, wenn der Nachweis fehlt). Heute gesperrt: 3 Personen");
    expect(satz(schirm("verwaltung", { dokumentTypen: [TYPEN[1]] }))).toContain("Kein Dokumenttyp ist auf „sperrt“ gestellt. Heute gesperrt: 0 Personen");
  });
  it("le bouton : seulement pour qui règle la Sperrregel ; les autres lisent la phrase", () => {
    for (const r of ["master", "chefin", "teamleiter", "verwaltung"]) expect(schirm(r), r).toContain("plansperre-haupt-knopf");
    for (const r of ["einsatzleiter", "lohn", "qm", ""]) { const h = schirm(r); expect(h, r).not.toContain("plansperre-haupt-knopf"); expect(satz(h)).toContain("Heute gesperrt"); }
  });
});

describe("le geste", () => {
  it("passe par la RPC ; ce navigateur suit tout de suite, puis la carte neuve décide", async () => {
    const rufe = [];
    const r = await plansperreHauptSetzen(false, { rpc: async (n, a) => { rufe.push([n, a]); return { an: false, geaendert: true, gesperrt: 0 }; } });
    expect([r, rufe]).toEqual([{ ok: true, an: false }, [["plansperre_haupt_setzen", { p_an: false }]]]);
    expect(plansperreHauptAn()).toBe(false);
    F._readFromFuerBank({ ...JE, "plansperre.haupt_1223": "ein" }); expect(plansperreHauptAn()).toBe(true);
  });
  it("un refus ne change rien et dit pourquoi", async () => {
    const f = (code) => plansperreHauptSetzen(false, { rpc: async () => { throw Object.assign(new Error("x"), { code }); } });
    expect([(await f("42501")).grund, (await f("PGRST202")).grund, (await f("")).grund, (await plansperreHauptSetzen(false, { rpc: async () => null })).grund]).toEqual(["recht", "fehlt", "netz", "netz"]);
    expect(Object.keys(HAUPT_FEHLER)).toEqual(["recht", "fehlt", "netz"]); expect(plansperreHauptAn()).toBe(true);
  });
});
