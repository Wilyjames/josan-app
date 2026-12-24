// ============================================================
//  C2-VITESSE-SERVEUR (22.12.2026, compte 2) · 20261222125200_perf_netz_schutz_wort_1222 (PGlite, arbre entier, clés de prod).
//   ① clé perf:netz_schutz_wort_1222 AN = AUS, à l'octet : netz_motor_schutz sur les éléments vivants (Abläufe, étapes, signaux),
//      les 252 pas × signaux, ≈ 40 titres pièges et les titres de la revue M3, sujets absurdes ; mémoire FROIDE puis CHAUDE ;
//      7 cartes de clés de paie × décision « tous les Abläufe » absente / appliquée ; classes explicites (frei, paie, kunde, périmées) ;
//      puis netz_schutz_liste, netz_automatik_heute et netz_eskalation_lesen entiers (Chefin) ;
//   ② transaction en LECTURE SEULE (comme l'API pour une fonction STABLE) : même verdict, rien d'écrit ;
//   ③ une LISTE DE MOTS change : la mémoire (empoisonnée) est ignorée, le nouveau mot est vu ; mémoire absente : calcul complet ;
//   ④ le verdict n'est PAS gardé : une classe ou un titre changé est vu tout de suite, aussi dans la même transaction ;
//   ⑤ clé AN, mémoire remplie : 0 lecture de la liste de mots par netz_schutz_liste (AUS : une par élément) ;
//   ⑥ pose ×2, inverse ×2 : enveloppe et noyau 1214 à l'octet, fonctions neuves retirées, lignes 1221 gardées ; droits.
//  DONNÉES INVENTÉES (comptes de banc _welt.js ; scripts/c2-vitesse/gross.mjs ; titres pièges inventés).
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
  "zwilling:eskalation_1204": "an", "tagesbericht:ablauf": "an", "tagesbericht:modul": "an" };
const J = (x) => JSON.stringify(x);
const NEU = "perf:netz_schutz_wort_1222";
const MIG = "supabase/migrations/20261222125200_perf_netz_schutz_wort_1222.sql";
const INV = "supabase/rollback/20261222125200_perf_netz_schutz_wort_1222_inverse.sql";
const JUGE = ["netz:echt_alles_1202", "netz:geld_stufe1_1204", "netz:motor_1201", "netz:paie_schritt_1204", "netz:schutz_erweitert_1202",
  "netz:steuerung_1201", "netz:stufen_1201", "zwilling:alle_sinne_1213"];
const alle = (v) => Object.fromEntries(JUGE.map((k) => [k, v]));
const KARTEN = {
  prod: {},
  juge_aus: alle("aus"),
  juge_an: alle("an"),
  ohne_echt_alles: { "netz:echt_alles_1202": "aus", "netz:schutz_erweitert_1202": "an" },
  ohne_schutz_erweitert: { "netz:schutz_erweitert_1202": "aus", "netz:paie_schritt_1204": "an" },
  ohne_paie_schritt: { ...alle("an"), "netz:paie_schritt_1204": "aus" },
  geld_stufe1: { "netz:geld_stufe1_1204": "an", "netz:echt_alles_1202": "an", "perf:netz_wort_memo_1221": "an" },
};
const FALLEN = ["Lohnabrechnung prüfen", "L0hnabrechnung", "Geh@lt auszahlen", "Geha|t", "R€chnung schicken", "Rech-nung prüfen", "Rech nung",
  "Wagen waschen", "Paie du mois", "payroll run", "Salaire", "wages", "Zahlung freigeben", "Mahnung senden", "Kunde anrufen", "Factura",
  "Ⓛohn", "Łohn", "Straße fegen", "Œuvre", "Þorn", "ﬁnanzamt", "„Gehalt“", "‚Lohn‘", "⠇⠕⠓⠝", "\uE000Lohn", "Honorar", "quittung",
  "Fahrzeug prüfen", "Material bestellen", "1ohn", "G3h4lt", "5alär", "Überweisung", "Ausweis prüfen", "", "   ", "ß", "x".repeat(300), "Ablauf 42 # Schritt",
  "Wochenplan KW 12", "Kündigung", "Unterschrift holen", "HU-AU prüfen", "Datei löschen", "Regal putzen"];
