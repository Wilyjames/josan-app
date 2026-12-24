// ============================================================
//  20261223500000 · FALSCHE FAKTEN « LN fehlt » (PGlite, ganzer Baum). ERFUNDENE DATEN.
//   ① nur die falschen gehen zu : jede Schicht des Kastens bis heute hat ihren LN ; im Zweifel bleibt die Zeile offen ; ② keine Zeile verschwindet, keine Glocke, sonst ist jede Zeile gleich ;
//   ③ zweimal spielbar ; ④ ein neues « LN fehlt » geht wieder auf ; ⑤ die Umkehr öffnet genau diese, mit ihren Meldern, und nimmt die Tabelle mit.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";
import { kurzHash } from "../../modules/zwillingZustand/kurzHash.js";

const N = "20261223500000_ln_fehlt_falsche_schliessen_1224", J = JSON.stringify;
const lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8"));
const NEU = lies(`supabase/migrations/${N}.sql`), ZURUECK = lies(`supabase/rollback/${N}_inverse.sql`);
const konto = (d) => KONTEN.find((k) => k.drole === d).id, LN = [konto("chefin"), konto("verwaltung")];
let db, vorher;
const q = async (s, p) => (await db.query(s, p)).rows;
const alle = () => q("select * from public.zwilling_fakten order by id");
const tagPlus = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const HEUTE = tagPlus(0), montagVon = (iso) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const WOCHE = { alt: "ERF-ALT", jetzt: "ERF-JETZT" }, MONTAG = { alt: montagVon(tagPlus(-21)), jetzt: montagVon(HEUTE) };
const plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const pdf = { st: "hochgeladen", fileId: "erf-datei" }, gut = { st: "geprueft" }, zelle = (status = "") => ["07:00-15:00", "Kunde Eins", "A-9001", "", "", "", status];
// name · Tage (Status) · LN je Tag · schließt ? · Zusätze
const FAELLE = [
  { n: "geprueft und abgegeben", tage: ["", ""], ln: { 0: gut, 1: pdf }, zu: true },
  { n: "digital mit Datei", tage: [""], ln: { 0: { st: "digital", dateien: [{ fileId: "x" }] } }, zu: true },
  { n: "ein LN für den ganzen Zeitraum", tage: ["", "", ""], ln: { 0: { ...pdf, zeitraum: { von: plus(MONTAG.alt, 0), bis: plus(MONTAG.alt, 2) } } }, zu: true },
  { n: "unterschriebenes Dokument", tage: [""], ln: {}, dok: "unterschrieben", zu: true },
  { n: "stornierte Schicht braucht keinen LN", tage: ["", "Storniert"], ln: { 0: gut }, zu: true },
  { n: "ein Tag fehlt wirklich", tage: ["", ""], ln: { 0: gut }, zu: false },
  { n: "abgelehnt", tage: ["", ""], ln: { 0: gut, 1: { ...pdf, st: "abgelehnt" } }, zu: false },
  { n: "abgelehnt, obwohl ein anderer den Zeitraum nennt", tage: ["", ""], ln: { 0: { ...pdf, zeitraum: { von: plus(MONTAG.alt, 0), bis: plus(MONTAG.alt, 1) } }, 1: { st: "abgelehnt" } }, zu: false },
  { n: "abgegeben ohne Datei", tage: [""], ln: { 0: { st: "hochgeladen" } }, zu: false },
  { n: "digital ohne Datei", tage: [""], ln: { 0: { st: "digital" } }, zu: false },
  { n: "nur der Zeitraum bestätigt", tage: [""], ln: { box: gut }, zu: false },
  { n: "Dokument erst im Entwurf", tage: [""], ln: {}, dok: "Entwurf", zu: false },
  { n: "Zeile von heute, mit nr", tage: [""], ln: { 0: gut }, daten: { nr: ["a"] }, zu: false },
  { n: "Frist aus einer anderen Woche", tage: [""], ln: { 0: gut }, frist: plus(MONTAG.alt, 9), zu: false },
  { n: "ohne Frist", tage: [""], ln: { 0: gut }, frist: null, zu: false },
  { n: "Kasten nicht mehr im Plan", tage: null, ln: { 0: gut }, zu: false },
  { n: "nur stornierte Schichten", tage: ["Storniert"], ln: { 0: gut }, zu: false },
  { n: "diese Woche : bis heute alles da, der Rest kommt noch", woche: "jetzt", tage: ["", "", "", "", "", "", ""], bisHeute: true, zu: true },
];
FAELLE.forEach((f, i) => { f.woche ||= "alt"; f.kasten = `${WOCHE[f.woche]}|${i}`; f.id = `assistent:ln_postfach_radar:baustelle:${kurzHash(f.kasten)}`; });
const ZU = FAELLE.filter((f) => f.zu).map((f) => f.id).sort();

