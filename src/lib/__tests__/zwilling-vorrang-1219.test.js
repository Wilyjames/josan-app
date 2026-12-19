// ============================================================
//  perf:zwilling_vorrang_1219 — banc de la file (V2-MZ, 19.12.2026). Un FAUX réseau, déterministe : un hôte à 6 connexions
//  (HTTP/1.1, comme le banc de P) ou sans limite (HTTP/2), chaque réponse 600 ms (≈ Fast 3G), horloge simulée.
//  La scène de P : la vague du démarrage (60 lectures) part à t=0 ; « Mein digitaler Zwilling » demande sa lecture à t=300.
//  AUS : le fetch d'hier, tel quel (même objet rendu, même appel, synchrone) ; la lecture de l'écran finit APRÈS la vague.
//  AN  : elle part tout de suite et finit au premier tour (≤ 2 × 600 ms) ; la vague reste entière, dans l'ordre d'arrivée.
//  Garde-fous : annulation pendant l'attente, place rendue après la frist, hors Supabase intact, auth prioritaire.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { vorrangFetch, istVorrang, grenzeAusLeistung, vorrangInstallieren, VORRANG_SCHALTER } from "../vorrang1219.js";
import { schalterLeserSetzen } from "../schalterKarte.js";

const H = "https://faux.supabase.co";
const LESEN = (i) => `${H}/rest/v1/app_state?select=key,value&key=eq.k${i}`;
const MZ = `${H}/rest/v1/rpc/tagesbericht_mein_zwilling_lesen`;
const LAT = 600;

/** Le faux réseau : `sockets` connexions (Infinity = HTTP/2), une réponse après LAT ms ; journal { url, start, ende }. */
function netz(sockets = 6) {
  const journal = []; let frei = sockets; const file = [];
  const los = () => { while (frei > 0 && file.length) { frei -= 1; const j = file.shift(); j.start = Date.now(); setTimeout(() => { j.ende = Date.now(); frei += 1; j.ok(new Response("[]")); los(); }, LAT); } };
  const f = vi.fn((u) => new Promise((ok) => { const j = { url: String(u), ok, start: null, ende: null }; journal.push(j); file.push(j); los(); }));
  return { f, journal };
}
const szene = async (holen, n = 60) => {
  const welle = Array.from({ length: n }, (_, i) => holen(LESEN(i)));
  await vi.advanceTimersByTimeAsync(300);
  const mz = holen(MZ, { method: "POST" });
  let mzEnde = null; mz.then(() => { mzEnde = Date.now(); });
  await vi.advanceTimersByTimeAsync(60 * LAT);
  await Promise.all([...welle, mz]);
  return { mzEnde: mzEnde - T0, welleEnde: null };
};
let T0;
beforeEach(() => { vi.useFakeTimers(); T0 = Date.now(); });
afterEach(() => { vi.useRealTimers(); schalterLeserSetzen(null); });

