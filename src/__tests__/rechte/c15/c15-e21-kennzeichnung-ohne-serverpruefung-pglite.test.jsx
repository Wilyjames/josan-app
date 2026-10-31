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

beforeAll(async () => {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  const tabs = (await db.query(`select table_name from information_schema.tables where table_schema = 'public'
      and table_name in ('app_state_lesematrix', 'app_state_schreibmatrix', 'app_state_eigen_spec', 'app_state_teilrecht')`)).rows
    .map((r) => r.table_name);
  const edge = fs.readdirSync(FUNCS).filter((d) => fs.existsSync(path.join(FUNCS, d, "index.ts")))
    .map((d) => fs.readFileSync(path.join(FUNCS, d, "index.ts"), "utf8")).join("\n");
  gemessen = new Set();
  for (const { recht } of SONDERRECHTE) {
    const lit = "'" + recht + "'";
    const fn = (await db.query(`select count(*)::int n from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and position($1 in p.prosrc) > 0`, [lit])).rows[0].n;
    const pol = (await db.query(`select count(*)::int n from pg_policies
        where position($1 in coalesce(qual, '') || ' ' || coalesce(with_check, '')) > 0`, [lit])).rows[0].n;
    let mt = 0;
    for (const t of tabs) mt += (await db.query(`select count(*)::int n from public.${t} x where position($1 in x::text) > 0`, [recht])).rows[0].n;
    const ed = new RegExp(`(rechtFuer|p_recht:)\\s*\\(?\\s*"${recht.replace(/\./g, "\\.")}"`).test(edge);
    if (fn + pol + mt > 0 || ed) gemessen.add(recht);
  }
  await db.close();
}, 900_000);
afterAll(() => {});

describe("C15 · E21 · ① die Liste ist gemessen", () => {
  it("SERVER_GEPRUEFT ist genau die Menge der Sonderrechte, die der Server nennt", () => {
    expect([...SERVER_GEPRUEFT].sort()).toEqual([...gemessen].sort());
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
