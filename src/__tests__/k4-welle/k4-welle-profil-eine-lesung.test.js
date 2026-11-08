// ============================================================
//  K4-GPT-PERF-WELLE · 30.10.2026 (Koordinator #43 6517876057, Punkt 6) —
//  DAS PROFIL WIRD BEIM BOOT EINMAL GELESEN, NICHT ZWEIMAL.
//
//  Audit 34 Nr. 6 (`AuthGate.jsx:590-591`) : in derselben Welle gingen
//  `profiles?select=droles` UND `profiles?select=role,drole,mitarbeiter_id,
//  email,aktiv` an den Server — zwei Anfragen für eine Zeile. Die Spalte
//  `droles` war getrennt gelesen, weil eine alte Basis sie nicht hatte.
//  Jetzt : EINE Lesung mit allen Spalten ; nur wenn die Basis die Spalte nicht
//  kennt (42703 / PGRST204), die zwei Lesungen von vorher.
//  Die Bank wertet DEN CODE AUS AuthGate.jsx selbst aus (die Zeilen zwischen
//  dem Kommentar « un rejet n'est jamais orphelin » und `.then(async ({ data,
//  error, status }) => {`), gegen eine Schein-Basis, die jede Anfrage zählt :
//   ① neue Basis : 1 Anfrage (ROT VORHER : 2) ; die Hauptlesung liefert die
//     Felder von vorher (ohne `droles`), `drolesLesung` die Rollenliste ;
//   ② alte Basis ohne Spalte : Profil wie vorher, `droles` leer ;
//   ③ Netz-/Serverfehler : die Hauptlesung trägt den Fehler wie vorher.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const AG = fs.readFileSync(path.join(process.cwd(), "src/AuthGate.jsx"), "utf8");
const START = "un rejet n'est jamais orphelin.\n";
const ENDE = "\n      .then(async ({ data, error, status }) => {";
const a = AG.indexOf(START) + START.length;
const e = AG.indexOf(ENDE, a);
const STUECK = AG.slice(a, e);
const zeilen = STUECK.split("\n");
const HAUPT = zeilen.pop().trim();
const DAVOR = zeilen.join("\n");

const ZEILE = { role: "master", drole: "master", mitarbeiter_id: null, email: "bank@example.invalid", aktiv: true, droles: ["master", "qm"] };
function basis({ mitDroles = true, fehler = null } = {}) {
  const log = [];
  const supabase = {
    from(t) {
      // wie postgrest-js : der Builder ist ein THENABLE, das bei JEDEM `.then()` eine Anfrage schickt
      return { select(cols) { return { eq(k, v) { return { maybeSingle() { return { then(ok, nein) {
        log.push({ t, cols, k, v });
        const spalten = cols.split(",");
        let p;
        if (fehler) p = Promise.resolve({ data: null, error: fehler, status: 500 });
        else if (!mitDroles && spalten.includes("droles")) p = Promise.resolve({ data: null, error: { code: "42703", message: "column profiles.droles does not exist" }, status: 400 });
        else { const data = {}; for (const s of spalten) data[s] = ZEILE[s]; p = Promise.resolve({ data, error: null, status: 200 }); }
        return p.then(ok, nein);
      } }; } }; } }; } };
    },
  };
  return { supabase, log };
}
function ausfuehren(b) {
  return new Function("supabase", "session", `${DAVOR}\nreturn { haupt: ${HAUPT}, droles: drolesLesung };`)(b.supabase, { user: { id: "konto-1" } });
}

describe("K4-WELLE · AuthGate liest das Profil in EINER Anfrage", () => {
  it("der Ausschnitt ist in AuthGate.jsx zu finden", () => {
    expect(AG.indexOf(START)).toBeGreaterThan(0);
    expect(e).toBeGreaterThan(a);
    expect(DAVOR).toContain("drolesLesung");
  });

  it("① neue Basis : eine Anfrage an profiles (vorher 2), gleiche Felder", async () => {
    const b = basis();
    const { haupt, droles } = ausfuehren(b);
    const r = await haupt; const d = await droles;
    expect(b.log.filter((x) => x.t === "profiles")).toHaveLength(1);
    expect(r.error).toBeFalsy();
    expect(r.data).toEqual({ role: "master", drole: "master", mitarbeiter_id: null, email: "bank@example.invalid", aktiv: true });
    expect(d && !d.error && d.data.droles).toEqual(["master", "qm"]);
  });

  it("② alte Basis ohne droles : Profil wie vorher, droles leer", async () => {
    const b = basis({ mitDroles: false });
    const { haupt, droles } = ausfuehren(b);
    const r = await haupt; const d = await droles;
    expect(r.error).toBeFalsy();
    expect(r.data).toEqual({ role: "master", drole: "master", mitarbeiter_id: null, email: "bank@example.invalid", aktiv: true });
    expect(!d || !!d.error || !d.data || !Array.isArray(d.data.droles)).toBe(true);
  });

  it("③ Serverfehler : die Hauptlesung trägt den Fehler wie vorher", async () => {
    const b = basis({ fehler: { code: "PGRST301", message: "JWT expired" } });
    const { haupt, droles } = ausfuehren(b);
    const r = await haupt; await droles;
    expect(r.error && r.error.code).toBe("PGRST301");
    expect(r.status).toBe(500);
  });
});
