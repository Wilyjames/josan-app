// ============================================================
//  Q7 · SÉCURITÉ EXÉCUTÉE (13.12.2026) — le monde commun des bancs q7.
//
//  Une base PGlite jouée comme la plateforme : décor Supabase, privilèges PAR
//  DÉFAUT d'un projet neuf (SUPABASE_STANDARDRECHTE : tout objet neuf ouvert à
//  anon/authenticated jusqu'à ce qu'une migration le retire — comme en prod),
//  toutes les migrations du dépôt dans l'ordre officiel, puis la graine.
//  Comptes (ERFUNDENE DATEN, aucun nom réel) :
//    · les 15 profils du bureau (role 'disposition', drole = le profil) ;
//    · deux Mitarbeiter avec compte (ma1, ma2 : role 'mitarbeiter') ;
//    · un compte connecté SANS profil (leer : auth.users seul).
//  `als(db, wer, fn)` : la porte REST simulée (rôle authenticated + claims).
//  Aucune dépendance à vitest : le module sert aussi aux scripts d'inventaire.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import path from "node:path";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, ohneSupabaseExtension } from "../../../scripts/lib/migrations-bootstrap.mjs";
import { migrationsListe, MIG, SEED } from "../bugs947/l15/_pglite-dekor.js";

export const PROFILE = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
export const MA = ["ma1", "ma2"];
export const ALLE = [...PROFILE, ...MA, "leer"];
export const MA_ID = { ma1: "q7-ma-eins", ma2: "q7-ma-zwei" };

const hex = (i) => i.toString(16).padStart(2, "0");
export const U = Object.fromEntries(ALLE.map((w, i) => [w, `00000000-0000-4000-8000-00000000a7${hex(i)}`]));

/** `ohne` : migrations à ne pas jouer (banc rouge sans le correctif). */
export async function q7Welt({ ohne = [] } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  for (const f of migrationsListe()) {
    if (ohne.includes(f)) continue;
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
  }
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  for (const w of ALLE) {
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [U[w], `${w}@q7.test`]);
    if (w === "leer") continue;
    if (MA.includes(w)) {
      await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, $2, 'mitarbeiter', null, $3) on conflict (id) do nothing",
        [U[w], `${w}@q7.test`, MA_ID[w]]);
    } else {
      await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3) on conflict (id) do update set role = 'disposition', drole = excluded.drole",
        [U[w], `${w}@q7.test`, w]);
    }
  }
  return db;
}

export async function als(db, wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims(wer)]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

const claims = (wer) => {
  const rolle = PROFILE.includes(wer) ? wer : MA.includes(wer) ? "mitarbeiter" : undefined;
  return JSON.stringify({ sub: U[wer], role: "authenticated", ...(rolle ? { user_role: rolle } : {}) });
};

/** Joue `sql` comme `wer` dans une transaction TOUJOURS annulée ; rend { ok, rows, n, code, message, schrieb }.
 *  `schrieb` : la transaction a reçu un xid (une écriture a réellement eu lieu) avant l'annulation. */
export async function versuch(db, wer, sql, params) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [claims(wer)]);
    await db.exec("set local role authenticated; set local statement_timeout = '20s'; savepoint q7");
    try {
      const res = await db.query(sql, params);
      const x = (await db.query("select txid_current_if_assigned() is not null as s")).rows[0].s;
      return { ok: true, rows: res.rows, n: res.affectedRows ?? res.rows.length, schrieb: x };
    } catch (e) {
      await db.exec("rollback to savepoint q7");
      return { ok: false, code: e.code || "?", message: String(e.message || e).split("\n")[0] };
    }
  } finally {
    await db.exec("rollback");
  }
}

/** Une copie fraîche d'une image (PGlite.dumpDataDir) : une PGlite s'essouffle (« stack depth limit exceeded »)
 *  après quelques milliers de transactions annulées — les sondes repartent d'une copie toutes les N tables. */
export function ausBild(bild) {
  return new PGlite({ loadDataDir: bild, extensions: { pgcrypto } });
}

/** La porte e42_40 comme en production (docs/schalter/konto-gueltig.md, « Basculer ») : policy posée, puis porte scharf. */
export async function porteE4240Scharf(db) {
  await db.exec(`select public.konto_gueltig_sperre_setzen(true);
    insert into public.app_state_c15_schalter (tuer, scharf) values ('e42_40', true)
      on conflict (tuer) do update set scharf = true;`);
}
