// ============================================================
//  F1 · ANALYSE (29.10.2026, K3-TRAIN ; Koordinator #36 6496909114) — was der
//  Spiegel von R3.5 (kvs_monatsabschluss → monatsabschluesse) mit den Zeilen
//  der Übernahme L.8 (daten IS NULL) tut, wenn kv_spiegel.monatsabschluss
//  angeht ; und ob die Formtabelle ohne ihn gefüllt werden kann. Nur PGlite,
//  kein Schalter auf einem Projekt.
//
//   ① Spiegel aus : eine Schreibung von state:monatsabschluss lässt
//     monatsabschluesse UND die Formtabelle unberührt ;
//   ② Spiegel an, nächste Schreibung : nur die GEÄNDERTEN Monate werden
//     geschrieben ; L.8-Zeilen unveränderter Monate bleiben, wie sie sind
//     (auch wenn der KV etwas anderes sagt) ; keine L.8-Zeile wird gelöscht ;
//   ③ Angleichen (kv_spiegel_angleichen(…, true), der Nachzug aus R3.5) :
//     JEDER Monat des KV überschreibt seine L.8-Zeile (status, erzwungen,
//     geschlossen_am … ; daten gesetzt) — ein L.8-„geschlossen“, das der KV
//     „offen“ führt, wird „offen“, die Monatssperre aus der Tabelle fällt ;
//     L.8-Zeilen OHNE Gegenstück im KV bleiben (nie gelöscht) ;
//   ④ danach ist die überschriebene Zeile eine Spiegel-Zeile : verlässt ihr
//     Monat den KV, wird sie gelöscht ;
//   ⑤ ohne Migration : kvs_monatsabschluss_form_fuellen() füllt die Form bei
//     ausgeschaltetem Spiegel (monatsabschluesse unberührt) — die nächste
//     Schreibung des KV erreicht sie aber nicht (der Auslöser fragt
//     kv_spiegel_an), die Form veraltet ;
//   ⑥ der Prod-Weg (Spiegel an + form_fuellen, ohne Angleichen) mit
//     Fingerabdruck : siehe unten.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const KEY = "state:monatsabschluss";
const DOM = "monatsabschluss";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let v = 9100;
const kv = (wert) => { v += 1; return q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [KEY, JSON.stringify(wert), v]); };
const spiegel = (an) => q(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify(an ? { [DOM]: "an" } : {})]);
const tabelle = async () => Object.fromEntries((await q(`select monat, status::text, erzwungen, notiz, geschlossen_am,
  (daten is not null) as gespiegelt from public.monatsabschluesse where kanal = 'baustelle' order by monat`))
  .map((z) => [z.monat, { status: z.status, gespiegelt: z.gespiegelt, notiz: z.notiz }]));
const form = async () => (await q(`select eintrag_id from public.monatsabschluss_kv_eintraege where quelle = $1 order by 1`, [KEY])).map((z) => z.eintrag_id);
const formDaten = async (m) => (await eins(`select daten from public.monatsabschluss_kv_eintraege where quelle = $1 and eintrag_id = $2`, [KEY, m]) || {}).daten;
// die Monatssperre, wie r34/ext21 sie lesen : Tabelle ODER KV
const gesperrtAusTabelle = async (m) => !!(await eins(`select 1 x from public.monatsabschluesse where kanal = 'baustelle' and monat = $1 and status = 'geschlossen'`, [m]));

