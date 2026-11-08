// ============================================================================
//  B-07 · K1E-03 · C15 · TÜR E22/38-12 (Befund 38-12) — die KI nur mit
//  ansicht.assistent. Schalter `e22_12`, Standard AUS.
// ============================================================================
//  Die Bank SPIELT den Prüfblock aus supabase/functions/assistent-ki/index.ts
//  (zwischen seinen zwei Markierungen extrahiert) gegen einen `admin`, dessen
//  rpc() die ECHTEN SQL-Funktionen in PGlite ruft (alle Migrationen):
//   ① AUS (Standard): jedes Konto kommt durch wie heute (der Block gibt nichts
//     zurück) — MA, Dispo mit und ohne Recht ;
//   ② EIN: ohne ansicht.assistent 403 „Keine Berechtigung" — der MA und ein
//     Profil, dem das Recht im Editor genommen wurde ; mit Recht durch ;
//   ③ kann der Schalter nicht gelesen werden: AUS (heute) ;
//   ④ der Block steht nach der aktiv-Prüfung und VOR Zähler und KI-Aufruf.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../../bugs947/l15/_pglite-dekor.js";

const OHNE_ENV = (process.env.C15_OHNE || "").split(",").filter(Boolean);
const TS = fs.readFileSync(path.join(process.cwd(), "supabase", "functions", "assistent-ki", "index.ts"), "utf8");
const ANFANG = "// C15 · E22/38-12 (K1E-03)", ENDE = "// C15 · E22/38-12 Ende";
const block = TS.includes(ANFANG) && TS.includes(ENDE) ? TS.slice(TS.indexOf(ANFANG), TS.indexOf(ENDE)) : null;
const U = {
  ma: "00000000-0000-4000-8000-0000c15e2201",
  chefin: "00000000-0000-4000-8000-0000c15e2202",
  lohn: "00000000-0000-4000-8000-0000c15e2203",
};

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const pruefen = block ? new AsyncFunction("admin", "u", "json", block + "\nreturn null;") : null;
const json = (body, status = 200) => ({ status, body });
const admin = (kaputt = false) => ({
  rpc: async (name, args) => {
    if (kaputt && name === "c15_tuer_zu") return { data: null, error: { message: "function does not exist" } };
    try {
      const namen = Object.keys(args);
      const sql = `select public.${name}(${namen.map((n, i) => `${n} => $${i + 1}`).join(", ")}) as r`;
      return { data: (await q(sql, namen.map((n) => args[n])))[0].r, error: null };
    } catch (e) { return { data: null, error: { message: String(e.message || e) } }; }
  },
});
const ruf = async (wer, kaputt = false) => {
  const r = await pruefen(admin(kaputt), { user: { id: U[wer] } }, json);
  return r ? `${r.status} ${r.body.error}` : "durch";
};
const schalte = (an) => q("update public.app_state_c15_schalter set scharf = $1 where tuer = 'e22_12'", [an]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!OHNE_ENV.includes(f)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  for (const [drole, id] of Object.entries(U)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, drole + "@c15.test"]);
    if (drole === "ma") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, $2, 'mitarbeiter', 'm-1', 'Anna Muster', true)", [id, drole + "@c15.test"]);
    else await q("insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, 'dispo', $3, true)", [id, drole + "@c15.test", drole]);
  }
  // Der Inhaber nimmt der Rolle Lohn im Rechte-Editor das Menü „Josan-Assistent".
  await q("delete from public.role_permissions where rolle = 'lohn' and permission = 'ansicht.assistent'");
}, 900_000);
afterAll(async () => { if (db) await db.close(); });

describe("C15 · E22/38-12 · der Block", () => {
  it("steht zwischen seinen Markierungen in assistent-ki/index.ts", () => {
    expect(block, "Prüfblock nicht gefunden").toBeTruthy();
  });
  it("④ nach der aktiv-Prüfung, vor Zähler und KI-Aufruf (ein Refus kostet weder Quote noch Aufruf)", () => {
    const aktiv = TS.indexOf("prof.aktiv === false");
    const b = TS.indexOf(ANFANG);
    expect(aktiv).toBeGreaterThan(-1);
    expect(b).toBeGreaterThan(aktiv);
    expect(b).toBeLessThan(TS.indexOf("const jetzt = Date.now()"));
    expect(b).toBeLessThan(TS.indexOf("api.cloudflare.com"));
  });
});

describe("C15 · E22/38-12 · ① Schalter AUS = heute", () => {
  // Q5 (04.11.2026, décision du propriétaire) : 20261104100500 pose EIN ; la Tür
  // naît AUS (20261031160400) — on la remet sur AUS pour juger le comportement AUS.
  beforeAll(() => schalte(false));
  it("die Zeile e22_12 steht auf AUS (nach dem Zurücklegen ; EIN nach allen Migrationen prüft q5-e22-12-ki-ein-pglite)", async () => {
    expect(await q("select scharf from public.app_state_c15_schalter where tuer = 'e22_12'")).toEqual([{ scharf: false }]);
  });
  it("MA, Dispo mit Recht, Dispo ohne Recht: alle kommen durch (der Block schweigt)", async () => {
    for (const w of Object.keys(U)) expect(await ruf(w), w).toBe("durch");
  });
});

describe("C15 · E22/38-12 · ② Schalter EIN", () => {
  beforeAll(() => schalte(true));
  afterAll(() => schalte(false));
  it("ohne ansicht.assistent: 403 Keine Berechtigung — Lohn (Recht im Editor genommen)", async () => {
    expect(await ruf("lohn")).toBe("403 Keine Berechtigung");
  });
  // Q5 (04.11.2026, décision du propriétaire : « allumer l'assistant IA pour les MA ») —
  // le Mitarbeiter passe par son rôle (avant : « 403 Keine Berechtigung »).
  it("Q5 · der MA (ohne ansicht.assistent) : durch, über seine Rolle", async () => {
    expect(await ruf("ma")).toBe("durch");
  });
  it("mit ansicht.assistent (GF): durch", async () => {
    expect(await ruf("chefin")).toBe("durch");
  });
  it("③ Schalter nicht lesbar: gilt AUS, alle durch", async () => {
    for (const w of Object.keys(U)) expect(await ruf(w, true), w).toBe("durch");
  });
});

describe("C15 · E22/38-12 · AUS → EIN → AUS", () => {
  it("danach wieder wie heute", async () => {
    await schalte(true); await schalte(false);
    for (const w of Object.keys(U)) expect(await ruf(w), w).toBe("durch");
  });
});
