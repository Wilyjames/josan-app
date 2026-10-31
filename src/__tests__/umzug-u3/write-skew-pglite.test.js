// ============================================================
//  K1-UMZUG-U3 (31.10.2026, Deploy-Review KERN v2, « WRITE-SKEW — Pflicht
//  für ALLE Lose ») — JEDE REGEL ÜBER MEHRERE EINTRÄGE der U3-Domänen, mit
//  zwei Geräten, die sie gleichzeitig verletzen wollen : genau eines gewinnt.
//  Das Inventar (Regel → Lösung) steht im RENDU ; hier die Regeln, die eine
//  Bank brauchen :
//   L1 lohnsaetze — die Fiche einer Person (std, Funktionssätze, Zusätze) ist
//      EINE Zeile : zwei Geräte an zwei Feldern derselben Person → genau eines,
//      nie ein gemischter Satz ;
//   L2 lohnsaetze — der VMA-Regime (modus/satz/schwelle/gueltigAb) ist EINE
//      Zeile : zwei Regime gleichzeitig → genau eines ;
//   L3 lohnsaetze — die Zuschlagsregeln (Liste, Feiertage) sind EINE Zeile ;
//   L4 lohnsaetze — dieselbe neue Person zweimal angelegt → genau eine ;
//   K1 kaskade_journal — « eine offene Absicht je id » (absichtSchreiben) :
//      zwei Geräte legen dieselbe Absicht gleichzeitig an → genau eine
//      Geburt, die zweite tritt ihr bei (versuche 2), nie zwei offene ;
//   N1 notifv2 — « dieselbe id ersetzt » (sende) : zwei Geräte senden
//      dieselbe Glocke gleichzeitig → genau ein Eintrag, die zweite Sendung
//      sieht die erste (Konflikt, dann Ersetzung), nie zwei Einträge.
//  Delta 2 (Deploy-Urteil U3 @ 7a9136ea3, Inventar ergänzt) :
//   L5 lohnsaetze — eigener Zusatz (loehne[id].zusaetze) ↔ globaler Zusatz
//      (funktionsZusaetze) : KEINE Regel über beide Einträge beim Schreiben ;
//      der Vorrang (eigen vor global, lib/lohn.js zusatzFuer) wird beim
//      RECHNEN gelesen. Zwei Geräte → beide gewinnen, die Rechnung stimmt ;
//   L6 lohnsaetze — Stammdaten-Löschung (mitarbeiterEntfernen nimmt
//      loehne[id] weg) ↔ Änderung derselben Person : genau eines, eine
//      gelöschte Person kommt nie durch eine alte Änderung zurück. Der Teil
//      über ZWEI Schlüssel (stammdaten ↔ lohnsaetze) ist wie heute (Blob :
//      ebenfalls zwei Schreibungen) ; eine Waise zeigt verwaisteLohnsaetze ;
//   L7 lohnsaetze — Tabelle ↔ KV unter read_from.lohn = tables : EINE
//      Transaktion (Migration 20261031173310), Bank
//      lohnsaetze-tabelle-kv-pglite.test.js ;
//   P0 praesenz — keine Regel über mehrere Einträge : jede Sitzung schreibt
//      nur ihre Pastille, Aufräumen ist tolerant (praesenz-…-pglite (b)).
//  PGlite, alle Migrationen, RLS echt, Schalter EIN. Alle Daten erfunden.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import process from "node:process";
import { H, q, aufbauen, abbauen, serverKarte, geraet, imGeraet, serverWert, messNeu } from "./_zwei-geraete.js";

vi.mock("../../supabase.js", async () => (await import("./_zwei-geraete.js")).supabaseMock());
vi.setConfig({ testTimeout: 600000, hookTimeout: 600000 });

const LK = "state:lohnsaetze", KK = "state:kaskade_journal", NK = "state:notifv2";
const EIN = { "schreib_zeile.lohnsaetze": "ein", "schreib_zeile.kaskade_journal": "ein", "schreib_zeile.notifv2": "ein" };
const L0 = () => ({ loehne: { m1: { std: 14, VA: 2, zusaetze: { N: 1 } } }, funktionsZusaetze: { VA: 1 },
  zuschlaege: { regeln: [{ id: "nacht", pct: 25 }], feiertage: ["2026-12-25"] }, vma: { modus: "pauschal", satz: 14, schwelle: 8, gueltigAb: "2026-10-01" } });

