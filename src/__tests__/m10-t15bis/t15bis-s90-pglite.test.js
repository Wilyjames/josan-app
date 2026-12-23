// ============================================================
//  M10 · LOT T15-bis — S90 « Unterkunft fehlt » LU AU SERVEUR, EN REPLI SANS LE STAMM (20261204202120 ; D19, décision 105).
//  PGlite, toutes les migrations, droits de production. DONNÉES INVENTÉES (« ma-t15c-* », maisons « Haus T15C n »,
//  chantiers « Baustelle T15C n », adresses « 10115 Teststadt »). Aucune donnée de paie, aucun Stamm lu au serveur.
//  Le juge du navigateur : unterkunft/menue.js#unterkunftFehltListe (semaine ouverte), verdicts de maHausStatus.
//   ⓪ netz_plan_server_fakten : le corps de 20261204202110 à l'octet + UNE ligne (S90)
//   ① AUS : clé absente → rien lu ; source illisible → aucun fait S90
//   ② chemin réel (plan_woche_schreiben → plan_woche_lesen → unpackWeek → weekEinsaetze → unterkunftFehltListe), semaine du
//      jour de Berlin aux bords : dimanche / lundi, heure d'hiver, heure d'été, KW 53 ; les cas du navigateur = les faits
//   ③ 1000 semaines tirées au sort : netz_plan_unterkunft_fehlt = les cas du navigateur, cas par cas (jour, maId, chantier),
//      sur le domaine SANS adresse de domicile (le navigateur dit alors « pruefung » pour une personne sans lit)
//   ③b ÉCART ÉCRIT : adresse du domicile connue du navigateur (Stamm) et loin du chantier → le navigateur dit « Kein Bett
//      für diese Baustelle » ; le serveur, qui ne lit pas le Stamm, ne le dit jamais
//   ④ lecture seule · ⑤ droits 42501 · ⑥ inverse (à rebours ; 55000 sous AN ; aller-retour)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";
import { unpackWeek, weekEinsaetze, niemandVorOrt } from "../../lib/woche.js";
import { clean } from "../../lib/format.js";
import { isoDay, dayDate } from "../../lib/dates.js";
import { unterkunftFehltListe } from "../../modules/unterkunft/menue.js";
import { maHausStatus, maUnterkunftAm } from "../../modules/unterkunft/logic.js";
import { T15BIS_LOT, koerperAus, rundgang } from "./_t15bis.js";

const SCHLUESSEL = "netz:signale_server_plan_1204";
const S90 = T15BIS_LOT.find((x) => x.regel === "S90");
const FAKT = "plan:unterkunft_fehlt";
const ID = /^[A-Za-z0-9_.-]{1,71}$/;
const J = (x) => JSON.stringify(x);
const plus = (tag, n) => new Date(Date.UTC(+tag.slice(0, 4), +tag.slice(5, 7) - 1, +tag.slice(8, 10) + n)).toISOString().slice(0, 10);
const montagVon = (tag) => { const d = new Date(`${tag}T12:00:00Z`); return plus(tag, -((d.getUTCDay() + 6) % 7)); };
const wtag = (m) => { const s = plus(m, 6); return `${m.slice(8, 10)}.${m.slice(5, 7)}-${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(2, 4)}`; };
const lesenDatei = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");

