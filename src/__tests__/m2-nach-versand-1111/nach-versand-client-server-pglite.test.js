// ============================================================
//  M2 · 12.11.2026 — LE CLIENT ET LE SERVEUR, CASE PAR CASE, SOUS
//  read_from["schicht:nach_versand_streng"] AUS et "an" (20261111430000).
//
//  Toutes les migrations jouées (PGlite), la semaine de la base est CELLE que le
//  client juge (packWeek ↔ unpackWeek). Pour chaque jour de la KW 46, avec
//  « aujourd'hui » = 16.11 (tout est passé) :
//    client  zelleBestaetigbar({ … heute: "2026-11-16" })   (interrupteur posé
//            sur la carte read_from du navigateur)
//    serveur schicht_bestaetigbar_fuer_ma(clé, MA, '2026-11-16')  (interrupteur
//            posé dans app_config)
//  doivent dire la même chose. Puis, sous "an", la case que le client ne
//  propose plus est bien celle que schicht_bestaetigen refuse (42501).
//  Deux mondes : transition (tampon stand, sans copie) et régime de la copie.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { packWeek, unpackWeek } from "../../lib/woche.js";
import { kopieStempeln } from "../../lib/planKopie.js";
import { zelleBestaetigbar, weltFuerMa } from "../../modules/einsatzsteuerung/planSenden.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const MA = "00000000-0000-4000-8000-00000000a001";
const KONTO = "00000000-0000-4000-8000-00000000a0a1";
const NAME = "Anna Muster";
const BAU = "00000000-0000-4000-8000-00000000b001";
const TAG = "09.11-15.11.26";
const MONTAG = "2026-11-08T23:00:00.000Z";
const DATUM = (d) => `2026-11-${String(9 + d).padStart(2, "0")}`;
const ENVOI = "2026-11-06T18:00:00.000Z";
const PASSE = "2026-11-16";
const ws = { [wKey(TAG, NAME)]: ENVOI };

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const sas = () => ({ funktion: "SAS", gemeldet: NAME, abgerechnet: "", auto: "" });
//  Transition : mardi et jeudi datés APRÈS l'envoi (ajoutés), mercredi AVANT.
const STAND = { 1: "2026-11-07T09:00:00.000Z", 2: "2026-11-05T09:00:00.000Z", 3: "2026-11-07T10:00:00.000Z" };
function uebergang() {
  return { tag: TAG, monday: MONTAG, blocks: [{ titles: Array(7).fill("Baustelle Muster"), addr: "", rechnr: "",
    days: Array(7).fill(null).map((_, d) => ({ uhrzeit: "07:00-15:00", sid: `s${d}`,
      ...(STAND[d] ? { stand: { am: STAND[d], von: "dispo" } } : {}) })),
    pers: [{ perDay: Array(7).fill(null).map(() => sas()) }], mat: [] }] };
}
//  Régime de la copie : la copie posée à l'envoi sans mardi ni jeudi, puis Anna
//  ajoutée ces deux jours-là (sans renvoi).
function regime() {
  const w = uebergang();
  w.blocks[0].days.forEach((D) => { delete D.stand; });
  for (const d of [1, 3]) w.blocks[0].pers[0].perDay[d] = leer();
  const k = kopieStempeln(w, [NAME], ENVOI);
  for (const d of [1, 3]) k.blocks[0].pers[0].perDay[d] = sas();
  return k;
}

