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
//   ④ classe `referenz` pour les trois tables ; lecture réservée (RLS) ;
//   ⑤ backfill puis parité : 0 écart ; la clause WHEN reste faite de constantes ;
//   ⑥ une erreur ne garde pas le message (l'entrée porte un nom) ;
//   ⑦ ist (20261027000400, state:ist → ist_zeiten, la correspondance de la
//     reprise) : posé, changé, retiré ; une heure hors HH:MM reste au KV et
//     va au journal ; backfill puis parité : 0 écart ;
//   ⑧ verf (20261027000500, state:verf → ma_verfuegbarkeit) : « plus » → ja,
//     « nein » → nein, case vide sans ligne ; un jour retiré part ; un homme
//     sans fiche est compté ; une valeur inconnue laisse ses lignes intactes ;
//   ⑨ antraege (20261027000600, state:antraege → abwesenheit_antraege, classe
//     betrieb) : posé, statut changé, retiré ; backfill puis parité : 0 écart ;
//   ⑩ warueck (20261027000700, state:warueck → whatsapp_rueckmeldungen) : la
//     correspondance de la reprise, « telefon » gardé dans `daten`, la
//     décision copiée, josan.intern RENDU à sa valeur dans la transaction ;
//     un homonyme n'est pas résolu ; aucune cloche n'est émise ;
//   ⑪ elkontrolle (20261027000800, state:elkontrolle → einsatz_kontrollen) :
//     les deux décisions font une ligne, un état dérivé la retire ; parité 0 ;
//   ⑫ fuelwk (20261027000900, state:fuelwk → kraftstoff_wochen + tageskosten) :
//     la semaine et ses jours, un jour retiré part, la semaine retirée emporte
//     ses jours ; parité 0 ;
//   ⑬ tankbelegzuordnung (20261027001000) : la forme simple et la forme
//     multi-cibles de la reprise, une cible retirée part ; parité 0.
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

  it("④ classe referenz, lecture réservée", async () => {
    const k = await q(`select tabelle, klasse, quelle_key from public.tabellen_klassen
                        where tabelle in ('unterkunft_entscheidungen', 'unterkunft_kandidaten', 'material_inventar') order by 1`);
    expect(k).toEqual([
      { tabelle: "material_inventar", klasse: "referenz", quelle_key: "state:material" },
      { tabelle: "unterkunft_entscheidungen", klasse: "referenz", quelle_key: UK },
      { tabelle: "unterkunft_kandidaten", klasse: "referenz", quelle_key: UK },
    ]);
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

describe("Plan KV · Stufe C, ist → ist_zeiten", () => {
  const z = (k) => eins(`select von, bis, status::text, plan_minuten, kv_rest from public.ist_zeiten
                          where woche_tag || '_' || block_idx || '_' || tag_idx || '_' || pos_idx = $1`, [k]);
  it("⑦ posé, changé, retiré ; une heure fausse va au journal ; parité 0", async () => {
    await kv("state:ist", { "02.11-08.11.26_1_0_0": { von: "06:00", bis: "15:00", plan: 480, ts: "2026-11-02T15:00:00Z" } });
    expect(await z("02.11-08.11.26_1_0_0")).toBeUndefined();   // éteint
    await schalter({ ist: "an" });
    await kv("state:ist", {
      "02.11-08.11.26_1_0_0": { von: "06:00", bis: "15:30", plan: 480, ts: "2026-11-02T15:00:00Z", pause: 30 },
      "02.11-08.11.26_1_0_1": { von: "07:00", bis: "16:00", st: "ok", plan: 480, ts: "2026-11-02T16:00:00Z" },
      "kaputt": { von: "x" } });
    expect(await z("02.11-08.11.26_1_0_0")).toMatchObject({ von: "06:00", bis: "15:30", status: "offen", plan_minuten: 480, kv_rest: { pause: 30 } });
    expect(await z("02.11-08.11.26_1_0_1")).toMatchObject({ status: "ok" });

    await kv("state:ist", {
      "02.11-08.11.26_1_0_0": { von: "06:00", bis: "15:30", plan: 480, ts: "2026-11-02T15:00:00Z", pause: 30 },
      "02.11-08.11.26_1_0_2": { von: "7 Uhr", bis: "16:00", plan: 480 } });
    expect(await z("02.11-08.11.26_1_0_1")).toBeUndefined();
    expect(await z("02.11-08.11.26_1_0_2")).toBeUndefined();
    const f = await eins(`select sqlstate from public.kv_spiegel_fehler where domaene = 'ist' order by am desc limit 1`);
    expect(f.sqlstate).toBe("23514");
    expect(await paritaet("ist")).toMatchObject({ kv: 2, tabelle: 1, fehlt: 1, abweichend: 0, ueberzaehlig: 0 });

    await kv("state:ist", { "02.11-08.11.26_1_0_0": { von: "06:00", bis: "15:30", plan: 480, ts: "2026-11-02T15:00:00Z", pause: 30 } });
    await db.exec("update public.ist_zeiten set bis = '14:00'");
    expect((await paritaet("ist")).abweichend).toBe(1);
    const r = (await eins("select public.kv_spiegel_angleichen('ist', true) r")).r;
    expect(r.paritaet).toMatchObject({ fehlt: 0, abweichend: 0, ueberzaehlig: 0 });
  });
});

describe("Plan KV · Stufe C, verf → ma_verfuegbarkeit", () => {
  const tage = async () => (await q(`select to_char(v.tag, 'YYYY-MM-DD') tag, v.wert::text from public.ma_verfuegbarkeit v
                                       join public.mitarbeiter m on m.id = v.mitarbeiter_id where m.source_key = 'sp-uk' order by 1`));
  it("⑧ plus → ja, nein → nein, retrait, sans fiche, valeur inconnue", async () => {
    await kv("state:verf", { "sp-uk": { "2026-11-03": "nein" } });
    expect(await tage()).toEqual([]);   // éteint
    await schalter({ verf: "an" });
    await kv("state:verf", { "sp-uk": { "2026-11-03": "nein", "2026-11-04": "plus", "2026-11-05": "" }, "niemand": { "2026-11-03": "nein" } });
    expect(await tage()).toEqual([{ tag: "2026-11-03", wert: "nein" }, { tag: "2026-11-04", wert: "ja" }]);
    expect(await paritaet("verf")).toMatchObject({ kv: 2, tabelle: 2, ohne_mitarbeiter: 1, fehlt: 0, abweichend: 0, ueberzaehlig: 0 });

    await kv("state:verf", { "sp-uk": { "2026-11-04": "nein" }, "niemand": { "2026-11-03": "nein" } });
    expect(await tage()).toEqual([{ tag: "2026-11-04", wert: "nein" }]);

    await kv("state:verf", { "sp-uk": { "2026-11-04": "vielleicht" }, "niemand": { "2026-11-03": "nein" } });
    expect(await tage()).toEqual([{ tag: "2026-11-04", wert: "nein" }]);
    const f = await eins(`select meldung from public.kv_spiegel_fehler where domaene = 'verf' order by am desc limit 1`);
    expect(f.meldung).toMatch(/non gardé/);

    await kv("state:verf", { "niemand": {} });
    expect(await tage()).toEqual([]);
    await kv("state:verf", { "sp-uk": { "2026-11-06": "plus" } });
    await db.exec("delete from public.ma_verfuegbarkeit");
    const r = (await eins("select public.kv_spiegel_angleichen('verf', true) r")).r;
    expect(r.paritaet).toMatchObject({ kv: 1, tabelle: 1, fehlt: 0, abweichend: 0, ueberzaehlig: 0 });
  });
});

describe("Plan KV · Stufe C, antraege → abwesenheit_antraege", () => {
  const A1 = { id: "an-1", typ: "urlaub", art: "Urlaub", status: "eingereicht", von: "2026-12-01", bis: "2026-12-05", name: "Probe Person" };
  const st = async (id) => (await eins("select status from public.abwesenheit_antraege where id = $1", [id]))?.status;
  it("⑨ posé, statut changé, retiré, classe betrieb, parité 0", async () => {
    await kv("state:antraege", [{ ...A1, status: "x" }]);
    expect(await st("an-1")).toBeUndefined();
    await schalter({ antraege: "an" });
    await kv("state:antraege", [A1, { ...A1, id: "an-2", typ: "krank" }]);
    expect(await st("an-1")).toBe("eingereicht");
    await kv("state:antraege", [{ ...A1, status: "genehmigt", entschieden: "2026-11-20" }]);
    expect(await st("an-1")).toBe("genehmigt");
    expect(await st("an-2")).toBeUndefined();
    expect((await eins("select klasse from public.tabellen_klassen where tabelle = 'abwesenheit_antraege'")).klasse).toBe("betrieb");
    await db.exec("update public.abwesenheit_antraege set daten = '{}'::jsonb");
    const r = (await eins("select public.kv_spiegel_angleichen('antraege', true) r")).r;
    expect(r.paritaet).toMatchObject({ kv: 1, tabelle: 1, fehlt: 0, abweichend: 0, ueberzaehlig: 0 });
  });
});

describe("Plan KV · Stufe C, warueck → whatsapp_rueckmeldungen", () => {
  const W1 = { id: "wr-1", tag: "02.11-08.11.26", name: "Probe Person", umfang: "woche", antwort: "bestaetigt",
    quelle: "telefon", st: "offen", erfasst_am: "2026-11-01T10:00:00Z", empfangen_am: "2026-11-01T09:00:00Z" };
  const zeile = (id) => eins("select status::text, quelle::text, mitarbeiter_id, daten ->> 'quelle' q from public.whatsapp_rueckmeldungen where kv_id = $1", [id]);
  it("⑩ posé, décision copiée, intern rendu, homonyme non résolu, sans cloche", async () => {
    const glocken = (await eins("select count(*)::int n from public.notifications")).n;
    await kv("state:warueck", [{ ...W1, st: "x" }]);
    expect(await zeile("wr-1")).toBeUndefined();
    await schalter({ warueck: "an" });
    await kv("state:warueck", [W1]);
    const ma = await eins("select id from public.mitarbeiter where source_key = 'sp-uk'");
    expect(await zeile("wr-1")).toMatchObject({ status: "offen", quelle: "whatsapp", q: "telefon", mitarbeiter_id: ma.id });

    await db.exec("begin");
    await db.query("select set_config('josan.intern', 'vorher', true)");
    await kv("state:warueck", [{ ...W1, st: "validiert", entschieden_von: "EL", entschieden_am: "2026-11-01T11:00:00Z" }]);
    const intern = (await eins("select current_setting('josan.intern', true) v")).v;
    await db.exec("commit");
    expect(intern).toBe("vorher");
    expect((await zeile("wr-1")).status).toBe("validiert");

    await q(`insert into public.mitarbeiter (name, source_key) values ('Probe Person', 'sp-uk-2')`);
    await kv("state:warueck", [{ ...W1, st: "validiert", entschieden_von: "EL", entschieden_am: "2026-11-01T11:00:00Z", grund: "neu" }]);
    expect((await zeile("wr-1")).mitarbeiter_id).toBeNull();
    expect((await eins("select count(*)::int n from public.notifications")).n).toBe(glocken);

    await db.exec("update public.whatsapp_rueckmeldungen set daten = '{}'::jsonb");
    const r = (await eins("select public.kv_spiegel_angleichen('warueck', true) r")).r;
    expect(r.paritaet).toMatchObject({ kv: 1, tabelle: 1, fehlt: 0, abweichend: 0, ueberzaehlig: 0 });
  });
});

describe("Plan KV · Stufe C, elkontrolle → einsatz_kontrollen", () => {
  const st = async (k) => (await eins(`select status::text from public.einsatz_kontrollen
                                         where woche_tag || '|' || block_idx || '|' || tag_idx = $1`, [k]))?.status;
  it("⑪ décision posée, changée, état dérivé retiré, parité 0", async () => {
    const E = (status) => ({ status, wer: "EL", bemerkung: null, ts: "2026-11-02T18:00:00Z" });
    await kv("state:elkontrolle", { "02.11-08.11.26|1|0": E("x") });
    expect(await st("02.11-08.11.26|1|0")).toBeUndefined();
    await schalter({ elkontrolle: "an" });
    await kv("state:elkontrolle", { "02.11-08.11.26|1|0": E("bestaetigt"), "02.11-08.11.26|1|1": E("bestaetigt"), "falsch": E("bestaetigt") });
    expect(await st("02.11-08.11.26|1|0")).toBe("bestaetigt");
    await kv("state:elkontrolle", { "02.11-08.11.26|1|0": E("abgeschlossen"), "02.11-08.11.26|1|1": E("offen") });
    expect(await st("02.11-08.11.26|1|0")).toBe("abgeschlossen");
    expect(await st("02.11-08.11.26|1|1")).toBeUndefined();
    expect(await paritaet("elkontrolle")).toMatchObject({ kv: 1, tabelle: 1, fehlt: 0, abweichend: 0, ueberzaehlig: 0 });
    await db.exec("delete from public.einsatz_kontrollen");
    const r = (await eins("select public.kv_spiegel_angleichen('elkontrolle', true) r")).r;
    expect(r.paritaet).toMatchObject({ kv: 1, tabelle: 1, fehlt: 0 });
  });
});

describe("Plan KV · Stufe C, fuelwk → kraftstoff_wochen + kraftstoff_tageskosten", () => {
  const W = { km: 120, l: 9.6, eur: 17.28, n: 3, fails: 1, undatiert: 0, proTagVollstaendig: true, ts: "2026-11-09T08:00:00Z",
    proTag: { "2026-11-02": { km: 80, l: 6.4, eur: 11.52, n: 2 }, "2026-11-03": { km: 40, l: 3.2, eur: 5.76, n: 1 } } };
  const tage = async () => (await q("select to_char(tag, 'YYYY-MM-DD') tag, km::float km from public.kraftstoff_tageskosten order by 1"));
  it("⑫ semaine et jours posés, jour retiré, semaine retirée, parité 0", async () => {
    await kv("state:fuelwk", { "02.11-08.11.26": { ...W, km: 1 } });
    expect(await tage()).toEqual([]);
    await schalter({ fuelwk: "an" });
    await kv("state:fuelwk", { "02.11-08.11.26": W });
    const w = await eins("select km::float, liter::float, eur::float, anzahl, ohne_route from public.kraftstoff_wochen where woche_tag = '02.11-08.11.26'");
    expect(w).toEqual({ km: 120, liter: 9.6, eur: 17.28, anzahl: 3, ohne_route: 1 });
    expect(await tage()).toEqual([{ tag: "2026-11-02", km: 80 }, { tag: "2026-11-03", km: 40 }]);
    expect(await paritaet("fuelwk")).toMatchObject({ kv: 1, tabelle: 1, fehlt: 0, abweichend: 0, ueberzaehlig: 0, tage_kv: 2, tage_tabelle: 2 });

    await kv("state:fuelwk", { "02.11-08.11.26": { ...W, km: 80, proTag: { "2026-11-02": W.proTag["2026-11-02"] } } });
    expect(await tage()).toEqual([{ tag: "2026-11-02", km: 80 }]);
    await kv("state:fuelwk", { "09.11-15.11.26": { ...W, proTag: {} } });
    expect(await tage()).toEqual([]);
    expect((await eins("select count(*)::int n from public.kraftstoff_wochen")).n).toBe(1);

    await db.exec("update public.kraftstoff_wochen set km = 0");
    expect((await paritaet("fuelwk")).abweichend).toBe(1);
    const r = (await eins("select public.kv_spiegel_angleichen('fuelwk', true) r")).r;
    expect(r.paritaet).toMatchObject({ kv: 1, tabelle: 1, fehlt: 0, abweichend: 0, ueberzaehlig: 0 });
  });
});

describe("Plan KV · Stufe C, tankbelegzuordnung → tankbeleg_zuordnungen", () => {
  const zeilen = async () => (await q(`select kasten_key, status::text, modus::text from public.tankbeleg_zuordnungen
                                         where source_key like 'kv:tankbelegzuordnung:%' order by 1`));
  it("⑬ simple, multi-cibles, cible retirée, parité 0", async () => {
    const EIN = { baustelle: "B-1", baustelleKey: "02.11-08.11.26|1", note: "n", ts: "2026-11-02T10:00:00Z", von: "Büro" };
    await kv("state:tankbelegzuordnung", { "tb-1": { ...EIN, note: "x" } });
    expect(await zeilen()).toEqual([]);
    await schalter({ tankbelegzuordnung: "an" });
    await kv("state:tankbelegzuordnung", { "tb-1": EIN });
    expect(await zeilen()).toEqual([{ kasten_key: "02.11-08.11.26|1", status: "freigegeben", modus: "manuell" }]);
    await kv("state:tankbelegzuordnung", { "tb-1": { modus: "anr", anr: "A-1", von: "Büro", ts: "2026-11-02T10:00:00Z",
      ziele: [{ baustelleKey: "02.11-08.11.26|1", baustelle: "B-1" }, { baustelleKey: "02.11-08.11.26|2", baustelle: "B-2" }] } });
    expect(await zeilen()).toEqual([
      { kasten_key: "02.11-08.11.26|1", status: "freigegeben", modus: "anr" },
      { kasten_key: "02.11-08.11.26|2", status: "freigegeben", modus: "anr" }]);
    await kv("state:tankbelegzuordnung", { "tb-1": { modus: "anr", anr: "A-1", von: "Büro", ts: "2026-11-02T10:00:00Z",
      ziele: [{ baustelleKey: "02.11-08.11.26|2", baustelle: "B-2" }] } });
    expect((await zeilen()).map((z) => z.kasten_key)).toEqual(["02.11-08.11.26|2"]);
    expect(await paritaet("tankbelegzuordnung")).toMatchObject({ kv: 1, tabelle: 1, fehlt: 0, abweichend: 0, ueberzaehlig: 0 });
    await db.exec("delete from public.tankbeleg_zuordnungen");
    const r = (await eins("select public.kv_spiegel_angleichen('tankbelegzuordnung', true) r")).r;
    expect(r.paritaet).toMatchObject({ kv: 1, tabelle: 1, fehlt: 0 });
  });
});
