// ============================================================
//  AUTO-1214 · HOTFIX LENTEUR ② 20261214121100 (DOK 15.12) — wortliste et lohnwort sur le chemin rapide des regex.
//  Monde PGlite : TOUTES les migrations SAUF 121100 (= la prod après 120900 et 121000), _netz-volumen.js (500 dossiers, 13 Abläufe),
//  les clés netz:* et zwilling:eskalation* de la carte read_from de PROD. Puis 121100 jouée dans le MÊME monde.
//   ① le fichier : additif ; wortliste = le corps de 20261202000480 où, par catégorie, les motifs SANS regard sont réunis
//      (« (?:…)|(?:…) », même ordre) et chaque motif À REGARD reste seul — recalculé ici ; lohnwort = le corps de 20261202000530 où
//      chaque chaîne concaténée « v ~ ('…' || …) » qui porte un regard devient « (v ~ 'simples' or v ~ 'regard') », coupée aux « | »
//      de niveau 0 — recalculé ici ; eskalation_ketten = le corps de 120900, SEULE l'empreinte A1b change ; mêmes branches (multiensemble) ;
//   ② la sortie : wortliste = 000480 sur > 60 000 textes (8 sorties) ; lohnwort = 000530 sur > 25 000 textes (vrai et faux) ; 0 écart ;
//   ③ roh 7/14/28/30, salé, geld_stufe1, eskalation_ketten : md5 IDENTIQUES ; temps avant / après sur des libellés réalistes ;
//   ④ eskalation_ketten dans 5 mondes de chaînes : identique, juge par étape appelé autant de fois ;
//   ⑤ deux gardes indépendantes ; rejeu ; monde partiel ; droits ; l'inverse rend les trois corps d'avant à l'octet.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzVolumen } from "./_netz-volumen.js";