async function frisch(key, wert) {
  H.mess = messNeu(); H.antworten.length = 0; H.vorRpc = null; H.teil = null;
  await q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, JSON.stringify(wert)]);
  try { await q("delete from public.kv_zeilen where schluessel = $1", [key]); } catch { /* */ }
  await serverKarte(EIN);
}
// zwei Geräte lesen DENSELBEN Stand und schreiben dann gleichzeitig
async function gleichzeitig(key, fb, laden, wandeln) {
  const g = [await geraet(0, EIN, { laden, lesen: [[key, fb]] }), await geraet(1, EIN, { laden, lesen: [[key, fb]] })];
  const gelesen = await Promise.all(g.map((x) => imGeraet(x, () => x.S.sGet(key, fb))));
  const erg = await Promise.all(g.map((x) => imGeraet(x, async () => {
    try { await x.S.sSet(key, wandeln(gelesen[x.d], x.d)); return "ok"; }
    catch (e) { return e && e.kollision ? "kollision" : "fehler " + e.message; }
  })));
  return { g, erg };
}
const genauEines = (erg) => { expect(erg.slice().sort()).toEqual(["kollision", "ok"]); return erg.indexOf("ok"); };
const ladenL = () => import("../../lib/lohnsaetze.js");

beforeAll(async () => { await aufbauen({ spiegel: { lohnsaetze: "an", kaskaden: "an" } }); });
afterAll(abbauen);

