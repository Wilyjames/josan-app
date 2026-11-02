// ============================================================
//  K1-UMZUG-U5 (31.10.2026, Deploy-Review KERN v2 11:07Z « WRITE-SKEW »,
//  Koordinator an U5) — fuelreq : REGELN ÜBER MEHRERE EINTRÄGE bei EIN.
//  Je Zeile kollidieren nur GEMEINSAME Zeilen ; eine Regel über mehrere
//  Einträge schützte bisher nur das CAS des Schlüssels. Zwei Geräte wollen
//  gleichzeitig dieselbe Regel verletzen — genau eine Geste gewinnt :
//   (R1) lohnabzugVorschlagen ×2 → ein « vorgeschlagen » je Mitarbeiter ;
//   (R2) lohnabzugBestaetigen L1 / L2 → nie mehr als die Schuld vom Lohn ;
//   (R3) rueckzahlungAnfordern ×2 → eine offene Rückforderung je Anfrage ;
//   (R4) bewegungStornieren ×2 → « fehlendes Geld » einmal storniert ;
//   (T)  jeder Teil mit Regel geht bei EIN den Blob-Weg (CAS des Schlüssels),
//        chats / verbrauchRegeln je Zeile ;
//   (AUS) Schalter AUS : heute schon genau eine.
//  Gerät A = echter Browser (kraftstoff/repository.js über seriellesRepository,
//  storage.js, supabase.js) ; Gerät B schreibt im selben Moment — zwischen A's
//  Lesen und A's Schreiben — den Schlüssel mit seinem CAS (der heutige Weg).
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { G, TUER, EIN, schalterName, B, FK, TK, WK, admin, zeile, tuer, ganz, alsKonto, roh,
  schalter, frisch, aufbauen, abbauen, U } from "./_u5-pglite.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const MAID = "u5-ma";
const T = "2026-10-30T08:00:00.000Z";
const W0 = () => ({
  anfragen: [{ id: "an-1", maId: MAID, status: "angenommen", betragFreigegeben: 40, createdAt: T }],
  transaktionen: [{ id: "tx-1", anfrageId: "an-1", maId: MAID, betrag: 40, createdAt: T }],
  belege: [], konten: {}, chats: [], belegverluste: [], rueckzahlungen: [],
  bewegungen: [
    { id: "bw-d", maId: MAID, betrag: -30, grund: "differenz", refId: "tx-1", createdAt: T },
    { id: "bw-sv", maId: MAID, betrag: -20, grund: "storno_vorschuss", refId: "tx-1", createdAt: T },
  ],
  lohnabzuege: [],
  verbrauchRegeln: { standard: 7 },
});
const la = (id, extra = {}) => ({ id, maId: MAID, maName: "Probe Person", betrag: 50, monat: "2026-11", grund: "Tankbeleg-Differenz",
  status: "vorgeschlagen", vorgeschlagenVon: null, vorgeschlagenAm: T, createdAt: T, bestaetigtVon: null, bestaetigtAm: null,
  ausgleichId: null, abgelehntGrund: null, ...extra });
const saldo = (w) => Math.round(w.bewegungen.filter((b) => b.maId === MAID).reduce((s, b) => s + (+b.betrag || 0), 0) * 100) / 100;

/** Gerät B schreibt den Schlüssel mit dem CAS seiner Lesung (heutiger Weg), als Konto B. */
const geraetB = (aendern) => async () => {
  const { wert, v } = await zeile(FK);
  const n = await alsKonto(B, async () => (await roh("update public.app_state set value = $2, version = version + 1 where key = $1 and version = $3 returning version",
    [FK, JSON.stringify(aendern(wert)), v])).length);
  expect(n, "Gerät B schreibt").toBe(1);
};
/** Gerät A spielt seine Geste ; genau zwischen seinem Lesen und seinem ersten Schreiben schreibt Gerät B. */
async function gleichzeitig(fnB, geste) {
  const st = window.storage; const setAlt = st.set; const sb = U.SP.supabase; const rpcAlt = sb.rpc;
  let fertig = false;
  const vorher = async (key) => { if (!fertig && key === FK) { fertig = true; await fnB(); } };
  st.set = async function set(key, ...r) { await vorher(key); return setAlt.call(this, key, ...r); };
  sb.rpc = async function rpc(n, a) { if (n === TUER) await vorher(a && a.p_key); return rpcAlt.call(this, n, a); };
  try { return await geste().then((r) => ({ r }), (e) => ({ e })); }
  finally { st.set = setAlt; sb.rpc = rpcAlt; expect(fertig, "Gerät B hat dazwischen geschrieben").toBe(true); }
}
const repo = () => U.KR.kraftstoffRepository;
const AN = { [schalterName("fuelreq")]: EIN };

