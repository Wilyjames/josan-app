// ============================================================
//  r34 · CHECKLISTE ABZEICHNEN — Einsatzleitung und Lagerist zeichnen ab.
//
//  Wortlaut, Note 29 (docs/ANFORDERUNGEN-WORTLAUT.md Z. 5221) : « chaque point
//  de la Baustellen-Checkliste se coche PAR LA PERSONNE QUI A CONTRÔLÉ … les
//  emplacements sont Einsatzleitung, Sicherungsaufsicht et Lagerist ».
//  20261028030900 (A14) gab das Recht nur projekte + QM. Inhaber 27.10.2026
//  (« Oui, les deux ») : + einsatzleiter und materialwirtschaft, ohne Menü,
//  im Rechte-Schirm einstellbar. Die Sicherungsaufsicht ist eine Funktion,
//  kein Profil, und bleibt außerhalb von role_permissions.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import { w4Datenbank } from "../../../../scripts/w4/rollen-tabelle.mjs";
import { rechteKatalog } from "../../../lib/rechteKatalog.js";
import { MODUL_KARTE } from "../../../lib/rechteModulKarte.js";
import { darfSchreiben } from "../../../lib/roles.js";

const RECHT = "schreiben.checkliste_abzeichnen";
const MIG = "supabase/migrations/20261029170000_r34_checkliste_abzeichnen_vor_ort.sql";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
beforeAll(async () => { db = await w4Datenbank(); }, 120000);

describe("r34 · Checkliste abzeichnen vor Ort", () => {
  it("role_permissions: Einsatzleitung und Lagerist tragen das Recht, Mitarbeiter/Lohn/Kraftstoff nicht", async () => {
    const r = (await q("select rolle::text as r from public.role_permissions where permission = $1 order by 1", [RECHT])).map((x) => x.r);
    expect(r).toContain("einsatzleiter");
    expect(r).toContain("materialwirtschaft");
    expect(r).toContain("qualitaetsmanagement");
    for (const nein of ["mitarbeiter", "lohn", "kraftstoff"]) expect(r).not.toContain(nein);
  });

  it("rechte_katalog.standard und die Bereich-Standards nennen beide genau einmal", async () => {
    const [k] = await q("select standard from public.rechte_katalog where recht = $1", [RECHT]);
    expect(k.standard.filter((d) => d === "einsatzleiter")).toHaveLength(1);
    expect(k.standard.filter((d) => d === "material")).toHaveLength(1);
    const b = (await q("select drole from public.app_state_bereich_standard where bereich = 'checkliste_abzeichnen' order by 1")).map((x) => x.drole);
    expect(b).toContain("einsatzleiter");
    expect(b).toContain("material");
  });

  it("rejouable: ein zweites Einspielen ändert keine Zeile", async () => {
    const vorher = await q("select count(*)::int as n from public.role_permissions");
    const [k1] = await q("select standard from public.rechte_katalog where recht = $1", [RECHT]);
    await db.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));
    expect(await q("select count(*)::int as n from public.role_permissions")).toEqual(vorher);
    const [k2] = await q("select standard from public.rechte_katalog where recht = $1", [RECHT]);
    expect(k2.standard).toEqual(k1.standard);
  });

  it("Code: Katalog-Standard wie der Server, kein Menü gekoppelt, die Pforte lässt beide durch", () => {
    const e = rechteKatalog().find((x) => x.recht === RECHT);
    expect(e.standard).toEqual(expect.arrayContaining(["einsatzleiter", "material", "qm"]));
    for (const m of Object.values(MODUL_KARTE)) expect(m.liest || []).not.toContain(RECHT);
    expect(darfSchreiben("checkliste_abzeichnen", "einsatzleiter")).toBe(true);
    expect(darfSchreiben("checkliste_abzeichnen", "material")).toBe(true);
    expect(darfSchreiben("checkliste_abzeichnen", "mitarbeiter")).toBe(false);
    expect(darfSchreiben("checkliste_abzeichnen", "kraftstoff")).toBe(false);
  });
});
