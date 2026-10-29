// ============================================================
//  EXT-28 · D2 (vorbereitet, nach 3.5.5, Inhaber-OK) — EIN DOKUMENT LESEN
//  STATT DES GANZEN KATALOGS : `dokument_lesen(id)` (20261031010100, vormals 20261030360200).
//
//  Koordinator (#20 6479209610 Punkt 3) : « RPC dokument_lesen(id) mit der
//  Rechte-Logik von app_state_lesbar inklusive MA-Projektion ; 16-Rollen-Bank
//  Dokument = KV-Projektion ».
//
//   ① 16 rôles × chaque fiche : `dokument_lesen(id)` rend EXACTEMENT la fiche
//     que ce compte lit aujourd'hui — la première du même id dans la valeur
//     KV qu'il lit (app_state sous sa RLS), ou, refusé, dans sa part
//     (app_state_eigen_lesen) ; rien → `da: false`. Même version.
//   ② le miroir allumé (kv_spiegel.dokumente = an) : même fiche que le KV,
//     `quelle: spiegel` ; une fiche absente du miroir retombe sur le KV.
//   ③ demo: lit demo:state:dokumente ; id inconnu / vide : `da: false` ;
//     anon : refusé ; la fonction n'écrit rien.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ALLE_PROFILE } from "../../lib/roles.js";

const NEU = "20261031010100_ext28_dokument_lesen.sql";
const ROLLEN = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "qm", "mitarbeiter"];
const U = (i) => `00000000-0000-4000-8000-0000000d20${String(i).padStart(2, "0")}`;
const KONTO = Object.fromEntries(ROLLEN.map((d, i) => [d, U(i)]));