// ——— le monde inventé : deux chantiers, trois maisons ———
const tagZ = (status = "") => ["07:00-16:00", "Kunde T", "A-1", "", "", "", status, "", "", "", "", "", ""];
const pz = (name, maId) => ["Sakra", name, "", "", maId, ""];
const woche = (m) => ({ tag: wtag(m), monday: new Date(`${m}T00:00:00`).toISOString(), blocks: [
  { a: "80331 Teststraße 1", rn: "", t: Array(7).fill("Baustelle T15C 1"), d: Array.from({ length: 7 }, (_, d) => tagZ(d === 5 ? "Storniert" : "")), m: [],
    p: [Array.from({ length: 7 }, () => pz("Testperson Eins", "ma-t15c-1")), Array.from({ length: 7 }, () => pz("Testperson Zwei", "ma-t15c-2")),
      Array.from({ length: 7 }, () => pz("Testperson Drei", "")), Array.from({ length: 7 }, () => pz("Testperson Vier", "ma-t15c-4"))] },
  { a: "80331 Teststraße 2", rn: "", t: Array(7).fill("Baustelle T15C 2"), d: Array.from({ length: 7 }, () => tagZ()), m: [],
    p: [Array.from({ length: 7 }, (_, d) => pz(d === 6 ? "Testperson Fünf" : "", d === 6 ? "ma-t15c-5" : ""))] },
] });
const UK = { unterkuenfte: [
  { id: "uk-1", name: "Haus T15C 1", baustelle: "Baustelle T15C 1", belegungen: [{ id: "b1", maId: "ma-t15c-1", name: "Testperson Eins", von: "2026-01-01", bis: null }] },
  { id: "uk-2", name: "Haus T15C 2", baustelle: "Baustelle T15C 9", belegungen: [   // un AUTRE chantier
    { id: "b2", maId: "ma-t15c-2", name: "Testperson Zwei", von: "2026-01-01", bis: "2027-12-31" },
    { id: "b3", maId: "", name: "Testperson Drei", von: "2026-01-01", bis: null },
    { id: "b5", maId: "ma-t15c-5", name: "Testperson Fünf", von: "2026-01-01", bis: null }] },
  { id: "uk-3", name: "Haus T15C 3", baustelle: "", belegungen: [{ id: "b4", maId: "ma-t15c-4", name: "Testperson Vier", von: "2027-02-01", bis: null }] },
] };
const TAGE = ["2026-12-04", "2026-11-29", "2026-11-30", "2026-10-25", "2026-10-26", "2027-03-28", "2027-03-29", "2026-12-31", "2027-01-03", "2027-01-04"];
const MONTAGE = [...new Set(TAGE.map(montagVon))].sort();

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (cle, wert) => db.exec(wert == null
  ? `update public.app_config set value = value - '${cle}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);
const heute = (t) => q("select set_config('tb.heute', $1, false)", [t]);
const zustand = (key, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, J(v)]);
const lesen = async (m) => { const r = await als(db, "chefin", async () => (await q("select public.plan_woche_lesen($1) r", [wtag(m)]))[0].r); return r && r.woche; };

/** Le navigateur (App.jsx l.4494) sur la semaine ouverte, puis chaque cas avec le maId de la ligne qui l'a fait :
 *  la même boucle que unterkunftFehltListe, avec ses propres primitives — et la liste rendue doit être LA SIENNE. */
const browser = (wochePacked, unterkuenfte, startVon = () => "") => {
  const week = unpackWeek(wochePacked), einsaetze = weekEinsaetze(week);
  const liste = unterkunftFehltListe({ week, einsaetze, unterkuenfte, baustellenAdr: null, regeln: null, startVon });
  const faelle = new Map();
  for (const e of einsaetze) {
    if (!e || niemandVorOrt(clean(e.status))) continue;
    const nmw = clean(e.name); if (!nmw) continue;
    const datum = isoDay(dayDate(week.monday, e.tag)), bName = clean(e.baustelle);
    const wer = clean(e.maId) && maUnterkunftAm(unterkuenfte, clean(e.maId), datum) ? clean(e.maId) : nmw;
    const st = maHausStatus({ maStart: startVon(nmw), baustellenAdr: clean(week.blocks[e.block] && week.blocks[e.block].addr), unterkuenfte, maIdOderName: wer, datum, baustelle: bName, regeln: null });
    if (!["fehlt", "andere_baustelle"].includes(st && st.stufe)) continue;
    const k = `${nmw.toLowerCase()}|${bName.toLowerCase()}`;
    if (!faelle.has(k)) faelle.set(k, { tag: datum, maId: clean(e.maId), baustelle: bName, stufe: st.stufe, id: `unterkunft_fehlt_${k}` });
  }
  const f = [...faelle.values()];
  expect(f.map((x) => [x.id, x.tag]), "la boucle du banc = unterkunftFehltListe").toEqual((liste || []).map((x) => [x.id, x.tag]));
  return { liste, faelle: f };
};
const server = async (wochePacked, montag, unterkuenfte) => (await q("select public.netz_plan_unterkunft_fehlt($1::jsonb, $2, $3::jsonb) r",
  [J(wochePacked), montag, J(unterkuenfte ?? null)]))[0].r;
const form = (l) => l.map((x) => J({ tag: x.tag, maId: x.maId, baustelle: x.baustelle })).sort();

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ["20261223649000_plan_fakten_gemerkt_1223.sql"] }); // C2-VITESSE-SERVEUR 23.12. : ce banc juge le corps d'avant 20261223649000 ; le nouveau a son banc (c2-plan-fakten-1223)
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), '')::date, (now() at time zone 'Europe/Berlin')::date) $$;`);
  for (const m of MONTAGE) {
    const w = woche(m);
    const r = await als(db, "chefin", async () => (await q("select public.plan_woche_schreiben($1, $2::jsonb, null) r", [w.tag, J(w)]))[0].r);
    expect(r && r.ok !== false, `${w.tag} ${J(r)}`).toBe(true);
  }
  await zustand("state:unterkunft", UK);
  await zustand("app:stammdaten", { mitarbeiter: [{ id: "ma-t15c-1", name: "Testperson Eins", start: "10115 Teststadt" }] });   // jamais lu au serveur
}, 900000);
afterAll(async () => { await db?.close(); });

