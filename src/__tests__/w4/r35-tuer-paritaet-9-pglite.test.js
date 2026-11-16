// ============================================================
//  R3.5 · 28.10.2026 (perf login, condition de la coordination 04:34Z) —
//  LES NEUF LECTURES DIRECTES PAR LA PORTE : MÊMES OCTETS, AUCUNE ÉCRITURE.
//  kvTabellenLesen.js (IMMER_UEBER_TUER) envoie erinner, warueck, projekte,
//  ketten, conf2, fuelreq, personalakte, dokumentregister_zeiger, dossiers à
//  kv_tabellen_lesen (et sa variante versionnée) au lieu d'un GET app_state.
//  Pour chaque rôle (master, lohn, Mitarbeiter) et chaque clé, sur le SQL réel :
//   ① ligne visible par la RLS → la porte rend la MÊME valeur (octet pour
//     octet) et la même version, quelle 'kv' ;
//   ② ligne cachée → la porte rend la part (app_state_eigen_lesen) octet pour
//     octet, quelle 'eigen' ; sans part : da faux (comme un GET vide) ;
//   ③ la porte versionnée : version connue → 'unveraendert' sans valeur ;
//   ④ aucune écriture : app_state (valeurs, versions) et le journal des
//     écarts inchangés après toutes les lectures.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { IMMER_UEBER_TUER } from "../../data/kvTabellenLesen.js";

const ROLLEN = {
  master: { id: "00000000-0000-4000-8000-000003590001", sql: "insert into public.profiles (id, email, role, drole) values ($1, 'master@r35t.test', 'disposition', 'master')" },
  lohn: { id: "00000000-0000-4000-8000-000003590002", sql: "insert into public.profiles (id, email, role, drole) values ($1, 'lohn@r35t.test', 'disposition', 'lohn')" },
  mitarbeiter: { id: "00000000-0000-4000-8000-000003590003", sql: "insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@r35t.test', 'mitarbeiter', 'ma-1', 'Anna Muster')" },
};
const WERTE = {
  "state:erinner": { liste: [{ id: "e1", text: "Erinnerung", an: "ma-1" }] },
  "state:warueck": { eintraege: [{ id: "w1", maId: "ma-1" }, { id: "w2", maId: "ma-2" }] },
  "state:projekte": [{ id: "p1", name: "Projekt Nord" }],
  "state:ketten": { k1: { glieder: ["a", "b"] } },
  "state:conf2": { "13.07-19.07.26|0": { ok: true } },
  "state:fuelreq": { anfragen: [{ id: "a1", maId: "ma-1", liter: 40 }, { id: "a2", maId: "ma-2", liter: 55 }], konten: { "ma-1": 1 } },
  "state:personalakte": { dokumente: { "ma-1": [{ id: "d1" }], "ma-2": [{ id: "d2" }] }, medizinischZugriffe: [] },
  "state:dokumentregister_zeiger": { z1: { wurzel: "w1" } },
  "state:dossiers": [{ id: "do1", titel: "Dossier" }],
};

let db;
const admin = async (sql, p = []) => (await db.query(sql, p)).rows;
const als = async (rolle, fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ROLLEN[rolle].id, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
const schnappschuss = async () => JSON.stringify(await admin(
  "select (select jsonb_agg(jsonb_build_array(key, version, md5(coalesce(value, ''))) order by key) from public.app_state) a, (select count(*) from public.kv_lese_abweichungen) b"));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [n, r] of Object.entries(ROLLEN)) {
    await admin("insert into auth.users (id, email) values ($1, $2)", [r.id, n + "@r35t.test"]);
    await admin(r.sql, [r.id]);
  }
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "ma-1", name: "Anna Muster" }, { id: "ma-2", name: "Bert Beispiel" }] })]);
  for (const [k, v] of Object.entries(WERTE)) {
    await admin("insert into public.app_state (key, value, version) values ($1, $2, 3) on conflict (key) do update set value = excluded.value, version = 3", [k, JSON.stringify(v)]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("R3.5 · neuf lectures par la porte = GET, octet pour octet", () => {
  it("la liste du banc est celle du client", () => {
    expect([...IMMER_UEBER_TUER].sort()).toEqual(Object.keys(WERTE).sort());
  });

  for (const rolle of Object.keys(ROLLEN)) {
    it(`${rolle} : ①② même valeur, même version ; ③ inchangé sans valeur ; ④ aucune écriture`, async () => {
      const vorher = await schnappschuss();
      let gesehen = 0, teil = 0;
      for (const k of Object.keys(WERTE)) {
        const { direkt, eigen, tuer, tuerV } = await als(rolle, async () => {
          const direkt = (await db.query("select value, version from public.app_state where key = $1", [k])).rows[0] || null;
          let eigen = null;
          if (!direkt) { try { eigen = (await db.query("select public.app_state_eigen_lesen($1) r", [k])).rows[0].r; } catch { eigen = "fehler"; } }
          const tuer = (await db.query("select * from public.kv_tabellen_lesen($1::text[])", [[k]])).rows;
          const tuerV = direkt ? (await db.query("select * from public.kv_tabellen_lesen_versioniert($1::text[], $2::bigint[])", [[k], [Number(direkt.version)]])).rows : null;
          return { direkt, eigen, tuer, tuerV };
        });
        if (direkt) {
          gesehen++;
          expect(tuer, `${rolle} ${k}`).toHaveLength(1);
          expect(tuer[0].quelle, `${rolle} ${k}`).toBe("kv");
          expect(tuer[0].value, `${rolle} ${k} : octets`).toBe(direkt.value);
          expect(Number(tuer[0].version)).toBe(Number(direkt.version));
          expect(tuerV.map((z) => [z.key, z.quelle, z.value])).toEqual([[k, "unveraendert", null]]);
        } else if (eigen === "fehler") {
          expect(tuer, `${rolle} ${k} : part en échec → aucune ligne, le client relit`).toHaveLength(0);
        } else if (eigen && eigen.value != null) {
          teil++;
          expect(tuer[0].quelle, `${rolle} ${k}`).toBe("eigen");
          expect(tuer[0].value, `${rolle} ${k} : octets de la part`).toBe(eigen.value);
        } else {
          expect(tuer.map((z) => [z.quelle, z.da]), `${rolle} ${k}`).toEqual([["verweigert", false]]);
        }
      }
      process.stderr.write(`R35 Tür-Parität ${rolle} : ${gesehen} Zeile, ${teil} Part, ${Object.keys(WERTE).length - gesehen - teil} verweigert/leer\n`);
      expect(await schnappschuss(), `${rolle} : aucune écriture`).toBe(vorher);
      if (rolle !== "mitarbeiter") expect(gesehen, rolle).toBeGreaterThan(5);
      else expect(gesehen + teil, "le MA lit au moins une clé (ligne ou part)").toBeGreaterThan(0);
    }, 120000);
  }
});
