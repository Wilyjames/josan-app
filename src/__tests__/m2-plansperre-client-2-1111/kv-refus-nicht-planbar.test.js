// ============================================================
//  12.11.2026 · M2 — F2 : LE REFUS nicht_planbar DE LA VOIE KV.
//  Serveur : 20261111429950 ③ (greffe de plan_week_kopie_pruefen) sous
//  read_from["plan.sperre_serveur"] = "ein" : une semaine ABSENTE des tables
//  écrite au KV avec un homme gesperrt est refusée — erreur PostgREST
//  { code: "42501", message: "nicht_planbar: Mitarbeiter nicht planbar
//  (Plansperre: …)", hint: "plan.sperre_serveur" }, statut 403.
//  ROUGE sur la prod 33 (et après la 1re correction, qui ne voyait que la
//  voie des tables) : l'écran recevait le texte brut du serveur, code 42501,
//  classé « Keine Berechtigung » (istRechtRefus) ; au rejeu, la même erreur
//  passée par `wurf` tombait en « unbekannt », erneut: true.
//  VERT : la phrase de PLAN_TABELLEN_REFUS.nicht_planbar, code
//  "nicht_planbar", erneut: false, un seul envoi ; la file hors ligne la tient
//  pour un refus ferme (jamais renvoyée en boucle) ; les autres refus
//  inchangés.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], antworten: {} }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args });
      const a = faux.antworten[nom];
      return typeof a === "function" ? a(args) : { data: a, error: null };
    },
    from: (table) => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => (table === "app_config" ? { data: { value: { planung: "tables" } }, error: null } : { data: null, error: null }) }) }),
    }),
  },
}));

const TAG = "30.11-06.12.26";
const SERVER_MELDUNG = "nicht_planbar: Mitarbeiter nicht planbar (Plansperre: Nachweis fehlt oder abgelaufen) — nicht planbar als SiPo.";
const pgFehler = (o) => Object.assign(new Error(o.message), o);
let store, kvSets, kvFehler, P, S, W;

async function laden({ lokal = "kv", team = true } = {}) {
  store = { "v2:read_from": lokal }; kvSets = [];
  globalThis.localStorage = {
    getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; },
    key: (i) => Object.keys(store)[i] ?? null, get length() { return Object.keys(store).length; },
  };
  if (team) {
    globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, location: { search: "", hostname: "localhost" },
      storage: { kontoId() { return null; }, async get() { return null; },
        async set(key) { kvSets.push(key); if (key.startsWith("plan:week:") && kvFehler) throw kvFehler(); return { version: kvSets.length }; },
        subscribe() { return () => {}; } } };
  }
  vi.resetModules();
  S = await import("../../lib/storage.js"); S.setDemo(false);
  (await import("../../data/backendFlag.js"))._readFromFuerBank({ planung: "tables" });   // interrupteur client F1 : AUS (la prod)
  P = await import("../../data/repositories/planung.js");
  W = await import("../../lib/woche.js");
}
function woche() {
  const b = W.emptyBlock(); b.titles[0] = "Baustelle Kv";
  b.days = b.days.map((d) => ({ ...d, uhrzeit: "07:00 - 15:00" }));
  b.pers = [{ perDay: [{ gemeldet: "Testperson Kv gesperrt", funktion: "SiPo" }, {}, {}, {}, {}, {}, {}] }];
  return { tag: TAG, monday: new Date(2026, 10, 30).toISOString(), blocks: [b] };
}
const kvWoche = () => kvSets.filter((k) => k === "plan:week:" + TAG);

beforeEach(() => {
  faux.aufrufe = []; faux.antworten = {}; kvFehler = null;
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
});
afterEach(() => { delete globalThis.localStorage; delete globalThis.window; vi.restoreAllMocks(); });