describe("T15-bis S90 ⓪ la redéfinition part du corps en vigueur", () => {
  it("netz_plan_server_fakten sans sa ligne (S90) = le corps de 20261204202110 à l'octet", async () => {
    const davor = koerperAus(lesenDatei(`supabase/migrations/${T15BIS_LOT[T15BIS_LOT.indexOf(S90) - 1].migration}`), "netz_plan_server_fakten");
    const jetzt = (await q("select prosrc s from pg_proc where oid = 'public.netz_plan_server_fakten(date)'::regprocedure"))[0].s;
    const z = jetzt.split("\n");
    expect(z.filter((l) => l.includes("lot T15-bis (S90,")).length).toBe(1);
    expect(z.filter((l) => !l.includes("lot T15-bis (S90,") && !T15BIS_LOT.slice(T15BIS_LOT.indexOf(S90) + 1).some((x) => l.includes(`lot T15-bis (${x.regel},`))).join("\n")).toBe(davor);
  });
});

describe("T15-bis S90 ① AUS", () => {
  it("clé absente / « aus » / « AN » : [] avant toute lecture ; clé AN, state:unterkunft illisible ou absente : aucun fait S90", async () => {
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
      expect((await q("select public.netz_plan_s90_fakten('2026-12-04') r"))[0].r.length).toBeGreaterThan(0);
      await db.exec("begin"); try {
        await q("delete from public.app_state where key = 'state:unterkunft'");
        expect((await q("select public.netz_plan_s90_fakten('2026-12-04') r"))[0].r).toEqual([]);
        expect((await q("select public.tagesbericht_netz_ereignisse_plan() r"))[0].r.filter((x) => x.typ === FAKT)).toEqual([]);
      } finally { await db.exec("rollback"); }
    } finally { await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null); }
  });
});

describe("T15-bis S90 ② égalité serveur = navigateur, chemin réel", () => {
  it("chaque jour du Tagesbericht : les faits = les cas du navigateur (semaine ouverte = semaine du jour), objet <maId>.<jour>", async () => {
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an");
    try {
      let n = 0;
      for (const t of TAGE) {
        await heute(t);
        const m = montagVon(t), w = await lesen(m);
        const b = browser(w, UK.unterkuenfte);
        const soll = [...new Set(b.faelle.filter((x) => x.maId).map((x) => `${x.maId}.${x.tag.replace(/-/g, "")}`).filter((o) => ID.test(o)))].sort();
        const ist = (await q("select public.tagesbericht_netz_ereignisse_plan() r"))[0].r.filter((x) => x.typ === FAKT).map((x) => x.objekt);
        expect(ist, t).toEqual(soll);
        expect(form(await server(w, m, UK.unterkuenfte)), t).toEqual(form(b.faelle));
        n += soll.length;
        if (t === "2026-12-04") {
          // Zwei : un lit sur un AUTRE chantier ; Drei : idem, retrouvée par le nom, mais sans maId (pas d'objet) ; Eins : lit ICI ;
          // Vier : lit à partir de 2027 (aucun lit : « pruefung », sans adresse) ; Fünf : dimanche, un lit ailleurs, sur le chantier 2
          expect(b.faelle.map((x) => [x.maId, x.baustelle, x.tag])).toEqual([["ma-t15c-2", "Baustelle T15C 1", "2026-11-30"], ["", "Baustelle T15C 1", "2026-11-30"],
            ["ma-t15c-5", "Baustelle T15C 2", "2026-12-06"]]);
        }
      }
      expect(n).toBeGreaterThan(10);
    } finally { await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null); }
  });
});

