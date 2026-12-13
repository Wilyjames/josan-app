// ============================================================
//  CLIENT-FEHLER-ZÄHLER (M3, 30.11.2026) — lib/fehlerZaehler.js et ses prises.
//   ① AUS (défaut) : le fetch passe tel quel (même promesse), rien retenu, aucun envoi ;
//   ② regroupement : (cible, sqlstate) → n, UN envoi par minute au plus, 50 entrées,
//     k ≤ 100 (le reste attend la minute suivante) ;
//   ③ anonymisation : une clé qui porte un nom est réduite à son préfixe générique ;
//     ni corps, ni valeur dans l'envoi ; du message, seuls les mots du code (N1 13.12, liste blanche) ;
//   ④ pas de boucle : l'envoi du compteur ne se compte pas, un échec est avalé,
//     trois échecs (ou porte absente) → muet ; un envoi qui jette ne casse rien ;
//   ⑤ timeout_client, netz ; abandon volontaire, hors ligne, 401, PGRST* : rien ;
//     hors ligne, l'envoi attend ;
//   ⑥ câblage : backendFlag.konfigSetzen pose l'interrupteur ; supabase.js enveloppe
//     le fetch et envoie par rpc client_fehler_zaehlen.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import {
  fehlerZaehlerSetzen, fehlerZaehlerSenderSetzen, fehlerZaehlerFetch, fehlerZaehlerOffen, fehlerZaehlerZuruecksetzen,
  fehlerZaehlerAn, fehlerMerken, kvPraefix, zielAusAnfrage, FEHLER_TAKT_MS, FEHLER_MAX_JE_AUFRUF, FEHLER_ZAEHLER_SCHALTER,
} from "../../lib/fehlerZaehler.js";

const BASIS = "https://x.supabase.co/rest/v1/";
const antwort = (status, body) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const fehlerAntwort = (code, status = 400) => antwort(status, { code, message: "Anna Arndt darf nicht", details: "state:lohnsaetze 99.99", hint: null });
let sendungen;
const ticks = () => vi.advanceTimersByTimeAsync(0);
const onLine = (w) => Object.defineProperty(globalThis.navigator, "onLine", { value: w, configurable: true });

beforeEach(() => {
  vi.useFakeTimers();
  fehlerZaehlerZuruecksetzen();
  sendungen = [];
  fehlerZaehlerSenderSetzen(async (e) => { sendungen.push(e); return { ok: true, zaehler: "an" }; });
  onLine(true);
});
afterEach(() => { fehlerZaehlerZuruecksetzen(); vi.useRealTimers(); onLine(true); });

describe("① AUS (défaut)", () => {
  it("la requête passe telle quelle — même promesse —, rien n'est retenu, rien ne part", async () => {
    expect(fehlerZaehlerAn()).toBe(false);
    const p = Promise.resolve(fehlerAntwort("42501", 403));
    const inner = vi.fn(() => p);
    const f = fehlerZaehlerFetch(inner);
    expect(f(BASIS + "rpc/lohn_freigeben", { method: "POST", body: "{}" })).toBe(p);
    await ticks();
    fehlerMerken("rpc:x", "42501");
    expect(fehlerZaehlerOffen()).toEqual([]);
    await vi.advanceTimersByTimeAsync(5 * FEHLER_TAKT_MS);
    expect(sendungen).toEqual([]);
  });
  it("éteint après allumage : la mémoire est vidée, le minuteur arrêté", async () => {
    fehlerZaehlerSetzen("an"); fehlerMerken("rpc:x", "42501");
    fehlerZaehlerSetzen(undefined);
    expect(fehlerZaehlerOffen()).toEqual([]);
    await vi.advanceTimersByTimeAsync(2 * FEHLER_TAKT_MS);
    expect(sendungen).toEqual([]);
    fehlerZaehlerSetzen("ein");   // seul « an » allume
    expect(fehlerZaehlerAn()).toBe(false);
  });
});