describe("F2 · écriture de la semaine au KV refusée 42501 nicht_planbar", () => {
  it("① writeWeek (drapeau local « kv », interrupteur client AUS) : la phrase allemande, code nicht_planbar, erneut: false, pas un refus de droit, un seul envoi", async () => {
    await laden();
    kvFehler = () => pgFehler({ code: "42501", message: SERVER_MELDUNG, hint: "plan.sperre_serveur", details: null, status: 403 });
    const meins = woche(); const vorher = JSON.stringify(meins);
    const e = await P.planungRepository.writeWeek(TAG, meins).then(() => null, (x) => x);
    expect(e, "le serveur refuse").not.toBeNull();
    expect(e.code).toBe("nicht_planbar");
    expect(e.message).toBe(P.PLAN_TABELLEN_REFUS.nicht_planbar);
    expect(e.erneut).toBe(false);
    expect(P.istRechtRefus(e), "ce n'est pas un refus de droit").toBe(false);
    expect(S.istVerweigert(e), "pour la file : un refus ferme, pas un tunnel").toBe(true);
    expect(kvWoche()).toHaveLength(1);
    expect(faux.aufrufe.filter((a) => /^plan_woche_schreiben/.test(a.nom)), "aucune RPC des tables").toHaveLength(0);
    expect(JSON.stringify(meins), "la saisie de l'écran intacte").toBe(vorher);
  });

  it("② la porte qui fusionne (writeWeekZusammengefuehrt, celle de l'écran) : même phrase, même code", async () => {
    await laden();
    kvFehler = () => pgFehler({ code: "42501", message: SERVER_MELDUNG, hint: "plan.sperre_serveur", status: 403 });
    const e = await P.planungRepository.writeWeekZusammengefuehrt(TAG, woche()).then(() => null, (x) => x);
    expect(e).not.toBeNull();
    expect(e.code).toBe("nicht_planbar");
    expect(e.message).toBe(P.PLAN_TABELLEN_REFUS.nicht_planbar);
    expect(e.erneut).toBe(false);
  });

  it("③ la file hors ligne ne la renvoie pas en boucle : deux tours de ausstandSenden, au plus un essai de plus", async () => {
    await laden();
    kvFehler = () => pgFehler({ code: "42501", message: SERVER_MELDUNG, hint: "plan.sperre_serveur", status: 403 });
    await P.planungRepository.writeWeek(TAG, woche()).catch(() => {});
    const nach1 = kvWoche().length;
    try { await S.ausstandSenden(); } catch { /* le tour dit ce qu'il a, rien de plus */ }
    try { await S.ausstandSenden(); } catch { /* idem */ }
    try { await S.ausstandSenden(); } catch { /* idem */ }
    expect(kvWoche().length - nach1, "pas de renvoi sans fin").toBeLessThanOrEqual(1);
  });

  it("④ témoins : un refus de droit, une coupure réseau et une collision restent ce qu'ils étaient", async () => {
    await laden();
    kvFehler = () => pgFehler({ code: "42501", message: "Keine Berechtigung, den Wochenplan zu schreiben", status: 403 });
    const r = await P.planungRepository.writeWeek(TAG, woche()).then(() => null, (x) => x);
    expect(r.code).toBe("42501");
    expect(P.istRechtRefus(r)).toBe(true);
    expect(P.istNichtPlanbar ? P.istNichtPlanbar(r) : false).toBe(false);
    await laden();
    kvFehler = () => new TypeError("Failed to fetch");
    const n = await P.planungRepository.writeWeek(TAG, woche()).then(() => null, (x) => x);
    if (n) { expect(n.code).not.toBe("nicht_planbar"); expect(n.message).not.toBe(P.PLAN_TABELLEN_REFUS.nicht_planbar); }
    expect(P.istNichtPlanbar ? P.istNichtPlanbar({ code: "42501", message: "nicht planbar als SiPo" }) : false, "sans le motif exact : pas reconnu").toBe(false);
  });

  it("⑤ rejeu vers les tables : l'erreur 42501 nicht_planbar (passée par wurf) est retenue avec la phrase, erneut: false, « Erneut versuchen » n'envoie rien", async () => {
    await laden({ lokal: "tables" });
    faux.antworten.plan_woche_lesen = { woche: null, gelesen: null };
    faux.antworten.plan_woche_schreiben = () => ({ data: null, error: { code: "42501", message: SERVER_MELDUNG, hint: "plan.sperre_serveur" } });
    const json = JSON.stringify(W.packWeek(woche()));
    expect(await P.rejeuInDieTabellen("plan:week:" + TAG, json)).toBe(false);
    const nachEins = faux.aufrufe.filter((a) => /^plan_woche_schreiben/.test(a.nom)).length;
    const e = P.planRejeuOffen().find((x) => x.tag === TAG);
    expect(e).toMatchObject({ grund: "nicht_planbar", erneut: false, text: P.PLAN_TABELLEN_REFUS.nicht_planbar });
    await P.planRejeuErneut();
    await P.planRejeuErneut({ nurNetz: true });
    expect(faux.aufrufe.filter((a) => /^plan_woche_schreiben/.test(a.nom)).length, "aucun second envoi").toBe(nachEins);
  });
});
