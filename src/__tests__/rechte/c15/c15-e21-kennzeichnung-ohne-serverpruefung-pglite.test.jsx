// ============================================================================
//  B-07 · K1E-03 · C15 direkt · E21 (Befund 38-9) — der Rechte-Editor
//  kennzeichnet jedes Sonderrecht, das der Server NICHT prüft.
// ============================================================================
//  Befund 38-9 (docs/AUDIT-BUSINESS-2026-10-30/38-sicherheit-rls.md @ bb3da088c):
//  „Von den 44 Sonderrechten des Katalogs prüft der Server nur 8 … Ein Entzug
//  in der Rechte-Tabelle versteckt also nur den Knopf." Fehlender Bildschirm 1:
//  „Rechte-Editor ohne Kennzeichnung ‚nur Bildschirm' und ‚Server prüft'".
//  K1E-03 (b): die Kennzeichnung kommt direkt, sie entzieht nichts.
//
//  ① GEMESSEN, nicht abgeschrieben: welche Sonderrechte nennt der Server
//    (Funktionskörper, Policies, Lese-/Schreib-/Eigen-/Teilrecht-Matrix in
//    PGlite über ALLE Migrationen, dazu die Rechte-Abfragen der Edge
//    Functions)? Genau diese Menge muss SERVER_GEPRUEFT sein — sonst lügt die
//    Kennzeichnung, in die eine oder die andere Richtung.
//    SCHALTER (R3637A, Entscheid Koordinator): ein Recht, dessen Prüfung
//    hinter `c15_tuer_zu('<tür>')` steht, zählt nur, wenn diese Tür in der
//    Saat/Fixture scharf ist (Saat: alle AUS). „Hinter" heißt: die Funktion
//    beginnt mit `if not c15_tuer_zu('<tür>') then return …; end if;`, oder
//    sie ist kein Einstieg (kein EXECUTE für anon/authenticated, kein Trigger,
//    keine Policy) und wird nur aus solchen Funktionen gerufen. Gemessen in
//    PGlite (prosrc, has_function_privilege, pg_trigger), nicht abgeschrieben.
//    SCHARF_IN_FIXTURE legt Türen für diese Fixture scharf (Standard: keine).
//  ② der Editor zeigt das Zeichen bei jedem anderen Sonderrecht, und nur dort ;
//  ③ nichts anderes ändert sich: dieselben Haken, dieselbe Zahl.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../../bugs947/l15/_pglite-dekor.js";
import { SONDERRECHTE, SERVER_GEPRUEFT, ohneServerpruefung, rechteKatalog } from "../../../lib/rechteKatalog.js";
import RechteMatrix from "../../../modules/rechte/RechteMatrix.jsx";

const FUNCS = path.join(process.cwd(), "supabase", "functions");
let gemessen;
let hinterSchalter; // Recht → Türen, deren Schalter AUS ist und hinter denen es allein steht
let tafel;          // Türen der Schaltertafel → scharf (gelesen über c15_tuer_zu)

// Türen, die diese Fixture scharf stellt — Standard keine, wie die Saat.
const SCHARF_IN_FIXTURE = Object.freeze([]);

// Erste Anweisung `if not [public.]c15_tuer_zu('<tür>') then return …; end if;`
const TUER_ZUERST = /^\s*(?:declare\b[\s\S]*?)?\bbegin\s+if\s+not\s+(?:public\.)?c15_tuer_zu\(\s*'([a-z0-9_]+)'\s*\)\s+then\s+return\b[^;]*;(?:\s*--[^\n]*)?\s*end\s+if\s*;/i;

