// ============================================================
//  AUTO-1214 · HOTFIX LENTEUR 20261214120900 (DOK 14.12, 23:33Z) — netz_schutz_wortliste tient dans le cache des regex.
//  Monde PGlite : TOUTES les migrations SAUF 120900 (= la prod), _netz-volumen.js (500 dossiers, 13 Abläufe, 3 mois), les clés
//  netz:* et zwilling:eskalation* de la carte read_from de PROD (14.12 23:32Z). Puis 120900 jouée dans le MÊME monde.
//   ① le fichier : additif ; le nouveau corps = la FUSION MÉCANIQUE du corps de 20261202000480 (chaque catégorie : ses motifs
//      « v ~ '…' », au caractère près, réunis par « (?:…)|(?:…) », dans le même ordre ; « HU-AU » et le reste à l'octet) ;
//      netz_eskalation_ketten() = le corps de 20261204201950 à l'octet, SEULE l'empreinte A1b change (ancienne → md5 du nouveau corps) ;
//   ② la sortie : identique à 000480 sur un corpus > 60 000 textes (mots des motifs × préfixes × suffixes, ids, noms, titres,
//      signaux du monde, cas limites), les 8 sorties représentées ;
//   ③ netz_zwilling_verlauf_roh (7, 14, 28, 30 jours, sans sel), netz_perf_salzen(roh, sel fixe), netz_geld_stufe1_verlauf(sel fixe),
//      netz_eskalation_ketten() : md5 IDENTIQUES avant / après ; temps avant / après ; wortliste ×185 au moins 5 fois plus rapide ;
//   ④ netz_eskalation_ketten() avant / après dans 5 mondes de chaînes (banc A1b) : identique, et le juge par étape appelé AUTANT
//      de fois (la garde A1b reconnaît la nouvelle liste : même chemin) ;
//   ⑤ droits (wortliste : service_role seul, definer, immutable, search_path '' ; eskalation_ketten : ses droits d'avant) ;
//      l'inverse rend les deux corps d'avant à l'octet (wortliste md5 eea2310…, eskalation_ketten = 201950).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzVolumen } from "./_netz-volumen.js";

