// ============================================================
//  C2-VITESSE (22.12.2026, compte 2) · 20261222100000_perf_zwilling_satz_1221 (PGlite, arbre entier, carte de clés de la prod).
//   ① clé perf:zwilling_satz_1221 AN = AUS, à l'octet : zwilling_selbststaendigkeit_lesen et zwilling_autonomie_einheitlich,
//      sur 8 cartes (autopilote, Stufe 5, Schutz-Regler, eigene, Stopp-Deckel AN/AUS) et un monde grossi (Abläufe de la
//      fixture, Stufen du Netz, Stufen posées, Selbstständigkeit par Bereich, un réglage Schutz non standard) ;
//      zwilling_katalog_satz_1221() = zwilling_selbst_bereich / zwilling_autonomie_grenze / zwilling_netz_stufe, ligne par ligne ;
//   ② clé AN : moins de temps (médiane de 5 ; chiffres dans C2_VITESSE_MESSUNG si posée) ;
//   ③ l'inverse remet les corps d'hier (au caractère) et retire les trois fonctions neuves.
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
  "zwilling:einheitlich_ensemble_1217": "an", "zwilling:regler_schnell_1216": "an", "fix:selbst_recht_1219": "an" };
const J = (x) => JSON.stringify(x);
const NEU = "perf:zwilling_satz_1221";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const rpc = async (name) => {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const t0 = performance.now(); const r = (await q(`select public.${name}()::text r`))[0].r; const ms = performance.now() - t0;
    await W.exec("commit"); return { r, ms };
  } catch (e) { await W.exec("rollback"); return { r: `fehler ${e.code} ${e.message}`, ms: null }; }
};
const karte = (o) => q(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [J({ ...PROD, ...o })]);
const KARTEN = {
  prod: {},
  ohne_autopilot: { "zwilling:autopilot_1214": "aus" },
  ohne_stufe5: { "zwilling:stufe5_1213": "aus" },
  schutz: { "concept:vernetzung_1217": "an", "vernetzung:schutz_regler_1217": "an" },
  eigene_deckel: { "fix:selbst_eigene_1219": "an", "fix:selbst_stopp_deckel_1219": "an" },
  ohne_ensemble: { "zwilling:einheitlich_ensemble_1217": "aus" },
  ohne_schnell: { "zwilling:einheitlich_ensemble_1217": "aus", "zwilling:regler_schnell_1216": "aus" },
  ohne_deckel: { "fix:autonomie_ohne_deckel_1221": "an" },   // P2 : AN en prod depuis le 21.12 (20261221950000)
  ohne_deckel_ohne_autopilot_s5: { "fix:autonomie_ohne_deckel_1221": "an", "zwilling:stufe5_1213": "aus", "zwilling:autopilot_1214": "aus" },
  alles: { "concept:vernetzung_1217": "an", "vernetzung:schutz_regler_1217": "an", "fix:selbst_eigene_1219": "an", "fix:selbst_stopp_deckel_1219": "an", "zwilling:eingestellt_real_1221": "an", "fix:autonomie_ohne_deckel_1221": "an" },
};
const RPCS = ["zwilling_selbststaendigkeit_lesen", "zwilling_autonomie_einheitlich"];

