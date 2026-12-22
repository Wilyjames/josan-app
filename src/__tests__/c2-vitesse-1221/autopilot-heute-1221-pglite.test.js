// ============================================================
//  C2-VITESSE P6 (22.12.2026, compte 2) · 20261222120000_perf_autopilot_heute_1221 (PGlite, arbre entier, carte de clés de la prod).
//   ① clé perf:autopilot_heute_1221 AN = AUS, à l'octet : netz_automatik_heute (Chefin) et netz_autopilot_heute(jour de Berlin)
//      sur 8 cartes de clés (prod, autopilote aus, niveaux, protection élargie, testmodus, échelle « einspruch »…), avec des
//      propositions « starten » ET « beenden » ouvertes (les deux branches de la liste « mensch ») ;
//   ② la liste « mensch » n'est pas vide et porte plusieurs motifs (le banc compare bien quelque chose) ;
//   ③ clé AN plus rapide (médiane de 5 ; chiffres dans C2_VITESSE_MESSUNG si posée) ;
//   ④ migration rejouée ; l'inverse rend le corps de 20261215121500 au caractère et retire la garde.
//  DONNÉES INVENTÉES (comptes de banc _welt.js ; scripts/c2-vitesse/gross.mjs).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { weltGross } from "../../../scripts/c2-vitesse/gross.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const PROD = { ...JSON.parse(fs.readFileSync(path.join(HIER, "../guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8")),
  "zwilling:autopilot_1214": "an", "netz:vorschlaege_folgen_1202": "an", "tagesbericht:ablauf": "an", "tagesbericht:modul": "an" };
const J = (x) => JSON.stringify(x);
const NEU = "perf:autopilot_heute_1221";
const KARTEN = {
  prod: {},
  autopilot_aus: { "zwilling:autopilot_1214": "aus" },
  stufen_aus: { "netz:stufen_1201": "aus" },
  stufen_an: { "netz:stufen_1201": "an", "netz:motor_1201": "an" },
  schutz_erweitert: { "netz:schutz_erweitert_1202": "an", "netz:geld_stufe1_1204": "an" },
  testmodus: { "netz:testmodus_1201": "an", "netz:echtbetrieb_freigabe": "aus" },
  echt_alles: { "netz:echt_alles_1202": "an", "netz:echt_anwenden_1202": "an", "zwilling:alle_sinne_1213": "an" },
  ohne_chiffres: { "hotfix:chiffres_regler_1215": "aus", "hotfix:alt_weg_1217": "aus" },
};
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const karte = (o) => q(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [J({ ...PROD, ...o })]);
const als = async (sql) => {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const t0 = performance.now(); const r = (await q(sql))[0].r; const ms = performance.now() - t0;
    await W.exec("commit"); return { r, ms };
  } catch (e) { await W.exec("rollback"); return { r: `fehler ${e.code} ${e.message}`, ms: null }; }
};
const automatik = () => als("select public.netz_automatik_heute()::text r");
const TAG = "(current_date::timestamp at time zone 'Europe/Berlin')";
const direkt = async () => (await q(`select public.netz_autopilot_heute(${TAG}, ${TAG} + interval '1 day')::text r`))[0].r;

beforeAll(async () => {
  W = await weltAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [J(PROD)]);
  await weltGross(W, 1);
  // des propositions « beenden » ouvertes (→ « schliessen » au moteur), récentes et anciennes (la 2e branche de la liste « mensch »)
  const st = await q("select ablauf_id, nr from public.jumeau_katalog_1216 order by ablauf_id, nr limit 120");
  for (const [i, s] of st.entries()) await q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stand, erstellt_am)
    values ('beenden', $1, $2, 'bank', 'bank:b' || $4, 'offen', now() - ($3 || ' hours')::interval)`, [s.ablauf_id, s.nr, String((i * 7) % 60), String(i)]);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("perf:autopilot_heute_1221", () => {
  it("① AN = AUS à l'octet, 8 cartes : netz_automatik_heute (Chefin) et netz_autopilot_heute", async () => {
    for (const [name, o] of Object.entries(KARTEN)) {
      await karte({ ...o, [NEU]: "aus" }); const aus = (await automatik()).r; const dAus = await direkt();
      await karte({ ...o, [NEU]: "an" }); const an = (await automatik()).r; const dAn = await direkt();
      expect(aus, name).not.toMatch(/^fehler/);
      expect(an, name).toBe(aus);
      expect(dAn, `${name} direkt`).toBe(dAus);
    }
  }, 900000);
  it("② le banc compare quelque chose : « mensch » non vide, plusieurs motifs, des « beenden » ouverts", async () => {
    await karte({ [NEU]: "an" });
    const d = JSON.parse(await direkt());
    expect(d.mensch.length).toBeGreaterThan(20);
    expect(new Set(d.mensch.map((m) => m.grund)).size).toBeGreaterThan(1);
    expect((await q("select count(*)::int n from public.tagesbericht_netz_vorschlaege where stand = 'offen' and tun = 'beenden'"))[0].n).toBeGreaterThan(10);
    expect(Array.isArray(d.menschlich)).toBe(true);
  }, 900000);
  it("③ clé AN plus rapide (netz_automatik_heute, médiane de 5)", async () => {
    const zeit = async (o) => { await karte(o); await automatik(); const t = []; for (let i = 0; i < 5; i++) t.push((await automatik()).ms); return Math.round(t.sort((a, b) => a - b)[2]); };
    const m = { aus: await zeit({ [NEU]: "aus" }), an: await zeit({ [NEU]: "an" }) };
    if (process.env.C2_VITESSE_MESSUNG) fs.writeFileSync(process.env.C2_VITESSE_MESSUNG, J(m));
    expect(m.an).toBeLessThan(m.aus);
  }, 900000);
  it("④ migration rejouée ; l'inverse : corps de 20261215121500, garde retirée", async () => {
    const lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8"));
    for (let i = 0; i < 2; i++) await W.exec(lies("supabase/migrations/20261222120000_perf_autopilot_heute_1221.sql"));
    for (let i = 0; i < 2; i++) await W.exec(lies("supabase/rollback/20261222120000_perf_autopilot_heute_1221_inverse.sql"));
    const src = fs.readFileSync("supabase/migrations/20261215121500_chiffres_regler_autopilot_einmal.sql", "utf8");
    const i = src.indexOf("create or replace function public.netz_autopilot_heute("); const a = src.indexOf("$$", i) + 2;
    expect((await q("select prosrc from pg_proc where proname = 'netz_autopilot_heute'"))[0].prosrc).toBe(src.slice(a, src.indexOf("$$", a)));
    expect((await q("select count(*)::int n from pg_proc where proname = 'perf_autopilot_heute_1221_an'"))[0].n).toBe(0);
    await karte({}); expect((await automatik()).r).not.toMatch(/^fehler/);
  }, 900000);
});
