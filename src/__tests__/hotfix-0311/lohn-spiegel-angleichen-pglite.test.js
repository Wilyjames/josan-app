// ============================================================
//  HOTFIX 03.11.2026 (audit serveur) — LE RATTRAPAGE DES MIROIRS
//  state:lohnsaetze → lohn_stundensaetze (20261103160300) et
//  state:monatsabschluss → monatsabschluesse (20261103160400).
//
//  Toutes migrations jouées jusqu'aux deux fichiers (exclus), miroirs allumés,
//  puis le décor du constat : des taux / mois du KV ABSENTS de la table, un
//  taux qui diffère, une ligne de table que le KV ne porte plus (ueberzaehlig),
//  une ligne de reprise sans `daten`. Exigé :
//   ① le rattrapage pose ce qui manque et aligne ce qui diffère (parité
//     fehlt = abweichend = 0) ;
//   ② il ne RETIRE rien : la ligne surnuméraire reste, la reprise reste, la
//     table de forme (lohnsatz_kv_eintraege / monatsabschluss_kv_eintraege) ne
//     bouge pas ;
//   ③ rejoué (parité 0), il ne touche à aucune ligne.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const LOHN = "20261103160300_lohnsaetze_spiegel_angleichen.sql";
const MONAT = "20261103160400_monatsabschluss_spiegel_angleichen.sql";
const SAETZE = { loehne: {
  "ma-1": { std: 15.5, "250 BAE": 17.25, "300 SAS": 18, "275 MO LF": 16.75 },
  "ma-2": { std: 14 } } };
const MONATE = {
  "2026-09": { status: "geschlossen", erzwungen: false, geschlossenVon: "Lena", geschlossenAm: "2026-10-05T08:00:00.000Z" },
  "2026-10": { status: "geschlossen", erzwungen: true, geschlossenVon: "Lena", geschlossenAm: "2026-11-02T08:00:00.000Z" },
};

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const lohnPar = async () => (await eins("select public.kvs_lohnsaetze_paritaet() r")).r;
const monatPar = async () => (await eins("select public.kvs_monatsabschluss_paritaet() r")).r;
const saetze = () => q("select source_key, satz::text, geaendert_am::text from public.lohn_stundensaetze order by source_key");
const monate = () => q("select monat, status::text, erzwungen, daten, updated_at::text from public.monatsabschluesse where kanal = 'baustelle' order by monat");
const form = () => q(`select quelle, teil, eintrag_id, daten from public.lohnsatz_kv_eintraege
  union all select quelle, teil, eintrag_id, daten from public.monatsabschluss_kv_eintraege order by 1, 2, 3`);
const QL = (ref, art, f) => `state:lohnsaetze|loehne|${ref}|${art}|${f}`;

