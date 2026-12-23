// ============================================================
//  C4-ABNAHME-3 (23.12.2026) — app_config rend 503 : aucun automate n'écrit, et il repart seul avec la carte.
//  Données inventées ; le vrai backendFlag.js, le vrai planFolger.js, la vraie minuterie de relecture (accélérée).
//   ① 503 au démarrage : la porte est fermée, le plan ne pose aucun document, la bascule du Brett attend ;
//   ② la carte arrive : tout repart seul, avec la vraie valeur des clés ;
//   ③ 503 pendant l'usage : la carte lue reste connue, la porte reste ouverte ;
//   ④ le clic d'une personne n'est jamais retenu ;
//   ⑤ démo, bancs, aucun lecteur : la porte est ouverte, comme avant ;
//   ⑥ le texte : chaque automate de la coque est derrière la porte.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { checklisteGrappen } from "../../lib/checkliste.js";
import { emptyBlock } from "../../lib/woche.js";

const S = vi.hoisted(() => ({ antwort: null, lesungen: 0 }));
vi.mock("../../supabase.js", () => {
  const api = { select: () => api, eq: () => api, order: () => api, limit: () => api,
    in: async () => { S.lesungen += 1; return S.antwort(); },
    maybeSingle: async () => ({ data: null, error: null, status: 200 }) };
  return { supabase: { from: () => api, rpc: async () => ({ data: null, error: null }),
    auth: { getSession: async () => ({ data: { session: { user: { id: "u-1" } } } }), onAuthStateChange: () => ({ data: { subscription: {} } }) } } };
});
const FEHLT = () => ({ data: null, error: { message: "Störung" }, status: 503 });
const karte = (o) => () => ({ data: [{ key: "read_from", value: o }], error: null, status: 200 });
const ruhe = async () => { for (let i = 0; i < 25; i++) await new Promise((r) => setTimeout(r, 0)); };

let relecture = null;
async function frisch(antwort) {
  vi.resetModules();
  S.antwort = antwort; S.lesungen = 0; relecture = null;
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, atob: (s) => globalThis.atob(s), btoa: (s) => globalThis.btoa(s),
    storage: { get: async () => null, set: async () => ({ version: 1 }), subscribe: () => () => {} } });
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  const echt = globalThis.setInterval;
  vi.spyOn(globalThis, "setInterval").mockImplementation((f, ms, ...r) => { if (ms === 5 * 60 * 1000 && !relecture) relecture = f; return echt(() => {}, 1e9, ...r); });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  (await import("../../lib/storage.js")).setDemo(false);
  const F = await import("../../data/backendFlag.js"), T = await import("../../lib/automatikTor.js");
  return { F, T };
}
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const wochen = () => { const b = emptyBlock(); b.titles = Array(7).fill("P-Baustelle Muster");
  b.days[0] = { ...b.days[0], uhrzeit: "06:00-14:30", kunde: "P-Infrago", anr: "A-9001", sid: "s-0" };
  b.pers = [{ perDay: Array(7).fill(null).map((_, i) => (i < 1 ? { funktion: "150 SA", gemeldet: "P-Sakra Muster" } : {})) }];
  return [{ tag: "15.06-21.06.26", monday: "2026-06-15", blocks: [b] }]; };
const DATEN = { weeks: wochen(), stammdaten: { mitarbeiter: [{ id: "m1", name: "P-Sakra Muster", funktionen: ["150 SA"] }], kunden: [{ name: "P-Infrago", lnwTyp: "infrago", vorlageVersion: "erfunden" }] } };
const ablage = () => { const rufe = []; return { rufe, async nachfuehren(a) { rufe.push(a); return a.keineGeburt ? { art: "unveraendert", keineGeburt: true } : { art: "angelegt", dokument: { id: "dok-" + rufe.length } }; } }; };

