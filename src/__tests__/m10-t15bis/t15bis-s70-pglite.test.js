// ============================================================
//  M10 · LOT T15-bis — S70 « Fahrt nach Planänderung » LU AU SERVEUR (20261204202130, clé netz:signale_server_plan_1204).
//  PGlite, toutes les migrations, droits de production. DONNÉES INVENTÉES (covoiturages « fg-t15c-* », « Testperson … »,
//  chantiers « Baustelle T15C n »). Ni Stamm, ni paie, ni Kraftstoff.
//  Le juge du navigateur : fahrgemeinschaft/menue.js#fahrtNachPlanaenderungListe (semaine ouverte), fgAktualitaet, fgNichtDabei.
//   ⓪ netz_plan_server_fakten : le corps de 20261204202120 à l'octet + UNE ligne (S70)
//   ① AUS : clé absente → rien lu ; source illisible → aucun fait S70
//   ② chemin réel (plan_woche_schreiben → plan_woche_lesen → unpackWeek → weekEinsaetze), jour du Tagesbericht aux bords :
//      dimanche / lundi, heure d'hiver, heure d'été, KW 53 ; les cas du navigateur = les faits (objet = l'id du covoiturage)
//   ③ 1000 semaines × covoiturages tirés au sort : netz_plan_fahrt_planaenderung = fahrtNachPlanaenderungListe, cas par cas
//      (clé, jour, « fahrer_weg » / « platz_frei ») ; écart écrit : un cas sans id n'a pas d'objet
//   ④ lecture seule · ⑤ droits 42501 · ⑥ inverse (à rebours ; 55000 sous AN ; aller-retour)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";
import { unpackWeek, weekEinsaetze } from "../../lib/woche.js";
import { fahrtNachPlanaenderungListe } from "../../modules/fahrgemeinschaft/menue.js";
import { T15BIS_LOT, koerperAus, rundgang } from "./_t15bis.js";

const SCHLUESSEL = "netz:signale_server_plan_1204";
const S70 = T15BIS_LOT.find((x) => x.regel === "S70");
const FAKT = "plan:fahrt_nach_planaenderung";
const PRAEFIX = "fahrt_nach_planaenderung_";
const ID = /^[A-Za-z0-9_.-]{1,71}$/;
const J = (x) => JSON.stringify(x);
const plus = (tag, n) => new Date(Date.UTC(+tag.slice(0, 4), +tag.slice(5, 7) - 1, +tag.slice(8, 10) + n)).toISOString().slice(0, 10);
const montagVon = (tag) => { const d = new Date(`${tag}T12:00:00Z`); return plus(tag, -((d.getUTCDay() + 6) % 7)); };
const wtag = (m) => { const s = plus(m, 6); return `${m.slice(8, 10)}.${m.slice(5, 7)}-${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(2, 4)}`; };
const lesenDatei = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");

// ——— le monde inventé : un chantier, trois personnes au plan (Zwei stornée le mardi), un covoiturage par jour et par cas ———
const tagZ = (status = "") => ["07:00-16:00", "Kunde T", "A-1", "", "", "", status, "", "", "", "", "", ""];
const pz = (name, maId) => ["Sakra", name, "", "", maId, ""];
const woche = (m) => ({ tag: wtag(m), monday: new Date(`${m}T00:00:00`).toISOString(), blocks: [
  { a: "x", rn: "", t: Array(7).fill("Baustelle T15C 1"), d: Array.from({ length: 7 }, () => tagZ()), m: [],
    p: [Array.from({ length: 7 }, () => pz("Testperson Eins", "ma-t15c-1")), Array.from({ length: 7 }, (_, d) => pz(d === 1 ? "" : "Testperson Zwei", "ma-t15c-2")),
      Array.from({ length: 7 }, () => pz("Testperson Drei", "ma-t15c-3"))] },
] });
const p = (name, maId) => ({ name, maId });
const fgsFuer = (montage) => montage.flatMap((m) => [
  { id: `fg-t15c-ok-${m}`, status: "Bestätigt", datum: m, baustelle: "Baustelle T15C 1", fahrer: p("Testperson Eins", "ma-t15c-1"), mitfahrer: [p("Testperson Zwei", "ma-t15c-2"), p("Testperson Drei", "ma-t15c-3")], plaetze: 4 },
  { id: `fg-t15c-fahrer-${m}`, status: "Bestätigt", datum: plus(m, 1), baustelle: "Baustelle T15C 1", fahrer: p("Testperson Zwei", "ma-t15c-2"), mitfahrer: [p("Testperson Eins", "ma-t15c-1")], plaetze: 4 },
  { id: `fg-t15c-platz-${m}`, status: "Problem", datum: plus(m, 6), baustelle: "Baustelle T15C 1", fahrer: p("Testperson Eins", "ma-t15c-1"), mitfahrer: [p("Gast Weg", "")], plaetze: 4 },
  { id: `fg-t15c-voll-${m}`, status: "Bestätigt", datum: plus(m, 3), baustelle: "Baustelle T15C 1", fahrer: p("Testperson Eins", "ma-t15c-1"), mitfahrer: [p("Testperson Drei", "ma-t15c-3"), p("Testperson Zwei", "ma-t15c-2")], plaetze: 1 },
  { id: `fg-t15c-beendet-${m}`, status: "Beendet", datum: plus(m, 2), baustelle: "Baustelle T15C 1", fahrer: p("Gast Weg", ""), mitfahrer: [], plaetze: 4 },
]);
const TAGE = ["2026-12-04", "2026-11-29", "2026-11-30", "2026-10-25", "2026-10-26", "2027-03-28", "2027-03-29", "2026-12-31", "2027-01-03", "2027-01-04"];
const MONTAGE = [...new Set(TAGE.map(montagVon))].sort();
const FGS = fgsFuer(MONTAGE);

