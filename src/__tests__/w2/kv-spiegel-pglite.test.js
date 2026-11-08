// ============================================================
//  PLAN KV (audit Welle 2, 26.10.2026) — ÉTAPES 2 À 5, LE MIROIR KV → TABLES.
//
//  Migrations 20261026230000 (socle), 230100 (state:dokumente →
//  ausgangsdokumente), 230200 (plan:praesenz:* → plan_praesenz), 230300
//  (state:dispoprofiles → dispo_profile), 230400 (glocke_meldungen : la cloche
//  lisible sans state:notifv2). Ce banc prouve le gabarit ③ et ⑤ :
//   · ÉTEINT par défaut : le KV s'écrit comme avant, aucune ligne ne naît ;
//   · ALLUMÉ : chaque écriture du KV se recopie, entrée par entrée ; une
//     entrée refusée est notée et n'arrête ni les autres ni l'écriture du KV ;
//   · une copie plus vieille n'écrase jamais une plus récente ;
//   · le backfill rattrape l'existant et la parité dit 0 écart ;
//   · les tables se LISENT sous la règle de la clé, ne s'écrivent pas.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const CHEF = "00000000-0000-4000-8000-000000230001";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };

async function als(sub, fn) {
  const claims = JSON.stringify({ sub, user_role: "verwaltung", role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

let v = 100;
async function kvSchreiben(key, wert) {
  v += 1;
  await db.query(
    `insert into public.app_state (key, value, version) values ($1, $2, $3)
     on conflict (key) do update set value = excluded.value, version = excluded.version`,
    [key, JSON.stringify(wert), v]);
}
const schalter = (an) => db.query(
  `insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
   on conflict (key) do update set value = excluded.value`, [JSON.stringify(an)]);
const paritaet = async (dom) => (await eins("select public.kv_spiegel_angleichen($1, false) r", [dom])).r.paritaet;

const dok = (id, extra = {}) => ({
  id, wurzel: id, vorgaenger: null, version: 1, modellVersion: 1, vorlage: "JOS-QM-CL-BAU-001",
  vorlageVersion: "3", akte: "AK-1", baustelle: "0|1", sids: ["s1"], zeitraum: { von: "2026-10-26" },
  felder: { a: { wert: 1 } }, tabellen: null, zuErgaenzen: [], zustand: "Entwurf",
  erstelltAm: "2026-10-26T08:00:00.000Z", erstelltVon: "X", geaendertAm: null, ausgabe: null,
  rueckgabe: null, verlauf: [], verteilt: [], umlauf: [], unterschriften: [], ...extra,
});

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec(`
    insert into auth.users (id, email) values ('${CHEF}', 'chef-kv@test');
    insert into public.profiles (id, email, role, drole) values ('${CHEF}', 'chef-kv@test', 'dispo', 'verwaltung');
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Plan KV · le socle", () => {
  it("ÉTEINT par défaut : le KV s'écrit, aucune ligne ne naît", async () => {
    await kvSchreiben("state:dokumente", [dok("dok-aus")]);
    expect(Number((await eins("select count(*) n from public.ausgangsdokumente")).n)).toBe(0);
    expect((await eins("select value from public.app_state where key = 'state:dokumente'")).value).toContain("dok-aus");
  });

  it("le backfill sans « anwenden » mesure et n'écrit rien", async () => {
    const r = (await eins("select public.kv_spiegel_angleichen('dokumente', false) r")).r;
    expect(r.angewendet).toBe(false);
    expect(r.paritaet).toMatchObject({ kv: 1, tabelle: 0, fehlt: 1 });
    expect(Number((await eins("select count(*) n from public.ausgangsdokumente")).n)).toBe(0);
  });

  it("aucun rôle d'API n'atteint le backfill ni les fonctions du miroir", async () => {
    await als(CHEF, async () => {
      expect(await fehler(q("select public.kv_spiegel_angleichen('dokumente', true)"))).toMatch(/permission/);
      expect(await fehler(q("select public.kvs_dokumente(null, '[]', 1, 'state:dokumente')"))).toMatch(/permission/);
      expect(await fehler(q("select public.kvs_dokumente_paritaet()"))).toMatch(/permission/);
    });
  });
});

describe("Plan KV · étape 2 — state:dokumente → ausgangsdokumente", () => {
  it("allumé + backfill : la table rattrape le KV, parité 0", async () => {
    await schalter({ dokumente: "an" });
    const r = (await eins("select public.kv_spiegel_angleichen('dokumente', true) r")).r;
    expect(r.paritaet).toMatchObject({ kv: 1, tabelle: 1, fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
  });

  it("chaque écriture se recopie, entrée par entrée, sans perdre un champ", async () => {
    await kvSchreiben("state:dokumente", [dok("dok-aus"), dok("dok-2", { zustand: "gesendet" })]);
    const z = await eins("select * from public.ausgangsdokumente where id = 'dok-2'");
    expect(z).toMatchObject({ wurzel: "dok-2", vorlage: "JOS-QM-CL-BAU-001", zustand: "gesendet", akte: "AK-1" });
    expect(z.sids).toEqual(["s1"]);
    expect(z.daten.umlauf).toEqual([]);
    expect(Number(z.kv_version)).toBe(v);
    expect(await paritaet("dokumente")).toMatchObject({ kv: 2, tabelle: 2, abweichend: 0 });
  });

  it("une entrée retirée du KV quitte la table", async () => {
    await kvSchreiben("state:dokumente", [dok("dok-2", { zustand: "gesendet" })]);
    expect((await q("select id from public.ausgangsdokumente")).map((x) => x.id)).toEqual(["dok-2"]);
  });

  it("une entrée refusée est notée, les autres passent, le KV est écrit", async () => {
    await kvSchreiben("state:dokumente", [dok("dok-2", { zustand: "gesendet" }), dok("dok-faux", { zustand: "erledigt" }), dok("dok-3")]);
    expect((await q("select id from public.ausgangsdokumente order by id")).map((x) => x.id)).toEqual(["dok-2", "dok-3"]);
    const f = await eins("select * from public.kv_spiegel_fehler where domaene = 'dokumente' order by id desc limit 1");
    expect(f.sqlstate).toBe("23514");
    expect(f.eintrag).not.toContain("dok-faux");     // une empreinte, jamais l'id en clair
    expect((await eins("select value from public.app_state where key = 'state:dokumente'")).value).toContain("dok-faux");
    expect(await paritaet("dokumente")).toMatchObject({ kv: 3, tabelle: 2, fehlt: 1, abweichend: 0 });
  });

  it("une copie plus vieille n'écrase jamais une plus récente", async () => {
    await db.exec(`reset role`);
    await q("select public.kvs_dokumente(null, $1, 1, 'state:dokumente')", [JSON.stringify([dok("dok-3", { zustand: "archiviert" })])]);
    expect((await eins("select zustand from public.ausgangsdokumente where id = 'dok-3'")).zustand).toBe("Entwurf");
  });

  it("un KV illisible n'empêche pas l'écriture du KV", async () => {
    await kvSchreiben("state:dokumente", { kaputt: true });
    expect((await eins("select value from public.app_state where key = 'state:dokumente'")).value).toBe('{"kaputt":true}');
    expect((await eins("select sqlstate from public.kv_spiegel_fehler where domaene = 'dokumente' order by id desc limit 1")).sqlstate).toBe("22023");
  });
});

describe("Plan KV · étape 4 — plan:praesenz:* → plan_praesenz", () => {
  it("une ligne par (semaine, page), retirée quand la page part", async () => {
    await schalter({ dokumente: "an", praesenz: "an" });
    const bis = Date.parse("2026-10-26T10:01:30.000Z");
    await kvSchreiben("plan:praesenz:26.10-01.11.2026", { "sz-a": { name: "A", kasten: "0|1", seit: "2026-10-26T10:00:00.000Z", bis } });
    await kvSchreiben("plan:praesenz:02.11-08.11.2026", { "sz-b": { name: "B", kasten: "", seit: null, bis } });
    const a = await eins("select * from public.plan_praesenz where sitzung = 'sz-a'");
    expect(a).toMatchObject({ tag: "26.10-01.11.2026", name: "A", kasten: "0|1" });
    expect(new Date(a.bis).toISOString()).toBe("2026-10-26T10:01:30.000Z");
    await kvSchreiben("plan:praesenz:26.10-01.11.2026", {});
    expect((await q("select sitzung from public.plan_praesenz")).map((x) => x.sitzung)).toEqual(["sz-b"]);
    expect(await paritaet("praesenz")).toMatchObject({ kv: 1, tabelle: 1, fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
  });

  it("se lit sous la règle de la clé, ne s'écrit pas", async () => {
    await als(CHEF, async () => {
      expect((await q("select sitzung from public.plan_praesenz")).length).toBe(1);
      expect(await fehler(q("insert into public.plan_praesenz (tag, sitzung, daten) values ('x', 'y', '{}')"))).toMatch(/permission|row-level/);
    });
  });
});

describe("Plan KV · étape 5 — state:dispoprofiles → dispo_profile", () => {
  it("une ligne par accès ; backfill puis parité 0", async () => {
    await schalter({ dokumente: "an", praesenz: "an" });
    await kvSchreiben("state:dispoprofiles", { "a@x.invalid": { email: "a@x.invalid", drole: "chefin", name: "A" } });
    expect(Number((await eins("select count(*) n from public.dispo_profile")).n)).toBe(0);
    await schalter({ dokumente: "an", praesenz: "an", dispoprofile: "an" });
    const r = (await eins("select public.kv_spiegel_angleichen('dispoprofile', true) r")).r;
    expect(r.paritaet).toMatchObject({ kv: 1, tabelle: 1, fehlt: 0, abweichend: 0 });
    await kvSchreiben("state:dispoprofiles", {
      "a@x.invalid": { email: "a@x.invalid", drole: "chefin", name: "A", tel: "1" },
      "b@x.invalid": { email: "b@x.invalid", drole: "lohn", name: "B" } });
    expect((await q("select email, drole from public.dispo_profile order by email"))).toEqual([
      { email: "a@x.invalid", drole: "chefin" }, { email: "b@x.invalid", drole: "lohn" }]);
    const p = await paritaet("dispoprofile");
    expect(p).toMatchObject({ kv: 2, tabelle: 2, abweichend: 0 });
    expect(JSON.stringify(p)).not.toContain("@");   // la parité ne rend aucune adresse
  });

  it("éteindre coupe le miroir sans rien effacer", async () => {
    await schalter({ dokumente: "an", praesenz: "an" });
    await kvSchreiben("state:dispoprofiles", {});
    expect(Number((await eins("select count(*) n from public.dispo_profile")).n)).toBe(2);
  });
});

describe("Plan KV · étape 3 — la cloche lisible sans state:notifv2", () => {
  it("glocke_meldungen : un avis par quelle_id, non retiré, filtre par type", async () => {
    await db.exec(`
      insert into public.notifications (empfaenger_id, typ, prioritaet, titel, quelle_id, an) values
        ('${CHEF}', 'sentinelle_a', 'info', 'A1', 'q-1', 'drole:verwaltung'),
        (null,      'sentinelle_a', 'info', 'A1', 'q-1', 'drole:verwaltung'),
        ('${CHEF}', 'sentinelle_b', 'info', 'B',  'q-2', 'drole:verwaltung'),
        ('${CHEF}', 'sentinelle_a', 'info', 'weg','q-3', 'drole:verwaltung');
      update public.notifications set zurueckgezogen_am = now() where quelle_id = 'q-3';
    `);
    const alle = await als(CHEF, () => q("select quelle_id from public.glocke_meldungen() order by 1"));
    expect(alle.map((x) => x.quelle_id)).toEqual(["q-1", "q-2"]);
    const a = await als(CHEF, () => q("select quelle_id from public.glocke_meldungen(array['sentinelle_a'])"));
    expect(a.map((x) => x.quelle_id)).toEqual(["q-1"]);
  });

  it("sans compte : refusée", async () => {
    await db.exec("set role authenticated");
    try { expect(await fehler(q("select * from public.glocke_meldungen()"))).toMatch(/Nicht angemeldet/); }
    finally { await db.exec("reset role"); }
  });

  it("la parité KV ↔ table (service seul)", async () => {
    await kvSchreiben("state:notifv2", [{ id: "q-1" }, { id: "q-nur-kv" }]);
    expect((await eins("select public.glocke_kv_paritaet() r")).r).toMatchObject({ kv: 2, tabelle: 2, nur_kv: 1, nur_tabelle: 1 });
    await als(CHEF, async () => {
      expect(await fehler(q("select public.glocke_kv_paritaet()"))).toMatch(/permission/);
    });
  });

  it("la parité dit ses causes (20261027000100) : sans destinataire, jumeau, serveur, client", async () => {
    await db.exec(`insert into public.notifications (empfaenger_id, typ, prioritaet, titel, quelle_id, an, absender_id) values
      ('${CHEF}', 'sentinelle_a', 'info', 'C', 'q-client', 'drole:verwaltung', '${CHEF}')`);
    await kvSchreiben("state:notifv2", [
      { id: "q-1" },
      { id: "q-ohne", an: "ma:niemand-ohne-konto", typ: "x", titel: "Ohne" },
      { id: "q-zwilling", an: `konto:${CHEF}`, typ: "sentinelle_b", titel: "B" },
      { id: "q-echt", an: `konto:${CHEF}`, typ: "y", titel: "Echt" },
    ]);
    const p = (await eins("select public.glocke_kv_paritaet() r")).r;
    expect(p).toMatchObject({ kv: 4, nur_kv: 3, nur_kv_ohne_empfaenger: 1, nur_kv_zwilling: 1, nur_kv_echt: 1,
      nur_tabelle: 2, nur_tabelle_server: 1, nur_tabelle_client: 1 });
  });
});

describe("Plan KV · le script du Deploy-Agent (scripts/w2-kv/kv-spiegel.mjs)", () => {
  it("ses gestes tournent tels quels : schalter an/aus, anwenden, paritaet", async () => {
    const { sqlFuer } = await import("../../../scripts/w2-kv/kv-spiegel.mjs");
    await q("delete from public.app_config where key = 'kv_spiegel'");
    expect((await eins(sqlFuer("schalter", "praesenz", "an"))).r).toEqual({ praesenz: "an" });
    expect((await eins(sqlFuer("schalter", "dokumente", "an"))).r).toEqual({ praesenz: "an", dokumente: "an" });
    expect((await eins(sqlFuer("schalter", "praesenz", "aus"))).r).toEqual({ dokumente: "an" });
    const a = (await eins(sqlFuer("anwenden", "dokumente"))).r;
    expect(a.angewendet).toBe(true);
    // le KV de state:dokumente est illisible depuis le banc ⑥ de l'étape 2 :
    // le backfill le compte, la parité le dit, rien ne lève
    expect(a.schluessel_unlesbar).toBe(1);
    expect(a.paritaet).toMatchObject({ unlesbar: 1, kv: 0 });
    expect((await eins(sqlFuer("paritaet", "glocke"))).r).toHaveProperty("nur_kv");
    expect(() => sqlFuer("paritaet", "x'; drop table app_state; --")).toThrow(/domaine inconnu/);
  });
});

describe("Plan KV · étapes 7, 9, 11, 12", () => {
  beforeAll(async () => {
    await schalter({ dossiers: "an", kaskaden: "an", sentinelle: "an", zeitbefunde: "an", bestaetigungen: "an" });
  });

  it("7 · dossiers : une ligne par dossier, retirée avec lui", async () => {
    await kvSchreiben("state:dossiers", [{ id: "do-1", nr: "D-1", woche: "KW44", version: 2, stand: "offen" }, { id: "do-2", nr: "D-2" }]);
    expect(await q("select id, nr, version from public.dossiers order by id")).toEqual([
      { id: "do-1", nr: "D-1", version: 2 }, { id: "do-2", nr: "D-2", version: null }]);
    await kvSchreiben("state:dossiers", [{ id: "do-2", nr: "D-2" }]);
    expect(await paritaet("dossiers")).toMatchObject({ kv: 1, tabelle: 1, fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
  });

  it("9 · kaskaden : une intention par ligne ; close au KV, elle reste en table", async () => {
    const k = { id: "baustelle_geloescht:0|1", art: "baustelle_geloescht", wer: "X", ziele: ["0|1"], offen: true,
      versuche: 1, begonnenAm: "2026-10-26T08:00:00.000Z", zweige: [] };
    await kvSchreiben("state:kaskade_journal", [k]);
    expect(await eins("select kaskade_id, offen, ziele from public.kaskaden where daten is not null"))
      .toEqual({ kaskade_id: "baustelle_geloescht:0|1", offen: true, ziele: ["0|1"] });
    await kvSchreiben("state:kaskade_journal", [{ ...k, offen: false, beendetAm: "2026-10-26T08:05:00.000Z" }]);
    expect((await eins("select offen from public.kaskaden where daten is not null")).offen).toBe(false);
    await kvSchreiben("state:kaskade_journal", []);
    expect(Number((await eins("select count(*) n from public.kaskaden where daten is not null")).n)).toBe(1);
    expect(await paritaet("kaskaden")).toMatchObject({ kv: 0, fehlt: 0, ueberzaehlig_historie: 1 });
  });

  it("9 · une entrée qui viole « ouverte = sans fin » est notée, pas posée", async () => {
    await kvSchreiben("state:kaskade_journal", [{ id: "x:1", offen: true, beendetAm: "2026-10-26T09:00:00.000Z", begonnenAm: "2026-10-26T08:59:00.000Z" }]);
    expect((await eins("select sqlstate from public.kv_spiegel_fehler where domaene = 'kaskaden' order by id desc limit 1")).sqlstate).toBe("23514");
  });

  it("11a · sentinelle : append-only, la rotation à 200 n'efface rien", async () => {
    const c = (i) => ({ am: `2026-10-26T08:0${i}:00.000Z`, art: "schreiben_beim_laden", schluessel: "state:x", was: "w" + i });
    await kvSchreiben("state:sentinelle", { konstate: [c(1), c(2)] });
    await kvSchreiben("state:sentinelle", { konstate: [c(2), c(3)] });
    expect(Number((await eins("select count(*) n from public.sentinelle_konstate where source_key like 'kv:%'")).n)).toBe(3);
    expect(await paritaet("sentinelle")).toMatchObject({ kv: 2, fehlt: 0, ueberzaehlig_historie: 1 });
    await kvSchreiben("state:sentinelle", { konstate: [c(3), { ...c(4), art: "inconnu" }] });
    expect((await eins("select sqlstate from public.kv_spiegel_fehler where domaene = 'sentinelle' order by id desc limit 1")).sqlstate).toBe("22P02");
  });

  it("11b · zeitbefunde : un Befund par ligne, colonnes lues, le reste dans daten", async () => {
    await kvSchreiben("state:zeitbefunde", {
      "s:sid-1|p:Max": { sid: "sid-1", tag: "2026-10-26", person: { maId: "m1", name: "Max" },
        ort: { weekTag: "26.10-01.11.2026", d: 0, bi: 2, pi: 1 }, quellen: { ist: { von: "07:00" } }, korrekturen: [] },
      "kaputt-ohne-form": { sid: "sid-2" } });
    expect(await eins("select befund_schluessel, sid, ma_id, tag_idx, block_idx, pos_idx from public.zeitbefunde where daten is not null"))
      .toEqual({ befund_schluessel: "s:sid-1|p:Max", sid: "sid-1", ma_id: "m1", tag_idx: 0, block_idx: 2, pos_idx: 1 });
    expect(await paritaet("zeitbefunde")).toMatchObject({ kv: 2, tabelle: 1, fehlt: 1, abweichend: 0 });
  });

  it("12a · conf2 : la reprise d'origine tourne à chaque écriture", async () => {
    await kvSchreiben("state:conf2", { "26.10-01.11.2026_Max Muster": { gedeckt: { am: "2026-10-26T08:00:00.000Z", schluessel: [] }, schichten: {} } });
    const p = await paritaet("bestaetigungen");
    expect(p).toMatchObject({ kv: 1, fehlt: 0 });
    expect(Number((await eins("select count(*) n from public.kv_spiegel_fehler where domaene = 'bestaetigungen'")).n)).toBe(0);
  });

  it("aucun rôle d'API ne lit les tables-journal sans sa permission, ni n'écrit par le miroir", async () => {
    await als(CHEF, async () => {
      expect(await fehler(q("select public.kvs_zeitbefunde(null, '{}', 1, 'state:zeitbefunde')"))).toMatch(/permission/);
      expect(await fehler(q("insert into public.dossiers (id, daten) values ('x', '{}')"))).toMatch(/permission|row-level/);
    });
  });
});

describe("Plan KV · le chemin chaud", () => {
  it("UNE paire de déclencheurs, et sa clause WHEN n'est faite que de constantes", async () => {
    const t = await q(`select tgname, pg_get_triggerdef(oid) d from pg_trigger
                        where tgrelid = 'public.app_state'::regclass and left(tgname, 7) = 'trg_95_' order by 1`);
    // préfixe littéral : dans LIKE, « _ » est un joker et 'trg_95_%' prenait aussi trg_95k_… (kraftstoff)
    expect(t.map((x) => x.tgname)).toEqual(["trg_95_kv_spiegel", "trg_95_kv_spiegel_weg"]);
    const when = t[0].d.slice(t[0].d.indexOf("WHEN"));
    expect(when).toContain("'state:dokumente'");
    expect(when).toContain("'state:conf'");
    expect(when).toContain("'plan:praesenz:'");
    expect(when, "aucun appel de fonction du miroir dans la clause").not.toMatch(/kv_spiegel_an|select/i);
  });
});
