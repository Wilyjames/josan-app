// ============================================================
//  C2-VITESSE-SERVEUR (22.12.2026, compte 2) · 20261222122000_perf_zwilling_regler_lesen_1222 (PGlite, arbre entier,
//  carte de clés de la prod, monde grossi : scripts/c2-vitesse/gross.mjs).
//   ① zwilling_autonomie_stufen_1222() = zwilling_autonomie_stufen(), ligne à ligne (1 535 lignes), et
//      clé perf:zwilling_regler_lesen_1222 AN = AUS à l'octet (zwilling_regler_lesen, Chefin ET un compte Büro hors
//      Leitung) sur 8 cartes de clés (autopilote, Stufe 5, eigene, Stopp-Deckel, profile_sicht) × 3 jeux de données
//      (monde grossi ; niveaux posés et Selbstständigkeit à 1 ; ancres Stufe 5 sur des lignes paie / Geld / sans module,
//      profils vides, nuls et « cockpit ») ;
//   ② clé AN plus rapide (médiane de 5 ; chiffres dans C2_VITESSE_MESSUNG si posée) ;
//   ③ migration rejouée ; l'inverse rend zwilling_regler_lesen de 20261217200000 au caractère et retire les 3 fonctions
//      neuves ; zwilling_autonomie_stufen (20261219670000) n'est jamais touchée.
//  DONNÉES INVENTÉES (comptes de banc _welt.js ; gross.mjs). Lancer en UTC et en Europe/Berlin.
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
  "zwilling:regler_1213": "an", "tagesbericht:ablauf": "an", "tagesbericht:modul": "an" };
const J = (x) => JSON.stringify(x);
const NEU = "perf:zwilling_regler_lesen_1222";
const MIG = "supabase/migrations/20261222122000_perf_zwilling_regler_lesen_1222.sql";
const INV = "supabase/rollback/20261222122000_perf_zwilling_regler_lesen_1222_inverse.sql";
const KARTEN = {
  prod: {},
  ohne_autopilot: { "zwilling:autopilot_1214": "aus" },
  stufe5_an: { "zwilling:stufe5_1213": "an" },
  stufe5_aus: { "zwilling:stufe5_1213": "aus" },
  eigene_deckel: { "fix:selbst_eigene_1219": "an", "fix:selbst_stopp_deckel_1219": "an", "zwilling:stufe5_1213": "an" },
  ohne_eigene_deckel: { "fix:selbst_eigene_1219": "aus", "fix:selbst_stopp_deckel_1219": "aus" },
  profile_sicht_aus: { "fix:profile_sicht_1216": "aus" },
  profile_sicht_an: { "fix:profile_sicht_1216": "an", "zwilling:autopilot_1214": "aus", "zwilling:stufe5_1213": "an" },
};
const KONTO = ["chefin", "einsatzleiter"];
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const karte = (o) => q(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [J({ ...PROD, ...o })]);
const lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8"));
const lesen = async (konto = "chefin") => {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[konto].sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const t0 = performance.now(); const r = (await q("select public.zwilling_regler_lesen()::text r"))[0].r; const ms = performance.now() - t0;
    await W.exec("commit"); return { r, ms };
  } catch (e) { await W.exec("rollback"); return { r: `fehler ${e.code} ${e.message}`, ms: null }; }
};
const stufenGleich = async (tag) => {
  const [r] = await q(`select (select count(*)::int from public.zwilling_autonomie_stufen()) n,
    (select count(*)::int from (select * from public.zwilling_autonomie_stufen() except all select * from public.zwilling_autonomie_stufen_1222()) a) d1,
    (select count(*)::int from (select * from public.zwilling_autonomie_stufen_1222() except all select * from public.zwilling_autonomie_stufen()) b) d2`);
  expect(r.n, tag).toBeGreaterThan(1000);
  expect([r.d1, r.d2], tag).toEqual([0, 0]);
};
const vergleich = async (tag) => {
  const out = {};
  for (const [name, o] of Object.entries(KARTEN)) {
    await karte({ ...o, [NEU]: "aus" });
    await stufenGleich(`${tag}/${name}`);
    for (const k of KONTO) {
      await karte({ ...o, [NEU]: "aus" }); const aus = (await lesen(k)).r;
      await karte({ ...o, [NEU]: "an" }); const an = (await lesen(k)).r;
      expect(an, `${tag}/${name}/${k}`).toBe(aus);
      out[`${name}/${k}`] = aus;
    }
  }
  expect(out["prod/chefin"], tag).not.toMatch(/^fehler/);
  expect(out["prod/einsatzleiter"], tag).not.toMatch(/^fehler/);
  expect(JSON.parse(out["profile_sicht_an/einsatzleiter"]).darf_autonomie, tag).toBe(false);
  expect(JSON.parse(out["prod/chefin"]).matrix.length, tag).toBeGreaterThan(5);
  expect(new Set(Object.values(out)).size, tag).toBeGreaterThan(2);   // les cartes et les comptes changent bien la réponse
  return out;
};

