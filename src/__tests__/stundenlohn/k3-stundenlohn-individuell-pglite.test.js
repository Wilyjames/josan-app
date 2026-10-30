// ============================================================
//  K3-STUNDENLOHN · 30.10.2026 — Meldung des Inhabers Nr. 12 (#20 6521827583) :
//  « Man kann den individuellen Stundenlohn nicht eintragen. »
//
//  DIE URSACHE (am gebauten Schirm gemessen, scripts/k3-stundenlohn/repro.mjs).
//  Unter `read_from.lohn = tables` (Prod-Stand) schreibt `stammdatenSchreiben`
//  den Satz ZUERST in `lohn_stundensaetze` (`lohnZuerst`, lib/lohnsaetze.js),
//  jeweils mit dem gelesenen KV-Wert als `alt`. `lohnsatz_schreiben`
//  vergleicht `alt` mit der TABELLE (20261010150000:179). Hinkt die Tabelle dem
//  KV nach (ein KV-Stand, den der alte Spiegel nicht übernahm — der Wachbefund
//  `lese_abw lohnsaetze`, K4 #43 6522290457), endet JEDE Eingabe dieses Satzes
//  in `satz_geaendert` : Kollisionsmeldung, der KV bleibt, das Feld springt
//  zurück, auch nach dem Neuladen. Es lag also am SPEICHERN.
//
//  DER FIX (lohnZuerst, Dateiende von lib/lohnsaetze.js) : bei `satz_geaendert`
//  wird der KV frisch gelesen. Bestätigt er den gelesenen Stand, ist nicht ein
//  anderer Mensch dazwischen gekommen, sondern die Tabelle im Rückstand : sie
//  wird auf den neuen Stand nachgezogen (der KV gewinnt, wie
//  `lohnsaetze_uebernehmen`), mit `alt` = was die Tabelle trägt. Hat sich der
//  KV bewegt, bleibt es eine echte Kollision — unverändert.
//
//  Die Bank (echtes Postgres, alle Migrationen ; echte Tür `lohnsatz_schreiben`
//  als Rolle lohn ; echtes `stammdatenSchreiben`) :
//   ① ROT ohne Fix : Tabelle im Rückstand → der Satz wird nicht gespeichert ;
//   ② der Satz steht im KV UND in der Tabelle, auch nach dem Neuladen, und die
//     nächste Eingabe geht ebenfalls durch ;
//   ③ eine echte Kollision (KV bewegt) bleibt abgewiesen, nichts geschrieben ;
//   ④ die Abrechnung rechnet den Satz ; mit « gültig ab » erst ab diesem Tag ;
//   ⑤ ohne Recht : kein Schirm, und der Server verweigert (KV, Konditionen, Tür).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { setzen, lesen, aendern, U } from "../w4/_ma-schreiben.js";
import { r32Base, abgewiesen } from "../w4/_r32.js";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));
// Die zwei Wege, die das Gerät nicht hat : der KV (app_state) und die Tür der Tabelle — beide gehen an PGlite.
const H = vi.hoisted(() => ({ db: null, wer: "lohn", U: null, verlauf: [], abgewiesen: 0, ver: new Map() }));
vi.mock("../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async (e) => { H.verlauf.push(e); return e; } }));
async function als(wer, fn) {
  await H.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: H.U[wer], role: "authenticated" })]);
  await H.db.exec("set role authenticated");
  try { return await fn(); } finally { await H.db.exec("reset role"); await H.db.query("select set_config('request.jwt.claims', '', false)"); }
}
vi.mock("../../lib/storage.js", async (orig) => {
  const o = await orig();
  return { ...o, DEMO: false, zeilenZuerst: () => false, dualSchreiben: () => false,
    // wie storage.js:452 : jede Lesung setzt die CAS-Version der Seite neu
    sGet: async (k, fb) => { const r = (await H.db.query("select value, version from public.app_state where key = $1", [k])).rows[0];
      if (r) H.ver.set(k, Number(r.version));
      return r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : fb; } };
});
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), backendFuer: (d) => (d === "lohn" ? "tables" : "kv") }));
vi.mock("../../data/repositories/stammdatenTabellen.js", async (orig) => {
  const o = await orig();
  return { ...o,
    lohnZeilenLesen: async () => als(H.wer, async () => {
      const saetze = new Map(); const zusaetze = new Map();
      for (const r of (await H.db.query("select source_key, mitarbeiter_ref, art, funktion, satz from public.lohn_stundensaetze where gueltig_ab = '1970-01-01'")).rows)
        saetze.set(r.source_key, { ref: r.mitarbeiter_ref, art: r.art, funktion: r.funktion || null, satz: Number(r.satz) });
      for (const r of (await H.db.query("select source_key, funktion, zusatz from public.lohn_funktionszusaetze where gueltig_ab = '1970-01-01'")).rows)
        zusaetze.set(r.source_key, { funktion: r.funktion, zusatz: Number(r.zusatz) });
      return { saetze, zusaetze };
    }),
    lohnSchreiben: async (liste) => {
      if (!liste || !liste.length) return { ok: true, geschrieben: 0 };
      try { return await als(H.wer, async () => (await H.db.query("select public.lohnsatz_schreiben($1::jsonb) r", [JSON.stringify(liste)])).rows[0].r); }
      catch (err) {
        const e = new Error("lohnsatz_schreiben: " + err.message);
        if (err.code === "40001" || /satz_geaendert/.test(err.message || "")) { e.code = "satz_geaendert"; e.ref = err.detail || null; H.abgewiesen++; }
        else if (err.code === "42501") e.code = "kein_recht";
        throw e;
      }
    } };
});

