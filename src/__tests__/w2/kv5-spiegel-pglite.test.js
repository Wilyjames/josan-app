// ============================================================
//  PLAN KV (audit Welle 2) — LOT 5 : Ist-Zeiten, Kontrollen, WhatsApp-Rücklauf,
//  Hinweise, Urlaub/Verfügbarkeit, Kraftstoff, Anträge, Personalakte, Fuhrpark
//  (migrations 2026102702xxxx), sur l'outil commun du lot 4.
//
//  L'outil commun (20261027010000_kv4_teile_werkzeug) et chaque domaine du
//  lot. Pour CHAQUE domaine, le même banc :
//   ① ÉTEINT par défaut : le KV s'écrit, aucune ligne ne naît ;
//   ② allumé : une ligne par entité, l'entrée entière dans `daten` ;
//   ③ une entité changée, une retirée : la table suit, les autres ne bougent pas ;
//   ④ une valeur illisible : l'écriture du KV PASSE, l'erreur va dans
//     kv_spiegel_fehler ;
//   ⑤ backfill (kv_spiegel_angleichen) puis parité : 0 écart.
//  Et la clause WHEN reste faite de constantes.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let v = 5000;
async function kv(key, wert) {
  v += 1;
  await db.query(
    `insert into public.app_state (key, value, version) values ($1, $2, $3)
     on conflict (key) do update set value = excluded.value, version = excluded.version`,
    [key, typeof wert === "string" ? wert : JSON.stringify(wert), v]);
}
let an = {};
const schalter = (dom, wert = "an") => {
  an = { ...an, [dom]: wert };
  return db.query(
    `insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
     on conflict (key) do update set value = excluded.value`, [JSON.stringify(an)]);
};
const paritaet = async (dom) => (await eins("select public.kv_spiegel_angleichen($1, false) r", [dom])).r.paritaet;
const fehler = async (dom) => (await eins("select count(*)::int n from public.kv_spiegel_fehler where domaene = $1", [dom])).n;