async function welt(woche) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.mitarbeiter (id, name) values ($1, $2)", [MA, NAME]);
  await db.query("insert into auth.users (id, email) values ($1, 'anna@nachversand.test')", [KONTO]);
  await db.query("insert into public.profiles (id, email, role) values ($1, 'anna@nachversand.test', 'mitarbeiter')", [KONTO]);
  await db.query("update public.profiles set mitarbeiter_uuid = $2 where id = $1", [KONTO, MA]);
  await db.query("insert into public.baustellen (id, name) values ($1, 'Baustelle Muster')", [BAU]);
  await db.query("insert into public.app_state (key, value) values ($1, $2)", ["plan:week:" + TAG, JSON.stringify(packWeek(woche))]);
  for (let d = 0; d < 7; d++) {
    const s = await db.query(`insert into public.schichten (baustelle_id, datum, von, bis, source_key)
      values ($1, $2, '07:00', '15:00', $3) returning id`, [BAU, DATUM(d), `plan:${TAG}:b0:t${d}`]);
    await db.query("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2)", [s.rows[0].id, MA]);
  }
  await db.query("insert into public.app_state (key, value) values ('state:wa', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(ws)]);
  //  Le client lit la semaine telle que la base la porte.
  const roh = (await db.query("select value from public.app_state where key = $1", ["plan:week:" + TAG])).rows[0].value;
  return { db, week: unpackWeek(typeof roh === "string" ? JSON.parse(roh) : roh) };
}
const serverSchalter = (db, an) => db.query(`insert into public.app_config (key, value) values ('read_from', $1)
  on conflict (key) do update set value = (case when jsonb_typeof(public.app_config.value) = 'object' then public.app_config.value else '{}'::jsonb end - 'schicht:nach_versand_streng') || $1::jsonb`,
  [JSON.stringify(an ? { "schicht:nach_versand_streng": "an" } : {})]);
const clientSchalter = (an) => _readFromFuerBank(an ? { "schicht:nach_versand_streng": "an" } : null);
const server = async (db) => {
  const r = [];
  for (let d = 0; d < 7; d++) r.push((await db.query("select public.schicht_bestaetigbar_fuer_ma($1, $2, $3::date) v", [`plan:${TAG}:b0:t${d}`, MA, PASSE])).rows[0].v);
  return r;
};
const client = (w) => [0, 1, 2, 3, 4, 5, 6].map((d) => zelleBestaetigbar({ week: w, block: w.blocks[0], d, zellName: NAME, waState: ws, heute: PASSE }));
async function alsMa(db, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTO, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const direkt = async (db, d) => {
  const id = (await db.query(`select z.id from public.zuweisungen z join public.schichten s on s.id = z.schicht_id where s.source_key = $1`, [`plan:${TAG}:b0:t${d}`])).rows[0].id;
  return alsMa(db, () => db.query("select public.schicht_bestaetigen($1) as r", [id]));
};

afterEach(() => _readFromFuerBank(null));

describe("20261111430000 · le client juge comme le serveur, case par case", () => {
  for (const [nom, fab] of [["transition", uebergang], ["régime de la copie", regime]]) {
    it(`${nom} — AUS : client = serveur = tout confirmable (jour passé, la prod)`, async () => {
      const { db, week } = await welt(fab());
      await serverSchalter(db, false); clientSchalter(false);
      expect(await server(db)).toEqual([true, true, true, true, true, true, true]);
      expect(client(week)).toEqual(await server(db));
    }, 180000);
    it(`${nom} — "an" : client = serveur ; mardi et jeudi (ajoutés après l'envoi) non confirmables, les cinq autres oui`, async () => {
      const { db, week } = await welt(fab());
      await serverSchalter(db, true); clientSchalter(true);
      expect(await server(db)).toEqual([true, false, true, false, true, true, true]);
      expect(client(week)).toEqual(await server(db));
      //  l'écran ne propose pas la case que le serveur refuserait
      const wk = weltFuerMa({ weeks: [week] }, NAME, ws, PASSE).weeks[0];
      expect([...(wk.nurLesenIds || [])].sort()).toEqual([`${TAG}_0_1_0`, `${TAG}_0_3_0`]);
      await expect(direkt(db, 1)).rejects.toMatchObject({ code: "42501" });
      await direkt(db, 0);
      expect((await db.query("select count(*)::int n from public.zuweisungen where status = 'bestaetigt'")).rows[0].n).toBe(1);
    }, 180000);
  }
});