describe("T15-bis S90 ③ semaines tirées au sort", () => {
  it("1000 semaines (graine fixe), sans adresse de domicile : netz_plan_unterkunft_fehlt = les cas du navigateur", async () => {
    let s = 20261204 + 90;
    const r = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
    const pick = (l) => l[Math.floor(r() * l.length)];
    const MAS = ["ma-t15c-1", "ma-t15c-2", "ma-t15c-3", "", " ma-t15c-1 ", "ma t15c 4", null];
    const NAMEN = ["Testperson Eins", "testperson eins", " Testperson  Zwei ", "Testperson Drei", "", null, 7, "ma-t15c-2"];
    const BST = ["Baustelle A", "baustelle a", " Baustelle  A ", "Baustelle B", "", null, 0];
    const DAT = ["2026-11-01", "2026-11-01", "2026-11-01", "2026-11-29", "2026-11-30", "2026-12-01", "2026-12-03", "2026-12-06", "2026-12-07", "", null, 20261201, ["2026-11-01"], "2026-12-02T10:00"];
    const STATUS = ["", "Storniert", " Storniert ", "Ausfallschicht bezahlt", "ausfallschicht", "Problem", null, 0];
    let faelle = 0;
    for (let i = 0; i < 1000; i++) {
      const woche = { tag: pick(["W", "KW 49"]), monday: "2026-11-30", blocks: Array.from({ length: 1 + Math.floor(r() * 2) }, () => ({
        a: pick(["80331 Teststraße", "", "x"]), t: r() < 0.15 ? undefined : Array.from({ length: Math.floor(r() * 8) }, () => pick(BST)),
        d: Array.from({ length: Math.floor(r() * 9) }, () => (r() < 0.2 ? pick([null, 0, "", "abc"]) : [pick(["07:00", "", null]), pick(["K", "", 0]), "", "", "", "", pick(STATUS)])),
        p: Array.from({ length: Math.floor(r() * 4) }, () => (r() < 0.1 ? null : Array.from({ length: Math.floor(r() * 9) }, () => (r() < 0.15 ? null
          : [pick(["Sakra", ""]), pick(NAMEN), r() < 0.25 ? pick(NAMEN) : "", "", ...(r() < 0.7 ? [pick(MAS), r() < 0.3 ? pick(MAS) : ""] : [])])))),
      })) };
      const uk = r() < 0.05 ? pick([null, []]) : Array.from({ length: Math.floor(r() * 4) }, () => ({ id: "u", baustelle: pick(BST),
        belegungen: r() < 0.1 ? undefined : Array.from({ length: 1 + Math.floor(r() * 4) }, () => ({ maId: pick(MAS), name: pick(NAMEN), von: pick(DAT), bis: pick([null, null, "", "2026-12-02", "2026-12-31", 5, undefined]) })) }));
      const b = browser(JSON.parse(J(woche)), uk || []);
      faelle += b.faelle.length;
      expect(form(await server(woche, "2026-11-30", uk)), `#${i} ${J({ woche, uk })}`).toEqual(form(b.faelle));
    }
    expect(faelle).toBeGreaterThan(100);
  }, 900000);
  it("③b ÉCART ÉCRIT (D19) : adresse du domicile au Stamm, loin du chantier → le navigateur dit « Kein Bett » ; le serveur ne le dit jamais", async () => {
    const w = woche("2026-11-30");
    const start = (n) => ({ "Testperson Vier": "10115 Teststadt" })[n] || "";   // PLZ 10115 contre 80331 : « fern »
    const b = browser(w, UK.unterkuenfte, start);
    const vier = b.faelle.filter((x) => x.maId === "ma-t15c-4");
    expect(vier.map((x) => [x.stufe, x.tag])).toEqual([["fehlt", "2026-11-30"]]);
    expect(b.liste.find((x) => x.person === "Testperson Vier").grund).toBe("Kein Bett für diese Baustelle");
    const s = await server(w, "2026-11-30", UK.unterkuenfte);
    expect(s.filter((x) => x.maId === "ma-t15c-4")).toEqual([]);
    expect(form(s)).toEqual(form(b.faelle.filter((x) => x.stufe === "andere_baustelle")));   // le reste : égal
  });
});