// Un cas par domaine : la clé, une valeur de départ (forme lue dans le
// code des écrivains, contenu inventé), une valeur suivante (une entité changée, une
// retirée), et ce que la table doit porter.
const FAELLE = [
  {
    dom: "ist", key: "state:ist", tabelle: "ist_zeiten",
    zaehle: "select count(*)::int n from public.ist_zeiten where daten is not null",
    a: { "19.10-25.10.26_8_1_0": { von: "07:00", bis: "15:30", st: "ok", ts: "2026-10-20T16:00:00Z", plan: 480, pause: 30 },
      "19.10-25.10.26_8_1_1": { von: "07:00", bis: "15:00" } },
    b: { "19.10-25.10.26_8_1_0": { von: "07:00", bis: "16:00", st: "ok", ts: "2026-10-20T17:00:00Z", plan: 480, pause: 30 } },
    n: [2, 1], illisible: "[1]",
    pruefe: async () => expect(await eins("select block_idx, tag_idx, pos_idx, status, plan_minuten, kv_rest from public.ist_zeiten where source_key = 'state:ist|19.10-25.10.26_8_1_0'"))
      .toMatchObject({ block_idx: 8, tag_idx: 1, pos_idx: 0, status: "ok", plan_minuten: 480, kv_rest: { pause: 30 } }),
  },
  {
    dom: "elkontrolle", key: "state:elkontrolle", tabelle: "einsatz_kontrollen",
    zaehle: "select count(*)::int n from public.einsatz_kontrollen where daten is not null",
    a: { "19.10-25.10.26|8|1": { status: "bestaetigt", wer: "EL", ts: "2026-10-20T16:00:00Z" },
      "19.10-25.10.26|8|2": { status: "abgeschlossen", wer: "EL", bemerkung: "ok" } },
    b: { "19.10-25.10.26|8|1": { status: "abgeschlossen", wer: "EL", ts: "2026-10-21T16:00:00Z", ersetzt: { status: "bestaetigt" } } },
    n: [2, 1], illisible: "[1]",
    pruefe: async () => expect(await eins("select status, wer from public.einsatz_kontrollen where tag_idx = 2"))
      .toMatchObject({ status: "abgeschlossen", wer: "EL" }),
  },
  {
    dom: "warueck", key: "state:warueck", tabelle: "bestaetigung_kv_rueckmeldungen",
    a: [{ id: "wr1", tag: "19.10-25.10.26", name: "Anna Probe", antwort: "ja", status: "offen" }, { id: "wr2", tag: "19.10-25.10.26", name: "Bert Probe" }],
    b: [{ id: "wr1", tag: "19.10-25.10.26", name: "Anna Probe", antwort: "ja", status: "angewendet" }],
    n: [2, 1], spalte: ["name", "Anna Probe"],
    pruefe: async () => expect((await eins("select count(*)::int n from public.whatsapp_rueckmeldungen")).n).toBe(0),
  },
  {
    dom: "hinweise", key: "state:hinweise", tabelle: "baustellen_kv_hinweise",
    a: { "0_3": "Schlüssel beim Pförtner", "1_0": "Zufahrt Tor 2" },
    b: { "0_3": "Schlüssel beim Pförtner holen" },
    n: [2, 1], spalte: ["text", "Zufahrt Tor 2"], illisible: "[1]",
  },
  {
    dom: "verf", key: "state:verf", tabelle: "ma_verfuegbarkeit",
    zaehle: "select count(*)::int n from public.ma_verfuegbarkeit where daten is not null",
    vorher: async () => {
      await db.query(`insert into public.mitarbeiter (name, source_key) values ('Verf Probe', 'ma:vf1')
                      on conflict do nothing`);
    },
    a: { vf1: { "2026-11-02": "ja", "2026-11-03": "nein" } },
    b: { vf1: { "2026-11-02": "nein" } },
    n: [2, 1], illisible: "[1]",
    pruefe: async () => expect((await eins("select wert from public.ma_verfuegbarkeit where tag = '2026-11-03'")).wert).toBe("nein"),
  },
  {
    dom: "fuelwk", key: "state:fuelwk", tabelle: "kraftstoff_wochen",
    zaehle: "select count(*)::int n from public.kraftstoff_wochen where daten is not null",
    a: { "19.10-25.10.26": { km: 120.5, l: 9.6, eur: 17.28, n: 3, fails: 1, proTag: { "2026-10-20": { km: 40 } }, proTagVollstaendig: true, undatiert: 0, ts: "2026-10-26T08:00:00Z" },
      "26.10-01.11.26": { km: 10, l: 1, eur: 1.8, n: 1, fails: 0 } },
    b: { "19.10-25.10.26": { km: 130, l: 10.4, eur: 18.72, n: 3, fails: 0, proTagVollstaendig: false, undatiert: 1, ts: "2026-10-27T08:00:00Z" } },
    n: [2, 1], illisible: "[1]",
    pruefe: async () => expect(await eins("select km, liter, anzahl, ohne_route from public.kraftstoff_wochen where woche_tag = '19.10-25.10.26'"))
      .toMatchObject({ km: "120.5", liter: "9.6", anzahl: 3, ohne_route: 1 }),
  },
  {
    dom: "fuelreq", key: "state:fuelreq", tabelle: "kraftstoff_kv_eintraege",
    a: { anfragen: [{ id: "fa1", status: "eingereicht", mitarbeiterId: "ma1" }], transaktionen: [{ id: "tx1" }], belege: [], bewegungen: [],
      konten: { ma1: { saldo: 10 } }, chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], verbrauchRegeln: { schwelleProzent: 20 } },
    b: { anfragen: [{ id: "fa1", status: "beleg_erhalten", mitarbeiterId: "ma1" }], transaktionen: [], belege: [], bewegungen: [],
      konten: { ma1: { saldo: 10 } }, chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], verbrauchRegeln: { schwelleProzent: 20 } },
    n: [4, 3], spalte: ["mitarbeiter_id", "ma1"],
    pruefe: async () => expect((await eins("select count(*)::int n from public.kraftstoff_anfragen")).n).toBe(0),
  },
  {
    dom: "tankbelegzuordnung", key: "state:tankbelegzuordnung", tabelle: "kraftstoff_kv_eintraege",
    a: { b1: { baustelleKey: "19.10-25.10.26|8", modus: "direkt" }, b2: { ziele: [{ baustelleKey: "19.10-25.10.26|9" }] } },
    b: { b1: { baustelleKey: "19.10-25.10.26|8", modus: "manuell" } },
    n: [2, 1], illisible: "[1]",
  },
  {
    dom: "antraege", key: "state:antraege", tabelle: "antraege_kv_eintraege",
    a: [{ id: "an1", typ: "urlaub", maId: "ma1", von: "2026-11-02", bis: "2026-11-06", status: "beantragt" }, { id: "an2", typ: "gespraech", name: "B" }],
    b: [{ id: "an1", typ: "urlaub", maId: "ma1", von: "2026-11-02", bis: "2026-11-06", status: "genehmigt" }],
    n: [2, 1], spalte: ["typ", "urlaub"],
    pruefe: async () => expect((await eins("select count(*)::int n from public.presence")).n).toBe(0),
  },
  {
    dom: "sonstige_antraege", key: "state:sonstige_antraege", tabelle: "antraege_kv_eintraege",
    a: { antraege: [{ id: "sa1", typ: "vorschuss", mitarbeiterId: "ma1", betrag: 100 }], checkins: [{ id: "ci1", mitarbeiterId: "ma1" }] },
    b: { antraege: [{ id: "sa1", typ: "vorschuss", mitarbeiterId: "ma1", betrag: 150 }], checkins: [] },
    n: [2, 1], spalte: ["typ", "vorschuss"],
  },
  {
    dom: "personalakte", key: "state:personalakte", tabelle: "personalakte_kv_dokumente",
    zaehle: `select (select count(*) from public.personalakte_kv_dokumente)
                  + (select count(*) from public.medizinisch_zugriffe where daten is not null) as n`,
    verfaelsche: "update public.personalakte_kv_dokumente set daten = '{\"faux\":1}' where quelle = $1",
    a: { dokumente: { d1: { dateiId: "f1", fname: "a.pdf" }, d2: { dateiId: "f2", notiz: "x" } },
      medizinischZugriffe: [{ id: "mz1", dokumentId: "d1", mitarbeiterId: "ma1", akteur: "Verwaltung", ts: "2026-10-27T08:00:00Z" }] },
    b: { dokumente: { d1: { dateiId: "f1", fname: "a.pdf", pruefungNotiz: "geprüft" } }, medizinischZugriffe: [] },
    n: [3, 1], illisible: "[1]",
    pruefe: async () => {
      expect(await eins("select dokument_ref, akteur_name from public.medizinisch_zugriffe where source_key = 'state:personalakte|mz1'"))
        .toMatchObject({ dokument_ref: "d1", akteur_name: "Verwaltung" });
      expect((await eins("select count(*)::int n from public.ma_dokumente")).n).toBe(0);
    },
  },
  {
    dom: "fuhrpark", key: "state:fuhrpark", tabelle: "fuhrpark_kv_eintraege",
    zaehle: `select (select count(*) from public.fuhrpark_kv_eintraege)
                  + (select count(*) from public.fahrzeuge where daten is not null) as n`,
    verfaelsche: "update public.fuhrpark_kv_eintraege set daten = '{\"faux\":1}' where quelle = $1",
    a: { fahrzeuge: [{ id: "fz1", kennzeichen: "KA-AB 1", typ: "bus", verbrauch: 9.5, tuevBis: "2027-03-01", status: "verfuegbar" },
      { id: "fz2", kennzeichen: "KA-AB 2" }],
      versicherungen: [{ id: "v1", fahrzeugId: "fz1" }], fuehrerscheine: { ma1: { klasse: "B" } }, einstellungen: { verbrauchBus: 10 },
      zuordnungen: [], ereignisse: [], kfzKosten: [], protokolle: [], dokumente: [], fahrzeugAnfragen: [] },
    b: { fahrzeuge: [{ id: "fz1", kennzeichen: "KA-AB 1", typ: "bus", verbrauch: 10, tuevBis: "2027-03-01", status: "werkstatt" }],
      versicherungen: [{ id: "v1", fahrzeugId: "fz1" }], fuehrerscheine: {}, einstellungen: { verbrauchBus: 10 },
      zuordnungen: [], ereignisse: [], kfzKosten: [], protokolle: [], dokumente: [], fahrzeugAnfragen: [] },
    n: [5, 3], illisible: "[1]",
    pruefe: async () => {
      expect(await eins("select kennzeichen, typ, verbrauch_l_100km, aktueller_mitarbeiter_id from public.fahrzeuge where source_key = 'fz1'"))
        .toMatchObject({ kennzeichen: "KA-AB 1", typ: "bus", aktueller_mitarbeiter_id: null });
      expect((await eins("select count(*)::int n from public.fahrzeug_zuordnungen")).n).toBe(0);
    },
  },
];