const { KOLLISION_MELDUNG } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const L = await import("../../lib/lohnsaetze.js");
const { rateFor } = await import("../../lib/lohn.js");
const { satzAm } = await import("../../modules/lohn/konditionen.js");
const { ansichtenVon } = await import("../../lib/roles.js");

const KEY = "state:lohnsaetze";
const ANNA = "anna-a";
const quelle = `${KEY}|loehne|${ANNA}|grundlohn`;
const tabelle = async () => Number((await H.db.query("select satz from public.lohn_stundensaetze where source_key = $1", [quelle])).rows[0]?.satz);
const kvStd = async () => (await lesen(H.db, KEY)).value.loehne[ANNA].std;

/** Der KV-Schreiber des Schirms (spiegelSchreiben) : CAS auf die zuletzt GELESENE Version (H.ver), als die Rolle. */
const kvSchreiber = (wer) => async (key, value) => {
  try {
    const r = await als(wer, () => H.db.query("update public.app_state set value = $2, version = version + 1, updated_at = now() where key = $1 and version = $3 returning version",
      [key, JSON.stringify(value), H.ver.get(key)]));
    if (!r.rows.length) return false;
    H.ver.set(key, Number(r.rows[0].version)); return true;
  } catch { return false; }
};
/** Was die Seite gelesen hat, dann die Eingabe « Std. » — der Weg von `setLohnSatz` → `setStammdaten`. */
async function eintragen(wer, std) {
  H.wer = wer; setVerlaufAkteur({ drole: wer, name: "Test " + wer });
  L.lohnsaetzeVergessen();
  const sd = await L.stammdatenLesen();
  const neu = { ...sd, loehne: { ...sd.loehne, [ANNA]: { ...(sd.loehne[ANNA] || {}), std } } };
  return L.stammdatenSchreiben(neu, { schreiben: kvSchreiber(wer), drole: wer });
}
const fehlerVon = async (p) => { try { await p; return null; } catch (e) { return e; } };

beforeAll(async () => {
  H.db = await r32Base(); H.U = U;
  await setzen(H.db, KEY, { loehne: { [ANNA]: { std: 18 }, "bert-b": { std: 16 } }, funktionsZusaetze: {}, zuschlaege: {} });
  await H.db.query("select * from public.lohnsaetze_uebernehmen()");
  expect(await tabelle()).toBe(18);
  // Der Rückstand der Tabelle : ein KV-Stand, den der alte Spiegel nicht übernahm.
  await H.db.query("update public.lohn_stundensaetze set satz = 17 where source_key = $1", [quelle]);
}, 600000);
afterAll(async () => { setVerlaufAkteur(null); if (H.db) await H.db.close(); });