const vorher = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  expect(dateien.includes(LOHN) && dateien.includes(MONAT), "les migrations sont dans le dossier").toBe(true);
  for (const f of dateien.filter((x) => x < LOHN)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1'), ('Bert Beispiel', 'ma-2')");
  await q(`insert into public.app_config (key, value) values ('kv_spiegel', '{"lohnsaetze": "an", "monatsabschluss": "an"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  await q("insert into public.app_state (key, value, version) values ('state:lohnsaetze', $1, 7), ('state:monatsabschluss', $2, 3)",
    [JSON.stringify(SAETZE), JSON.stringify(MONATE)]);
  vorher.spiegelNachKv = { lohn: await lohnPar(), monat: await monatPar() };
  // Le constat : trois taux funktionssatz manquent, un taux diffère, une ligne en trop.
  await q("delete from public.lohn_stundensaetze where source_key in ($1, $2, $3)",
    [QL("ma-1", "funktionssatz", "250 BAE"), QL("ma-1", "funktionssatz", "300 SAS"), QL("ma-1", "funktionssatz", "275 MO LF")]);
  await q("update public.lohn_stundensaetze set satz = 13 where source_key = 'state:lohnsaetze|loehne|ma-2|grundlohn'");
  await q(`insert into public.lohn_stundensaetze (mitarbeiter_ref, art, funktion, satz, gueltig_ab, source_key)
    values ('ma-9', 'grundlohn', null, 12, date '1970-01-01', 'state:lohnsaetze|loehne|ma-9|grundlohn')`);
  // monatsabschluss : un mois manque, un diffère, une ligne miroir en trop, une reprise sans daten.
  await q("delete from public.monatsabschluesse where kanal = 'baustelle' and monat = '2026-09'");
  // l'écart : la ligne porte un état PLUS ANCIEN du mois (daten et colonnes), comme un miroir resté en retard
  await q(`update public.monatsabschluesse set erzwungen = false, daten = daten || '{"erzwungen": false}'::jsonb, kv_version = 2
    where kanal = 'baustelle' and monat = '2026-10'`);
  await q(`insert into public.monatsabschluesse (kanal, monat, status, daten, kv_version) values
    ('baustelle', '2026-07', 'geschlossen', '{"status": "geschlossen"}'::jsonb, 1),
    ('baustelle', '2026-08', 'geschlossen', null, null)`);
  vorher.lohn = await lohnPar();
  vorher.monat = await monatPar();
  vorher.form = await form();
  for (const f of dateien.filter((x) => x >= LOHN)) await spielen(db, f);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Hotfix 03.11 · rattrapage des miroirs lohnsaetze / monatsabschluss", () => {
  it("le décor : les miroirs suivaient le KV, puis le constat (fehlt, abweichend, ueberzaehlig)", () => {
    expect(vorher.spiegelNachKv.lohn).toMatchObject({ kv: 5, tabelle: 5, fehlt: 0, abweichend: 0, ueberzaehlig: 0 });
    expect(vorher.spiegelNachKv.monat).toMatchObject({ kv: 2, fehlt: 0, abweichend: 0 });
    expect(vorher.lohn).toMatchObject({ kv: 5, fehlt: 3, abweichend: 1, ueberzaehlig: 1 });
    expect(vorher.monat).toMatchObject({ kv: 2, fehlt: 1, abweichend: 1, ueberzaehlig: 1 });
  });

  it("① lohnsaetze : les trois taux sont posés, l'écart aligné (le KV gagne) — parité 0", async () => {
    expect(await lohnPar()).toMatchObject({ kv: 5, tabelle: 6, fehlt: 0, abweichend: 0, ueberzaehlig: 1 });
    const s = Object.fromEntries((await saetze()).map((r) => [r.source_key, Number(r.satz)]));
    expect(s[QL("ma-1", "funktionssatz", "250 BAE")]).toBe(17.25);
    expect(s[QL("ma-1", "funktionssatz", "300 SAS")]).toBe(18);
    expect(s[QL("ma-1", "funktionssatz", "275 MO LF")]).toBe(16.75);
    expect(s["state:lohnsaetze|loehne|ma-2|grundlohn"]).toBe(14);
  });

  it("① monatsabschluss : le mois manquant posé, l'écart aligné — parité 0", async () => {
    expect(await monatPar()).toMatchObject({ kv: 2, fehlt: 0, abweichend: 0, ueberzaehlig: 1 });
    const m = Object.fromEntries((await monate()).map((r) => [r.monat, r]));
    expect(m["2026-09"]).toMatchObject({ status: "geschlossen", erzwungen: false });
    expect(m["2026-10"]).toMatchObject({ status: "geschlossen", erzwungen: true });
  });

  it("② rien n'est retiré : la ligne en trop, la reprise sans daten, la table de forme", async () => {
    expect((await saetze()).map((r) => r.source_key)).toContain("state:lohnsaetze|loehne|ma-9|grundlohn");
    const m = (await monate()).map((r) => r.monat);
    expect(m).toEqual(expect.arrayContaining(["2026-07", "2026-08"]));
    expect(await form()).toEqual(vorher.form);
  });

  it("③ rejoué à parité 0 : aucune ligne touchée", async () => {
    const s = await saetze(), m = await monate(), f = await form();
    await spielen(db, LOHN);
    await spielen(db, MONAT);
    expect(await saetze()).toEqual(s);
    expect(await monate()).toEqual(m);
    expect(await form()).toEqual(f);
  });
});
