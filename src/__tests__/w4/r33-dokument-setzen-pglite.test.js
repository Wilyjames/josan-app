// ============================================================
//  R3.3 · PERF P3 (27.10.2026) — 20261029160200 dokument_setzen.
//   ① droits par rôle : dokument_setzen accepte ou refuse EXACTEMENT comme
//     l'écriture de la clé entière (même compte, même RLS) — master,
//     statistiker (sans « dateien »), mitarbeiter ; anon n'exécute pas ;
//     SECURITY INVOKER ;
//   ② le résultat = `setze` du client : la fiche de même id remplacée à sa
//     place, les autres intactes, ou ajoutée en fin ; version +1 ;
//   ③ CAS : une version périmée → { ok:false, grund:'kollision' }, rien ne
//     bouge ; deux écritures sur la même version lue : une seule passe ;
//   ④ miroir allumé : le miroir range CE document (teil), la parité reste
//     à zéro écart, aucune autre ligne de ausgangsdokumente n'est retouchée ;
//   ⑤ ROUGE SANS LE CORRECTIF : sans `josan.dokument_teil`, le miroir
//     repasse par le rapprochement des deux listes (teil = false).
//   ⑥ le TEXTE : l'ordre des clés de la fiche posée et le texte des autres
//     fiches restent ceux du navigateur, à l'octet (jsonb les rangeait : le
//     client, qui compare par JSON.stringify, voyait « changé » à chaque
//     démarrage et réécrivait — mesuré au banc de démarrage).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const U = { master: "00000000-0000-4000-8000-0000033d0001", statistiker: "00000000-0000-4000-8000-0000033d0002", ma: "00000000-0000-4000-8000-0000033d0003" };
const KEY = "state:dokumente";
let db;
const als = async (sub, sql, p = []) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await db.query(sql, p)).rows; } finally { await db.exec("reset role"); }
};
const dok = (i, extra = {}) => ({ id: "dok-" + i, wurzel: "dok-" + i, version: 1, modellVersion: 1, vorlage: "JOS-QM-CL-BAU-001",
  vorlageVersion: "3", zustand: "Entwurf", felder: { a: { wert: "w" + i } }, verlauf: [], ...extra });
const admin = async (sql, p = []) => { await db.query("select set_config('request.jwt.claims', '', false)"); return (await db.query(sql, p)).rows; };
const zeile = async () => { const r = (await db.query("select value, version from public.app_state where key = $1", [KEY])).rows[0]; return { liste: JSON.parse(r.value), v: Number(r.version) }; };
const setzen = (sub, d, v) => als(sub, "select public.dokument_setzen($1, $2, $3) r", [KEY, JSON.stringify(d), v]).then((r) => r[0].r);
const ganz = async (sub, liste, v) => (await als(sub, "update public.app_state set value = $1, version = $2 + 1 where key = $3 and version = $2 returning version", [JSON.stringify(liste), v, KEY])
  .catch(() => [])).length;   // refusée par la RLS (0 ligne) ou par un déclencheur (exception) : pas de droit
