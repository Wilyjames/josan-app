// ============================================================
//  W4 « RLS-Schreiben » (27.10.2026) — le décor commun des bancs : une base
//  PGlite jouée de bout en bout, deux Mitarbeiter (Anna, Bert) avec compte,
//  une Dispo (einsatzleiter) et la porte REST simulée (rôle authenticated,
//  RLS active, compare-and-swap comme src/supabase.js `set`).
//  `ohne` : liste de migrations à NE PAS jouer (banc rouge sans la migration).
// ============================================================
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, spielenOhne, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { fehlendeEintraege } from "../../lib/schrumpfRefus.js";

export const MIGRATION = "20261027035900_w4_rls_schreiben_eigene_eintraege.sql";
// R3.2 (28.10.2026) : les migrations de la projection par champ s'appuient
// sur la phase 1 (app_state_ma_schalter, app_state_ma_sitzung) — un banc rouge
// sans la phase 1 les retire avec elle.
export const R32_MIGRATIONEN = migrationsListe().filter((f) => f.includes("_r32_feld")); export const EXT20_MIGRATION = "20261030260000_ext20_zeiterfassung_sakra_schreibt.sql";   // 28.10.2026 (EXT-20, Koordinator : rouge du Shard 6/8 de 3.5.1) — même raison que R3.2 : elle règle app_state_ma_schreibregel (phase 1) et la clé « schicht_sakra » (050000) ; déployée telle quelle, on ne la touche pas — le banc rouge sans la phase 1 la retire avec elle
export const U = {
  anna: "00000000-0000-4000-8000-0000000a4a01",
  bert: "00000000-0000-4000-8000-0000000a4a02",
  dispo: "00000000-0000-4000-8000-0000000a4a03",
};
export const STAMMDATEN = {
  firma: "Josan",
  schreibrechte: {},
  mitarbeiter: [
    { id: "anna-a", name: "Anna  Arndt", email: "anna@test", tel: "1" },
    { id: "bert-b", name: "Bert Brandt", email: "bert@test", tel: "2" },
  ],
};

export async function baseAufbauen({ ohne = [] } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!ohne.includes(f)) await (ohne.length ? spielenOhne : spielen)(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = (sql, p) => db.query(sql, p);
  for (const [n, id] of Object.entries(U)) await q("insert into auth.users (id, email) values ($1, $2)", [id, `${n}@test`]);
  await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'anna@test', 'mitarbeiter', 'mitarbeiter', 'anna-a')", [U.anna]);
  await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'bert@test', 'mitarbeiter', null, 'bert-b')", [U.bert]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'dispo@test', 'einsatzleiter', 'einsatzleiter')", [U.dispo]);
  await setzen(db, "app:stammdaten", STAMMDATEN);
  return db;
}

/** Pose une valeur hors session (service, semis). */
export async function setzen(db, key, value) {
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
                  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`,
  [key, JSON.stringify(value)]);
}
export async function lesen(db, key) {
  const r = (await db.query("select value, version from public.app_state where key = $1", [key])).rows[0];
  return r ? { value: JSON.parse(r.value), version: Number(r.version) } : null;
}

async function als(db, wer, fn) {
  const rolle = wer === "dispo" ? "einsatzleiter" : "mitarbeiter";
  const claims = JSON.stringify({ sub: U[wer], user_role: rolle, role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

/** L'écriture du client (src/supabase.js `set`) : CAS sur la version lue,
 *  insert si la clé n'existe pas. Rend { ok, code, message }. */
export async function schreiben(db, wer, key, value) {
  const vor = await lesen(db, key);
  // 27.10.2026 (intégration 3.1→3.2) : ligne cachée par 040750/040770 → la
  // porte du magasin (supabase.js set) écrit sur la part, comme le client.
  if (vor && await verborgen(db, wer, key)) return eigenSetzen(db, wer, key, value, vor.version);
  try {
    await als(db, wer, async () => {
      // EXT-19 · 3.5.4 (28.10.2026, Listen-Wache 20261030290000) : comme le client (storage.js → supabase.js
      // `setMitEntfernen`), une écriture qui RETIRE des entrées d'une clé gardée les annonce par la geste
      // app_state_setzen_mit_entfernen — trg_15/16/17 jugent l'appelant comme avant ; la perte non
      // annoncée (upsert aveugle ci-dessous) reste refusée (P0001 schrumpfen_verboten).
      const weg = vor ? fehlendeEintraege(key, vor.value, value) : [];
      if (weg.length) {
        const r = (await db.query("select public.app_state_setzen_mit_entfernen($1, $2, $3, $4) r", [key, JSON.stringify(value), vor.version, weg])).rows[0].r;
        if (!r || !r.ok) { const e = new Error("0 Zeilen (RLS/Kollision)"); e.code = "0ROWS"; throw e; }
      } else if (vor) {
        const r = await db.query(`update public.app_state set value = $2, version = $3, updated_at = now()
                                   where key = $1 and version = $4 returning version`,
        [key, JSON.stringify(value), vor.version + 1, vor.version]);
        if (!r.rows.length) { const e = new Error("0 Zeilen (RLS/Kollision)"); e.code = "0ROWS"; throw e; }
      } else {
        await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", [key, JSON.stringify(value)]);
      }
    });
    return { ok: true };
  } catch (e) {
    return { ok: false, code: e.code, message: String(e.message || e) };
  }
}

/** Le « Ganz-Ersetzen » par REST : upsert aveugle de la valeur entière. */
export async function upsert(db, wer, key, value) {
  if (await lesen(db, key) && await verborgen(db, wer, key)) return eigenSetzen(db, wer, key, value, null);
  try {
    await als(db, wer, () => db.query(`insert into public.app_state (key, value) values ($1, $2)
                                        on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(value)]));
    return { ok: true };
  } catch (e) { return { ok: false, code: e.code, message: String(e.message || e) }; }
}

