// ============================================================
//  PLAN KV (audit Welle 2, 27.10.2026) — state:verwaltung.maDokumente /
//  dokumentTypen → ma_dokumente / dokument_typen. Migration 20261027030400.
//  Ce banc prouve :
//   ① second interrupteur : verwaltung allumé, verwaltung_dokumente éteint →
//     aucune pièce, aucun type ;
//   ② allumé : types (corbeille → aktiv false, catégorie inconnue →
//     sonstiges), pièces (id uuid gardé, id non uuid → uuid stable), pièce
//     sans type et sans homme comptées, corbeille, archivage, Prüfung ;
//   ③ la règle planbar joue pour un homme actif (pièce Voraussetzung
//     expirée → non planifiable, cloche, todo) ; un homme SORTI garde son
//     planbar = false ;
//   ④ une pièce retirée du KV → deleted_at ; plus de 20 d'un coup → aucune
//     retirée, la garde se nomme ;
//   ⑤ backfill puis parité : 0 écart ;
//   ⑥ (030500) la Sperrregel des Stammdaten est la source : « nur_abgelaufen »
//     (défaut, « ouvert ») ne ferme pas un homme sans exemplaire ;
//     « auch_fehlend » le ferme ;
//   ⑦ (030500) le backfill pose planbar en silence : ni cloche ni todo.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let v = 900;
async function kv(wert) {
  v += 1;
  await db.query(
    `insert into public.app_state (key, value, version) values ('state:verwaltung', $1, $2)
     on conflict (key) do update set value = excluded.value, version = excluded.version`,
    [JSON.stringify(wert), v]);
}
const schalter = (an) => db.query(
  `insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
   on conflict (key) do update set value = excluded.value`, [JSON.stringify(an)]);
const paritaet = async () => (await eins("select public.kv_spiegel_angleichen('verwaltung', false) r")).r.paritaet;
const dok = (sk) => eins(`select d.id::text, d.deleted_at, d.archiviert_grund, d.pruefung_status::text, d.status::text, d.ablauf_am::text, m.source_key ma
                            from public.ma_dokumente d join public.mitarbeiter m on m.id = d.mitarbeiter_id where d.source_key = $1`, [sk]);
const planbar = async (sk) => (await eins("select planbar from public.mitarbeiter where source_key = $1", [sk])).planbar;

