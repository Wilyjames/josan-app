// ============================================================
//  C2-PGLITE-BERLIN (19.12.2026, I131) — LES BASCULES D'HEURE D'ÉTÉ VUES PAR PGLITE.
//
//  Constat I118 : sous TZ=Europe/Berlin, PGlite 0.5.4 démarre avec TimeZone = « Etc/GMT-1 »
//  (UTC+1 fixe, SANS heure d'été). Un banc SQL lancé « en Berlin » ne voit donc ni le
//  29.03 (passage à +02) ni le 25.10 (retour à +01), ni aucun jour d'été.
//
//  Ce banc joue LES MÊMES requêtes dans trois fuseaux de SESSION, posés explicitement
//  (le résultat ne dépend donc pas du TZ du processus) :
//    · « UTC »           — la session d'une base Supabase ;
//    · « Etc/GMT-1 »     — ce que PGlite prend tout seul sous TZ=Europe/Berlin ;
//    · « Europe/Berlin » — `set time zone 'Europe/Berlin'` en session (tzdata présente).
//  Les écarts attendus sont écrits en clair (ECARTS ci-dessous) et repris dans
//  docs/plan-1217/compte2/audit/PGLITE-BERLIN.md.
//
//  Ce que le banc établit :
//    ① le fuseau de départ de PGlite suit le TZ du processus, mais sans règle d'été ;
//    ② `set time zone 'Europe/Berlin'` (et non `set timezone 'X'`, erreur de syntaxe)
//       donne les vraies bascules ;
//    ③ les expressions qui dépendent du fuseau de SESSION (::date, date_trunc, extract,
//       to_char, date → timestamptz) divergent entre Etc/GMT-1 et Berlin en été et aux
//       bascules ; celles qui nomment 'Europe/Berlin' (la forme des RPC du dépôt :
//       `(x at time zone 'Europe/Berlin')::date`) rendent la même chose dans les trois.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";

const ZONEN = ["UTC", "Etc/GMT-1", "Europe/Berlin"];

// Les instants testés (UTC) et ce qu'ils sont à Berlin.
const AUGENBLICKE = {
  "28.03 23:30Z": "2026-03-28 23:30:00+00", // Berlin 29.03 00:30 (MEZ)
  "29.03 00:30Z": "2026-03-29 00:30:00+00", // Berlin 01:30 (MEZ), juste avant la bascule
  "29.03 01:30Z": "2026-03-29 01:30:00+00", // Berlin 03:30 (MESZ), juste après
  "29.03 22:30Z": "2026-03-29 22:30:00+00", // Berlin 30.03 00:30 (MESZ) — Etc/GMT-1 dit encore 29.03
  "01.07 22:30Z": "2026-07-01 22:30:00+00", // Berlin 02.07 00:30 (MESZ) — un jour d'été ordinaire
  "24.10 22:30Z": "2026-10-24 22:30:00+00", // Berlin 25.10 00:30 (MESZ) — Etc/GMT-1 dit encore 24.10
  "25.10 00:30Z": "2026-10-25 00:30:00+00", // Berlin 02:30 (MESZ), première fois
  "25.10 01:30Z": "2026-10-25 01:30:00+00", // Berlin 02:30 (MEZ), seconde fois
  "25.10 23:30Z": "2026-10-25 23:30:00+00", // Berlin 26.10 00:30 (MEZ)
};

// Les requêtes : $1 = l'instant (timestamptz). Toutes rendent du texte (aucune conversion JS).
const ABFRAGEN = {
  text: "select $1::timestamptz::text r",
  datum: "select ($1::timestamptz)::date::text r",
  tag_anfang: "select date_trunc('day', $1::timestamptz)::text r",
  woche_anfang: "select date_trunc('week', $1::timestamptz)::date::text r",
  stunde: "select extract(hour from $1::timestamptz)::int::text r",
  to_char: "select to_char($1::timestamptz, 'YYYY-MM-DD HH24:MI') r",
  // la forme des RPC du dépôt : le fuseau est NOMMÉ, la session n'y est pour rien
  berlin_datum: "select ($1::timestamptz at time zone 'Europe/Berlin')::date::text r",
  berlin_uhr: "select to_char($1::timestamptz at time zone 'Europe/Berlin', 'YYYY-MM-DD HH24:MI') r",
};
// date → timestamptz : minuit du fuseau de SESSION (le second membre ne prend pas d'instant)
const MITTERNACHT = {
  "29.03": "select '2026-03-29'::date::timestamptz::text r",
  "30.03": "select '2026-03-30'::date::timestamptz::text r",
  "25.10": "select '2026-10-25'::date::timestamptz::text r",
  "26.10": "select '2026-10-26'::date::timestamptz::text r",
  // et la forme nommée : minuit de Berlin, quel que soit le fuseau de session
  "30.03 berlin": "select ('2026-03-30'::date::timestamp at time zone 'Europe/Berlin')::text r",
};