describe("K3-STUNDENLOHN · individueller Stundenlohn unter read_from.lohn = tables", () => {
  it("①② Tabelle im Rückstand : der Lohnmanager trägt 23,75 ein — KV und Tabelle tragen es, auch nach dem Neuladen", async () => {
    const e = await fehlerVon(eintragen("lohn", 23.75));
    expect(e && e.message, "Speichern scheitert an der nachhinkenden Tabelle").toBeNull();
    expect(await kvStd()).toBe(23.75);
    expect(await tabelle()).toBe(23.75);
    expect(H.verlauf.filter((v) => v.aktion === "lohn_tabellen_nachgezogen").map((v) => [v.domaene, v.ref, v.details.anzahl > 0]),
      "die Sammelschreibung steht im Verlauf").toEqual([["lohn", "state:lohnsaetze", true]]);
    L.lohnsaetzeVergessen();
    expect((await L.stammdatenLesen()).loehne[ANNA].std, "nach dem Neuladen").toBe(23.75);
    // und die nächsten Eingaben gehen ohne Umweg durch : kein satz_geaendert mehr, das Nachziehen verdeckt nichts (K4-PRÜFER-KL 6523117215 ③)
    H.abgewiesen = 0;
    expect(await fehlerVon(eintragen("lohn", 24))).toBeNull();
    expect(await fehlerVon(eintragen("lohn", 24.5))).toBeNull();
    expect([await kvStd(), await tabelle()]).toEqual([24.5, 24.5]);
    expect(H.abgewiesen, "Speicherungen nach dem Nachziehen ohne 409").toBe(0);
  });

  it("③ eine echte Kollision bleibt abgewiesen : der KV hat sich seit dem Lesen bewegt", async () => {
    H.wer = "lohn"; setVerlaufAkteur({ drole: "lohn", name: "Test lohn" });
    L.lohnsaetzeVergessen();
    const sd = await L.stammdatenLesen();   // die Seite liest 24,5
    // ein anderer Lohnmanager setzt 26 (KV und Tabelle, der normale Weg)
    await H.db.query("select public.lohnsatz_schreiben($1::jsonb)", [JSON.stringify([{ ref: ANNA, art: "grundlohn", funktion: null, satz: 26, alt: 24.5 }])]).catch(() => {});
    await setzen(H.db, KEY, { ...(await lesen(H.db, KEY)).value, loehne: { ...(await lesen(H.db, KEY)).value.loehne, [ANNA]: { std: 26 } } });
    await H.db.query("update public.lohn_stundensaetze set satz = 26 where source_key = $1", [quelle]);
    const neu = { ...sd, loehne: { ...sd.loehne, [ANNA]: { std: 30 } } };
    const e = await fehlerVon(L.stammdatenSchreiben(neu, { schreiben: kvSchreiber("lohn"), drole: "lohn" }));
    expect(e && e.message).toBe(KOLLISION_MELDUNG);
    expect([await kvStd(), await tabelle()], "nichts vom abgewiesenen Geste geschrieben").toEqual([26, 26]);
  });

  it("③b ein fremder Zuschlag zwischen Lesen und Speichern, Tabelle im Rückstand : Kollision, der Zuschlag bleibt (K4-PRÜFER-SL)", async () => {
    H.wer = "lohn"; setVerlaufAkteur({ drole: "lohn", name: "Test lohn" });
    L.lohnsaetzeVergessen();
    const sd = await L.stammdatenLesen();   // die Seite liest, Zuschlag leer
    const kv = (await lesen(H.db, KEY)).value;
    await setzen(H.db, KEY, { ...kv, zuschlaege: { ...(kv.zuschlaege || {}), fremd: 30 } });   // ein anderer Mensch
    await H.db.query("update public.lohn_stundensaetze set satz = 17 where source_key = $1", [quelle]);   // und die Tabelle hinkt
    const neu = { ...sd, loehne: { ...sd.loehne, [ANNA]: { std: 31 } } };
    const e = await fehlerVon(L.stammdatenSchreiben(neu, { schreiben: kvSchreiber("lohn"), drole: "lohn" }));
    expect(e && e.message).toBe(KOLLISION_MELDUNG);
    const nach = (await lesen(H.db, KEY)).value;
    expect([nach.zuschlaege.fremd, nach.loehne[ANNA].std], "der fremde Zuschlag ist nicht überschrieben").toEqual([30, 26]);
    // zurück auf den Stand von ③ für ④/⑤
    await H.db.query("update public.lohn_stundensaetze set satz = 26 where source_key = $1", [quelle]);
  });

  it("④ die Abrechnung rechnet den eingetragenen Satz ; mit « gültig ab » erst ab diesem Tag", async () => {
    const sd = { mitarbeiter: [{ id: ANNA, name: "Anna" }], ...(await lesen(H.db, KEY)).value };
    expect(rateFor(sd, ANNA, "")).toBe(26);
    const k = [{ id: "v1", mitarbeiterId: ANNA, art: "grundlohn", schluessel: "", wert: 27.5, gueltigAb: "2026-12-01" }];
    expect(satzAm(sd, k, ANNA, "", "2026-11-30").satz).toBe(26);
    expect(satzAm(sd, k, ANNA, "", "2026-12-01").satz).toBe(27.5);
    // die Version ist von lohn auf dem Server schreibbar und bleibt nach dem Neuladen
    expect(await aendern(H.db, "lohn", "state:lohnkonditionen", (v) => [...(v || []), k[0]], [])).toMatchObject({ ok: true });
    expect((await lesen(H.db, "state:lohnkonditionen")).value.map((x) => [x.wert, x.gueltigAb])).toEqual([[27.5, "2026-12-01"]]);
  });

  it("⑤ ohne Recht : kein Schirm, und der Server verweigert", async () => {
    expect(ansichtenVon("verwaltung")).not.toContain("loehne");
    expect(ansichtenVon("lohn")).toContain("loehne");
    expect(L.darfLohnsaetze("verwaltung")).toBe(false);
    for (const wer of ["verwaltung", "qm", "einsatzleiter"]) {
      abgewiesen(await aendern(H.db, wer, KEY, (v) => ({ ...v, loehne: { ...v.loehne, [ANNA]: { std: 99 } } })), wer);
      abgewiesen(await aendern(H.db, wer, "state:lohnkonditionen", (v) => [...(v || []), { id: wer }], []), wer);
      const e = await fehlerVon(als(wer, () => H.db.query("select public.lohnsatz_schreiben($1::jsonb)", [JSON.stringify([{ ref: ANNA, art: "grundlohn", funktion: null, satz: 99, alt: 26 }])])));
      expect(e && e.code, wer).toBe("42501");
    }
    expect([await kvStd(), await tabelle()]).toEqual([26, 26]);
  });
});
