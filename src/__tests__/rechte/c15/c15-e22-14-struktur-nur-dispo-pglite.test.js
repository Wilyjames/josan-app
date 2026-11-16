// ============================================================================
//  B-07 · K1E-03 · C15 · TÜR E22/38-14 — `using (true)`: Strukturtabellen
//  ohne Client-Leser und betriebsdaten_zaehlen() nur für Dispo-Sitzungen.
//  Schalter `e22_14`, Standard AUS.
// ============================================================================
//  ⓪ wörtlich: betriebsdaten_zaehlen ist die Fassung 20260912270000 plus EINE
//    erste Prüfung ; jede neue Policy ist restriktiv (kann nur nehmen) ;
//  ① AUS (Standard): jede Lesung (6 + 5 Tabellen × 8 Sitzungen) und jeder
//    Aufruf ist wie ohne die Migration ;
//  ② EIN: MA (auch mit drole), Konto ohne Profil und fremdes Profil lesen die 6 Tabellen nicht und zählen
//    nicht ; Dispo (EL, GF, Statistiker) und ohne Anmeldung wie heute ; die
//    offen gelassenen Tabellen (role_permissions, rechte_katalog, fahrzeuge …)
//    wie heute für alle ;
//  ③ der Schalter: Zeile e22_14 AUS ; AUS → EIN → AUS kehrt zurück.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../../bugs947/l15/_pglite-dekor.js";

const NEU = "20261031160700_c15_e22_14_struktur_nur_dispo.sql";
const ALT = "20260912270000_k1_tabellenklassen_und_bestand.sql";
const OHNE_ENV = (process.env.C15_OHNE || "").split(",").filter(Boolean);
const U = {
  einsatzleiter: "00000000-0000-4000-8000-0000c15e2201",
  chefin: "00000000-0000-4000-8000-0000c15e2202",
  statistiker: "00000000-0000-4000-8000-0000c15e2203",
  ma: "00000000-0000-4000-8000-0000c15e2204",
  ohneprofil: "00000000-0000-4000-8000-0000c15e2205",
  fremdprofil: "00000000-0000-4000-8000-0000c15e2206",   // role dispo, drole außerhalb der 15 Dispo-Profile
  mamitdrole: "00000000-0000-4000-8000-0000c15e2207",    // MA-Konto mit drole 'chefin' (38-13) — bleibt MA
};
const ZU_TAB = ["ansicht_rechte", "anzeige_standard", "plan_spalten_rechte", "profilbilder", "statistik_wirtschaftsregeln", "verlauf_domaene_recht"];
// tabellen_klassen nicht: die Tafel trägt dort ihre eigene Zeile ein (app_state_c15_schalter), das ist additiv.
const OFFEN_TAB = ["role_permissions", "rechte_katalog", "fahrzeuge", "app_config", "dokument_typen"];
const NICHT_DISPO = ["ma", "ohneprofil", "fremdprofil", "mamitdrole"];

async function bauen(mitNeu) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if ((mitNeu || f !== NEU) && !OHNE_ENV.includes(f)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  for (const [drole, id] of Object.entries(U)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, drole + "@c15.test"]);
    if (drole === "ma") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'm-1', 'Anna Muster')", [id, drole + "@c15.test"]);
    else if (drole === "fremdprofil") await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', 'c15-fremd')", [id, drole + "@c15.test"]);
    else if (drole === "mamitdrole") await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'chefin', 'm-2', 'Bert Muster')", [id, drole + "@c15.test"]);
    else if (drole !== "ohneprofil") await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [id, drole + "@c15.test", drole]);
  }
  // Fixture (beide Welten gleich): je eine Zeile in den Tabellen, die die Saat leer lässt.
  await q("insert into public.anzeige_standard (schluessel, wert) values ('c15.probe', '{}'::jsonb) on conflict do nothing");
  await q("insert into public.statistik_wirtschaftsregeln (schluessel, wert_zahl) values ('c15.probe', 1) on conflict do nothing");
  const [typ] = await q("select udt_schema || '.' || udt_name t from information_schema.columns where table_schema = 'public' and table_name = 'profilbilder' and column_name = 'inhaber_art'");
  await q(`insert into public.profilbilder (inhaber_art, inhaber_id) values ((enum_range(null::${typ.t}))[1], 'c15-probe')`);
  const als = async (sub, fn) => {
    await db.exec("begin");
    try {
      if (sub) {
        await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: "authenticated" })]);
        await db.exec("set local role authenticated");
      }
      return await fn();
    } catch (e) { return "fehler " + (e.code || "?"); } finally { await db.exec("rollback"); }
  };
  const messen = async () => {
    const r = {};
    for (const [n, sub] of [...Object.entries(U), ["ohne-anmeldung", null]]) {
      for (const t of [...ZU_TAB, ...OFFEN_TAB]) r[n + "|" + t] = await als(sub, async () => (await q(`select count(*)::int n from public.${t}`))[0].n);
      r[n + "|zaehlen"] = await als(sub, async () => {
        const [z] = await q("select public.betriebsdaten_zaehlen() v");
        return typeof z.v.zeilen === "number" ? "ok" : "?";
      });
    }
    return r;
  };
  const schalte = (an) => q("update public.app_state_c15_schalter set scharf = $1 where tuer = 'e22_14'", [an]);
  return { db, q, messen, schalte };
}