const fiche = (id, extra = {}) => ({
  id, wurzel: id, vorgaenger: null, version: 1, modellVersion: 1, vorlage: "LNW-FWD", vorlageVersion: "1",
  akte: null, baustelle: "2026-10-26|0", sids: [], zeitraum: { von: "2026-10-26", bis: "2026-10-26", woche: "2026-W44" },
  felder: { anr: { wert: "A-1" } }, tabellen: null, zuErgaenzen: [], zustand: "Entwurf",
  erstelltAm: "2026-10-26T08:00:00Z", erstelltVon: "Probe", geaendertAm: "2026-10-26T08:00:00Z",
  ausgabe: null, rueckgabe: null, verlauf: [], ...extra,
});
const DOKS = [
  fiche("dok-d2-a"),
  fiche("dok-d2-b", { zustand: "unterschrieben", unterschriften: [{ zone: "z1", name: "Probe", bild: "data:image/png;base64,iVBORw0KGgo=" }] }),
  fiche("dok-d2-c", { felder: { anr: { wert: "A-3" }, lnNr: { wert: "7" } } }),
];
const DEMO_DOKS = [fiche("dok-d2-demo")];
const IDS = [...DOKS.map((d) => d.id), "dok-gibts-nicht"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const lesen = (sub, id, demo = false) => als(sub, async () =>
  (await q("select public.dokument_lesen($1, $2) r", [id, demo]))[0].r);

// Ce que ce compte lit AUJOURD'HUI : la ligne KV sous sa RLS, sinon sa part.
async function heute(sub, id, key = "state:dokumente") {
  return als(sub, async () => {
    const z = await q("select value, version from public.app_state where key = $1", [key]);
    let liste = null, version = null;
    if (z.length) { liste = JSON.parse(z[0].value); version = Number(z[0].version); }
    else {
      const e = (await q("select public.app_state_eigen_lesen($1) e", [key]))[0].e;
      if (e) { liste = JSON.parse(e.value); version = Number(e.version); }
    }
    if (!Array.isArray(liste)) return { da: false };
    const d = liste.find((x) => x && x.id === id);
    return d ? { da: true, dokument: d, version } : { da: false };
  });
}
const kern = (r) => (r && r.da ? { da: true, dokument: r.dokument, version: Number(r.version) } : { da: false });

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1')");
  await q("insert into auth.users (id, email) values ($1, 'ma@d2.test')", [KONTO.mitarbeiter]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@d2.test', 'mitarbeiter', 'ma-1', 'Anna Muster')",
    [KONTO.mitarbeiter]);
  for (const d of ALLE_PROFILE) {
    await q("insert into auth.users (id, email) values ($1, $2)", [KONTO[d], d + "@d2.test"]);
    await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'dispo', $3, $3)", [KONTO[d], d + "@d2.test", d]);
  }
  await q("insert into public.app_state (key, value, version) values ('state:dokumente', $1, 7), ('demo:state:dokumente', $2, 3)",
    [JSON.stringify(DOKS), JSON.stringify(DEMO_DOKS)]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("EXT-28 D2 · ① dokument_lesen = ce que chaque rôle lit aujourd'hui", () => {
  it("la migration est là et rejouable", async () => {
    expect(migrationsListe()).toContain(NEU);
    await spielen(db, NEU);
    await spielen(db, "20261031021000_ext28_d2_dokument_schalter.sql");   // D2 redéfinit dokument_lesen après 010100
  });

  for (const d of ROLLEN) {
    it(`${d} : chaque fiche (et un id inconnu) comme sa lecture KV / sa part`, async () => {
      for (const id of IDS) expect(kern(await lesen(KONTO[d], id)), `${d} ${id}`).toEqual(await heute(KONTO[d], id));
    });
  }

  it("la matrice n'est pas vide : au moins un rôle lit les fiches, version comprise", async () => {
    const r = await lesen(KONTO.master, "dok-d2-b");
    expect(r).toMatchObject({ da: true, version: 7 });
    expect(r.dokument).toEqual(DOKS[1]);   // non tronquée : la signature reste dans la fiche
  });
});

describe("EXT-28 D2 · ② le miroir", () => {
  it("miroir allumé : même fiche que le KV, quelle = spiegel ; absente du miroir → KV", async () => {
    await q(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb)
             on conflict (key) do update set value = excluded.value`);
    // D2 (20261031021000) : le miroir ne se lit que derrière read_from["kvs:dokumente"] = tables (Standard kv)
    await q(`insert into public.app_config (key, value) values ('read_from', '{"kvs:dokumente":"tables"}'::jsonb)
             on conflict (key) do update set value = excluded.value`);
    await q("update public.app_state set value = $1, version = version + 1 where key = 'state:dokumente'", [JSON.stringify(DOKS)]);
    await q("select public.kv_spiegel_angleichen('dokumente', true)");
    const fehler = await q("select eintrag, sqlstate, meldung from public.kv_spiegel_fehler where domaene = 'dokumente'");
    expect(fehler).toEqual([]);
    expect((await q("select count(*)::int n from public.ausgangsdokumente where id like 'dok-d2-%'"))[0].n).toBe(3);
    for (const id of DOKS.map((x) => x.id)) {
      const r = await lesen(KONTO.master, id);
      expect(r.quelle, id).toBe("spiegel");
      expect(kern(r)).toEqual(await heute(KONTO.master, id));
    }
    for (const d of ROLLEN) for (const id of IDS)
      expect(kern(await lesen(KONTO[d], id)), `${d} ${id}`).toEqual(await heute(KONTO[d], id));
    await db.exec("begin");
    try {
      await q("delete from public.ausgangsdokumente where id = 'dok-d2-c'");
      const r = await lesen(KONTO.master, "dok-d2-c");
      expect(r).toMatchObject({ da: true, quelle: "kv" });
      expect(r.dokument).toEqual(DOKS[2]);
    } finally { await db.exec("rollback"); }
  });
});

describe("EXT-28 D2 · ③ bords", () => {
  it("demo: lit demo:state:dokumente ; id vide → da: false", async () => {
    expect(kern(await lesen(KONTO.master, "dok-d2-demo", true))).toEqual(await heute(KONTO.master, "dok-d2-demo", "demo:state:dokumente"));
    expect((await lesen(KONTO.master, "dok-d2-demo", true)).da).toBe(true);
    expect((await lesen(KONTO.master, "dok-d2-demo")).da).toBe(false);
    expect((await lesen(KONTO.master, "")).da).toBe(false);
    expect((await lesen(KONTO.master, null)).da).toBe(false);
  });

  it("anon : refusé ; la fonction n'écrit rien au KV (VOLATILE depuis D2 20261031021000 : dual note ses écarts)", async () => {
    await db.exec("set role anon");
    let e = null;
    try { await q("select public.dokument_lesen('dok-d2-a')"); } catch (x) { e = String(x.message); } finally { await db.exec("reset role"); }
    expect(e).toMatch(/permission denied/);
    expect((await q("select provolatile v from pg_proc where proname = 'dokument_lesen'"))[0].v).toBe("v");
    const vor = (await q("select version, md5(value) h from public.app_state where key = 'state:dokumente'"))[0];
    await lesen(KONTO.master, "dok-d2-a");
    expect((await q("select version, md5(value) h from public.app_state where key = 'state:dokumente'"))[0]).toEqual(vor);
  });
});