let db;
const tabelle = {}; // tabelle[zone][abfrage][augenblick] = rendu

beforeAll(async () => {
  db = new PGlite();
  for (const zone of ZONEN) {
    await db.exec(`set time zone '${zone}'`);
    tabelle[zone] = {};
    for (const [name, sql] of Object.entries(ABFRAGEN)) {
      tabelle[zone][name] = {};
      for (const [k, t] of Object.entries(AUGENBLICKE)) tabelle[zone][name][k] = (await db.query(sql, [t])).rows[0].r;
    }
    tabelle[zone].mitternacht = {};
    for (const [k, sql] of Object.entries(MITTERNACHT)) tabelle[zone].mitternacht[k] = (await db.query(sql)).rows[0].r;
  }
});
afterAll(async () => { await db?.close(); });

describe("① le fuseau de départ de PGlite", () => {
  it("suit le TZ du processus sans règle d'été : Europe/Berlin → Etc/GMT-1 (ou Europe/Berlin avec le patch 02), UTC → Etc/GMT0", async () => {
    const frisch = new PGlite();
    const z = (await frisch.query("show timezone")).rows[0].TimeZone;
    const erwartet = { "Europe/Berlin": "Etc/GMT-1", UTC: "Etc/GMT0" }[process.env.TZ || "UTC"];
    // harnais d'origine : Etc/GMT-1 ; avec le patch besoins/pglite-berlin/02 (zone du processus posée en session) : Europe/Berlin
    if (erwartet) expect([erwartet, process.env.TZ]).toContain(z);
    // le défaut, au cœur : un instant d'été rendu à +01 alors que Berlin est à +02
    const r = (await frisch.query("select '2026-07-01 12:00+00'::timestamptz::text r")).rows[0].r;
    if (z === "Etc/GMT-1") expect(r).toBe("2026-07-01 13:00:00+01");
    await frisch.close();
  });
  it("« set timezone 'X' » sans TO ni = est refusé ; « set time zone 'X' » passe", async () => {
    const frisch = new PGlite();
    await expect(frisch.exec("set timezone 'Europe/Berlin'")).rejects.toThrow(/syntax error/);
    await frisch.exec("set time zone 'Europe/Berlin'");
    expect((await frisch.query("show timezone")).rows[0].TimeZone).toBe("Europe/Berlin");
    await frisch.exec("set timezone to 'UTC'");
    expect((await frisch.query("show timezone")).rows[0].TimeZone).toBe("UTC");
    await frisch.close();
  });
});

describe("② Europe/Berlin en session donne les vraies bascules", () => {
  it("29.03 : 01:30 MEZ puis 03:30 MESZ ; 25.10 : 02:30 deux fois (+02 puis +01)", () => {
    const t = tabelle["Europe/Berlin"].text;
    expect(t["29.03 00:30Z"]).toBe("2026-03-29 01:30:00+01");
    expect(t["29.03 01:30Z"]).toBe("2026-03-29 03:30:00+02");
    expect(t["25.10 00:30Z"]).toBe("2026-10-25 02:30:00+02");
    expect(t["25.10 01:30Z"]).toBe("2026-10-25 02:30:00+01");
    expect(t["01.07 22:30Z"]).toBe("2026-07-02 00:30:00+02");
  });
  it("Etc/GMT-1 rend tout à +01, été compris", () => {
    for (const v of Object.values(tabelle["Etc/GMT-1"].text)) expect(v).toMatch(/\+01$/);
  });
});

// Les ÉCARTS entre Etc/GMT-1 (banc « Berlin » d'avant) et Europe/Berlin (la vraie) — liste close.
const ECARTS = {
  datum: { "29.03 22:30Z": ["2026-03-29", "2026-03-30"], "01.07 22:30Z": ["2026-07-01", "2026-07-02"], "24.10 22:30Z": ["2026-10-24", "2026-10-25"] },
  woche_anfang: { "29.03 22:30Z": ["2026-03-23", "2026-03-30"] },
  stunde: { "29.03 01:30Z": ["2", "3"], "29.03 22:30Z": ["23", "0"], "01.07 22:30Z": ["23", "0"], "24.10 22:30Z": ["23", "0"], "25.10 00:30Z": ["1", "2"] },
};

