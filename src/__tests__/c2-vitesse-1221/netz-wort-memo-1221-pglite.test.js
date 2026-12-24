// ============================================================
//  C2-VITESSE (22.12.2026, compte 2) · 20261222110000_perf_netz_wort_memo_1221 (PGlite, arbre entier, carte de clés de la prod).
//   ① clé perf:netz_wort_memo_1221 AN = AUS, à l'octet : netz_reglage_schutz sur les 252 pas des 53 Abläufe (fixture du
//      dépôt) + 40 titres pièges (repli Unicode, chiffres-lettres, symboles dans un mot, Braille, usage privé, guillemets,
//      Lohn/Gehalt/Rechnung/Zahlung masqués, « Wagen ») ; mémoire FROIDE puis CHAUDE ; 6 cartes de clés du juge ;
//      puis netz_eskalation_lesen entier (Chefin) ;
//   ② transaction en LECTURE SEULE : même verdict, aucune ligne écrite ;
//   ③ empreinte : si le code d'une fonction de mots change, l'ancienne mémoire n'est plus lue ;
//   ④ clé AN plus rapide (médiane de 5, mémoire chaude ; chiffres dans C2_VITESSE_MESSUNG si posée) ;
//   ⑤ migration rejouée sans erreur ; l'inverse rend le corps de 20261204100040 au caractère et retire table et fonctions.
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
const NEU = "perf:netz_wort_memo_1221";
const JUGE = ["netz:echt_alles_1202", "netz:geld_stufe1_1204", "netz:motor_1201", "netz:paie_schritt_1204", "netz:schutz_erweitert_1202",
  "netz:steuerung_1201", "netz:stufen_1201", "fix:vertretung_recht_1217", "zwilling:alle_sinne_1213"];
const KARTEN = {
  prod: {},
  juge_aus: Object.fromEntries(JUGE.map((k) => [k, "aus"])),
  juge_an: Object.fromEntries(JUGE.map((k) => [k, "an"])),
  ohne_echt_alles: { "netz:echt_alles_1202": "aus" },
  ohne_schutz_erweitert: { "netz:schutz_erweitert_1202": "aus", "netz:paie_schritt_1204": "an" },
  extra: { "netz:geld_stufe1_1204": "an", "netz:echt_alles_1202": "an" },
};
const FALLEN = ["Lohnabrechnung prüfen", "L0hnabrechnung", "Geh@lt auszahlen", "Geha|t", "R€chnung schicken", "Rech-nung prüfen", "Rech nung",
  "Wagen waschen", "Paie du mois", "payroll run", "Salaire", "wages", "Zahlung freigeben", "Mahnung senden", "Kunde anrufen", "Factura",
  "Ⓛohn", "Łohn", "Straße fegen", "Œuvre", "Þorn", "ﬁnanzamt", "„Gehalt“", "‚Lohn‘", "⠇⠕⠓⠝", "\uE000Lohn", "Honorar", "quittung",
  "Fahrzeug prüfen", "Material bestellen", "1ohn", "G3h4lt", "5alär", "Überweisung", "Ausweis prüfen", "", "   ", "ß", "x".repeat(300), "Ablauf 42 # Schritt"];
// + les titres pièges de la revue M3 (bancs netz-reglage-schutz-*-1204, lus tels quels : tableaux `const X = [ … ]`)
const REVUE = (() => { const out = new Set(); const d = "src/modules/tagesbericht/__tests__";
  for (const f of fs.readdirSync(d).filter((x) => /netz-reglage-schutz.*-1204-pglite\.test\.js$/.test(x))) {
    const src = fs.readFileSync(path.join(d, f), "utf8");
    for (const m of src.matchAll(/const [A-Z_0-9]+ = \[([\s\S]*?)\];/g)) for (const x of m[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)) {
      const t = JSON.parse('"' + x[1] + '"'); if (t.length >= 2 && t.length <= 120 && /[A-Za-zÀ-ɏ]/.test(t)) out.add(t); } }
  return [...out].sort(); })();
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const karte = (o) => q(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [J({ ...PROD, ...o })]);
const alleUrteile = async () => J(await q(`select a.id, (s ->> 'nr')::int nr, public.netz_reglage_schutz(a.id, (s ->> 'nr')::int) u
  from public.tagesbericht_ablaeufe a cross join lateral jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
  where (s ->> 'nr') ~ '^[0-9]+$' order by a.id, (s ->> 'nr')::int`));
const eskalation = async () => {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const t0 = performance.now(); const r = (await q("select public.netz_eskalation_lesen()::text r"))[0].r; const ms = performance.now() - t0;
    await W.exec("commit"); return { r: r.replace(/"geaendert_am": "[^"]*"/g, ""), ms };
  } catch (e) { await W.exec("rollback"); return { r: `fehler ${e.code} ${e.message}`, ms: null }; }
};

