// ============================================================
//  K1-BAU-ZEILE-B · Zweig ZEILE-C (01.11.2026, Auftrag Koordinator 02:30Z) — BLOB AUS je Domäne.
//  Inhaber (wörtlich laut Auftrag) : « plus rien ds les block ».
//
//  Server echt (PGlite, ALLE Migrationen), Gerät A = echtes supabase.js + storage.js,
//  Gerät B = Tür / REST direkt mit seinen Rechten. Domäne fuelwk (state:fuelwk) :
//   (1) Wache : ohne Schalter, ohne Parität, mit Hindernis → keine Marke ;
//   (2) Blob aus : die Tür schreibt Zeilen, app_state.value bleibt EINGEFROREN (Version läuft),
//       Lesen aus den Zeilen (A und B), frischGelesen wahr ;
//   (3) ganzer Wert an der Tür vorbei : Zeilen folgen, Blob bleibt eingefroren ;
//   (4) CAS je Zeile gegen die Zeilen : derselbe Eintrag → Kollision, nichts überschrieben ;
//   (5) fehlende Zeile → sichtbarer Fehler (Lesen und Schreiben), nie der eingefrorene Blob ;
//   (7) alter Client nach der Marke (R72 B1) ; (8) eingefrorener Text + Version (R72 B2) ; (9) Reparatur ;
//   (6) zurück (auch mit kaputter Form) : Blob aus den Zeilen wiederhergestellt, Marke weg, Blob wird wieder geschrieben.
//  Auf der Basis fbc6dfa36 ROT (keine Wache, kein Blob aus). ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { G, B, FK, TK, WK, U, admin, roh, zeile, tuer, tuerB, alsKonto, schalter, aufbauen, abbauen } from "../umzug-u5/_u5-pglite.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const D = "fuelwk";
const wo = (km) => ({ km, l: km / 14, n: 1, proTag: {}, ts: "2026-10-30T10:00:00.000Z" });
const W0 = () => ({ "2026-W43": wo(120), "2026-W44": wo(80) });
const KARTE = { "schreib_zeile.fuelwk": "ein", "lies_zeile.fuelwk": "ein", "fuelwk:blob": "aus" };
const setzen = async (d = D) => (await admin("select public.kv_blob_aus_setzen($1) r", [d]))[0].r;
const zurueck = async (d = D) => (await admin("select public.kv_blob_aus_zurueck($1) r", [d]))[0].r;
const marke = async (d = D) => (await admin("select count(*)::int n from public.kv_blob_aus where domaene = $1", [d]))[0].n;
const zeilenB = (keys) => alsKonto(B, () => roh("select * from public.kv_zeilen_lesen($1::text[])", [keys]));
const zeilen = async () => Object.fromEntries((await admin("select eintrag_id, daten from public.kv_zeilen where schluessel = $1 and daten is not null", [WK])).map((z) => [z.eintrag_id, z.daten]));
const vergessen = () => { U.S.kontoWerteVergessen(); window.storage._lesePufferFuerBank && window.storage._lesePufferFuerBank(); };

beforeAll(async () => {
  await aufbauen({ [WK]: W0(), [FK]: { anfragen: [], chats: [] }, [TK]: { "be-1": { baustelle: "b-1" } } });
  for (let i = 0; i < 40 && typeof window.storage._liesZeileFuerBank !== "function"; i++) await new Promise((r) => setTimeout(r, 25));
}, 300000);
afterAll(abbauen);

