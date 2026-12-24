// 24.12.2026 (Z5-SERVER) — 20261224000200 dans le monde PGlite : ① qui lit, qui rend ; ② rien ne s'écrase, « introuvable » 30 jours ; ③ ce qui entre ;
// ④ posée par-dessus 20261224000100 (staging) ; inverse, re-aller.  LIEUX INVENTÉS.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, DROLES } from "../../__tests__/m2-s-droits/_welt.js";
import { kuerzen } from "../adressenServer1224.js";

const F = "20261224000200_adressen_gemeinsam_1224", lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
let W, nr = 0; const q = async (s, p) => (await W.query(s, p)).rows, K = () => (++nr).toString(16).padStart(64, "0");
const lesen = (wer, k) => als(W, wer, async () => (await q("select public.adressen_gemerkt_1224($1) r", [k]))[0].r);
const merken = (wer, k, d, j) => als(W, wer, async () => (await q("select public.adressen_merken_1224($1, $2, $3::jsonb) r", [k, d, JSON.stringify(j)]))[0].r);
const N = (lat = "49.5", lon = "8.4", land = "de") => [{ lat, lon, name: "Probe", address: { country_code: land, road: "Probeweg", postcode: "12345" } }];
beforeAll(async () => { W = await weltAufbauen(); }, 900000); afterAll(async () => { if (W) await W.close(); });