const zeilen = async (f) => {
  const sql = f.zaehle || `select count(*)::int n from public.${f.tabelle} where quelle = $1`;
  return (await eins(sql, sql.includes("$1") ? [f.key] : [])).n;
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe.each(FAELLE)("Plan KV · lot 5 · $dom ($key → $tabelle)", (f) => {
  it("① éteint : le KV s'écrit, aucune ligne", async () => {
    if (f.vorher) await f.vorher();
    await kv(f.key, f.a);
    expect(await zeilen(f)).toBe(0);
  });

  it("② allumé : une ligne par entité, l'entrée entière dans daten", async () => {
    await schalter(f.dom);
    await db.query("delete from public.app_state where key = $1", [f.key]);   // allumer ne rattrape rien : la clé renaît
    await kv(f.key, f.a);
    expect(await zeilen(f)).toBe(f.n[0]);
    if (f.spalte) {
      const [s, w] = f.spalte;
      expect((await eins(`select count(*)::int n from public.${f.tabelle} where quelle = $1 and ${s} = $2`, [f.key, w])).n).toBeGreaterThan(0);
    }
    if (f.pruefe) await f.pruefe();
    expect(await paritaet(f.dom)).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0, unlesbar: 0 });
  });

  it("③ changée et retirée : la table suit", async () => {
    await kv(f.key, f.b);
    expect(await zeilen(f)).toBe(f.n[1]);
    expect(await paritaet(f.dom)).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
  });

  it("④ illisible : le KV s'écrit quand même, l'erreur est notée", async () => {
    const vorher = await fehler(f.dom);
    if (f.illisible === false) {
      // une clé = une valeur : toute valeur JSON se recopie telle quelle (app_state refuse le non-JSON)
      await kv(f.key, "\"kaputt\"");
      expect(await fehler(f.dom)).toBe(vorher);
      expect(await paritaet(f.dom)).toMatchObject({ fehlt: 0, abweichend: 0 });
      return;
    }
    await kv(f.key, f.illisible || "\"kaputt\"");
    expect((await eins("select value from public.app_state where key = $1", [f.key])).value).toBe(f.illisible || "\"kaputt\"");
    expect(await fehler(f.dom)).toBe(vorher + 1);
    expect((await paritaet(f.dom)).unlesbar).toBe(1);
  });

  it("⑤ backfill puis parité : 0 écart", async () => {
    await schalter(f.dom, "aus");
    await kv(f.key, f.a);                                  // éteint : la table a du retard
    if (f.verfaelsche) await db.query(f.verfaelsche, [f.key]);
    else if (f.zaehle) await db.query(`update public.${f.tabelle} set daten = '{"faux":1}' where daten is not null`);
    else await db.query(`update public.${f.tabelle} set daten = '{"faux":1}' where quelle = $1`, [f.key]);
    const r = (await eins("select public.kv_spiegel_angleichen($1, true) r", [f.dom])).r;
    expect(r.paritaet).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0, unlesbar: 0, kv: f.n[0] });
    await schalter(f.dom);
  });
});


