// ============================================================
//  K1-UMZUG-U2 · state:akten — JEDER EINTRAG (Akte, `nummer`) SEINE ZEILE.
//  ROTE BANK (Spezifikation) für den Umzug auf den KERN von K1-UMZUG-U1
//  (#43 6541892984), Schalter read_from["schreib_zeile.akten"]="ein". Zwei Geräte (Bühne _zwei-geraete.js) :
//   (a) zwei VERSCHIEDENE Akten (Änderung, Geburt) → beide bleiben, 0 Kollision,
//       der Client schreibt nicht mehr den ganzen Wert ;
//   (b) dieselbe Akte → Kollision gemeldet oder beide Fassungen sichtbar,
//       nie still verloren ;
//   (c) zwei Domänen gleichzeitig (akten + dokumente) → keine Wechselwirkung ;
//   (d) Schalter AUS → der ganze Wert wie heute ;
//   (e) Parität : Zeilen (akten.daten) = KV-Kopie.
//  Basis 6da8927e0 : (a) ROT. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { G } from "../w4/_pglite-rest.js";
import { buehne, abbau, zeile, bSchreibt, ganz, nachweis, roh, alsB } from "./_zwei-geraete.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const KEY = "state:akten";
const DOK = "state:dokumente";
const akte = (i, extra = {}) => ({ nummer: "AKTE-2026-000" + i, schluessel: ["n:bs-" + i], baustelle: "BS-" + i, kunde: "Kunde " + i,
  angelegtAm: "2026-10-0" + i + "T08:00:00.000Z", ...extra });
const reg = (...e) => ({ eintraege: e });
const paritaet = async () => {
  const { wert } = await zeile(KEY);
  const z = await roh("select nummer, daten from public.akten where daten is not null order by nummer");
  expect(z.map((x) => x.nummer), "eine Zeile je Akte").toEqual(wert.eintraege.map((e) => e.nummer).sort());
  for (const e of wert.eintraege) expect(z.find((x) => x.nummer === e.nummer).daten, e.nummer).toEqual(e);
  const kz = await roh("select eintrag_id, daten from public.kv_zeilen where schluessel = $1 and daten is not null", [KEY]);
  for (const k of kz) expect(wert.eintraege.find((e) => e.nummer === k.eintrag_id), "kv_zeilen " + k.eintrag_id).toEqual(k.daten);
  return kz.length;
};

let S; let start;
beforeAll(async () => {
  ({ S, start } = await buehne({ domaenen: ["akten", "dokumente"], werte: { [KEY]: reg(akte(1), akte(2)), [DOK]: [] },
    anmelden: () => import("../../modules/projekte/zeilenTuer.js") }));
}, 300000);
afterAll(abbau);

