// ============================================================
//  QCM R1-NACHZUG · 30.10.2026 (K1-R1-NACHZUG) — C3 b, der Verlauf.
//  Inhaber : « L'EL voit heures et totaux par chantier, pas le salaire de
//  chaque personne (⚠ retrait) ». Rest aus R1B (RENDU #43 6533894035,
//  « Offen ») : das Verlauf-Ereignis `buero_kondition` trägt das Fixgehalt
//  einer genannten Person in vorher/nachher.
//   ① die EL sieht das Ereignis (wer, wann, über wen, Modus, Stunden),
//     aber ohne Fixgehalt ("—", null bleibt null) — auch `…_entfernt` ;
//   ② Lohn, GF und Administrator sehen es mit dem Betrag, wie vorher ;
//   ③ andere Ereignisse bleiben unberührt (auch ohne aktion) ;
//   ④ Projektion, kein Entzug : keine Zeile von role_permissions ändert sich,
//     die EL behält verlauf.alle_lesen und bekommt kein lohn.betraege_lesen ;
//     die Server-Maske hat die Form der Bildschirm-Maske (gehaltMaskieren).
//  G40 (le propriétaire 09.11.2026, 20261109110000) REMPLACE ① et ③ : « l'Einsatzleitung
//  ne voit en aucun cas les salaires ». L'EL perd lohn.select : la page du Verlauf
//  de la paie ne lui montre plus RIEN (ni l'événement buero_kondition masqué, ni
//  lohn_freigabe, qui portait encore un fixgehalt 1111 en clair). ① l'exige ;
//  ③ vérifie à Lohn que les autres événements restent intacts ; ④ compare la
//  maske du serveur à celle de l'écran directement (la page EL est vide).
//  ROT OHNE DIE MIGRATION (QCM_R1N_C3_OHNE=1) : ④. ROT OHNE G40 : ①. ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";
import { gehaltMaskieren } from "../../modules/verlauf/lohnMaske.js";

const MIGRATION = "20261031138300_qcm_c3_verlauf_ohne_fixgehalt.sql";
const OHNE = process.env.QCM_R1N_C3_OHNE === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000c3d${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));

const EV = [
  { id: "r1n-kond", ts: "2026-10-20T09:00:00.000Z", domaene: "lohn", aktion: "buero_kondition", akteur: "Lohnbüro", ref: "m-erika",
    vorher: JSON.stringify({ modus: "stunden", fixgehalt: null }), nachher: JSON.stringify({ modus: "fix", fixgehalt: 3210 }),
    details: { stundenTag: 8, stundenWoche: 40, stundenMonat: 160 } },
  { id: "r1n-entf", ts: "2026-10-21T09:00:00.000Z", domaene: "lohn", aktion: "buero_kondition_entfernt", akteur: "Lohnbüro", ref: "m-erika",
    grund: "Austritt", vorher: JSON.stringify({ modus: "fix", fixgehalt: 3210 }), nachher: null },
  { id: "r1n-ander", ts: "2026-10-22T09:00:00.000Z", domaene: "lohn", aktion: "lohn_freigabe", akteur: "Lohnbüro", ref: "m-otto",
    vorher: JSON.stringify({ fixgehalt: 1111 }), nachher: "freigegeben" },
];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const seite = (rolle) => als(rolle, async () => Object.fromEntries(
  (await q("select id, aktion, akteur, ref, vorher, nachher, grund, details from public.verlauf_seite(p_domaene => 'lohn') where id like 'r1n-%'"))
    .map((z) => [z.id, z])));
const hat = async (rolle, recht) => (await q("select 1 from public.role_permissions where rolle = $1 and permission = $2", [rolle, recht])).length === 1;

let rpVorher;
beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.qcmr1n@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.qcmr1n@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  await als("lohn", () => q("select public.verlauf_anhaengen($1::jsonb)", [JSON.stringify(EV)]));
  rpVorher = (await q("select string_agg(rolle::text || ':' || permission, ',' order by rolle::text, permission) s from public.role_permissions"))[0].s;
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("QCM R1-NACHZUG · C3 b · der Verlauf ohne Fixgehalt für die EL", () => {
  it("① G40 : la page du Verlauf de la paie ne montre RIEN à l'EL (ni montant masqué, ni autre événement)", async () => {
    const s = await seite("einsatzleiter");
    expect(Object.keys(s), "G40 : l'EL ne voit aucun événement de paie").toEqual([]);
    expect(await hat("einsatzleiter", "lohn.select"), "G40 : lohn.select retiré").toBe(false);
  }, 120000);

  it("② Lohn, GF und Administrator sehen den Betrag wie vorher", async () => {
    for (const r of ["lohn", "geschaeftsfuehrung", "administrator"]) {
      const s = await seite(r);
      expect(JSON.parse(s["r1n-kond"].nachher), r).toEqual({ modus: "fix", fixgehalt: 3210 });
      expect(JSON.parse(s["r1n-entf"].vorher), r).toEqual({ modus: "fix", fixgehalt: 3210 });
    }
  }, 120000);

  it("③ andere Ereignisse bleiben unberührt (bei Lohn ; die EL sieht seit G40 keine)", async () => {
    const s = await seite("lohn");
    expect(s["r1n-ander"].vorher).toBe(JSON.stringify({ fixgehalt: 1111 }));
    expect(s["r1n-ander"].nachher).toBe("freigegeben");
  }, 120000);

  it("④ Projektion, kein Entzug ; die Server-Maske hat die Form der Bildschirm-Maske", async () => {
    expect(await hat("einsatzleiter", "verlauf.alle_lesen")).toBe(true);
    expect(await hat("einsatzleiter", "lohn.betraege_lesen")).toBe(false);
    const rpNachher = (await q("select string_agg(rolle::text || ':' || permission, ',' order by rolle::text, permission) s from public.role_permissions"))[0].s;
    expect(rpNachher).toBe(rpVorher);
    const fn = await q("select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'verlauf_ohne_fixgehalt'");
    expect(fn.length, "die Maske des Servers existiert").toBe(1);
    const authExec = (await q("select has_function_privilege('authenticated', 'public.verlauf_ohne_fixgehalt(text)', 'execute') x"))[0].x;
    expect(authExec, "interne Hilfsfunktion").toBe(false);
    const bildschirm = gehaltMaskieren({ aktion: "buero_kondition", vorher: EV[0].vorher, nachher: EV[0].nachher }, "einsatzleiter");
    const maske = async (x) => (await q("select public.verlauf_ohne_fixgehalt($1) r", [x]))[0].r;
    expect(JSON.parse(await maske(EV[0].nachher))).toEqual(JSON.parse(bildschirm.nachher));
    expect(JSON.parse(await maske(EV[0].vorher))).toEqual(JSON.parse(bildschirm.vorher));
    for (const [ein, aus] of [[null, null], ["kein json", "—"], ["5", "—"], ["[1]", "[1]"], ['{"modus":"x"}', '{"modus":"x"}']])
      expect((await q("select public.verlauf_ohne_fixgehalt($1) r", [ein]))[0].r, String(ein)).toBe(aus);
  }, 120000);
});
