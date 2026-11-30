// ============================================================
//  CLIENT-FEHLER-ZÄHLER (M3, 30.11.2026) — 20261130040000 sur le monde de la
//  matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
//   ① AUS (défaut) : rien écrit, ni compteur ni minute ;
//   ② AN : upsert n += k au jour de Berlin ; liste blanche (rpc:/tab: existants,
//     kv: de la liste, le reste → sonstige ; un nom ne passe jamais) ;
//   ③ sqlstate : 5 caractères [0-9A-Z], netz, timeout_client — le reste écarté ;
//   ④ bornes : 50 entrées (22023), k ≤ 100, 1 000 par appel, 600 appels/minute,
//     1 000 lignes neuves par jour ;
//   ⑤ droits : anon refusé ; tout compte connecté compte ; LIRE (table ou
//     client_fehler_uebersicht) : master et chefin (config.write) seulement —
//     jamais un Mitarbeiter ;
//   ⑥ rétention : > 90 jours supprimés, CETTE table (et sa minute) seulement ;
//     la pflege n'est exécutable par personne ;
//   ⑦ la migration : aucun DELETE hors du corps de la pflege, liste KV = miroir
//     du client, rejouable.
//    env -u CHROME_PATH TZ=Europe/Berlin npx vitest run --maxWorkers=2 src/__tests__/fehler-zaehler-1130/fehler-zaehler-pglite.test.js
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { weltAufbauen, als, code } from "../m2-s-droits/_welt.js";
import { KV_PRAEFIXE } from "../../lib/fehlerZaehler.js";

const MIG = "supabase/migrations/20261130040000_client_fehler_zaehler.sql";
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const HEUTE = "(now() at time zone 'Europe/Berlin')::date";
const schalter = (an) => an
  ? q(`insert into public.app_config (key, value) values ('read_from', '{"diag:fehler_zaehler":"an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`)
  : q("update public.app_config set value = value - 'diag:fehler_zaehler' where key = 'read_from'");
const zaehlen = (wer, e) => als(db, wer, async () => {
  try { return { ok: (await q("select public.client_fehler_zaehlen($1::jsonb) r", [JSON.stringify(e)]))[0].r }; }
  catch (x) { return { code: x.code }; }
});
const uebersicht = (wer, t = 7) => als(db, wer, async () => {
  try { return { ok: await q("select * from public.client_fehler_uebersicht($1)", [t]) }; } catch (x) { return { code: x.code }; }
});
const tabelleLesen = (wer) => als(db, wer, async () => {
  try { return { ok: await q("select * from public.client_fehler_zaehler") }; } catch (x) { return { code: x.code }; }
});
const zeilen = () => q("select ziel, sqlstate, n::int from public.client_fehler_zaehler order by ziel, sqlstate");
const leeren = () => db.exec("delete from public.client_fehler_zaehler; delete from public.client_fehler_takt");

beforeAll(async () => { db = await weltAufbauen(); }, 900000);
afterAll(async () => { if (db) await db.close(); });
beforeEach(async () => { await leeren(); await schalter(true); });

describe("① AUS (défaut)", () => {
  it("la RPC répond « aus » et n'écrit rien, ni compteur ni minute", async () => {
    await schalter(false);
    expect(await zaehlen("ma", [{ ziel: "rpc:client_fehler_zaehlen", sqlstate: "42501", k: 3 }]))
      .toEqual({ ok: { ok: true, zaehler: "aus", gezaehlt: 0, verworfen: 0 } });
    expect(await zeilen()).toEqual([]);
    expect(await q("select * from public.client_fehler_takt")).toEqual([]);
  });
});