describe("② regroupement", () => {
  it("cinq refus de la même RPC = UNE entrée k=5, envoyée au bout d'une minute, une fois", async () => {
    fehlerZaehlerSetzen("an");
    const f = fehlerZaehlerFetch(async () => fehlerAntwort("42501", 403));
    for (let i = 0; i < 5; i++) await f(BASIS + "rpc/lohn_freigeben", { method: "POST", body: '{"p_ma":"anna-a","p_betrag":1234}' });
    await f(BASIS + "rpc/lohn_freigeben", { method: "POST" }).catch(() => {});
    await ticks();
    expect(fehlerZaehlerOffen()).toEqual([{ ziel: "rpc:lohn_freigeben", sqlstate: "42501", n: 6 }]);
    await vi.advanceTimersByTimeAsync(FEHLER_TAKT_MS - 1);
    expect(sendungen).toEqual([]);
    await vi.advanceTimersByTimeAsync(1);
    expect(sendungen).toEqual([[{ ziel: "rpc:lohn_freigeben", sqlstate: "42501", k: 6, m: "… darf nicht" }]]);   // N1 (13.12) : le message part, réduit aux mots du code (liste blanche) — le nom est devenu « … »
    await vi.advanceTimersByTimeAsync(3 * FEHLER_TAKT_MS);
    expect(sendungen).toHaveLength(1);
  });
  it("au plus 50 entrées par appel, au plus un appel par minute ; k ≤ 100, le reste attend", async () => {
    fehlerZaehlerSetzen("an");
    for (let i = 0; i < 60; i++) fehlerMerken("rpc:r_" + i, "P0001");
    for (let i = 0; i < 130; i++) fehlerMerken("tab:app_state", "57014");
    await vi.advanceTimersByTimeAsync(FEHLER_TAKT_MS);
    expect(sendungen).toHaveLength(1);
    expect(sendungen[0]).toHaveLength(FEHLER_MAX_JE_AUFRUF);
    await vi.advanceTimersByTimeAsync(FEHLER_TAKT_MS - 1);
    expect(sendungen).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(sendungen).toHaveLength(2);
    const alle = sendungen.flat();
    expect(alle.filter((e) => e.ziel === "tab:app_state").map((e) => e.k)).toEqual([100]);
    await vi.advanceTimersByTimeAsync(FEHLER_TAKT_MS);
    expect(sendungen.flat().filter((e) => e.ziel === "tab:app_state").map((e) => e.k)).toEqual([100, 30]);
    expect(sendungen.flat().filter((e) => e.ziel.startsWith("rpc:r_"))).toHaveLength(60);
  });
});