beforeAll(async () => {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  for (const t of SCHARF_IN_FIXTURE) {
    await db.query(`insert into public.app_state_c15_schalter (tuer, scharf) values ($1, true)
        on conflict (tuer) do update set scharf = true`, [t]);
  }
  tafel = new Map();
  for (const { tuer } of (await db.query(`select tuer from public.app_state_c15_schalter order by tuer`)).rows) {
    tafel.set(tuer, (await db.query(`select public.c15_tuer_zu($1) z`, [tuer])).rows[0].z === true);
  }
  // Jede Funktion in public: Körper, Einstieg (EXECUTE für anon/authenticated,
  // Trigger, Policy) und ob ihre erste Anweisung eine C15-Tür ist.
  const pols = (await db.query(`select coalesce(qual, '') || ' ' || coalesce(with_check, '') t from pg_policies`)).rows
    .map((r) => r.t).join("\n");
  const ruf = (name) => new RegExp(`(^|[^a-z0-9_])${name}\\s*\\(`, "i");
  const funcs = (await db.query(`select p.oid::int oid, p.proname, p.prosrc,
        (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute')) offen,
        exists (select 1 from pg_trigger t where t.tgfoid = p.oid) trig
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'`)).rows
    .map((f) => ({ ...f, tuer: (f.prosrc.match(TUER_ZUERST) || [])[1] || null, einstieg: f.offen || f.trig || ruf(f.proname).test(pols) }));
  // wirkt(f) : greift die Prüfung in f heute ? { an, tueren } — an = sie greift,
  // tueren = die AUS-Türen, hinter denen sie allein steht.
  const memo = new Map();
  const wirkt = (f, unterwegs = new Set()) => {
    if (memo.has(f.oid)) return memo.get(f.oid);
    let r;
    if (f.tuer) r = { an: tafel.get(f.tuer) === true, tueren: [f.tuer] };
    else if (f.einstieg) r = { an: true, tueren: [] };
    else {
      const rufer = funcs.filter((g) => g.oid !== f.oid && !unterwegs.has(g.oid) && ruf(f.proname).test(g.prosrc));
      if (!rufer.length) r = { an: true, tueren: [] };   // kein Rufer gefunden : vorsichtig als Prüfung zählen
      else {
        const u = new Set([...unterwegs, f.oid]);
        const rs = rufer.map((g) => wirkt(g, u));
        r = rs.some((x) => x.an) ? { an: true, tueren: [] } : { an: false, tueren: [...new Set(rs.flatMap((x) => x.tueren))].sort() };
      }
    }
    if (!unterwegs.size) memo.set(f.oid, r);
    return r;
  };
  hinterSchalter = new Map();
  const tabs = (await db.query(`select table_name from information_schema.tables where table_schema = 'public'
      and table_name in ('app_state_lesematrix', 'app_state_schreibmatrix', 'app_state_eigen_spec', 'app_state_teilrecht')`)).rows
    .map((r) => r.table_name);
  const edge = fs.readdirSync(FUNCS).filter((d) => fs.existsSync(path.join(FUNCS, d, "index.ts")))
    .map((d) => fs.readFileSync(path.join(FUNCS, d, "index.ts"), "utf8")).join("\n");
  gemessen = new Set();
  for (const { recht } of SONDERRECHTE) {
    const lit = "'" + recht + "'";
    const treffer = funcs.filter((f) => f.prosrc.includes(lit)).map((f) => wirkt(f));
    const fn = treffer.filter((x) => x.an).length;
    const pol = (await db.query(`select count(*)::int n from pg_policies
        where position($1 in coalesce(qual, '') || ' ' || coalesce(with_check, '')) > 0`, [lit])).rows[0].n;
    let mt = 0;
    for (const t of tabs) mt += (await db.query(`select count(*)::int n from public.${t} x where position($1 in x::text) > 0`, [recht])).rows[0].n;
    const ed = new RegExp(`(rechtFuer|p_recht:)\\s*\\(?\\s*"${recht.replace(/\./g, "\\.")}"`).test(edge);
    if (fn + pol + mt > 0 || ed) gemessen.add(recht);
    else if (treffer.length) hinterSchalter.set(recht, [...new Set(treffer.flatMap((x) => x.tueren))].sort());
  }
  await db.close();
}, 900_000);
afterAll(() => {});