describe("K1-UMZUG-U3 · Write-Skew · Regeln über mehrere Einträge : genau eines gewinnt", () => {
  it("L1 lohnsaetze : zwei Felder derselben Person → genau eines, nie ein gemischter Satz", async () => {
    await frisch(LK, L0());
    const { erg } = await gleichzeitig(LK, null, ladenL, (w, d) => ({ ...w, loehne: { m1: d ? { ...w.loehne.m1, VA: 3 } : { ...w.loehne.m1, std: 15 } } }));
    const s = genauEines(erg);
    expect((await serverWert(LK)).loehne.m1).toEqual(s ? { std: 14, VA: 3, zusaetze: { N: 1 } } : { std: 15, VA: 2, zusaetze: { N: 1 } });
  });

  it("L2 lohnsaetze : zwei VMA-Regime gleichzeitig → genau eines", async () => {
    await frisch(LK, L0());
    const R = [{ modus: "schwelle", satz: 14, schwelle: 10, gueltigAb: "2026-11-01" }, { modus: "pauschal", satz: 16, schwelle: 8, gueltigAb: "2026-12-01" }];
    const { erg } = await gleichzeitig(LK, null, ladenL, (w, d) => ({ ...w, vma: R[d] }));
    expect((await serverWert(LK)).vma).toEqual(R[genauEines(erg)]);
  });

  it("L3 lohnsaetze : Zuschlagsregeln und Feiertage gleichzeitig → genau eines", async () => {
    await frisch(LK, L0());
    const { erg } = await gleichzeitig(LK, null, ladenL, (w, d) => ({ ...w, zuschlaege: d
      ? { ...w.zuschlaege, feiertage: [...w.zuschlaege.feiertage, "2026-12-26"] }
      : { ...w.zuschlaege, regeln: [...w.zuschlaege.regeln, { id: "sonntag", pct: 50 }] } }));
    const s = genauEines(erg);
    const z = (await serverWert(LK)).zuschlaege;
    expect(z.regeln.length + z.feiertage.length).toBe(3);
    expect(s ? z.feiertage : z.regeln).toHaveLength(2);
  });

  it("L4 lohnsaetze : dieselbe neue Person zweimal → genau eine Geburt", async () => {
    await frisch(LK, L0());
    const { erg } = await gleichzeitig(LK, null, ladenL, (w, d) => ({ ...w, loehne: { ...w.loehne, m9: { std: 12 + d } } }));
    expect((await serverWert(LK)).loehne.m9).toEqual({ std: 12 + genauEines(erg) });
  });

  it("L5 lohnsaetze : eigener Zusatz ↔ globaler Zusatz gleichzeitig → beide gewinnen, Vorrang beim Rechnen", async () => {
    await frisch(LK, { ...L0(), loehne: { m1: { std: 14 }, m2: { std: 15 } }, funktionsZusaetze: { 150: 1 } });
    const { erg } = await gleichzeitig(LK, null, ladenL, (w, d) => (d
      ? { ...w, funktionsZusaetze: { ...w.funktionsZusaetze, 150: 2 } }
      : { ...w, loehne: { ...w.loehne, m1: { ...w.loehne.m1, zusaetze: { 150: 3 } } } }));
    expect(erg).toEqual(["ok", "ok"]);
    const w = await serverWert(LK);
    const { zusatzFuer } = await import("../../lib/lohn.js");
    expect([zusatzFuer("150", w.loehne.m1, w), zusatzFuer("150", w.loehne.m2, w)], "m1 eigen, m2 global").toEqual([3, 2]);
  });

  it("L6 lohnsaetze : Person gelöscht ↔ dieselbe Person geändert → genau eines, nie eine Auferstehung", async () => {
    for (let r = 0; r < 3; r++) {
      await frisch(LK, L0());
      const { erg } = await gleichzeitig(LK, null, ladenL, (w, d) => {
        const loehne = { ...w.loehne };
        if (d) loehne.m1 = { ...loehne.m1, std: 16 }; else delete loehne.m1;
        return { ...w, loehne };
      });
      const s = genauEines(erg);
      const m1 = (await serverWert(LK)).loehne.m1;
      if (s === 0) expect(m1, "gelöscht bleibt gelöscht").toBeUndefined();
      else expect(m1).toEqual({ std: 16, VA: 2, zusaetze: { N: 1 } });
    }
  });

  it("K1 kaskade_journal : dieselbe Absicht gleichzeitig angelegt → eine Geburt, die zweite tritt bei, nie zwei offene", async () => {
    await frisch(KK, []);
    const laden = () => import("../../lib/kaskade-journal.js");
    const A = await geraet(0, EIN, { laden, lesen: [[KK, []]] }), B = await geraet(1, EIN, { laden, lesen: [[KK, []]] });
    // genau wenn A seine Zeile schickt, hat B dieselbe Absicht schon angelegt (B las ebenfalls « keine »)
    H.vorRpc = async (args, n) => { if (n !== 1) return; H.vorRpc = null; await imGeraet(B, () => B.M.absichtSchreiben({ id: "loeschen:s1", art: "loeschen", ziele: ["s1"], zweige: ["plan"] })); };
    let ersterVersuch = null;
    for (let v = 0; v < 3; v++) {
      try { await imGeraet(A, () => A.M.absichtSchreiben({ id: "loeschen:s1", art: "loeschen", ziele: ["s1"], zweige: ["material"] })); break; }
      catch (e) { if (!e || !e.kollision) throw e; ersterVersuch = ersterVersuch || "kollision"; await imGeraet(A, () => A.S.sGet(KK, [])); }
    }
    if (process.env.U3_SONDE_LOG) (await import("node:fs")).appendFileSync(process.env.U3_SONDE_LOG, JSON.stringify({ k1: H.antworten, w: await serverWert(KK), rpc: H.mess.rpc }) + "\n");
    // die Tür erkennt die zweite Geburt (Konflikt) ; die Schlange der App spielt die Geste auf dem neuen Stand neu (oder A tut es) : A tritt bei
    expect(H.antworten.filter((a) => a && a.ok === false && a.grund === "konflikt" && a.id === "loeschen:s1").length + (ersterVersuch ? 1 : 0), "A erfährt die Geburt von B").toBeGreaterThanOrEqual(1);
    const w = await serverWert(KK);
    expect(w.filter((e) => e.id === "loeschen:s1" && e.offen), "nie zwei offene Absichten derselben id").toHaveLength(1);
    expect(w[0]).toMatchObject({ versuche: 2 });
    expect(w[0].zweige.slice().sort()).toEqual(["material", "plan"]);
  });

  it("N1 notifv2 : dieselbe Glocke gleichzeitig gesendet → genau ein Eintrag, die zweite Sendung sieht die erste", async () => {
    await frisch(NK, []);
    const laden = () => import("../../modules/notifications/repository.js");
    const A = await geraet(0, EIN, { laden, lesen: [[NK, []]] }), B = await geraet(1, EIN, { laden, lesen: [[NK, []]] });
    const G = (titel) => ({ id: "fz-tuev:f1:30:dispo", an: "dispo", typ: "frist", titel, prioritaet: "info" });
    H.vorRpc = async (args, n) => { if (n !== 1) return; H.vorRpc = null; await imGeraet(B, () => B.M._kvBackend.sende(G("von B"))); };
    let gesehen = null;
    for (let v = 0; v < 3; v++) {
      try { await imGeraet(A, () => A.M._kvBackend.sende(G("von A"))); break; }
      catch (e) { if (!e || !e.kollision) throw e; gesehen = "kollision"; await imGeraet(A, () => A.S.sGet(NK, [])); }
    }
    expect(gesehen, "A erfährt die Sendung von B").toBe("kollision");
    const w = await serverWert(NK);
    expect(w.filter((n) => n.id === "fz-tuev:f1:30:dispo"), "nie zwei Einträge derselben id").toHaveLength(1);
    expect(w[0].titel, "A ersetzt bewusst (re-émettre remplace), nachdem er B gesehen hat").toBe("von A");
  });
});