const MIG = "20261214120900_netz_wortliste_schnell.sql";
const SQL = fs.readFileSync(`supabase/migrations/${MIG}`, "utf8");
const INV = fs.readFileSync("supabase/rollback/20261214120900_netz_wortliste_schnell_inverse.sql", "utf8");
const M480 = fs.readFileSync("supabase/migrations/20261202000480_netz_schutz_erweitert.sql", "utf8");
const M950 = fs.readFileSync("supabase/migrations/20261204201950_netz_verantwortung_motor.sql", "utf8");
const ALT = "eea2310177bde777023c46848443e43e";   // md5 du corps de 000480, gardé par le lot A1b (201950)
const PROD = {"netz:antrag_art_1204": "an", "netz:audit_bild_1205": "an", "netz:audit_fix_1208": "an", "netz:cockpit_1202": "an", "netz:cockpit_alle_1204": "an", "netz:dossier_profil_aktuell_1208": "an", "netz:draht_qe_1202": "an", "netz:echt_alles_1202": "an", "netz:echt_anwenden_1202": "an", "netz:echt_fortsetzen_1202": "an", "netz:echtbetrieb_freigabe": "an", "netz:ende_fakten_1208": "an", "netz:eskalation_katalog_1213": "an", "netz:frist_mindest_1208": "an", "netz:geld_stufe1_1204": "an", "netz:kette_start_d2_1204": "an", "netz:kunde_stufe3_1204": "an", "netz:leitstand_1201": "an", "netz:leitung_bildschirm_1201": "an", "netz:leitung_entscheid_1201": "an", "netz:lese_reprise_einmal_1123": "an", "netz:material_lage_1204": "an", "netz:motor_1201": "an", "netz:paie_schritt_1204": "an", "netz:pause_fragt_1204": "an", "netz:perf_1202": "an", "netz:profil_empfang_1206": "an", "netz:profil_teile_1206": "an", "netz:profil_verteilung_1207": "an", "netz:qe_saisie_1202": "aus", "netz:qv_vorschlaege_1203": "an", "netz:regel_server_1204": "an", "netz:schritt_ende_1204": "an", "netz:schritt_profil_1207": "an", "netz:schutz_erweitert_1202": "an", "netz:schutz_liste_1202": "an", "netz:signal_einmal_1204": "an", "netz:signal_einmal_kanaele_1204": "an", "netz:signal_kanal_1204": "an", "netz:signale_server_plan_1204": "an", "netz:steuerung_1201": "an", "netz:stufe3_vorschlag_1204": "an", "netz:stufen_1201": "an", "netz:testmodus_1201": "aus", "netz:urlaub_storno_ende_1204": "an", "netz:verteilung_1204": "an", "netz:vorgang_eindeutig_1208": "an", "netz:vorschlaege_folgen_1202": "an", "netz:vorschlag_eindeutig_1208": "an", "netz:zurueck_garde_1205": "an", "netz:zwilling_verlauf_1201": "an", "zwilling:eine_verteilung_1213": "an", "zwilling:eskalation_1204": "an", "zwilling:eskalation_verantwortung_1204": "an"};
const J = JSON.stringify;
const korpus = (s, fn) => { const i = s.indexOf(`create or replace function public.${fn}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const md5 = async (q, x) => (await q("select md5($1) m", [x]))[0].m;

/** la fusion, refaite ici à la main : chaque bloc « -- <catégorie> / if … then return '<x>'; end if; » de 000480. */
function fusion(alt) {
  return alt.replace(/  -- ([a-z]+)[^\n]*\n  if ([\s\S]*?) then\n    return '([a-z]+)';\n  end if;/g, (_m, name, cond, ret) => {
    const pats = [...cond.matchAll(/v ~ '((?:[^']|'')*)'/g)].map((x) => x[1]);
    const andere = [...cond.matchAll(/regexp_replace\(.*?\) ~ '(?:[^']|'')*'/g)].map((x) => x[0]);
    return `  -- ${name}\n  if ${[`v ~ '${pats.map((p) => `(?:${p})`).join("|")}'`, ...andere].join(" or ")} then\n    return '${ret}';\n  end if;`;
  });
}

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const zeit = async (sql, n = 3) => { let b = Infinity; for (let i = 0; i < n; i++) { const t = performance.now(); await q(sql); b = Math.min(b, performance.now() - t); } return Math.round(b); };
async function lesen() {
  const r = {};
  for (const t of [7, 14, 28, 30]) {
    r[`roh${t}`] = (await q(`select md5(public.netz_zwilling_verlauf_roh(${t}, null)::text) m`))[0].m;
    r[`salz${t}`] = (await q(`select md5(public.netz_perf_salzen(public.netz_zwilling_verlauf_roh(${t}, null), 'banc-120900')::text) m`))[0].m;
  }
  r.geld = (await q("select md5(public.netz_geld_stufe1_verlauf('banc-120900')::text) m"))[0].m;
  r.eskalation = (await q("select md5(public.netz_eskalation_ketten()::text) m"))[0].m;
  r.ms = { roh28: await zeit("select public.netz_zwilling_verlauf_roh(28, null)"), geld: await zeit("select public.netz_geld_stufe1_verlauf('banc-120900')"),
    wortliste185: await zeit("select count(public.netz_schutz_wortliste('abc xyz ' || g)) from generate_series(1, 185) g") };
  return r;
}
let VOR, NACH, ESK_RECHTE;
const ESK = {};

const K = (...x) => x.map(([palier, nach_werktagen]) => ({ palier, nach_werktagen }));
const VOLL = K(["erinnerung", 1], ["vertretung", 2], ["leitung", 3], ["gf", 4]);
const klasse = (art, element, fp, kategorie = "frei") => q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
  values ($1, $2, $4, 'Banc 120900', md5($3)) on conflict (art, element) do update set kategorie = excluded.kategorie, fingerabdruck = excluded.fingerabdruck`, [art, element, fp, kategorie]);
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
  ESK_RECHTE = (await q(`select prosecdef d, has_function_privilege('authenticated', oid, 'execute') a, has_function_privilege('anon', oid, 'execute') n,
    has_function_privilege('service_role', oid, 'execute') s from pg_proc where oid = 'public.netz_eskalation_ketten()'::regprocedure`))[0];
  await netzVolumen(db);
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [J(PROD)]);
  VOR = await lesen();
  // ④ les mondes de chaînes, lus AVANT (corps 000480) dans des transactions annulées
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
  it("additif ; une seule fonction ; le corps = la fusion mécanique de 000480 ; mêmes motifs, au caractère", async () => {
    const sansKomm = SQL.replace(/--.*$/gm, "");
    expect(sansKomm).not.toMatch(/\b(delete|drop|truncate|alter table|insert|update)\b/i);
    expect(SQL.match(/create or replace function public\.[a-z_]+/g)).toEqual(["create or replace function public.netz_schutz_wortliste", "create or replace function public.netz_eskalation_ketten"]);
    const alt = korpus(M480, "netz_schutz_wortliste"); const neu = korpus(SQL, "netz_schutz_wortliste");
    expect(neu).toBe(fusion(alt));
    const motive = (s) => [...s.matchAll(/'((?:[^']|'')*)'/g)].map((x) => x[1]);
    const zerlegt = (s) => motive(s).flatMap((m) => (m.startsWith("(?:") ? m.slice(3, -1).split(")|(?:") : [m]));
    expect(zerlegt(neu).sort()).toEqual(zerlegt(alt).sort());
    const regexe = (s) => (s.match(/ ~ '/g) || []).length + (s.match(/regexp_replace\(/g) || []).length;   // motifs compilés par appel
    expect(regexe(neu)).toBe(9);
    expect(regexe(alt)).toBeGreaterThan(32);   // le cache de Postgres : 32 regex par connexion
    expect((await q("select prosrc s from pg_proc where oid = 'public.netz_schutz_wortliste(text)'::regprocedure"))[0].s).toBe(neu);
  });
  it("netz_eskalation_ketten : le corps de 201950, la constante A1b seule remplacée par le md5 du nouveau corps", async () => {
    const neuMd5 = await md5(q, korpus(SQL, "netz_schutz_wortliste"));
    expect(await md5(q, korpus(M480, "netz_schutz_wortliste"))).toBe(ALT);
    const vor = korpus(M950, "netz_eskalation_ketten"); const nach = korpus(SQL, "netz_eskalation_ketten");
    expect(vor.split(ALT)).toHaveLength(2);
    expect(nach).toBe(vor.replace(ALT, neuMd5));
    const zv = vor.split("\n"); const zn = nach.split("\n");
    expect(zn.length).toBe(zv.length);
    expect(zn.filter((z, i) => z !== zv[i])).toHaveLength(1);
    expect((await q("select prosrc s from pg_proc where oid = 'public.netz_eskalation_ketten()'::regprocedure"))[0].s).toBe(nach);
  });
});