let db;
const q = async (sql, prm) => (await db.query(sql, prm)).rows;
const schalter = (cle, wert) => db.exec(wert == null
  ? `update public.app_config set value = value - '${cle}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);
const heute = (t) => q("select set_config('tb.heute', $1, false)", [t]);
const zustand = (key, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, J(v)]);
const lesen = async (m) => { const r = await als(db, "chefin", async () => (await q("select public.plan_woche_lesen($1) r", [wtag(m)]))[0].r); return r && r.woche; };
/** Le navigateur (App.jsx l.4569) sur la semaine ouverte. */
const browser = (wochePacked, fahrgemeinschaften) => {
  const week = unpackWeek(wochePacked);
  return fahrtNachPlanaenderungListe({ week, einsaetze: weekEinsaetze(week), fahrgemeinschaften });
};
const server = async (wochePacked, montag, fgs) => (await q("select public.netz_plan_fahrt_planaenderung($1::jsonb, $2, $3::jsonb) r", [J(wochePacked), montag, J(fgs ?? null)]))[0].r;
const formB = (l) => (l || []).map((x) => J({ k: x.id, t: x.tag, s: x.stand })).sort();
const formS = (l) => l.map((x) => J({ k: PRAEFIX + x.schluessel, t: x.datum, s: x.stand })).sort();

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ["20261223649000_plan_fakten_gemerkt_1223.sql"] }); // C2-VITESSE-SERVEUR 23.12. : ce banc juge le corps d'avant 20261223649000 ; le nouveau a son banc (c2-plan-fakten-1223)
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), '')::date, (now() at time zone 'Europe/Berlin')::date) $$;`);
  for (const m of MONTAGE) {
    const w = woche(m);
    const r = await als(db, "chefin", async () => (await q("select public.plan_woche_schreiben($1, $2::jsonb, null) r", [w.tag, J(w)]))[0].r);
    expect(r && r.ok !== false, `${w.tag} ${J(r)}`).toBe(true);
  }
  await zustand("state:fahrgemeinschaften", { fahrgemeinschaften: FGS });
}, 900000);
afterAll(async () => { await db?.close(); });

describe("T15-bis S70 ⓪ la redéfinition part du corps en vigueur", () => {
  it("netz_plan_server_fakten sans sa ligne (S70) = le corps de 20261204202120 à l'octet", async () => {
    const i = T15BIS_LOT.indexOf(S70);
    const davor = koerperAus(lesenDatei(`supabase/migrations/${T15BIS_LOT[i - 1].migration}`), "netz_plan_server_fakten");
    const z = (await q("select prosrc s from pg_proc where oid = 'public.netz_plan_server_fakten(date)'::regprocedure"))[0].s.split("\n");
    expect(z.filter((l) => l.includes("lot T15-bis (S70,")).length).toBe(1);
    expect(z.filter((l) => !T15BIS_LOT.slice(i).some((x) => l.includes(`lot T15-bis (${x.regel},`))).join("\n")).toBe(davor);
  });
});

describe("T15-bis S70 ① AUS", () => {
  it("clé absente / « aus » / « AN » : [] avant toute lecture ; clé AN, source absente : aucun fait S70", async () => {
    await heute("2026-12-04"); await schalter("tagesbericht:netz", "an");
    for (const w of [null, "aus", "AN"]) {
      await schalter(SCHLUESSEL, w);
      await db.exec("begin"); try {
        await db.exec("alter table public.plan_wochen rename to plan_wochen_t15c_weg");
        expect((await q("select public.tagesbericht_netz_ereignisse_plan() r"))[0].r, String(w)).toEqual([]);
      } finally { await db.exec("rollback"); }
    }
    await schalter(SCHLUESSEL, "an");
    try {
      expect((await q("select public.netz_plan_s70_fakten('2026-12-04') r"))[0].r.length).toBeGreaterThan(0);
      await db.exec("begin"); try {
        await q("delete from public.app_state where key = 'state:fahrgemeinschaften'");
        expect((await q("select public.netz_plan_s70_fakten('2026-12-04') r"))[0].r).toEqual([]);
      } finally { await db.exec("rollback"); }
    } finally { await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null); }
  });
});