describe("② AN : upsert et liste blanche", () => {
  it("n += k, au jour de Berlin", async () => {
    const e = [{ ziel: "rpc:client_fehler_zaehlen", sqlstate: "57014", k: 2 }];
    expect((await zaehlen("ma", e)).ok).toMatchObject({ zaehler: "an", gezaehlt: 2 });
    expect((await zaehlen("teamleiter", e)).ok).toMatchObject({ gezaehlt: 2 });
    expect(await q(`select tag = ${HEUTE} heute, n::int from public.client_fehler_zaehler`)).toEqual([{ heute: true, n: 4 }]);
  });
  it("rpc:/tab: existants et kv: de la liste passent ; inexistant, hors liste, nom, texte libre → sonstige", async () => {
    const r = await zaehlen("ma", [
      { ziel: "rpc:client_fehler_uebersicht", sqlstate: "42501" },
      { ziel: "tab:app_state", sqlstate: "42501" },
      { ziel: "kv:chat:konv", sqlstate: "P0001" },
      { ziel: "kv:state:lohnsaetze", sqlstate: "P0001" },
      { ziel: "kv:ma", sqlstate: "P0001" },
      { ziel: "rpc:gibt_es_nicht", sqlstate: "42501" },
      { ziel: "tab:keine_tabelle", sqlstate: "42501" },
      { ziel: "kv:chat:konv:abc_Mueller", sqlstate: "23514" },
      { ziel: "kv:ma:Anna Arndt", sqlstate: "23514" },
      { ziel: "Anna Arndt", sqlstate: "23514" },
      { ziel: "rpc:Robert'); drop table x;--", sqlstate: "23514" },
      { ziel: 42, sqlstate: "23514" },
      { sqlstate: "23514" },
    ]);
    expect(r.ok).toMatchObject({ zaehler: "an", gezaehlt: 13, verworfen: 0 });
    expect(await zeilen()).toEqual([
      { ziel: "kv:chat:konv", sqlstate: "P0001", n: 1 },
      { ziel: "kv:ma", sqlstate: "P0001", n: 1 },
      { ziel: "kv:state:lohnsaetze", sqlstate: "P0001", n: 1 },
      { ziel: "rpc:client_fehler_uebersicht", sqlstate: "42501", n: 1 },
      { ziel: "sonstige", sqlstate: "23514", n: 6 },
      { ziel: "sonstige", sqlstate: "42501", n: 2 },
      { ziel: "tab:app_state", sqlstate: "42501", n: 1 },
    ]);
    const alles = JSON.stringify(await q("select * from public.client_fehler_zaehler"));
    for (const w of ["Mueller", "Anna", "Arndt", "abc", "drop", "gibt_es_nicht"]) expect(alles).not.toContain(w);
  });
});

describe("③ sqlstate", () => {
  it("5 caractères [0-9A-Z], netz, timeout_client ; le reste est écarté", async () => {
    const r = await zaehlen("ma", ["42501", "PT409", "netz", "timeout_client", "PGRST202", "4250", "42501x", "p0001", "", null, "Netz"]
      .map((s) => ({ ziel: "tab:app_state", sqlstate: s })));
    expect(r.ok).toMatchObject({ gezaehlt: 4, verworfen: 7 });
    expect((await zeilen()).map((z) => z.sqlstate)).toEqual(["42501", "PT409", "netz", "timeout_client"]);
  });
});

