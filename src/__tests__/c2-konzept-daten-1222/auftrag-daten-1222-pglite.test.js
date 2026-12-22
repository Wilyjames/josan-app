// ============================================================
//  C2-PS-KONZEPT-ENTSCHEIDUNG-2 · mission 2 (22.12.2026) — PREUVE PGlite de 20261222126000_konzept_auftrag_daten_1222.
//  Arbre entier des migrations, droits de production (monde m2-s-droits/_welt.js : 15 profils, Mitarbeiter, compte désactivé,
//  compte sans profil, anonyme). DONNÉES INVENTÉES (projets « Probe A/B », chantiers « Musterstraße », aucun nom de personne).
//   ① clé AUS : rien lu, rien écrit (42501), la lecture par projet est vide — pour TOUS les comptes ;
//   ② clé AN, projekt_auftrag : lire = projekte.select, écrire = projekte.write (modèle des tables projekt_*) ;
//   ③ clé AN, v2_los_stand : direction seulement (chefin, master) ; compte désactivé, Mitarbeiter, anonyme : refus ;
//   ④ valeurs hors concept refusées (Art, priorité, Los, Stand) ; vide = null (« nicht hinterlegt ») accepté ;
//   ⑤ qui et quand posés par la base, pas par le client ;
//   ⑥ konzept_auftrag_je_projekt : une ligne par projet non archivé de state:projekte (numéros, chantiers), nulles si rien saisi ;
//   ⑦ classes dans tabellen_klassen ; migration rejouée sans erreur ; l'inverse retire tout et se rejoue.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { SCHREIB_PROFILE } from "../../modules/projekte/vertragsdaten.js";
import { weltAufbauen, als, KONTEN, SPALTEN } from "../m2-s-droits/_welt.js";

const MIG = fs.readFileSync("supabase/migrations/20261222126000_konzept_auftrag_daten_1222.sql", "utf8");
const INV = fs.readFileSync("supabase/rollback/20261222126000_konzept_auftrag_daten_1222_inverse.sql", "utf8");
const KEY = "planspiel:konzept_auftrag_daten_1222";
const J = (x) => JSON.stringify(x);
const PROJEKTE = [
  { id: "probe-a", titel: "Probe A", pnr: " P-1 ", anrs: ["A-1", "", "A-2"], baustellen: ["Musterstraße 1", "Musterstraße 2"] },
  { id: "probe-b", titel: "Probe B", lose: [{ id: "l1", projektNr: "P-9" }, { id: "l2" }], baustellen: ["Musterstraße 2"] },
  { id: "probe-c", titel: "Probe C" },
  { id: "probe-d", titel: "Probe D", archiviert: "2026-12-01T00:00:00Z", pnr: "P-4" },
  "kaputt",
];
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
// chaque essai dans son point de sauvegarde : un refus n'annule pas la transaction du banc
const sp = async (fn) => {
  await W.exec("savepoint essai");
  try { const r = await fn(); await W.exec("release savepoint essai"); return r; } catch (e) { await W.exec("rollback to savepoint essai"); throw e; }
};
const code = async (fn) => { try { await sp(fn); return "ok"; } catch (e) { return e.code || String(e.message || e); } };
const zahl = (sql) => sp(() => W.query(sql)).then((x) => x.rows[0].n, (e) => e.code);
const schalter = (wert) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ [KEY]: wert })]);
const tx = async (name, fn) => {   // dans une transaction annulée : rien ne reste
  await W.exec("begin");
  try { return await als(W, name, fn); } finally { await W.exec("rollback"); }
};

