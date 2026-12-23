// ============================================================
//  M10 · LOT T15-bis (04.12.2026, décision M10 59) — les signaux du plan deviennent des FAITS DU SERVEUR
//  (20261204202100, clé netz:signale_server_plan_1204). Socle + S22 (« Schicht auf Problem-Status »).
//  PGlite, toutes les migrations, droits de production. DONNÉES INVENTÉES (Kästen « Baustelle n », sids « s1-t15b-* »).
//  Aucun nom de personne (aucune ligne de personne n'est écrite), aucune donnée de paie.
//   ⓪ rouge avant : sans la migration, aucun fait du plan (les aides n'existent pas : 42883) ; AUS = hier à l'octet
//      (md5 de toutes les autres fonctions, de app_state et de app_config : monde SANS = monde AVEC ; le groupe
//      « plan » redéfini, lignes « -- lot T15-bis » retirées = le corps d'hier à l'octet)
//   ① AUS : Netz éteint → { aus } ; clé absente / « aus » / « AN » → [] AVANT toute lecture (plan_wochen retirée)
//   ② égalité serveur = navigateur sur des semaines ÉCRITES par plan_woche_schreiben et relues par plan_woche_lesen
//      (le chemin du navigateur : unpackWeek → problemSchichten), sid compris ; semaine du jour de Berlin : bords de
//      semaine (dimanche / lundi), passage à l'heure d'hiver (25.10.2026) et d'été (28.03.2027), fin d'année (KW 53)
//   ③ égalité sur 400 semaines compactes tirées au sort (graine fixe) : espaces Unicode, statut non textuel,
//      marques, sid absent (pont FNV-1a, caractères hors du plan de base), jours au-delà du 7e
//   ④ lecture seule (STABLE ; app_state, app_config, plan inchangés) · ⑤ droits 42501 · ⑥ inverse (55000 sous AN,
//      aller-retour : mêmes définitions)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";
import { unpackWeek, problemSchichten } from "../../lib/woche.js";
import { T15BIS_LOT, T15BIS_MIGRATIONEN, T15BIS_NEU, T15BIS_ABHAENGIG, abhaengigNeu } from "./_t15bis.js";   // M40-T15C : le lot a plusieurs migrations (une par règle) — le monde SANS les retire toutes, l'inverse se joue à rebours

const SCHLUESSEL = "netz:signale_server_plan_1204";
const MIGRATION = "20261204202100_netz_signale_server_plan.sql";
const INVERSE = "20261204202100_netz_signale_server_plan_inverse.sql";
const GRUPPE = "tagesbericht_netz_ereignisse_plan";   // le groupe « plan » EXISTANT (20261128900800), redéfini + 3 lignes « -- lot T15-bis »
const NEU = ["netz_plan_server_fakten", "netz_plan_d2_baustelle", "netz_plan_schicht_problem", "netz_plan_sid", "netz_plan_fnv1a", "netz_plan_js_clean",
  "netz_plan_js_trim", "netz_plan_js_text", "netz_plan_js_wahr"];
const SCHREIBER = "chefin";
const J = (x) => JSON.stringify(x);

// ——— une journée compacte (packWeek) : 0 uhrzeit · 1 kunde · 2 anr · 6 status · 13 sid · 15 marken ———
const tag = ({ uhrzeit = "07:00-16:00", kunde = "Kunde A", anr = "A-1", status = "", sid, marken } = {}) => {
  const a = [uhrzeit, kunde, anr, "", "", "", status, "", "", "", "", "", ""];
  if (sid !== undefined || marken !== undefined) a.push(sid === undefined ? "" : sid);
  if (marken !== undefined) a.push("", marken);
  return a;
};
const kasten = (n, d) => ({ a: `Teststraße ${n}`, rn: "", t: Array.from({ length: 7 }, () => `Baustelle ${n}`), d, p: [], m: [] });
const leer = () => tag({ uhrzeit: "", kunde: "", anr: "" });

