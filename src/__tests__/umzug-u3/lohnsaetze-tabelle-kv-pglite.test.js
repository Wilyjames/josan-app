// ============================================================
//  K1-UMZUG-U3 · Deploy-Urteil U3 @ 7a9136ea3, BEFUND 1 (blockiert EIN) —
//  TABELLE UND KV LAUFEN AUSEINANDER unter dem Prod-Weg read_from.lohn = tables :
//  die Fiche schreibt die Sätze je Satz (lohnsatz_schreiben) und danach die
//  Zeile je Person (kv_zeilen_setzen). Zwei Felder derselben Person auf zwei
//  Geräten : beide Satz-RPCs durch, die Zeile ein Konflikt → Tabelle ≠ KV.
//  FIX : lohnsaetze_zeile_setzen (Migration 20261031173310) — Sätze und Zeile in
//  EINER Transaktion ; Client : lib/lohnsaetze.js lohnZuerstOderMitZeile +
//  lib/umzugU3Zeilen.js (saetze).
//  Zwei Geräte, RLS echt, Schalter EIN, genau die Schritte der Fiche unter
//  `tables` (Sätze, dann sSet der Zeile) :
//   ① zwei Felder derselben Person gleichzeitig → genau eines ; Tabelle = KV ;
//   ② verschiedene Personen gleichzeitig → beide ; Tabelle = KV ;
//   ③ Tabelle hinkt dem KV (Prod lese_abw) → Speichern geht durch, Tabelle = KV ;
//   ④ AUS → der Weg von heute : lohnsatz_schreiben, dann der ganze Wert ;
//   ⑤ Berechnung unverändert : dieselben Sätze (Rundung 4) wie lohnsatz_schreiben.
//  Alle Daten erfunden.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { H, KONTO, q, aufbauen, abbauen, serverKarte, geraet, imGeraet, serverWert, messNeu } from "./_zwei-geraete.js";

vi.mock("../../supabase.js", async () => (await import("./_zwei-geraete.js")).supabaseMock());
vi.setConfig({ testTimeout: 600000, hookTimeout: 600000 });

const LK = "state:lohnsaetze";
const EIN = { lohn: "tables", "schreib_zeile.lohnsaetze": "ein" };
const AUS = { lohn: "tables" };
const W0 = () => ({ loehne: { m1: { std: 14, VA: 2 }, m2: { std: 15 } }, funktionsZusaetze: { VA: 1 }, zuschlaege: {}, vma: {} });
const laden = () => import("../../lib/lohnsaetze.js");
const paritaet = async () => (await q("select public.kvs_lohnsaetze_paritaet() p"))[0].p;
const tabelle = async () => Object.fromEntries((await q("select source_key, satz from public.lohn_stundensaetze where gueltig_ab = '1970-01-01' order by 1"))
  .map((z) => [z.source_key.replace("state:lohnsaetze|loehne|", ""), Number(z.satz)]));

async function frisch(karte, wert = W0()) {
  H.mess = messNeu(); H.antworten.length = 0; H.vorRpc = null; H.teil = null; H.familie = (k) => String(k) === LK;
  await q("delete from public.lohn_stundensaetze");
  await q("delete from public.lohn_funktionszusaetze");
  await q("delete from public.app_state where key = $1", [LK]);
  await q("insert into public.app_state (key, value, version) values ($1, $2, 1)", [LK, JSON.stringify(wert)]);   // der Spiegel (trg_95) legt die Sätze an
  try { await q("delete from public.kv_zeilen where schluessel = $1", [LK]); } catch { /* */ }
  await serverKarte(karte);
}
// genau die Schritte der Fiche unter read_from.lohn = tables (stammdatenSchreiben : Sätze, dann der Lohnteil)
async function ficheSpeichern(g, alt, neu) {
  const schritt = g.M._lohnZuerstOderMitZeileFuerBank;
  if (schritt) await schritt(alt, neu);
  else {   // vorher (ohne Fix) : lohnZuerst, wie stammdatenSchreiben es heute ruft
    const { supabase } = await import("../../supabase.js");
    const liste = [];
    for (const [ref, ma] of Object.entries(neu.loehne)) for (const [f, satz] of Object.entries(ma)) {
      const a = alt.loehne[ref] && alt.loehne[ref][f];
      if (a !== satz) liste.push(f === "std" ? { ref, art: "grundlohn", satz, alt: a ?? null } : { ref, art: "funktionssatz", funktion: f, satz, alt: a ?? null });
    }
    if (liste.length) { const { error } = await supabase.rpc("lohnsatz_schreiben", { p_liste: liste }); if (error) throw Object.assign(new Error(error.message), { kollision: true }); }
  }
  await g.S.sSet(LK, neu);
}
// beide lesen denselben Stand ; dann speichern beide gleichzeitig, oder (nacheinander)
// erst A ganz, dann B auf dem alten Stand — die Verzahnung, die Prod zeigt (lese_abw).
async function zweiGeraete(karte, wandeln, { nacheinander = false } = {}) {
  const g = [await geraet(0, karte, { laden, lesen: [[LK, null]] }), await geraet(1, karte, { laden, lesen: [[LK, null]] })];
  const gelesen = await Promise.all(g.map((x) => imGeraet(x, () => x.S.sGet(LK, null))));
  const eins = (x) => imGeraet(x, async () => {
    try { await ficheSpeichern(x, gelesen[x.d], wandeln(gelesen[x.d], x.d)); return "ok"; }
    catch (e) { return e && e.kollision ? "kollision" : "fehler " + e.message; }
  });
  const erg = nacheinander ? [await eins(g[0]), await eins(g[1])] : await Promise.all(g.map(eins));
  return { g, erg };
}

