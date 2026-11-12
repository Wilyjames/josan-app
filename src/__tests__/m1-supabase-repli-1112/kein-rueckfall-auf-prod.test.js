// ============================================================
//  M1.ba-14 · 12.11.2026 — src/supabase.js : HORS DE L'HÔTE DE PRODUCTION, AUCUN REPLI VERS LA PROD (ordre de M2).
//
//  Avant : `umgebungVonHost` (lib/umgebung.js) range tout hôte inconnu — localhost, `vite preview`, un hôte de passage,
//  un monde « lokal » / « test » du .env — dans « produktion », et `WELTEN[UMGEBUNG] || WELTEN.produktion` y ajoute
//  le repli de tout monde inconnu. Le client se crée alors sur l'adresse de PRODUCTION, sans un mot.
//  Après : le monde de production ne se crée que
//    · sur l'hôte de production (josan-cockpit.de, www.) ;
//    · dans la coque native de l'app (Capacitor, `window.Capacitor.isNativePlatform()`), qui sert le build de prod
//      depuis `localhost` (lib/umgebung.js le nomme) ;
//    · ou sur une adresse MORTE (bancs : http://127.0.0.1:9, *.invalid, *.test, *.localhost, bank.supabase.co).
//  Partout ailleurs, l'app refuse de démarrer et le dit — comme elle le fait déjà pour un staging sans adresse.
//  Un monde que WELTEN ne connaît pas refuse aussi.
//
//  Le client Supabase est REMPLACÉ par un enregistreur (vi.doMock) : rien ne part, aucune adresse n'est jointe.
//  Adresses FICTIVES. Aucun navigateur.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const FIKTIV = "https://projekt-fiktiv-ohne-daten.supabase.co";   // une adresse « réelle » de forme, d'aucun projet
const erstellt = [];
/** Un client qui accepte tout et ne fait rien. */
const stumm = () => new Proxy(function () {}, { get: (t, k) => (k === "then" ? undefined : stumm()), apply: () => stumm() });

async function laden({ host, protokoll = "https:", nativ = false, capWeb = false, env = {} }) {
  vi.resetModules();
  erstellt.length = 0;
  vi.doMock("@supabase/supabase-js", () => ({ createClient: (url, key) => { erstellt.push({ url, key }); return stumm(); } }));
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {}, key: () => null, length: 0 });
  vi.stubGlobal("location", { hostname: host, protocol: protokoll, search: "", href: `${protokoll}//${host}/` });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: globalThis.location, localStorage: globalThis.localStorage, ...(nativ ? { Capacitor: { isNativePlatform: () => true } } : capWeb ? { Capacitor: { isNativePlatform: () => false } } : {}) });
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v);
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
  try { const mod = await import("../../supabase.js"); return { mod, fehler: null }; }
  catch (e) { return { mod: null, fehler: e }; }
}
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); vi.doUnmock("@supabase/supabase-js"); });

const PROD = { VITE_SUPABASE_URL_PRODUKTION: FIKTIV, VITE_SUPABASE_KEY_PRODUKTION: "sb_publishable_fiktiv" };

describe("supabase.js · hors de l'hôte de production, aucun repli vers la production", () => {
  for (const host of ["localhost", "example.org", "127.0.0.1", ""]) {
    it(`hôte « ${host || "(aucun)"} » + adresse de production : l'app refuse de démarrer, le dit, et ne crée AUCUN client`, async () => {
      const { mod, fehler } = await laden({ host, env: PROD });
      expect(mod === null, "le module ne doit pas se charger").toBe(true);
      expect(String(fehler && fehler.message)).toMatch(/kein Rückfall auf die Produktion/);
      expect(String(fehler && fehler.message)).toMatch(/josan-cockpit\.de/);
      expect(erstellt.map((x) => x.url), "aucun client sur l'adresse de production").not.toContain(FIKTIV);
    }, 60000);
  }

  it("l'hôte de production (josan-cockpit.de, www.) : le client se crée sur l'adresse de production, comme avant", async () => {
    for (const host of ["josan-cockpit.de", "www.josan-cockpit.de"]) {
      const { mod, fehler } = await laden({ host, env: PROD });
      expect(fehler).toBe(null);
      expect(mod.UMGEBUNG).toBe("produktion");
      expect(erstellt.map((x) => x.url)).toEqual([FIKTIV]);
    }
  }, 120000);

  it("la coque native (Capacitor sur localhost) sert le build de production : elle démarre, comme avant", async () => {
    const { mod, fehler } = await laden({ host: "localhost", protokoll: "capacitor:", nativ: true, env: PROD });
    expect(fehler).toBe(null);
    expect(mod.UMGEBUNG).toBe("produktion");
    expect(erstellt.map((x) => x.url)).toEqual([FIKTIV]);
  }, 60000);

  it("localhost SANS le signal natif (un `vite` local, ou Capacitor en version WEB : isNativePlatform() = false) : refus — l'hôte seul ne vaut jamais natif", async () => {
    for (const opt of [{ protokoll: "http:" }, { protokoll: "capacitor:" }, { protokoll: "http:", capWeb: true }]) {
      const { mod, fehler } = await laden({ host: "localhost", env: PROD, ...opt });
      expect(mod === null, `refus attendu (${JSON.stringify(opt)})`).toBe(true);
      expect(String(fehler && fehler.message)).toMatch(/kein Rückfall auf die Produktion/);
      expect(erstellt.map((x) => x.url)).not.toContain(FIKTIV);
    }
  }, 120000);

  it("une adresse MORTE (les bancs : http://127.0.0.1:9) ne joint aucune production : elle démarre partout", async () => {
    const { fehler } = await laden({ host: "localhost", env: { VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "sb_publishable_banc_ohne_prod" } });
    expect(fehler).toBe(null);
    expect(erstellt.map((x) => x.url)).toEqual(["http://127.0.0.1:9"]);
  }, 60000);

  it("le staging ne change pas : son adresse, jamais la production ; sans adresse, il refuse comme avant", async () => {
    const mit = await laden({ host: "josan-app-staging.workers.dev", env: { ...PROD, VITE_SUPABASE_URL_STAGING: "https://bank.supabase.co", VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
    expect(mit.fehler).toBe(null);
    expect(mit.mod.UMGEBUNG).toBe("staging");
    expect(erstellt.map((x) => x.url)).toEqual(["https://bank.supabase.co"]);
    const ohne = await laden({ host: "josan-app-staging.workers.dev", env: { ...PROD, VITE_SUPABASE_URL_STAGING: "", VITE_SUPABASE_KEY_STAGING: "" } });
    expect(String(ohne.fehler && ohne.fehler.message)).toMatch(/kein Rückfall auf die Produktion/);
    expect(erstellt).toEqual([]);
  }, 120000);
});