describe("③ écarts Etc/GMT-1 ↔ Europe/Berlin", () => {
  it("::date, date_trunc('week'), extract(hour) : exactement les écarts listés", () => {
    for (const [abfrage, faelle] of Object.entries(ECARTS)) {
      for (const k of Object.keys(AUGENBLICKE)) {
        const alt = tabelle["Etc/GMT-1"][abfrage][k];
        const neu = tabelle["Europe/Berlin"][abfrage][k];
        if (faelle[k]) expect([abfrage, k, alt, neu]).toEqual([abfrage, k, ...faelle[k]]);
        else expect([abfrage, k, neu]).toEqual([abfrage, k, alt]);
      }
    }
  });
  it("date_trunc('day') et to_char : même jour faux, heure fausse d'une heure en été", () => {
    expect(tabelle["Etc/GMT-1"].tag_anfang["01.07 22:30Z"]).toBe("2026-07-01 00:00:00+01");
    expect(tabelle["Europe/Berlin"].tag_anfang["01.07 22:30Z"]).toBe("2026-07-02 00:00:00+02");
    expect(tabelle["Etc/GMT-1"].to_char["25.10 00:30Z"]).toBe("2026-10-25 01:30");
    expect(tabelle["Europe/Berlin"].to_char["25.10 00:30Z"]).toBe("2026-10-25 02:30");
    // 25.10 01:30Z : Berlin est revenu à +01, les deux s'accordent
    expect(tabelle["Etc/GMT-1"].to_char["25.10 01:30Z"]).toBe(tabelle["Europe/Berlin"].to_char["25.10 01:30Z"]);
  });
  it("date → timestamptz : minuit de la session ; +01 partout en Etc/GMT-1, +02 en été à Berlin", () => {
    expect(tabelle["Etc/GMT-1"].mitternacht).toEqual({
      "29.03": "2026-03-29 00:00:00+01", "30.03": "2026-03-30 00:00:00+01",
      "25.10": "2026-10-25 00:00:00+01", "26.10": "2026-10-26 00:00:00+01",
      "30.03 berlin": "2026-03-29 23:00:00+01", // minuit de Berlin = 29.03 22:00Z, rendu à +01
    });
    expect(tabelle["Europe/Berlin"].mitternacht).toEqual({
      "29.03": "2026-03-29 00:00:00+01", "30.03": "2026-03-30 00:00:00+02",
      "25.10": "2026-10-25 00:00:00+02", "26.10": "2026-10-26 00:00:00+01",
      "30.03 berlin": "2026-03-30 00:00:00+02",
    });
    expect(tabelle.UTC.mitternacht["30.03"]).toBe("2026-03-30 00:00:00+00");
  });
});

describe("④ la forme nommée (at time zone 'Europe/Berlin') ne dépend pas de la session", () => {
  it("berlin_datum et berlin_uhr identiques dans les trois fuseaux, et justes", async () => {
    for (const abfrage of ["berlin_datum", "berlin_uhr"]) {
      expect(tabelle.UTC[abfrage]).toEqual(tabelle["Europe/Berlin"][abfrage]);
      expect(tabelle["Etc/GMT-1"][abfrage]).toEqual(tabelle["Europe/Berlin"][abfrage]);
    }
    expect(tabelle.UTC.berlin_datum["29.03 22:30Z"]).toBe("2026-03-30");
    expect(tabelle.UTC.berlin_datum["24.10 22:30Z"]).toBe("2026-10-25");
    expect(tabelle.UTC.berlin_uhr["25.10 00:30Z"]).toBe("2026-10-25 02:30");
    expect(tabelle.UTC.berlin_uhr["25.10 01:30Z"]).toBe("2026-10-25 02:30");
    // date nue → minuit de Berlin : le même instant dans les trois sessions
    const instant = async (zone) => { await db.exec(`set time zone '${zone}'`); return (await db.query("select extract(epoch from '2026-03-30'::date::timestamp at time zone 'Europe/Berlin')::bigint::text r")).rows[0].r; };
    const e = [];
    for (const z of ZONEN) e.push(await instant(z));
    expect(new Set(e).size).toBe(1);
    expect(e[0]).toBe(String(Date.UTC(2026, 2, 29, 22) / 1000));
  });
});