// les semaines écrites (lundi → semaine) : chaque cas de bord a sa Schicht « Problem » nommée
const WOCHEN = {
  "2026-11-30": { tag: "30.11-06.12.26", blocks: [
    kasten(1, [tag({ status: "Problem", sid: "s1-t15b-a" }), tag({ status: " Problem ", sid: "s1-t15b-b" }), tag({ status: "Problem ", sid: "s1-t15b-c" }),
      tag({ status: "problem", sid: "s1-t15b-d" }), tag({ status: "Erfolgreich", sid: "s1-t15b-e" }), leer(), tag({ uhrzeit: "", kunde: "", anr: "", status: "Problem", sid: "s1-t15b-f" })]),
    kasten(2, [tag({ uhrzeit: "", kunde: "", anr: "", status: "Problem", sid: "s1-t15b-g", marken: { geplant: true } }),
      tag({ status: "Problem", sid: "  s1-t15b-h  " }), tag({ status: "Problem" }), tag({ status: "Problem", sid: "s1 kaputt" }), leer(), leer(), tag({ status: "Storniert" })]),
  ] },
  "2026-10-19": { tag: "19.10-25.10.26", blocks: [kasten(3, [leer(), leer(), leer(), leer(), leer(), leer(), tag({ status: "Problem", sid: "s1-t15b-so-winter" })])] },
  "2026-10-26": { tag: "26.10-01.11.26", blocks: [kasten(4, [tag({ status: "Problem", sid: "s1-t15b-mo-winter" }), leer(), leer(), leer(), leer(), leer(), leer()])] },
  "2027-03-22": { tag: "22.03-28.03.27", blocks: [kasten(5, [leer(), leer(), leer(), leer(), leer(), leer(), tag({ status: "Problem", sid: "s1-t15b-so-sommer" })])] },
  "2027-03-29": { tag: "29.03-04.04.27", blocks: [kasten(6, [tag({ status: "Problem", sid: "s1-t15b-mo-sommer" }), leer(), leer(), leer(), leer(), leer(), leer()])] },
  "2026-12-28": { tag: "28.12-03.01.27", blocks: [kasten(7, [leer(), leer(), leer(), tag({ status: "Problem", sid: "s1-t15b-silvester" }), tag({ status: "Problem" }), leer(), tag({ status: "Problem", sid: "s1-t15b-so-kw53" })])] },
  "2027-01-04": { tag: "04.01-10.01.27", blocks: [kasten(8, [tag({ status: "Problem", sid: "s1-t15b-kw1" }), leer(), leer(), leer(), leer(), leer(), leer()])] },
};
// le jour du Tagesbericht → le lundi de sa semaine (bords de semaine, heure d'été / d'hiver, fin d'année)
const TAGE = [["2026-12-04", "2026-11-30"], ["2026-11-30", "2026-11-30"], ["2026-12-06", "2026-11-30"], ["2026-10-25", "2026-10-19"],
  ["2026-10-26", "2026-10-26"], ["2027-03-28", "2027-03-22"], ["2027-03-29", "2027-03-29"], ["2026-12-31", "2026-12-28"],
  ["2027-01-03", "2026-12-28"], ["2027-01-04", "2027-01-04"], ["2026-12-07", null]];

