// A5 (24.12.2026, trouvé par MA-1) — LA PANNE FINIT, LA SAISIE PART, ET L'ÉCRAN NE LA PERD PAS.
// Krankmeldung envoyée pendant un 503 : à la fin de la panne, une lecture déjà en route rendait la liste d'AVANT l'envoi, après que
// la saisie avait quitté la file. « Heute » remontrait « Läuft » 10 à 13 s. Une lecture partie avant l'envoi réussi se refait une fois.
// Faux window.storage, données inventées.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const KEY = "state:test-krank-1224", ALT = [{ id: "urlaub-1" }], KRANK = { id: "krank-1", typ: "krank" };
let tabelle, panne, halten, echtesFenster, echterSpeicher, lesungen;
const ls = new Map(), warte = (ms) => new Promise((r) => setTimeout(r, ms));
const netz = () => new TypeError("Failed to fetch");
function serveur({ version = true, viele = false } = {}) {
  const lies = (key) => { const r = tabelle.get(key); return r ? { value: r.value, ...(version ? { version: r.version } : {}) } : null; };
  const antwort = async (wert) => { lesungen += 1; const h = halten; if (panne) throw netz(); const w = wert(); if (h) await h; return w; };   // la réponse est faite tout de suite, elle arrive plus tard
  return {
    get: (key) => antwort(() => lies(key)),
    ...(viele ? { getViele: (keys) => antwort(() => Object.fromEntries(keys.map((k) => [k, lies(k)]))) } : {}),
    async set(key, value) { if (panne) throw netz(); const v = ((tabelle.get(key) || {}).version || 0) + 1; tabelle.set(key, { value, version: v }); return version ? { version: v } : {}; },
  };
}
const onglet = async (o) => { globalThis.window = { storage: serveur(o), addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true, location: { search: "", hostname: "localhost" } };
  const m = await import("../../lib/storage.js?krank=" + Math.random()); m.setDemo(false); return m; };
const ids = (l) => (l || []).map((x) => x.id);

beforeEach(() => { tabelle = new Map([[KEY, { value: JSON.stringify(ALT), version: 4 }]]); panne = false; halten = null; lesungen = 0; ls.clear();
  echtesFenster = globalThis.window; echterSpeicher = globalThis.localStorage;
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  for (const f of ["warn", "info", "log"]) vi.spyOn(console, f).mockImplementation(() => {}); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); globalThis.window = echtesFenster; if (echterSpeicher) globalThis.localStorage = echterSpeicher; });

/** Envoyée pendant la panne ; la panne finit ; `lesen` part, la saisie part de la file, puis seulement la réponse arrive. */
async function panneEndet(m, lesen, { vergessen = false } = {}) {
  const vorher = await m.sGet(KEY, []);
  panne = true; await m.sSet(KEY, [...vorher, KRANK]).catch(() => {});
  expect(ids(await m.sGet(KEY, []))).toContain("krank-1");   // pendant la panne : la file la montre
  panne = false; let los; halten = new Promise((r) => { los = r; });
  const erste = lesen(); await warte(5); halten = null;
  const r = await m.ausstandSenden(); expect(r.gesendet).toBe(1); expect(m.ausstehendeSchreibungen()).toEqual([]);
  if (vergessen) { panne = true; await m.sGet("state:anders", []).catch(() => {}); await m.sGet(KEY, []); panne = false; }   // une autre lecture tombe : la version connue est oubliée
  los(); return erste;
}

describe("la saisie reste à l'écran quand la panne finit", () => {
  it("① une lecture tombée a fait oublier la version : la réponse d'avant l'envoi ne passe pas pour fraîche", async () => {
    const m = await onglet(); expect(ids(await panneEndet(m, () => m.sGet(KEY, []), { vergessen: true }))).toEqual(["urlaub-1", "krank-1"]);
  });
  it("② le tout premier Antrag : « la clé n'existe pas » d'avant l'envoi ne l'efface pas", async () => {
    tabelle.delete(KEY); const m = await onglet(); expect(ids(await panneEndet(m, () => m.sGet(KEY, [])))).toEqual(["krank-1"]);
  });
  it("③ un hôte sans numéro de version", async () => {
    const m = await onglet({ version: false }); expect(ids(await panneEndet(m, () => m.sGet(KEY, [])))).toEqual(["urlaub-1", "krank-1"]);
  });
  it("④ la lecture groupée suit la même règle", async () => {
    const m = await onglet({ viele: true }); const r = await panneEndet(m, () => m.sGetViele([KEY], []), { vergessen: true }); expect(ids(r[KEY])).toEqual(["urlaub-1", "krank-1"]);
  });
  it("⑤ une lecture partie APRÈS l'envoi fait foi comme avant : une seule lecture, et ce que le bureau a changé se voit", async () => {
    const m = await onglet(); await panneEndet(m, () => m.sGet(KEY, []), { vergessen: true });
    tabelle.set(KEY, { value: JSON.stringify([{ id: "urlaub-1" }]), version: 9 }); const n = lesungen;
    expect(ids(await m.sGet(KEY, []))).toEqual(["urlaub-1"]); expect(lesungen - n).toBe(1);
  });
});
