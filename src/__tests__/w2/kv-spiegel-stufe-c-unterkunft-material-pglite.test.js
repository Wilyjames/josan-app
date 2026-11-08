// ============================================================
//  PLAN KV (audit Welle 2) — STUFE C : hébergement et matériel.
//
//  Migrations 20261027000200 (state:unterkunft_entscheidungen →
//  unterkunft_entscheidungen + unterkunft_kandidaten) et 20261027000300
//  (state:material.inventar → material_inventar). Ce banc prouve :
//   ① ÉTEINT par défaut : le KV s'écrit, aucune ligne ne naît ;
//   ② hébergement : décision et candidat posés, l'homme résolu par sa
//     référence ; une décision reprise (zurueckgenommen) se lit dans la
//     colonne ; une copie identique ne réécrit pas ; une entrée retirée part ;
//   ③ matériel : l'article posé avec ses nombres, le catalogue serveur
//     (material_katalog) n'est PAS touché ; les autres listes sont comptées ;
//   ④ classes : hébergement `betrieb` (la sortie d'usine les vide, la clé est
//     dans KOMPLETT_LEEREN), matériel `referenz` ; lecture réservée (RLS) ;
//   ⑤ backfill puis parité : 0 écart ; la clause WHEN reste faite de constantes ;
//   ⑥ une erreur ne garde pas le message (l'entrée porte un nom).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let v = 700;
async function kv(key, wert) {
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
const UK = "state:unterkunft_entscheidungen";

const E1 = { id: "ue-1", mitarbeiterId: "sp-uk", mitarbeiterName: "Probe Person", baustelle: "B-1",
  von: "2026-11-02", bis: "2026-11-06", wahl: "hotel", zurueckgenommen: false, schritte: [] };
const K1 = { id: "uk-1", mitarbeiterId: "sp-uk", mitarbeiterName: "Probe Person", baustelle: "B-1",
  von: "2026-11-02", bis: "2026-11-06", entfernt: false, grund: "km" };
const I1 = { id: "mi-1", name: "Helm", kategorie: "PSA", gruppe: "Schutz", einheit: "Stk", standort: "Lager",
  bestand: 12, mindest: 3, preis: 9.5, stammdatum: true, lager: null };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await q(`insert into public.mitarbeiter (name, source_key) values ('Probe Person', 'sp-uk')`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Plan KV · Stufe C, hébergement et matériel, miroirs coupés par défaut", () => {
  it("① éteint : le KV s'écrit, aucune ligne ne naît", async () => {
    // éteint : seul le backfill rattraperait — le miroir ne copie que ce qui CHANGE
    await kv(UK, { entscheidungen: [{ ...E1, wahl: "offen" }], kandidaten: [] });
    await kv("state:material", { inventar: [{ ...I1, bestand: 0 }] });
    expect((await eins("select count(*)::int n from public.unterkunft_entscheidungen")).n).toBe(0);
    expect((await eins("select count(*)::int n from public.unterkunft_kandidaten")).n).toBe(0);
    expect((await eins("select count(*)::int n from public.material_inventar")).n).toBe(0);
  });

  it("② hébergement : posé, homme résolu, reprise lue, copie muette, retrait miroité", async () => {
    await schalter({ unterkunft_entscheidungen: "an" });
    await kv(UK, { entscheidungen: [E1], kandidaten: [K1, { ...K1, id: "uk-2", mitarbeiterId: null }] });
    const e = await eins("select * from public.unterkunft_entscheidungen where id = 'ue-1'");
    const ma = await eins("select id from public.mitarbeiter where source_key = 'sp-uk'");
    expect(e).toMatchObject({ mitarbeiter_ref: "sp-uk", mitarbeiter_id: ma.id, baustelle: "B-1", wahl: "hotel", zurueckgenommen: false });
    expect((await eins("select mitarbeiter_id from public.unterkunft_kandidaten where id = 'uk-2'")).mitarbeiter_id).toBeNull();

    await kv(UK, { entscheidungen: [{ ...E1, zurueckgenommen: true, ruecknahmeGrund: "storniert" }], kandidaten: [K1] });
    expect((await eins("select zurueckgenommen from public.unterkunft_entscheidungen where id = 'ue-1'")).zurueckgenommen).toBe(true);
    expect((await eins("select count(*)::int n from public.unterkunft_kandidaten where id = 'uk-2'")).n).toBe(0);

    const vor = (await eins("select kv_version, updated_at from public.unterkunft_kandidaten where id = 'uk-1'"));
    await kv(UK, { entscheidungen: [{ ...E1, zurueckgenommen: true, ruecknahmeGrund: "storniert" }], kandidaten: [K1] });
    const nach = (await eins("select kv_version, updated_at from public.unterkunft_kandidaten where id = 'uk-1'"));
    expect(nach).toEqual(vor);
  });

  it("③ matériel : l'article posé, le catalogue intact, les autres listes comptées", async () => {
    const katalog = (await eins("select count(*)::int n from public.material_katalog")).n;
    await schalter({ unterkunft_entscheidungen: "an", material: "an" });
    await kv("state:material", { inventar: [I1, { ...I1, id: "mi-2", name: "Brille", bestand: "x" }], bewegungen: [{ id: "b1" }] });
    const i = await eins("select * from public.material_inventar where id = 'mi-1'");
    expect(i).toMatchObject({ name: "Helm", kategorie: "PSA", standort: "Lager", stammdatum: true });
    expect(Number(i.bestand)).toBe(12);
    expect(Number(i.preis)).toBe(9.5);
    expect((await eins("select bestand from public.material_inventar where id = 'mi-2'")).bestand).toBeNull();
    expect((await eins("select count(*)::int n from public.material_katalog")).n).toBe(katalog);
    expect((await paritaet("material")).nicht_gespiegelt).toMatchObject({ bewegungen: 1 });
    await kv("state:material", { inventar: [I1] });
    expect((await eins("select count(*)::int n from public.material_inventar")).n).toBe(1);
  });

  it("④ classes betrieb / referenz, la sortie d'usine vide l'hébergement, lecture réservée", async () => {
    const k = await q(`select tabelle, klasse, quelle_key from public.tabellen_klassen
                        where tabelle in ('unterkunft_entscheidungen', 'unterkunft_kandidaten', 'material_inventar') order by 1`);
    expect(k).toEqual([
      { tabelle: "material_inventar", klasse: "referenz", quelle_key: "state:material" },
      { tabelle: "unterkunft_entscheidungen", klasse: "betrieb", quelle_key: UK },
      { tabelle: "unterkunft_kandidaten", klasse: "betrieb", quelle_key: UK },
    ]);
    const g = fs.readFileSync("src/modules/demo/global.js", "utf8");
    const leeren = g.slice(g.indexOf("export const KOMPLETT_LEEREN = ["), g.indexOf("];", g.indexOf("export const KOMPLETT_LEEREN = [")));
    expect(leeren).toContain('"state:unterkunft_entscheidungen"');
    expect(leeren).not.toContain('"state:unterkunft_entscheidung_regeln"');
    expect(leeren).not.toContain('"state:material"');
    const rls = await q(`select relname, relrowsecurity from pg_class
                          where relname in ('unterkunft_entscheidungen', 'unterkunft_kandidaten', 'material_inventar') order by 1`);
    expect(rls.every((r) => r.relrowsecurity)).toBe(true);
  });

  it("⑤ backfill puis parité : 0 écart ; WHEN sans appel de fonction", async () => {
    await db.exec("update public.unterkunft_kandidaten set daten = '{}'::jsonb where id = 'uk-1'");
    await db.exec("delete from public.material_inventar");
    expect((await paritaet("unterkunft_entscheidungen")).abweichend).toBe(1);
    expect((await paritaet("material")).fehlt).toBe(1);
    for (const dom of ["unterkunft_entscheidungen", "material"]) {
      const r = (await eins("select public.kv_spiegel_angleichen($1, true) r", [dom])).r;
      expect(r.paritaet).toMatchObject({ fehlt: 0, abweichend: 0, ueberzaehlig: 0, unlesbar: 0 });
    }
    const d = (await eins("select pg_get_triggerdef(oid) d from pg_trigger where tgname = 'trg_95_kv_spiegel'")).d;
    const when = d.slice(d.indexOf("WHEN"), d.indexOf("EXECUTE"));
    expect(when).toMatch(/'state:unterkunft_entscheidungen'/);
    expect(when).toMatch(/'state:material'/);
    expect(when).not.toMatch(/kv_spiegel_an|\(\s*new\.key\s*\)/);
  });

  it("⑥ une entrée refusée laisse une empreinte, jamais le nom", async () => {
    await db.exec(`alter table public.unterkunft_kandidaten add constraint probe_kein_x check (baustelle <> 'X')`);
    await kv(UK, { entscheidungen: [E1], kandidaten: [{ ...K1, baustelle: "X" }] });
    await db.exec(`alter table public.unterkunft_kandidaten drop constraint probe_kein_x`);
    const f = await eins(`select eintrag, meldung from public.kv_spiegel_fehler where domaene = 'unterkunft_entscheidungen' order by am desc limit 1`);
    expect(f.eintrag).toHaveLength(12);
    expect(f.meldung).not.toMatch(/Probe|Person/);
    expect(f.meldung).toMatch(/non gardé/);
  });
});