const T1 = "11111111-1111-4111-8111-111111111111";   // Voraussetzung de « 375 HIB »
const T2 = "22222222-2222-4222-8222-222222222222";   // catégorie inconnue
const T3 = "33333333-3333-4333-8333-333333333333";   // à la corbeille
const D1 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const typen = [
  { id: T1, name: "Probe Schein", kategorie: "schein", voraussetzungFuerFunktionen: ["375 HIB"], pflicht: false, warnungTage: [30, 7] },
  { id: T2, name: "Probe Sonstig", kategorie: "erfunden", voraussetzungFuerFunktionen: [], pflicht: false, warnungTage: [14] },
];
const korb = [{ id: T3, name: "Probe Alt", kategorie: "vertrag", voraussetzungFuerFunktionen: [], pflicht: false, warnungTage: [] }];
const pr = { status: "geprueft", wer: "Probe Prüfer", am: "2026-10-01T08:00:00Z" };
const dokumente = [
  { id: D1, mitarbeiterId: "vd-aktiv", typId: T2, ablaufAm: "2030-01-01", ausgestelltAm: "2025-01-01", pruefung: pr, createdAt: "2026-01-01T00:00:00Z", deletedAt: null },
  { id: "dok-kurz-1", mitarbeiterId: "vd-aktiv", typId: T2, ablaufAm: null, ausgestelltAm: null, createdAt: "2026-01-02T00:00:00Z", deletedAt: "2026-02-01T00:00:00Z", archiviertGrund: "ersetzt" },
  { id: "dok-ohne-typ", mitarbeiterId: "vd-aktiv", typId: "unbekannt", ablaufAm: null, createdAt: "2026-01-03T00:00:00Z", deletedAt: null },
  { id: "dok-ohne-ma", mitarbeiterId: "niemand", typId: T2, ablaufAm: null, createdAt: "2026-01-03T00:00:00Z", deletedAt: null },
];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await q(`insert into public.mitarbeiter (name, source_key, aktiv, planbar, funktionen) values
           ('Probe Aktiv', 'vd-aktiv', true, true, '{"375 HIB"}'),
           ('Probe Sorti', 'vd-sorti', false, false, '{"375 HIB"}')`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Plan KV · pièces du personnel", () => {
  it("① verwaltung allumé, verwaltung_dokumente éteint : rien", async () => {
    await schalter({ verwaltung: "an" });
    await kv({ urlaubKonto: {}, dokumentTypen: typen, dokumentTypenPapierkorb: korb, maDokumente: dokumente });
    expect((await eins("select count(*)::int n from public.ma_dokumente")).n).toBe(0);
    expect((await eins("select count(*)::int n from public.dokument_typen")).n).toBe(0);
  });

  it("② allumé : types, pièces, ids, corbeille, Prüfung", async () => {
    await schalter({ verwaltung: "an", verwaltung_dokumente: "an" });
    // ce qui s'est écrit éteint, seul le backfill le rattrape (comme chaque miroir)
    await kv({ urlaubKonto: {}, dokumentTypen: typen, dokumentTypenPapierkorb: korb, maDokumente: dokumente, x: 1 });
    expect((await eins("select count(*)::int n from public.dokument_typen")).n).toBe(0);
    await eins("select public.kv_spiegel_angleichen('verwaltung', true) r");
    const t = await q("select source_key, aktiv, kategorie::text, warnung_tage from public.dokument_typen order by source_key");
    expect(t).toEqual([
      { source_key: T1, aktiv: true, kategorie: "schein", warnung_tage: [30, 7] },
      { source_key: T2, aktiv: true, kategorie: "sonstiges", warnung_tage: [14] },
      { source_key: T3, aktiv: false, kategorie: "vertrag", warnung_tage: [] }]);
    expect(await dok(D1)).toMatchObject({ id: D1, ma: "vd-aktiv", pruefung_status: "geprueft", status: "gueltig", deleted_at: null });
    const kurz = await dok("dok-kurz-1");
    expect(kurz.id).toBe((await eins("select public.kv_madok_id('dok-kurz-1')::text i")).i);
    expect(kurz.id).not.toBe("dok-kurz-1");
    expect(kurz).toMatchObject({ archiviert_grund: "ersetzt", status: "unbefristet" });
    expect(kurz.deleted_at).not.toBeNull();
    expect(await dok("dok-ohne-typ")).toBeUndefined();
    expect(await dok("dok-ohne-ma")).toBeUndefined();
    const p = await paritaet();
    expect(p.dokumente).toMatchObject({ kv: 4, tabelle: 2, ohne_typ: 1, ohne_mitarbeiter: 1, fehlt: 0, abweichend: 0,
      typen_kv: 3, typen_fehlt: 0, typen_abweichend: 0 });
  });

  it("③ planbar : l'homme actif se ferme, le sorti reste fermé sans sonner", async () => {
    const vorher = (await eins("select count(*)::int n from public.todos where titel = 'Voraussetzungs-Dokument erneuern'")).n;
    const glockenVorher = (await eins("select count(*)::int n from public.notifications where typ = 'dokument_planbar'")).n;
    const abgelaufen = [
      { id: "dok-aktiv-alt", mitarbeiterId: "vd-aktiv", typId: T1, ablaufAm: "2020-01-01", createdAt: "2026-01-04T00:00:00Z", deletedAt: null },
      { id: "dok-sorti-alt", mitarbeiterId: "vd-sorti", typId: T1, ablaufAm: "2020-01-01", createdAt: "2026-01-04T00:00:00Z", deletedAt: null },
      { id: "dok-sorti-neu", mitarbeiterId: "vd-sorti", typId: T2, ablaufAm: null, createdAt: "2026-01-04T00:00:00Z", deletedAt: null },
    ];
    await kv({ urlaubKonto: {}, dokumentTypen: typen, dokumentTypenPapierkorb: korb, maDokumente: [...dokumente, ...abgelaufen] });
    expect(await planbar("vd-aktiv")).toBe(false);
    expect(await planbar("vd-sorti")).toBe(false);
    const nachher = (await eins("select count(*)::int n from public.todos where titel = 'Voraussetzungs-Dokument erneuern'")).n;
    // K4 · G28 (Audit 26 F2) : keine tote Aufgabe mehr in public.todos (kein Schirm liest sie) ;
    // die Glocken bleiben (einsatzleiter + verwaltung), die Aufgabe schlägt der Client vor (dokAblauf).
    expect(nachher - vorher, "tote Aufgabe in public.todos").toBe(0);
    const glockenNachher = (await eins("select count(*)::int n from public.notifications where typ = 'dokument_planbar'")).n;
    expect(glockenNachher - glockenVorher, "die zwei Glocken des Wechsels bleiben").toBeGreaterThanOrEqual(1);
    // l'homme sorti n'est pas rouvert même quand sa pièce redevient valable
    await kv({ urlaubKonto: {}, dokumentTypen: typen, dokumentTypenPapierkorb: korb,
      maDokumente: [...dokumente, abgelaufen[0], { ...abgelaufen[1], ablaufAm: "2031-01-01" }, abgelaufen[2]] });
    expect(await planbar("vd-sorti")).toBe(false);
  });

  it("④ pièce retirée → corbeille ; plus de 20 d'un coup → la garde", async () => {
    const viele = Array.from({ length: 22 }, (_, i) => ({ id: `dok-viel-${i}`, mitarbeiterId: "vd-aktiv", typId: T2, ablaufAm: null, createdAt: "2026-01-05T00:00:00Z", deletedAt: null }));
    const basis = { urlaubKonto: {}, dokumentTypen: typen, dokumentTypenPapierkorb: korb };
    await kv({ ...basis, maDokumente: [...dokumente, ...viele] });
    expect((await eins("select count(*)::int n from public.ma_dokumente where source_key like 'dok-viel-%' and deleted_at is null")).n).toBe(22);
    await kv({ ...basis, maDokumente: [...dokumente, ...viele.slice(1)] });
    expect((await dok("dok-viel-0")).deleted_at).not.toBeNull();
    await kv({ ...basis, maDokumente: dokumente });
    expect((await eins("select count(*)::int n from public.ma_dokumente where source_key like 'dok-viel-%' and deleted_at is null")).n).toBe(21);
    expect((await eins("select count(*)::int n from public.kv_spiegel_fehler where domaene = 'verwaltung' and sqlstate = 'PKV02'")).n).toBe(1);
  });

  it("⑤ backfill puis parité : 0 écart", async () => {
    await db.exec("update public.ma_dokumente set daten = '{}'::jsonb where source_key = '" + D1 + "'");
    expect((await paritaet()).dokumente.abweichend).toBe(1);
    const r = (await eins("select public.kv_spiegel_angleichen('verwaltung', true) r")).r;
    expect(r.paritaet.dokumente).toMatchObject({ fehlt: 0, abweichend: 0, typen_fehlt: 0, typen_abweichend: 0 });
  });

  it("⑥ Sperrregel : ouverte (nur_abgelaufen) → l'homme sans exemplaire reste planifiable ; stricte → fermé", async () => {
    await q("insert into public.mitarbeiter (name, source_key, aktiv, planbar, funktionen) values ('Probe Ohne', 'vd-ohne', true, true, '{\"375 HIB\"}')");
    const sd = (regel) => db.query(`insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1)
      on conflict (key) do update set value = excluded.value`, [JSON.stringify({ mitarbeiter: [], dokumentRegel: regel })]);
    const basis = { urlaubKonto: {}, dokumentTypen: typen, dokumentTypenPapierkorb: korb };
    const ohneT1 = { id: "dok-ohne-t1", mitarbeiterId: "vd-ohne", typId: T2, ablaufAm: null, createdAt: "2026-01-06T00:00:00Z", deletedAt: null };
    await sd("nur_abgelaufen");
    expect((await eins("select public.dokument_sperrregel() r")).r).toBe("nur_abgelaufen");
    await kv({ ...basis, maDokumente: [...dokumente, ohneT1] });
    expect(await planbar("vd-ohne")).toBe(true);
    await sd("auch_fehlend");
    await kv({ ...basis, maDokumente: [...dokumente, { ...ohneT1, notiz: "x" }] });
    expect(await planbar("vd-ohne")).toBe(false);
    await sd("erfunden");
    expect((await eins("select public.dokument_sperrregel() r")).r).toBe("nur_abgelaufen");
    await kv({ ...basis, maDokumente: [...dokumente, { ...ohneT1, notiz: "y" }] });
    expect(await planbar("vd-ohne")).toBe(true);
  });

  it("⑦ le backfill pose planbar sans cloche ni todo", async () => {
    const todos = async () => (await eins("select count(*)::int n from public.todos where titel = 'Voraussetzungs-Dokument erneuern'")).n;
    const glocken = async () => (await eins("select count(*)::int n from public.notifications where typ = 'dokument_planbar'")).n;
    await kv({ urlaubKonto: {}, dokumentTypen: typen, dokumentTypenPapierkorb: korb, maDokumente: [...dokumente,
      { id: "dok-aktiv-alt", mitarbeiterId: "vd-aktiv", typId: T1, ablaufAm: "2020-01-01", createdAt: "2026-01-04T00:00:00Z", deletedAt: null }] });
    // la ligne disparaît (comme une table vide avant le premier backfill)
    await db.exec("delete from public.ma_dokumente where source_key = 'dok-aktiv-alt'");
    await db.exec("update public.mitarbeiter set planbar = true where source_key = 'vd-aktiv'");
    const [t0, g0] = [await todos(), await glocken()];
    await eins("select public.kv_spiegel_angleichen('verwaltung', true) r");
    expect(await planbar("vd-aktiv")).toBe(false);
    expect(await todos()).toBe(t0);
    expect(await glocken()).toBe(g0);
    expect((await eins("select current_setting('josan.planbar_still', true) s")).s || "").toBe("");
  });
});