describe("ZEILE-C · Blob aus (fuelwk)", { timeout: 300000 }, () => {
  it("(1) Wache : ohne Schalter, ohne Parität oder mit Hindernis → keine Marke", async () => {
    await schalter({ "schreib_zeile.fuelwk": "ein", "lies_zeile.fuelwk": "ein" });
    expect(await setzen()).toMatchObject({ ok: false, grund: "schalter" });
    await schalter(KARTE);
    await admin("delete from public.kv_zeilen where schluessel = $1", [WK]);   // Zeilen fehlen : Parität ≠ 0
    const rp = await setzen();
    expect(rp).toMatchObject({ ok: false, grund: "paritaet" });
    expect(rp.paritaet, "R72 N1 : die ERSTE Paritätsprüfung (kv_zeilen_paritaet) greift selbst").toMatchObject({ fehlen_in_zeilen: 2 });
    expect(rp.lese_paritaet).toBeUndefined();
    expect(await marke()).toBe(0);
    await admin("select public.kv_zeilen_rueckfuellen($1, true)", [D]);
    await schalter({ ...KARTE, "kvs:fuelwk": "tables" });   // R72 N2 : der W4-Lesweg läse den eingefrorenen Spiegel
    expect(await setzen()).toMatchObject({ ok: false, grund: "hindernis" });
    expect(await marke()).toBe(0);
    await schalter(KARTE);
    for (const d of ["fuelreq", "tankbelegzuordnung", "ln", "chat"]) {
      await schalter({ ...KARTE, ["schreib_zeile." + d]: "ein", ["lies_zeile." + d]: "ein", [d + ":blob"]: "aus" });
      expect(await setzen(d), d).toMatchObject({ ok: false, grund: "hindernis" });
      expect(await marke(d), d).toBe(0);
    }
    const anon = await admin("select has_function_privilege('authenticated', 'public.kv_blob_aus_setzen(text)', 'execute') a, has_function_privilege('authenticated', 'public.kv_blob_aus_zurueck(text)', 'execute') z", []);
    expect(anon[0]).toEqual({ a: false, z: false });
  });

  it("(2) Blob aus : Tür schreibt Zeilen, Blob EINGEFROREN, Lesen aus den Zeilen (A und B), frisch", async () => {
    await schalter(KARTE);
    await admin("select public.kv_zeilen_rueckfuellen($1, true)", [D]);
    expect(await setzen()).toMatchObject({ ok: true });
    expect(await marke()).toBe(1);
    const eingefroren = (await zeile(WK)).text;
    vergessen();
    const w = await U.S.sGet(WK, null);
    expect(w).toEqual(W0());
    G.protokoll.length = 0;
    const neu = { ...w, "2026-W43": { ...w["2026-W43"], km: 121, von: "A" }, "2026-W45": wo(40) };
    await U.S.sSet(WK, neu);
    expect(tuer(WK).map((p) => p.status)).toEqual([200]);
    const kv = await zeile(WK);
    expect(kv.text, "der Blob bleibt eingefroren").toBe(eingefroren);
    expect(await zeilen()).toEqual(neu);
    vergessen(); G.protokoll.length = 0;
    expect(await U.S.sGet(WK, null)).toEqual(neu);
    expect(G.protokoll.filter((p) => p.tabelle === "app_state" && p.op === "select" && p.key === WK)).toEqual([]);
    expect(U.S.frischGelesen(WK)).toBe(true);
    expect(U.S.gelesenVersion(WK).v).toBe(kv.v);
    const b = (await zeilenB([WK]))[0];
    expect(b.quelle).toBe("zeilen");
    expect(JSON.parse(b.value)).toEqual(neu);
    // ein zweiter Schritt auf derselben Lesung (Basis = Stand aus den Zeilen)
    const w2 = await U.S.sGet(WK, null);
    await U.S.sSet(WK, { ...w2, "2026-W44": { ...w2["2026-W44"], km: 82 } });
    expect((await zeilen())["2026-W44"].km).toBe(82);
    expect((await zeile(WK)).text).toBe(eingefroren);
  });

  it("(3) ganzer Wert an der Tür vorbei (Gerät B, REST mit CAS) : Zeilen folgen, Blob bleibt eingefroren", async () => {
    const vor = await zeile(WK);
    const stand = JSON.parse((await zeilenB([WK]))[0].value);
    const ganz = { ...stand, "2026-W46": wo(10) };
    delete ganz["2026-W45"];
    const n = await alsKonto(B, async () => (await roh("update public.app_state set value = $2, version = version + 1, updated_at = now() where key = $1 and version = $3 returning version", [WK, JSON.stringify(ganz), vor.v])).length);
    expect(n).toBe(1);
    const nach = await zeile(WK);
    expect(nach.text).toBe(vor.text);
    expect(nach.v).toBe(vor.v + 1);
    // Delta gegen den eingefrorenen Wert (R72 B1) : W46 neu ; W45 kannte der eingefrorene Blob nie — sie bleibt (nie still löschen, was der Schreiber nicht gelesen haben kann)
    expect(await zeilen()).toEqual({ ...stand, "2026-W46": wo(10) });
    vergessen();
    expect(await U.S.sGet(WK, null)).toEqual({ ...stand, "2026-W46": wo(10) });
  });

  it("(4) CAS je Zeile gegen die Zeilen : derselbe Eintrag von B → Kollision, nichts überschrieben", async () => {
    vergessen();
    const w = await U.S.sGet(WK, null);
    const { v } = await zeile(WK);
    const vonB = { ...w["2026-W43"], km: 500, von: "B" };
    expect(await tuerB(WK, [{ teil: "", id: "2026-W43", alt: w["2026-W43"], neu: vonB }], v)).toMatchObject({ ok: true });
    const vorZ = await zeilen();
    const e = await U.S.sSet(WK, { ...w, "2026-W43": { ...w["2026-W43"], km: 1, von: "A" } }).then(() => null, (x) => x);
    expect(e && e.kollision, String(e)).toBe(true);
    expect(await zeilen()).toEqual(vorZ);
    // ein anderer Eintrag : keine Kollision
    vergessen();
    const w2 = await U.S.sGet(WK, null);
    expect(w2["2026-W43"]).toEqual(vonB);
    await U.S.sSet(WK, { ...w2, "2026-W44": { ...w2["2026-W44"], km: 83 } });
    expect((await zeilen())["2026-W43"]).toEqual(vonB);
  });

  it("(5) fehlende Zeile → sichtbarer Fehler beim Lesen und Schreiben, nie der eingefrorene Blob", async () => {
    const vorZ = await zeilen();
    const weg = await admin("delete from public.kv_zeilen where schluessel = $1 and eintrag_id = '2026-W44' returning daten", [WK]);
    expect((await zeilenB([WK]))[0]).toMatchObject({ quelle: "fehler", grund: "abweichung", value: null });
    vergessen();
    const r = await window.storage.get(WK, true).then(() => null, (x) => x);
    expect(r && r.code).toBe("ZEILE_FEHLT");
    const s = await U.S.sGet(WK, null);
    expect(U.S.frischGelesen(WK)).toBe(false);
    expect(s).not.toEqual(JSON.parse((await zeile(WK)).text));   // nicht der eingefrorene Blob
    const t = await tuerB(WK, [{ teil: "", id: "2026-W43", alt: vorZ["2026-W43"], neu: { ...vorZ["2026-W43"], km: 9 } }], (await zeile(WK)).v);
    expect(t.fehler).toBe("55000");
    await admin("insert into public.kv_zeilen (schluessel, teil, eintrag_id, domaene, daten) values ($1, '', '2026-W44', $2, $3::jsonb)", [WK, D, JSON.stringify(weg[0].daten)]);
    expect((await zeilenB([WK]))[0].quelle).toBe("zeilen");
  });

  it("(7) R72 B1 · alter Client nach der Marke : liest den eingefrorenen Blob, schreibt ganz → neuere Zeilen bleiben ; Konflikt sichtbar", async () => {
    const vorZ = await zeilen();
    expect(Object.keys(vorZ)).toContain("2026-W45");
    const alt = await zeile(WK);   // der alte Client sieht den eingefrorenen Text und die aktuelle Version
    const n = await alsKonto(B, async () => (await roh("update public.app_state set value = $2, version = version + 1, updated_at = now() where key = $1 and version = $3 returning version",
      [WK, JSON.stringify({ ...alt.wert, "2026-W48": wo(7) }), alt.v])).length);
    expect(n).toBe(1);
    expect(await zeilen(), "W45 und alle Änderungen nach dem Einfrieren bleiben, W48 kommt dazu").toEqual({ ...vorZ, "2026-W48": wo(7) });
    const alt2 = await zeile(WK);
    const e = await alsKonto(B, () => roh("update public.app_state set value = $2, version = version + 1, updated_at = now() where key = $1 and version = $3 returning version",
      [WK, JSON.stringify({ ...alt2.wert, "2026-W44": { ...alt2.wert["2026-W44"], km: 1 } }), alt2.v]).then(() => null, (x) => x.code));
    expect(e, "der Eintrag wurde seit dem Einfrieren geändert : sichtbare Kollision").toBe("40001");
    expect(await zeilen()).toEqual({ ...vorZ, "2026-W48": wo(7) });
    expect((await zeilenB([WK]))[0].quelle).toBe("zeilen");
  });

  it("(8) R72 B2 · derselbe eingefrorene Text mit Version + 1 → keine Blockade : Lesen und Tür gehen weiter", async () => {
    const alt = await zeile(WK);
    await alsKonto(B, () => roh("update public.app_state set value = $2, version = version + 1, updated_at = now() where key = $1 and version = $3", [WK, alt.text, alt.v]));
    expect((await zeilenB([WK]))[0].quelle).toBe("zeilen");
    const z = await zeilen();
    const r = await tuerB(WK, [{ teil: "", id: "2026-W48", alt: z["2026-W48"], neu: { ...z["2026-W48"], km: 8 } }], (await zeile(WK)).v);
    expect(r).toMatchObject({ ok: true });
  });

  it("(9) Reparatur : Form weg → Lesen meldet die Lücke ; kv_blob_aus_reparieren baut sie aus den Zeilen, nichts gelöscht", async () => {
    const vorZ = await zeilen();
    await admin("delete from public.kv_zeilen_form where schluessel = $1", [WK]);
    expect((await zeilenB([WK]))[0]).toMatchObject({ quelle: "fehler" });
    expect((await admin("select public.kv_blob_aus_reparieren($1) r", [D]))[0].r).toMatchObject({ ok: true, repariert: 1 });
    const l = (await zeilenB([WK]))[0];
    expect(l.quelle).toBe("zeilen");
    expect(JSON.parse(l.value)).toEqual(vorZ);
    expect(await zeilen()).toEqual(vorZ);
    await admin("update public.kv_zeilen_form set kv_version = kv_version - 5 where schluessel = $1", [WK]);   // für (6) : der Rückweg findet auch so zurück
  });

  it("(6) zurück : Blob aus den Zeilen hergestellt, Marke weg, der Blob wird wieder geschrieben", async () => {
    const stand = await zeilen();
    expect(await zurueck()).toMatchObject({ ok: true, zurueck: 1 });
    expect(await marke()).toBe(0);
    expect((await zeile(WK)).wert).toEqual(stand);
    await schalter({ "schreib_zeile.fuelwk": "ein", "lies_zeile.fuelwk": "ein" });
    vergessen();
    const w = await U.S.sGet(WK, null);
    await U.S.sSet(WK, { ...w, "2026-W47": wo(5) });
    expect((await zeile(WK)).wert["2026-W47"]).toEqual(wo(5));
  });
});