const zu = (am) => ({ status: "geschlossen", erzwungen: false, geschlossenAm: am, geschlossenVon: "Lohn", notiz: "KV" });
const auf = { status: "offen", erzwungen: false, wiedergeoeffnetGrund: "Korrektur", wiedergeoeffnetAm: "2026-10-20T10:00:00.000Z", wiedergeoeffnetVon: "Chefin" };
const KV1 = { "2026-07": auf, "2026-08": zu("2026-09-03T06:30:00.000Z"), "2026-09": zu("2026-10-02T08:00:00.000Z"), "2026-10": { status: "offen", erzwungen: false } };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await spiegel(false);
  // die Übernahme L.8 (12.09.2026) : Zeilen OHNE daten, ohne kv_version
  await q(`insert into public.monatsabschluesse (kanal, monat, status, erzwungen, notiz, geschlossen_am) values
    ('baustelle', '2026-06', 'geschlossen', false, 'L.8', '2026-07-03T08:00:00Z'),
    ('baustelle', '2026-07', 'geschlossen', false, 'L.8', '2026-08-04T08:00:00Z'),
    ('baustelle', '2026-08', 'geschlossen', false, 'L.8', '2026-09-03T06:30:00Z')`);
  await kv(KV1);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("F1 · L.8-Zeilen und der Spiegel von R3.5 (PGlite, ohne Schalter auf einem Projekt)", () => {
  it("① Spiegel aus : eine Schreibung lässt monatsabschluesse und die Formtabelle unberührt", async () => {
    const vorher = await tabelle();
    await kv({ ...KV1, "2026-10": zu("2026-10-29T09:00:00.000Z") });
    expect(await tabelle()).toEqual(vorher);
    expect(await form()).toEqual([]);
    expect(vorher).toEqual({
      "2026-06": { status: "geschlossen", gespiegelt: false, notiz: "L.8" },
      "2026-07": { status: "geschlossen", gespiegelt: false, notiz: "L.8" },
      "2026-08": { status: "geschlossen", gespiegelt: false, notiz: "L.8" },
    });
  });

  it("② Spiegel an, nächste Schreibung : nur geänderte Monate ; L.8-Zeilen unveränderter Monate bleiben, keine gelöscht", async () => {
    await spiegel(true);
    await kv({ ...KV1, "2026-10": { status: "offen", erzwungen: false, notiz: "wieder offen" } });   // nur 10 ändert sich
    const t = await tabelle();
    expect(t["2026-10"]).toEqual({ status: "offen", gespiegelt: true, notiz: "wieder offen" });
    // 07 : der KV sagt offen, die L.8-Zeile bleibt geschlossen (unverändert, nicht angefasst)
    expect(t["2026-07"]).toEqual({ status: "geschlossen", gespiegelt: false, notiz: "L.8" });
    expect(t["2026-06"]).toEqual({ status: "geschlossen", gespiegelt: false, notiz: "L.8" });
    expect(t["2026-08"]).toEqual({ status: "geschlossen", gespiegelt: false, notiz: "L.8" });
    expect(t["2026-09"]).toBeUndefined();   // im KV, nicht geändert → fehlt weiter
    // die Formtabelle bekommt bei dieser Schreibung nur den geänderten Eintrag (kv4 arbeitet auf dem Unterschied)
    expect(await form()).toContain("2026-10");
  });

  it("③ Angleichen : jeder KV-Monat überschreibt seine L.8-Zeile ; L.8 ohne KV-Gegenstück bleibt", async () => {
    expect(await gesperrtAusTabelle("2026-07")).toBe(true);
    await q("select public.kv_spiegel_angleichen($1, true)", [DOM]);
    const t = await tabelle();
    // 07 : L.8 « geschlossen » → KV « offen » ; die Sperre aus der Tabelle fällt für diesen Monat
    expect(t["2026-07"]).toEqual({ status: "offen", gespiegelt: true, notiz: null });
    expect(await gesperrtAusTabelle("2026-07")).toBe(false);
    // 08 : gleicher Status, aber überschrieben (notiz « L.8 » → die des KV), daten gesetzt
    expect(t["2026-08"]).toEqual({ status: "geschlossen", gespiegelt: true, notiz: "KV" });
    expect(t["2026-09"]).toEqual({ status: "geschlossen", gespiegelt: true, notiz: "KV" });
    // 06 : kein Gegenstück im KV → bleibt, nie gelöscht
    expect(t["2026-06"]).toEqual({ status: "geschlossen", gespiegelt: false, notiz: "L.8" });
    const p = (await eins("select public.kvs_monatsabschluss_paritaet() r")).r;
    expect(p).toMatchObject({ fehlt: 0, abweichend: 0, ueberzaehlig: 0, tabelle: 5, kv: 4 });
  });

  it("④ danach ist die überschriebene Zeile eine Spiegel-Zeile : verlässt ihr Monat den KV, wird sie gelöscht", async () => {
    const ohne08 = { ...KV1, "2026-10": { status: "offen", erzwungen: false, notiz: "wieder offen" } };
    delete ohne08["2026-08"];
    await kv(ohne08);
    const t = await tabelle();
    expect(t["2026-08"]).toBeUndefined();
    expect(t["2026-06"]).toEqual({ status: "geschlossen", gespiegelt: false, notiz: "L.8" });
  });

  it("⑤ ohne Migration : form_fuellen füllt die Form bei Spiegel aus, die nächste Schreibung erreicht sie aber nicht", async () => {
    await spiegel(false);
    await q("delete from public.monatsabschluss_kv_eintraege where quelle = $1", [KEY]);
    const tVorher = await tabelle();
    await kv({ "2026-09": zu("2026-10-02T08:00:00.000Z"), "2026-10": { status: "offen", erzwungen: false } });
    await q("select public.kvs_monatsabschluss_form_fuellen()");
    expect(await form()).toEqual(["2026-09", "2026-10"]);
    expect(await tabelle()).toEqual(tVorher);   // monatsabschluesse nicht angefasst
    await kv({ "2026-09": zu("2026-10-02T08:00:00.000Z"), "2026-10": zu("2026-10-31T09:00:00.000Z"), "2026-11": { status: "offen", erzwungen: false } });
    expect(await form()).toEqual(["2026-09", "2026-10"]);   // 11 fehlt
    expect((await formDaten("2026-10")).status).toBe("offen");   // veraltet : der KV sagt geschlossen
  });
});