let A, heute, aus, ein, restriktiv;
beforeAll(async () => {
  const OHNE = await bauen(false);
  heute = await OHNE.messen();
  await OHNE.db.close();
  A = await bauen(true);
  aus = await A.messen();
  await A.schalte(true); ein = await A.messen(); await A.schalte(false);
  restriktiv = await A.q("select tablename::text t, permissive::text p, cmd::text c from pg_policies where policyname = 'c15_e22_14_nur_dispo' order by 1");
}, 900_000);
afterAll(async () => { if (A) await A.db.close(); });

const koerper = (sql) => {
  const m = sql.match(/create or replace function public\.betriebsdaten_zaehlen\(\)[\s\S]*?as \$\$([\s\S]*?)end \$\$;/);
  return m && m[1];
};

describe("C15 · E22/38-14 · ⓪ wörtlich", () => {
  it("betriebsdaten_zaehlen = Fassung 20260912270000 plus genau eine erste Prüfung", () => {
    const alt = koerper(fs.readFileSync(path.join(MIG, ALT), "utf8"));
    const neu = koerper(fs.readFileSync(path.join(MIG, NEU), "utf8"));
    expect(alt && neu).toBeTruthy();
    const pruefung = "  if public.c15_e22_14_zu() then\n"
      + "    raise exception 'C15 E22/38-14 : betriebsdaten_zaehlen nur fuer Dispo-Sitzungen.' using errcode = '42501';\n"
      + "  end if;\n";
    expect(neu.includes("begin\n" + pruefung)).toBe(true);
    expect(neu.replace("begin\n" + pruefung, "begin\n")).toBe(alt);
  });
  it("je eine neue Policy auf den 6 Tabellen, alle restriktiv und nur SELECT", () => {
    expect(restriktiv).toEqual([...ZU_TAB].sort().map((t) => ({ t, p: "RESTRICTIVE", c: "SELECT" })));
  });
  it("heute (ohne die Migration) lesen MA, Konto ohne Profil und fremdes Profil alles und zählen (der Befund)", () => {
    for (const n of NICHT_DISPO) {
      for (const t of ZU_TAB) expect(heute[n + "|" + t], n + " " + t).toBeGreaterThan(0);
      expect(heute[n + "|zaehlen"], n).toBe("ok");
    }
  });
});

describe("C15 · E22/38-14 · ① Schalter AUS = heute", () => {
  it("alle Lesungen und Aufrufe sind wie ohne die Migration", () => {
    expect(Object.keys(aus).length).toBe(8 * (ZU_TAB.length + OFFEN_TAB.length + 1));
    expect(aus).toEqual(heute);
  });
});

describe("C15 · E22/38-14 · ② Schalter EIN", () => {
  it("MA (auch mit drole), Konto ohne Profil, fremdes Profil: die 6 Tabellen 0 Zeilen, betriebsdaten_zaehlen 42501", () => {
    for (const n of NICHT_DISPO) {
      for (const t of ZU_TAB) expect(ein[n + "|" + t], n + " " + t).toBe(0);
      expect(ein[n + "|zaehlen"], n).toBe("fehler 42501");
    }
  });
  it("Dispo (EL, GF, Statistiker) und ohne Anmeldung: wie heute", () => {
    for (const n of ["einsatzleiter", "chefin", "statistiker", "ohne-anmeldung"]) {
      for (const t of [...ZU_TAB, ...OFFEN_TAB]) expect(ein[n + "|" + t], n + " " + t).toBe(heute[n + "|" + t]);
      expect(ein[n + "|zaehlen"], n).toBe(heute[n + "|zaehlen"]);
    }
  });
  it("die offen gelassenen Tabellen (Client braucht sie): wie heute für alle", () => {
    // AUD-E4-G6-036 (05.11.2026, décision du propriétaire) : app_config, pour une session NON Dispo, ne rend
    // plus que les quatre clés lues par le client (read_from, kv_spiegel, kollision_spur, schreib_quittung).
    for (const n of [...Object.keys(U), "ohne-anmeldung"]) for (const t of OFFEN_TAB) {
      if (t === "app_config" && NICHT_DISPO.includes(n)) { expect(ein[n + "|" + t], n + " " + t).toBeLessThanOrEqual(4); expect(ein[n + "|" + t]).toBeLessThan(heute["einsatzleiter|app_config"]); continue; }
      expect(ein[n + "|" + t], n + " " + t).toBe(heute[n + "|" + t]);
    }
  });
});

describe("C15 · E22/38-14 · ③ der Schalter", () => {
  it("eine Zeile e22_14, Standard AUS", async () => {
    expect(await A.q("select tuer, scharf from public.app_state_c15_schalter where tuer = 'e22_14'")).toEqual([{ tuer: "e22_14", scharf: false }]);
  });
  it("AUS → EIN → AUS: wieder wie heute", async () => {
    await A.schalte(true); await A.schalte(false);
    expect(await A.messen()).toEqual(heute);
  });
});