describe("app_config non lue", () => {
  it("①② 503 au démarrage : rien n'est posé ; la carte arrive : le passage repart et lit la vraie clé", async () => {
    expect(checklisteGrappen({ weeks: DATEN.weeks })).toHaveLength(1);
    const { F, T } = await frisch(FEHLT);
    F.schalterAn("x"); expect(T.automatikDarf()).toBe(false);   // la lecture est en route : pas encore lu
    await ruhe();
    expect(S.lesungen).toBe(1); expect(T.automatikDarf()).toBe(false); expect(F.schalterAn("ln:auf_kommando")).toBe(false);
    const PF = await import("../../lib/dokument/planFolger.js"); const A = ablage();
    const b = await PF.planFolgen(DATEN, { ablage: A, akteMitCheckliste: false, bueroProjekte: null });
    expect(A.rufe.every((a) => a.keineGeburt)).toBe(true); A.rufe.length = 0; expect(b.checkliste.angelegt).toEqual([]); expect(b.ln.angelegt).toEqual([]);
    const lager = { getItem: () => null, setItem: vi.fn(), removeItem: vi.fn() };
    expect((await PF.planFolgenAufGeraet(DATEN, { ablage: A, wer: "chefin", lager, darf: () => true, rechteFrist: 1 })).nichtGemessen).toBe(true);   // la raison : planfolger-ohne-schalterkarte-1223 (COORD4)
    expect(A.rufe).toEqual([]); expect(lager.removeItem).not.toHaveBeenCalled();
    let da = false; const wartet = T.automatikWarten().then(() => { da = true; }); await ruhe(); expect(da).toBe(false);
    // une relecture qui tombe encore ne relance rien
    await relecture(); await ruhe(); expect(S.lesungen).toBe(2); expect(da).toBe(false); expect(T.automatikDarf()).toBe(false);
    // la carte arrive
    S.antwort = karte({ "ln:auf_kommando": "an" }); await relecture(); await ruhe(); await wartet;
    expect(da).toBe(true); expect(T.automatikDarf()).toBe(true); expect(F.schalterAn("ln:auf_kommando")).toBe(true);
    const nachher = await PF.planFolgen(DATEN, { ablage: A, akteMitCheckliste: false, bueroProjekte: null });
    expect(nachher.nichtGemessen).toBeUndefined(); expect(A.rufe.length).toBeGreaterThan(0);
    expect(A.rufe.every((a) => a.keineGeburt)).toBe(true); expect(nachher.checkliste.angelegt).toEqual([]);
  });

  it("② clé vraiment éteinte (carte lue) : la Checkliste naît, comme avant", async () => {
    const { F, T } = await frisch(karte({ planung: "kv" })); F.schalterAn("x"); await ruhe();
    expect(T.automatikDarf()).toBe(true);
    const PF = await import("../../lib/dokument/planFolger.js"); const A = ablage();
    const b = await PF.planFolgen(DATEN, { ablage: A, akteMitCheckliste: false, bueroProjekte: null });
    expect(b.checkliste.angelegt.length).toBeGreaterThan(0);
  });

  it("② app_config répond, mais sans ligne read_from : c'est une lecture, l'automate marche", async () => {
    const { F, T } = await frisch(() => ({ data: [], error: null, status: 200 })); F.schalterAn("x"); expect(T.automatikDarf()).toBe(false); await ruhe();
    expect(F.konfigHatGeantwortet()).toBe(true); expect(T.automatikDarf()).toBe(true);
  });

  it("③ 503 pendant l'usage : la carte lue garde ses valeurs, la porte reste ouverte", async () => {
    const { F, T } = await frisch(karte({ "ln:auf_kommando": "an" })); F.schalterAn("x"); await ruhe();
    S.antwort = FEHLT; await relecture(); await ruhe();
    expect(S.lesungen).toBe(2); expect(F.schalterAn("ln:auf_kommando")).toBe(true); expect(T.automatikDarf()).toBe(true);
    S.antwort = () => { throw new Error("Failed to fetch"); }; await relecture(); await ruhe();
    expect(F.schalterAn("ln:auf_kommando")).toBe(true); expect(T.automatikDarf()).toBe(true);
  });

  it("④ le clic d'une personne passe, même sans carte", async () => {
    const { F, T } = await frisch(FEHLT); F.schalterAn("x"); await ruhe(); expect(T.automatikDarf()).toBe(false);
    const PF = await import("../../lib/dokument/planFolger.js");
    const b = await PF.planFolgen(DATEN, { ablage: ablage(), akteMitCheckliste: false, bueroProjekte: null, freigabe: new Set(["dok-1"]) });
    expect(b.nichtGemessen).toBeUndefined(); expect(b.grappen).toBe(1);
  });

  it("① la bascule du Schwarzes Brett attend la carte", async () => {
    const { F } = await frisch(FEHLT); F.schalterAn("x"); await ruhe();
    const { anschlaegeRepository } = await import("../../modules/anschlaege/repository.js");
    expect(await anschlaegeRepository.migriereVomLegacy()).toEqual({ migriert: 0, wartet: true });
  });

  it("⑤ sans lecture à attendre (démo, banc, aucun lecteur) : ouvert, comme avant", async () => {
    vi.resetModules();
    const T = await import("../../lib/automatikTor.js");
    expect(T.automatikDarf()).toBe(true); await T.automatikWarten();
    T.automatikTorLeserSetzen(() => { throw new Error("kaputt"); }); expect(T.automatikDarf()).toBe(false);
    T.automatikTorLeserSetzen(null); expect(T.automatikDarf()).toBe(true);
    const F = await import("../../data/backendFlag.js"); expect(F.schalterAn("x")).toBe(false); expect(T.automatikDarf()).toBe(true);
  });
});