describe("③ anonymisation", () => {
  it("une clé qui porte un nom, un id ou une semaine se réduit à son préfixe générique", () => {
    const faelle = {
      "chat:konv:9f1c_Anna-Arndt": "kv:chat:konv",
      "chat:konv:dispo_Bernd Baum": "kv:chat:konv",
      "ma:Anna Arndt": "kv:ma",
      "ma:anna-a:heute": "kv:ma",
      "state:unterkunft_Haus-Sonne": "kv:state:unterkunft",
      "state:eventlog_live_2026_11": "kv:state:eventlog",
      "plan:week:2026-W48": "kv:plan:week",
      "plan:praesenz:23.11-29.11.2026": "kv:plan:praesenz",
      "file:9f1c2b": "kv:file",
      "state:lohnsaetze": "kv:state:lohnsaetze",
      "state:conf2": "kv:state:conf2",
      "demo:state:dossiers": "kv:state:dossiers",
      "state:Mueller": "kv:state",
      "ln:sakra:Mueller": "kv:ln",
      "unterkunft:ist:Haus-Sonne": "kv:unterkunft",
      "Mueller": "sonstige",
      "anna@example.com:x": "sonstige",
      "": "sonstige",
    };
    for (const [k, z] of Object.entries(faelle)) expect(kvPraefix(k), k).toBe(z);
    expect(kvPraefix(null)).toBe("sonstige");
  });
  it("la cible d'une requête : rpc, table, clé app_state (filtre ou corps), jamais le reste", () => {
    expect(zielAusAnfrage(BASIS + "rpc/app_state_eigen_schreiben", { method: "POST", body: '{"p_key":"chat:konv:x_Anna"}' })).toBe("rpc:app_state_eigen_schreiben");
    expect(zielAusAnfrage(BASIS + "app_state?select=key,value&key=eq." + encodeURIComponent("chat:konv:x_Anna Arndt"))).toBe("kv:chat:konv");
    expect(zielAusAnfrage(BASIS + "app_state?key=like." + encodeURIComponent("plan:week:%"))).toBe("kv:plan:week");
    expect(zielAusAnfrage(BASIS + "app_state?key=in." + encodeURIComponent('("ma:Anna","ma:Bernd")'))).toBe("kv:ma");
    expect(zielAusAnfrage(BASIS + "app_state?key=in." + encodeURIComponent('("ma:Anna","state:dossiers")'))).toBe("tab:app_state");
    expect(zielAusAnfrage(BASIS + "app_state?on_conflict=key", { method: "POST", body: JSON.stringify({ key: "ma:Anna Arndt", value: "{\"lohn\":99}" }) })).toBe("kv:ma");
    expect(zielAusAnfrage(BASIS + "app_state", { method: "POST", body: "[]" })).toBe("tab:app_state");
    expect(zielAusAnfrage(BASIS + "mitarbeiter?id=eq.123")).toBe("tab:mitarbeiter");
    expect(zielAusAnfrage(new Request(BASIS + "rpc/lohn_lesen", { method: "POST" }))).toBe("rpc:lohn_lesen");
    expect(zielAusAnfrage("https://x.supabase.co/auth/v1/token")).toBe(null);
    expect(zielAusAnfrage(BASIS + "rpc/client_fehler_zaehlen", { method: "POST" })).toBe(null);
  });
  it("l'envoi ne porte ni corps, ni détail, ni valeur ; du message, seuls les mots du code (N1, 13.12)", async () => {
    fehlerZaehlerSetzen("an");
    const f = fehlerZaehlerFetch(async () => fehlerAntwort("P0001"));
    await f(BASIS + "app_state?key=eq." + encodeURIComponent("chat:konv:x_Anna Arndt"), { method: "PATCH", body: '{"value":"Hallo Bernd, 99.99"}' });
    await f(BASIS + "rpc/lohn_freigeben", { method: "POST", body: '{"p_betrag":1234.56}' });
    await ticks();
    await vi.advanceTimersByTimeAsync(FEHLER_TAKT_MS);
    const s = JSON.stringify(sendungen);
    // N1 (13.12, demande de Z1 : le compteur garde le message des refus, sans donnée personnelle) : « darf » est un mot
    // du code (liste blanche src/lib/fehlerWortschatz.js) et part désormais ; aucune donnée personnelle ni valeur ne part.
    for (const w of ["Anna", "Arndt", "Bernd", "99.99", "1234", "lohnsaetze", "Hallo"]) expect(s).not.toContain(w);
    expect(sendungen[0]).toEqual([{ ziel: "kv:chat:konv", sqlstate: "P0001", k: 1, m: "… darf nicht" }, { ziel: "rpc:lohn_freigeben", sqlstate: "P0001", k: 1, m: "… darf nicht" }]);
  });
});

