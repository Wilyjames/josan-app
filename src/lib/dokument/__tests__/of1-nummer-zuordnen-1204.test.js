// ============================================================
//  OF-1 « of1-nummer » (M9, 04.12) — L'INSCRIPTION AU JOURNAL DU LN QUI A REÇU SON NUMÉRO (clé ln:projekt_buero_1203).
//  Trous acceptés (décision M3 04.12) : chaque tirage est journalisé au serveur ; après la naissance RÉUSSIE du LN,
//  le client appelle ln_nummer_zuordnen(projet, année, n, dok.id).
//   ① lnNummerZuordnen (lnNummer.js) : AUS → aucun appel ; pièce manquante → aucun appel ; la RPC et ses
//     paramètres ; refus / réponse fausse / panne → { ok:false }, ne jette jamais ;
//   ② le pont (lnNummerBruecke.js) : lnNummerNachGeburt inscrit le numéro tiré par lnNummerFuerGeburt, une fois ;
//     numéro inconnu → rien ; un inscripteur qui jette → null ;
//   ③ la VRAIE porte dokumentAblage.nachfuehren : naissance → lnNummerZuordnen(dok) APRÈS le rangement, une fois ;
//     version neuve → pas rappelé ; sans numéro → pas appelé ; un inscripteur qui jette ne casse pas la naissance ;
//   ④ les appelants (planFolger, LnwTab) passent lnNummerNachGeburt à côté de lnNummerHolen.
//  Fixtures P-, aucun serveur.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { PAUSE_DEF, setPausenregel } from "../../lohn.js";
import { LNW_INFRAGO, AUSFALL_NACH_STATUS, normKunde } from "../../kunden.js";
import { lnwVorbereiten } from "../../lnw.js";
import { lnNummerZuordnen, LN_NUMMER_ZUORDNEN_RPC } from "../../../modules/ln/lnNummer.js";
import { lnNummerFuerGeburt, lnNummerNachGeburt, lnNummerZuteilerSetzen, lnNummerZuordnerSetzen } from "../../../modules/ln/lnNummerBruecke.js";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const P_BUERO = { id: "p-of1", name: "P-Projekt Büro", anrs: ["A-9001"], ln_modus: "infrago_buero", ln_buchstabe: "F" };
const KOPF = { baustelle: "P-Musterhalt", anr: "A-999001", pnr: "P-2026-77", sapIh: "5201260922", interneNr: "4711", auftraggeber: "P-Muster Bahn GmbH" };
function entwurfBauen() {
  const kunde = normKunde({ name: "P-Kunde", lnwTyp: LNW_INFRAGO, vorlageVersion: "erfunden", ausfallRegel: AUSFALL_NACH_STATUS });
  const es = [];
  for (const d of ["2026-06-15", "2026-06-16"]) es.push({ id: `S-${d}`, sid: `s1-s-${d}`, datum: d, name: "P-Sakra Muster", funktion: "150 SA", von: "22:00", bis: "06:30", status: "" });
  const ist = Object.fromEntries(es.map((e) => [e.id, { st: "ok", von: e.von, bis: e.bis }]));
  return lnwVorbereiten({ kunde, einsaetze: es, ist, kopf: KOPF, material: [], akte: "AKTE-2026-1204" }).vorbereitungen[0].entwurf;
}
const rpcVon = (antwort) => { const aufrufe = []; return { aufrufe, rpc: async (name, p) => { aufrufe.push([name, p]); if (antwort instanceof Error) throw antwort; return antwort; } }; };

beforeEach(() => { setPausenregel(PAUSE_DEF()); });
afterEach(() => { lnNummerZuteilerSetzen(null); lnNummerZuordnerSetzen(null); vi.unstubAllGlobals(); });

