// ============================================================
//  ZERO-LOHN-EXPORTE 11.11.2026 — BUSINESS-AUDIT-20261104 E7/E9 #17
//  (docs/AUDIT-1111/lohn.md n°77 : « lohn_exporte.art sans CHECK »).
//
//  CONSTAT : la fiche est PÉRIMÉE. Le CHECK existe déjà sur la chaîne :
//  `lohn_exporte_art_liste` posé NOT VALID par 20261105090000_audit_e9_status_check_4
//  puis VALIDÉ par 20261105090200_audit_e9_validate (et présent, validé, dans
//  supabase/baseline/manifest-produktion.json). Aucune migration neuve : un second
//  CHECK identique serait un doublon.
//
//  La preuve, sur la chaîne COMPLÈTE des migrations :
//   ① une seule contrainte sur `art`, validée, liste = csv/datev/gesamt/pdf/excel (+ NULL) ;
//   ② chaque art écrite par le code (exportSpur, LohnBereich.jsx) passe, en direct
//     et par l'écrivain réel de la table (reprise_lohn_buero_aus_kv) nourri par la
//     pièce que fabrique le client (lohnExportEintrag) ;
//   ③ une art inconnue est refusée 23514 ;
//   ④ RÉSERVE documentée : une pièce KV portant art '' (non produite par le code
//     d'aujourd'hui) fait tomber toute la reprise (INSERT … SELECT unique).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { lohnExportEintrag } from "../../modules/dateien/lohnexport.js";

const ROOT = process.cwd();
const ARTEN = ["csv", "datev", "gesamt", "pdf", "excel"];
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const fehler = (p) => p.then(() => null, (e) => ({ code: e.code, message: String(e.message || e) }));
let nr = 0;
const id = () => `zle-${++nr}`;
const direkt = (art) => db.query(
  `insert into public.lohn_exporte (schluessel, typ, art, source_key) values ($1, 'CSV', $2, $3)`, [id(), art, id()]);

/** Les arts que le client écrit : les littéraux d'exportSpur(…) dans LohnBereich.jsx. */
function artenImCode() {
  const s = fs.readFileSync(path.join(ROOT, "src/modules/lohn/components/LohnBereich.jsx"), "utf8");
  return [...new Set([...s.matchAll(/exportSpur\("([^"]*)"/g)].map((m) => m[1]))].sort();
}

/** Les pièces que le client déposerait, une par geste d'exportSpur. */
// Un mois par pièce : l'index unique partiel (une pièce « aktuell » par
// schluessel = mois|typ|homme) ne doit pas mêler sa voix à celle du CHECK.
const REFS = [
  ["csv", { modul: "Lohn-Monat", monat: "2025-01", datei: "Lohn_2025-01.csv" }],
  ["datev", { modul: "Lohn-Monat", monat: "2025-02", datei: "DATEV_2025-02.csv" }],
  ["gesamt", { modul: "Lohn-Monat", monat: "2025-03", datei: "Gesamt_2025-03.csv" }],
  ["pdf", { modul: "Lohn-Monat", monat: "2025-04", datei: "Lohn_2025-04.pdf" }],
  ["excel", { modul: "Lohn-Monat", monat: "2025-05", datei: "Lohn_2025-05.xlsx" }],
  ["csv", { modul: "Mitarbeiter-Verlauf", mitarbeiter: "Erika Beispiel", zeitraum: "2025-06" }],
  ["pdf", { modul: "Nachweis-Vorlage", mitarbeiter: "Erika Beispiel", monate: "2025-07" }],
  ["pdf", { modul: "Mitarbeiter-Verlauf (Uebersicht)", mitarbeiter: "Max Muster", zeitraum: "2025-08" }],
];

async function reprise(prefix, items) {
  await db.query(`insert into public.app_state (key, value) values ($1, $2::jsonb)
                    on conflict (key) do update set value = excluded.value`,
    [prefix + "state:lohnexporte", JSON.stringify({ items })]);
  return q(`select uebernommen from public.reprise_lohn_buero_aus_kv($1) where tabelle = 'lohn_exporte'`, [prefix]);
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("① le CHECK existe déjà (E9), validé, une seule fois", () => {
  it("lohn_exporte_art_liste : seul CHECK portant sur art, convalidated", async () => {
    const r = await q(`select conname, convalidated, pg_get_constraintdef(oid) d from pg_constraint
                        where conrelid = 'public.lohn_exporte'::regclass and contype = 'c' and pg_get_constraintdef(oid) ~ '\\mart\\M'`);
    expect(r.map((x) => x.conname)).toEqual(["lohn_exporte_art_liste"]);
    expect(r[0].convalidated).toBe(true);
    for (const a of ARTEN) expect(r[0].d).toContain(`'${a}'::text`);
    expect(r[0].d).toMatch(/art IS NULL/);
  });
  it("la liste = les arts d'exportSpur (aucun autre écrivain client d'art)", () => {
    expect(artenImCode()).toEqual([...ARTEN].sort());
  });
});

describe("② chaque art écrite par le code passe", () => {
  it("en direct, et NULL", async () => {
    for (const a of [...ARTEN, null]) expect(await fehler(direkt(a)), String(a)).toBeNull();
  });
  it("par l'écrivain réel : reprise_lohn_buero_aus_kv ← lohnExportEintrag (client)", async () => {
    const items = REFS.map(([art, ref], i) => ({ ...lohnExportEintrag(art, ref, null), id: `zle-r${i}`, ts: "2026-11-01T10:00:00Z" }));
    for (const it of items) expect(ARTEN).toContain(it.art);
    // RÉÉCRITURE DÉCLARÉE (M2, 12.11, avec m2/fix-lohnexport-typ-1111) : l'ancienne
    // version figeait le défaut (exportTyp('gesamt') = 'GESAMT', hors
    // lohn_exporte_typ, écarté par le filtre de typ de la reprise l.710-711).
    // Avec le fix client, « gesamt » est un CSV : la reprise prend les 8 pièces.
    expect(items.find((x) => x.art === "gesamt").typ).toBe("CSV");
    const r = await reprise("zle1:", items);
    expect(Number(r[0].uebernommen)).toBe(items.length);
    const arten = await q(`select art, count(*)::int n from public.lohn_exporte where source_key like 'zle1:%' group by 1 order by 1`);
    expect(arten.map((x) => x.art)).toEqual(["csv", "datev", "excel", "gesamt", "pdf"]);
    // rejeu : rien de neuf, rien ne tombe
    expect(Number((await reprise("zle1:", items))[0].uebernommen)).toBe(0);
  });
});

describe("③ une art inconnue est refusée", () => {
  it("23514", async () => {
    for (const a of ["lohnjournal", "DATEV", ""]) {
      const e = await fehler(direkt(a));
      expect(e && e.code, a).toBe("23514");
      expect(e.message).toMatch(/lohn_exporte_art_liste/);
    }
  });
});

describe("④ réserve : pièce KV à art vide", () => {
  it("fait tomber la reprise entière (23514) — non produite par le code d'aujourd'hui", async () => {
    const bon = { ...lohnExportEintrag("csv", { modul: "Lohn-Monat", monat: "2025-10" }), id: "zle-v1" };
    const leer = { ...lohnExportEintrag("csv", { modul: "Lohn-Monat", monat: "2025-11" }), art: "", id: "zle-v2" };
    const e = await fehler(reprise("zle2:", [bon, leer]));
    expect(e && e.code).toBe("23514");
    expect(await q(`select 1 from public.lohn_exporte where source_key like 'zle2:%'`)).toHaveLength(0);
  });
});