describe("④ pas de boucle", () => {
  it("l'envoi du compteur passe par le même fetch, échoue (57014) : il ne se compte pas, rien ne repart", async () => {
    fehlerZaehlerSetzen("an");
    const inner = vi.fn(async () => fehlerAntwort("57014", 500));
    const f = fehlerZaehlerFetch(inner);
    fehlerZaehlerSenderSetzen(async (e) => {
      sendungen.push(e);
      const r = await f(BASIS + "rpc/client_fehler_zaehlen", { method: "POST", body: JSON.stringify({ p_eintraege: e }) });
      if (!r.ok) { const x = new Error("57014"); x.code = "57014"; throw x; }
    });
    await f(BASIS + "rpc/schwer", { method: "POST" });
    await ticks();
    await vi.advanceTimersByTimeAsync(FEHLER_TAKT_MS);
    await ticks();
    expect(sendungen).toHaveLength(1);
    expect(fehlerZaehlerOffen()).toEqual([]);   // le refus de l'envoi n'est pas retenu
    await vi.advanceTimersByTimeAsync(10 * FEHLER_TAKT_MS);
    expect(sendungen).toHaveLength(1);           // le lot perdu n'est jamais rejoué
    expect(vi.getTimerCount()).toBe(0);
  });
  it("trois échecs de suite → muet jusqu'au rechargement ; une porte absente → muet tout de suite", async () => {
    fehlerZaehlerSetzen("an");
    fehlerZaehlerSenderSetzen(async (e) => { sendungen.push(e); throw new Error("Failed to fetch"); });
    for (let i = 0; i < 3; i++) { fehlerMerken("rpc:x", "42501"); await vi.advanceTimersByTimeAsync(FEHLER_TAKT_MS); }
    expect(sendungen).toHaveLength(3);
    expect(fehlerZaehlerAn()).toBe(false);
    fehlerMerken("rpc:x", "42501");
    const p = Promise.resolve(fehlerAntwort("42501"));
    expect(fehlerZaehlerFetch(() => p)(BASIS + "rpc/x")).toBe(p);   // muet = passe tel quel
    await vi.advanceTimersByTimeAsync(5 * FEHLER_TAKT_MS);
    expect(sendungen).toHaveLength(3);

    fehlerZaehlerZuruecksetzen(); sendungen = []; fehlerZaehlerSetzen("an");
    fehlerZaehlerSenderSetzen(async (e) => { sendungen.push(e); const x = new Error("Could not find the function"); x.code = "PGRST202"; throw x; });
    fehlerMerken("rpc:x", "42501");
    await vi.advanceTimersByTimeAsync(FEHLER_TAKT_MS);
    expect(fehlerZaehlerAn()).toBe(false);
  });
  it("un envoi qui jette tout de suite, ou sans envoi posé : rien ne casse", async () => {
    fehlerZaehlerSetzen("an");
    fehlerZaehlerSenderSetzen(() => { throw new Error("boum"); });
    fehlerMerken("rpc:x", "42501");
    await expect(vi.advanceTimersByTimeAsync(FEHLER_TAKT_MS)).resolves.not.toThrow();
    fehlerZaehlerSenderSetzen(null);
    fehlerMerken("rpc:x", "42501");
    await expect(vi.advanceTimersByTimeAsync(FEHLER_TAKT_MS)).resolves.not.toThrow();
    expect(fehlerZaehlerOffen()).toEqual([]);
  });
  it("la requête de l'appelant garde sa réponse et son erreur, à l'identique", async () => {
    fehlerZaehlerSetzen("an");
    const r0 = fehlerAntwort("42501", 403);
    expect(await fehlerZaehlerFetch(async () => r0)(BASIS + "rpc/x")).toBe(r0);
    expect(await r0.json()).toMatchObject({ code: "42501" });   // le corps reste lisible (le compteur lit une copie)
    const e0 = new TypeError("Failed to fetch");
    await expect(fehlerZaehlerFetch(async () => { throw e0; })(BASIS + "rpc/x")).rejects.toBe(e0);
  });
});

