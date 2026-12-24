// Z0 (24.12.2026) · 20261224006700_zwilling_nachpruefung_genauer_1224 (PGlite, ganzer Baum). ALLES ERFUNDEN.
//  Abwesenheit : Anfrage für Anfrage. « Rechnung fehlt » ohne angenommenen Leistungsnachweis : zu ; der Schirm (rechnungFehltAlleWochen) urteilt daneben.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { rechnungFehltAlleWochen } from "../../modules/ln/rechnungKreis1213.js";

const J = JSON.stringify, lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8")), N = "20261224006700_zwilling_nachpruefung_genauer_1224";
const MIG = lies(`supabase/migrations/${N}.sql`), INV = lies(`supabase/rollback/${N}_inverse.sql`), ZAEHLEN = lies("scripts/z0-nachpruefung/zaehlen.sql");
let db; const q = async (s, p) => (await db.query(s, p)).rows, chefin = KONTEN.find((k) => k.drole === "chefin").id;
const plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10), heute = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const MO = (() => { const d = new Date(`${plus(heute, -21)}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); })(), TAG = "ERF.Woche-1";
const setze = (key, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, typeof v === "string" ? v : J(v)]);
const fakt = (regel, id, daten = { text: "x" }) => q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, daten, schwere, inhaber, melder) values ($1,'kompass',$2,$2,'x',$3,'orange','{chefin}',array[$4]::uuid[])", [`kompass:${regel}:${id}`, regel, J(daten), chefin]);
const lauf = async () => (await q("select public.zwilling_nachpruefung() r"))[0].r, zahl = async () => (await q("select public.zwilling_abwesenheit_zahl() n"))[0].n;
const offen = async (regel) => (await q("select id from public.zwilling_fakten where offen and regel = $1 order by id", [regel])).map((x) => x.id.replace(`kompass:${regel}:`, ""));
const zaehlen = async () => Object.fromEntries((await db.exec(ZAEHLEN)).flatMap((r) => r.rows || []).filter((x) => x.regel).map((x) => [x.regel, x]));
const NEIN = { st: "abgelehnt", ts: `${plus(MO, 8)}T10:00:00Z` }, GUT = { st: "geprueft", ts: `${plus(MO, 8)}T10:00:00Z` }, dok = (bi, arten, mehr = {}) => ({ id: `erf-${bi}`, vorlage: "LNW-INFRAGO", zustand: "unterschrieben", baustelle: `${TAG}|${bi}`, entscheidungen: arten.map((art, i) => ({ art, am: `2026-12-0${i + 1}` })), ...mehr });
// n · Kreuz LN je Tag · LN · Dokument · grundlos : der Server schließt
const K = [
  { n: "kein LN", x: ["", ""], zu: true }, { n: "nur hochgeladen", x: [""], ln: { 0: { st: "hochgeladen", fileId: "d" } }, zu: true }, { n: "abgelehnt", x: [""], ln: { 0: NEIN }, zu: true },
  { n: "Kreuz im Plan", x: ["x", "x"] }, { n: "geprüft", x: ["", ""], ln: { 0: GUT, 1: GUT } }, { n: "nur ein Tag geprüft : im Zweifel offen", x: ["", ""], ln: { 0: GUT } }, { n: "Kasten bestätigt", x: [""], ln: { box: { bestaetigt: true, ts: GUT.ts } } },
  { n: "Dokument angenommen", x: [""], dok: ["angenommen"] }, { n: "Dokument angenommen, über baustellen", x: [""], dok: ["angenommen"], mehr: (bi) => ({ baustelle: "", baustellen: [`${TAG}|${bi}`] }) },
  { n: "Dokument, Korrektur verlangt", x: [""], dok: ["korrektur_angefordert"], zu: true }, { n: "Kasten nicht im Plan", x: null },
];
const lnState = {}, docs = [], week = { tag: TAG, monday: new Date(`${MO}T00:00:00`), blocks: [] };

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(MIG); await db.exec(MIG); await db.exec("set session_replication_role = replica");
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [J({ "concept:v2_ueberwachung_1218": "an", "zwilling:nachpruefung_1224": "an" })]);
  for (const t of ["zwilling_fakten", "schicht_zeilen"]) await db.exec(`delete from public.${t}`);
  await q("delete from public.plan_wochen where monday = $1", [MO]); const w = (await q("insert into public.plan_wochen (monday, tag, kopf) values ($1, $2, $3) returning id", [MO, TAG, J({ tag: TAG })]))[0].id;
  for (const [bi, f] of K.entries()) {
    for (const [d, r] of Object.entries(f.ln || {})) { lnState[`${TAG}|${bi}|${d}`] = r; await q("insert into public.ln_kv_nachweise (quelle, teil, eintrag_id, daten) values ('state:ln', '', $1, $2)", [`${TAG}|${bi}|${d}`, J(r)]); }
    if (f.dok) docs.push(dok(bi, f.dok, f.mehr ? f.mehr(bi) : {}));
    await fakt("rechnung_fehlt", `${TAG}|${bi}`.toLowerCase()); if (!f.x) continue;
    const zelle = (x) => ["07:00-15:00", "Kunde", "A-1", x, "", "", ""], b = (await q("insert into public.plan_bloecke (woche_id, block_index, kasten) values ($1, $2, $3) returning id", [w, bi, J({ t: [`Bau ${bi}`] })]))[0].id;
    week.blocks[bi] = { titles: [`Bau ${bi}`], days: Array.from({ length: 7 }, (_, d) => (d < f.x.length ? { uhrzeit: "07:00-15:00", kunde: "Kunde", anr: "A-1", ln: f.x[d], status: "", personal: [] } : {})) };
    for (const [d, x] of f.x.entries()) { const s = (await q("insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, sid, roh) values ((select id from public.baustellen limit 1), $1, $2, $3, $4, $5, $6, $7) returning id", [plus(MO, d), w, b, bi, d, `erf-${bi}-${d}`, J(zelle(x))]))[0].id;
      if (bi === 0) await q("insert into public.schicht_zeilen (schicht_id, zeilen_index, gemeldet_name, gemeldet_kv_id) values ($1, 0, 'Ada Beispiel', 'ma-ada'), ($1, 1, 'Bo Muster', null)", [s]); }
  }
  await setze("state:dokumente", docs);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("Rechnung fehlt ohne angenommenen LN", () => {
  it("der Schirm sieht keinen, den der Server schließt ; im Zweifel bleibt er offen", () => {
    const s = rechnungFehltAlleWochen([week], { lnState, dokumente: docs, rechnreg: { rows: [] }, heute }).map((x) => +x.key.split("|")[1]);
    expect(s.length, "der Vergleich hat etwas zu vergleichen").toBeGreaterThan(2); expect(s.filter((bi) => K[bi].zu)).toEqual([]);
  });
  it("leeres oder unlesbares Lager : nichts", async () => {
    await setze("state:dokumente", "{kaputt"); expect(await lauf()).toEqual({ geschlossen: {} }); await setze("state:dokumente", docs);
    await db.exec("begin; delete from public.ln_kv_nachweise"); expect(await lauf()).toEqual({ geschlossen: {} }); await db.exec("rollback");
  });
  it("genau die ohne jedes Zeichen gehen zu ; die Zählung vorher sagt dieselbe Zahl", async () => {
    const zu = K.filter((f) => f.zu).length; await fakt("rechnung_fehlt", "aelter|bau-0"); expect((await zaehlen()).rechnung_fehlt).toMatchObject({ offen: K.length + 1, sicher: zu });
    expect(await lauf()).toEqual({ geschlossen: { rechnung_fehlt: zu } }); expect((await offen("rechnung_fehlt")).sort()).toEqual([...K.flatMap((f, bi) => (f.zu ? [] : [`${TAG}|${bi}`.toLowerCase()])), "aelter|bau-0"].sort());
  });
});

describe("Abwesenheit, Anfrage für Anfrage", () => {
  const a = (m) => ({ id: "x", typ: "urlaub", status: "eingereicht", von: MO, bis: plus(MO, 1), name: "Ada Beispiel", maId: "ma-ada", ...m }), daten = async () => (await q("select offen, daten ->> 'anzahl' n, daten ->> 'text' t from public.zwilling_fakten where regel = 'abwesenheit_offen'"))[0];
  it("was entschieden ist oder keine Schicht mehr trifft, zählt nicht ; im Zweifel zählt es", async () => {
    const eins = async (m) => { await setze("state:antraege", [a(m)]); return zahl(); };
    for (const m of [{}, { maId: "" }, { name: "" }, { maId: "ma-bo", name: "bo muster " }, { maId: "ma-weg", name: "" }, { name: "", maId: "" }, { von: "kaputt" }, { typ: "krank", bis: "" }]) expect(await eins(m), J(m)).toBe(1);
    for (const m of [{ status: "genehmigt" }, { status: "abgelehnt" }, { deletedAt: "2026" }, { typ: "vorschuss" }, { von: plus(MO, 3), bis: plus(MO, 5) }, { maId: "ma-cem", name: "Cem Vorlage" }]) expect(await eins(m), J(m)).toBe(0);
    await setze("state:antraege", "{kaputt"); expect(await zahl()).toBe(null);
  });
  it("drei, dann eine entschieden : 2 ; nie mehr als vorher ; alle entschieden : zu", async () => {
    await fakt("abwesenheit_offen", "gesamt", { text: "x", anzahl: 3 }); const b = { name: "Bo Muster", maId: "" };
    await setze("state:antraege", [a(), a(b), a({ von: plus(MO, 1) })]); expect(await lauf()).toEqual({ geschlossen: {} }); expect(await daten()).toEqual({ offen: true, n: "3", t: "x" });
    await setze("state:antraege", [a({ status: "genehmigt" }), a(b), a({ von: plus(MO, 1) })]); expect((await zaehlen()).abwesenheit_offen).toMatchObject({ sicher: 0, anfragen_noch: 2 }); expect(await lauf()).toEqual({ geschlossen: {}, abwesenheit_noch: 2 }); expect(await daten()).toEqual({ offen: true, n: "2", t: "x" });
    await setze("state:antraege", [a(), a(b), a(b), a(b)]); expect(await lauf()).toEqual({ geschlossen: {} }); expect((await daten()).n).toBe("2");
    await setze("state:antraege", [a({ status: "abgelehnt" })]); expect(await lauf()).toEqual({ geschlossen: { abwesenheit_offen: 1 } });
  });
});

it("zurück : genau die Körper von 006100 ; wieder hin ; kein Konto ruft die neuen", async () => {
  const s = lies("supabase/migrations/20261224006100_zwilling_nachpruefung_1224.sql"), koerper = async (n) => (await q("select prosrc from pg_proc where proname = $1", [n]))[0]?.prosrc;
  await db.exec(INV); for (const n of ["zwilling_nachpruefung", "zwilling_nachpruefung_faelle", "zwilling_abwesenheit_wahr"]) expect(s.includes(await koerper(n)), n).toBe(true); expect(await koerper("zwilling_rechnung_grundlos")).toBe(undefined); await db.exec(MIG);
  expect((await q("select count(*)::int n from pg_proc p where p.proname in ('zwilling_abwesenheit_zahl','zwilling_rechnung_grundlos','zwilling_nachpruefung','zwilling_nachpruefung_faelle') and has_function_privilege('authenticated', p.oid, 'execute')"))[0].n).toBe(0);
});
