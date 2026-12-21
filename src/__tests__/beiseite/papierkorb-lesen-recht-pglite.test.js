// ============================================================
//  K3-FIX-BEISEITE · 29.10.2026 — A5 (Koordinator #36 6493013719) :
//  PAPIERKORB LESEN ÜBER EIN RECHT, NICHT ÜBER DIE ROLLE.
//  (20261031097010_papierkorb_lesen_recht.sql)
//
//  ① Standard : wer vorher las, liest jetzt — 16 Rollen, papierkorb_darf_lesen.
//  ② das neue Recht steht im Katalog ; Standard-Zeilen genau administrator
//    und verwaltung ; kein anderes Recht hat sich bewegt.
//  ③ die Tabelle entscheidet : gibt der Inhaber es dem Teamleiter, liest er ;
//    nimmt er es der Verwaltung, liest sie nicht mehr. sonder.vollzugriff
//    bleibt ; ohne schreiben.dateien keine Lesung der dokumente.
//  ④ keine Rollenbindung mehr in der Funktion.
//  ⑤ ein zweiter Lauf der Migration legt ein entzogenes Recht NICHT wieder an.
//  ROT OHNE DEN FIX : K3_A5_OHNE=1 (die Basis ohne die Migration).
// ============================================================
/* global process */
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261031097010_papierkorb_lesen_recht.sql";
const OHNE = process.env.K3_A5_OHNE === "1";
const RECHT = "sonder.papierkorb_lesen";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000a5a${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const LESER = ["administrator", "geschaeftsfuehrung", "verwaltung"];

let db;
let vorherZeilen;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function liest(rolle, domaene = "dokumente") {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await q("select public.papierkorb_darf_lesen($1) d", [domaene]))[0].d; } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const zeilen = async () => (await q("select rolle::text || '|' || permission k from public.role_permissions order by 1")).map((r) => r.k);
const traeger = async (recht) => (await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [recht])).map((r) => r.r);

beforeAll(async () => {
  db = await r32Base({ ohne: [MIGRATION] });
  vorherZeilen = await zeilen();
  if (!OHNE) await db.exec(__anwenden(() => readFileSync(path.join(process.cwd(), "supabase", "migrations", MIGRATION), "utf8")));
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.k3a5@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.k3a5@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("① Standard : dieselben Leser wie vorher", () => {
  for (const rolle of ROLLEN)
    it(`${rolle} : liest dokumente ${LESER.includes(rolle) ? "ja" : "nein"}`, async () => {
      expect(await liest(rolle)).toBe(LESER.includes(rolle));
    });
});

describe("② Katalog und Standard-Zeilen", () => {
  it("das Recht steht im rechte_katalog, Standard master + verwaltung", async () => {
    const k = await q("select standard, unentziehbar from public.rechte_katalog where recht = $1", [RECHT]);
    expect(k.length).toBe(1);
    expect([...k[0].standard].sort()).toEqual(["master", "verwaltung"]);
  });
  it("Zeilen : genau administrator und verwaltung ; sonst bewegt sich nichts", async () => {
    expect(await traeger(RECHT)).toEqual(["administrator", "verwaltung"]);
    const jetzt = await zeilen();
    // Auf einer frischen Basis trägt der Administrator das Recht schon (W4-Saat-Katalog + 030200 « der Administrator hat
    //  jedes Recht ») ; in Prod kommen beide Zeilen hier neu. Neu ist also die Verwaltung, höchstens dazu der Administrator.
    const neu = jetzt.filter((k) => !vorherZeilen.includes(k));
    expect(neu, "nur das neue Recht kommt dazu").toContain("verwaltung|" + RECHT);
    expect(neu.every((k) => ["administrator|" + RECHT, "verwaltung|" + RECHT].includes(k))).toBe(true);
    expect(vorherZeilen.filter((k) => !jetzt.includes(k)), "kein Recht entzogen").toEqual([]);
  });
});

describe("③ die Tabelle entscheidet", () => {
  it("dem Teamleiter gegeben : er liest (er hält schreiben.dateien)", async () => {
    expect(await traeger("schreiben.dateien")).toContain("teamleiter");
    expect(await liest("teamleiter")).toBe(false);
    await db.query("insert into public.role_permissions (rolle, permission) values ('teamleiter', $1)", [RECHT]);
    try { expect(await liest("teamleiter")).toBe(true); }
    finally { await db.query("delete from public.role_permissions where rolle = 'teamleiter' and permission = $1", [RECHT]); }
  });
  it("ohne schreiben.dateien keine Lesung der dokumente, auch mit dem Recht", async () => {
    await db.query("insert into public.role_permissions (rolle, permission) values ('statistiker', $1)", [RECHT]);
    try {
      expect(await traeger("schreiben.dateien")).not.toContain("statistiker");
      expect(await liest("statistiker")).toBe(false);
    } finally { await db.query("delete from public.role_permissions where rolle = 'statistiker' and permission = $1", [RECHT]); }
  });
  it("die GF liest weiter über sonder.vollzugriff (bleibt), ohne das neue Recht", async () => {
    expect(await traeger(RECHT)).not.toContain("geschaeftsfuehrung");
    expect(await liest("geschaeftsfuehrung", "plan")).toBe(true);
  });
  it("der Verwaltung entzogen : sie liest nicht mehr", async () => {
    await db.query("delete from public.role_permissions where rolle = 'verwaltung' and permission = $1", [RECHT]);
    expect(await liest("verwaltung")).toBe(false);
  });
});

describe("④ keine Rollenbindung mehr", () => {
  it("papierkorb_darf_lesen fragt Rechte, nicht aktuelle_rollen()", async () => {
    const src = (await q("select prosrc from pg_proc where proname = 'papierkorb_darf_lesen'"))[0].prosrc;
    expect(src).not.toMatch(/aktuelle_rollen/);
    expect(src).toContain("authorize('sonder.papierkorb_lesen')");
    expect(src).toContain("authorize('sonder.vollzugriff')");
  });
});

describe("⑤ ein zweiter Lauf legt Entzogenes nicht wieder an", () => {
  it("nach dem Entzug (③) : Migration erneut → verwaltung bleibt ohne Recht", async () => {
    expect(await traeger(RECHT)).toEqual(["administrator"]);
    await db.exec(__anwenden(() => readFileSync(path.join(process.cwd(), "supabase", "migrations", MIGRATION), "utf8")));
    expect(await traeger(RECHT)).toEqual(["administrator"]);
    expect(await liest("verwaltung")).toBe(false);
  });
});