const MIG = "20261214121100_netz_woerter_schnell.sql";
const SQL = fs.readFileSync(`supabase/migrations/${MIG}`, "utf8");
const INV = fs.readFileSync("supabase/rollback/20261214121100_netz_woerter_schnell_inverse.sql", "utf8");
const M480 = fs.readFileSync("supabase/migrations/20261202000480_netz_schutz_erweitert.sql", "utf8");
const M530 = fs.readFileSync("supabase/migrations/20261202000530_netz_echt_alles_woerter.sql", "utf8");
const M909 = fs.readFileSync("supabase/migrations/20261214120900_netz_wortliste_schnell.sql", "utf8");
const ALT = { w: "d4e4b6dd7200652cc2c46f10e057e28f", e: "d5e853d3d964295e75af50cb9c356c14", l: "66b19ce5e5ad03d8734c7ccfab069133" };   // les corps de prod (120900, 120900, 000530)
const PROD = {"netz:antrag_art_1204": "an", "netz:audit_bild_1205": "an", "netz:audit_fix_1208": "an", "netz:cockpit_1202": "an", "netz:cockpit_alle_1204": "an", "netz:dossier_profil_aktuell_1208": "an", "netz:draht_qe_1202": "an", "netz:echt_alles_1202": "an", "netz:echt_anwenden_1202": "an", "netz:echt_fortsetzen_1202": "an", "netz:echtbetrieb_freigabe": "an", "netz:ende_fakten_1208": "an", "netz:eskalation_katalog_1213": "an", "netz:frist_mindest_1208": "an", "netz:geld_stufe1_1204": "an", "netz:kette_start_d2_1204": "an", "netz:kunde_stufe3_1204": "an", "netz:leitstand_1201": "an", "netz:leitung_bildschirm_1201": "an", "netz:leitung_entscheid_1201": "an", "netz:lese_reprise_einmal_1123": "an", "netz:material_lage_1204": "an", "netz:motor_1201": "an", "netz:paie_schritt_1204": "an", "netz:pause_fragt_1204": "an", "netz:perf_1202": "an", "netz:profil_empfang_1206": "an", "netz:profil_teile_1206": "an", "netz:profil_verteilung_1207": "an", "netz:qe_saisie_1202": "aus", "netz:qv_vorschlaege_1203": "an", "netz:regel_server_1204": "an", "netz:schritt_ende_1204": "an", "netz:schritt_profil_1207": "an", "netz:schutz_erweitert_1202": "an", "netz:schutz_liste_1202": "an", "netz:signal_einmal_1204": "an", "netz:signal_einmal_kanaele_1204": "an", "netz:signal_kanal_1204": "an", "netz:signale_server_plan_1204": "an", "netz:steuerung_1201": "an", "netz:stufe3_vorschlag_1204": "an", "netz:stufen_1201": "an", "netz:testmodus_1201": "aus", "netz:urlaub_storno_ende_1204": "an", "netz:verteilung_1204": "an", "netz:vorgang_eindeutig_1208": "an", "netz:vorschlaege_folgen_1202": "an", "netz:vorschlag_eindeutig_1208": "an", "netz:zurueck_garde_1205": "an", "netz:zwilling_verlauf_1201": "an", "zwilling:eine_verteilung_1213": "an", "zwilling:eskalation_1204": "an", "zwilling:eskalation_verantwortung_1204": "an"};
const J = JSON.stringify;
const korpus = (s, fn) => { const i = s.indexOf(`create or replace function public.${fn}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const kopf = (s, fn) => { const i = s.indexOf(`create or replace function public.${fn}(`); return s.slice(i, s.indexOf("as $$", i) + 5); };
const md5 = async (q, x) => (await q("select md5($1) m", [x]))[0].m;
const regard = (p) => /\(\?<?[!=]/.test(p);

/** wortliste : chaque bloc « -- <catégorie> / if … then return '<x>'; end if; » de 000480 ; simples réunis, regards seuls. */
function teilenW(alt) {
  return alt.replace(/  -- ([a-z]+)[^\n]*\n  if ([\s\S]*?) then\n    return '([a-z]+)';\n  end if;/g, (_m, name, cond, ret) => {
    const pats = [...cond.matchAll(/v ~ '((?:[^']|'')*)'/g)].map((x) => x[1]);
    const andere = [...cond.matchAll(/regexp_replace\(.*?\) ~ '(?:[^']|'')*'/g)].map((x) => x[0]);
    const einfach = pats.filter((p) => !regard(p)); const mit = pats.filter(regard);
    return `  -- ${name}\n  if ${[...(einfach.length ? [`v ~ '${einfach.map((p) => `(?:${p})`).join("|")}'`] : []), ...mit.map((p) => `v ~ '${p}'`), ...andere].join(" or ")} then\n    return '${ret}';\n  end if;`;
  });
}
/** les branches de niveau 0 d'un motif (hors classes [..] et échappements). */
function oben(m) {
  const r = []; let d = 0, k = false, a = 0;
  for (let i = 0; i < m.length; i++) {
    const c = m[i];
    if (c === "\\") { i++; continue; }
    if (k) { if (c === "]") k = false; continue; }
    if (c === "[") { k = true; if (m[i + 1] === "^") i++; if (m[i + 1] === "]") i++; continue; }
    if (c === "(") d++; else if (c === ")") d--; else if (c === "|" && d === 0) { r.push(m.slice(a, i)); a = i + 1; }
  }
  r.push(m.slice(a)); return r;
}
/** lohnwort : chaque « v ~ ('…' || '…' …) » (littéraux seuls, commentaires permis) qui porte un regard → « (v ~ 'simples' or v ~ 'regard') ». */
function teilenL(alt) {
  let aus = "", i = 0;
  for (;;) {
    const j = alt.indexOf("v ~ ('", i); if (j < 0) return aus + alt.slice(i);
    let k = j + 5; const lit = [];
    for (;;) {
      while (/\s/.test(alt[k])) k++;
      if (alt.startsWith("--", k)) { k = alt.indexOf("\n", k); continue; }
      if (alt.startsWith("||", k)) { k += 2; continue; }
      if (alt[k] === "'") { let e = k + 1; for (;;) { if (alt[e] === "'" && alt[e + 1] === "'") e += 2; else if (alt[e] === "'") break; else e++; } lit.push(alt.slice(k + 1, e)); k = e + 1; continue; }
      break;
    }
    const m = lit.join("");
    if (alt[k] !== ")" || !regard(m)) { aus += alt.slice(i, j + 5); i = j + 5; continue; }
    const t = oben(m); const e = t.filter((x) => !regard(x)); const l = t.filter(regard);
    aus += alt.slice(i, j) + "(" + [e, l].filter((x) => x.length).map((x) => `v ~ '${x.join("|")}'`).join(" or ") + ")";
    i = k + 1;
  }
}
/** les motifs compilés par appel : « ~ '…' », « ~ (… || …) » et regexp_replace, hors commentaires. */
const regexe = (x) => { const s = x.replace(/--[^\n]*/g, ""); return (s.match(/ ~ ['(]/g) || []).length + (s.match(/regexp_replace\(/g) || []).length; };

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const zeit = async (sql, n = 3) => { let b = Infinity; for (let i = 0; i < n; i++) { const t = performance.now(); await q(sql); b = Math.min(b, performance.now() - t); } return Math.round(b); };
async function lesen() {
  const r = {};
  for (const t of [7, 14, 28, 30]) {
    r[`roh${t}`] = (await q(`select md5(public.netz_zwilling_verlauf_roh(${t}, null)::text) m`))[0].m;
    r[`salz${t}`] = (await q(`select md5(public.netz_perf_salzen(public.netz_zwilling_verlauf_roh(${t}, null), 'banc-121100')::text) m`))[0].m;
  }
  r.geld = (await q("select md5(public.netz_geld_stufe1_verlauf('banc-121100')::text) m"))[0].m;
  r.eskalation = (await q("select md5(public.netz_eskalation_ketten()::text) m"))[0].m;
  r.ms = { roh28: await zeit("select public.netz_zwilling_verlauf_roh(28, null)"), geld: await zeit("select public.netz_geld_stufe1_verlauf('banc-121100')"),
    wortliste: await zeit("select count(public.netz_schutz_wortliste(t)) from banc_texte"), lohnwort: await zeit("select count(public.netz_echt_alles_lohnwort(t)) from banc_texte") };
  return r;
}
let VOR, NACH, RECHTE;
const ESK = {};
const rechte = () => q(`select p.oid::regprocedure::text f, prosecdef d, provolatile v, proconfig c, proacl::text acl from pg_proc p
  where p.oid in ('public.netz_schutz_wortliste(text)'::regprocedure, 'public.netz_eskalation_ketten()'::regprocedure, 'public.netz_echt_alles_lohnwort(text)'::regprocedure) order by 1`);
const corps = async () => (await q(`select (select md5(prosrc) from pg_proc where oid = 'public.netz_schutz_wortliste(text)'::regprocedure) w,
  (select md5(prosrc) from pg_proc where oid = 'public.netz_eskalation_ketten()'::regprocedure) e,
  (select md5(prosrc) from pg_proc where oid = 'public.netz_echt_alles_lohnwort(text)'::regprocedure) l`))[0];

const K = (...x) => x.map(([palier, nach_werktagen]) => ({ palier, nach_werktagen }));
const VOLL = K(["erinnerung", 1], ["vertretung", 2], ["leitung", 3], ["gf", 4]);
const klasse = (art, element, fp, kategorie = "frei") => q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
  values ($1, $2, $4, 'Banc 121100', md5($3)) on conflict (art, element) do update set kategorie = excluded.kategorie, fingerabdruck = excluded.fingerabdruck`, [art, element, fp, kategorie]);
async function frei(id) {
  const a = (await q("select name, schritte from public.tagesbericht_ablaeufe where id = $1", [id]))[0];
  await klasse("ablauf", id, a.name);
  for (const s of a.schritte) await klasse("schritt", `${id}#${s.nr}`, `${s.funktion_id}|${s.titel}`);
}
const tabelle = (liste) => q(`insert into public.netz_eskalation_ketten (ablauf_id, nr, kette, version)
  select x.a, x.n, x.k, (900 + row_number() over ())::int from jsonb_to_recordset($1::jsonb) x(a text, n int, k jsonb)
  on conflict (ablauf_id, nr) do update set kette = excluded.kette`, [J(liste.map(([a, n, k]) => ({ a, n, k })))]);


beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG] });
  RECHTE = await rechte();
  await netzVolumen(db);
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [J(PROD)]);
  // des libellés réalistes : chaque Ablauf (id, nom, ses étapes) × 30
  await q(`create temp table banc_texte as select a.id || ' ' || coalesce(a.name, '') || ' ' || coalesce((select string_agg(coalesce(s->>'funktion_id', '') || ' ' || coalesce(s->>'titel', ''), ' ')
    from jsonb_array_elements(a.schritte) s), '') || ' ' || g::text t from public.tagesbericht_ablaeufe a, generate_series(1, 30) g`);
  VOR = await lesen();
  // ④ les mondes de chaînes, lus AVANT (corps de 120900) dans des transactions annulées
  const ALLE = (await q("select id from public.tagesbericht_ablaeufe where archiviert_am is null order by id collate \"C\"")).map((x) => x.id);
  const FREI = ALLE.filter((id) => /^ablauf_\d\d$/.test(id));
  const WELTEN = {
    alle_13: async () => { for (const id of FREI) await frei(id); await tabelle(ALLE.map((id) => [id, 0, VOLL])); },
    nur_frei: async () => { for (const id of FREI) await frei(id); await tabelle(FREI.map((id) => [id, 0, VOLL])); },
    mischung: async () => { for (const id of FREI.slice(0, 3)) await frei(id); await tabelle([["lohn_monat", 0, VOLL], [FREI[0], 0, VOLL], [FREI[1], 1, K(["vertretung", 1], ["gf", 2])], [FREI[2], 0, VOLL]]); },
    woerter: async () => {
      const W = ["Lohn prüfen", "Rechnung an den Kunden", "Steuerung prüfen", "Ferienwohnung buchen", "HU - AU Termin", "Urlaub eintragen", "Kaution zurück", "Massenbilanz", "Steuer zahlen", "Wochenplan senden", "Material bestellen", "Vertragen"];
      let i = 0;
      for (const id of FREI.slice(0, 3)) {
        const a = (await q("select schritte from public.tagesbericht_ablaeufe where id = $1", [id]))[0];
        await q("update public.tagesbericht_ablaeufe set schritte = $2::jsonb where id = $1", [id, J(a.schritte.map((x) => ({ ...x, titel: W[i++ % W.length] })))]);
        await frei(id);
      }
      await tabelle(FREI.slice(0, 3).map((id) => [id, 0, VOLL]));
    },
    nicht_klassiert: async () => { await tabelle(ALLE.map((id) => [id, 0, VOLL])); },
  };
  for (const [n, f] of Object.entries(WELTEN)) {
    await db.exec("begin");
    try {
      await f();
      await q("set local track_functions = 'pl'");
      const juge = async () => Number((await q("select coalesce(pg_stat_get_xact_function_calls('public.netz_reglage_schutz(text,integer)'::regprocedure), 0)::int n"))[0].n);
      const j0 = await juge();
      const vor = (await q("select public.netz_eskalation_ketten()::text r"))[0].r;
      const j1 = await juge();
      await db.exec(SQL);
      const nach = (await q("select public.netz_eskalation_ketten()::text r"))[0].r;
      ESK[n] = { vor, nach, juge_vor: j1 - j0, juge_nach: (await juge()) - j1 };
    } finally { await db.exec("rollback"); }
  }
  await db.exec(SQL);
  NACH = await lesen();
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① le fichier", () => {
  it("additif ; trois fonctions ; wortliste et lohnwort = la coupe recalculée ; mêmes branches ; sous le cache de 32 regex", async () => {
    expect(SQL.replace(/--.*$/gm, "")).not.toMatch(/\b(delete|drop|truncate|alter table|insert|update)\b/i);
    expect(SQL.match(/create or replace function public\.[a-z_]+/g)).toEqual(["create or replace function public.netz_schutz_wortliste",
      "create or replace function public.netz_eskalation_ketten", "create or replace function public.netz_echt_alles_lohnwort"]);
    const w0 = korpus(M480, "netz_schutz_wortliste"); const w = korpus(SQL, "netz_schutz_wortliste");
    const l0 = korpus(M530, "netz_echt_alles_lohnwort"); const l = korpus(SQL, "netz_echt_alles_lohnwort");
    expect(w).toBe(teilenW(w0));
    expect(l).toBe(teilenL(l0));
    expect(kopf(SQL, "netz_schutz_wortliste")).toBe(kopf(M480, "netz_schutz_wortliste"));
    expect(kopf(SQL, "netz_echt_alles_lohnwort")).toBe(kopf(M530, "netz_echt_alles_lohnwort"));
    // mêmes branches de niveau 0, en multiensemble (wortliste : les motifs « v ~ » ; lohnwort : toutes les chaînes de motifs)
    const brW = (s) => [...s.matchAll(/v ~ '((?:[^']|'')*)'/g)].flatMap((x) => (x[1].startsWith("(?:") && x[1].endsWith(")") ? x[1].slice(3, -1).split(")|(?:") : [x[1]])).sort();
    expect(brW(w)).toEqual(brW(w0));
    const brL = (s) => s.replace(/--[^\n]*/g, "").replace(/'\s*\|\|\s*'/g, "").match(/'(?:[^']|'')*'/g).flatMap((x) => oben(x.slice(1, -1))).filter((x) => x).sort();
    expect(brL(l)).toEqual(brL(l0));
    expect([regexe(w0) > 32, regexe(w)]).toEqual([true, 18]);   // 000480 : 33, au-delà du cache
    expect([regexe(l0), regexe(l)]).toEqual([12, 15]);   // trois chaînes coupées en deux
    expect(regexe(l) + 2).toBeLessThanOrEqual(32);   // + 2 dans netz_echt_alles_norm
    expect((await q("select prosrc s from pg_proc where oid = 'public.netz_schutz_wortliste(text)'::regprocedure"))[0].s).toBe(w);
    expect((await q("select prosrc s from pg_proc where oid = 'public.netz_echt_alles_lohnwort(text)'::regprocedure"))[0].s).toBe(l);
  });
  it("netz_eskalation_ketten : le corps de 120900, la constante A1b seule remplacée par le md5 de la nouvelle liste", async () => {
    const neu = await md5(q, korpus(SQL, "netz_schutz_wortliste"));
    expect(await md5(q, korpus(M909, "netz_schutz_wortliste"))).toBe(ALT.w);
    expect(await md5(q, korpus(M909, "netz_eskalation_ketten"))).toBe(ALT.e);
    expect(await md5(q, korpus(M530, "netz_echt_alles_lohnwort"))).toBe(ALT.l);
    const vor = korpus(M909, "netz_eskalation_ketten"); const nach = korpus(SQL, "netz_eskalation_ketten");
    expect(vor.split(ALT.w)).toHaveLength(2);
    expect(nach).toBe(vor.replace(ALT.w, neu));
    expect(kopf(SQL, "netz_eskalation_ketten")).toBe(kopf(M909, "netz_eskalation_ketten"));
    expect((await q("select prosrc s from pg_proc where oid = 'public.netz_eskalation_ketten()'::regprocedure"))[0].s).toBe(nach);
  });
});

