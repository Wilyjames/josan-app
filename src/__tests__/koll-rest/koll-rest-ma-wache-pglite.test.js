// ============================================================
//  K3-KOLL-REST · Prüfpunkte K3-PRÜFER-E (#36 6522748447) und K4-PRÜFER-KR
//  (#43 6522622410) — Server, W4-Dekor (echte Mitarbeiterkonten, RLS,
//  trg_15 MA-Wache scharf wie in w4/rls-schreiben-eigene-eintraege) :
//   ① je Schlüssel der Tür : was ein MA-Konto über kv_eintraege_setzen bei
//     BEWEGTER Version schreibt, wird von trg_15 genau so angenommen oder
//     abgewiesen wie dieselbe Geste als ganzer Wert nach frischem Lesen ;
//     abgewiesen bleibt nichts geschrieben. Ist die Zeile für das MA-Konto
//     „en part“ (kvEigen.js), sieht die Tür sie nicht → kollision, nichts
//     geschrieben (der Client ruft sie dafür ohnehin nie). Zur Laufzeit
//     entschieden : bleibt grün, wenn fix/w1b-ma-projektion conf2/unterkunft
//     zu Part-Schlüsseln macht (#36 6522886702) ;
//   ② kv_eintrag_spec : dossiers, praesenz, lohnsaetze (auch demo:) und ein
//     unbekannter Schlüssel genau wie 20261031070100.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, aendern, verborgen, U } from "../w4/_ma-schreiben.js";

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
  // Je Schlüssel eine Geste des MA-Kontos auf der Version VOR einer fremden Schreibung.
  // Ist die Zeile für das MA-Konto ganz lesbar, urteilt trg_15 über die Tür genau wie über
  // den ganzen Wert nach frischem Lesen. Ist sie „en part“ (kvEigen.js ; heute material,
  // fuelreq, ln ; mit fix/w1b-ma-projektion auch conf2 und unterkunft), ruft der Client die
  // Tür nie (supabase.js : !eigenGelesen) ; ruft man sie doch → kollision, nichts geschrieben.
  const FAELLE = [
    { key: "state:conf2", d: "bestaetigung", name: "eigene Woche bestätigen (neues Mitglied)",
      start: { "KW43_bert brandt": { ts: "t0", schichten: {} }, "KW43_dispo": { ts: "t0", schichten: {} } },
      fremd: (w) => ({ ...w, "KW43_dispo": { ts: "t1", schichten: {} } }),
      aend: () => [{ teil: "", id: "KW43_anna arndt", alt: null, neu: JSON.stringify({ ts: "a1", schichten: { "b0:t1:p0": { st: "ok" } } }) }],
      ganz: (c) => ({ ...c, "KW43_anna arndt": { ts: "a1", schichten: { "b0:t1:p0": { st: "ok" } } } }) },
    { key: "state:conf2", d: "bestaetigung", name: "Woche eines anderen ändern",
      start: { "KW43_bert brandt": { ts: "t0", schichten: {} }, "KW43_dispo": { ts: "t0", schichten: {} } },
      fremd: (w) => ({ ...w, "KW43_dispo": { ts: "t1", schichten: {} } }),
      aend: (c) => [{ teil: "", id: "KW43_bert brandt", alt: c["KW43_bert brandt"], neu: JSON.stringify({ ts: "x", schichten: { "b0:t1:p0": { st: "ok" } } }) }],
      ganz: (c) => ({ ...c, "KW43_bert brandt": { ts: "x", schichten: { "b0:t1:p0": { st: "ok" } } } }) },
    { key: "state:material", d: "material", name: "audit anlegen", start: START,
      fremd: (w) => ({ ...w, inventar: [{ id: "i1", bestand: 11 }] }),
      aend: () => [{ teil: "audit", id: "au1", alt: null, neu: JSON.stringify({ id: "au1" }) }],
      ganz: (m) => ({ ...m, audit: [...m.audit, { id: "au1" }] }) },
    { key: "state:fuelreq", d: "kraftstoff", name: "chat anlegen",
      start: { anfragen: [{ id: "k1", maId: "anna-a" }], chats: [] },
      fremd: (w) => ({ ...w, anfragen: [...w.anfragen, { id: "k2", maId: "bert-b" }] }),
      aend: () => [{ teil: "chats", id: "c1", alt: null, neu: JSON.stringify({ id: "c1", text: "x" }) }],
      ganz: (f) => ({ ...f, chats: [...f.chats, { id: "c1", text: "x" }] }) },
    { key: "state:ln", d: "ln", name: "fremden Nachweis akzeptieren",
      start: { "KA|1|0|0": { st: "angefordert" }, "KA|1|1|0": { st: "angefordert" } },
      fremd: (w) => ({ ...w, "KA|1|1|0": { st: "hochgeladen" } }),
      aend: (w) => [{ teil: "", id: "KA|1|0|0", alt: w["KA|1|0|0"], neu: JSON.stringify({ st: "akzeptiert" }) }],
      ganz: (w) => ({ ...w, "KA|1|0|0": { st: "akzeptiert" } }) },
    ...[["state:unterkunft", "unterkuenfte"], ["state:unterkunft_vertraege", "vertraege"],
      ["state:unterkunft_zahlungen", "zahlungen"], ["state:unterkunft_zuordnungen", "zuordnungen"]].map(([key, p]) => ({
      key, d: "unterkunft", name: "fremden Eintrag ändern",
      start: { [p]: [{ id: "x1", wert: 1 }, { id: "x2", wert: 1 }] },
      fremd: (w) => ({ ...w, [p]: [w[p][0], { id: "x2", wert: 2 }] }),
      aend: (w) => [{ teil: p, id: "x1", alt: w[p][0], neu: JSON.stringify({ id: "x1", wert: 99 }) }],
      ganz: (w) => ({ ...w, [p]: [{ id: "x1", wert: 99 }, w[p][1]] }) })),
  ];
  for (const g of FAELLE) {
    it(`① ${g.key} · ${g.name} : die Tür (bewegte Version) urteilt wie der ganze Wert, oder sieht die Part-Zeile nicht`, async () => {
      await schalter(g.d);
      await setzen(db, g.key, g.start);
      const versteckt = await verborgen(db, "anna", g.key);
      const ganz = versteckt ? null : await aendern(db, "anna", g.key, g.ganz, {});
      await setzen(db, g.key, g.start);
      const basis = await lesen(db, g.key);
      await setzen(db, g.key, g.fremd(basis.value));
      const vorher = await lesen(db, g.key);
      const r = await tuer("anna", g.key, g.aend(basis.value), basis.version);
      const nachher = await lesen(db, g.key);
      if (versteckt) {
        expect(r, JSON.stringify(r)).toMatchObject({ ok: false, grund: "kollision" });
        expect(nachher).toEqual(vorher);
      } else if (ganz.ok) {
        expect(r).toMatchObject({ ok: true, cas: "fiche" });
        expect(nachher.value).toEqual(g.ganz(vorher.value));
      } else {
        // trg_15 (42501) wie bei der Ganz-Schreibung ; verbirgt die RLS die Zeile ganz (Ganz-Schreibung : 0 Zeilen),
        // sieht die Tür sie nicht → kollision, und der Client schreibt danach den ganzen Wert, der abgewiesen wird wie heute
        if (ganz.code === "42501") expect(r.fehler, JSON.stringify(r)).toBe("42501");
        else expect(r, JSON.stringify({ ganz, r })).toMatchObject({ ok: false, grund: "kollision" });
        expect(nachher).toEqual(vorher);
      }
    });
  }

  it("② kv_eintrag_spec : die Schlüssel von 20261031070100 unverändert", async () => {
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