describe("① lnNummerZuordnen", () => {
  it("AUS ou pièce manquante → aucun appel ; AN → la RPC ln_nummer_zuordnen avec (projet, année, n, id) → { ok:true }", async () => {
    const s = rpcVon({ data: true, error: null });
    expect(await lnNummerZuordnen(s, "p-of1", 2026, 3, "dok-1", { an: false })).toEqual({ ok: false, grund: "aus" });
    for (const [p, j, n, id] of [["", 2026, 3, "dok-1"], ["p-of1", "x", 3, "dok-1"], ["p-of1", 2026, 0, "dok-1"], ["p-of1", 2026, 3, " "]])
      expect(await lnNummerZuordnen(s, p, j, n, id, { an: true })).toEqual({ ok: false, grund: "form" });
    expect(s.aufrufe).toEqual([]);
    expect(await lnNummerZuordnen(s, " p-of1 ", "2026", 3, "dok-1", { an: true })).toEqual({ ok: true });
    expect(LN_NUMMER_ZUORDNEN_RPC).toBe("ln_nummer_zuordnen");
    expect(s.aufrufe).toEqual([["ln_nummer_zuordnen", { p_projekt_key: "p-of1", p_jahr: 2026, p_n: 3, p_ln_id: "dok-1" }]]);
  });
  it("refus du serveur (23505, 55000), réponse fausse, panne, sans client → { ok:false, grund:'fehler' } ; ne jette jamais", async () => {
    const r1 = await lnNummerZuordnen(rpcVon({ data: null, error: { code: "23505", message: "schon zugeordnet" } }), "p", 2026, 1, "d", { an: true });
    expect(r1).toEqual({ ok: false, grund: "fehler", code: "23505", message: "schon zugeordnet" });
    expect((await lnNummerZuordnen(rpcVon({ data: false, error: null }), "p", 2026, 1, "d", { an: true })).grund).toBe("fehler");
    expect((await lnNummerZuordnen(rpcVon(Object.assign(new Error("netz"), { code: "ECONN" })), "p", 2026, 1, "d", { an: true })))
      .toEqual({ ok: false, grund: "fehler", code: "ECONN", message: "netz" });
    expect((await lnNummerZuordnen(null, "p", 2026, 1, "d", { an: true })).grund).toBe("fehler");
  });
});

describe("② le pont : lnNummerNachGeburt", () => {
  it("inscrit le numéro tiré (projet, année, n, dok.id) une seule fois ; inconnu / sans id → null sans appel", async () => {
    const zuordnen = vi.fn(async () => ({ ok: true }));
    const nr = await lnNummerFuerGeburt({ projekt: P_BUERO, jahr: 2026 }, { an: true, zuteilen: async () => ({ ok: true, n: 12 }) });
    expect(nr).toBe("F-2026-0012");
    expect(await lnNummerNachGeburt({ id: "", lnNummer: nr }, { zuordnen })).toBeNull();
    expect(await lnNummerNachGeburt({ id: "dok-x", lnNummer: "F-2026-0099" }, { zuordnen })).toBeNull();
    expect(await lnNummerNachGeburt({ id: "dok-x" }, { zuordnen })).toBeNull();
    expect(zuordnen).not.toHaveBeenCalled();
    expect(await lnNummerNachGeburt({ id: "dok-x", lnNummer: nr }, { zuordnen })).toEqual({ ok: true });
    expect(zuordnen.mock.calls).toEqual([["p-of1", 2026, 12, "dok-x"]]);
    expect(await lnNummerNachGeburt({ id: "dok-x", lnNummer: nr }, { zuordnen })).toBeNull();   // déjà inscrit
    expect(zuordnen).toHaveBeenCalledTimes(1);
  });
  it("un inscripteur qui jette → null ; par défaut sans serveur (supabase null) → { ok:false }", async () => {
    const nr = await lnNummerFuerGeburt({ projekt: P_BUERO, jahr: 2027 }, { an: true, zuteilen: async () => ({ ok: true, n: 1 }) });
    expect(await lnNummerNachGeburt({ id: "d", lnNummer: nr }, { zuordnen: async () => { throw new Error("x"); } })).toBeNull();
    const nr2 = await lnNummerFuerGeburt({ projekt: P_BUERO, jahr: 2027 }, { an: true, zuteilen: async () => ({ ok: true, n: 2 }) });
    expect(await lnNummerNachGeburt({ id: "d", lnNummer: nr2 })).toEqual({ ok: false, grund: "kein_server" });
  });
});