const REVUE = (() => { const out = new Set(); const d = "src/modules/tagesbericht/__tests__";
  for (const f of fs.readdirSync(d).filter((x) => /netz-reglage-schutz.*-1204-pglite\.test\.js$/.test(x))) {
    const src = fs.readFileSync(path.join(d, f), "utf8");
    for (const m of src.matchAll(/const [A-Z_0-9]+ = \[([\s\S]*?)\];/g)) for (const x of m[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)) {
      const t = JSON.parse('"' + x[1] + '"'); if (t.length >= 2 && t.length <= 120 && /[A-Za-zÀ-ɏ]/.test(t)) out.add(t); } }
  return [...out].sort(); })();
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const karte = (o) => q(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [J({ ...PROD, ...o })]);
const entscheid = async (an) => { await q("delete from public.netz_echt_alles"); if (an) await q("insert into public.netz_echt_alles (id, version, angewendet_am) values (1, 1, now())"); };
const leeren = () => q("delete from public.netz_wort_memo_1221");
const zeilen = async () => (await q("select count(*)::int n from public.netz_wort_memo_1221 where zweifel is null"))[0].n;
const SUBJ = `select e.ablauf a, e.nr n, e.signal s from public.netz_schutz_elemente() e
  union select a.id, (s ->> 'nr')::int, x.sig from public.tagesbericht_ablaeufe a
    cross join lateral jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
    cross join (values (null::text), ('lohn:stunden_fehlen'), ('fuhrpark:tuev'), ('geld:rechnung_offen')) x(sig) where (s ->> 'nr') ~ '^[0-9]+$'
  union values ('nichts_da', 3, null), (null, null, null), (null, 2, 'lager:leer'), ('rechnung_verfolgung', null, null), ('ust_bwa', 1, 'x')`;
