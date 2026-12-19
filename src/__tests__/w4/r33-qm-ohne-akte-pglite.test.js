// ============================================================
//  R3.3 · 27.10.2026 — Inhaber-Entscheid (Etappe 2, Punkt 1): QM verliert
//  `schreiben.akte` (Migration 20261029144000_r33_qm_ohne_akte.sql).
//
//  Der Beweis hat zwei Hälften:
//    ① der QM kann keine Akte mehr anlegen — Server (hat_recht), Katalog-
//       Standard und Code-Standard (roles.js) sagen dasselbe;
//    ② er behält, was der Inhaber ihm lässt: abzeichnen
//       (checkliste_abzeichnen), Freigabe (qm_freigabe), Abweichungen &
//       Maßnahmen (nichtkonformitaet, _massnahme, _melden), Audit-Mappe und
//       Nachfassen — und die anderen 14 Profile behalten `akte`.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll } from "vitest";
import { w4Datenbank, ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";
import { darfSchreiben, schreibRollen, ALLE_PROFILE } from "../../lib/roles.js";

const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000533${String(i).padStart(2, "0")}`;

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub, user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const recht = async (rolle, r) => (await als(rolle, uid(ROLLEN.indexOf(rolle)),
  () => q("select public.hat_recht($1) as a", [r])))[0].a;

beforeAll(async () => {
  db = await w4Datenbank();
  await supabaseTischrechte(db);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2)", [uid(i), `${r}.r33@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4)",
      [uid(i), `${r}.r33@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
}, 120000);

describe("R3.3 · QM ohne schreiben.akte", () => {
  it("① Server, Katalog und Code: der QM legt keine Akte mehr an", async () => {
    expect(await recht("qualitaetsmanagement", "schreiben.akte")).toBe(false);
    const k = (await q("select standard from public.rechte_katalog where recht = 'schreiben.akte'"))[0];
    expect(k.standard).not.toContain("qm");
    expect(darfSchreiben("akte", "qm", null)).toBe(false);
    expect(schreibRollen("akte", null).sort()).toEqual(ALLE_PROFILE.filter((p) => p !== "qm").sort());
  });

  it("② was der QM behält: abzeichnen, freigeben, Abweichungen & Maßnahmen, Audit-Mappe, Nachfassen", async () => {
    for (const r of ["schreiben.checkliste_abzeichnen", "schreiben.qm_freigabe", "schreiben.nichtkonformitaet",
      "schreiben.nichtkonformitaet_massnahme", "schreiben.nichtkonformitaet_melden",
      "schreiben.audit_mappe", "schreiben.nachfassen", "schreiben.dokumentation", "schreiben.koordination"]) {
      expect(await recht("qualitaetsmanagement", r), r).toBe(true);
      expect(darfSchreiben(r.slice(10), "qm", null), r).toBe(true);
    }
  });

  it("③ die anderen Profile behalten akte", async () => {
    for (const r of ["administrator", "teamleiter", "einsatzleiter", "projektmanager", "lohn"]) {
      expect(await recht(r, "schreiben.akte"), r).toBe(true);
    }
  });

  it("④ rejouable: die Migration ein zweites Mal ändert nichts", async () => {
    const vorher = await q("select rolle::text, permission from public.role_permissions order by 1, 2");
    const fs = await import("node:fs");
    await db.exec(__anwenden(() => fs.readFileSync("supabase/migrations/20261029144000_r33_qm_ohne_akte.sql", "utf8")));
    expect(await q("select rolle::text, permission from public.role_permissions order by 1, 2")).toEqual(vorher);
  });
});