describe("Plan KV · lot 5 · le déclencheur et les tables déjà là", () => {
  it("la clause WHEN nomme les clés du lot, sans appel de fonction", async () => {
    const d = (await eins("select pg_get_triggerdef(oid) d from pg_trigger where tgname = 'trg_95_kv_spiegel'")).d;
    const when = d.slice(d.indexOf("WHEN"), d.indexOf("EXECUTE"));
    for (const f of FAELLE) expect(when, f.dom).toContain(`'${f.praefix || f.key}'`);
    expect(when).not.toMatch(/kv_spiegel_an|\(\s*new\.key\s*\)/);
  });

  it("une ligne déjà reprise (clé naturelle, sans source_key) est reprise à son compte, pas doublée", async () => {
    await db.query(`insert into public.einsatz_kontrollen (woche_tag, block_idx, tag_idx, status, wer)
                    values ('26.10-01.11.26', 3, 0, 'bestaetigt', 'Reprise')`);
    await kv("state:elkontrolle", { "26.10-01.11.26|3|0": { status: "abgeschlossen", wer: "EL" } });
    const z = await q("select status, wer, source_key from public.einsatz_kontrollen where woche_tag = '26.10-01.11.26'");
    expect(z).toHaveLength(1);
    expect(z[0]).toMatchObject({ status: "abgeschlossen", wer: "EL", source_key: "state:elkontrolle|26.10-01.11.26|3|0" });
  });

  it("fahrzeuge : la ligne du second écrivain (drapeau de recette, même source_key) est reprise, pas doublée", async () => {
    await db.query(`insert into public.fahrzeuge (kennzeichen, source_key, typ) values ('KA-XY 9', 'fz9', 'auto')`);
    await kv("state:fuhrpark", { fahrzeuge: [{ id: "fz1", kennzeichen: "KA-AB 1", typ: "bus" }, { id: "fz9", kennzeichen: "KA-XY 99", typ: "auto" }] });
    const z = await q("select kennzeichen, daten is not null as gespiegelt from public.fahrzeuge where source_key = 'fz9'");
    expect(z).toEqual([{ kennzeichen: "KA-XY 99", gespiegelt: true }]);
  });

  it("une ligne d'une autre voie n'est jamais effacée par le miroir", async () => {
    await db.query(`insert into public.ist_zeiten (woche_tag, block_idx, tag_idx, pos_idx, von) values ('hand', 0, 0, 0, '06:00')`);
    await kv("state:ist", {});
    expect((await eins("select count(*)::int n from public.ist_zeiten where woche_tag = 'hand'")).n).toBe(1);
    expect((await eins("select count(*)::int n from public.ist_zeiten where daten is not null")).n).toBe(0);
  });
});