describe("perf:zwilling_vorrang_1219 · la lecture de Mein Zwilling devant la vague", () => {
  it("la clé : seul « an » allume (carte absente, « aus », « AUS », « », true → AUS)", () => {
    const { f } = netz();
    for (const w of [undefined, "aus", "AUS", "", true]) {
      schalterLeserSetzen(() => (w === undefined ? {} : { [VORRANG_SCHALTER]: w }));
      const h = vorrangFetch(f);
      const p = h(LESEN(1)); expect(f).toHaveBeenLastCalledWith(LESEN(1), undefined); expect(p).toBeInstanceOf(Promise);
    }
  });

  it("AUS : le fetch d'hier — chaque appel part aussitôt, mêmes arguments, MÊME objet rendu ; l'écran finit après la vague", async () => {
    const { f, journal } = netz(6);
    const h = vorrangFetch(f, { an: () => false });
    const o = { method: "POST", headers: { a: "1" } };
    const p0 = f.mock.results.length; const r = h(MZ, o);
    expect(f).toHaveBeenCalledTimes(p0 + 1); expect(f.mock.calls.at(-1)[0]).toBe(MZ); expect(f.mock.calls.at(-1)[1]).toBe(o);
    expect(r).toBe(f.mock.results.at(-1).value);
    await vi.advanceTimersByTimeAsync(LAT); await r;
    journal.length = 0;
    const t0 = Date.now(); T0 = t0;
    const { mzEnde } = await szene(h);
    expect(mzEnde).toBeGreaterThanOrEqual(10 * LAT);   // 61 lectures, 6 connexions : derrière 10 tours de vague
  });

  it("AN (HTTP/1.1, 6 connexions) : la lecture de l'écran finit au 1er tour libre (≤ 1200 ms) ; la vague entière, dans l'ordre", async () => {
    const { f, journal } = netz(6);
    const h = vorrangFetch(f, { an: () => true, grenze: 6 });
    const { mzEnde } = await szene(h);
    expect(mzEnde).toBeLessThanOrEqual(2 * LAT);
    const welle = journal.filter((j) => !istVorrang(j.url));
    expect(welle).toHaveLength(60);
    expect(welle.map((j) => j.url)).toEqual(Array.from({ length: 60 }, (_, i) => LESEN(i)));   // ordre d'arrivée gardé
    expect(welle.every((j) => j.ende != null)).toBe(true);
  });

  it("AN : la vague n'est pas plus lente qu'en AUS (HTTP/1.1) — même fin à un tour près", async () => {
    const aus = netz(6); const ha = vorrangFetch(aus.f, { an: () => false });
    const ps = Array.from({ length: 60 }, (_, i) => ha(LESEN(i))); await vi.advanceTimersByTimeAsync(60 * LAT); await Promise.all(ps);
    const finAus = Math.max(...aus.journal.map((j) => j.ende)) - T0;
    T0 = Date.now();
    const an = netz(6); const hn = vorrangFetch(an.f, { an: () => true, grenze: 6 });
    const qs = Array.from({ length: 60 }, (_, i) => hn(LESEN(i))); await vi.advanceTimersByTimeAsync(60 * LAT); await Promise.all(qs);
    const finAn = Math.max(...an.journal.map((j) => j.ende)) - T0;
    expect(finAn).toBeLessThanOrEqual(finAus + LAT);
  });

  it("AN (HTTP/2, sans limite d'hôte) : la file passe à 12 en vol, l'écran finit au 1er tour", async () => {
    const { f } = netz(Infinity);
    const h = vorrangFetch(f, { an: () => true, grenze: 12 });
    const { mzEnde } = await szene(h);
    expect(mzEnde).toBeLessThanOrEqual(LAT + 300);
  });

  it("garde-fou : une lecture annulée pendant l'attente sort de la file (AbortError), n'est jamais envoyée", async () => {
    const { f, journal } = netz(6);
    const h = vorrangFetch(f, { an: () => true, grenze: 6 });
    const vorne = Array.from({ length: 6 }, (_, i) => h(LESEN(i)));
    const ac = new AbortController(); const wartend = h(LESEN(99), { signal: ac.signal });
    ac.abort();
    await expect(wartend).rejects.toMatchObject({ name: "AbortError" });
    await vi.advanceTimersByTimeAsync(2 * LAT); await Promise.all(vorne);
    expect(journal.some((j) => j.url === LESEN(99))).toBe(false);
  });

  it("garde-fou : une réponse qui ne vient jamais rend sa place après la frist", async () => {
    const haengt = vi.fn((u) => (String(u).includes("k0") ? new Promise(() => {}) : Promise.resolve(new Response("[]"))));
    const h = vorrangFetch(haengt, { an: () => true, grenze: 1, frist: 1000 });
    h(LESEN(0)); const zweite = h(LESEN(1));
    await vi.advanceTimersByTimeAsync(999); expect(haengt).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(2); expect(haengt).toHaveBeenCalledTimes(2); await zweite;
  });

  it("hors Supabase : intact (aucune file) ; auth et lectures de Mein Zwilling : prioritaires", async () => {
    const { f } = netz(6);
    const h = vorrangFetch(f, { an: () => true, grenze: 1 });
    h(LESEN(0)); h(LESEN(1));                                        // la 2e attend
    expect(f).toHaveBeenCalledTimes(1);
    h("https://andere.example/x.pdf"); expect(f).toHaveBeenCalledTimes(2);
    h(`${H}/auth/v1/token?grant_type=refresh_token`, { method: "POST" }); expect(f).toHaveBeenCalledTimes(3);
    for (const r of ["tagesbericht_mein_zwilling_lesen", "zwilling_mein_zwilling_profil_lesen", "zwilling_mein_zwilling_spiegeln"]) expect(istVorrang(`${H}/rest/v1/rpc/${r}`)).toBe(true);
    expect(istVorrang(`${H}/rest/v1/rpc/tagesbericht_mein_zwilling_lesen_alt`)).toBe(false);
    await vi.advanceTimersByTimeAsync(10 * LAT);
  });

  it("grenzeAusLeistung : 6 sans preuve ; 12 dès qu'une ressource de l'hôte est venue en h2/h3", () => {
    expect(grenzeAusLeistung(null)).toBe(6);
    expect(grenzeAusLeistung({ getEntriesByType: () => [{ name: `${H}/rest/v1/x`, nextHopProtocol: "http/1.1" }] })).toBe(6);
    expect(grenzeAusLeistung({ getEntriesByType: () => [{ name: `${H}/rest/v1/x`, nextHopProtocol: "h2" }] })).toBe(12);
    expect(grenzeAusLeistung({ getEntriesByType: () => [{ name: "https://cdn.example/a.js", nextHopProtocol: "h3" }] })).toBe(6);
  });

  it("installation : une seule fois ; AUS → l'original reçoit l'appel tel quel", () => {
    const orig = vi.fn(() => "r"); const ziel = { fetch: orig };
    schalterLeserSetzen(() => ({}));
    expect(vorrangInstallieren(ziel)).toBe(true); expect(vorrangInstallieren(ziel)).toBe(false);
    expect(ziel.fetch(LESEN(1), { a: 1 })).toBe("r"); expect(orig).toHaveBeenCalledWith(LESEN(1), { a: 1 });
  });
});