beforeAll(async () => {
  W = await weltAufbauen();
  await q(`insert into public.app_state (key, value) values ('state:projekte', $1) on conflict (key) do update set value = excluded.value`, [J(PROJEKTE)]);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("20261222126000_konzept_auftrag_daten_1222 (clé planspiel:konzept_auftrag_daten_1222)", () => {
  it("① clé AUS : aucun compte ne lit ni n'écrit ; la lecture par projet est vide", async () => {
    await schalter("aus");
    for (const name of SPALTEN) {
      const r = await tx(name, async () => ({
        schreiben: await code(() => W.query("insert into public.projekt_auftrag (projekt_kv_id, auftragsart) values ('probe-a', 'fest')")),
        los: await code(() => W.query("insert into public.v2_los_stand (los, stand) values ('L0', 'offen')")),
      }));
      expect(r.schreiben, name).not.toBe("ok");
      expect(r.los, name).not.toBe("ok");
    }
    await q("insert into public.projekt_auftrag (projekt_kv_id, auftragsart, vertragsprioritaet) values ('probe-a', 'fest', 1)");
    await q("insert into public.v2_los_stand (los, stand) values ('L0', 'geliefert')");
    for (const name of SPALTEN) {
      const r = await tx(name, async () => ({
        a: await zahl("select count(*)::int n from public.projekt_auftrag"),
        l: await zahl("select count(*)::int n from public.v2_los_stand"),
        b: await zahl("select count(*)::int n from public.konzept_auftrag_je_projekt()"),
      }));
      expect([0, "42501"], name).toContain(r.a);
      expect([0, "42501"], name).toContain(r.l);
      expect([0, "42501"], name).toContain(r.b);
    }
    await q("delete from public.projekt_auftrag"); await q("delete from public.v2_los_stand");
  });

  it("② clé AN, projekt_auftrag : lire = projekte.select, écrire = projekte.write", async () => {
    await schalter("an");
    const recht = {};
    for (const name of SPALTEN.filter((n) => n !== "anon" && n !== "ohne" && n !== "ma" && n !== "inaktiv")) {
      recht[name] = await als(W, name, async () => (await W.query("select public.authorize('projekte.select') s, public.authorize('projekte.write') w")).rows[0]);
    }
    expect(Object.keys(recht).filter((n) => recht[n].w).sort()).toEqual([...SCHREIB_PROFILE].sort());   // les boutons de l'écran = ce que la base laisse écrire
    expect(Object.values(recht).some((r) => r.s && !r.w)).toBe(true);
    expect(Object.values(recht).some((r) => !r.s)).toBe(true);
    await q("insert into public.projekt_auftrag (projekt_kv_id, auftragsart, vertragsprioritaet) values ('probe-b', 'rahmen', 2)");
    for (const name of SPALTEN) {
      const r = await tx(name, async () => ({
        lesen: await zahl("select count(*)::int n from public.projekt_auftrag"),
        schreiben: await code(() => W.query("insert into public.projekt_auftrag (projekt_kv_id, auftragsart) values ('probe-a', 'fest')")),
        aendern: await sp(() => W.query("update public.projekt_auftrag set vertragsprioritaet = 3 where projekt_kv_id = 'probe-b'")).then((x) => x.affectedRows ?? 0, (e) => e.code),
      }));
      const rr = recht[name] || { s: false, w: false };
      expect(r.lesen === 1, `${name} lesen`).toBe(rr.s === true);
      expect(r.schreiben === "ok", `${name} schreiben`).toBe(rr.w === true);
      expect(r.aendern === 1, `${name} ändern`).toBe(rr.w === true);
    }
    // le résultat : 0 ligne modifiée pour qui ne peut pas écrire
    expect((await q("select vertragsprioritaet from public.projekt_auftrag where projekt_kv_id = 'probe-b'"))[0].vertragsprioritaet).toBe(2);
    await q("delete from public.projekt_auftrag");
  });

  it("③ clé AN, v2_los_stand : Geschäftsführung et Administrator seulement", async () => {
    await schalter("an");
    await q("insert into public.v2_los_stand (los, stand) values ('L1', 'in_arbeit')");
    for (const name of SPALTEN) {
      const r = await tx(name, async () => ({
        lesen: await zahl("select count(*)::int n from public.v2_los_stand"),
        setzen: await code(() => W.query("insert into public.v2_los_stand (los, stand, nachweis) values ('L0', 'geprueft', 'Sechs Versuche nachgestellt')")),
      }));
      const direktion = name === "chefin" || name === "master";
      expect(r.lesen === 1, `${name} lesen`).toBe(direktion);
      expect(r.setzen === "ok", `${name} setzen`).toBe(direktion);
    }
    await q("delete from public.v2_los_stand");
  });

  it("④ valeurs hors concept refusées ; vide accepté (« nicht hinterlegt »)", async () => {
    await schalter("an");
    const r = await tx("chefin", async () => ({
      art: await code(() => W.query("insert into public.projekt_auftrag (projekt_kv_id, auftragsart) values ('probe-a', 'Festpreis')")),
      prio0: await code(() => W.query("insert into public.projekt_auftrag (projekt_kv_id, vertragsprioritaet) values ('probe-a', 0)")),
      prio100: await code(() => W.query("insert into public.projekt_auftrag (projekt_kv_id, vertragsprioritaet) values ('probe-a', 100)")),
      leerId: await code(() => W.query("insert into public.projekt_auftrag (projekt_kv_id) values ('  ')")),
      los8: await code(() => W.query("insert into public.v2_los_stand (los, stand) values ('L8', 'offen')")),
      stand: await code(() => W.query("insert into public.v2_los_stand (los, stand) values ('L2', 'fertig')")),
      nachweisLeer: await code(() => W.query("insert into public.v2_los_stand (los, stand, nachweis) values ('L2', 'offen', ' ')")),
    }));
    expect(r).toEqual({ art: "23514", prio0: "23514", prio100: "23514", leerId: "23514", los8: "23514", stand: "23514", nachweisLeer: "23514" });
    const leer = await tx("chefin", async () => {
      await W.query("insert into public.projekt_auftrag (projekt_kv_id) values ('probe-c')");
      return (await W.query("select auftragsart, vertragsprioritaet from public.projekt_auftrag where projekt_kv_id = 'probe-c'")).rows[0];
    });
    expect(leer).toEqual({ auftragsart: null, vertragsprioritaet: null });
  });

  it("⑤ qui et quand : posés par la base, jamais par le client", async () => {
    await schalter("an");
    const r = await tx("chefin", async () => {
      await W.query(`insert into public.projekt_auftrag (projekt_kv_id, auftragsart, geaendert_von, geaendert_am)
        values ('probe-a', 'angefragt', '00000000-0000-4000-8000-000000000999', '2001-01-01')`);
      await W.query(`insert into public.v2_los_stand (los, stand, geaendert_von, geaendert_am)
        values ('L3', 'offen', '00000000-0000-4000-8000-000000000999', '2001-01-01')`);
      return {
        a: (await W.query("select geaendert_von::text v, geaendert_am > '2020-01-01' neu from public.projekt_auftrag")).rows[0],
        l: (await W.query("select geaendert_von::text v, geaendert_am > '2020-01-01' neu from public.v2_los_stand")).rows[0],
      };
    });
    expect(r.a).toEqual({ v: KONTEN.chefin.sub, neu: true });
    expect(r.l).toEqual({ v: KONTEN.chefin.sub, neu: true });
  });

  it("⑥ konzept_auftrag_je_projekt : chaque projet non archivé de state:projekte et ses numéros, null si rien saisi ; sans projekte.select : refus 42501", async () => {
    await schalter("an");
    await q("insert into public.projekt_auftrag (projekt_kv_id, auftragsart, vertragsprioritaet) values ('probe-a', 'fest', 1)");
    const chef = await als(W, "chefin", async () => (await W.query("select * from public.konzept_auftrag_je_projekt()")).rows);
    expect(chef).toEqual([   // l'archivé (probe-d) et la ligne cassée n'y sont pas
      { projekt_kv_id: "probe-a", pnr: "P-1", los_nrn: [], anrs: ["A-1", "A-2"], baustellen: ["Musterstraße 1", "Musterstraße 2"], auftragsart: "fest", vertragsprioritaet: 1 },
      { projekt_kv_id: "probe-b", pnr: null, los_nrn: ["P-9"], anrs: [], baustellen: ["Musterstraße 2"], auftragsart: null, vertragsprioritaet: null },
      { projekt_kv_id: "probe-c", pnr: null, los_nrn: [], anrs: [], baustellen: [], auftragsart: null, vertragsprioritaet: null },
    ]);
    const ohne = await als(W, "verwaltung", async () => ({ s: (await W.query("select public.authorize('projekte.select') s")).rows[0].s,
      n: await W.query("select * from public.konzept_auftrag_je_projekt()").then(() => "ok", (e) => e.code) }));
    expect(ohne).toEqual({ s: false, n: "42501" });   // « nicht gelesen », jamais « keine Projekte »
    const anon = await als(W, "anon", async () => code(() => W.query("select * from public.konzept_auftrag_je_projekt()")));
    expect(anon).not.toBe("ok");
    await q("delete from public.projekt_auftrag");
  });

  it("⑦ classes posées ; migration rejouée ; l'inverse retire tout et se rejoue ; la migration se repose ensuite", async () => {
    expect(await q("select tabelle, klasse from public.tabellen_klassen where tabelle in ('projekt_auftrag', 'v2_los_stand') order by 1"))
      .toEqual([{ tabelle: "projekt_auftrag", klasse: "betrieb" }, { tabelle: "v2_los_stand", klasse: "system" }]);
    await W.exec(MIG);
    await W.exec(INV); await W.exec(INV);
    expect(await q(`select to_regclass('public.projekt_auftrag')::text a, to_regclass('public.v2_los_stand')::text b,
      to_regprocedure('public.konzept_auftrag_je_projekt()')::text c, to_regprocedure('public.konzept_auftrag_daten_an()')::text d,
      to_regprocedure('public.konzept_los_entscheider()')::text e, to_regprocedure('public.konzept_auftrag_daten_stempel()')::text f,
      to_regprocedure('public.konzept_auftrag_texte(jsonb)')::text g,
      (select count(*)::int from public.tabellen_klassen where tabelle in ('projekt_auftrag', 'v2_los_stand')) k`))
      .toEqual([{ a: null, b: null, c: null, d: null, e: null, f: null, g: null, k: 0 }]);
    await W.exec(MIG);
    expect((await q("select count(*)::int n from public.tabellen_klassen where tabelle in ('projekt_auftrag', 'v2_los_stand')"))[0].n).toBe(2);
  });
});
