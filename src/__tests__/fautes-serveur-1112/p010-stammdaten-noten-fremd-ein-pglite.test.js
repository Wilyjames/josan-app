// FAUTES-SERVEUR 1112 (M2.fautes-serveur) — banc .rouge d'origine (origin/m2/v02-1111, preuves-1111) recopié TEL QUEL,
// assertions inchangées ; SEUL ajout : l'interrupteur read_from["stammdaten_ma_fremd_ohne"] = "ein" après la mise en place du monde.
// Monde : TOUTES les migrations de l'arbre (prod 33a @bcf6e6d236), dont 20261111111920 qui porte la correction.
// AUS (état de prod) : le banc .rouge d'origine est ROUGE ; EIN : ce banc est VERT. Geste restant : la bascule par A.
// Aucune migration neuve (elle ferait doublon).
// ROUGE VOULU : le Mitarbeiter reçoit, dans app:stammdaten, l'objet « noten » ENTIER — la note (★ 0–5, celle
// du GF-Cockpit et de l'assistant de planification) de CHAQUE collègue — à verdir par une migration NEUVE qui
// ajoute à app_state_eigen_spec 'app:stammdaten' une règle « ohne » [["noten", "*fremd"]] pour qui n'a pas le
// droit de lire les notes (même famille que geburtstag/notfallTel des AUTRES, 20261027040750), derrière son
// interrupteur, avec rejouabilité et preuve de parité comme src/__tests__/miet-material/ma-sicht-ohne-miete-pglite.test.js.
//
// PARCOURS 010 (Mitarbeiter · hors ligne / profil), 11.11.2026. Vu dans l'app locale (monde PGlite, toutes les
// migrations) : la réponse de `app_state_eigen_viele_lesen(["app:stammdaten"])` du compte mitarbeiter porte
// `"noten": {"<collègue-1>": 4.9, "<collègue-2>": 2.8, …}` ; le client la garde en clair dans localStorage
// (`spiegel:app:stammdaten`) et la remet dans sa file hors ligne (`ausstand:schreiben`) à chaque « Speichern »
// du Profil. La part personnelle des fiches des AUTRES est bien retirée (« *fremd ») ; « noten », clé de premier
// niveau indexée par id, n'a pas de règle. Lecteurs légitimes : src/modules/koordination/components/GfCockpit.jsx
// l.457-461, src/modules/einsatzsteuerung/logic.js l.1536.
// Banc de COMPORTEMENT, PGlite, toutes les migrations : ce que LIT le compte, par les deux portes du client.
// DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const KEY = "app:stammdaten";
const MA1 = "00000000-0000-4000-8000-0000010a0001";
const GF = "00000000-0000-4000-8000-0000010a0002";
const WERT = {
  mitarbeiter: [
    { id: "m-1", name: "Anna Muster", tel: "491700000001", geburtstag: "1990-01-01", notfallTel: "491700000011" },
    { id: "m-2", name: "Bert Beispiel", tel: "491700000002", geburtstag: "1985-05-05", notfallTel: "491700000022" },
  ],
  noten: { "m-1": 4.6, "m-2": 2.8 },
  social: { facebook: "fb.example/x" },
};
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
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
/** La porte des tables (celle que le client lit en Production). */
const tuer = (sub) => als(sub, async () => {
  const z = await q("select value, quelle from public.kv_tabellen_lesen(array[$1]::text[])", [KEY]);
  return z.length && z[0].value != null ? { quelle: z[0].quelle, wert: JSON.parse(z[0].value) } : { quelle: z[0] && z[0].quelle, wert: null };
});
/** La porte groupée que l'app appelle au démarrage du Mitarbeiter (mesurée dans le parcours). */
const viele = (sub) => als(sub, async () => {
  const [{ r }] = await q("select public.app_state_eigen_viele_lesen(array[$1]::text[]) r", [KEY]);
  const e = r && r[KEY];
  return { quelle: "viele", wert: e && e.value != null ? JSON.parse(e.value) : null };
});

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object('stammdaten_ma_fremd_ohne','ein')) on conflict (key) do update set value = public.app_config.value || excluded.value");
  await q("insert into auth.users (id, email) values ($1, 'anna@noten.test'), ($2, 'gf@noten.test')", [MA1, GF]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'anna@noten.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA1]);
  await q("insert into public.profiles (id, email, role, drole, name) values ($1, 'gf@noten.test', 'disposition', 'chefin', 'Gina Führung')", [GF]);
  await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [KEY, JSON.stringify(WERT)]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Parcours 010 · app:stammdaten · le Mitarbeiter ne lit pas la note de ses collègues", () => {
  it("par chaque porte du client, la note d'un AUTRE n'arrive pas (aujourd'hui : noten entier)", async () => {
    for (const lesen of [liest, tuer, viele]) {
      const { quelle, wert } = await lesen(MA1);
      expect(wert, quelle).toBeTruthy();
      expect(wert.noten && wert.noten["m-2"], `${quelle} · note de m-2`).toBeUndefined();
    }
  });

  it("témoin vert : le mécanisme « *fremd » marche déjà pour la part personnelle des fiches", async () => {
    const { wert } = await liest(MA1);
    const bert = wert.mitarbeiter.find((m) => m.id === "m-2");
    expect(bert.geburtstag).toBeUndefined();
    expect(bert.notfallTel).toBeUndefined();
    expect(wert.mitarbeiter.find((m) => m.id === "m-1").geburtstag).toBe("1990-01-01");
  });

  it("témoin vert : la Geschäftsführung lit toujours toutes les notes", async () => {
    const { wert } = await liest(GF);
    expect(wert.noten).toEqual({ "m-1": 4.6, "m-2": 2.8 });
  });
});