describe("T15-bis S90 ④ lecture seule", () => {
  it("IMMUTABLE / STABLE ; un passage clé AN ne change rien ; ni Stamm, ni paie, ni écriture dans les corps", async () => {
    const v = await q("select proname, provolatile from pg_proc where pronamespace = 'public'::regnamespace and proname = any ($1)", [S90.neu]);
    expect(v.length).toBe(S90.neu.length);
    for (const x of v) expect(x.provolatile, x.proname).toBe(S90.stabil.includes(x.proname) ? "s" : "i");
    const stand = async () => J((await q(`select (select md5(string_agg(key || coalesce(value::text, ''), '|' order by key)) from public.app_state) s,
      (select md5(string_agg(key || value::text, '|' order by key)) from public.app_config) c,
      (select md5(string_agg(z.schicht_id::text || z.zeilen_index || coalesce(z.roh::text, ''), '|' order by z.schicht_id, z.zeilen_index)) from public.schicht_zeilen z) z`))[0]);
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an"); await heute("2026-12-04");
    const vor = await stand();
    expect((await q("select public.tagesbericht_netz_ereignisse_plan() r"))[0].r.filter((x) => x.typ === FAKT).length).toBeGreaterThan(0);
    const nach = await stand();
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null);
    expect(nach).toBe(vor);
    for (const n of S90.neu) {
      const src = (await q("select prosrc s from pg_proc where pronamespace = 'public'::regnamespace and proname = $1", [n]))[0].s.toLowerCase();
      expect(src, n).not.toMatch(/\b(insert into|update public\.|delete from|truncate)\b|stammdaten|lohn|kaution|zahlung|kosten/);
    }
  });
});

describe("T15-bis S90 ⑤ droits", () => {
  it("chaque fonction neuve : 42501 pour tout compte connecté ; service_role seul ; search_path '' ; la lectrice SECURITY DEFINER", async () => {
    for (const n of S90.neu) {
      const d = await q(`select has_function_privilege('authenticated', p.oid, 'execute') au, has_function_privilege('anon', p.oid, 'execute') an,
        has_function_privilege('service_role', p.oid, 'execute') sr, p.proconfig c, p.prosecdef d from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = $1`, [n]);
      expect(d.length, n).toBe(1);
      expect({ ...d[0] }, n).toEqual({ au: false, an: false, sr: true, c: ['search_path=""'], d: S90.definer.includes(n) });
    }
    for (const k of ["chefin", "unterkunft", "ma"]) {
      expect(await als(db, k, () => code(q("select public.netz_plan_s90_fakten('2026-12-04')"))), k).toBe("42501");
      expect(await als(db, k, () => code(q("select public.netz_plan_unterkunft_fehlt('{}', '2026-11-30', '[]')"))), k).toBe("42501");
    }
  });
});

describe("T15-bis S90 ⑥ inverse", () => {
  it("55000 sous clé AN ; éteinte (à rebours jusqu'à S90) : netz_plan_server_fakten = le corps de 202110, objets neufs retirés ; rejouer : mêmes définitions", async () => {
    const rg = rundgang("S90", lesenDatei);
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
    expect((await q("select to_regprocedure('public.netz_plan_s57_fakten(date)') is not null r"))[0].r).toBe(true);   // S57 reste
    await db.exec(rg.inverse.join("\n"));   // rejouable
    await db.exec(rg.migration.join("\n"));
    expect(await def()).toBe(vorher);
  });
});