describe("② la sortie, identique sur les corpus", () => {
  const alt = async (src, fn) => { const i = src.indexOf(`create or replace function public.${fn}(`);
    await db.exec(src.slice(i, src.indexOf("$$;", src.indexOf("as $$", i) + 5) + 3).replace(`public.${fn}(`, `public.${fn}_alt_banc(`)); };
  it("wortliste : > 60 000 textes, 0 écart avec 000480, les 8 sorties représentées", async () => {
    await alt(M480, "netz_schutz_wortliste");
    const toks = new Set();
    for (const m of korpus(M480, "netz_schutz_wortliste").matchAll(/'((?:[^']|'')*)'/g)) for (const t of m[1].split(/[|()?!<:[\]\\^$*+]/)) if (t && t.length > 1) toks.add(t.replace(/^-|-$/g, ""));
    const echt = (await q(`select distinct x from (select s.element x from public.netz_schutz_klassen s union select id from public.tagesbericht_ablaeufe
      union select name from public.tagesbericht_ablaeufe union select signal from public.netz_motor_aktionen union select quelle from public.tagesbericht_netz_vorschlaege
      union select s->>'titel' from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s union select t from banc_texte) z where x is not null`)).map((r) => r.x);
    const vor = ["", " ", "x", "ab", "ver", "-", "_", "1 ", "co2-", "massen", "personen", "versicherungs", "hu ", "e-", "waren", "energie"];
    const nach = ["", " ", "en", "ung", "t", "te", "ten", "e", "_x", "-x", "rung", "stoff", "tte", "wohnung", "geraet", " 2", "haus", "en x"];
    const k = new Set(echt);
    for (const t of toks) for (const a of vor) for (const b of nach) k.add(a + t + b);
    for (const t of ["HU-AU", "hu+au", "hu - au", "e-au", "eau", "au", "Ärger Übel", "Straße", "KW 12", "kw12", "steuerung", "steuerte", "steuer", "Auslagerung", "auslage", "Kassette", "kasse",
      "zuschlagstoff", "zuschlag", "Ferienwohnung", "ferien", "Versicherungsprämie", "prämie", "Personenbeförderung", "beförderung", "vertragen", "vertrag", "co2-bilanz", "bilanz",
      "projekt_altlasten_steuer", "bilanz_eingang", "a|b", "ln", "LN-Versand", "gezahlt", "zahlen", null, ""]) k.add(t);
    const liste = [...k];
    const r = await q("select x, public.netz_schutz_wortliste_alt_banc(x) a, public.netz_schutz_wortliste(x) n from unnest($1::text[]) x", [liste]);
    expect(liste.length).toBeGreaterThan(60000);
    if (process.env.NETZ_PERF_MESSUNG) fs.appendFileSync(process.env.NETZ_PERF_MESSUNG, `[121100] corpus wortliste ${liste.length}\n`);
    expect(r.filter((x) => x.a !== x.n)).toEqual([]);
    expect(new Set(r.map((x) => x.a))).toEqual(new Set([null, "paie", "plan", "person", "signatur", "kunde", "geld", "irreversibel"]));
    await db.exec("drop function public.netz_schutz_wortliste_alt_banc(text)");
  }, 600_000);
  it("lohnwort : > 25 000 textes, 0 écart avec 000530, vrai et faux représentés", async () => {
    await alt(M530, "netz_echt_alles_lohnwort");
    const toks = new Set();
    for (const m of korpus(M530, "netz_echt_alles_lohnwort").matchAll(/'((?:[^']|'')*)'/g)) for (const t of m[1].split(/[|()?!<:[\]\\^$*+.{},]/)) if (t && t.length > 1) toks.add(t);
    const vor = ["", " ", "x", "ma ", "monteur ", "mitarbeiter ", "versicherungs", "-", "zuschlag ", "abrechnung ", "std ", "personal"];
    const nach = ["", " ", "en", "e", "s", " ma", " monteur", "aufzug", " mitarbeiter", "-x", " stunden", " bezahlen", "kasten", "dicke", "raum"];
    const k = new Set((await q("select t from banc_texte")).map((r) => r.t));
    for (const t of toks) for (const a of vor) for (const b of nach) k.add(a + t + b);
    for (const t of ["Prämie", "Versicherungsprämie", "Personalaufzug", "Payé", "primé", "Ауслёзе", "日本", "Auslöse", "Bestellung auslösen", "Alarm auslösen ma", "überstunden",
      "Schichtdicke Zuschlag", "Teamraum zuschlag", "zuschlag team", "Zettelkasten std", "std zettel", null, ""]) k.add(t);
    const liste = [...k];
    const r = (await q(`select count(*)::int n, count(*) filter (where public.netz_echt_alles_lohnwort_alt_banc(x) is distinct from public.netz_echt_alles_lohnwort(x))::int d,
      count(*) filter (where public.netz_echt_alles_lohnwort_alt_banc(x))::int w, count(*) filter (where not public.netz_echt_alles_lohnwort_alt_banc(x))::int f from unnest($1::text[]) x`, [liste]))[0];
    if (process.env.NETZ_PERF_MESSUNG) fs.appendFileSync(process.env.NETZ_PERF_MESSUNG, `[121100] corpus lohnwort ${J(r)}\n`);
    expect(r.n).toBeGreaterThan(25000);
    expect(r.d).toBe(0);
    expect(r.w).toBeGreaterThan(1000);
    expect(r.f).toBeGreaterThan(1000);
    await db.exec("drop function public.netz_echt_alles_lohnwort_alt_banc(text)");
  }, 600_000);
});