let db; let da = false; let HIER = null;   // l'état du monde SANS la migration (⓪), relu par l'inverse (⑥)
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (cle, wert) => db.exec(wert == null
  ? `update public.app_config set value = value - '${cle}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);
const gruppe = async () => (await q("select public.tagesbericht_netz_ereignisse_plan() r"))[0].r;
const heute = (t) => q("select set_config('tb.heute', $1, false)", [t]);
const lesen = async (wtag) => als(db, SCHREIBER, async () => (await q("select public.plan_woche_lesen($1) r", [wtag]))[0].r);
// le navigateur : la semaine relue → unpackWeek → problemSchichten, chaque Schicht avec son sid
const browser = (woche) => { const w = unpackWeek(woche); return problemSchichten(w).map((b) => ({ block: b.block, tag: b.tag, sid: w.blocks[b.block].days[b.tag].sid })); };
const server = async (woche) => (await q("select public.netz_plan_schicht_problem($1::jsonb) r", [J(woche)]))[0].r;
const ID = /^[A-Za-z0-9_.-]{1,71}$/;
const ABH_NEU = abhaengigNeu((f) => fs.readFileSync(path.join(process.cwd(), f), "utf8"));   // rot-c : fonctions des migrations postérieures qui exigent le lot
const proc = async () => (await q(`select md5(string_agg(p.oid::regprocedure::text || coalesce(p.prosrc, '') || coalesce(array_to_string(p.proconfig, ','), '')
  || coalesce(p.proacl::text, '') || p.provolatile::text || p.prosecdef::text, '|' order by p.oid::regprocedure::text)) m
  from pg_proc p where p.pronamespace = 'public'::regnamespace and not (p.proname = any ($1))`, [[...T15BIS_NEU, GRUPPE, "tagesbericht_heute", ...ABH_NEU]]))[0].m;   // rot-c : hors les fonctions des migrations qui exigent le lot   // tagesbericht_heute : réécrite par ce banc (jour fixé)
const stand = async () => J((await q(`select (select md5(string_agg(key || coalesce(value::text, ''), '|' order by key)) from public.app_state) s,
  (select md5(string_agg(key || value::text, '|' order by key)) from public.app_config) c,
  (select md5(string_agg(s.id::text || coalesce(s.roh::text, ''), '|' order by s.id)) from public.schichten s) p,
  (select md5(string_agg(w.id::text || w.tag || coalesce(w.kopf::text, ''), '|' order by w.id)) from public.plan_wochen w) w`))[0]);

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ["20261223649000_plan_fakten_gemerkt_1223.sql"] }); // C2-VITESSE-SERVEUR 23.12. : ce banc juge le corps d'avant 20261223649000 ; le nouveau a son banc (c2-plan-fakten-1223)
  da = (await q("select to_regprocedure('public.netz_plan_server_fakten(date)') f"))[0].f !== null;
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), '')::date, (now() at time zone 'Europe/Berlin')::date) $$;`);
  for (const [monday, w] of Object.entries(WOCHEN)) {
    const r = await als(db, SCHREIBER, async () => (await q("select public.plan_woche_schreiben($1, $2::jsonb, null) r", [w.tag, J({ tag: w.tag, monday, blocks: w.blocks })]))[0].r);
    expect(r && r.ok !== false, `${w.tag} ${J(r)}`).toBe(true);
  }
}, 900000);
afterAll(async () => { await db?.close(); });

describe("T15-bis ⓪ rouge avant · AUS = hier à l'octet", () => {
  it("sans la migration : aides absentes (42883), aucun fait du plan clé AN ; fonctions d'hier, app_state, app_config identiques ; le groupe redéfini sans ses lignes T15-bis = le corps d'hier", async () => {
    expect(da).toBe(true);
    const m = async (d, extra = []) => (await d.query(`select md5(string_agg(p.oid::regprocedure::text || coalesce(p.prosrc, '') || coalesce(array_to_string(p.proconfig, ','), '')
      || coalesce(p.proacl::text, '') || p.provolatile::text || p.prosecdef::text, '|' order by p.oid::regprocedure::text)) m
      from pg_proc p where p.pronamespace = 'public'::regnamespace and not (p.proname = any ($1))`, [[...T15BIS_NEU, GRUPPE, ...ABH_NEU, ...extra]])).rows[0].m;
    // state:eventlog_stand.stand = l'heure où le monde a été construit (seule valeur horodatée ; les deux mondes ne naissent pas à la même seconde)
    const s2 = async (d) => J((await d.query(`select (select md5(string_agg(key || coalesce(case when key = 'state:eventlog_stand' and jsonb_typeof(value::jsonb) = 'object'
      then (value::jsonb - 'stand')::text else value::text end, ''), '|' order by key)) from public.app_state) s,
      (select md5(string_agg(key || value::text, '|' order by key)) from public.app_config) c`)).rows[0]);
    const g = async (d) => (await d.query(`select p.prosrc s, coalesce(p.proacl::text, '') a, array_to_string(p.proconfig, ',') c, p.provolatile v, p.prosecdef d, pg_get_functiondef(p.oid) f
      from pg_proc p where p.oid = 'public.tagesbericht_netz_ereignisse_plan()'::regprocedure`)).rows[0];
    const ohne = await basisAufbauen({ ohne: [...T15BIS_MIGRATIONEN, ...T15BIS_ABHAENGIG, "20261223649000_plan_fakten_gemerkt_1223.sql"] });   // rot-c : sans le lot, ses dépendantes (garde P0001) ne se posent pas
    try {
      HIER = { m: await m(ohne), g: await g(ohne), mh: await m(ohne, ["tagesbericht_heute"]), s: await s2(ohne) };   // AVANT l'essai clé AN ci-dessous
      expect(await code(ohne.query("select public.netz_plan_schicht_problem('{}'::jsonb)"))).toBe("42883");
      await ohne.exec(`insert into public.app_config (key, value) values ('read_from', '{"tagesbericht:netz": "an", "${SCHLUESSEL}": "an"}'::jsonb)
        on conflict (key) do update set value = public.app_config.value || excluded.value`);
      expect((await ohne.query("select public.tagesbericht_netz_ereignisse_plan() r")).rows[0].r).toEqual([]);   // rouge : clé AN, aucun fait du plan
      await ohne.exec(`update public.app_config set value = value - 'tagesbericht:netz' - '${SCHLUESSEL}' where key = 'read_from'`);
      const frisch = await basisAufbauen({ ohne: ["20261223649000_plan_fakten_gemerkt_1223.sql"] }); // C2-VITESSE-SERVEUR 23.12. : ce banc juge le corps d'avant 20261223649000 ; le nouveau a son banc (c2-plan-fakten-1223)
      try {
        expect(await m(frisch)).toBe(HIER.m);
        expect(await s2(frisch)).toBe(HIER.s);
        const gf = await g(frisch);
        const ohneT15b = (t) => t.split("\n").filter((l) => !l.includes("-- lot T15-bis")).join("\n");
        expect(gf.s).not.toBe(HIER.g.s);
        expect(ohneT15b(gf.s)).toBe(HIER.g.s);
        expect({ a: gf.a, c: gf.c, v: gf.v, d: gf.d }).toEqual({ a: HIER.g.a, c: HIER.g.c, v: HIER.g.v, d: HIER.g.d });
        expect(gf.s.split("\n").filter((l) => l.includes("-- lot T15-bis")).length).toBe(3);
        expect((await frisch.query("select public.tagesbericht_netz_ereignisse_plan() r")).rows[0].r).toEqual({ aus: true });
      } finally { await frisch.close(); }
    } finally { await ohne.close(); }
  }, 1800000);
});