describe("T15-bis S70 ② égalité serveur = navigateur, chemin réel", () => {
  it("chaque jour du Tagesbericht : les faits = les cas du navigateur (semaine ouverte = semaine du jour)", async () => {
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an");
    try {
      let n = 0;
      for (const t of TAGE) {
        await heute(t);
        const m = montagVon(t), w = await lesen(m);
        const b = browser(w, FGS);
        const soll = [...new Set((b || []).map((x) => x.id.slice(PRAEFIX.length)).filter((o) => FGS.some((f) => f.id === o) && ID.test(o)))].sort();
        const ist = (await q("select public.tagesbericht_netz_ereignisse_plan() r"))[0].r.filter((x) => x.typ === FAKT).map((x) => x.objekt);
        expect(ist, t).toEqual(soll);
        expect(formS(await server(w, m, FGS)), t).toEqual(formB(b));
        n += soll.length;
        // conducteur stornié le mardi (fahrer_weg) ; « Gast Weg » au dimanche (platz_frei) ; capacité seule (voll) : pas de nom → pas de cas
        expect((b || []).map((x) => [x.id.slice(PRAEFIX.length).replace(`-${m}`, ""), x.stand]).sort(), t).toEqual([["fg-t15c-fahrer", "fahrer_weg"], ["fg-t15c-platz", "platz_frei"]]);
      }
      expect(n).toBe(2 * TAGE.length);
    } finally { await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null); }
  });
});

describe("T15-bis S70 ③ tirage au sort", () => {
  it("1000 semaines × covoiturages (graine fixe) : netz_plan_fahrt_planaenderung = fahrtNachPlanaenderungListe", async () => {
    let s = 20261204 + 70;
    const r = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
    const pick = (l) => l[Math.floor(r() * l.length)];
    const MAS = ["ma-t15c-1", "ma-t15c-2", "ma-t15c-3", "", " ma-t15c-1 ", null];
    const NAMEN = ["Testperson Eins", "testperson eins", " Testperson  Zwei ", "Testperson Drei", "Gast Weg", "", null];
    const BST = ["Baustelle A", "baustelle a", " Baustelle  A ", "Baustelle B", ""];
    const STATUS = ["", "Storniert", " Storniert ", "Ausfallschicht bezahlt", "Problem", null, 0];
    const TAGE7 = Array.from({ length: 7 }, (_, d) => plus("2026-11-30", d));
    const person = () => pick([{ name: pick(NAMEN), maId: pick(MAS) }, { name: pick(NAMEN) }, { maId: pick(MAS) }, null, {}, "Testperson Eins"]);
    let faelle = 0;
    for (let i = 0; i < 1000; i++) {
      const woche = { tag: "W", monday: "2026-11-30", blocks: Array.from({ length: 1 + Math.floor(r() * 2) }, () => ({
        a: "x", t: r() < 0.15 ? undefined : Array.from({ length: Math.floor(r() * 8) }, () => pick([...BST, null, 0])),
        d: Array.from({ length: Math.floor(r() * 9) }, () => (r() < 0.15 ? pick([null, 0, ""]) : [pick(["07:00", "", null]), pick(["K", ""]), "", "", "", "", pick(STATUS)])),
        p: Array.from({ length: Math.floor(r() * 4) }, () => (r() < 0.1 ? null : Array.from({ length: Math.floor(r() * 9) }, () => (r() < 0.15 ? null
          : [pick(["Sakra", ""]), pick(NAMEN), r() < 0.2 ? pick(NAMEN) : "", "", ...(r() < 0.7 ? [pick(MAS), r() < 0.2 ? pick(MAS) : ""] : [])])))),
      })) };
      const fgs = r() < 0.05 ? pick([null, []]) : Array.from({ length: Math.floor(r() * 9) }, () => ({
        id: pick(["fg-1", "fg-2", " fg-3 ", "", undefined, "fg 4", "fg-1"]), status: pick(["Bestätigt", "Problem", "Beendet", "Vorschlag", "Bestätigt"]),
        datum: pick([...TAGE7, "2026-12-09", "", undefined]), baustelle: pick(BST), fahrer: r() < 0.15 ? pick([null, undefined]) : person(),
        mitfahrer: r() < 0.1 ? pick([undefined, null]) : Array.from({ length: Math.floor(r() * 4) }, person),
        plaetze: pick([undefined, null, 4, 1, 0, "2", -1, "x"]) }));
      const b = browser(JSON.parse(J(woche)), fgs);
      faelle += (b || []).length;
      expect(formS(await server(woche, "2026-11-30", fgs)), `#${i} ${J({ woche, fgs })}`).toEqual(formB(b));
    }
    expect(faelle).toBeGreaterThan(200);
  }, 900000);
});