describe("③ le verlauf du Zwilling : mêmes réponses, plus vite", () => {
  it("roh 7/14/28/30, salé (sel fixe), geld_stufe1, eskalation_ketten : md5 identiques", () => {
    const { ms: _a, ...v } = VOR; const { ms: _b, ...n } = NACH;
    expect(n).toEqual(v);
    expect(Object.keys(v)).toHaveLength(10);
  });
  it("libellés réalistes : wortliste au moins 2 fois, lohnwort au moins 1,5 fois plus rapides ; geld_stufe1 pas plus lent", () => {
    const z = `[121100] avant ${J(VOR.ms)} après ${J(NACH.ms)}`; console.log(z); if (process.env.NETZ_PERF_MESSUNG) fs.appendFileSync(process.env.NETZ_PERF_MESSUNG, z + "\n");
    expect(NACH.ms.wortliste * 2).toBeLessThanOrEqual(VOR.ms.wortliste);
    expect(NACH.ms.lohnwort * 1.5).toBeLessThanOrEqual(VOR.ms.lohnwort);
    expect(NACH.ms.geld).toBeLessThan(VOR.ms.geld);
  });
});

describe("④ netz_eskalation_ketten dans les mondes de chaînes", () => {
  it("5 mondes : la réponse d'avant, à l'octet ; juge par étape appelé autant ; au moins un monde non vide", () => {
    expect(Object.keys(ESK)).toHaveLength(5);
    for (const [n, x] of Object.entries(ESK)) { expect([n, x.nach]).toEqual([n, x.vor]); expect([n, x.juge_nach]).toEqual([n, x.juge_vor]); }
    expect(Object.values(ESK).some((x) => x.vor !== "{}" && x.vor !== "null")).toBe(true);
  });
});