describe("20261224000200", () => {
  it("① tout compte actif lit ; le bureau rend, le Mitarbeiter non ; désactivé, sans profil, anonyme : rien ; la table est fermée à tous", async () => {
    const k = K(), rendu = {}; for (const w of [...DROLES, "ma", "inaktiv", "ohne", "anon"]) rendu[w] = await code(merken(w, K(), "nominatim", N()));
    const heute = {}; for (const w of DROLES) heute[w] = (await als(W, w, () => q("select public.app_state_schreibbar('geo:x') r")))[0].r ? "ok" : "42501";
    expect(rendu).toEqual({ ...heute, ma: "42501", inaktiv: "42501", ohne: "42501", anon: "42501" }); expect(rendu.chefin).toBe("ok");
    await merken("chefin", k, "nominatim", N()); for (const w of [...DROLES, "ma"]) expect(await lesen(w, k), w).toEqual(N()); for (const w of ["inaktiv", "ohne", "anon"]) expect(await code(lesen(w, k)), w).toBe("42501");
    for (const w of ["chefin", "ma"]) for (const s of ["select * from public.adressen_antwort_1224", "delete from public.adressen_antwort_1224", "select public.adressen_form_1224('osrm', '{}')"]) expect(await code(als(W, w, () => W.query(s))), s).toBe("42501");
  });
  it("② une réponse gardée ne s'écrase pas ; « introuvable » tient 30 jours, puis se remplace", async () => {
    const a = K(), b = K(), alt = (k, t) => q(`update public.adressen_antwort_1224 set am = now() - interval '${t} days' where schluessel = $1`, [k]);
    expect(await merken("chefin", a, "nominatim", N())).toBe(true); await alt(a, 400); expect(await merken("chefin", a, "nominatim", [])).toBe(false); expect(await merken("chefin", a, "nominatim", N("50.1"))).toBe(false); expect(await lesen("ma", a)).toEqual(N());
    expect(await merken("chefin", b, "photon", { features: [] })).toBe(true); expect(await lesen("ma", b)).toEqual({ features: [] }); await alt(b, 29); expect(await merken("chefin", b, "nominatim", N())).toBe(false);
    await alt(b, 31); expect(await lesen("ma", b)).toBeNull(); expect(await merken("chefin", b, "nominatim", N())).toBe(true); expect(await lesen("ma", b)).toEqual(N());
  });
  it("③ seulement la forme du service et un point en Allemagne ; un champ de trop tombe", async () => {
    const O = (lon, lat, cc = "DE") => ({ features: [{ geometry: { coordinates: [lon, lat] }, properties: { countrycode: cc, city: "Musterstadt", geheim: "x" } }], geheim: "x" }), nein = { nominatim: [N("48.85", "2.35"), N("49.5", "8.4", "fr"), N("x"), [{ lat: "49.5" }], [1], "x", null], photon: [O(2.35, 48.85), O(8.4, 49.5, "CH"), {}, []], osrm: [{}, { routes: [{ distance: -1 }] }, { routes: [{ distance: 9e6 }] }, { routes: [{ distance: "12" }] }], google: [[]] };
    for (const [d, l] of Object.entries(nein)) for (const j of l) expect(await code(merken("chefin", K(), d, j)), d + JSON.stringify(j)).toBe("22023");
    const p = K(); await merken("chefin", p, "photon", O(8.4, 49.5)); expect(await lesen("chefin", p)).toEqual({ features: [{ geometry: { coordinates: [8.4, 49.5] }, properties: { countrycode: "DE", city: "Musterstadt" } }] });
    const r = K(); await merken("chefin", r, "osrm", { routes: [{ distance: 12340.5, geometry: "x" }] }); expect(await lesen("chefin", r)).toEqual({ routes: [{ distance: 12340.5 }] });
    expect(await code(merken("chefin", "kurz", "osrm", { routes: [] }))).toBe("22023"); expect(await code(merken("chefin", K(), "nominatim", [{ ...N()[0], x: "y".repeat(9000).split("").map((c, i) => c + i).join("") }]))).toBe("22023");
  });
  it("③ b ce que l'app rend est ce que la base garde, au champ près", async () => {
    for (const [d, j] of [["nominatim", N()], ["nominatim", [{ lat: "49.5", lon: "8.4" }]], ["nominatim", N()[0]], ["nominatim", []], ["nominatim", { error: "Unable to geocode" }], ["photon", { features: [{ geometry: { coordinates: [8.4, 49.5] }, properties: { countrycode: "DE", city: "Musterstadt" } }] }], ["osrm", { code: "Ok", routes: [{ distance: 12 }] }], ["osrm", { code: "Ok", routes: [] }]]) {
      const k = K(), g = kuerzen(d, j); expect(await merken("chefin", k, d, g)).toBe(true); expect(await lesen("chefin", k)).toEqual(g); }
  });
  it("④ inverse, puis par-dessus l'ancienne du staging, deux fois ; il ne reste rien d'elle", async () => {
    await W.exec(lies(`supabase/rollback/${F}_inverse.sql`)); expect((await q("select to_regclass('public.adressen_antwort_1224') r"))[0].r).toBeNull();
    await W.exec("create table public.adressen_reihe_1224 (dienst text primary key); create table public.adressen_konto_1224 (konto uuid); create function public.adressen_gemerkt_1224(p_schluessel text) returns jsonb language sql stable security definer set search_path = '' as $$ select null::jsonb $$; create function public.adressen_merken_1224(p_schluessel text, p_daten jsonb, p_leer boolean) returns void language sql as $$ $$; create function public.adressen_reihe_nehmen_1224(p_konto uuid, p_dienst text) returns integer language sql as $$ select 0 $$;");
    for (let i = 0; i < 2; i++) await W.exec(lies(`supabase/migrations/${F}.sql`));
    expect(await q("select proname || '/' || pronargs r from pg_proc where proname like 'adressen%1224' order by 1")).toEqual([{ r: "adressen_form_1224/2" }, { r: "adressen_gemerkt_1224/1" }, { r: "adressen_merken_1224/3" }]);
    expect(await q("select relname r from pg_class where relkind = 'r' and relname like 'adressen%1224'")).toEqual([{ r: "adressen_antwort_1224" }]); const k = K(); await merken("chefin", k, "osrm", { routes: [] }); expect(await lesen("ma", k)).toEqual({ routes: [] });
  });
});