describe("② la sortie, identique sur le corpus", () => {
  it("> 60 000 textes, 0 écart, les 8 sorties représentées", async () => {
    const i480 = M480.indexOf("create or replace function public.netz_schutz_wortliste(");
    await db.exec(M480.slice(i480, M480.indexOf("$$;", M480.indexOf("as $$", i480) + 5) + 3).replace("public.netz_schutz_wortliste(", "public.netz_schutz_wortliste_alt_banc("));   // le corps de 000480, sous un autre nom
    const alt = korpus(M480, "netz_schutz_wortliste");
    const toks = new Set();
    for (const m of alt.matchAll(/'((?:[^']|'')*)'/g)) for (const t of m[1].split(/[|()?!<:[\]\\^$*+]/)) if (t && t.length > 1) toks.add(t.replace(/^-|-$/g, ""));
    const echt = (await q(`select distinct x from (select s.element x from public.netz_schutz_klassen s union select id from public.tagesbericht_ablaeufe
      union select name from public.tagesbericht_ablaeufe union select signal from public.netz_motor_aktionen union select quelle from public.tagesbericht_netz_vorschlaege
      union select s->>'titel' from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s) z where x is not null`)).map((r) => r.x);
    const vor = ["", " ", "x", "ab", "ver", "-", "_", "1 ", "co2-", "massen", "personen", "versicherungs", "hu ", "e-"];
    const nach = ["", " ", "en", "ung", "t", "te", "ten", "e", "_x", "-x", "rung", "stoff", "tte", "wohnung", "geraet", " 2"];
    const k = new Set(echt);
    for (const t of toks) for (const a of vor) for (const b of nach) k.add(a + t + b);
    for (const t of ["HU-AU", "hu+au", "hu - au", "e-au", "eau", "au", "Ärger Übel", "Straße", "KW 12", "kw12", "steuerung", "steuerte", "steuer", "Auslagerung", "auslage", "Kassette", "kasse",
      "zuschlagstoff", "zuschlag", "Ferienwohnung", "ferien", "Versicherungsprämie", "prämie", "Personenbeförderung", "beförderung", "vertragen", "vertrag", "co2-bilanz", "bilanz",
      "projekt_altlasten_steuer", "bilanz_eingang", "a|b", "ln", "LN-Versand", "gezahlt", "zahlen", null, ""]) k.add(t);
    const liste = [...k];
    const r = await q("select x, public.netz_schutz_wortliste_alt_banc(x) a, public.netz_schutz_wortliste(x) n from unnest($1::text[]) x", [liste]);
    expect(liste.length).toBeGreaterThan(60000);
    if (process.env.NETZ_PERF_MESSUNG) fs.appendFileSync(process.env.NETZ_PERF_MESSUNG, `[120900] corpus ${liste.length}\n`);
    expect(r.filter((x) => x.a !== x.n)).toEqual([]);
    expect(new Set(r.map((x) => x.a))).toEqual(new Set([null, "paie", "plan", "person", "signatur", "kunde", "geld", "irreversibel"]));
    await db.exec("drop function public.netz_schutz_wortliste_alt_banc(text)");
  }, 600_000);
});

