// ============================================================
//  M2.chef-serveur-2 · 11.11.2026 — PR-gf-c-12 « Recht entzogen, die Schrift
//  geht weiter » (Sonde : origin/m2/p-gf-c-1111 scripts/profils-1111/
//  gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs). Server-Seite :
//  Migration 20261111428800, Schalter read_from["stammdaten.adresse_nur_recht"].
//
//  Welt : alle Migrationen, Seed, 15 Dispo-Konten (w4/_r32.js), Rechte der
//  PRODUKTION (supabase/baseline/rollenrechte-produktion.json), Matrix und
//  Feldprojektion scharf wie in Prod (m2-s-droits/_welt.js). Geschrieben wird
//  wie der Client (w4/_ma-schreiben.js aendern : REST mit CAS ; ist die Zeile
//  verborgen — die Einsatzleitung —, über die Part app_state_eigen_schreiben). Zwei Rollen, denen der Administrator das Recht
//  baustellen.adresse_bearbeiten nimmt (Zeile in role_permissions gelöscht,
//  wie rechte_setzen) : die Geschäftsführung (chefin) und die Einsatzleitung
//  (einsatzleiter) — beide halten den Bereich plan.
//
//  ① AUS (Standard) = WIE VORHER : das Rot der Sonde wird reproduziert — die
//    Adresse wird geschrieben. Das ist der dokumentierte AUS-Zustand ; und
//    app_state_feld_halt urteilt für 15 Rollen × alle Schlüssel wie die
//    Fassung 20261111400200.
//  ② EIN, Recht entzogen, nur die Adresse geändert → 42501 aus trg_17. Die
//    Geschäftsführung hält config.write = Gruppe « ganz », mit der trg_17 sonst
//    ohne Projektion durchwinkt : unter EIN öffnet « ganz » für app:stammdaten
//    nur noch zusammen mit dem Adressrecht.
//    (gemessen ohne die Migration : chefin schreibt unter EIN weiter — das Rot)
//    (app_state_feldprojektion_garde : « gehört nicht zum eigenen Schreibbereich »),
//    der Wert bleibt.
//  ③ EIN, Recht vorhanden → geht durch.
//  ④ EIN, Recht entzogen : der Richter sieht nur GEÄNDERTE Felder —
//    app:stammdaten ganz zurückgeschickt, Adresse unverändert, chefTel geändert
//    → geht durch ; Adresse + chefTel geändert → chefTel geschrieben, die
//    Adressänderung still verworfen (Projektion).
//  ⑤ EIN mit den Produktionsrechten (nichts entzogen) : wer verliert ?
//  ⑥ Rejouable : die Migration ein zweites Mal → ein Pfropfen, gleiches Urteil.
//  ⑦ ROLLBACK : Wert entfernt → wieder wie ①.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { r32Base, PROFILE } from "../w4/_r32.js";
import { setzen as setzenIn, lesen as lesenIn, aendern as aendernIn, U } from "../w4/_ma-schreiben.js";

const MIG = "20261111428800_m2_baustellen_adresse_nur_recht.sql";
const MIG_SQL = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
const ALT_SQL = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261111400200_stammdaten_schreiben_ohne_plan.sql"), "utf8");
const KEY = "app:stammdaten";
const SCHALTER = "stammdaten.adresse_nur_recht";
const RECHT = "baustellen.adresse_bearbeiten";
const ROLLE = { chefin: "geschaeftsfuehrung", einsatzleiter: "einsatzleiter" };

const SD = () => ({
  firma: "Musterbau", schreibrechte: {}, kunden: ["Kunde A"], chefTel: "49170000",
  mitarbeiter: [{ id: "anna-a", name: "Anna Arndt", tel: "1" }], austritte: {},
  baustellenAdr: { "Hbf Musterstadt": "Bahnhofplatz 1, 11111 Musterstadt" },
  baustellenAdrFelder: { "Hbf Musterstadt": { strasse: "Bahnhofplatz 1", plz: "11111", ort: "Musterstadt", land: "Deutschland" } },
});
const nurAdresse = (s) => ({ ...s,
  baustellenAdr: { ...s.baustellenAdr, "Hbf Musterstadt": "Bahnhofplatz 1, 22222 Musterstadt" },
  baustellenAdrFelder: { ...s.baustellenAdrFelder, "Hbf Musterstadt": { ...s.baustellenAdrFelder["Hbf Musterstadt"], plz: "22222" } } });