describe("C15 · E21 · ① die Liste ist gemessen", () => {
  it("SERVER_GEPRUEFT ist genau die Menge der Sonderrechte, die der Server nennt", () => {
    expect([...SERVER_GEPRUEFT].sort()).toEqual([...gemessen].sort());
  });
  it("ein Recht hinter einer Tür zählt nur, wenn ihr Schalter in der Fixture scharf ist", () => {
    for (const t of SCHARF_IN_FIXTURE) expect(tafel.get(t), "Schalter " + t).toBe(true);
    for (const [recht, tueren] of hinterSchalter) {
      expect(tueren.length, recht).toBeGreaterThan(0);
      for (const t of tueren) {
        expect(tafel.has(t), recht + " → Tür " + t + " fehlt in der Schaltertafel").toBe(true);
        expect(tafel.get(t), recht + " → Tür " + t).toBe(false);
      }
      expect(SERVER_GEPRUEFT.includes(recht), recht + " steht hinter " + tueren.join("/") + " (AUS)").toBe(false);
    }
  });
  it("jedes Recht aus SERVER_GEPRUEFT ist ein Sonderrecht des Katalogs", () => {
    const s = new Set(SONDERRECHTE.map((x) => x.recht));
    for (const r of SERVER_GEPRUEFT) expect(s.has(r), r).toBe(true);
  });
  it("die Mehrheit bleibt ohne Serverprüfung (Befund 38-9: der Entzug versteckt nur)", () => {
    const ohne = SONDERRECHTE.filter((s) => ohneServerpruefung({ ...s, art: "sonder" }));
    expect(ohne.length).toBe(SONDERRECHTE.length - SERVER_GEPRUEFT.length);
    expect(ohne.length).toBeGreaterThan(SERVER_GEPRUEFT.length);
  });
});

describe("C15 · E21 · ② der Editor kennzeichnet", () => {
  const html = renderToStaticMarkup(createElement(RechteMatrix, { rolleStart: "teamleiter" }));
  // je <li> eines Rechts: Haken-Anker → Recht ; Zeichen im selben <li>
  const zeilen = html.split("<li ").slice(1).map((li) => ({
    recht: (li.match(/data-anker="recht\.(.+?)\.teamleiter"/) || [])[1],
    zeichen: li.includes('data-c15="ohne-server"'),
  })).filter((z) => z.recht);

  it("jedes Sonderrecht ohne Serverprüfung trägt das Zeichen „Ohne Serverprüfung“", () => {
    for (const s of SONDERRECHTE.filter((x) => !SERVER_GEPRUEFT.includes(x.recht))) {
      const z = zeilen.find((y) => y.recht === s.recht);
      expect(z, s.recht + " fehlt im Editor").toBeTruthy();
      expect(z.zeichen, s.recht).toBe(true);
    }
    expect(html).toContain("Ohne Serverprüfung: ein Entzug blendet nur die Oberfläche aus.");
  });
  it("ein Recht, das der Server prüft, und jedes Nicht-Sonderrecht trägt es NICHT", () => {
    for (const z of zeilen) {
      const e = rechteKatalog().find((k) => k.recht === z.recht);
      expect(z.zeichen, z.recht).toBe(e.art === "sonder" && !SERVER_GEPRUEFT.includes(z.recht));
    }
    expect(zeilen.find((z) => z.recht === "sonder.zeit_abrechnen").zeichen).toBe(false);
  });
});

describe("C15 · E21 · ③ nichts sonst ändert sich", () => {
  it("ein Haken je Katalog-Recht, kein zusätzlicher data-anker", () => {
    const html = renderToStaticMarkup(createElement(RechteMatrix, { rolleStart: "lohn" }));
    const haken = [...html.matchAll(/data-anker="recht\.([^"]+)\.([a-z]+)"/g)];
    expect(new Set(haken.map((m) => m[1])).size).toBe(rechteKatalog().length);
    expect(html).not.toMatch(/data-anker="[^"]*ohne/);
  });
});