describe("③ la porte nachfuehren", () => {
  const frisch = async () => {
    const tisch = new Map();
    vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
    vi.stubGlobal("window", { addEventListener: () => {}, atob: (x) => globalThis.atob(x), btoa: (x) => globalThis.btoa(x),
      storage: {
        async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
        async set(key, value) { const r = tisch.get(key); const v = (r ? r.version : 0) + 1; tisch.set(key, { value, version: v }); return { version: v }; },
        subscribe() { return () => {}; },
      } });
    vi.resetModules();
    return { ablage: (await import("../ablage.js")).dokumentAblage, tisch };
  };
  it("naissance → lnNummerZuordnen(dok) une fois, APRÈS le rangement ; version neuve → pas rappelé ; sans numéro → pas appelé", async () => {
    const entwurf = entwurfBauen();
    let { ablage, tisch } = await frisch();
    let rangiert = null;
    const zuordnen = vi.fn(async (dok) => { rangiert = [...tisch.values()].some((r) => String(r.value).includes(dok.id)); return { ok: true }; });
    const basis = { ...entwurf, baustellen: ["P-Musterhalt"], von: "P-LN", grund: "Test" };
    const mit = await ablage.nachfuehren({ ...basis, lnNummerHolen: async () => "F-2026-0004", lnNummerZuordnen: zuordnen });
    expect(mit.refus, JSON.stringify(mit.refus)).toBeUndefined();
    expect(zuordnen).toHaveBeenCalledTimes(1);
    expect(zuordnen.mock.calls[0][0]).toMatchObject({ id: mit.dokument.id, lnNummer: "F-2026-0004" });
    expect(rangiert).toBe(true);
    const gelesen = (await ablage.liste()).find((d) => d.id === mit.dokument.id);
    expect(typeof gelesen.lnNummerZuordnen).toBe("undefined");
    const v2 = await ablage.nachfuehren({ ...basis, felder: { ...(entwurf.felder || {}), bemerkung: "P-geändert" }, lnNummerHolen: async () => "F-2026-0005", lnNummerZuordnen: zuordnen });
    expect([v2.art, v2.dokument.lnNummer]).toEqual(["neue_version", "F-2026-0004"]);
    expect(zuordnen).toHaveBeenCalledTimes(1);
    ({ ablage } = await frisch());
    const leer = await ablage.nachfuehren({ ...basis, lnNummerHolen: async () => null, lnNummerZuordnen: zuordnen });
    expect(leer.refus, JSON.stringify(leer.refus)).toBeUndefined();
    expect(zuordnen).toHaveBeenCalledTimes(1);
  }, 60000);
  it("un inscripteur qui jette ne casse pas la naissance (le numéro reste « perdu » au journal)", async () => {
    const entwurf = entwurfBauen();
    const { ablage } = await frisch();
    const r = await ablage.nachfuehren({ ...entwurf, baustellen: ["P-Musterhalt"], von: "P-LN", grund: "Test",
      lnNummerHolen: async () => "F-2026-0006", lnNummerZuordnen: async () => { throw new Error("netz"); } });
    expect(r.refus, JSON.stringify(r.refus)).toBeUndefined();
    expect([r.art, r.dokument.lnNummer]).toEqual(["angelegt", "F-2026-0006"]);
  }, 60000);
  //  Revue M3 train2 (04.12) : l inscription n est PAS attendue — un RPC qui ne répond jamais ne retient pas la naissance.
  it("un inscripteur qui ne répond JAMAIS : la naissance rend quand même, le LN est rangé", async () => {
    const entwurf = entwurfBauen();
    const { ablage } = await frisch();
    let appele = 0;
    const r = await Promise.race([
      ablage.nachfuehren({ ...entwurf, baustellen: ["P-Musterhalt"], von: "P-LN", grund: "Test",
        lnNummerHolen: async () => "F-2026-0007", lnNummerZuordnen: () => { appele += 1; return new Promise(() => {}); } }),
      new Promise((res) => setTimeout(() => res("BLOQUÉ"), 20000)),
    ]);
    expect(r).not.toBe("BLOQUÉ");
    expect([r.art, r.dokument.lnNummer]).toEqual(["angelegt", "F-2026-0007"]);
    await new Promise((res) => setTimeout(res, 0));
    expect(appele).toBe(1);
  }, 60000);
});

describe("④ les appelants", () => {
  it("planFolger et LnwTab passent lnNummerZuordnen: lnNummerNachGeburt à côté de lnNummerHolen", () => {
    for (const f of ["src/lib/dokument/planFolger.js", "src/modules/ln/components/LnwTab.jsx"]) {
      const s = readFileSync(f, "utf8");
      // M3 AUDIT C1 (08.12) — motif : la règle est « lnNummerZuordnen à côté de lnNummerHolen » ; le planFolger passe désormais le document (`(dok) =>`) pour tirer le numéro de SON projet. Seule la forme de la signature s'élargit.
      expect(s, f).toMatch(/lnNummerHolen: \((?:dok)?\) => lnNummerFuerGeburt\([^\n]*\), lnNummerZuordnen: lnNummerNachGeburt \}/);
      expect(s, f).toMatch(/import \{ lnNummerFuerGeburt, lnNummerJahr, lnNummerNachGeburt \} from/);
    }
  });
});