describe("③ le verlauf du Zwilling : mêmes réponses, plus vite", () => {
  it("roh 7/14/28/30, salé (sel fixe), geld_stufe1, eskalation_ketten : md5 identiques", () => {
    const { ms: _a, ...v } = VOR; const { ms: _b, ...n } = NACH;
    expect(n).toEqual(v);
    expect(Object.keys(v)).toHaveLength(10);
  });
  it("wortliste ×185 : au moins 5 fois plus rapide ; geld_stufe1 et roh(28) pas plus lents", () => {
    const z = `[120900] avant ${J(VOR.ms)} après ${J(NACH.ms)}`; console.log(z); if (process.env.NETZ_PERF_MESSUNG) fs.appendFileSync(process.env.NETZ_PERF_MESSUNG, z + "\n");
    expect(NACH.ms.wortliste185 * 5).toBeLessThanOrEqual(VOR.ms.wortliste185);
    // SRV2 636000 (24.12.2026) : le verdict est gardé d'une demande à l'autre, donc AVANT est déjà rapide (geld 240 → 42 ms, roh28 802 → 430-590 ms) : « pas plus lents » se lit avec la marge du chronomètre
    expect(NACH.ms.geld).toBeLessThan(VOR.ms.geld * 1.5);
    expect(NACH.ms.roh28).toBeLessThan(VOR.ms.roh28 * 1.5);
  });
});