beforeAll(async () => {
  W = await weltAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [J(PROD)]);
  await weltGross(W, 1);
  await q(`insert into public.zwilling_schutz_regler (id, art, standard, wert, quelle) values ('V3.zeile.geld', 'stufe', '3', '2', 'bank') on conflict (id) do update set wert = excluded.wert`).catch(() => null);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("perf:zwilling_satz_1221", () => {
  it("① même sortie à l'octet, 10 cartes ; le satz = les trois fonctions ligne par ligne", async () => {
    for (const [name, o] of Object.entries(KARTEN)) {
      await karte({ ...o, [NEU]: "aus" });
      const aus = {}; for (const r of RPCS) aus[r] = (await rpc(r)).r;
      await karte({ ...o, [NEU]: "an" });
      for (const r of RPCS) {
        const an = (await rpc(r)).r;
        if (!(o["zwilling:autopilot_1214"] === "aus" && r === "zwilling_selbststaendigkeit_lesen")) expect(aus[r], `${name} ${r}`).not.toMatch(/^fehler/);   // sans autopilote : 55000 des deux côtés
        expect(an, `${name} ${r}`).toBe(aus[r]);
      }
      const diff = await q(`select count(*)::int n from public.zwilling_katalog k join public.zwilling_katalog_satz_1221() s on s.id = k.id
        where s.bereich is distinct from public.zwilling_selbst_bereich(k.id) or s.grenze is distinct from public.zwilling_autonomie_grenze(k.id)
           or s.netz is distinct from public.zwilling_netz_stufe(k.id)`);
      expect(diff[0].n, name).toBe(0);
    }
    const z = JSON.parse((await rpc("zwilling_autonomie_einheitlich")).r).zeilen;
    expect(z.length).toBe(1535);
    expect(z.some((x) => x.quelle === "netz") && z.some((x) => x.quelle === "leitung")).toBe(true);
  }, 900000);
  it("② clé AN plus rapide (médiane de 5)", async () => {
    const zeit = async (o, r) => { await karte(o); const t = []; for (let i = 0; i < 5; i++) t.push((await rpc(r)).ms); return Math.round(t.sort((a, b) => a - b)[2]); };
    const m = {};
    for (const r of RPCS) m[r] = { aus: await zeit({ [NEU]: "aus" }, r), an: await zeit({ [NEU]: "an" }, r) };
    if (process.env.C2_VITESSE_MESSUNG) fs.writeFileSync(process.env.C2_VITESSE_MESSUNG, J(m));
    for (const r of RPCS) expect(m[r].an, r).toBeLessThan(m[r].aus);
  }, 900000);
  it("④ 20261221950000 (ohne_deckel) : pose rejouée sans erreur, grenze sans plafond sous la clé ; inverse rejoué, corps d'avant", async () => {
    const lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8"));
    const lohn = (await q("select k.id from public.zwilling_katalog k where k.modul = 'lohn' limit 1"))[0].id;
    const grenze = async () => (await q("select public.zwilling_autonomie_grenze($1) g", [lohn]))[0].g;
    await karte({ "fix:autonomie_ohne_deckel_1221": "an" });
    await W.exec(lies("supabase/migrations/20261221950000_autonomie_ohne_deckel_1221.sql"));   // déjà posée par le monde : 2e passage
    expect(await grenze()).toBeGreaterThanOrEqual(4);
    await karte({ "fix:autonomie_ohne_deckel_1221": "aus" });
    const mit = await grenze();
    expect(mit).toBeLessThanOrEqual(2);
    for (let i = 0; i < 2; i++) await W.exec(lies("supabase/rollback/20261221950000_autonomie_ohne_deckel_1221_inverse.sql"));
    await karte({ "fix:autonomie_ohne_deckel_1221": "an" });
    expect(await grenze()).toBe(mit);   // la clé n'a plus d'effet
    expect((await q("select count(*)::int n from pg_proc where proname like '%\\_deckel\\_1221' or proname = 'autonomie_ohne_deckel_tx'"))[0].n).toBe(0);
    expect((await q("select count(*)::int n from pg_proc where proname in ('geld_lexoffice_gewarnt_am', 'geld_lexoffice_freigabe_um', 'geld_lexoffice_auto_freigeben', 'geld_autopilot_heute')"))[0].n).toBe(4);
    await W.exec(lies("supabase/migrations/20261221950000_autonomie_ohne_deckel_1221.sql"));   // et reposée
    expect(await grenze()).toBeGreaterThanOrEqual(4);
  }, 900000);
  it("③ l'inverse : corps d'hier, fonctions neuves retirées", async () => {
    const korpus = (datei, kopf) => { const src = fs.readFileSync(datei, "utf8"); const i = src.indexOf(kopf); const a = src.indexOf("$$", i) + 2; return src.slice(a, src.indexOf("$$", a)); };
    await W.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261222100000_perf_zwilling_satz_1221_inverse.sql", "utf8")));
    const p = async (n) => (await q("select prosrc from pg_proc where proname = $1", [n]))[0].prosrc;
    expect(await p("zwilling_selbststaendigkeit_lesen")).toBe(korpus("supabase/migrations/20261219650000_selbst_recht_1219.sql", "create or replace function public.zwilling_selbststaendigkeit_lesen()"));
    expect(await p("zwilling_autonomie_einheitlich")).toBe(korpus("supabase/migrations/20261217100000_zwilling_einheitlich_ensemble.sql", "create or replace function public.zwilling_autonomie_einheitlich()"));
    expect((await q("select count(*)::int n from pg_proc where proname in ('perf_zwilling_satz_1221_an', 'zwilling_katalog_satz_1221', 'zwilling_selbst_vorschau_satz_1221')"))[0].n).toBe(0);
  });
});
