// FAUTES-SERVEUR 1112 (M2.fautes-serveur) — banc .rouge d'origine (origin/m2/v02-1111, preuves-1111) recopié TEL QUEL,
// assertions inchangées ; SEUL ajout : l'interrupteur read_from["stammdaten_ma_fremd_ohne"] = "ein" après la mise en place du monde.
// Monde : TOUTES les migrations de l'arbre (prod 33a @bcf6e6d236), dont 20261111111920 qui porte la correction.
// AUS (état de prod) : le banc .rouge d'origine est ROUGE ; EIN : ce banc est VERT. Geste restant : la bascule par A.
// Aucune migration neuve (elle ferait doublon).
// ROUGE VOULU : le Mitarbeiter reçoit les notes ★ (`noten`) de TOUS ses collègues dans sa part d'app:stammdaten
//   (et `loehne`, si le blob en porte encore) — à verdir par une migration NEUVE qui retire ces tiroirs de la part
//   du Mitarbeiter dans public.app_state_ma_stammdaten_sicht (dernière définition :
//   supabase/migrations/20261103172100_lotc_ma_sicht_schnell.sql ③).
// ============================================================
//  PARCOURS 009 (11.11.2026) · Mitarbeiter · Stammdaten.
//  Vu au geste : le MA enregistre son Telefon au Profil (« Meine Daten ») ; la requête
//  app_state_eigen_schreiben part avec TOUT app:stammdaten tel que le MA l'a lu — on y lit
//  « noten: { <chaque collègue>: 4.9, 2.8 … } » (et dans le monde de banc « loehne: { … std: 17 … } »).
//  `stammdaten.noten` est l'★ manuelle 0–5 PAR PERSONNE (einsatzsteuerung/logic.js:1536, GfCockpit) : une
//  évaluation de personne. Aucun écran du MA ne la montre ; le serveur la lui LIVRE quand même.
//  La projection du MA (r35 E8) ne retravaille que la liste `mitarbeiter` ; la spec « ohne » de la clé ne
//  retire que dispoPin, rollen, pin (20261027040750). `noten` et les tiroirs de paie traversent.
//  Ce banc lit la part du MA par la MÊME porte que l'app (app_state_eigen_lesen, celle qu'appelle
//  app_state_eigen_viele_lesen) et exige : ni la note ni le taux d'un AUTRE. Témoin : la Geschäftsführung
//  (config.write) lit toujours la clé entière. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const KEY = "app:stammdaten";
const MA1 = "00000000-0000-4000-8000-000000090001";
const GF = "00000000-0000-4000-8000-000000090002";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const WERT = {
  mitarbeiter: [{ id: "m-1", name: "Anna Muster", tel: "+491" }, { id: "m-2", name: "Bert Beispiel", tel: "+492" }, { id: "m-3", name: "Cora Probe" }],
  noten: { "m-1": 4.6, "m-2": 2.8, "m-3": 4.9 },
  loehne: { "m-1": { std: 18 }, "m-2": { std: 16.5 }, "m-3": { std: 17 } },
  social: { facebook: "fb.example/x" },
};
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** Ce que le compte lit de la clé : la ligne (RLS), sinon sa part — comme supabase.js#get. */
const liest = (sub) => als(sub, async () => {
  const z = await q("select value from public.app_state where key = $1", [KEY]);
  if (z.length) return { quelle: "zeile", wert: JSON.parse(z[0].value) };
  const [{ r }] = await q("select public.app_state_eigen_lesen($1) r", [KEY]);
  return { quelle: "teil", wert: r && r.value != null ? JSON.parse(r.value) : null };
});

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object('stammdaten_ma_fremd_ohne','ein')) on conflict (key) do update set value = public.app_config.value || excluded.value");
  await q("insert into auth.users (id, email) values ($1, 'anna@p009.test'), ($2, 'gf@p009.test')", [MA1, GF]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'anna@p009.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA1]);
  await q("insert into public.profiles (id, email, role, drole, name) values ($1, 'gf@p009.test', 'disposition', 'chefin', 'Gina Führung')", [GF]);
  await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [KEY, JSON.stringify(WERT)]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("PARCOURS 009 · app:stammdaten — la part du Mitarbeiter ne porte ni les notes ni les taux des autres", () => {
  it("P009-03 · le Mitarbeiter lit sa part : aucune note ★ ni aucun taux d'un collègue", async () => {
    const { quelle, wert } = await liest(MA1);
    expect(quelle, "le MA lit sa part, pas la ligne").toBe("teil");
    expect(wert && wert.mitarbeiter, "la part arrive (sa fiche)").toBeTruthy();
    const fremd = (o) => Object.keys(o || {}).filter((k) => k !== "m-1");
    expect(fremd(wert.noten), "noten des autres").toEqual([]);
    expect(fremd(wert.loehne), "loehne des autres").toEqual([]);
    expect(JSON.stringify(wert)).not.toContain("16.5");
  });

  it("témoin · la Geschäftsführung lit toujours la clé entière (notes comprises)", async () => {
    const { wert } = await liest(GF);
    expect(wert.noten).toEqual(WERT.noten);
  });
});