describe("④ bornes", () => {
  it("plus de 50 entrées, ou pas un tableau : 22023", async () => {
    expect(await zaehlen("ma", Array.from({ length: 51 }, () => ({ ziel: "sonstige", sqlstate: "42501" })))).toEqual({ code: "22023" });
    expect(await zaehlen("ma", { ziel: "sonstige", sqlstate: "42501" })).toEqual({ code: "22023" });
    expect(await zeilen()).toEqual([]);
  });
  it("k ≤ 100 par entrée, 1 000 par appel ; k illisible = 1", async () => {
    expect((await zaehlen("ma", [{ ziel: "sonstige", sqlstate: "42501", k: 5000 }, { ziel: "sonstige", sqlstate: "P0001", k: "x" }, { ziel: "sonstige", sqlstate: "P0001", k: -4 }])).ok)
      .toMatchObject({ gezaehlt: 102 });
    await leeren();
    const r = await zaehlen("ma", Array.from({ length: 12 }, () => ({ ziel: "sonstige", sqlstate: "42501", k: 100 })));
    expect(r.ok).toMatchObject({ gezaehlt: 1000, verworfen: 2 });
    expect(await zeilen()).toEqual([{ ziel: "sonstige", sqlstate: "42501", n: 1000 }]);
  });
  it("au plus 600 appels par minute en tout : au-delà « gedrosselt », rien écrit", async () => {
    await q("insert into public.client_fehler_takt (minute, n) values (date_trunc('minute', now()), 600)");
    expect((await zaehlen("ma", [{ ziel: "sonstige", sqlstate: "42501" }])).ok).toMatchObject({ zaehler: "gedrosselt", gezaehlt: 0 });
    expect(await zeilen()).toEqual([]);
    expect(Object.keys((await q("select * from public.client_fehler_takt"))[0]).sort()).toEqual(["minute", "n"]);
  });
  it("au plus 1 000 lignes neuves par jour ; les lignes existantes comptent encore", async () => {
    await q(`insert into public.client_fehler_zaehler (tag, ziel, sqlstate, n)
      select ${HEUTE}, 'rpc:r' || g, '42501', 1 from generate_series(1, 1000) g`);
    const r = await zaehlen("ma", [{ ziel: "tab:app_state", sqlstate: "42501" }, { ziel: "rpc:r7", sqlstate: "42501" }]);
    expect(r.ok).toMatchObject({ gezaehlt: 0 });   // rpc:r7 n'existe pas → sonstige, neuve aussi
    await q(`update public.client_fehler_zaehler set ziel = 'tab:app_state' where ziel = 'rpc:r1'`);
    expect((await zaehlen("ma", [{ ziel: "tab:app_state", sqlstate: "42501", k: 3 }, { ziel: "sonstige", sqlstate: "42501" }])).ok).toMatchObject({ gezaehlt: 3 });
    expect((await q(`select count(*)::int c from public.client_fehler_zaehler where tag = ${HEUTE}`))[0].c).toBe(1000);
    expect((await q("select n::int from public.client_fehler_zaehler where ziel = 'tab:app_state'"))[0].n).toBe(4);
  });
});

describe("⑤ droits", () => {
  it("anon : refusé ; tout compte connecté compte (même un Mitarbeiter)", async () => {
    expect(await zaehlen("anon", [{ ziel: "sonstige", sqlstate: "42501" }])).toEqual({ code: "42501" });
    for (const w of ["ma", "ma2", "teamleiter", "master"]) expect((await zaehlen(w, [{ ziel: "sonstige", sqlstate: "42501" }])).ok, w).toMatchObject({ zaehler: "an" });
  });
  it("lire : master et chefin (config.write) ; un Mitarbeiter jamais, les autres profils non plus", async () => {
    await zaehlen("ma", [{ ziel: "tab:app_state", sqlstate: "57014", k: 5 }]);
    for (const w of ["master", "chefin"]) {
      expect((await uebersicht(w)).ok, w).toEqual([{ tag: expect.anything(), ziel: "tab:app_state", sqlstate: "57014", n: 5 }]);
      expect((await tabelleLesen(w)).ok, w).toHaveLength(1);
    }
    for (const w of ["ma", "ma2", "teamleiter", "einsatzleiter", "lohn", "verwaltung", "qm", "inaktiv", "ohne", "anon"]) {
      expect(await uebersicht(w), w).toEqual({ code: "42501" });
      const t = await tabelleLesen(w);
      expect(t.code === "42501" || (Array.isArray(t.ok) && t.ok.length === 0), w).toBe(true);
    }
  });
  it("aucune écriture directe sur les tables, pour personne côté client", async () => {
    for (const w of ["ma", "master", "chefin"]) {
      expect(await als(db, w, () => code(q("insert into public.client_fehler_zaehler values (current_date, 'sonstige', '42501', 1)"))), w).toBe("42501");
      expect(await als(db, w, () => code(q("update public.client_fehler_zaehler set n = 0"))), w).toBe("42501");
      expect(await als(db, w, () => code(q("delete from public.client_fehler_zaehler"))), w).toBe("42501");
      expect(await als(db, w, () => code(q("select * from public.client_fehler_takt"))), w).toBe("42501");
    }
  });
  it("p_tage borné à 1..90", async () => {
    await q(`insert into public.client_fehler_zaehler values (${HEUTE} - 5, 'sonstige', '42501', 1), (${HEUTE} - 95, 'sonstige', 'P0001', 1)`);
    expect((await uebersicht("master", 1)).ok).toEqual([]);
    expect((await uebersicht("master", 7)).ok).toHaveLength(1);
    expect((await uebersicht("master", 1000)).ok).toHaveLength(1);
  });
});

