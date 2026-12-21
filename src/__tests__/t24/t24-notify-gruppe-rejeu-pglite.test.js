// ============================================================
//  T24 · 12.11.2026 — notification_upsert_gruppe (migration 20261113432310, ex-20261112402170 jamais posée).
//  ① un appel, N destinataires, N lignes ;
//  ② rejeu avec la clé déterministe, APRÈS lecture : 0 doublon, l'avis reste lu ;
//     sans clé (comportement d'avant) : le même rejeu double la ligne ;
//  ③ un destinataire refusé est COMPTÉ, les autres sont écrits ;
//  ④ sichtbar_ab passe par notification_upsert_geplant ;
//  ⑤ service_role seul ;
//  ⑥ (37, condition d'A.mig …19iz) APPEL RÉEL : anon et authenticated → 42501 ; service_role écrit
//     (search_path vide : le corps n'appelle que des noms qualifiés, sinon l'appel échouerait ici).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const U = ["00000000-0000-4000-8000-0000000024a1", "00000000-0000-4000-8000-0000000024a2", "00000000-0000-4000-8000-0000000024a3"];
const LOS = "00000000-0000-4000-8000-0000000024ff";   // aucun profil : refus de clé étrangère
const KEY = "notify-rejeu:" + "ab".repeat(32);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const gruppe = async (empf, keys, titel = "Treffpunkt", ab = null) => (await eins(
  `select public.notification_upsert_gruppe($1::uuid[], $2::text[], 'nachricht', 'info', $3, 'Nord 6:00', null, null, $4::timestamptz) r`,
  [empf, keys, titel, ab])).r;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.exec(`
    insert into auth.users (id, email) values ${U.map((u, i) => `('${u}', 'u${i}@t24.test')`).join(", ")};
    insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id) values
      ${U.map((u, i) => `('${u}', 'u${i}@t24.test', 'mitarbeiter', null, '{}', true, 't24-${i}')`).join(", ")};
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("T24 · notification_upsert_gruppe", () => {
  it("① un appel, trois destinataires, trois lignes", async () => {
    expect(await gruppe(U, [KEY, KEY, KEY])).toEqual({ geschrieben: 3, fehlgeschlagen: 0, erster_fehler: null });
    expect(Number((await eins(`select count(*) c from public.notifications where quelle_id = $1`, [KEY])).c)).toBe(3);
  });

  it("② rejeu après lecture : clé déterministe = 0 doublon ; sans clé = doublon (le défaut)", async () => {
    await db.exec(`select set_config('josan.intern', 'on', false);
      update public.notifications set gelesen_am = now() where quelle_id = '${KEY}';
      select set_config('josan.intern', '', false);`);
    await gruppe(U, [KEY, KEY, KEY]);
    const r = await eins(`select count(*) c, count(gelesen_am) lu from public.notifications where quelle_id = $1`, [KEY]);
    expect(Number(r.c)).toBe(3);
    expect(Number(r.lu), "un rejeu à l'identique ne rallume pas la cloche").toBe(3);

    await gruppe([U[0]], [null], "Ohne Kennung");
    await db.exec(`select set_config('josan.intern', 'on', false);
      update public.notifications set gelesen_am = now() where titel = 'Ohne Kennung';
      select set_config('josan.intern', '', false);`);
    await gruppe([U[0]], [null], "Ohne Kennung");
    expect(Number((await eins(`select count(*) c from public.notifications where titel = 'Ohne Kennung'`)).c),
      "sans clé, le rejeu après lecture double — c'est ce que la clé T24 ferme").toBe(2);
  });

  it("③ un destinataire refusé est compté ; les autres sont écrits", async () => {
    const r = await gruppe([U[0], LOS, U[1]], ["t24:drei", "t24:drei", "t24:drei"]);
    expect(r.geschrieben).toBe(2);
    expect(r.fehlgeschlagen).toBe(1);
    expect(typeof r.erster_fehler).toBe("string");
    expect(Number((await eins(`select count(*) c from public.notifications where quelle_id = 't24:drei'`)).c)).toBe(2);
  });

  it("④ avec sichtbar_ab : la porte planifiée pose l'heure", async () => {
    await gruppe([U[2]], ["t24:spaeter"], "Später", "2026-11-13T06:00:00Z");
    const r = await eins(`select sichtbar_ab from public.notifications where quelle_id = 't24:spaeter'`);
    expect(new Date(r.sichtbar_ab).toISOString()).toBe("2026-11-13T06:00:00.000Z");
  });

  it("⑤ service_role seul", async () => {
    const r = await eins(`select has_function_privilege('authenticated',
      'public.notification_upsert_gruppe(uuid[], text[], text, public.notification_prioritaet, text, text, jsonb, uuid, timestamptz)', 'execute') a,
      has_function_privilege('anon',
      'public.notification_upsert_gruppe(uuid[], text[], text, public.notification_prioritaet, text, text, jsonb, uuid, timestamptz)', 'execute') b`);
    expect(r).toEqual({ a: false, b: false });
  });

  it("⑥ appel réel : anon et authenticated → 42501 ; service_role écrit (search_path vide tenu)", async () => {
    const unter = async (rolle, schluessel) => {
      await db.exec("begin");
      try {
        await db.exec(`set local role ${rolle}`);
        await db.query(`select public.notification_upsert_gruppe($1::uuid[], $2::text[], 'nachricht', 'info', 'Rolle', 'x', null, null, null) r`, [[U[0]], [schluessel]]);
        const n = Number((await db.query(`select count(*) c from public.notifications where quelle_id = $1`, [schluessel])).rows[0].c);
        return "ok:" + n;
      } catch (e) { return e.code || String(e.message || e); }
      finally { await db.exec("rollback"); await db.exec("reset role"); }
    };
    expect(await unter("anon", "t24:anon")).toBe("42501");
    expect(await unter("authenticated", "t24:auth")).toBe("42501");
    expect(await unter("service_role", "t24:dienst")).toBe("ok:1");
  });
});