beforeAll(async () => {
  W = await weltAufbauen({ ohne: ["20261223652000_schutz_karte_gemerkt_1223.sql"] });   // 652000 garde les verdicts : la durée mesurée ici est celle du juge
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [J(PROD)]);
  await weltGross(W, 1);
  // les titres pièges : un Ablauf inventé de plus, un pas par titre (fonctions de la fixture)
  expect(REVUE.length).toBeGreaterThan(50);
  const schritte = [...FALLEN, ...REVUE].map((t, i) => ({ nr: (i % 8) + 1, titel: t, funktion_id: i % 3 ? "verwaltung" : "einsatzleitung" }));
  for (let k = 0; k < schritte.length; k += 8) await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing",
    [`bank_fallen_${k / 8}`, k ? `Prüfung ${k}` : "Lohn und Zahlung", J(schritte.slice(k, k + 8))]);
  await q("insert into public.netz_schutz_klassen (art, element, kategorie, grund) select 'ablauf', id, 'frei', 'Bank' from public.tagesbericht_ablaeufe where id like 'a%' on conflict do nothing").catch(() => null);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("perf:netz_wort_memo_1221", () => {
  it("① AN (froid puis chaud) = AUS à l'octet, 6 cartes, 252 pas + 40 titres pièges + les ≈ 68 titres de la revue M3 (bancs netz-reglage-schutz-*-1204) ; netz_eskalation_lesen entier", async () => {
    let geschrieben = 0;
    for (const [name, o] of Object.entries(KARTEN)) {
      await karte({ ...o, [NEU]: "aus" });
      const aus = await alleUrteile(); const eAus = (await eskalation()).r;
      await q("delete from public.netz_wort_memo_1221");
      await karte({ ...o, [NEU]: "an" });
      const kalt = await alleUrteile();
      geschrieben = (await q("select count(*)::int n from public.netz_wort_memo_1221"))[0].n;
      const warm = await alleUrteile(); const eAn = (await eskalation()).r;
      expect(JSON.parse(aus).length, name).toBeGreaterThan(350);
      expect(kalt, `${name} froid`).toBe(aus);
      expect(warm, `${name} chaud`).toBe(aus);
      expect(eAus, name).not.toMatch(/^fehler/);
      expect(eAn, `${name} eskalation`).toBe(eAus);
      expect(geschrieben, name).toBeGreaterThan(320);
    }
    const u = JSON.parse(await alleUrteile());
    expect(new Set(u.map((x) => x.u)).size).toBeGreaterThan(2);   // les pièges donnent bien plusieurs classes (paie, kunde, zweifel…)
  }, 900000);
  it("② lecture seule : même verdict, rien d'écrit", async () => {
    await karte({ [NEU]: "aus" }); const aus = await alleUrteile();
    await q("delete from public.netz_wort_memo_1221"); await karte({ [NEU]: "an" });
    await W.exec("begin transaction read only");
    let ro; try { ro = await alleUrteile(); } finally { await W.exec("rollback"); }
    expect(ro).toBe(aus);
    expect((await q("select count(*)::int n from public.netz_wort_memo_1221"))[0].n).toBe(0);
  }, 900000);
  it("③ empreinte : le code d'une fonction de mots change → l'ancienne mémoire n'est plus lue", async () => {
    await karte({ [NEU]: "an" }); await alleUrteile();
    const vorher = (await q("select count(*)::int n from public.netz_wort_memo_1221"))[0].n;
    await q("update public.netz_wort_memo_1221 set v3 = 'faux'");   // une mémoire FAUSSE…
    const src = (await q("select pg_get_functiondef('public.netz_schutz_wortliste(text)'::regprocedure) d"))[0].d;
    await W.exec(src.replace(/\$function\$\n/, "$function$\n-- banc : code changé\n").replace(/;?\s*$/, ";"));   // …et le code change
    await karte({ [NEU]: "aus" }); const aus = await alleUrteile();
    await karte({ [NEU]: "an" }); const an = await alleUrteile();
    expect(an).toBe(aus);
    expect(an).not.toMatch(/faux/);
    expect((await q("select count(*)::int n from public.netz_wort_memo_1221"))[0].n).toBeGreaterThan(vorher);
  }, 900000);
  it("④ clé AN plus rapide (netz_eskalation_lesen, médiane de 5, mémoire chaude)", async () => {
    const zeit = async (o) => { await karte(o); await eskalation(); const t = []; for (let i = 0; i < 5; i++) t.push((await eskalation()).ms); return Math.round(t.sort((a, b) => a - b)[2]); };
    const m = { aus: await zeit({ [NEU]: "aus" }), an: await zeit({ [NEU]: "an" }) };
    if (process.env.C2_VITESSE_MESSUNG) fs.writeFileSync(process.env.C2_VITESSE_MESSUNG, J(m));
    expect(m.an).toBeLessThan(m.aus);
  }, 900000);
  it("⑤ migration rejouée ; l'inverse : corps de 20261204100040, table et fonctions retirées", async () => {
    const lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8"));
    await W.exec(lies("supabase/migrations/20261222110000_perf_netz_wort_memo_1221.sql"));
    for (let i = 0; i < 2; i++) await W.exec(lies("supabase/rollback/20261222110000_perf_netz_wort_memo_1221_inverse.sql"));
    const src = fs.readFileSync("supabase/migrations/20261204100040_netz_reglage_schutz_5.sql", "utf8");
    const i = src.indexOf("create or replace function public.netz_reglage_schutz("); const a = src.indexOf("$$", i) + 2;
    expect((await q("select prosrc from pg_proc where proname = 'netz_reglage_schutz'"))[0].prosrc).toBe(src.slice(a, src.indexOf("$$", a)));
    expect((await q("select count(*)::int n from pg_proc where proname in ('perf_netz_wort_memo_1221_an', 'netz_wort_urteil_1221', 'netz_wort_memo_1221')"))[0].n).toBe(0);
    expect((await q("select to_regclass('public.netz_wort_memo_1221') r"))[0].r).toBeNull();
  }, 900000);
});