beforeAll(async () => { await aufbauen({ spiegel: { lohnsaetze: "an" } }); });
afterAll(abbauen);

describe("K1-UMZUG-U3 · Befund 1 · lohnsaetze : Tabelle = KV unter read_from.lohn = tables", () => {
  it("① EIN : zwei Felder derselben Person gleichzeitig → genau eines, Tabelle = KV", async () => {
    await frisch(EIN);
    const { erg } = await zweiGeraete(EIN, (w, d) => ({ ...w, loehne: { ...w.loehne, m1: d ? { ...w.loehne.m1, VA: 3 } : { ...w.loehne.m1, std: 16 } } }), { nacheinander: true });
    expect(erg).toEqual(["ok", "kollision"]);
    const kv = (await serverWert(LK)).loehne.m1;
    const t = await tabelle();
    expect({ std: t["m1|grundlohn"], VA: t["m1|funktionssatz|VA"] }, "Tabelle = KV").toEqual(kv);
    expect(await paritaet()).toMatchObject({ fehlt: 0, abweichend: 0, ueberzaehlig: 0 });
    expect(H.mess.setFamilie, "kein ganzer Wert").toBe(0);
  });

  it("①b EIN : dasselbe gleichzeitig → genau eines, Tabelle = KV", async () => {
    await frisch(EIN);
    const { erg } = await zweiGeraete(EIN, (w, d) => ({ ...w, loehne: { ...w.loehne, m1: d ? { ...w.loehne.m1, VA: 3 } : { ...w.loehne.m1, std: 16 } } }));
    expect(erg.slice().sort()).toEqual(["kollision", "ok"]);
    expect(await paritaet()).toMatchObject({ fehlt: 0, abweichend: 0, ueberzaehlig: 0 });
  });

  it("② EIN : verschiedene Personen gleichzeitig → beide, Tabelle = KV, geaendert_von = wer schrieb", async () => {
    await frisch(EIN);
    const { erg } = await zweiGeraete(EIN, (w, d) => ({ ...w, loehne: { ...w.loehne, ["m" + (d + 1)]: { ...w.loehne["m" + (d + 1)], std: 20 + d } } }));
    expect(erg).toEqual(["ok", "ok"]);
    const t = await tabelle();
    expect([t["m1|grundlohn"], t["m2|grundlohn"]]).toEqual([20, 21]);
    expect(await paritaet()).toMatchObject({ fehlt: 0, abweichend: 0, ueberzaehlig: 0 });
    const von = await q("select source_key, geaendert_von::text v from public.lohn_stundensaetze where source_key like '%|grundlohn' order by 1");
    expect(von.map((z) => z.v)).toEqual([KONTO.A, KONTO.B]);
    expect(H.mess.mitSaetzen, "Sätze und Zeile in einer Transaktion").toBe(2);
  });

  it("③ EIN : die Tabelle hinkt dem KV (Prod lese_abw) → das Speichern geht durch, Tabelle = KV", async () => {
    await frisch(EIN);
    await q("update public.lohn_stundensaetze set satz = 13 where source_key = 'state:lohnsaetze|loehne|m1|grundlohn'");
    const A = await geraet(0, EIN, { laden, lesen: [[LK, null]] });
    const r = await imGeraet(A, async () => { const w = await A.S.sGet(LK, null); try { await ficheSpeichern(A, w, { ...w, loehne: { ...w.loehne, m1: { ...w.loehne.m1, std: 17.25 } } }); return "ok"; } catch (e) { return String(e.message); } });
    expect(r).toBe("ok");
    expect((await tabelle())["m1|grundlohn"]).toBe(17.25);
    expect((await serverWert(LK)).loehne.m1.std).toBe(17.25);
    expect(H.antworten.at(-1)).toMatchObject({ ok: true, saetze: "nachgezogen" });
  });

  it("④ AUS : der Weg von heute — lohnsatz_schreiben, dann der ganze Wert ; keine Zeilen-Tür", async () => {
    await frisch(AUS);
    const A = await geraet(0, AUS, { laden, lesen: [[LK, null]] });
    await imGeraet(A, async () => { const w = await A.S.sGet(LK, null); await ficheSpeichern(A, w, { ...w, loehne: { ...w.loehne, m2: { std: 18 } } }); });
    expect(H.mess.saetze, "die Sätze zuerst, wie heute").toBe(1);
    expect(H.mess.setFamilie, "dann der ganze Wert").toBe(1);
    expect(H.mess.rpc).toBe(0);
    expect((await tabelle())["m2|grundlohn"]).toBe(18);
  });

  it("⑤ Berechnung unverändert : dieselben Sätze, auf 4 Stellen gerundet, wie lohnsatz_schreiben", async () => {
    await frisch(EIN);
    const A = await geraet(0, EIN, { laden, lesen: [[LK, null]] });
    await imGeraet(A, async () => { const w = await A.S.sGet(LK, null); await ficheSpeichern(A, w, { ...w, loehne: { ...w.loehne, m1: { ...w.loehne.m1, std: 14.123456 } } }); });
    expect((await tabelle())["m1|grundlohn"]).toBe(Number((await q("select round(14.123456::numeric, 4) r"))[0].r));
    expect(await paritaet()).toMatchObject({ abweichend: 0 });
  });
});
