// ============================================================
//  H3 · tour 6 de la relecture (06.11.2026) — LA BOÎTE DU DÉPART DIT VRAI, ET
//  « ERNEUT VERSUCHEN » REJOUE TOUT CE QUI A SAUTÉ, DANS LA FILE DU REGISTRE.
//  Mineurs 1, 2 et 5 du relecteur verwaltung (tour 5) :
//   ① la boîte promettait « Die übrigen Schritte … sind erledigt » AVANT que
//     ces branches aient tourné, se taisait sur les Urlaubsfreigaben (qui
//     sautent aussi, l.116), et disait « Es wurde nichts geändert » après
//     « Der Austritt wurde verbucht » (A1, A2) ;
//   ② le nouvel essai écrivait state:verwaltung HORS de la file `sSeriell`
//     (ni verrou entre onglets, ni rejeu sur collision) : une collision le
//     perdait en silence (A5) ;
//   ⑤ un mutant qui ré-archive les pièces DÉJÀ archivées survivait (A3).
//  Faux window.storage en mode équipe (CAS simulé : 3e argument = version
//  attendue). Données inventées. Aucun serveur. Banc d'origine : relecteur.
// ============================================================
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
vi.mock("../../supabase.js", () => ({
  supabaseSpeicher: { bank: "nicht der echte Speicher" },
  supabase: { rpc: () => ({ then: (ok) => ok({ data: null, error: null }) }),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }) },
}));
const { MEM, setDemo, setGlobalDemo } = await import("../../lib/storage.js");
const { verwaltungRepository: R, VERWALTUNG_KEY, PERSONALAKTE_KEY } = await import("../../modules/verwaltung/repository.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { _leseFehlerVergessen } = await import("../../lib/leseFehler.js");
const { sitzungWiederDa } = await import("../../lib/sitzung-tot.js");
let frageMod = null; try { frageMod = await import("../../lib/frage.js"); } catch { /* base */ }
import { appendFileSync } from "node:fs";
const LOG = process.env.H3_LOG || "/dev/null";
const note = (t) => { try { appendFileSync(LOG, t + "\n"); } catch { /* rien */ } };

const SERVER = new Map(); let GESCHRIEBEN = []; let KAPUTT = new Map(); let NACH_LESEN = null; let echterWindow, echterLS, LS;
let FRAGEN = []; let hostAb = null;
const lies = (k) => { const r = SERVER.get(k); return r ? JSON.parse(r.value) : undefined; };
const setz = (k, v) => SERVER.set(k, { value: JSON.stringify(v), version: ((SERVER.get(k) || {}).version || 0) + 1 });
const E503 = () => Object.assign(new Error("Netzabbruch (Bank)"), { status: 503 });
const TYP = { id: "t-ausweis", name: "Personalausweis", kategorie: "sonstiges", pflicht: true };
const REG = () => ({
  dokumentTypen: [TYP, { id: "t-schein", name: "Prüfungsschein", kategorie: "sonstiges" }],
  maDokumente: [{ id: "d1", maId: "m1", mitarbeiterId: "m1", typId: "t-ausweis" },
    { id: "d9", maId: "m9", mitarbeiterId: "m9", typId: "t-schein" },
    { id: "d10", maId: "m9", mitarbeiterId: "m9", typId: "t-ausweis", deletedAt: "2026-01-01T00:00:00.000Z", archiviertGrund: "ersetzt" }],
  urlaubKonto: { m1: { jahr: 2026, anspruch: 30, genommen: 4, rest: 26 } },
  maFunktionen: { m1: ["150 SA"], m9: ["Sipo"] }, schulungen: [], kostenPositionen: [{ id: "kp-1", betrag: 10 }],
  psaArtikel: [], psaBestellungen: [], uebertragVerfallGebucht: {},
  urlaubFreigaben: { "a-9": { antragId: "a-9", maId: "m9", maName: "Ion Popa", status: "offen", von: "2026-12-01", bis: "2026-12-02" },
    "a-1": { antragId: "a-1", maId: "m1", status: "offen" } } });
const AKTE = { dokumente: { d1: { dateiId: "f-d1" }, d9: { dateiId: "f-d9" } }, medizinischZugriffe: [] };

beforeEach(() => {
  setDemo(false); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  SERVER.clear(); GESCHRIEBEN = []; KAPUTT = new Map(); NACH_LESEN = null; FRAGEN = [];
  try { _leseFehlerVergessen(); } catch { /* rien */ }
  setVerlaufAkteur({ name: "Sarah Kim", drole: "master" });
  LS = new Map(); echterWindow = globalThis.window; echterLS = globalThis.localStorage;
  globalThis.localStorage = { get length() { return LS.size; }, key: (i) => [...LS.keys()][i] ?? null,
    getItem: (k) => (LS.has(k) ? LS.get(k) : null), setItem: (k, v) => LS.set(k, String(v)), removeItem: (k) => LS.delete(k) };
  globalThis.window = { ...(echterWindow || {}), localStorage: globalThis.localStorage,
    addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    storage: {
      get: async (key) => { const f = KAPUTT.get(key); if (f) throw f(); const r = SERVER.get(key);
        const out = r ? { value: r.value, version: r.version } : null; if (NACH_LESEN && key === VERWALTUNG_KEY) { const h = NACH_LESEN; NACH_LESEN = null; h(); } return out; },
      set: async (key, json, erw) => {
        const cur = SERVER.get(key);
        if (erw && erw.v != null && cur && cur.version !== erw.v) { throw Object.assign(new Error("Kollision (Bank)"), { kollision: true }); }
        GESCHRIEBEN.push(key); const v = ((cur || {}).version || 0) + 1;
        if (json == null || json === "null") SERVER.delete(key); else SERVER.set(key, { value: json, version: v });
        return { version: v }; },
    } };
  if (frageMod) hostAb = frageMod.frageHostSetzen((f) => FRAGEN.push(f));
  setz(VERWALTUNG_KEY, REG()); setz(PERSONALAKTE_KEY, AKTE);
  setz("state:qualis", [{ id: "q1", maId: "m9", name: "Ersthelfer" }, { id: "q2", maId: "m1", name: "Sipo" }]);
  setz("state:antraege", [{ id: "an1", maId: "m9", typ: "urlaub", status: "offen", von: "2026-12-01", bis: "2026-12-02" }]);
});
afterEach(() => { if (hostAb) hostAb(); globalThis.window = echterWindow; globalThis.localStorage = echterLS; setVerlaufAkteur(null); sitzungWiederDa(); try { _leseFehlerVergessen(); } catch { /* rien */ } });
const lauf = (p) => Promise.resolve().then(p).then((r) => ({ ok: true, r }), (e) => ({ ok: false, e }));
const dok = (id) => (lies(VERWALTUNG_KEY).maDokumente || []).find((d) => d.id === id) || {};
const warte = (ms = 50) => new Promise((r) => setTimeout(r, ms));

describe("H3 tour 6 · le départ : la boîte dit vrai, le nouvel essai rejoue tout", () => {
  it("A1 registre tombé, puis « Erneut versuchen » lecture revenue : la Freigabe offene du partant (a-9) ?", async () => {
    KAPUTT.set(VERWALTUNG_KEY, E503);
    const x = await lauf(() => R.mitarbeiterEntfernt("m9", "Sarah Kim", "Ion Popa", "Austritt"));
    KAPUTT.clear();
    if (FRAGEN[0]) { FRAGEN[0].aufloesen(true); await warte(); }
    note(`A1 | ${x.ok ? "ok " + JSON.stringify(x.r) : "ERR " + x.e.message} | fragen=${FRAGEN.length} | d9.deletedAt=${!!dok("d9").deletedAt} | a-9=${lies(VERWALTUNG_KEY).urlaubFreigaben["a-9"].status} | texte=${FRAGEN[0] && FRAGEN[0].text}`);
    expect(FRAGEN[0].text, "la boîte nomme les Urlaubsfreigaben").toMatch(/Urlaubsfreigaben/);
    expect(lies(VERWALTUNG_KEY).urlaubFreigaben["a-9"].status, "la Freigabe du partant reste « offen » pour toujours").toBe("entfallen");
    expect(lies(VERWALTUNG_KEY).urlaubFreigaben["a-1"].status, "celle d'un autre ne bouge pas").toBe("offen");
  });
  it("A2 registre ET state:qualis tombés : la boîte dit-elle vrai (« Nachweise … erledigt ») ?", async () => {
    KAPUTT.set(VERWALTUNG_KEY, E503); KAPUTT.set("state:qualis", E503);
    const x = await lauf(() => R.mitarbeiterEntfernt("m9", "Sarah Kim", "Ion Popa", "Austritt"));
    KAPUTT.clear();
    const q1 = (lies("state:qualis") || []).find((q) => q.id === "q1");
    note(`A2 | ${x.ok ? "ok " + JSON.stringify(x.r) : "ERR " + x.e.message} | q1 archiviert=${!!(q1 && q1.deletedAt)} | texte=${FRAGEN[0] && FRAGEN[0].text}`);
    expect(!!(q1 && q1.deletedAt) || !/Nachweise/.test(FRAGEN[0] ? FRAGEN[0].text : ""), "la boîte dit les Nachweise « erledigt » alors qu'ils ne le sont pas").toBe(true);
    expect(FRAGEN[0].text, "aucune promesse sur des branches qui n'ont pas encore tourné").not.toMatch(/erledigt/);
    expect(FRAGEN[0].text, "pas de « nichts geändert » après « verbucht »").not.toMatch(/Es wurde nichts geändert/);
  });
  it("A3 « Erneut versuchen » n'archive QUE les Dokumente actifs du partant (d9) ; d10 déjà archivé garde son motif ; d1 intact ; seule la clé du registre est écrite", async () => {
    KAPUTT.set(VERWALTUNG_KEY, E503);
    await lauf(() => R.mitarbeiterEntfernt("m9", "Sarah Kim", "Ion Popa", "Austritt"));
    KAPUTT.clear(); const vorher = lies(VERWALTUNG_KEY); GESCHRIEBEN = [];
    FRAGEN[0].aufloesen(true); await vi.waitFor(() => expect(dok("d9").deletedAt).toBeTruthy());
    await warte();
    const V = lies(VERWALTUNG_KEY);
    note(`A3 | écrit=${JSON.stringify([...new Set(GESCHRIEBEN)].sort())} | d9=${JSON.stringify(dok("d9"))} | d10=${JSON.stringify(dok("d10"))} | d1=${JSON.stringify(dok("d1"))}`);
    expect(dok("d10")).toEqual(vorher.maDokumente[2]);
    expect(dok("d1")).toEqual(vorher.maDokumente[0]);
    expect({ ...V, maDokumente: null, urlaubFreigaben: null }).toEqual({ ...vorher, maDokumente: null, urlaubFreigaben: null });
    expect(V.urlaubFreigaben["a-1"]).toEqual(vorher.urlaubFreigaben["a-1"]);
    expect([...new Set(GESCHRIEBEN)].filter((k) => k.startsWith("state:") && !/eventlog|verlauf/.test(k))).toEqual([VERWALTUNG_KEY]);
    expect(lies(PERSONALAKTE_KEY)).toEqual(AKTE);
  });
  it("A4 « Erneut versuchen » sur une copie PÉRIMÉE de l'onglet (lecture encore tombée) : rien n'est écrit, la boîte revient", async () => {
    KAPUTT.set(VERWALTUNG_KEY, E503);
    await lauf(() => R.mitarbeiterEntfernt("m9", "Sarah Kim", "Ion Popa", "Austritt"));
    MEM[VERWALTUNG_KEY] = { ...REG(), dokumentTypen: [TYP], kostenPositionen: [] };
    GESCHRIEBEN = [];
    FRAGEN[0].aufloesen(true); await vi.waitFor(() => expect(FRAGEN.length).toBe(2));
    KAPUTT.clear();
    note(`A4 | fragen=${FRAGEN.length} | écrit=${JSON.stringify(GESCHRIEBEN)}`);
    expect(GESCHRIEBEN).not.toContain(VERWALTUNG_KEY);
    expect(lies(VERWALTUNG_KEY)).toEqual(REG());
  });
  it("A5 « Erneut versuchen » pris dans une collision (un autre onglet écrit entre sa lecture et son écriture) : rejoué dans la file, l'écriture de l'autre gardée", async () => {
    KAPUTT.set(VERWALTUNG_KEY, E503);
    await lauf(() => R.mitarbeiterEntfernt("m9", "Sarah Kim", "Ion Popa", "Austritt"));
    KAPUTT.clear();
    // une lecture SÛRE d'abord (autre écran), pour que la version soit connue
    await R.uebersicht?.(); 
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    NACH_LESEN = () => { const v = lies(VERWALTUNG_KEY); setz(VERWALTUNG_KEY, { ...v, kostenPositionen: [...v.kostenPositionen, { id: "kp-fremd", betrag: 5 }] }); };
    FRAGEN[0].aufloesen(true); await warte(100);
    const warns = warn.mock.calls.map((c) => String(c[0])).filter((s) => /Dokumente des entfernten/.test(s));
    warn.mockRestore();
    note(`A5 | d9.deletedAt=${!!dok("d9").deletedAt} | kp-fremd=${lies(VERWALTUNG_KEY).kostenPositionen.some((k) => k.id === "kp-fremd")} | fragen=${FRAGEN.length} | warns=${warns.length}`);
    expect(lies(VERWALTUNG_KEY).kostenPositionen.some((k) => k.id === "kp-fremd"), "l'écriture de l'autre n'est pas perdue").toBe(true);
    expect(!!dok("d9").deletedAt, "la file du registre rejoue après la collision : les Dokumente sont archivés").toBe(true);
    expect(FRAGEN.length, "rejoué, donc pas de boîte de plus").toBe(1);
  });
  it("A6 (relecteur t6, V5) entre la panne et le nouvel essai, la Freigabe a-9 a été DÉCIDÉE ailleurs (genehmigt) : le nouvel essai ne l'écrase pas", async () => {
    KAPUTT.set(VERWALTUNG_KEY, E503);
    await lauf(() => R.mitarbeiterEntfernt("m9", "Sarah Kim", "Ion Popa", "Austritt"));
    KAPUTT.clear();
    const v = lies(VERWALTUNG_KEY);
    setz(VERWALTUNG_KEY, { ...v, urlaubFreigaben: { ...v.urlaubFreigaben, "a-9": { ...v.urlaubFreigaben["a-9"], status: "genehmigt", entschiedenVon: "Chefin" } } });
    FRAGEN[0].aufloesen(true); await vi.waitFor(() => expect(dok("d9").deletedAt).toBeTruthy()); await warte();
    const V = lies(VERWALTUNG_KEY);
    expect(V.urlaubFreigaben["a-9"].status).toBe("genehmigt");
    expect(V.urlaubFreigaben["a-9"].entschiedenVon).toBe("Chefin");
    expect(V.urlaubFreigaben["a-1"].status).toBe("offen");
  });
  it("N1 chemin normal : registre lu — relevé (à comparer base / tête)", async () => {
    const x = await lauf(() => R.mitarbeiterEntfernt("m9", "Sarah Kim", "Ion Popa", "Austritt"));
    const V = lies(VERWALTUNG_KEY);
    const nz = (o) => JSON.stringify(o, (k, v) => (/At$|Am$/.test(k) && typeof v === "string" ? "<T>" : v));
    note(`N1 | ${x.ok ? "ok " + JSON.stringify(x.r) : "ERR " + x.e.message} | fragen=${FRAGEN.length} | écrit=${JSON.stringify([...new Set(GESCHRIEBEN)].filter((k) => k.startsWith("state:")).sort())} | registre=${nz(V)} | qualis=${nz(lies("state:qualis"))} | antraege=${nz(lies("state:antraege"))}`);
    expect(x.ok).toBe(true);
  });
});