describe("l'annonce de la carte (le montage dans l'app : scripts/automatik-tor-1223/app-config-503.mjs)", () => {
  it("chaque auditeur est prévenu, l'un qui trébuche ne retient pas les autres, et l'arrêt tient", async () => {
    vi.resetModules(); const T = await import("../../lib/automatikTor.js"); const a = vi.fn(), b = vi.fn();
    T.automatikAbonnieren(() => { throw new Error("kaputt"); }); const ab = T.automatikAbonnieren(a); T.automatikAbonnieren(b);
    T.automatikKarteGekommen(); ab(); T.automatikKarteGekommen();
    expect(a).toHaveBeenCalledTimes(1); expect(b).toHaveBeenCalledTimes(2);
  });
});

describe("⑥ le texte", () => {
  const lies = (p) => fs.readFileSync(path.join(__dirname, "../..", p), "utf8");
  it("le passage d'une semaine : la photo du bilan attend la carte et part dès qu'elle arrive", () => {
    const app = lies("legacy/App.jsx"), i = app.indexOf("const bilanzGefragt="), stueck = app.slice(i, app.indexOf("const[josanTiroir", i));
    const tor = stueck.indexOf("if(!automatik||!bilanzSichtbar");
    expect(tor).toBeGreaterThan(0); expect(tor).toBeLessThan(stueck.indexOf("bilanzGefragt.current=schluessel"));   // l'essai de la semaine n'est pas consommé porte fermée
    expect(stueck).toMatch(/\},\[[^\]]*\bautomatik\]\)/);
  });
  it("chaque sentinelle de la coque est derrière <AutomatikTor>", () => {
    const app = lies("legacy/App.jsx");
    for (const w of ["MaterialWaechter", "FuhrparkWaechter", "KraftstoffWaechter", "AbwesenheitWaechter", "UebertragVerfallWaechter", "UnterkunftWaechter", "KoordinationWaechter"]) {
      const stellen = [...app.matchAll(new RegExp(`<${w}[ />]`, "g"))];
      expect(stellen, w).toHaveLength(1);
      const vor = app.slice(0, stellen[0].index);
      expect(vor.lastIndexOf("<AutomatikTor>"), w).toBeGreaterThan(vor.lastIndexOf("</AutomatikTor>"));
    }
  });
  it.each(["modules/unterkunft/components/UnterkunftUebersicht.jsx", "modules/kraftstoff/components/VerbrauchWoche.jsx",
    "modules/projektierung/components/SchichtProjektierung.jsx", "modules/fahrgemeinschaft/components/FgNichtOptimiert.jsx",
    "modules/fahrgemeinschaft/components/FgVorschlaege.jsx", "modules/statistik/components/WirtschaftCockpit.jsx",
    "modules/statistik/components/StatistikBereich.jsx", "modules/verwaltung/components/VerwaltungBereich.jsx",
    "modules/phasec/PhaseCSchirme.jsx", "modules/projekte/components/KontrolleVorbereiten.jsx",
    "modules/material/components/MaterialVerfolgung.jsx", "modules/zwillingRegler/vernetzung/ZwillingAuftraege.jsx"])("%s : l'effet demande la porte et repasse avec elle", (p) => {
    const t = lies(p); expect(t).toMatch(/const automatik = useAutomatikDarf\(\)/); expect(t).toMatch(/if \([^\n]*!automatik\b[^\n]*\) return|if \(automatik\)/); expect(/[[ ]automatik(, geladen)?\]\)/.test(t), "Abhängigkeit").toBe(true);
  });
});