describe("U2 · akten · zwei Geräte, eine Zeile je Akte", () => {
  it("(a) B ändert Akte 1, A ändert Akte 2 → beide bleiben, 0 Kollision, nicht der ganze Wert", async () => {
    const r = await start(KEY, "akten", true, reg(akte(1), akte(2)));
    expect(await bSchreibt(KEY, reg(akte(1, { kunde: "B" }), akte(2)))).toHaveLength(1);
    G.protokoll.length = 0;
    const e = await S.sSet(KEY, reg(r.eintraege[0], akte(2, { kunde: "A" }))).then(() => null, (x) => x);
    expect(nachweis(e), "0 Kollision").toBeNull();
    expect(ganz(KEY).filter((p) => p.status >= 400), "kein abgelehnter Schreibversuch").toEqual([]);
    expect(ganz(KEY), "der Client schreibt nur noch die Zeile").toEqual([]);
    expect((await zeile(KEY)).wert).toEqual(reg(akte(1, { kunde: "B" }), akte(2, { kunde: "A" })));
    expect(await paritaet(), "(e) die Akte von A hat ihre Zeile").toBe(1);
  });

  it("(a) Geburt : A legt Akte 3 an, während B Akte 1 ändert → beide bleiben", async () => {
    const r = await start(KEY, "akten", true, reg(akte(1), akte(2)));
    await bSchreibt(KEY, reg(akte(1, { kunde: "B" }), akte(2)));
    const e = await S.sSet(KEY, reg(...r.eintraege, akte(3))).then(() => null, (x) => x);
    expect(nachweis(e), "0 Kollision").toBeNull();
    const w = (await zeile(KEY)).wert;
    expect(w.eintraege.map((x) => x.nummer).sort()).toEqual(["AKTE-2026-0001", "AKTE-2026-0002", "AKTE-2026-0003"]);
    expect(w.eintraege.find((x) => x.nummer === "AKTE-2026-0001")).toEqual(akte(1, { kunde: "B" }));
    await paritaet();
  });

  it("(b) dieselbe Akte : nie still verloren — Kollision gemeldet, oder die Fassung von B steht noch", async () => {
    const r = await start(KEY, "akten", true, reg(akte(1), akte(2)));
    await bSchreibt(KEY, reg(akte(1), akte(2, { kunde: "B" })));
    const e = await S.sSet(KEY, reg(r.eintraege[0], akte(2, { kunde: "A" }))).then(() => null, (x) => x);
    const w = (await zeile(KEY)).wert;
    const hatB = w.eintraege.some((x) => x.kunde === "B");
    expect(!!(e && e.kollision) || hatB, nachweis(e) + " · " + JSON.stringify(w)).toBe(true);
  });

  it("(c) zwei Domänen : B schreibt state:dokumente, A state:akten → keine Wechselwirkung", async () => {
    const r = await start(KEY, "akten", true, reg(akte(1), akte(2)));
    const fremd = [{ id: "dok-x", wurzel: "dok-x", version: 1, vorlage: "V", zustand: "Entwurf" }];
    expect(await bSchreibt(DOK, fremd)).toHaveLength(1);
    const e = await S.sSet(KEY, reg(r.eintraege[0], akte(2, { kunde: "A" }))).then(() => null, (x) => x);
    expect(nachweis(e)).toBeNull();
    expect((await zeile(DOK)).wert).toEqual(fremd);
    expect((await zeile(KEY)).wert).toEqual(reg(akte(1), akte(2, { kunde: "A" })));
    await paritaet();
  });

  it("(d) Schalter AUS : der ganze Wert wie heute ; (a) kollidiert wie heute", async () => {
    const r = await start(KEY, "akten", false, reg(akte(1), akte(2)));
    G.protokoll.length = 0;
    await S.sSet(KEY, reg(r.eintraege[0], akte(2, { kunde: "A" })));
    expect(ganz(KEY).length, "heute : der ganze Wert").toBeGreaterThan(0);
    const r2 = await start(KEY, "akten", false, reg(akte(1), akte(2)));
    await bSchreibt(KEY, reg(akte(1, { kunde: "B" }), akte(2)));
    G.protokoll.length = 0;
    await S.sSet(KEY, reg(r2.eintraege[0], akte(2, { kunde: "C" }))).then(() => null, (x) => x);
    expect(ganz(KEY).some((p) => p.status >= 400) || G.protokoll.some((p) => p.tabelle === "app_state" && p.op === "select"), "heute : CAS der ganzen Zeile, Konflikt gesehen").toBe(true);
  });

  it("(f) Befund 4 / KERN v2 : Netz weg an der Tür → die Schlange mit Basis ; Nachsenden geht als Zeilen, B bleibt, kein ganzer Wert", async () => {
    const r = await start(KEY, "akten", true, reg(akte(1), akte(2)));
    const m = await import("../../supabase.js");
    const echt = m.supabase.rpc;
    m.supabase.rpc = () => Promise.reject(new TypeError("Failed to fetch"));
    let e;
    try { e = await S.sSet(KEY, reg(r.eintraege[0], akte(2, { kunde: "A offline" }))).then(() => null, (x) => x); } finally { m.supabase.rpc = echt; }
    expect(nachweis(e)).toBeNull();
    expect(S.ausstehendeSchreibungen().map((k) => k.key || k)).toContain(KEY);
    await bSchreibt(KEY, reg(akte(1, { kunde: "B" }), akte(2)));
    G.protokoll.length = 0;
    await S.ausstandSenden();
    expect(S.ausstehendeSchreibungen().map((k) => k.key || k), "nachgesendet").not.toContain(KEY);
    expect(G.protokoll.filter((p) => p.rpc === "akten_zeilen_setzen").map((p) => p.status)).toEqual([200]);
    expect(ganz(KEY)).toEqual([]);
    expect((await zeile(KEY)).wert).toEqual(reg(akte(1, { kunde: "B" }), akte(2, { kunde: "A offline" })));
    await paritaet();
  });

  // ---------- Write-Skew : Regeln über mehrere Akten, zwei Geräte → genau eine gewinnt ----------
  const tuerB = async (aend) => (await alsB("select public.akten_zeilen_setzen($1, $2::jsonb) r", [KEY, JSON.stringify(aend)]))[0].r;

  it("(g) eine Gruppe, eine Akte : zwei Geräte legen für DIESELBE Gruppe je eine neue Akte an → genau eine", async () => {
    const r = await start(KEY, "akten", true, reg(akte(1), akte(2)));
    const b3 = akte(3, { schluessel: ["n:gruppe-9"] });
    expect(await tuerB([{ teil: "", id: b3.nummer, alt: null, neu: JSON.stringify(b3) }])).toMatchObject({ ok: true });
    const a4 = akte(4, { schluessel: ["n:gruppe-9"] });
    const e = await S.sSet(KEY, reg(...r.eintraege, a4)).then(() => null, (x) => x);
    expect(e && e.kollision, nachweis(e)).toBe(true);
    expect((await zeile(KEY)).wert.eintraege.filter((x) => (x.schluessel || []).includes("n:gruppe-9")).map((x) => x.nummer)).toEqual(["AKTE-2026-0003"]);
  });

  it("(g′) eine Akte wächst um einen Schlüssel, den ein anderes Gerät gerade einer neuen Akte gab → genau eine trägt ihn", async () => {
    const r = await start(KEY, "akten", true, reg(akte(1), akte(2)));
    const b5 = akte(5, { schluessel: ["n:gruppe-7"] });
    expect(await tuerB([{ teil: "", id: b5.nummer, alt: null, neu: JSON.stringify(b5) }])).toMatchObject({ ok: true });
    const a1 = { ...r.eintraege[0], schluessel: [...r.eintraege[0].schluessel, "n:gruppe-7"] };
    const e = await S.sSet(KEY, reg(a1, r.eintraege[1])).then(() => null, (x) => x);
    expect(e && e.kollision, nachweis(e)).toBe(true);
    expect((await zeile(KEY)).wert.eintraege.filter((x) => (x.schluessel || []).includes("n:gruppe-7")).map((x) => x.nummer)).toEqual(["AKTE-2026-0005"]);
  });

  it("(h) nummer eindeutig : zwei Geräte vergeben dieselbe Nummer → genau eine Akte", async () => {
    const r = await start(KEY, "akten", true, reg(akte(1), akte(2)));
    const b3 = akte(3, { kunde: "B", schluessel: ["n:b"] });
    expect(await tuerB([{ teil: "", id: b3.nummer, alt: null, neu: JSON.stringify(b3) }])).toMatchObject({ ok: true });
    const e = await S.sSet(KEY, reg(...r.eintraege, akte(3, { kunde: "A", schluessel: ["n:a"] }))).then(() => null, (x) => x);
    expect(e && e.kollision, nachweis(e)).toBe(true);
    expect((await zeile(KEY)).wert.eintraege.filter((x) => x.nummer === "AKTE-2026-0003")).toEqual([b3]);
  });

  // Deploy-Review cd46da526 B3 : die Regel schluessel auf der ENDLISTE (Bestand + Stapel nach Anwendung)
  it("(g″) B3 : derselbe neue Schlüssel in ZWEI Änderungen desselben Stapels → Konflikt, nichts geschrieben", async () => {
    const r = await start(KEY, "akten", true, reg(akte(1), akte(2)));
    const v0 = (await zeile(KEY)).v;
    const a1 = { ...r.eintraege[0], schluessel: [...r.eintraege[0].schluessel, "n:gruppe-5"] };
    const a6 = akte(6, { schluessel: ["n:gruppe-5"] });
    const antwort = await tuerB([{ teil: "", id: a1.nummer, alt: r.eintraege[0], neu: JSON.stringify(a1) },
      { teil: "", id: a6.nummer, alt: null, neu: JSON.stringify(a6) }]);
    expect(antwort, JSON.stringify(antwort)).toMatchObject({ ok: false, grund: "konflikt", regel: "schluessel" });
    const z = await zeile(KEY);
    expect(z.v, "nichts geschrieben").toBe(v0);
    expect(z.wert.eintraege.filter((x) => (x.schluessel || []).includes("n:gruppe-5"))).toEqual([]);
  });

  it("(g‴) B3 : eine Akte des Stapels TRÄGT den Schlüssel schon, eine zweite Änderung nimmt ihn neu dazu → Konflikt ; Umzug eines Schlüssels geht", async () => {
    const r = await start(KEY, "akten", true, reg(akte(1), akte(2)));
    const a1 = { ...r.eintraege[0], kunde: "A" };   // trägt n:bs-1 schon (alt und neu)
    const a2 = { ...r.eintraege[1], schluessel: [...r.eintraege[1].schluessel, "n:bs-1"] };
    const antwort = await tuerB([{ teil: "", id: a1.nummer, alt: r.eintraege[0], neu: JSON.stringify(a1) },
      { teil: "", id: a2.nummer, alt: r.eintraege[1], neu: JSON.stringify(a2) }]);
    expect(antwort, JSON.stringify(antwort)).toMatchObject({ ok: false, grund: "konflikt", regel: "schluessel" });
    // derselbe Stapel, aber Akte 1 GIBT n:bs-1 ab : am Ende trägt ihn genau eine → geht durch
    const ab = { ...r.eintraege[0], schluessel: [] };
    expect(await tuerB([{ teil: "", id: ab.nummer, alt: r.eintraege[0], neu: JSON.stringify(ab) },
      { teil: "", id: a2.nummer, alt: r.eintraege[1], neu: JSON.stringify(a2) }])).toMatchObject({ ok: true });
    expect((await zeile(KEY)).wert.eintraege.filter((x) => (x.schluessel || []).includes("n:bs-1")).map((x) => x.nummer)).toEqual(["AKTE-2026-0002"]);
  });
});
