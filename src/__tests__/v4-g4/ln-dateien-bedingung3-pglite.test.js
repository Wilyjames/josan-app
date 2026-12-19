// ============================================================
//  M3 vague 4 · G4 point 6 (30.11.2026, LN) — les pièces « dateien[] » d'une entrée de state:ln passent les MÊMES trois
//  conditions que « fileId » (20261130198500, app_state_ma_ln_zitierte_datei, appelée par trg_15) : son dépôt, pas encore
//  arrivé, ou déjà cité en fileId par l'ancienne valeur ET déjà ouvert au compte. Une pièce déjà citée par la même cellule
//  (même « wer ») n'est pas rejugée. PGlite, toutes les migrations ; un seul monde : SANS 198500 (le rouge), puis AVEC.
//  G4_OHNE=1 : pas de pose. Comptes, noms, fichiers INVENTÉS.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261130198500_g4_ln_dateien_bedingung3.sql";
const PROD_MD5 = "c6da53d0dd3249f3c13a4ccbc33b452d";
const ANNA = "00000000-0000-4000-8000-0000001198b1", BERT = "00000000-0000-4000-8000-0000001198b2", BUERO = "00000000-0000-4000-8000-0000001198b3";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const rec = (fileId, wer, extra = {}) => ({ st: "hochgeladen", quelle: "sakra", fileId, fname: fileId + ".pdf", wer, ...extra });
const D = (...ids) => ids.map((fileId) => ({ fileId, fname: fileId + ".pdf" }));
// l'ancienne valeur : Bert a déposé « f-bert » dans sa cellule ; la Dispo a déposé « f-dispo » pour Anna (cellule d'Anna)
const ALT = { "w|0|0": rec("f-dispo", "Anna Arndt"), "w|0|1": rec("f-bert", "Bert Brandt"), "w|0|2": rec("f-eigen", "Anna Arndt", { dateien: D("f-eigen", "f-fremd") }) };
const neu = (dateien, extra = {}) => ({ ...ALT, "w|0|3": rec("f-eigen", "Anna Arndt", { dateien, ...extra }) });
const FAELLE = {
  // [neue Fassung, attendu AVEC]
  "deux fichiers neufs d'Anna (condition 1)": [neu(D("f-eigen", "f-eigen2")), null],
  "un fichier hors ligne, pas encore arrivé (condition 2)": [neu(D("f-eigen", "f-unterwegs")), null],
  "reprise par empreinte d'un fichier déjà cité en fileId pour Anna et qu'elle lit (condition 3)": [neu(D("f-eigen", "f-dispo")), null],
  "pièce d'un tiers qu'Anna ne lit pas (le bureau l'a déposée, citée nulle part)": [neu(D("f-eigen", "f-fremd2")), "fremde Datei"],
  "pièce du collègue de la Schicht (citée en fileId à SON nom)": [neu(D("f-eigen", "f-bert")), "fremde Datei"],
  "pièce pendante d'un collègue, déjà citée à son nom (condition 2 refusée)": [neu(D("f-eigen", "f-bert-unterwegs")), null],
  "la même cellule cite déjà la pièce (réécriture inchangée, même ancienne)": [{ ...ALT, "w|0|2": { ...ALT["w|0|2"], st: "hochgeladen", notiz: "x" } }, null],
  "« wer » réécrit sur une cellule qui citait déjà une pièce d'un tiers": [{ ...ALT, "w|0|2": { ...ALT["w|0|2"], wer: "Anna  Arndt " } }, "fremde Datei"],
};
async function urteil(neuWert) {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ANNA, role: "authenticated" })]);
  try { return (await q("select public.app_state_ma_ln_zitierte_datei('state:ln', $1::jsonb, $2::jsonb) g", [JSON.stringify(ALT), JSON.stringify(neuWert)]))[0].g; }
  finally { await q("select set_config('request.jwt.claims', '', false)"); }
}
async function matrix() { const o = {}; for (const [k, [n]] of Object.entries(FAELLE)) o[k] = await urteil(n); return o; }
const md5 = async () => (await q("select md5(prosrc) m from pg_proc where proname = 'app_state_ma_ln_zitierte_datei'"))[0].m;
const attr = async () => (await q("select prosecdef, provolatile, proconfig::text cfg, proacl::text acl from pg_proc where proname = 'app_state_ma_ln_zitierte_datei'"))[0];
let rot, md5Rot, attrRot;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f !== MIG) await spielen(db, f);
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'anna@g4.test'), ($2, 'bert@g4.test'), ($3, 'buero@g4.test')", [ANNA, BERT, BUERO]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, 'anna@g4.test', 'mitarbeiter', 'anna-a', 'Anna Arndt', true), ($2, 'bert@g4.test', 'mitarbeiter', 'bert-b', 'Bert Brandt', true)", [ANNA, BERT]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'buero@g4.test', 'disposition', 'lnb', 'Bü Ro', true)", [BUERO]);
  const kv = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  await kv("app:stammdaten", { mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "bert-b", name: "Bert Brandt" }] });
  await kv("state:ln", ALT);
  for (const [f, wer] of [["f-eigen", ANNA], ["f-eigen2", ANNA], ["f-bert", BERT], ["f-dispo", BUERO], ["f-fremd", BUERO], ["f-fremd2", BUERO]]) {
    await kv("file:" + f, { name: f + ".pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" });
    await q("insert into public.app_state_ma_dateiautor (key, profil) values ($1, $2) on conflict (key) do update set profil = excluded.profil", ["file:" + f, wer]);
  }
  md5Rot = await md5(); attrRot = await attr();
  rot = await matrix();
  if (process.env.G4_OHNE !== "1") { await spielen(db, MIG); await spielen(db, MIG); }   // rejouable
}, 600_000);
afterAll(async () => { if (db) await db.close(); });

describe("G4 · 6 (LN) — dateien[] jugé par les trois conditions (198500)", () => {
  it("le monde SANS porte le corps de production (md5 c6da53d0…) ; il ne juge pas dateien[] (rouge mesuré)", () => {
    expect(md5Rot).toBe(PROD_MD5);
    expect(rot["pièce d'un tiers qu'Anna ne lit pas (le bureau l'a déposée, citée nulle part)"]).toBeNull();
    expect(rot["pièce du collègue de la Schicht (citée en fileId à SON nom)"]).toBeNull();
  });
  it("AVEC : les écritures légitimes passent, la pièce d'autrui citée à neuf dans dateien[] est refusée", async () => {
    expect(await matrix()).toEqual(Object.fromEntries(Object.entries(FAELLE).map(([k, [, e]]) => [k, e])));
  });
  it("« fileId » seul : le verdict d'avant (pièce du collègue refusée, son dépôt accepté)", async () => {
    const T = { ...ALT, "w|0|4": rec("f-bert", "Anna Arndt"), "w|0|5": rec("f-eigen2", "Anna Arndt") };
    expect(await urteil(T)).toBe("fremde Datei");
    expect(await urteil({ ...ALT, "w|0|5": rec("f-eigen2", "Anna Arndt") })).toBeNull();
  });
  it("droits identiques ; md5 du fichier ; l'inverse rend le corps de production", async () => {
    expect(await attr()).toEqual(attrRot);
    const m = await md5();
    expect(m).not.toBe(PROD_MD5);
    expect(fs.readFileSync("supabase/migrations/" + MIG, "utf8")).toContain(m);
    await db.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261130198500_g4_ln_dateien_bedingung3_inverse.sql", "utf8")));
    expect(await md5()).toBe(PROD_MD5);
    expect(await attr()).toEqual(attrRot);
  });
});
