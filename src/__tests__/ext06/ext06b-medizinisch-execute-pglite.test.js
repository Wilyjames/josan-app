// ============================================================
//  EXT-06 · 28.10.2026 — Nachzug 3.5 (Koordinator #20 09:50Z ; RETEST
//  DB-Prüfung 3.5 B1, PR #19) : migration 20261030060100_ext06_medizinisch_kein_execute.sql.
//
//  app_state_verwaltung_medizinisch(text) et app_state_akte_medizinisch(text)
//  rendent les ids des documents médicaux d'une clé. Exécutables par
//  `authenticated`, elles se lisaient en direct (/rest/v1/rpc). Leur seul
//  appelant, app_state_eigen_ohne, est SECURITY DEFINER.
//   ① `authenticated` ne peut plus les appeler (42501) ;
//   ② ce que chaque profil (seize) LIT de state:verwaltung et de
//      state:personalakte est identique avec et sans la migration — et la
//      santé y reste masquée ;
//   ③ ROUGE sans la migration : l'appel direct rend les ids médicaux.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { setzen, U } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE } from "../w4/_r32.js";

const MIGRATION = "20261030060100_ext06_medizinisch_kein_execute.sql";
const SECHZEHN = [...PROFILE, "anna"];
const WERTE = {
  "state:verwaltung": {
    maDokumente: [
      { id: "d-fs", mitarbeiterId: "anna-a", typId: "t-fs", ablaufAm: "2027-01-01", dateiId: "file-fs", fname: "FS.pdf", notiz: "Notiz", pruefung: { status: "ok" } },
      { id: "d-med", mitarbeiterId: "bert-b", typId: "t-med", ablaufAm: "2027-02-01", dateiId: "file-med", fname: "G41_Bert.pdf", notiz: "Befund", pruefung: { status: "ok" } }],
    dokumentTypen: [{ id: "t-fs", name: "Führerschein", kategorie: "fahrerlaubnis" }, { id: "t-med", name: "G41", kategorie: "medizinisch" }],
    medizinischZugriffe: [{ id: "mz1", maId: "bert-b" }],
  },
  "state:personalakte": {
    dokumente: { "d-fs": { dateiId: "file-fs", fname: "FS.pdf", notiz: "ok" }, "d-med": { dateiId: "file-med", fname: "G41_Bert.pdf", notiz: "Befund" } },
    medizinischZugriffe: [{ id: "mz1", dokumentId: "d-med", mitarbeiterId: "bert-b", akteur: "Verwaltung", ts: "2026-10-01T08:00:00Z" }],
  },
};

async function als(db, wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
/** Ce que le profil voit : la ligne, sinon sa part (comme supabase.js). */
const sicht = (db, wer, key) => als(db, wer, async () => {
  const z = (await db.query("select value from public.app_state where key = $1", [key])).rows;
  if (z.length) return { ganz: true, wert: JSON.parse(z[0].value) };
  const e = (await db.query("select public.app_state_eigen_lesen($1) e", [key])).rows[0].e;
  return { ganz: false, wert: e && e.value != null ? JSON.parse(e.value) : null };
});
const rufen = (db, wer, fn) => als(db, wer, async () => {
  try { return { ok: true, ids: (await db.query(`select public.${fn}($1) r`, [fn.includes("akte") ? "state:personalakte" : "state:verwaltung"])).rows[0].r }; }
  catch (e) { return { ok: false, code: e.code }; }
});
const FN = ["app_state_verwaltung_medizinisch", "app_state_akte_medizinisch"];

let neu, alt;
const SICHT = { neu: {}, alt: {} };
beforeAll(async () => {
  neu = await r32Base();
  alt = await r32Base({ ohne: [MIGRATION] });
  for (const [tag, db] of [["neu", neu], ["alt", alt]]) {
    for (const [k, v] of Object.entries(WERTE)) await setzen(db, k, v);
    for (const p of SECHZEHN) {
      SICHT[tag][p] = {};
      for (const k of Object.keys(WERTE)) SICHT[tag][p][k] = await sicht(db, p, k);
    }
  }
}, 600000);
afterAll(async () => { if (neu) await neu.close(); if (alt) await alt.close(); });

describe("① authenticated n'appelle plus les deux fonctions", () => {
  it("seize profils × deux fonctions → 42501", async () => {
    for (const fn of FN) for (const p of SECHZEHN) expect(await rufen(neu, p, fn), `${fn} · ${p}`).toEqual({ ok: false, code: "42501" });
  });
  it("le droit EXECUTE n'appartient plus à authenticated (service_role le garde)", async () => {
    for (const fn of FN) {
      const r = (await neu.query(`select has_function_privilege('authenticated', 'public.${fn}(text)', 'execute') a,
        has_function_privilege('service_role', 'public.${fn}(text)', 'execute') s`)).rows[0];
      expect(r, fn).toEqual({ a: false, s: true });
    }
  });
});

describe("② app_state_eigen_ohne projette exactement comme avant", () => {
  it("chaque profil lit la même chose de state:verwaltung et state:personalakte, avec et sans la migration", () => {
    expect(SICHT.neu).toEqual(SICHT.alt);
  });
  it("et la santé y reste masquée là où une part est servie (la comparaison mesure quelque chose)", () => {
    const parts = SECHZEHN.flatMap((p) => Object.keys(WERTE).map((k) => [p, k, SICHT.neu[p][k]])).filter(([, , s]) => !s.ganz && s.wert);
    expect(parts.length).toBeGreaterThan(0);
    for (const [p, k, s] of parts) {
      expect(JSON.stringify(s.wert), `${p} · ${k}`).not.toContain("G41_Bert.pdf");
      expect(JSON.stringify(s.wert), `${p} · ${k}`).not.toContain("Befund");
    }
  });
});

describe("③ ROUGE sans la migration", () => {
  it("l'appel direct rendait les ids médicaux à un profil quelconque", async () => {
    expect(await rufen(alt, "fuhrpark", "app_state_verwaltung_medizinisch")).toMatchObject({ ok: true, ids: ["d-med"] });
    expect(await rufen(alt, "fuhrpark", "app_state_akte_medizinisch")).toMatchObject({ ok: true, ids: ["d-med"] });
  });
});

describe("rejouable", () => {
  it("rejouer la migration ne change rien", async () => {
    await neu.exec(__anwenden(() => fs.readFileSync(`supabase/migrations/${MIGRATION}`, "utf8")));
    for (const fn of FN) expect((await neu.query(`select has_function_privilege('authenticated', 'public.${fn}(text)', 'execute') a`)).rows[0].a).toBe(false);
  });
});