describe("T15-bis ① AUS : rien lu, rien rendu", () => {
  it("Netz éteint : { aus } ; clé absente, « aus » ou « AN » : [] — même plan_wochen retirée (AVANT toute lecture)", async () => {
    await heute("2026-12-04");
    await schalter(SCHLUESSEL, "an");
    expect(await gruppe()).toEqual({ aus: true });
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", "an");
    for (const w of [null, "aus", "AN"]) {
      await schalter(SCHLUESSEL, w);
      await db.exec("begin"); try {
        await db.exec("alter table public.plan_wochen rename to plan_wochen_t15b_weg");
        expect(await gruppe(), String(w)).toEqual([]);
      } finally { await db.exec("rollback"); }
    }
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null);
  });
  it("la réponse D2 « Baustelle abgeschlossen » d'hier est la même, clé T15-bis AN ou absente (les faits du plan s'y ajoutent seulement)", async () => {
    await heute("2026-12-04");
    await db.exec("begin"); try {
      await q(`insert into public.baustellen (name, status, updated_at) values ('T15b Baustelle 1', 'abgeschlossen', '2026-12-01T10:00:00Z'),
        ('T15b Baustelle 2', 'abgeschlossen', '2026-10-01T10:00:00Z'), ('T15b Baustelle 3', 'aktiv', '2026-12-01T10:00:00Z')`);
      await schalter("tagesbericht:netz", "an"); await schalter("tagesbericht:netz_baustelle_abgeschlossen", "an");
      const aus = await gruppe();
      expect(aus.length).toBeGreaterThanOrEqual(1);
      expect(aus.every((x) => x.typ === "plan:baustelle_abgeschlossen")).toBe(true);
      await schalter(SCHLUESSEL, "an");
      const an = await gruppe();
      expect(an.filter((x) => x.typ === "plan:baustelle_abgeschlossen")).toEqual(aus);
      expect(an.filter((x) => x.typ === "plan:schicht_problem").length).toBeGreaterThan(0);
      await schalter("tagesbericht:netz_baustelle_abgeschlossen", null);
      expect((await gruppe()).filter((x) => x.typ === "plan:baustelle_abgeschlossen")).toEqual([]);
    } finally { await db.exec("rollback"); }
  });
});

