// ============================================================
//  LOT L · 17 (11.11.2026) — P085-3 : au démarrage, la porte groupée livrait
//  à Materialwirtschaft (et aux autres profils sans vue Anträge) la liste
//  ENTIÈRE des demandes, « detail » compris (motifs Urlaub / Tausch) :
//  antraege.daten_lesen est semé à tous les rôles. 20261111111970 : ce droit ne
//  compte qu'avec schreiben.antraege (les six profils de la vue) —
//  derrière l'interrupteur read_from.antraege_daten_nur_ansicht (AUS par défaut).
//  Droits de PRODUCTION. `LOTL_OHNE=1` : sans la migration, ② est rouge.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIGRATION = "20261111111970_lot_l_antraege_daten_nur_mit_ansicht.sql";
const OHNE = process.env.LOTL_OHNE === "1";
const KEY = "state:antraege";
const uid = (i) => `00000000-0000-4000-8000-0000085111${String(i).padStart(2, "0")}`;
const OHNE_ANSICHT = ["material", "kraftstoff", "fuhrpark", "statistiker", "qm", "projektmanager", "unterkunft", "fahrgemeinschaft"];
// 20261111428500 : le LN-Management écrit des absences (Zeiterfassung, schreiben.zeitbefund) — il garde en EIN la lecture d'AUS.
const ZEITBEFUND = ["lnb"];
const MIT_ANSICHT = ["master", "chefin", "teamleiter", "einsatzleiter", "verwaltung", "lohn"];
const KONTEN = Object.fromEntries([...OHNE_ANSICHT, ...MIT_ANSICHT, ...ZEITBEFUND].map((d, i) => [d, { sub: uid(i + 1), drole: d }]));
const ANTRAEGE = [
  { id: "a-1", name: "Dora Probe", maId: "m-1", typ: "urlaub", art: "Urlaub", von: "2026-11-16", bis: "2026-11-20", status: "offen", detail: "Familienfeier in Musterstadt", grund: "privat" },
  { id: "a-2", name: "Emil Beispiel", maId: "m-2", typ: "tausch", art: "Schicht-Tausch", von: "2026-11-18", bis: "2026-11-18", status: "offen", detail: "Tausch mit Dora wegen Arzttermin" },
];
const REDUIT = ["art", "bis", "id", "maId", "name", "status", "typ", "von"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
/** La porte groupée du démarrage, sous la session du compte. */
async function liest(konto) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: konto.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try {
    const z = await q("select value from public.app_state where key = $1", [KEY]);
    if (z.length) return JSON.parse(z[0].value);
    const [{ r }] = await q("select public.app_state_eigen_viele_lesen(array[$1]::text[]) r", [KEY]);
    const e = r && r[KEY];
    return e && e.value != null ? JSON.parse(e.value) : null;
  } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const schalter = (an) => db.query(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"antraege_daten_nur_ansicht": "ein"}') on conflict (key) do update set value = public.app_config.value || excluded.value`
  : "update public.app_config set value = value - 'antraege_daten_nur_ansicht' where key = 'read_from'");
const bild = async (liste) => Object.fromEntries(await Promise.all(liste.map(async (d) => [d, JSON.stringify(await liest(KONTEN[d]))])));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!(OHNE && f === MIGRATION)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await q("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
  for (const [name, k] of Object.entries(KONTEN)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${name}@p085.test`]);
    await q("insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, 'disposition', $3, true)", [k.sub, `${name}@p085.test`, k.drole]);
  }
  await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [KEY, JSON.stringify(ANTRAEGE)]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("lot L 17 · state:antraege — les motifs seulement pour qui a la vue Anträge", () => {
  let vorher;
  it("① interrupteur AUS (défaut) : comme avant — Materialwirtschaft reçoit les motifs", async () => {
    vorher = await bild([...OHNE_ANSICHT, ...MIT_ANSICHT, ...ZEITBEFUND]);
    const w = await liest(KONTEN.material);
    expect(w.map((a) => a.detail)).toEqual(ANTRAEGE.map((a) => a.detail));
  });

  it("② EIN : aucun profil sans la vue ne reçoit « detail » ni « grund » — la liste réduite seulement", async () => {
    await schalter(true);
    for (const d of OHNE_ANSICHT) {
      const w = await liest(KONTEN[d]);
      expect(Array.isArray(w) && w.length, d).toBe(2);
      for (const a of w) expect(Object.keys(a).sort(), d + " " + a.id).toEqual(REDUIT);
      expect(JSON.stringify(w), d).not.toContain("Familienfeier");
    }
  });

  it("③ EIN : les six profils de la vue Anträge — et le LN-Management (428500) — lisent exactement ce qu'ils lisaient", async () => {
    const jetzt = await bild([...MIT_ANSICHT, ...ZEITBEFUND]);
    for (const d of [...MIT_ANSICHT, ...ZEITBEFUND]) expect(jetzt[d], d).toBe(vorher[d]);
    expect(JSON.parse(jetzt.lnb).map((a) => a.detail)).toEqual(ANTRAEGE.map((a) => a.detail));
    expect(JSON.parse(jetzt.teamleiter).map((a) => a.detail)).toEqual(ANTRAEGE.map((a) => a.detail));
  });

  it("④ bascule arrière : AUS rend à chacun, octet pour octet, ce qu'il lisait", async () => {
    await schalter(false);
    expect(await bild([...OHNE_ANSICHT, ...MIT_ANSICHT, ...ZEITBEFUND])).toEqual(vorher);
  });
});