const urteile = async () => J(await q(`select x.a, x.n, x.s, public.netz_motor_schutz(x.a, x.n, x.s) u from (${SUBJ}) x order by 1, 2, 3`));
const ruf = async (f, ro) => {
  await W.exec(ro ? "begin read only" : "begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const t0 = performance.now(); const r = (await q(`select public.${f}()::text r`))[0].r; const ms = performance.now() - t0;
    await W.exec("commit"); return { r: r.replace(/"geaendert_am": "[^"]*"/g, ""), ms };
  } catch (e) { await W.exec("rollback"); return { r: `fehler ${e.code} ${e.message}`, ms: null }; }
};
const RPC = [["netz_schutz_liste", true], ["netz_automatik_heute", true], ["netz_eskalation_lesen", false]];
const schirme = async () => { const o = {}; for (const [f, ro] of RPC) o[f] = (await ruf(f, ro)).r; return o; };
const lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8"));
const korpus = (f, name) => { const src = fs.readFileSync(f, "utf8"); const i = src.indexOf(`create or replace function public.${name}(`); const a = src.indexOf("$$", i) + 2; return src.slice(a, src.indexOf("$$", a)); };

beforeAll(async () => {
  W = await weltAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [J(PROD)]);
  await weltGross(W, 1);
  expect(REVUE.length).toBeGreaterThan(50);
  const schritte = [...FALLEN, ...REVUE].map((t, i) => ({ nr: (i % 8) + 1, titel: t, funktion_id: i % 3 ? "verwaltung" : "einsatzleitung" }));
  for (let k = 0; k < schritte.length; k += 8) await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing",
    [`bank_fallen_${k / 8}`, k ? `Prüfung ${k}` : "Lohn und Zahlung", J(schritte.slice(k, k + 8))]);
  // classes explicites : tout « frei » à l'empreinte vivante, puis paie / kunde / périmée, pour atteindre chaque branche du noyau
  await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
    select 'ablauf', a.id, case abs(hashtext(a.id)) % 7 when 0 then 'paie' when 1 then 'kunde' else 'frei' end, 'Bank',
           md5(case when abs(hashtext(a.id)) % 7 = 2 then 'alt' else a.name end) from public.tagesbericht_ablaeufe a
    on conflict (art, element) do update set kategorie = excluded.kategorie, fingerabdruck = excluded.fingerabdruck`);
  await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
    select distinct on (2) 'schritt', a.id || '#' || (s ->> 'nr'), case abs(hashtext(a.id || (s ->> 'nr'))) % 9 when 0 then 'paie' when 1 then 'plan' else 'frei' end, 'Bank',
           md5(coalesce(s ->> 'funktion_id', '') || '|' || coalesce(s ->> 'titel', ''))
      from public.tagesbericht_ablaeufe a cross join lateral jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
     where (s ->> 'nr') ~ '^[1-9][0-9]?$'
    on conflict (art, element) do update set kategorie = excluded.kategorie, fingerabdruck = excluded.fingerabdruck`);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("perf:netz_schutz_wort_1222", () => {
  it("① AN (froid, chaud) = AUS à l'octet : 7 cartes × décision absente / appliquée ; les 3 RPC entières", async () => {
    const klassen = new Set();
    for (const an of [false, true]) {
      await entscheid(an);
      for (const [name, o] of Object.entries(KARTEN)) {
        const wo = `${name} / décision ${an}`;
        await karte({ ...o, [NEU]: "aus" });
        const aus = await urteile(); const sAus = await schirme();
        await leeren(); await karte({ ...o, [NEU]: "an" });
        const kalt = await urteile(); const warm = await urteile(); const sAn = await schirme();
        const u = JSON.parse(aus); expect(u.length, wo).toBeGreaterThan(1200);
        for (const x of u) klassen.add(x.u);
        expect(kalt, `${wo} froid`).toBe(aus);
        expect(warm, `${wo} chaud`).toBe(aus);
        expect(sAn, wo).toEqual(sAus);
        if (name === "prod" || name === "juge_an") {
          for (const [f] of RPC) expect(sAus[f], `${wo} ${f}`).not.toMatch(/^fehler/);
          expect(await zeilen(), wo).toBeGreaterThan(300);
        }
      }
    }
    for (const k of ["paie", "neu", "extra", "plan", "person", "signatur", "kunde", "geld", "irreversibel", null]) expect([...klassen], String(k)).toContain(k);
  }, 1800000);

  it("② lecture seule : mémoire vide → même verdict et rien d'écrit ; remplie → même verdict", async () => {
    await entscheid(true); await karte({ ...KARTEN.juge_an, [NEU]: "aus" }); const aus = await urteile();
    await leeren(); await karte({ ...KARTEN.juge_an, [NEU]: "an" });
    const ro = async () => { await W.exec("begin transaction read only"); try { return await urteile(); } finally { await W.exec("rollback"); } };
    expect(await ro()).toBe(aus); expect(await zeilen()).toBe(0);
    expect((await q("select public.netz_wort_memo_fuellen_1222() n"))[0].n).toBeGreaterThan(300);
    expect(await ro()).toBe(aus);
  }, 900000);

  it("③ une liste de mots change → mémoire ignorée ; mémoire absente → calcul complet", async () => {
    await entscheid(false); const K = { ...KARTEN.ohne_echt_alles };
    await karte({ ...K, [NEU]: "an" }); await leeren(); const alt = await urteile();
    await q("update public.netz_wort_memo_1221 set v3 = 'faux' where zweifel is null");
    await q("delete from public.netz_schutz_urteile_1223");   // SRV2 636000 : le verdict gardé d'une demande à l'autre est vidé, pour que la mémoire des mots soit relue
    expect(await urteile()).toMatch(/faux/);   // la mémoire est bien lue : sans changement de code, l'erreur posée se voit
    const src = (await q("select pg_get_functiondef('public.netz_schutz_wortliste(text)'::regprocedure) d"))[0].d;
    const neu = src.replace("(kunde|auftraggeber|", "(regal putzen|kunde|auftraggeber|"); expect(neu).not.toBe(src);
    await W.exec(neu.replace(/;?\s*$/, ";"));
    try {
      const an = await urteile(); await karte({ ...K, [NEU]: "aus" }); const aus = await urteile();
      expect(an).toBe(aus); expect(an).not.toMatch(/faux/); expect(an).not.toBe(alt);   // le mot neuf « Regal putzen » → kunde, vu des deux côtés
    } finally { await W.exec(src.replace(/;?\s*$/, ";")); }
    await leeren(); await karte({ ...K, [NEU]: "an" });
    await W.exec("alter table public.netz_wort_memo_1221 rename to netz_wort_memo_weg");
    try { expect(await urteile()).toBe(alt); } finally { await W.exec("alter table public.netz_wort_memo_weg rename to netz_wort_memo_1221"); }
  }, 900000);

  it("④ le verdict est recalculé : classe, titre et clé changés sont vus, aussi dans la même transaction", async () => {
    await entscheid(false); await karte({ ...KARTEN.ohne_echt_alles, [NEU]: "an" }); await urteile();
    await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ('bank_leer', 'Regal', 1, '[{"nr":1,"titel":"Regal putzen","funktion_id":"verwaltung"}]'::jsonb)`);
    await q("insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values ('ablauf','bank_leer','frei','Bank',md5('Regal')), ('schritt','bank_leer#1','frei','Bank',md5('verwaltung|Regal putzen'))");
    const u = async () => (await q("select public.netz_motor_schutz('bank_leer', 1, null) u"))[0].u;
    expect(await u()).toBeNull();
    await W.exec("begin");
    try {
      expect(await u()).toBeNull();
      await q("update public.netz_schutz_klassen set kategorie = 'kunde' where element = 'bank_leer#1'"); expect(await u()).toBe("kunde");
      await q(`update public.tagesbericht_ablaeufe set schritte = '[{"nr":1,"titel":"Lohnabrechnung","funktion_id":"verwaltung"}]'::jsonb where id = 'bank_leer'`); expect(await u()).toBe("paie");
      await karte({ ...KARTEN.ohne_echt_alles, [NEU]: "aus" }); expect(await u()).toBe("paie");
    } finally { await W.exec("rollback"); }
    expect(await u()).toBeNull();
  }, 900000);

  it("⑤ clé AN, mémoire remplie : la liste de mots n'est plus lue par netz_schutz_liste (compteur d'appels ; les temps, mesurés à part, sont dans la fiche)", async () => {
    await entscheid(false); await karte({}); await q("select public.netz_wort_memo_fuellen_1222()"); const n = {};
    await W.exec("set track_functions = 'all'");
    for (const v of ["aus", "an"]) {
      await karte({ [NEU]: v }); await W.exec("begin read only"); await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
      const zahl = async () => (await q("select coalesce(pg_stat_get_xact_function_calls('public.netz_schutz_wortliste(text)'::regprocedure), 0)::int n"))[0].n;   // peut porter un reste non vidé : la différence
      const vor = await zahl(); await q("select public.netz_schutz_liste()"); n[v] = (await zahl()) - vor; await W.exec("rollback");
    }
    await W.exec("set track_functions = 'none'");
    expect(n.aus).toBeGreaterThan(300); expect(n.an).toBe(0);
  }, 900000);

  it("⑥ droits ; pose ×2 ; inverse ×2 (enveloppe et noyau 1214 à l'octet, lignes 1221 gardées) ; repose", async () => {
    const NEUE = ["perf_netz_schutz_wort_1222_an()", "schutz_wort_memo_1222(text,text)", "schutz_urteil_kern_1222(text,integer,text)", "netz_wort_memo_fuellen_1222()", "netz_motor_schutz(text,integer,text)"];
    const prosrc = async (n) => (await q("select prosrc from pg_proc where proname = $1", [n]))[0]?.prosrc;
    const M121 = "supabase/migrations/20261214121000_netz_schutz_einmal.sql";
    await W.exec(lies("supabase/rollback/20261223625000_netz_schutz_memo_in_faechern_1223_inverse.sql"));   // SRV2-SCHNELL (23.12) posée par-dessus : son retour d'abord
    for (let i = 0; i < 2; i++) await W.exec(lies(MIG));
    for (const f of NEUE) expect((await q(`select has_function_privilege('authenticated', $1, 'execute') a, has_function_privilege('anon', $1, 'execute') n, has_function_privilege('service_role', $1, 'execute') s`, ["public." + f]))[0], f).toEqual({ a: false, n: false, s: true });
    expect(await prosrc("schutz_urteil_kern_1214")).toBe(korpus(M121, "schutz_urteil_kern_1214"));
    await q("insert into public.netz_wort_memo_1221 (schluessel, v3, zweifel) values ('bank_1221', 'kunde', false) on conflict do nothing");
    for (let i = 0; i < 2; i++) await W.exec(lies(INV));
    expect(await prosrc("netz_motor_schutz")).toBe(korpus(M121, "netz_motor_schutz"));
    expect(await prosrc("schutz_urteil_kern_1214")).toBe(korpus(M121, "schutz_urteil_kern_1214"));
    expect((await q("select count(*)::int n from pg_proc where proname in ('perf_netz_schutz_wort_1222_an','schutz_wort_memo_1222','schutz_urteil_kern_1222','netz_wort_memo_fuellen_1222')"))[0].n).toBe(0);
    expect((await q("select count(*)::int n from public.netz_wort_memo_1221 where schluessel = 'bank_1221'"))[0].n).toBe(1); expect(await zeilen()).toBe(0);
    await W.exec(lies(MIG)); expect(await prosrc("netz_motor_schutz")).toMatch(/schutz_urteil_kern_1222/); expect(await zeilen()).toBeGreaterThan(300);
  }, 900000);

  it("⑦ le job de nuit (doublure de pg_cron) : posé une seule fois, ne remplit que clé AN, retiré par l'inverse", async () => {
    await W.exec(`drop schema if exists cron cascade; create schema cron; create table cron.job (jobname text, schedule text, command text);
      create function cron.schedule(a text, b text, c text) returns bigint language sql as 'insert into cron.job values (a, b, c); select 1::bigint';
      create function cron.unschedule(a text) returns boolean language sql as 'delete from cron.job where jobname = a; select true';`);
    const jobs = () => q("select * from cron.job where jobname = 'netz-wort-memo-fuellen-1222'");
    for (let i = 0; i < 2; i++) await W.exec(lies(MIG));
    const [j, ...rest] = await jobs(); expect(rest).toEqual([]); expect(j.schedule).toBe("47 2 * * *");
    await leeren(); await karte({ [NEU]: "aus" }); await W.exec(j.command); expect(await zeilen()).toBe(0);
    await karte({ [NEU]: "an" }); await W.exec(j.command); expect(await zeilen()).toBeGreaterThan(300);
    for (let i = 0; i < 2; i++) await W.exec(lies(INV));
    expect(await jobs()).toEqual([]);
  }, 900000);
});
