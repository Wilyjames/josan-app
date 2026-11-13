// ============================================================
//  M1.ba-02 · 12.11.2026 — S-CHANTIER dat-04, LE VERT D'APRÈS de
//  supabase/migrations/20261112418540_s_chantier_foto_eigen_schalter.sql
//  (OUI de M2, via M1 14:44Z : foto:<maId> exige mitarbeiter.write ; foto:d:<email> au
//  titulaire ou à sonder.vollzugriff). Interrupteur read_from["chantier:foto_eigen"] = "an",
//  STANDARD AUS. Monde COMPLET, droits de PRODUCTION, données INVENTÉES. × 16 comptes.
//   AUS : exactement aujourd'hui (banc témoin : les 15 profils Dispo écrivent tout portrait).
//   EIN : chacun SON portrait Dispo ; les portraits des Mitarbeiter à mitarbeiter.write ; tout à
//         sonder.vollzugriff ; la règle du Mitarbeiter inchangée ; file:* et hors session inchangés.
//   KV (app_state, déclencheur) ET juge du bucket (kv_dateien_schreibbar). Retour, rejeu, garde.
//   ROUGE sans le fichier de migration, VERT avec.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261112418540_s_chantier_foto_eigen_schalter.sql";
const KLE = "chantier:foto_eigen";
const DISPO = [...DROLES];
const ALLE = [...DROLES, "ma"];
const VOLL = ["chefin", "master"];                                  // sonder.vollzugriff (prod)
const MAW = ["chefin", "master", "teamleiter", "verwaltung"];        // mitarbeiter.write (prod)
const BILD = '"data:image/png;base64,XXX"';
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const w = async (s, p) => Object.values((await q(s, p))[0])[0];
/** Dans la session de `wer`, transaction ANNULÉE : le résultat, ou le SQLSTATE. */
const probe = (wer, fn) => als(db, wer, async () => {
  await db.exec("begin");
  try { return await fn(); } catch (e) { return e.code || String(e.message); } finally { await db.exec("rollback"); }
});
const jeKonto = async (fn, konten = ALLE) => { const aus = {}; for (const r of konten) aus[r] = await probe(r, fn); return aus; };
const mit = (o, wert) => Object.keys(o).filter((k) => o[k] === wert).sort();
const kvUpd = (key, wert) => async () => (await db.query("update public.app_state set value = $2 where key = $1", [key, wert])).affectedRows;
const kvIns = (key) => async () => (await db.query("insert into public.app_state (key, value) values ($1, $2)", [key, BILD])).affectedRows;
const bucket = (name) => async () => (await q("select public.kv_dateien_schreibbar($1) r", [name]))[0].r;
async function schalter(an) {
  if (an) await q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, 'an'))
                   on conflict (key) do update set value = public.app_config.value || excluded.value`, [KLE]);
  else await q("update public.app_config set value = value - $1::text where key = 'read_from'", [KLE]);
}
const ein = async (fn) => { await schalter(true); try { return await fn(); } finally { await schalter(false); } };
const sortiert = (a) => [...a].sort();

beforeAll(async () => {
  db = await basisAufbauen();
  // les portraits, posés hors session (comme l'übernahme en service_role)
  await db.exec(`insert into public.app_state (key, value) values
    ('foto:anna-a', '"data:image/png;base64,AAA"'), ('foto:bert-b', '"data:image/png;base64,BBB"'),
    ('foto:d:master@df.test', '"data:image/png;base64,MMM"'), ('foto:d:teamleiter@df.test', '"data:image/png;base64,TTT"')`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("dat-04 · prémisses", () => {
  it("l'interrupteur existe, AUS par défaut ; ni anon ni authenticated n'appellent le déclencheur", async () => {
    expect(await w("select public.chantier_foto_eigen_an()")).toBe(false);
    expect(await w("select has_function_privilege('anon', 'public.chantier_foto_eigen_an()', 'execute')")).toBe(false);
    expect(await w("select has_function_privilege('anon', 'public.kv_dateien_foto_urteil(text)', 'execute')")).toBe(false);
    for (const r of ["anon", "authenticated"]) expect(await w("select has_function_privilege($1, 'public.app_state_foto_eigen_trg()', 'execute')", [r]), r).toBe(false);
  });
  it("les droits de prod : mitarbeiter.write et sonder.vollzugriff sont bien ceux que le banc nomme", async () => {
    const hat = async (perm) => { const ok = []; for (const r of DISPO) if (await als(db, r, () => w("select public.authorize($1)", [perm]))) ok.push(r); return ok.sort(); };
    expect(await hat("mitarbeiter.write")).toEqual(MAW);
    expect(await hat("sonder.vollzugriff")).toEqual(VOLL);
  });
  it("un déclencheur BEFORE INSERT OR UPDATE sur app_state, borné aux clés foto:* ; le juge du bucket a la clause, une fois", async () => {
    const t = await q("select tgname, pg_get_triggerdef(oid) d from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_15f_app_state_foto_eigen'");
    expect(t.length).toBe(1);
    expect(t[0].d).toMatch(/BEFORE INSERT OR UPDATE/);
    expect(t[0].d).toContain("'foto:%'");
    const d = await w("select pg_get_functiondef('public.kv_dateien_schreibbar(text)'::regprocedure)");
    expect(d.split("kv_dateien_foto_urteil").length - 1).toBe(1);
    expect(d).toContain("kv_dateien_fremd_urteil(p_name)");
  });
});

describe("dat-04 · AUS = aujourd'hui (banc témoin)", () => {
  it("× 16 : les 15 profils Dispo écrasent et vident foto:anna-a et foto:d:master@df.test (KV), le bucket les juge écrivables ; le MA : le sien seul", async () => {
    await schalter(false);
    for (const n of ["foto:anna-a", "foto:d:master@df.test"]) {
      expect(mit(await jeKonto(kvUpd(n, BILD), DISPO), 1), "kv " + n).toEqual(sortiert(DISPO));
      expect(mit(await jeKonto(kvUpd(n, null), DISPO), 1), "kv null " + n).toEqual(sortiert(DISPO));
      expect(mit(await jeKonto(bucket(n), DISPO), true), "bucket " + n).toEqual(sortiert(DISPO));
    }
    expect(await probe("ma", kvUpd("foto:anna-a", BILD))).toBe(1);
    expect(await probe("ma", kvUpd("foto:bert-b", BILD))).toBe("42501");
  });
});

describe("dat-04 · EIN", () => {
  it("foto:d:<email> : le titulaire et sonder.vollzugriff, personne d'autre — KV (écraser, vider) et bucket", async () => {
    await ein(async () => {
      for (const [n, wer] of [["foto:d:master@df.test", "master"], ["foto:d:teamleiter@df.test", "teamleiter"]]) {
        const soll = sortiert(new Set([wer, ...VOLL]));
        expect(mit(await jeKonto(kvUpd(n, BILD)), 1), "kv " + n).toEqual(soll);
        expect(mit(await jeKonto(kvUpd(n, null)), 1), "kv null " + n).toEqual(soll);
        expect(mit(await jeKonto(bucket(n), DISPO), true), "bucket " + n).toEqual(soll);
        const nein = await jeKonto(kvUpd(n, BILD), DISPO.filter((r) => !soll.includes(r)));
        expect(Object.values(nein).every((v) => v === "42501"), "42501 " + n).toBe(true);
      }
    });
  });
  it("foto:d:<email> : un nouveau portrait — le titulaire le pose (casse ignorée), un autre non", async () => {
    await ein(async () => {
      expect(await probe("einsatzleiter", kvIns("foto:d:einsatzleiter@df.test"))).toBe(1);
      expect(await probe("einsatzleiter", kvIns("foto:d:Einsatzleiter@DF.test"))).toBe(1);
      expect(await probe("statistiker", kvIns("foto:d:einsatzleiter@df.test"))).toBe("42501");
      expect(await probe("statistiker", bucket("demo:foto:d:einsatzleiter@df.test"))).toBe(false);
      expect(await probe("einsatzleiter", bucket("demo:foto:d:einsatzleiter@df.test"))).toBe(true);
    });
  });
  it("foto:<maId> : mitarbeiter.write (et sonder.vollzugriff), plus le Mitarbeiter titulaire — KV et bucket", async () => {
    await ein(async () => {
      expect(mit(await jeKonto(kvUpd("foto:anna-a", BILD)), 1)).toEqual(sortiert([...MAW, "ma"]));
      expect(mit(await jeKonto(kvUpd("foto:anna-a", null)), 1)).toEqual(sortiert([...MAW, "ma"]));
      expect(mit(await jeKonto(bucket("foto:anna-a"), DISPO), true)).toEqual(MAW);
      expect(mit(await jeKonto(kvUpd("foto:bert-b", BILD)), 1)).toEqual(MAW);
    });
  });
  it("la règle du Mitarbeiter ne bouge pas : le sien oui, celui d'un autre non, un portrait Dispo non", async () => {
    await ein(async () => {
      expect(await probe("ma", kvUpd("foto:anna-a", BILD))).toBe(1);
      expect(await probe("ma", kvUpd("foto:bert-b", BILD))).toBe("42501");
      expect(await probe("ma", kvUpd("foto:d:master@df.test", BILD))).toBe("42501");
    });
  });
  it("hors foto:* rien ne change (file:*, state:*) ; hors session client (service), le portrait reste écrivable", async () => {
    const DATEI = JSON.stringify({ name: "x", type: "text/plain", data: "data:text/plain;base64,QUJD" });
    const fileIns = async () => (await db.query("insert into public.app_state (key, value) values ('file:neu', $1)", [DATEI])).affectedRows;
    const aus = await jeKonto(fileIns);
    const bAus = await jeKonto(bucket("file:neu"));
    await ein(async () => {
      expect(await jeKonto(fileIns)).toEqual(aus);
      expect(await jeKonto(bucket("file:neu"))).toEqual(bAus);
      expect(await w("select public.kv_dateien_foto_urteil('state:lohn')")).toBe(true);
      await db.exec("begin");
      try { expect((await db.query("update public.app_state set value = $1 where key = 'foto:d:master@df.test'", [BILD])).affectedRows).toBe(1); }
      finally { await db.exec("rollback"); }
    });
  });
});

describe("dat-04 · retour, rejeu, garde", () => {
  it("retour (clé retirée) : statistiker réécrit de nouveau foto:d:master@df.test", async () => {
    await schalter(true);
    expect(await probe("statistiker", kvUpd("foto:d:master@df.test", BILD))).toBe("42501");
    await schalter(false);
    expect(await probe("statistiker", kvUpd("foto:d:master@df.test", BILD))).toBe(1);
  });
  it("la migration rejouée deux fois ne change rien (un déclencheur, une clause)", async () => {
    const vor = await w("select pg_get_functiondef('public.kv_dateien_schreibbar(text)'::regprocedure)");
    await spielen(db, MIG);
    await spielen(db, MIG);
    expect(await w("select pg_get_functiondef('public.kv_dateien_schreibbar(text)'::regprocedure)")).toBe(vor);
    expect(await w("select count(*)::int from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_15f_app_state_foto_eigen'")).toBe(1);
    expect(mit(await jeKonto(kvUpd("foto:d:master@df.test", BILD), DISPO), 1)).toEqual(sortiert(DISPO));
  });
  it("garde : si kv_dateien_schreibbar a un autre corps que 20261107115100, la migration s'arrête sans rien changer", async () => {
    await db.exec("begin");
    try {
      await db.exec(`create or replace function public.kv_dateien_schreibbar(p_name text) returns boolean language sql stable
                     security definer set search_path = public, pg_temp as $$ select false; $$`);
      await expect(spielen(db, MIG)).rejects.toThrow(/418540/);
    } finally { await db.exec("rollback"); }
    expect(await w("select pg_get_functiondef('public.kv_dateien_schreibbar(text)'::regprocedure)")).toContain("kv_dateien_foto_urteil");
  });
});