describe("T15-bis ② égalité serveur = navigateur, semaines écrites et relues par le chemin réel", () => {
  it("chaque semaine : netz_plan_schicht_problem(plan_woche_lesen) = problemSchichten(unpackWeek(plan_woche_lesen)), sid compris", async () => {
    let n = 0;
    for (const w of Object.values(WOCHEN)) {
      const r = await lesen(w.tag);
      expect(r && r.woche, `${w.tag} ${J(r)}`).toBeTruthy();
      const b = browser(r.woche);
      expect(await server(r.woche), w.tag).toEqual(b);
      n += b.length;
    }
    // la semaine d'essai : a, b (espaces), c (NBSP), g (marque geplant), h (sid entouré d'espaces), le pont dérivé, « s1 kaputt »
    const r = await lesen(WOCHEN["2026-11-30"].tag);
    expect(browser(r.woche).map((x) => x.sid)).toEqual(["s1-t15b-a", "s1-t15b-b", "s1-t15b-c", "s1-t15b-g", "s1-t15b-h", expect.stringMatching(/^s0-[0-9a-f]{8}$/), "s1 kaputt"]);
    expect(n).toBe(15);
  });
  it("le groupe, clé AN : les faits de la semaine du jour de Berlin = les sids du navigateur (ids lisibles) ; bords de semaine, heure d'été / d'hiver, fin d'année", async () => {
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an");
    try {
      for (const [t, monday] of TAGE) {
        await heute(t);
        const soll = monday ? [...new Set(browser((await lesen(WOCHEN[monday].tag)).woche).map((x) => x.sid).filter((s) => ID.test(s)))].sort()
          .map((objekt) => ({ typ: "plan:schicht_problem", objekt })) : [];
        expect(await gruppe(), t).toEqual(soll);
      }
      await heute("2026-12-04");
      expect((await gruppe()).map((x) => x.objekt)).not.toContain("s1 kaputt");
    } finally { await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null); }
  });
});

describe("T15-bis ③ égalité sur des semaines tirées au sort", () => {
  it("400 semaines compactes (graine fixe) : serveur = navigateur, à l'objet près", async () => {
    let s = 20261204;
    const r = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
    const pick = (l) => l[Math.floor(r() * l.length)];
    const STATUS = ["", "Problem", " Problem", "Problem ", "\tProblem\n", "Pro blem", "problem", "Problem ", "　Problem", "Problem﻿",
      ["Problem"], [" Problem "], ["Pro", "blem"], 0, 1, null, true, false, "Erfolgreich", "Storniert", { s: "Problem" }];
    const WAHR = ["", "07:00", 0, 1, null, true, false, [], {}, " ", "0"];
    const SID = [undefined, "", "  ", "s1-x", " s1-y ", "s1 z", null, 7, ["s1", "q"], "s1-ä"];
    const MARKEN = [undefined, null, { geplant: true }, { geplant: 1 }, { geplant: "1" }, { geplant: "x" }, { geplant: "X" }, { geplant: "ja" }, { geplant: 2 }, [], "geplant", { ohneMaterial: true }];
    const TAGS = ["30.11-06.12.26", "KW 49 ✓", "😀 woche", "", 49, null, undefined];
    let probleme = 0;
    for (let i = 0; i < 400; i++) {
      const blocks = Array.from({ length: 1 + Math.floor(r() * 3) }, () => ({ a: "x", t: ["B"], d: Array.from({ length: Math.floor(r() * 9) }, () => {
        if (r() < 0.1) return pick([null, 0, "abc", { a: 1 }]);
        const a = [pick(WAHR), pick(WAHR), pick(WAHR), "", "", "", pick(STATUS), "", "", "", "", "", ""];
        const sid = pick(SID), mk = pick(MARKEN);
        if (sid !== undefined || mk !== undefined) a.push(sid === undefined ? "" : sid);
        if (mk !== undefined) a.push("", mk);
        return a;
      }) }));
      const t = pick(TAGS);
      const woche = { ...(t === undefined ? {} : { tag: t }), monday: "2026-11-30", blocks };
      const b = browser(JSON.parse(J(woche)));
      probleme += b.length;
      expect(await server(woche), `#${i} ${J(woche)}`).toEqual(b);
    }
    expect(probleme).toBeGreaterThan(50);
  }, 600000);
});

describe("T15-bis ④ lecture seule", () => {
  it("STABLE / IMMUTABLE ; un passage clé AN ne change ni app_state, ni app_config, ni le plan", async () => {
    const v = await q("select proname, provolatile from pg_proc where pronamespace = 'public'::regnamespace and proname = any ($1) order by 1", [NEU]);
    const STABIL = ["netz_plan_server_fakten", "netz_plan_d2_baustelle"];
    expect(v.filter((x) => STABIL.includes(x.proname)).map((x) => x.provolatile)).toEqual(["s", "s"]);
    expect(v.filter((x) => !STABIL.includes(x.proname)).every((x) => x.provolatile === "i")).toBe(true);
    expect((await q("select provolatile v from pg_proc where oid = 'public.tagesbericht_netz_ereignisse_plan()'::regprocedure"))[0].v).toBe("s");
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an"); await heute("2026-12-04");
    const vor = await stand();
    await gruppe(); await gruppe();
    const nach = await stand();
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null);
    expect(nach).toBe(vor);
  });
});

