// ============================================================
//  K1-UMZUG-U2 · state:dossiers — JEDES DOSSIER SEINE ZEILE.
//  ROTE BANK (Spezifikation) für den Umzug auf den KERN von K1-UMZUG-U1
//  (#43 6541892984), Schalter read_from["schreib_zeile.dossiers"]="ein". Heute : nur kv_eintraege_setzen hinter
//  read_from["dossiers:cas"]="eintrag" (AUS in Prod), und auch dann bleiben
//  NEUE Dossiers beim CAS des ganzen Schlüssels. Zwei Geräte (Bühne
//  _zwei-geraete.js) :
//   (a) zwei VERSCHIEDENE Dossiers (verschiedene faktId ; Änderung, Geburt) →
//       beide bleiben, 0 Kollision, nicht mehr der ganze Wert ;
//   (b) dasselbe Dossier → Kollision gemeldet oder die Fassung von B steht ;
//   (c) zwei Domänen gleichzeitig (dossiers + akten) → keine Wechselwirkung ;
//   (d) Schalter AUS → der ganze Wert wie heute ;
//   (e) Parität : Zeilen (dossiers.daten) = KV-Kopie.
//  Basis 6da8927e0 : (a) ROT. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { G } from "../w4/_pglite-rest.js";
import { buehne, abbau, zeile, bSchreibt, ganz, nachweis, roh, alsB } from "./_zwei-geraete.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const KEY = "state:dossiers";
const AKTEN = "state:akten";
const doss = (i, extra = {}) => ({ id: "dos-" + i, nr: i, faktId: "fakt-" + i, woche: "2026-W44", stand: "offen",
  fakt: { regel: "R" + i }, verlauf: [], ...extra });
const paritaet = async () => {
  const { wert } = await zeile(KEY);
  const z = await roh("select id, daten from public.dossiers order by id");
  expect(z.map((x) => x.id), "eine Zeile je Dossier").toEqual(wert.map((d) => d.id).sort());
  for (const d of wert) expect(z.find((x) => x.id === d.id).daten, d.id).toEqual(d);
  const kz = await roh("select eintrag_id, daten from public.kv_zeilen where schluessel = $1 and daten is not null", [KEY]);
  for (const k of kz) expect(wert.find((d) => d.id === k.eintrag_id), "kv_zeilen " + k.eintrag_id).toEqual(k.daten);
  return kz.length;
};

let S; let start;
beforeAll(async () => {
  ({ S, start } = await buehne({ domaenen: ["dossiers", "akten"], werte: { [KEY]: [doss(1), doss(2)], [AKTEN]: { eintraege: [] } },
    anmelden: () => import("../../modules/smart/zeilenTuer.js") }));
}, 300000);
afterAll(abbau);