beforeAll(async () => {
  db = (await weltBauen({ lesetuer: LESETUER_STAGING })).db;
  await db.exec(ZURUECK);   // der Baum hat sie schon gespielt : zurück auf davor
  await db.exec("set session_replication_role = replica");
  await q("delete from public.plan_wochen where monday = any ($1::date[])", [Object.values(MONTAG)]);
  const woche = {}, dokumente = [];
  for (const w of ["alt", "jetzt"]) woche[w] = (await q("insert into public.plan_wochen (monday, tag, kopf) values ($1, $2, $3) returning id", [MONTAG[w], WOCHE[w], J({ tag: WOCHE[w] })]))[0].id;
  for (const [i, f] of FAELLE.entries()) {
    const ln = f.bisHeute ? Object.fromEntries(f.tage.map((_, d) => [d, plus(MONTAG.jetzt, d) <= HEUTE ? gut : null]).filter(([, r]) => r)) : f.ln;
    for (const [d, rec] of Object.entries(ln)) await q("insert into public.ln_kv_nachweise (quelle, teil, eintrag_id, daten) values ('state:ln', '', $1, $2)", [`${f.kasten}|${d}`, J(rec)]);
    if (f.dok) dokumente.push({ id: `erf-dok-${i}`, vorlage: "LNW-INFRAGO", zustand: f.dok, sids: [`erf-${i}-0`] });
    if (f.tage) {
      const b = (await q("insert into public.plan_bloecke (woche_id, block_index, kasten) values ($1, $2, $3) returning id", [woche[f.woche], i, J({ t: [`Baustelle ${i}`] })]))[0].id;
      for (const [d, status] of f.tage.entries()) await q("insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, sid, roh) values ((select id from public.baustellen limit 1), $1, $2, $3, $4, $5, $6, $7)", [plus(MONTAG[f.woche], d), woche[f.woche], b, i, d, `erf-${i}-${d}`, J(zelle(status))]);
    }
    await q(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, daten, frist, inhaber, melder)
      values ($1, 'assistent', 'ln_postfach_radar', 'ln_fehlt', 'baustelle', $2, $3, $4, $5, '{lnb}', $6)`,
      [f.id, kurzHash(f.kasten), `LN fehlt · Baustelle ${i} · 1 Schicht`, J({ text: "Bestätigte Schichten ohne LN", anzahl: 1, ...f.daten }), f.frist === undefined ? MONTAG[f.woche] : f.frist, i % 2 ? LN : [LN[0]]]);
  }
  await q(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, inhaber, melder) values ('kompass:ln_fehlt:erf', 'kompass', 'ln_fehlt', 'ln_fehlt', 'baustelle', $1, 'LN fehlt', $2, '{lnb}', $3)`, [kurzHash(FAELLE[0].kasten), MONTAG.alt, LN]);
  await q("insert into public.app_state (key, value, version, updated_at) values ('state:dokumente', $1, 1, now()) on conflict (key) do update set value = excluded.value", [J(dokumente)]);
  await db.exec("set session_replication_role = origin"); vorher = await alle();
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("Falsche Fakten « LN fehlt »", () => {
  it("①②③ genau die falschen gehen zu ; nichts verschwindet, keine Glocke ; zweimal spielbar", async () => {
    const glocken = async () => (await q("select count(*)::int n from public.notifications"))[0].n, g = await glocken();
    await db.exec(NEU); await db.exec(NEU);
    const nach = await alle(); expect(nach.length).toBe(vorher.length); expect(await glocken()).toBe(g);
    const zu = nach.filter((z) => vorher.find((v) => v.id === z.id).offen && !z.offen).map((z) => z.id), name = (ids) => ids.map((i) => FAELLE.find((f) => f.id === i)?.n ?? i).sort();
    expect(name(zu)).toEqual(name(ZU));
    const kern = ({ offen: _o, geschlossen_am: _g, melder: _m, ende: _e, ...r }) => r;
    expect(nach.map(kern)).toEqual(vorher.map(kern)); expect(nach.filter((z) => !ZU.includes(z.id))).toEqual(vorher.filter((z) => !ZU.includes(z.id)));
    expect((await q("select fakt_id from public.zwilling_fakt_bereinigt_500 order by 1")).map((r) => r.fakt_id)).toEqual(ZU);
    await db.exec("begin"); await db.exec("set local role authenticated");
    await expect(q("select * from public.zwilling_fakt_bereinigt_500")).rejects.toMatchObject({ code: "42501" }); await db.exec("rollback");
  });
  it("④⑤ ein neues « LN fehlt » geht wieder auf und behält seinen Melder ; die Umkehr öffnet nur die anderen", async () => {
    await q("update public.zwilling_fakten set offen = true, geschlossen_am = null, ende = null, melder = $2 where id = $1", [ZU[0], [LN[1]]]);
    await db.exec(ZURUECK); await db.exec(ZURUECK); const nach = await alle();
    expect(nach.find((z) => z.id === ZU[0]).melder).toEqual([LN[1]]);
    // 20261224014800 : ein wieder offener Fakt findet seine Katalogzeile (hier ohne Auslöser eingefügt, also leer) ; alles andere bleibt gleich
    const ohne = (l) => l.filter((z) => z.id !== ZU[0]).map(({ katalog_id: _k, ...z }) => z); expect(ohne(nach)).toEqual(ohne(vorher));
    expect((await q("select to_regclass('public.zwilling_fakt_bereinigt_500') t"))[0].t).toBeNull();
    await db.exec(NEU);
  });
});