const zuruecksetzen = async () => {
  await admin("update public.app_state set value = $1 where key = $2", [JSON.stringify([dok(1), dok(2), dok(3)]), KEY]);
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [k, id] of Object.entries(U)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, k + "@r33.test"]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4)",
      [id, k + "@r33.test", k === "ma" ? "mitarbeiter" : "disposition", k === "ma" ? null : k]);
  }
  await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", [KEY, JSON.stringify([dok(1), dok(2), dok(3)])]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("20261029160200 · dokument_setzen", () => {
  it("① même droit que l'écriture de la clé entière, rôle par rôle ; anon non ; invoker", async () => {
    // La RLS du KV laisse tout compte connecté écrire state:dokumente (le droit
    // « dateien » est jugé par la porte du client, torWache, avant d'écrire).
    // Pour montrer que dokument_setzen passe bien par la RLS de l'appelant, une
    // règle restrictive de banc interdit l'écriture au statistiker, le temps du test.
    await admin(`create policy r33_bank_verbot on public.app_state as restrictive for update to authenticated
      using (auth.uid() is distinct from '${U.statistiker}'::uuid)`);
    const darf = {};
    for (const [rolle, sub] of Object.entries(U)) {
      await zuruecksetzen();
      const { liste, v } = await zeile();
      const darfGanz = (await ganz(sub, liste, v)) === 1;
      await admin("update public.app_state set version = $1 where key = $2", [v, KEY]);
      const r = await setzen(sub, dok(2, { zustand: "gesendet" }), v).catch((e) => ({ ok: false, fehler: String(e.message) }));
      expect(!!r.ok, rolle + " : " + JSON.stringify(r)).toBe(darfGanz);
      darf[rolle] = darfGanz;
      await admin("update public.app_state set version = $1 where key = $2", [v, KEY]);
    }
    await admin("drop policy r33_bank_verbot on public.app_state");
    expect(darf, "un oui, un non, chacun le même par les deux chemins").toEqual({ master: true, statistiker: false, ma: true });
    const anon = (await db.query("select has_function_privilege('anon', 'public.dokument_setzen(text, text, bigint)', 'execute') a")).rows[0].a;
    expect(anon).toBe(false);
    expect((await db.query("select prosecdef from pg_proc where proname = 'dokument_setzen'")).rows[0].prosecdef).toBe(false);
  });

  it("② le résultat est celui de `setze` : remplacée à sa place, ou ajoutée ; version +1", async () => {
    await zuruecksetzen();
    let { v } = await zeile();
    const neu2 = dok(2, { zustand: "gesendet", felder: { a: { wert: "neu" } } });
    expect(await setzen(U.master, neu2, v)).toEqual({ ok: true, version: v + 1 });
    let z = await zeile();
    expect(z.liste).toEqual([dok(1), neu2, dok(3)]);
    expect(z.v).toBe(v + 1);
    v = z.v;
    expect((await setzen(U.master, dok(9), v)).ok).toBe(true);
    z = await zeile();
    expect(z.liste.map((d) => d.id)).toEqual(["dok-1", "dok-2", "dok-3", "dok-9"]);
  });

  it("③ CAS : version périmée → kollision, rien ne bouge ; deux écritures sur la même version : une seule", async () => {
    await zuruecksetzen();
    const { liste, v } = await zeile();
    expect(await setzen(U.master, dok(1, { zustand: "abgelehnt" }), v - 1)).toEqual({ ok: false, grund: "kollision" });
    expect((await zeile()).liste).toEqual(liste);
    expect((await setzen(U.master, dok(1, { zustand: "gesendet" }), v)).ok).toBe(true);
    expect(await setzen(U.master, dok(1, { zustand: "archiviert" }), v)).toEqual({ ok: false, grund: "kollision" });
    expect((await zeile()).liste[0].zustand).toBe("gesendet");
    await expect(setzen(U.master, { zustand: "ohne id" }, v + 1)).rejects.toThrow(/sans id/);
    await expect(als(U.master, "select public.dokument_setzen('state:anderes', '{\"id\":\"x\"}', 1)")).rejects.toThrow(/non admise/);
  });

  it("④ + ⑤ miroir allumé : CE document seul, parité à zéro ; sans le signal, le rapprochement complet", async () => {
    await zuruecksetzen();
    await admin("insert into public.app_config (key, value) values ('kv_spiegel', '{\"dokumente\":\"an\"}'::jsonb) on conflict (key) do update set value = excluded.value");
    await admin("select public.kv_spiegel_angleichen('dokumente', true)");
    await admin("update public.ausgangsdokumente set updated_at = '2026-01-01'");
    const { v } = await zeile();
    expect((await setzen(U.master, dok(3, { zustand: "unterschrieben" }), v)).ok).toBe(true);
    const ber = (await db.query("select id, zustand, updated_at > '2026-01-02' as neu from public.ausgangsdokumente order by id")).rows;
    expect(ber.filter((r) => r.neu).map((r) => r.id), JSON.stringify((await db.query("select domaene, sqlstate, meldung from public.kv_spiegel_fehler")).rows)).toEqual(["dok-3"]);
    expect(ber.find((r) => r.id === "dok-3").zustand).toBe("unterschrieben");
    const par = (await db.query("select public.kvs_dokumente_paritaet() p")).rows[0].p;
    expect({ fehlt: par.fehlt, ueberzaehlig: par.ueberzaehlig, abweichend: par.abweichend }).toEqual({ fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
    // le miroir lit le signal de la transaction — et seulement lui
    const alt = JSON.stringify([dok(1), dok(2)]), neu = JSON.stringify([dok(1), dok(2, { zustand: "gesendet" })]);
    expect((await db.query("select public.kvs_dokumente($1, $2, 99, $3) r", [alt, neu, KEY])).rows[0].r.teil).toBe(false);
    await db.query("begin");
    await db.query("select set_config('josan.dokument_teil', 'dok-2', true), set_config('josan.dokument_teil_daten', $1, true)", [JSON.stringify(dok(2, { zustand: "gesendet" }))]);
    // 27.10.2026 (R3.4, 20261029160410) : le signal porte aussi l'empreinte de la ligne écrite ;
    // une ligne réécrite par un déclencheur AVANT (empreinte autre) ne prend pas le raccourci.
    await db.query("select set_config('josan.dokument_teil_md5', md5($1), true)", [neu + " "]);
    expect((await db.query("select public.kvs_dokumente($1, $2, 99, $3) r", [alt, neu, KEY])).rows[0].r.teil).toBe(false);
    await db.query("select set_config('josan.dokument_teil_md5', md5($1), true)", [neu]);
    expect((await db.query("select public.kvs_dokumente($1, $2, 99, $3) r", [alt, neu, KEY])).rows[0].r).toMatchObject({ teil: true, geschrieben: 1 });
    await db.query("rollback");
  });

  it("⑥ le texte reste celui du navigateur, à l'octet (ordre des clés compris)", async () => {
    const roh = JSON.stringify([dok(1, { felder: { z: { wert: 1 }, a: { wert: 2 } } }), dok(2), dok(3)]);
    await admin("update public.app_state set value = $1 where key = $2", [roh, KEY]);
    const { v } = await zeile();
    const neu = { zustand: "gesendet", id: "dok-2", felder: { zz: 1, b: 2, a: 3 }, version: 1 };
    expect((await setzen(U.master, neu, v)).ok).toBe(true);
    const text = (await db.query("select value from public.app_state where key = $1", [KEY])).rows[0].value;
    const erwartet = JSON.parse(roh); erwartet[1] = neu;
    expect(text).toBe(JSON.stringify(erwartet));
    expect((await setzen(U.master, dok(7, { felder: { y: 1, b: 2 } }), v + 1)).ok).toBe(true);
    const text2 = (await db.query("select value from public.app_state where key = $1", [KEY])).rows[0].value;
    expect(text2).toBe(JSON.stringify([...erwartet, dok(7, { felder: { y: 1, b: 2 } })]));
    await admin("update public.app_state set value = '[]', version = version + 1 where key = $1", [KEY]);
    const leer = await zeile();
    expect((await setzen(U.master, dok(8), leer.v)).ok).toBe(true);
    expect((await db.query("select value from public.app_state where key = $1", [KEY])).rows[0].value).toBe(JSON.stringify([dok(8)]));
  });
});