describe("⑥ rétention", () => {
  it("> 90 jours supprimés, dans CETTE table seulement (et ses minutes de plus d'un jour)", async () => {
    await q(`insert into public.client_fehler_zaehler values (${HEUTE} - 91, 'sonstige', '42501', 1), (${HEUTE} - 90, 'sonstige', 'P0001', 2), (${HEUTE}, 'sonstige', '57014', 3)`);
    await q("insert into public.client_fehler_takt values (now() - interval '2 days', 4), (date_trunc('minute', now()), 1)");
    await q(`insert into public.kv_kollision_zaehler (schluessel_gefaltet, tag, n) values ('state:x', ${HEUTE} - 200, 1) on conflict do nothing`);
    const r = (await q("select public.client_fehler_zaehler_pflege() r"))[0].r;
    expect(r).toEqual({ zaehler_entfernt: 1, takt_entfernt: 1 });
    expect((await zeilen()).map((z) => z.sqlstate)).toEqual(["57014", "P0001"]);
    expect((await q("select count(*)::int c from public.kv_kollision_zaehler where schluessel_gefaltet = 'state:x'"))[0].c).toBe(1);
  });
  it("la pflege n'est exécutable par personne côté client ni par service_role", async () => {
    const f = (await q(`select has_function_privilege('authenticated', 'public.client_fehler_zaehler_pflege()', 'execute') a,
      has_function_privilege('anon', 'public.client_fehler_zaehler_pflege()', 'execute') n,
      has_function_privilege('service_role', 'public.client_fehler_zaehler_pflege()', 'execute') s`))[0];
    expect(f).toEqual({ a: false, n: false, s: false });
  });
});

describe("⑦ la migration", () => {
  const text = fs.readFileSync(MIG, "utf8");
  const ohneKommentar = text.replace(/--[^\n]*/g, "");
  it("aucun DELETE hors du corps de client_fehler_zaehler_pflege, et celui-ci ne vise que ses deux tables", () => {
    const pflege = /create or replace function public\.client_fehler_zaehler_pflege\(\)[\s\S]*?\n\$\$;/.exec(ohneKommentar)[0];
    expect(ohneKommentar.replace(pflege, "")).not.toMatch(/\bdelete\s+from\b|\btruncate\b/i);
    expect([...pflege.matchAll(/delete\s+from\s+([a-z_.]+)/gi)].map((m) => m[1])).toEqual(["public.client_fehler_zaehler", "public.client_fehler_takt"]);
  });
  it("la liste KV du serveur est le miroir exact de KV_PRAEFIXE (client)", () => {
    const roh = /c_kv constant text\[\] := array\[([\s\S]*?)\];/.exec(ohneKommentar)[1];
    expect([...roh.matchAll(/'([^']+)'/g)].map((m) => m[1])).toEqual([...KV_PRAEFIXE]);
    for (const p of KV_PRAEFIXE) expect(p, p).toMatch(/^[a-z][a-z0-9]*(:[a-z][a-z0-9]*)?$/);
  });
  it("aucun job de sauvegarde ; un seul job, la rétention", () => {
    expect([...ohneKommentar.matchAll(/cron\.schedule\('([^']+)'/g)].map((m) => m[1])).toEqual(["client-fehler-zaehler-pflege"]);
  });
  it("rejouable", async () => {
    expect(await code(db.exec(text))).toBe("ok");
  });
});