describe("T15-bis S70 ④ lecture seule", () => {
  it("IMMUTABLE / STABLE ; un passage clé AN ne change rien ; ni Stamm, ni paie, ni écriture dans les corps", async () => {
    const v = await q("select proname, provolatile from pg_proc where pronamespace = 'public'::regnamespace and proname = any ($1)", [S70.neu]);
    expect(v.length).toBe(S70.neu.length);
    for (const x of v) expect(x.provolatile, x.proname).toBe(S70.stabil.includes(x.proname) ? "s" : "i");
    const stand = async () => J((await q(`select (select md5(string_agg(key || coalesce(value::text, ''), '|' order by key)) from public.app_state) s,
      (select md5(string_agg(key || value::text, '|' order by key)) from public.app_config) c`))[0]);
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an"); await heute("2026-12-04");
    const vor = await stand();
    expect((await q("select public.tagesbericht_netz_ereignisse_plan() r"))[0].r.filter((x) => x.typ === FAKT).length).toBeGreaterThan(0);
    const nach = await stand();
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null);
    expect(nach).toBe(vor);
    for (const n of S70.neu) {
      const src = (await q("select prosrc s from pg_proc where pronamespace = 'public'::regnamespace and proname = $1", [n]))[0].s.toLowerCase();
      expect(src, n).not.toMatch(/\b(insert into|update public\.|delete from|truncate)\b|stammdaten|lohn|kraftstoff|kosten/);
    }
  });
});

describe("T15-bis S70 ⑤ droits", () => {
  it("chaque fonction neuve : 42501 pour tout compte connecté ; service_role seul ; search_path '' ; la lectrice SECURITY DEFINER", async () => {
    for (const n of S70.neu) {
      const d = await q(`select has_function_privilege('authenticated', p.oid, 'execute') au, has_function_privilege('anon', p.oid, 'execute') an,
        has_function_privilege('service_role', p.oid, 'execute') sr, p.proconfig c, p.prosecdef d from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = $1`, [n]);
      expect(d.length, n).toBe(1);
      expect({ ...d[0] }, n).toEqual({ au: false, an: false, sr: true, c: ['search_path=""'], d: S70.definer.includes(n) });
    }
    for (const k of ["chefin", "fahrgemeinschaft", "ma"]) {
      expect(await als(db, k, () => code(q("select public.netz_plan_s70_fakten('2026-12-04')"))), k).toBe("42501");
      expect(await als(db, k, () => code(q("select public.netz_plan_fahrt_planaenderung('{}', '2026-11-30', '[]')"))), k).toBe("42501");
    }
  });
});

describe("T15-bis S70 ⑥ inverse", () => {
  it("55000 sous clé AN ; éteinte (à rebours jusqu'à S70) : netz_plan_server_fakten = le corps de 202120, objets neufs retirés ; rejouer : mêmes définitions", async () => {
    const rg = rundgang("S70", lesenDatei);
    const def = async () => (await q(`select md5(string_agg(pg_get_functiondef(p.oid) || coalesce(p.proacl::text, ''), '|' order by p.oid::regprocedure::text)) m
      from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = any ($1)`, [[...rg.neu, "netz_plan_server_fakten"]]))[0].m;
    const fakten = async () => (await q("select prosrc s, coalesce(proacl::text, '') a from pg_proc where oid = 'public.netz_plan_server_fakten(date)'::regprocedure"))[0];
    const vorher = await def(); const acl = (await fakten()).a;
    await schalter(SCHLUESSEL, "an");
    expect(await code(db.exec(rg.inverse.join("\n")))).toBe("55000");
    expect(await def()).toBe(vorher);
    await schalter(SCHLUESSEL, null);
    await db.exec(rg.inverse.join("\n"));
    expect((await q("select count(*)::int n from pg_proc where pronamespace = 'public'::regnamespace and proname = any ($1)", [rg.neu]))[0].n).toBe(0);
    expect((await fakten()).s).toBe(rg.fakten_davor);
    expect((await fakten()).a).toBe(acl);
    await db.exec(rg.inverse.join("\n"));   // rejouable
    await db.exec(rg.migration.join("\n"));
    expect(await def()).toBe(vorher);
  });
});