describe("④ netz_eskalation_ketten dans les mondes de chaînes", () => {
  it("5 mondes : la réponse d'avant, à l'octet ; au moins un monde non vide", () => {
    expect(Object.keys(ESK)).toHaveLength(5);
    for (const [n, x] of Object.entries(ESK)) { expect([n, x.nach]).toEqual([n, x.vor]); expect([n, x.juge_nach]).toEqual([n, x.juge_vor]); }
    expect(Object.values(ESK).some((x) => x.vor !== "{}" && x.vor !== "null")).toBe(true);
  });
});

describe("⑤ garde des corps, droits et inverse", () => {
  it("rejouée : rien ne change ; monde partiel (eskalation_ketten ≠ 201950) : rien posé, wortliste d'avant gardée", async () => {
    const corps = async () => (await q(`select (select md5(prosrc) from pg_proc where oid = 'public.netz_schutz_wortliste(text)'::regprocedure) w,
      (select md5(prosrc) from pg_proc where oid = 'public.netz_eskalation_ketten()'::regprocedure) e`))[0];
    const jetzt = await corps();
    await db.exec(SQL);
    expect(await corps()).toEqual(jetzt);
    await db.exec("begin");
    try {
      await db.exec(INV);
      const alt = await corps();
      expect(alt.w).toBe(ALT);
      await db.exec("create or replace function public.netz_eskalation_ketten() returns jsonb language sql stable security definer set search_path = '' as $$ select '{}'::jsonb $$");
      const teil = await corps();
      await db.exec(SQL);
      expect(await corps()).toEqual(teil);   // monde partiel : la migration ne pose rien
      await db.exec(INV);
      expect(await corps()).toEqual(teil);   // et l'inverse ne rend rien
    } finally { await db.exec("rollback"); }
    expect(await corps()).toEqual(jetzt);
  });
  it("droits ; l'inverse rend les deux corps d'avant, à l'octet", async () => {
    const p = (await q(`select prosecdef d, provolatile v, proconfig c, has_function_privilege('authenticated', oid, 'execute') a, has_function_privilege('anon', oid, 'execute') n,
      has_function_privilege('service_role', oid, 'execute') s from pg_proc where oid = 'public.netz_schutz_wortliste(text)'::regprocedure`))[0];
    expect(p).toMatchObject({ d: true, v: "i", a: false, n: false, s: true });
    expect(p.c).toEqual(['search_path=""']);
    const e = (await q(`select prosecdef d, has_function_privilege('authenticated', oid, 'execute') a, has_function_privilege('anon', oid, 'execute') n,
      has_function_privilege('service_role', oid, 'execute') s from pg_proc where oid = 'public.netz_eskalation_ketten()'::regprocedure`))[0];
    expect(e).toEqual(ESK_RECHTE);
    expect(INV.replace(/--.*$/gm, "")).not.toMatch(/\b(delete|drop|truncate|insert|update)\b/i);
    await db.exec("begin");
    try {
      await db.exec(INV);
      expect((await q("select md5(prosrc) m from pg_proc where oid = 'public.netz_schutz_wortliste(text)'::regprocedure"))[0].m).toBe(ALT);
      expect((await q("select prosrc s from pg_proc where oid = 'public.netz_eskalation_ketten()'::regprocedure"))[0].s).toBe(korpus(M950, "netz_eskalation_ketten"));
      expect(korpus(INV, "netz_schutz_wortliste")).toBe(korpus(M480, "netz_schutz_wortliste"));
      expect(await md5(q, korpus(M480, "netz_schutz_wortliste"))).toBe("eea2310177bde777023c46848443e43e");
    } finally { await db.exec("rollback"); }
  });
});