beforeAll(async () => { await aufbauen({ [FK]: W0(), [TK]: {}, [WK]: {} }); }, 300000);
afterAll(abbauen);

describe("K1-UMZUG-U5 · fuelreq · Write-Skew : Regeln über mehrere Einträge bei EIN", { timeout: 180000 }, () => {
  for (const [name, karte] of [["EIN", AN], ["AUS", {}]]) {
    it(`(R1 ${name}) zwei Geräte schlagen gleichzeitig einen Lohnabzug vor → genau einer`, async () => {
      await schalter(karte);
      await frisch(FK, W0());
      const x = await gleichzeitig(geraetB((w) => ({ ...w, lohnabzuege: [...w.lohnabzuege, la("la-B")] })),
        () => repo().lohnabzugVorschlagen({ maId: MAID, maName: "Probe Person", monat: "2026-11", bearbeiter: "A" }));
      const z = await zeile(FK);
      expect(z.wert.lohnabzuege.filter((l) => l.maId === MAID && l.status === "vorgeschlagen").map((l) => l.id)).toEqual(["la-B"]);
      expect(String(x.e && x.e.message)).toMatch(/bereits vorgeschlagen|Kollision/);
    });
  }

  it("(R2) L1 und L2 gleichzeitig bestätigt → nie mehr als die Schuld vom Lohn", async () => {
    await schalter(AN);
    await frisch(FK, { ...W0(), lohnabzuege: [la("L1"), la("L2")] });
    const x = await gleichzeitig(geraetB((w) => ({ ...w,
      lohnabzuege: w.lohnabzuege.map((l) => (l.id === "L1" ? { ...l, status: "bestaetigt", ausgleichId: "bw-B" } : l)),
      bewegungen: [...w.bewegungen, { id: "bw-B", maId: MAID, betrag: 50, grund: "lohnabzug", refId: "L1", createdAt: T }] })),
    () => repo().lohnabzugBestaetigen({ id: "L2", bearbeiter: "A", monat: "2026-11" }));
    const z = await zeile(FK);
    expect(saldo(z.wert), "Schuld 50, genau 50 vom Lohn").toBe(0);
    expect(z.wert.lohnabzuege.filter((l) => l.status === "bestaetigt").map((l) => l.id)).toEqual(["L1"]);
    expect(String(x.e && x.e.message)).toMatch(/Keine offene Differenz|Kollision/);
  });

  it("(R3) zwei Geräte fordern gleichzeitig dieselbe Rückzahlung an → eine offene", async () => {
    await schalter(AN);
    await frisch(FK, W0());
    const x = await gleichzeitig(geraetB((w) => ({ ...w, rueckzahlungen: [...w.rueckzahlungen,
      { id: "rz-B", anfrageId: "an-1", maId: MAID, betrag: 10, status: "offen", createdAt: T }] })),
    () => repo().rueckzahlungAnfordern({ anfrageId: "an-1", maId: MAID, maName: "Probe Person", betrag: 10, grund: "entfallen", bearbeiter: "A" }));
    const z = await zeile(FK);
    expect(z.wert.rueckzahlungen.filter((r) => r.anfrageId === "an-1" && r.status === "offen").map((r) => r.id)).toEqual(["rz-B"]);
    expect(String(x.e && x.e.message)).toMatch(/bereits angefordert|Kollision/);
  });

  it("(R4) zwei Geräte stornieren gleichzeitig dasselbe « fehlende Geld » → einmal", async () => {
    await schalter(AN);
    await frisch(FK, W0());
    const x = await gleichzeitig(geraetB((w) => ({ ...w, bewegungen: [...w.bewegungen,
      { id: "bw-st-B", maId: MAID, betrag: 20, grund: "storno_vorschuss_storno", refId: "bw-sv", createdAt: T }] })),
    () => repo().bewegungStornieren({ bewegungId: "bw-sv", grund: "Irrtum", bearbeiter: "A", rolle: "master" }));
    const z = await zeile(FK);
    expect(z.wert.bewegungen.filter((b) => b.grund === "storno_vorschuss_storno" && b.refId === "bw-sv").map((b) => b.id)).toEqual(["bw-st-B"]);
    expect(saldo(z.wert)).toBe(-30);
    expect(String(x.e && x.e.message)).toMatch(/bereits storniert|Kollision/);
  });

  it("(T) bei EIN : jeder Teil mit Regel → ganzer Wert (CAS des Schlüssels) ; chats / verbrauchRegeln → je Zeile", async () => {
    const M = await import("../../modules/kraftstoff/schreibZeile.js");
    const d = M.KRAFTSTOFF_ZEILEN.find((x) => x.domaene === "fuelreq");
    expect([...d.blobTeile].sort()).toEqual(["anfragen", "belege", "belegverluste", "bewegungen", "doppelFreigaben", "doppelVersuche",
      "konten", "lohnabzuege", "rueckzahlungen", "transaktionen"]);
    const neu = { anfragen: { id: "an-9", maId: MAID, status: "eingereicht" }, transaktionen: { id: "tx-9", maId: MAID, betrag: 1 },
      belege: { id: "be-9", transaktionId: "tx-1" }, bewegungen: { id: "bw-9", maId: MAID, betrag: 1 }, lohnabzuege: la("la-9"),
      rueckzahlungen: { id: "rz-9", anfrageId: "an-1", status: "offen", betrag: 1 }, belegverluste: { id: "bv-9", transaktionId: "tx-1" },
      doppelFreigaben: { id: "df-9" }, doppelVersuche: { id: "dv-9", status: "offen" } };
    await schalter(AN);
    for (const [teil, e] of Object.entries(neu)) {
      const w = await frisch(FK, W0());
      G.protokoll.length = 0;
      await U.S.sSet(FK, { ...w, [teil]: [...(w[teil] || []), e] });
      expect([teil, tuer(FK).length, ganz(FK).length]).toEqual([teil, 0, 1]);
    }
    {
      const w = await frisch(FK, W0());
      G.protokoll.length = 0;
      await U.S.sSet(FK, { ...w, konten: { [MAID]: { saldo: 1 } } });
      expect(["konten", tuer(FK).length, ganz(FK).length]).toEqual(["konten", 0, 1]);
    }
    for (const [teil, f] of [["chats", (w) => ({ ...w, chats: [{ id: "ch-9", transaktionId: "tx-1", text: "hallo" }] })],
      ["verbrauchRegeln", (w) => ({ ...w, verbrauchRegeln: { standard: 6 } })]]) {
      const w = await frisch(FK, W0());
      G.protokoll.length = 0;
      await U.S.sSet(FK, f(w));
      expect([teil, tuer(FK).length, ganz(FK).length]).toEqual([teil, 1, 0]);
    }
    // nach einer Zeilen-Geste geht die nächste Geld-Geste DESSELBEN Geräts den Blob-Weg ohne falsche Kollision
    const w = await frisch(FK, W0());
    await U.S.sSet(FK, { ...w, chats: [{ id: "ch-8", transaktionId: "tx-1", text: "eins" }] });
    G.protokoll.length = 0;
    const r = await repo().lohnabzugVorschlagen({ maId: MAID, maName: "Probe Person", monat: "2026-11", bearbeiter: "A" });
    expect(r.status).toBe("vorgeschlagen");
    expect(tuer(FK)).toHaveLength(0);
    const z = await zeile(FK);
    expect(z.wert.chats.map((c) => c.id)).toEqual(["ch-8"]);
    expect(z.wert.lohnabzuege.map((l) => l.id)).toEqual([r.id]);
    await admin("select 1");
  });
});