describe("⑤ ce qui est compté, ce qui ne l'est pas", () => {
  it("timeout_client (borne de lecture) et netz ; abandon volontaire, hors ligne, 401, PGRST*, 2xx : rien", async () => {
    fehlerZaehlerSetzen("an");
    const frist = Object.assign(new Error("Lesefrist: state:dossiers"), { frist: true, status: 408 });
    await fehlerZaehlerFetch(async () => { throw frist; })(BASIS + "app_state?key=eq.state%3Adossiers").catch(() => {});
    const ab = new AbortController(); ab.abort(frist);
    await fehlerZaehlerFetch(async () => { throw new DOMException("aborted", "AbortError"); })(BASIS + "rpc/a", { signal: ab.signal }).catch(() => {});
    await fehlerZaehlerFetch(async () => { throw new TypeError("Failed to fetch"); })(BASIS + "rpc/b").catch(() => {});
    await fehlerZaehlerFetch(async () => { throw new DOMException("aborted", "AbortError"); })(BASIS + "rpc/c").catch(() => {});
    onLine(false);
    await fehlerZaehlerFetch(async () => { throw new TypeError("Failed to fetch"); })(BASIS + "rpc/d").catch(() => {});
    onLine(true);
    await fehlerZaehlerFetch(async () => fehlerAntwort("42501", 401))(BASIS + "rpc/e");
    await fehlerZaehlerFetch(async () => fehlerAntwort("PGRST202", 404))(BASIS + "rpc/f");
    await fehlerZaehlerFetch(async () => antwort(200, { ok: false, grund: "kollision" }))(BASIS + "rpc/g");
    await fehlerZaehlerFetch(async () => new Response("<html>502</html>", { status: 502 }))(BASIS + "rpc/h");
    await fehlerZaehlerFetch(async () => fehlerAntwort("PT409", 409))(BASIS + "rpc/i");
    await ticks();
    expect(fehlerZaehlerOffen()).toEqual([
      { ziel: "kv:state:dossiers", sqlstate: "timeout_client", n: 1 },
      { ziel: "rpc:a", sqlstate: "timeout_client", n: 1 },
      { ziel: "rpc:b", sqlstate: "netz", n: 1 },
      { ziel: "rpc:i", sqlstate: "PT409", n: 1 },
    ]);
  });
  it("hors ligne, l'envoi attend ; revenu en ligne, il part", async () => {
    fehlerZaehlerSetzen("an");
    fehlerMerken("rpc:x", "57014");
    onLine(false);
    await vi.advanceTimersByTimeAsync(3 * FEHLER_TAKT_MS);
    expect(sendungen).toEqual([]);
    onLine(true);
    await vi.advanceTimersByTimeAsync(FEHLER_TAKT_MS);
    expect(sendungen).toEqual([[{ ziel: "rpc:x", sqlstate: "57014", k: 1 }]]);
  });
});

describe("⑥ câblage", () => {
  it("backendFlag.konfigSetzen pose l'interrupteur à chaque carte lue", async () => {
    const bf = await import("../../data/backendFlag.js");
    bf._readFromFuerBank({ [FEHLER_ZAEHLER_SCHALTER]: "an" });
    expect(fehlerZaehlerAn()).toBe(true);
    bf._readFromFuerBank({});
    expect(fehlerZaehlerAn()).toBe(false);
    bf._readFromFuerBank(null);
    expect(fehlerZaehlerAn()).toBe(false);
  });
  it("supabase.js enveloppe le fetch du client et envoie par rpc client_fehler_zaehlen", () => {
    const s = readFileSync("src/supabase.js", "utf8");
    expect(s).toMatch(/global: \{ fetch: fehlerZaehlerFetch\(frischeFetch\(/);
    expect(s).toMatch(/fehlerZaehlerSenderSetzen\(async \(eintraege\) => \{\n\s+const \{ data, error, status \} = await supabase\.rpc\("client_fehler_zaehlen", \{ p_eintraege: eintraege \}\);/);
  });
});