/** Lecture-modification-écriture du client : fn reçoit la valeur fraîche. */
export async function aendern(db, wer, key, fn, leer = null) {
  // ligne cachée : l'écran ne voit que SA part (eigen_lesen) et écrit sur elle
  if (await lesen(db, key) && await verborgen(db, wer, key)) return eigenAendern(db, wer, key, fn);
  const vor = await lesen(db, key);
  return schreiben(db, wer, key, fn(structuredClone(vor ? vor.value : leer)));
}

/** 27.10.2026 — le chemin RÉEL du Mitarbeiter pour les clés qu'il lit par sa
 *  part (W4 RLS-Lesen, 20261027040100) : la ligne lui est cachée (un update
 *  REST touche 0 ligne) ; il lit app_state_eigen_lesen et écrit par
 *  app_state_eigen_schreiben(key, wert, version), que trg_15 juge ensuite.
 *  fn reçoit SA vue (jamais la valeur entière). */
export async function eigenLesen(db, wer, key) {
  return als(db, wer, async () => {
    const r = (await db.query("select public.app_state_eigen_lesen($1) r", [key])).rows[0].r;
    return r ? { value: JSON.parse(r.value), version: Number(r.version) } : null;
  });
}
export async function eigenAendern(db, wer, key, fn) {
  try {
    const vor = await eigenLesen(db, wer, key);
    const wert = fn(structuredClone(vor ? vor.value : null));
    if (vor) return eigenMitEntfernen(db, wer, key, wert, vor);   // EXT-19 · 3.5.4 : la perte de SA part s'annonce (la geste passe par la part)
    await als(db, wer, () => db.query("select public.app_state_eigen_schreiben($1, $2, $3)",
      [key, JSON.stringify(wert), vor ? vor.version : null]));
    return { ok: true };
  } catch (e) { return { ok: false, code: e.code, message: String(e.message || e) }; }
}

/** 27.10.2026 — la ligne existe mais la RLS la cache à `wer` (clé partagée
 *  lue par sa part : kvEigen.js EIGEN_SCHLUESSEL). */
export async function verborgen(db, wer, key) {
  const { eigenSchluessel } = await import("../../lib/kvEigen.js");   // r35 : « plan:week:* », la famille
  if (!eigenSchluessel(key)) return false;
  return als(db, wer, async () => !(await db.query("select 1 from public.app_state where key = $1", [key])).rows.length);
}
/** EXT-19 · 3.5.4 (Listen-Wache) : l'écriture sur la part qui RETIRE des entrées (de la vue de la part) les annonce —
 *  app_state_setzen_mit_entfernen passe, pour une ligne cachée, par app_state_eigen_schreiben, flag posé. */
async function eigenMitEntfernen(db, wer, key, value, vor) {
  try {
    const weg = fehlendeEintraege(key, vor.value, value);
    if (!weg.length) {
      await als(db, wer, () => db.query("select public.app_state_eigen_schreiben($1, $2, $3)", [key, JSON.stringify(value), vor.version]));
      return { ok: true };
    }
    const r = await als(db, wer, async () => (await db.query("select public.app_state_setzen_mit_entfernen($1, $2, $3, $4) r", [key, JSON.stringify(value), vor.version, weg])).rows[0].r);
    if (!r || !r.ok) return { ok: false, code: "0ROWS", message: "0 Zeilen (RLS/Kollision)" };
    return { ok: true };
  } catch (e) { return { ok: false, code: e.code, message: String(e.message || e) }; }
}
async function eigenSetzen(db, wer, key, value, version) {
  if (version != null) { const vor = await eigenLesen(db, wer, key); if (vor) return eigenMitEntfernen(db, wer, key, value, vor); }   // EXT-19 · 3.5.4 : l'écriture du client (CAS) annonce ; l'upsert aveugle (version null) non
  try {
    await als(db, wer, () => db.query("select public.app_state_eigen_schreiben($1, $2, $3)", [key, JSON.stringify(value), version]));
    return { ok: true };
  } catch (e) { return { ok: false, code: e.code, message: String(e.message || e) }; }
}
