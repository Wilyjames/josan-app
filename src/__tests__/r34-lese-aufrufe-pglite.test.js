// ============================================================
//  R3.4 · 27.10.2026 — DIE BENANNTEN LESE-AUFRUFE LESEN WIRKLICH NUR.
//
//  src/lib/leseAufrufe.js nennt die RPCs, die per POST laufen und doch nur
//  lesen (der lesende Prod-Rundgang zählte app_speicher_statistik und
//  app_state_praefix_marken als Schreibversuche). Die Wächter-Bank lässt sie
//  durch. Damit dort keine Schreib-RPC hineinrutscht:
//   ① jede genannte RPC existiert im Schema (alle Migrationen) und ist
//     STABLE oder IMMUTABLE — PostgreSQL verbietet einer solchen Funktion
//     jedes INSERT/UPDATE/DELETE ;
//   ② die Hausregel (`*_lesen`, `*_lesbar`, `meine_*`) wird nicht durch
//     eine volatile Schreib-RPC verletzt, die die App aufruft (benannte
//     Ausnahme: VOLATILE_LESER, Server-Protokoll beim Lesen) ;
//   ③ admin-accounts: nur `list` ist Lesen.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "./bugs947/l15/_pglite-dekor.js";
import { LESE_RPCS, VOLATILE_LESER, istLeseRpc, istLeseFunktion, benannteAusnahme } from "../lib/leseAufrufe.js";

let db;
let art;
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  art = new Map((await db.query(`select p.proname, p.provolatile from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'`)).rows.map((r) => [r.proname, r.provolatile]));
}, 240000);
afterAll(async () => { await db?.close(); });

/** Alle RPC-Namen, die die App wörtlich aufruft. */
function rpcsDerApp() {
  const namen = new Set();
  const lauf = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) { if (f.name !== "__tests__") lauf(p); continue; }
    if (!/\.(js|jsx)$/.test(f.name)) continue;
    for (const m of fs.readFileSync(p, "utf8").matchAll(/\.rpc\(\s*"([a-z0-9_]+)"/g)) namen.add(m[1]);
  } };
  lauf(path.join(process.cwd(), "src"));
  return [...namen];
}

describe("R3.4 · Lese-Aufrufe", () => {
  it("① jede benannte Lese-RPC ist STABLE oder IMMUTABLE", () => {
    for (const n of LESE_RPCS) {
      expect(art.has(n), n + " fehlt im Schema").toBe(true);
      expect(["s", "i"], n).toContain(art.get(n));
    }
  });

  it("④ der Worker des Planspiels ruft nur, was hier nichts schreiben kann, und seine Liste ist vollständig (sonst: node scripts/planspiel-direkt-1223/lese-rufe.mjs)", async () => {
    const [{ LESE_RUFE }, { leseRufe }, { LIEST_AUCH }] = await Promise.all([import("../modules/planspielFassung/direkt/arbeiter/leseRufe.gen.js"), import("../../scripts/planspiel-direkt-1223/lese-rufe.mjs"), import("../modules/planspielFassung/direkt/arbeiter/klient.js")]);
    for (const n of LESE_RUFE) expect(["s", "i"], n).toContain(art.get(n));
    expect([...LESE_RUFE]).toEqual(leseRufe(art));
    for (const n of Object.keys(LIEST_AUCH)) expect(art.get(n), n).toBe("v");
  });

  it("② was die App ruft und nach Hausregel/Liste „liest“, ist im Schema nicht volatil — außer den benannten Protokoll-Lesern", () => {
    const volatil = rpcsDerApp().filter((n) => istLeseRpc(n) && art.has(n) && art.get(n) === "v").sort();
    expect(volatil).toEqual(Object.keys(VOLATILE_LESER).sort());
  });

  it("③ admin-accounts: list liest, alles andere schreibt", () => {
    expect(istLeseFunktion("admin-accounts", JSON.stringify({ action: "list" }))).toBe(true);
    for (const a of ["invite", "reinvite", "setRole", "setDroles", "resetPassword", "setActive", "delete"])
      expect(istLeseFunktion("admin-accounts", { action: a }), a).toBe(false);
    expect(istLeseFunktion("andere", { action: "list" })).toBe(false);
    expect(istLeseRpc("app_state_eigen_schreiben")).toBe(false);
    expect(istLeseRpc("glocke_senden")).toBe(false);
    // R3.5 · EXT-13 : le lecteur versionné est nommé (VOLATILE_LESER), le Rundgang ne le compte pas
    expect(istLeseRpc("kv_tabellen_lesen_versioniert")).toBe(true);
    expect(rpcsDerApp()).toContain("kv_tabellen_lesen_versioniert");
  });

  it("④ benannte Ausnahmen: geo einmal je Schlüssel und Ladung, Kaskade nur beim Start, sonst zählt es", () => {
    const z = new Map();
    // 28.10.2026 · R3.5.5 (Koordinator #34 19:36Z, EXT-25) : `cache_fuellung` gestrichen — der Geo-Cache wartet auf eine Geste (lib/geo.js) ; geo: zählt jetzt immer.
    expect(benannteAusnahme("geo:ab12", { zaehler: z })).toBe(null);
    expect(benannteAusnahme("geo:ab12", { zaehler: z })).toBe(null);
    expect(benannteAusnahme("geo:cd34", { zaehler: z })).toBe(null);
    expect(benannteAusnahme("rpc/baustellen_loeschlauf_oeffnen", { boot: true, zaehler: z })).toBe("kaskade_wiederaufnahme");
    expect(benannteAusnahme("rpc/baustellen_loeschlauf_oeffnen", { boot: true, zaehler: z })).toBe(null);
    expect(benannteAusnahme("state:kaskade_journal", { boot: false, zaehler: z })).toBe(null);
    expect(benannteAusnahme("state:dispoprofiles", { boot: true, zaehler: z })).toBe(null);
  });
});