describe("⑤ gardes, droits et inverse", () => {
  it("rejouée : rien ne change ; les deux gardes sont indépendantes ; monde partiel : rien posé dans le bloc touché", async () => {
    const jetzt = await corps();
    await db.exec(SQL);
    expect(await corps()).toEqual(jetzt);
    await db.exec("begin");
    try {
      await db.exec(INV);
      expect(await corps()).toEqual(ALT);
      // lohnwort seule autre : le bloc wortliste / eskalation est posé, lohnwort laissée
      await db.exec("create or replace function public.netz_echt_alles_lohnwort(p_text text) returns boolean language sql immutable security definer set search_path = '' as $$ select false $$");
      const l1 = (await corps()).l;
      await db.exec(SQL);
      expect(await corps()).toEqual({ w: jetzt.w, e: jetzt.e, l: l1 });
      await db.exec(INV);
      expect(await corps()).toEqual({ w: ALT.w, e: ALT.e, l: l1 });
      // eskalation_ketten autre : wortliste n'est pas posée seule (ensemble ou rien) ; lohnwort l'est
      await db.exec(`create or replace function public.netz_echt_alles_lohnwort(p_text text) returns boolean language plpgsql immutable security definer set search_path = '' as $$${korpus(M530, "netz_echt_alles_lohnwort")}$$`);
      await db.exec("create or replace function public.netz_eskalation_ketten() returns jsonb language sql stable security definer set search_path = '' as $$ select '{}'::jsonb $$");
      const e1 = (await corps()).e;
      await db.exec(SQL);
      expect(await corps()).toEqual({ w: ALT.w, e: e1, l: jetzt.l });
      await db.exec(INV);
      expect(await corps()).toEqual({ w: ALT.w, e: e1, l: ALT.l });
    } finally { await db.exec("rollback"); }
    expect(await corps()).toEqual(jetzt);
  });
  it("droits identiques à avant (definer, immutable, search_path '', service_role seul) ; l'inverse rend les trois corps d'avant à l'octet", async () => {
    expect(await rechte()).toEqual(RECHTE);
    for (const f of ["netz_schutz_wortliste(text)", "netz_echt_alles_lohnwort(text)"]) {
      const p = (await q(`select prosecdef d, provolatile v, proconfig c, has_function_privilege('authenticated', oid, 'execute') a, has_function_privilege('anon', oid, 'execute') n,
        has_function_privilege('service_role', oid, 'execute') s from pg_proc where oid = $1::regprocedure`, [`public.${f}`]))[0];
      expect([f, p]).toEqual([f, { d: true, v: "i", c: ['search_path=""'], a: false, n: false, s: true }]);
    }
    expect(INV.replace(/--.*$/gm, "")).not.toMatch(/\b(delete|drop|truncate|insert|update)\b/i);
    await db.exec("begin");
    try {
      await db.exec(INV);
      expect(await corps()).toEqual(ALT);
      expect((await q("select prosrc s from pg_proc where oid = 'public.netz_schutz_wortliste(text)'::regprocedure"))[0].s).toBe(korpus(M909, "netz_schutz_wortliste"));
      expect((await q("select prosrc s from pg_proc where oid = 'public.netz_eskalation_ketten()'::regprocedure"))[0].s).toBe(korpus(M909, "netz_eskalation_ketten"));
      expect((await q("select prosrc s from pg_proc where oid = 'public.netz_echt_alles_lohnwort(text)'::regprocedure"))[0].s).toBe(korpus(M530, "netz_echt_alles_lohnwort"));
      expect(await rechte()).toEqual(RECHTE);
    } finally { await db.exec("rollback"); }
  });
});
