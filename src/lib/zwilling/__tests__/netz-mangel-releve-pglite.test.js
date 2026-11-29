// ============================================================
//  NETZ — scripts/betrieb/netz-mangel-releve.sql (M3, bus d2fn, 29.11) : les Mangel au premier allumage, en NOMBRES.
//   ① les faits d'aujourd'hui (la fonction elle-même) et les propositions (ouvertes / décidées), par âge du protocole,
//      branche (Josan / texte libre), premier protocole du véhicule, art du précédent ;
//   ② une proposition dont le protocole a disparu se compte « ohne_protokolltag » ; clé Mangel éteinte : aucun fait ;
//   ③ READ ONLY ; rien ne change ; aucun id ni texte ne sort.
//  Monde de la matrice RLS (toutes les migrations). Jour de Berlin fixé au 01.12.2026. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const SQL = fs.readFileSync(path.join(process.cwd(), "scripts/betrieb/netz-mangel-releve.sql"), "utf8");
const T = (tag) => `${tag}T09:00:00.000Z`;
const fahrzeuge = ["fzA", "fzB", "fzC", "fzD", "fzE"].map((id) => ({ id, status: "verfuegbar" }));
const protokolle = [
  { id: "pA", fahrzeugId: "fzA", art: "rueckgabe", ts: T("2026-11-30"), maengel: "GEHEIM Kratzer" },                 // 1 j, premier, texte
  { id: "pB0", fahrzeugId: "fzB", art: "uebernahme", ts: T("2026-11-05"), maengel: "" },
  { id: "pB", fahrzeugId: "fzB", art: "rueckgabe", ts: T("2026-11-10"), maengel: "Beule hinten" },                  // 21 j, après une Übernahme
  { id: "pC", fahrzeugId: "fzC", art: "rueckgabe", ts: T("2026-11-20"),                                              // 11 j, Josan
    formular: { version: 1, zustand: { karosserie: "mangel" }, keineVorschaeden: false, schaedenDokumentiert: false } },
  { id: "pD", fahrzeugId: "fzD", art: "rueckgabe", ts: T("2026-10-15"), maengel: "Delle" },                          // 47 j : hors fenêtre
  { id: "pE0", fahrzeugId: "fzE", art: "rueckgabe", ts: T("2026-11-25"), maengel: "" },
  { id: "pE", fahrzeugId: "fzE", art: "rueckgabe", ts: T("2026-12-01"), maengel: "Riss Scheibe" },                  // aujourd'hui, après une Rückgabe
];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const spiel = async () => (await db.exec(SQL)).filter((r) => Array.isArray(r.fields) && r.fields.length);
const vorschlag = (pid, stand = "offen") => q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, draht_id, stufe, stand)
  values ('starten', 'fahrzeug_schaden', null, $1, 'ereignis:fuhrpark:rueckgabe_mangel', 'S97', 1, $2)`, [`fuhrpark:rueckgabe_mangel:${pid}`, stand]);
const schalten = (k) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(k)]);

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-01', false)");
  await schalten({ "tagesbericht:netz": "an", "tagesbericht:netz_rueckgabe_mangel": "an" });
  await q("insert into public.app_state (key, value) values ('state:fuhrpark', $1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ fahrzeuge, ereignisse: [], versicherungen: [], protokolle })]);
  for (const pid of ["pA", "pB", "pC", "pD", "pE", "pWEG"]) await vorschlag(pid);
  await vorschlag("pE0", "verworfen");   // une décision (une seule proposition par Anlass)
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · relevé Mangel au premier allumage (scripts/betrieb/netz-mangel-releve.sql)", () => {
  it("① faits et propositions : âge du protocole, branche, premier protocole, précédent", async () => {
    const [t] = await spiel();
    expect(t.fields.map((f) => f.name)).toEqual(["gruppe", "anzahl", "heute", "tage_1_7", "tage_8_14", "tage_15_30", "ueber_30",
      "ohne_protokolltag", "aelter_als_7", "josan_formular", "freitext", "erstes_protokoll", "vorher_uebernahme", "vorher_rueckgabe"]);
    const z = Object.fromEntries(t.rows.map((r) => [r.gruppe, r]));
    expect(Object.keys(z)).toEqual(["fakten_heute", "vorschlaege_offen", "vorschlaege_entschieden"]);
    // faits : pA (1 j), pB (21 j), pC (11 j), pE (0 j) — pD hors fenêtre
    expect(z.fakten_heute).toEqual({ gruppe: "fakten_heute", anzahl: 4, heute: 1, tage_1_7: 1, tage_8_14: 1, tage_15_30: 1, ueber_30: 0,
      ohne_protokolltag: 0, aelter_als_7: 2, josan_formular: 1, freitext: 3, erstes_protokoll: 2, vorher_uebernahme: 1, vorher_rueckgabe: 1 });
    // ouvertes : pA pB pC pD pE + pWEG (protocole absent)
    expect(z.vorschlaege_offen).toMatchObject({ anzahl: 6, heute: 1, tage_1_7: 1, tage_8_14: 1, tage_15_30: 1, ueber_30: 1, ohne_protokolltag: 1, aelter_als_7: 3 });
    expect(z.vorschlaege_entschieden).toMatchObject({ anzahl: 1, tage_1_7: 1, aelter_als_7: 0, erstes_protokoll: 1, freitext: 1 });
  });

  it("② clé Mangel éteinte : aucun fait (les propositions restent comptées)", async () => {
    await schalten({ "tagesbericht:netz_rueckgabe_mangel": "aus" });
    try {
      const z = Object.fromEntries((await spiel())[0].rows.map((r) => [r.gruppe, r]));
      expect(z.fakten_heute.anzahl).toBe(0);
      expect(z.vorschlaege_offen.anzahl).toBe(6);
    } finally { await schalten({ "tagesbericht:netz_rueckgabe_mangel": "an" }); }
  });

  it("③ READ ONLY ; rien ne change ; aucun id ni texte ne sort", async () => {
    const vorher = await q("select count(*)::int n from public.tagesbericht_netz_vorschlaege");
    const roh = JSON.stringify(await spiel());
    expect(await q("select count(*)::int n from public.tagesbericht_netz_vorschlaege")).toEqual(vorher);
    expect(roh).not.toMatch(/GEHEIM|Kratzer|Beule|Delle|Riss|"p[A-E]|fz[A-E]|pWEG/);
    const ohne = SQL.replace(/--.*$/gm, "").replace(/'(?:[^']|'')*'/g, "''");
    expect(ohne).toMatch(/^\s*begin transaction read only;/m);
    expect(ohne).not.toMatch(/\b(insert|update|delete|drop|alter|create|grant|revoke|commit|truncate)\b/i);
    expect(ohne).not.toMatch(/::date\b[^;]*maengel/);   // aucune copie de la règle du Mangel : la fonction elle-même
    await db.exec("begin transaction read only");
    await expect(db.exec("update public.tagesbericht_netz_vorschlaege set stand = stand")).rejects.toThrow(/read-only/i);
    await db.exec("rollback");
  });
});
