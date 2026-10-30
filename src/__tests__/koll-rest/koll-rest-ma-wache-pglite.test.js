// ============================================================
//  K3-KOLL-REST · Prüfpunkte K3-PRÜFER-E (#36 6522748447) und K4-PRÜFER-KR
//  (#43 6522622410) — Server, W4-Dekor (echte Mitarbeiterkonten, RLS,
//  trg_15 MA-Wache scharf wie in w4/rls-schreiben-eigene-eintraege) :
//   ① die Tür urteilt wie die Ganz-Schreibung : was ein MA-Konto über
//     kv_eintraege_setzen bei BEWEGTER Version in state:conf2 schreibt (für
//     MA ganz lesbar), wird von trg_15 genau so angenommen oder abgewiesen
//     wie dieselbe Geste als ganzer Wert nach frischem Lesen ; abgewiesen
//     bleibt nichts geschrieben ;
//   ② material, fuelreq, ln sind für das MA-Konto „en part“ (kvEigen.js) :
//     der Client ruft die Tür dafür nie (supabase.js : !eigenGelesen) ; ruft
//     man sie doch, sieht sie die Zeile nicht → kollision, nichts geschrieben ;
//   ③ kv_eintrag_spec : dossiers, praesenz, lohnsaetze (auch demo:) und ein
//     unbekannter Schlüssel genau wie 20261031070100.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, aendern, U } from "../w4/_ma-schreiben.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn) {
  const rolle = wer === "dispo" ? "einsatzleiter" : "mitarbeiter";
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
// die Tür, wie supabase.js sie ruft (rpc kv_eintraege_setzen) ; { ok, grund } oder { fehler: code }
const tuer = (wer, key, aenderungen, version) => als(wer, async () => {
  try { return (await db.query("select public.kv_eintraege_setzen($1, $2::jsonb, $3) r", [key, JSON.stringify(aenderungen), version])).rows[0].r; }
  catch (e) { return { fehler: e.code || String(e.message) }; }
});
const schalter = (d) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify({ [d + ":cas"]: "eintrag" })]);
const START = { inventar: [{ id: "i1", bestand: 10 }], bewegungen: [{ id: "b1", typ: "ausgabe", empfaengerId: "anna-a", wer: "Anna Arndt" }], audit: [] };
// „der andere“ bewegt die Version (Dispo-Geste an einem anderen Eintrag)

beforeAll(async () => {
  db = await baseAufbauen();
  await schalter("material");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("K3-KOLL-REST · Tür und MA-Wache", () => {
  // conf2 ist für das MA-Konto ganz lesbar (kvEigen.js : nicht „en part“) : trg_15 urteilt über jede Schreibung
  const C = "state:conf2";
  const CSTART = { "KW43_bert brandt": { ts: "t0", schichten: {} }, "KW43_dispo": { ts: "t0", schichten: {} } };
  const cbewegen = async () => { const { value } = await lesen(db, C); await setzen(db, C, { ...value, "KW43_dispo": { ts: "t" + Date.now(), schichten: {} } }); };
  const GESTEN = [
    { name: "eigene Woche bestätigen (neues Mitglied)", erwartet: true,
      aend: () => [{ teil: "", id: "KW43_anna arndt", alt: null, neu: JSON.stringify({ ts: "a1", schichten: { "b0:t1:p0": { st: "ok" } } }) }],
      ganz: (c) => ({ ...c, "KW43_anna arndt": { ts: "a1", schichten: { "b0:t1:p0": { st: "ok" } } } }) },
    { name: "Woche eines anderen ändern", erwartet: false,
      aend: (c) => [{ teil: "", id: "KW43_bert brandt", alt: c["KW43_bert brandt"], neu: JSON.stringify({ ts: "x", schichten: { "b0:t1:p0": { st: "ok" } } }) }],
      ganz: (c) => ({ ...c, "KW43_bert brandt": { ts: "x", schichten: { "b0:t1:p0": { st: "ok" } } } }) },
  ];
  for (const g of GESTEN) {
    it(`① conf2 · ${g.name} : Tür (bewegte Version) urteilt wie der ganze Wert nach frischem Lesen`, async () => {
      await schalter("bestaetigung");
      await setzen(db, C, CSTART);
      const ganz = await aendern(db, "anna", C, g.ganz, {});
      await setzen(db, C, CSTART);
      const basis = await lesen(db, C);
      await cbewegen();
      const vorher = await lesen(db, C);
      const r = await tuer("anna", C, g.aend(basis.value), basis.version);
      const nachher = await lesen(db, C);
      expect(ganz.ok, JSON.stringify(ganz)).toBe(g.erwartet);
      if (g.erwartet) {
        expect(r).toMatchObject({ ok: true, cas: "fiche" });
        expect(nachher.value).toEqual(g.ganz(vorher.value));
      } else {
        expect(r.fehler, JSON.stringify(r)).toBe("42501");   // trg_15, wie bei der Ganz-Schreibung
        expect(nachher).toEqual(vorher);
      }
    });
  }

  for (const [key, d, wert, aend] of [
    ["state:material", "material", START, [{ teil: "audit", id: "au1", alt: null, neu: JSON.stringify({ id: "au1" }) }]],
    ["state:fuelreq", "kraftstoff", { anfragen: [{ id: "k1", maId: "anna-a" }], chats: [] }, [{ teil: "chats", id: "c1", alt: null, neu: JSON.stringify({ id: "c1", text: "x" }) }]],
    ["state:ln", "ln", { "KA|1|0|0": { st: "angefordert" } }, [{ teil: "", id: "KA|1|0|0", alt: { st: "angefordert" }, neu: JSON.stringify({ st: "akzeptiert" }) }]],
  ]) {
    it(`② ${key} „en part“ für das MA-Konto : die Tür sieht die Zeile nicht → kollision, nichts geschrieben`, async () => {
      await schalter(d);
      await setzen(db, key, wert);
      const vorher = await lesen(db, key);
      for (const v of [vorher.version, vorher.version - 1]) {
        const r = await tuer("anna", key, aend, v);
        expect(r, JSON.stringify(r)).toMatchObject({ ok: false, grund: "kollision" });
      }
      expect(await lesen(db, key)).toEqual(vorher);
    });
  }

  it("③ kv_eintrag_spec : die Schlüssel von 20261031070100 unverändert", async () => {
    const spec = async (k) => (await q("select public.kv_eintrag_spec($1) s", [k]))[0].s;
    const DOS = [{ teil: "", pfad: [], form: "liste", struktur: ["nr", "faktId", "woche", "vorgaenger"], gruppe: "faktId" }];
    const PRA = [{ teil: "", pfad: [], form: "objekt" }];
    const LOHN = [{ teil: "loehne", pfad: ["loehne"], form: "objekt" }, { teil: "funktionsZusaetze", pfad: ["funktionsZusaetze"], form: "wert" },
      { teil: "zuschlaege", pfad: ["zuschlaege"], form: "wert" }, { teil: "vma", pfad: ["vma"], form: "wert" }];
    expect(await spec("state:dossiers")).toEqual(DOS);
    expect(await spec("demo:state:dossiers")).toEqual(DOS);
    expect(await spec("plan:praesenz:26.10-01.11.2026")).toEqual(PRA);
    expect(await spec("demo:plan:praesenz:26.10-01.11.2026")).toEqual(PRA);
    expect(await spec("plan:praesenz:")).toBe(null);
    expect(await spec("state:lohnsaetze")).toEqual(LOHN);
    expect(await spec("demo:state:lohnsaetze")).toEqual(LOHN);
    expect(await spec("state:eventlog")).toBe(null);
  });
});