beforeAll(async () => {
  W = await weltAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [J(PROD)]);
  await weltGross(W, 1);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("perf:zwilling_regler_lesen_1222", () => {
  it("① AN = AUS à l'octet : 8 cartes × 2 comptes × 3 jeux ; zwilling_autonomie_stufen_1222 = zwilling_autonomie_stufen ligne à ligne", async () => {
    const s1 = await vergleich("monde");
    // jeu 2 : niveaux posés (0 à 5) sur 1 ligne sur 5, une Selbstständigkeit à 1 dans trois Bereiche (Stopp-Deckel)
    await q("insert into public.zwilling_autonomie (katalog_id, stufe) select id, abs(hashtext(id || 'j2')) % 6 from public.zwilling_katalog where abs(hashtext(id)) % 5 = 1 on conflict (katalog_id) do update set stufe = excluded.stufe").catch(async () =>
      q("insert into public.zwilling_autonomie (katalog_id, stufe) select id, 1 + abs(hashtext(id || 'j2')) % 4 from public.zwilling_katalog where abs(hashtext(id)) % 5 = 1 on conflict (katalog_id) do update set stufe = excluded.stufe"));
    for (const [i, b] of ["planung", "geld", "projekte"].entries()) await q("insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) values ($1, 1, $2, 'Bank j2')", [b, 900 + i]);
    const s2 = await vergleich("niveaux");
    expect(s2["prod/chefin"]).not.toBe(s1["prod/chefin"]);
    // jeu 3 : ancres Stufe 5 (aufgabe_ueberfaellig, nachweis_laeuft_ab, nachtrag) sur des lignes variées (paie, Geld, autres),
    //         profils vides / nuls / « cockpit » sur quelques lignes
    const ids = (await q(`(select id from public.zwilling_katalog where modul = 'lohn' order by id limit 3)
      union all (select id from public.zwilling_katalog where domaene = 'geld' order by id limit 3)
      union all (select id from public.zwilling_katalog where coalesce(modul, '') <> 'lohn' and coalesce(domaene, '') <> 'geld' order by md5(id) limit 30)`)).map((z) => z.id);
    expect(ids.length).toBeGreaterThan(20);
    const EL = [["regel", "aufgabe_ueberfaellig"], ["regel", "nachweis_laeuft_ab"], ["modell", "nachtrag"]];
    for (const [i, id] of ids.entries()) await q("insert into public.zwilling_anker (katalog_id, art, element) values ($1, $2, $3)", [id, ...EL[i % 3]]).catch(() => null);
    await q("insert into public.zwilling_anker (katalog_id, art, element) values ($1, 'regel', 'lohn_ist_abweichung')", [ids[10]]).catch(() => null);
    await q("update public.zwilling_katalog set profile = '{}'::text[] where id = $1", [ids[11]]).catch(() => null);
    await q("update public.zwilling_katalog set profile = array['cockpit']::text[] where id = $1", [ids[12]]).catch(() => null);
    await q("update public.zwilling_katalog set profile = array['mitarbeiter', 'sakra', 'chefin']::text[] where id = $1", [ids[13]]).catch(() => null);
    const s3 = await vergleich("stufe5_profile");
    expect(s3["stufe5_an/chefin"]).not.toBe(s2["stufe5_an/chefin"]);
  }, 900000);

  it("② clé AN plus rapide (zwilling_regler_lesen, Chefin, médiane de 5)", async () => {
    const zeit = async (o) => { await karte(o); await lesen(); const t = []; for (let i = 0; i < 5; i++) t.push((await lesen()).ms); return Math.round(t.sort((a, b) => a - b)[2]); };
    const m = { aus: await zeit({ [NEU]: "aus" }), an: await zeit({ [NEU]: "an" }), tz: process.env.TZ || "" };
    if (process.env.C2_VITESSE_MESSUNG) fs.writeFileSync(process.env.C2_VITESSE_MESSUNG, J(m));
    expect(m.an).toBeLessThan(m.aus);
  }, 900000);

  it("③ migration rejouée ; l'inverse rend zwilling_regler_lesen de 20261217200000 et retire les fonctions neuves", async () => {
    await W.exec(fs.readFileSync("supabase/rollback/20261224022300_regler_spur_und_stufe_1225_inverse.sql", "utf8"));   // 25.12. : 022300 lève l'ancien plafond de la paie dans ces deux lectures ; ici on juge le corps d'avant elle
    const corps = (f, name) => { const src = fs.readFileSync(f, "utf8"); const i = src.indexOf(`create or replace function public.${name}(`); const a = src.indexOf("$$", i) + 2; return src.slice(a, src.indexOf("$$", a)); };
    const prosrc = async (n) => (await q("select prosrc from pg_proc where proname = $1", [n]))[0]?.prosrc;
    const lesenAlt = corps("supabase/migrations/20261217200000_fix_profile_sicht.sql", "zwilling_regler_lesen");
    // le corps du 19.12, à la seule ligne d'aiguillage de P8 près (20261222125400, perf:zwilling_stufe5_1222)
    const stufen = async () => (await prosrc("zwilling_autonomie_stufen")).split("\n").filter((z) => z !== "  if public.perf_zwilling_stufe5_1222_an() then return query select * from public.zwilling_autonomie_stufen_1222(); return; end if;   -- C2-VITESSE-SERVEUR 1222").join("\n");
    const stufenAlt = corps("supabase/migrations/20261219670000_selbst_stopp_deckel_1219.sql", "zwilling_autonomie_stufen");
    expect(await stufen()).toBe(stufenAlt);
    // l'aiguillage : le corps d'hier + UNE ligne
    const ein = (await prosrc("zwilling_regler_lesen")).split("\n");
    expect(ein.filter((z) => /perf_zwilling_regler_lesen_1222_an/.test(z)).length).toBe(1);
    // 20261223661000 (droits du Planspiel) change ces seules questions de droit, nommées ici mot pour mot ; son propre banc les juge
    const RECHTE_661000 = [
      ["'darf_regeln', public.zwilling_regler_leitung(ich) is not null", "'darf_regeln', public.planspiel_wer(ich, 'planspiel.einstellen') is not null"],
      ["'darf_autonomie', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false)", "'darf_autonomie', not public.planspiel_tief_zu(ich)"],
    ];
    let heute = lesenAlt; for (const [davor, danach] of RECHTE_661000) { expect(heute.split(davor).length - 1, davor).toBe(1); heute = heute.replace(davor, () => danach); }
    expect(ein.filter((z) => !/perf_zwilling_regler_lesen_1222_an/.test(z)).join("\n")).toBe(heute);
    for (let i = 0; i < 2; i++) await W.exec(lies(MIG));
    await karte({ [NEU]: "an" }); expect((await lesen()).r).not.toMatch(/^fehler/);
    for (let i = 0; i < 2; i++) await W.exec(lies(INV));
    expect(await prosrc("zwilling_regler_lesen")).toBe(lesenAlt);
    expect(await stufen()).toBe(stufenAlt);
    expect((await q("select count(*)::int n from pg_proc where proname in ('perf_zwilling_regler_lesen_1222_an', 'zwilling_regler_lesen_1222', 'zwilling_autonomie_stufen_1222')"))[0].n).toBe(0);
    expect((await lesen()).r).not.toMatch(/^fehler/);
    await W.exec(lies(MIG));
  }, 900000);
});
