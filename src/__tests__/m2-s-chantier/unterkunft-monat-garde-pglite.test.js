// ============================================================
//  M2.s-chantier (11.11.2026) — S-CHANTIER-08 (uk-08) : migration 20261111421600,
//  interrupteur read_from["unterkunft:monat_garde"] (AUS). Le mois clos est gardé
//  par le serveur pour les Zahlungen et Entscheidungen du logement (argent et
//  dates seulement). Deux mondes : SANS (avant) et AVEC. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES } from "../droits-fuites/_basis.js";

const MIG = "20261111421600_s_chantier_unterkunft_monat_garde_schalter.sql";
const ZK = "state:unterkunft_zahlungen", EK = "state:unterkunft_entscheidungen";
const Z = (o) => ({ id: "z-okt", unterkunftId: "u1", vertragId: "v1", monat: "2026-10", betragSoll: 500, betragIst: 0, status: "", ...o });
const E = (o) => ({ id: "e-okt", mitarbeiterId: "bert-b", baustelle: "BS1", von: "2026-10-01", bis: "2026-10-31", wahl: "tankgeld", betrag: 150, ...o });
let alt, neu;

async function decor(db) {
  await db.query("insert into public.app_state (key, value, version) values ('state:monatsabschluss', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ "2026-10": { status: "geschlossen", geschlossenAm: "2026-11-03T08:00:00.000Z", von: "Erfunden" } })]);
}
/** Écrit `wert` sous `key` dans la session de `wer`, partant de `start` (transaction annulée) : "ok" ou SQLSTATE. */
async function schreibe(db, wer, key, start, wert) {
  await db.exec("begin");
  try {
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [key, JSON.stringify(start)]);
    return await als(db, wer, async () => {
      await db.exec("savepoint s");
      try { await db.query("update public.app_state set value = $1, version = 2 where key = $2 and version = 1", [JSON.stringify(wert), key]); return "ok"; }
      catch (e) { await db.exec("rollback to savepoint s"); return e.code; }
    });
  } finally { await db.exec("rollback"); }
}
const schalter = (db, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"unterkunft:monat_garde": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"unterkunft:monat_garde": "an"}'::jsonb`
  : "update public.app_config set value = value - 'unterkunft:monat_garde' where key = 'read_from'");
const FAELLE = {
  "Entscheidung Oktober : Betrag 150 → 999": [EK, { entscheidungen: [E()] }, { entscheidungen: [E({ betrag: 999 })] }],
  "Entscheidung Oktober : entfernt": [EK, { entscheidungen: [E()] }, { entscheidungen: [] }],
  "Entscheidung Oktober : neu": [EK, { entscheidungen: [] }, { entscheidungen: [E()] }],
  "Entscheidung Oktober : zurückgenommen": [EK, { entscheidungen: [E()] }, { entscheidungen: [E({ zurueckgenommen: true })] }],
  "Entscheidung November : Betrag": [EK, { entscheidungen: [E({ id: "e-nov", von: "2026-11-02" })] }, { entscheidungen: [E({ id: "e-nov", von: "2026-11-02", betrag: 999 })] }],
  "Entscheidung Oktober : nur Notiz": [EK, { entscheidungen: [E()] }, { entscheidungen: [E({ notiz: "Rückruf" })] }],
  "Zahlung Oktober : betragIst 0 → 500": [ZK, { zahlungen: [Z()] }, { zahlungen: [Z({ betragIst: 500 })] }],
  "Zahlung Oktober : nach November verschoben": [ZK, { zahlungen: [Z()] }, { zahlungen: [Z({ monat: "2026-11" })] }],
  "Zahlung Oktober : gelöscht": [ZK, { zahlungen: [Z()] }, { zahlungen: [] }],
  "Zahlung Oktober : In Klärung": [ZK, { zahlungen: [Z()] }, { zahlungen: [Z({ status: "In Klärung" })] }],
  "Zahlung November : neu": [ZK, { zahlungen: [Z()] }, { zahlungen: [Z(), Z({ id: "z-nov", monat: "2026-11" })] }],
};
const ERWARTET_AN = {
  "Entscheidung Oktober : Betrag 150 → 999": "42501", "Entscheidung Oktober : entfernt": "42501", "Entscheidung Oktober : neu": "42501",
  "Entscheidung Oktober : zurückgenommen": "42501", "Entscheidung November : Betrag": "ok", "Entscheidung Oktober : nur Notiz": "ok",
  "Zahlung Oktober : betragIst 0 → 500": "42501", "Zahlung Oktober : nach November verschoben": "42501", "Zahlung Oktober : gelöscht": "42501",
  "Zahlung Oktober : In Klärung": "ok", "Zahlung November : neu": "ok",
};
async function matrix(db, wer) { const o = {}; for (const [k, [key, a, b]] of Object.entries(FAELLE)) o[k] = await schreibe(db, wer, key, a, b); return o; }

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG] });
  neu = await basisAufbauen();
  await decor(alt); await decor(neu);
}, 240000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("S-CHANTIER-08 · mois clos du logement : garde serveur (interrupteur AUS)", () => {
  it("AVANT (monde SANS 421600) : constat — lnb réécrit le montant d'une Entscheidung d'octobre (clos)", async () => {
    expect((await matrix(alt, "lnb"))["Entscheidung Oktober : Betrag 150 → 999"]).toBe("ok");
  });
  it("AUS (défaut) : identique à aujourd'hui, 16 rôles × 11 cas", async () => {
    for (const w of [...DROLES, "ma"]) expect(await matrix(neu, w), w).toEqual(await matrix(alt, w));
  });
  it("AN : argent et dates d'un mois clos refusés (42501) ; « In Klärung », notes et mois ouverts passent — pour les 6 écrivains", async () => {
    await schalter(neu, true);
    try {
      for (const w of ["master", "chefin", "einsatzleiter", "unterkunft", "verwaltung", "lnb"]) expect(await matrix(neu, w), w).toEqual(ERWARTET_AN);
    } finally { await schalter(neu, false); }
  });
  it("AN : qui ne peut pas écrire la clé reste refusé comme avant (même code qu'AUS)", async () => {
    await schalter(neu, true);
    let an; try { an = await matrix(neu, "lohn"); } finally { await schalter(neu, false); }
    const aus = await matrix(neu, "lohn");
    for (const k of Object.keys(FAELLE)) if (aus[k] !== "ok") expect(an[k], k).toBe(aus[k]);
  });
  it("AN : une écriture serveur (sans claims) passe", async () => {
    await schalter(neu, true);
    try {
      await neu.exec("begin");
      try {
        await neu.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [EK, JSON.stringify({ entscheidungen: [E()] })]);
        await neu.query("update public.app_state set value = $1 where key = $2", [JSON.stringify({ entscheidungen: [E({ betrag: 1 })] }), EK]);
      } finally { await neu.exec("rollback"); }
    } finally { await schalter(neu, false); }
  });
  it("la migration se rejoue, la fonction de garde n'est pas exécutable par un compte", async () => {
    const fs = await import("node:fs"); const path = await import("node:path");
    const SQL = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
    await neu.exec("begin");
    try { await neu.exec(SQL); await neu.exec(SQL); } finally { await neu.exec("rollback"); }
    expect((await neu.query("select count(*)::int n from pg_trigger where tgname = 'trg_17_unterkunft_monat_garde'")).rows[0].n).toBe(1);
    expect((await neu.query("select has_function_privilege('authenticated', 'public.unterkunft_monat_garde()', 'execute') x")).rows[0].x).toBe(false);
  });
});