// ------------------------------------------------------------------
// ⑥ DER WEG FÜR PROD (Koordinator 17:46, 6496983044) : wie auf Staging —
// Spiegel `monatsabschluss` an, kvs_monatsabschluss_form_fuellen(), OHNE
// Angleichen — dann die nächste Schreibung. Fingerabdruck von
// monatsabschluesse vor und nach jedem Schritt, getrennt nach
//   L8 : Zeilen ohne daten (Übernahme L.8),
//   OHNE_KV : Zeilen, deren Monat der KV nicht führt.
// ------------------------------------------------------------------
const abdruck = async (wo) => {
  const r = await eins(`select count(*)::int n, md5(coalesce(string_agg(t::text, '|' order by kanal, monat), '')) h
    from public.monatsabschluesse t where ${wo}`);
  return `${r.n}:${r.h}`;
};
const L8 = "t.daten is null";
const OHNE_KV = `not exists (select 1 from public.app_state a cross join lateral jsonb_each(a.value::jsonb) e
  where a.key = 'state:monatsabschluss' and e.key = t.monat)`;
const ALLE = "true";

describe("F1 · ⑥ Prod-Weg : Spiegel an + form_fuellen + nächste Schreibung (Fingerabdruck)", () => {
  beforeAll(async () => {
    if (db) await db.close();
    db = new PGlite({ extensions: { pgcrypto } });
    await db.exec(DECOR);
    for (const f of migrationsListe()) await spielen(db, f);
    await db.exec(fs.readFileSync(SEED, "utf8"));
    await supabaseTischrechte(db);
    await spiegel(false);
    // Prod-ähnlich : L.8-Zeilen (daten null) — 05/06 ohne KV-Gegenstück, 07/08 mit ; 07 widerspricht dem KV
    await q(`insert into public.monatsabschluesse (kanal, monat, status, erzwungen, notiz, geschlossen_am) values
      ('baustelle', '2026-05', 'geschlossen', false, 'L.8', '2026-06-03T08:00:00Z'),
      ('baustelle', '2026-06', 'geschlossen', false, 'L.8', '2026-07-03T08:00:00Z'),
      ('baustelle', '2026-07', 'geschlossen', false, 'L.8', '2026-08-04T08:00:00Z'),
      ('baustelle', '2026-08', 'geschlossen', false, 'L.8', '2026-09-03T06:30:00Z')`);
    await kv(KV1);
  }, 300000);

  it("⑥a Spiegel an + form_fuellen : monatsabschluesse unverändert (alle, L.8, ohne KV) ; Form voll", async () => {
    const vorher = { alle: await abdruck(ALLE), l8: await abdruck(L8), ohneKv: await abdruck(OHNE_KV) };
    await spiegel(true);
    await q("select public.kvs_monatsabschluss_form_fuellen()");
    expect({ alle: await abdruck(ALLE), l8: await abdruck(L8), ohneKv: await abdruck(OHNE_KV) }).toEqual(vorher);
    expect(await form()).toEqual(["2026-07", "2026-08", "2026-09", "2026-10"]);
  });

  it("⑥b nächste Schreibung, die einen Monat OHNE L.8-Zeile ändert : L.8 und ohne-KV unverändert, nur der Monat dazu", async () => {
    const l8 = await abdruck(L8), ohneKv = await abdruck(OHNE_KV);
    await kv({ ...KV1, "2026-10": zu("2026-10-31T09:00:00.000Z") });
    expect(await abdruck(L8)).toBe(l8);
    expect(await abdruck(OHNE_KV)).toBe(ohneKv);
    const t = await tabelle();
    expect(Object.keys(t)).toEqual(["2026-05", "2026-06", "2026-07", "2026-08", "2026-10"]);
    expect(t["2026-10"]).toEqual({ status: "geschlossen", gespiegelt: true, notiz: "KV" });
    expect(t["2026-07"].status).toBe("geschlossen");   // widerspricht dem KV, bleibt
    expect((await formDaten("2026-10")).status).toBe("geschlossen");   // die Form folgt
  });

  it("⑥c nächste Schreibung, die einen Monat MIT L.8-Zeile ändert : genau diese Zeile wird überschrieben, sonst nichts", async () => {
    const ohneKv = await abdruck(OHNE_KV);
    const vorher = await tabelle();
    await kv({ ...KV1, "2026-10": zu("2026-10-31T09:00:00.000Z"), "2026-07": { ...auf, notiz: "erneut geprüft" } });
    const t = await tabelle();
    expect(t["2026-07"]).toEqual({ status: "offen", gespiegelt: true, notiz: "erneut geprüft" });   // L.8 « geschlossen » → KV « offen »
    expect(await gesperrtAusTabelle("2026-07")).toBe(false);
    for (const m of ["2026-05", "2026-06", "2026-08", "2026-10"]) expect(t[m], m).toEqual(vorher[m]);
    expect(await abdruck(OHNE_KV)).toBe(ohneKv);   // Monate ohne KV-Gegenstück : nie angefasst
  });

  it("⑥d ein Monat verlässt den KV : seine L.8-Zeile bleibt (nur Spiegel-Zeilen werden gelöscht)", async () => {
    const l8 = await abdruck(L8);
    const ohne08 = { ...KV1, "2026-10": zu("2026-10-31T09:00:00.000Z"), "2026-07": { ...auf, notiz: "erneut geprüft" } };
    delete ohne08["2026-08"];
    await kv(ohne08);
    expect(await abdruck(L8)).toBe(l8);   // 08 (L.8) bleibt ; 05/06 bleiben
    expect((await tabelle())["2026-08"]).toEqual({ status: "geschlossen", gespiegelt: false, notiz: "L.8" });
    expect(await form()).not.toContain("2026-08");   // die Form folgt dem KV
  });
});