const nurChefTel = (s) => ({ ...s, chefTel: "4917199" });

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (v) => setzenIn(db, KEY, v);
const lesen = () => lesenIn(db, KEY);
/** Der Weg des Clients (src/supabase.js set) : REST mit CAS, Zeile verborgen → die Part (eigen_schreiben). */
const aendern = (wer, fn) => aendernIn(db, wer, KEY, fn);
/** Sitzung einer Rolle (nur für app_state_feld_halt). */
const als = async (wer, fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
const schalter = async (wert) => {
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (wert == null) await q("update public.app_config set value = value - $1 where key = 'read_from'", [SCHALTER]);
  else await q("update public.app_config set value = jsonb_set(value, array[$1], to_jsonb($2::text), true) where key = 'read_from'", [SCHALTER, wert]);
};
const entziehen = (wer) => q("delete from public.role_permissions where permission = $1 and rolle = $2::public.rolle", [RECHT, ROLLE[wer]]);
const geben = (wer) => q("insert into public.role_permissions (rolle, permission) values ($1::public.rolle, $2) on conflict do nothing", [ROLLE[wer], RECHT]);
const halt = (wer, fn = "app_state_feld_halt", gk = KEY) => als(wer, async () => (await q(`select public.${fn}($1) as h`, [gk]))[0].h);
const pfropfen = async () => {
  const [r] = await q("select pg_get_functiondef('public.app_state_feld_halt(text)'::regprocedure) as d");
  return r.d.split("/* 428800 adresse_nur_recht */").length - 1;
};
/** 15 Rollen × alle Schlüssel : neue Fassung gegen 20261111400200 (als *_alt). */
const abweichungen = async () => {
  const gks = (await q("select distinct grundschluessel as g from public.app_state_feldgruppe order by 1")).map((r) => r.g);
  const aus = [];
  for (const d of PROFILE) {
    for (const gk of gks) {
      const neu = await halt(d, "app_state_feld_halt", gk), alt = await halt(d, "app_state_feld_halt_alt", gk);
      for (const g of alt) if (!neu.includes(g)) aus.push(`- ${d}|${gk}|${g}`);
      for (const g of neu) if (!alt.includes(g)) aus.push(`+ ${d}|${gk}|${g}`);
    }
  }
  return aus.sort();
};

beforeAll(async () => {
  // die Welt von W4/R3.2 (alle Migrationen, Seed, 15 Dispo-Konten), dann wie in Prod :
  // Rechte der PRODUKTION, Matrix und Feldprojektion scharf (wie m2-s-droits/_welt.js)
  db = await r32Base();
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
  await db.exec("update public.app_state_ma_schalter set scharf = true, unbekannt_sperren = true; update public.app_state_matrix_schalter set scharf = true");
  // die Fassung 20261111400200, wörtlich aus ihrer Datei, als *_alt (Vergleich AUS)
  const a = ALT_SQL.indexOf("create or replace function public.app_state_feld_halt(p_gk text)");
  const e = ALT_SQL.indexOf("end $function$;", a) + "end $function$;".length;
  expect(a).toBeGreaterThan(0);
  await db.exec(ALT_SQL.slice(a, e).replace("public.app_state_feld_halt(", "public.app_state_feld_halt_alt("));
  await db.exec("grant execute on function public.app_state_feld_halt_alt(text) to authenticated");
  await db.exec("grant execute on function public.app_state_feld_halt(text) to authenticated");
  const [s] = await q("select feld_scharf from public.app_state_ma_schalter limit 1");
  expect(s.feld_scharf, "die Feldprojektion ist scharf wie in Prod").toBe(true);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("PR-gf-c-12 · baustellen_adresse öffnet nur durch das Recht (20261111428800)", () => {
  it("⓪ die Produktionsrechte geben chefin und einsatzleiter das Recht ; die Gruppe erbt die bereiche von stamm", async () => {
    const z = (await q("select rolle::text as r from public.role_permissions where permission = $1 order by 1", [RECHT])).map((x) => x.r);
    expect(z).toEqual(["administrator", "einsatzleiter", "geschaeftsfuehrung", "teamleiter", "unterkunft", "verwaltung"]);
    const [g] = await q("select bereiche, rechte, oeffnet from public.app_state_feldgruppe where grundschluessel = $1 and gruppe = 'baustellen_adresse'", [KEY]);
    expect(g.bereiche).toContain("plan");
    expect(g).toMatchObject({ rechte: [RECHT], oeffnet: true });
    expect(await pfropfen(), "genau ein Pfropfen").toBe(1);
  });

  for (const wer of ["chefin", "einsatzleiter"]) {
    it(`① AUS = wie vorher (das Rot der Sonde) : ${wer} ohne Recht schreibt die Adresse noch`, async () => {
      for (const w of [null, "aus", "an"]) {
        await schalter(w);
        await geben(wer); await setzen(SD()); await entziehen(wer);
        const r = await aendern(wer, nurAdresse);
        expect(r, `Wert ${w} : ${r.message}`).toMatchObject({ ok: true });
        expect((await lesen()).value).toEqual(nurAdresse(SD()));
        expect(await halt(wer)).toContain("baustellen_adresse");
      }
      await geben(wer);
    });

    it(`② EIN : ${wer} ohne Recht, nur die Adresse geändert → 42501 (trg_17), der Wert bleibt`, async () => {
      await schalter("ein");
      await geben(wer); await setzen(SD()); await entziehen(wer);
      expect(await halt(wer)).not.toContain("baustellen_adresse");
      expect(await halt(wer)).toContain("stamm");
      const r = await aendern(wer, nurAdresse);
      expect(r.ok).toBe(false);
      expect(r.code, r.message).toBe("42501");
      expect(r.message).toMatch(/gehört nicht zum eigenen Schreibbereich/);
      expect((await lesen()).value).toEqual(SD());
      await geben(wer); await schalter(null);
    });

    it(`③ EIN : ${wer} MIT Recht → die Adresse geht durch`, async () => {
      await schalter("ein");
      await geben(wer); await setzen(SD());
      const r = await aendern(wer, nurAdresse);
      expect(r, r.message).toMatchObject({ ok: true });
      expect((await lesen()).value).toEqual(nurAdresse(SD()));
      await schalter(null);
    });

    it(`④ EIN : ${wer} ohne Recht — nur geänderte Felder zählen (ganzer Wert zurück, Adresse unverändert → durch)`, async () => {
      await schalter("ein");
      await geben(wer); await setzen(SD()); await entziehen(wer);
      const r = await aendern(wer, nurChefTel);
      expect(r, r.message).toMatchObject({ ok: true });
      expect((await lesen()).value).toEqual(nurChefTel(SD()));
      // Adresse UND chefTel geändert : chefTel geschrieben, die Adresse still verworfen (Projektion)
      await setzen(SD());
      const r2 = await aendern(wer, (s) => nurChefTel(nurAdresse(s)));
      expect(r2, r2.message).toMatchObject({ ok: true });
      expect((await lesen()).value).toEqual(nurChefTel(SD()));
      await geben(wer); await schalter(null);
    });
  }

  it("⑤ EIN mit den Produktionsrechten : genau die Abweichungen gegen AUS (wer verliert was)", async () => {
    await schalter("ein");
    const ein = await abweichungen();
    // Produktionsrechte : jede Rolle, die heute plan / verwaltung / stammdaten_import hält,
    // hat auch baustellen.adresse_bearbeiten — niemand verliert.
    expect(ein).toEqual([]);
    // mit entzogenem Recht : genau diese Rollen, genau diese Gruppen — die Geschäftsführung
    // verliert auch « ganz » (config.write), sonst ginge die ganze Zeile ungeprüft durch
    await entziehen("chefin"); await entziehen("einsatzleiter");
    expect(await abweichungen()).toEqual(["- chefin|app:stammdaten|baustellen_adresse", "- chefin|app:stammdaten|ganz",
      "- einsatzleiter|app:stammdaten|baustellen_adresse"]);
    await geben("chefin"); await geben("einsatzleiter");
    await schalter(null);
  }, 300000);

  it("⑥ rejouable : ein zweiter Lauf pfropft nicht doppelt, das Urteil bleibt", async () => {
    await db.exec(MIG_SQL);
    expect(await pfropfen()).toBe(1);
    await schalter("ein");
    await setzen(SD()); await entziehen("chefin");
    expect((await aendern("chefin", nurAdresse)).code).toBe("42501");
    await geben("chefin"); await schalter(null);
  });

  it("⑦ ROLLBACK : Wert entfernt → wieder wie vorher (AUS), 15 Rollen × alle Schlüssel wie 20261111400200", async () => {
    await schalter("ein");
    await schalter(null);
    const [r] = await q("select public.app_state_stammdaten_adresse_nur_recht_an() as an");
    expect(r.an).toBe(false);
    expect(await abweichungen()).toEqual([]);
    await setzen(SD()); await entziehen("chefin");
    expect(await aendern("chefin", nurAdresse)).toMatchObject({ ok: true });
    await geben("chefin");
  }, 300000);
});