describe("U2 · dossiers · zwei Geräte, eine Zeile je Dossier", () => {
  it("(a) B ändert Dossier 1, A ändert Dossier 2 → beide bleiben, 0 Kollision, nicht der ganze Wert", async () => {
    const l = await start(KEY, "dossiers", true, [doss(1), doss(2)]);
    expect(await bSchreibt(KEY, [doss(1, { stand: "aufgeschoben" }), doss(2)])).toHaveLength(1);
    G.protokoll.length = 0;
    const e = await S.sSet(KEY, [l[0], doss(2, { stand: "entschieden" })]).then(() => null, (x) => x);
    expect(nachweis(e), "0 Kollision").toBeNull();
    expect(ganz(KEY), "der Client schreibt nur noch die Zeile").toEqual([]);
    expect((await zeile(KEY)).wert).toEqual([doss(1, { stand: "aufgeschoben" }), doss(2, { stand: "entschieden" })]);
    expect(await paritaet(), "(e) das Dossier von A hat seine Zeile").toBe(1);
  });

  it("(a) Geburt : A legt Dossier 3 (neuer Fakt) an, während B Dossier 1 ändert → beide bleiben", async () => {
    const l = await start(KEY, "dossiers", true, [doss(1), doss(2)]);
    await bSchreibt(KEY, [doss(1, { stand: "aufgeschoben" }), doss(2)]);
    const e = await S.sSet(KEY, [...l, doss(3)]).then(() => null, (x) => x);
    expect(nachweis(e), "0 Kollision").toBeNull();
    const w = (await zeile(KEY)).wert;
    expect(w.map((d) => d.id).sort()).toEqual(["dos-1", "dos-2", "dos-3"]);
    expect(w.find((d) => d.id === "dos-1")).toEqual(doss(1, { stand: "aufgeschoben" }));
    await paritaet();
  });

  it("(b) dasselbe Dossier auf zwei Geräten geboren (gleiche id) : kein Doppel, Kollision gemeldet", async () => {
    const l = await start(KEY, "dossiers", true, [doss(1), doss(2)]);
    await bSchreibt(KEY, [doss(1), doss(2), doss(3, { stand: "von B" })]);
    const e = await S.sSet(KEY, [...l, doss(3, { stand: "von A" })]).then(() => null, (x) => x);
    const w = (await zeile(KEY)).wert;
    expect(w.filter((d) => d.id === "dos-3"), "ein Dossier, das von B").toEqual([doss(3, { stand: "von B" })]);
    expect(e && e.kollision, nachweis(e)).toBe(true);
  });

  it("(b) dasselbe Dossier : nie still verloren", async () => {
    const l = await start(KEY, "dossiers", true, [doss(1), doss(2)]);
    await bSchreibt(KEY, [doss(1), doss(2, { stand: "aufgeschoben" })]);
    const e = await S.sSet(KEY, [l[0], doss(2, { stand: "entschieden" })]).then(() => null, (x) => x);
    const w = (await zeile(KEY)).wert;
    expect(!!(e && e.kollision) || w.some((d) => d.stand === "aufgeschoben"), nachweis(e) + " · " + JSON.stringify(w)).toBe(true);
  });

  it("(c) zwei Domänen : B schreibt state:akten, A state:dossiers → keine Wechselwirkung", async () => {
    const l = await start(KEY, "dossiers", true, [doss(1), doss(2)]);
    const fremd = { eintraege: [{ nummer: "AKTE-2026-0009", baustelle: "BS-9" }] };
    expect(await bSchreibt(AKTEN, fremd)).toHaveLength(1);
    const e = await S.sSet(KEY, [l[0], doss(2, { stand: "entschieden" })]).then(() => null, (x) => x);
    expect(nachweis(e)).toBeNull();
    expect((await zeile(AKTEN)).wert).toEqual(fremd);
    expect((await zeile(KEY)).wert).toEqual([doss(1), doss(2, { stand: "entschieden" })]);
    await paritaet();
  });

  it("(d) Schalter AUS : der ganze Wert wie heute", async () => {
    const l = await start(KEY, "dossiers", false, [doss(1), doss(2)]);
    G.protokoll.length = 0;
    await S.sSet(KEY, [l[0], doss(2, { stand: "entschieden" })]);
    expect(ganz(KEY).length, "heute : der ganze Wert").toBeGreaterThan(0);
    expect(G.protokoll.filter((p) => p.rpc === "kv_eintraege_setzen" || p.rpc === "dossiers_zeilen_setzen"), "AUS : keine der Türen").toEqual([]);
  });

  // ---------- Write-Skew : je Fakt höchstens EIN aktives Dossier, zwei Geräte → genau eines ----------
  it("(g) Gerät B öffnet Dossier 1 wieder, Gerät A legt für denselben Fakt Dossier 2 an → genau EIN aktives", async () => {
    const d1 = { id: "dos-f9-1", nr: 1, faktId: "fakt-9", woche: "2026-W44", stand: "erledigt", fakt: { regel: "R9" }, verlauf: [] };
    const l = await start(KEY, "dossiers", true, [doss(1), d1]);
    const auf = { ...d1, stand: "offen" };
    expect((await alsB("select public.dossiers_zeilen_setzen($1, $2::jsonb) r", [KEY, JSON.stringify([{ teil: "", id: d1.id, alt: d1, neu: JSON.stringify(auf) }])]))[0].r).toMatchObject({ ok: true });
    const d2 = { id: "dos-f9-2", nr: 2, faktId: "fakt-9", woche: "2026-W44", stand: "offen", vorgaenger: d1.id, fakt: { regel: "R9" }, verlauf: [] };
    const e = await S.sSet(KEY, [...l, d2]).then(() => null, (x) => x);
    expect(e && e.kollision, nachweis(e)).toBe(true);
    const aktiv = (await zeile(KEY)).wert.filter((d) => d.faktId === "fakt-9" && d.stand !== "erledigt");
    expect(aktiv.map((d) => d.id), "genau ein aktives Dossier").toEqual(["dos-f9-1"]);
  });

  it("(g′) B6 : derselbe Fakt mit Leerzeichen in faktId (« fakt-9 ») zählt als derselbe → genau EIN aktives", async () => {
    const d1 = { id: "dos-f9-1", nr: 1, faktId: "fakt-9", woche: "2026-W44", stand: "offen", fakt: { regel: "R9" }, verlauf: [] };
    await start(KEY, "dossiers", true, [doss(1), d1]);
    const v0 = (await zeile(KEY)).v;
    const d2 = { id: "dos-f9-2", nr: 2, faktId: " fakt-9 ", woche: "2026-W44", stand: "offen", fakt: { regel: "R9" }, verlauf: [] };
    const antwort = (await alsB("select public.dossiers_zeilen_setzen($1, $2::jsonb) r", [KEY, JSON.stringify([{ teil: "", id: d2.id, alt: null, neu: JSON.stringify(d2) }])]))[0].r;
    expect(antwort, JSON.stringify(antwort)).toMatchObject({ ok: false, grund: "konflikt", regel: "aktives_dossier", id: d2.id });
    expect((await zeile(KEY)).v, "nichts geschrieben").toBe(v0);
  });
});