describe("T15-bis ⑤ droits", () => {
  it("chaque fonction neuve : 42501 pour tout compte connecté ; service_role seul ; SECURITY DEFINER et search_path '' pour le groupe", async () => {
    const sig = (await q("select p.oid::regprocedure::text s from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = any ($1)", [[...NEU, GRUPPE]])).map((x) => x.s);
    expect(sig.length).toBe(NEU.length + 1);
    for (const s of sig) {
      const d = (await q(`select has_function_privilege('authenticated', $1::regprocedure, 'execute') au, has_function_privilege('anon', $1::regprocedure, 'execute') an,
        has_function_privilege('service_role', $1::regprocedure, 'execute') sr, p.proconfig c from pg_proc p where p.oid = $1::regprocedure`, [s]))[0];
      expect({ au: d.au, an: d.an, sr: d.sr, c: d.c }, s).toEqual({ au: false, an: false, sr: true, c: ['search_path=""'] });
    }
    for (const f of ["tagesbericht_netz_ereignisse_plan()", "netz_plan_server_fakten(date)", "netz_plan_d2_baustelle(jsonb,date)"])
      expect((await q("select prosecdef d from pg_proc where oid = $1::regprocedure", [`public.${f}`]))[0].d, f).toBe(true);
    for (const k of [SCHREIBER, "ma"]) {
      expect(await als(db, k, () => code(q("select public.tagesbericht_netz_ereignisse_plan()"))), k).toBe("42501");
      expect(await als(db, k, () => code(q("select public.netz_plan_schicht_problem('{}'::jsonb)"))), k).toBe("42501");
    }
  });
});

describe("T15-bis ⑥ inverse", () => {
  it("55000 sous clé AN ; éteinte : retire les objets neufs ; rejouer la migration rend les mêmes définitions (aller-retour)", async () => {
    const inv = [...T15BIS_LOT].reverse().map((x) => fs.readFileSync(path.join(process.cwd(), "supabase/rollback", x.inverse), "utf8")).join("\n");   // à rebours : la dernière règle d'abord
    const mig = T15BIS_LOT.map((x) => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", x.migration), "utf8")).join("\n");
    expect(T15BIS_LOT[0].migration).toBe(MIGRATION); expect(T15BIS_LOT[0].inverse).toBe(INVERSE);
    const def = async () => (await q(`select md5(string_agg(pg_get_functiondef(p.oid) || coalesce(p.proacl::text, ''), '|' order by p.oid::regprocedure::text)) m
      from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = any ($1)`, [T15BIS_NEU]))[0].m;
    const vorher = await def(); const gdef = async () => (await q("select pg_get_functiondef('public.tagesbericht_netz_ereignisse_plan()'::regprocedure) f"))[0].f;
    const gvorher = await gdef();
    await schalter(SCHLUESSEL, "an");
    expect(await code(db.exec(inv))).toBe("55000");
    expect(await def()).toBe(vorher);
    await schalter(SCHLUESSEL, null);
    await db.exec(inv);
    expect((await q("select count(*)::int n from pg_proc where pronamespace = 'public'::regnamespace and proname = any ($1)", [T15BIS_NEU]))[0].n).toBe(0);
    expect(await proc()).toBe(HIER.mh);   // toutes les autres fonctions : celles du monde SANS la migration
    expect(await gdef()).toBe(HIER.g.f);   // le groupe « plan » : le corps d'hier à l'octet
    expect((await q("select coalesce(proacl::text, '') a from pg_proc where oid = 'public.tagesbericht_netz_ereignisse_plan()'::regprocedure"))[0].a).toBe(HIER.g.a);
    await db.exec(inv);   // rejouable
    await db.exec(mig);
    expect(await def()).toBe(vorher);
    expect(await gdef()).toBe(gvorher);
    expect(crypto.createHash("md5").update(mig).digest("hex")).toMatch(/^[0-9a-f]{32}$/);
  });
});
