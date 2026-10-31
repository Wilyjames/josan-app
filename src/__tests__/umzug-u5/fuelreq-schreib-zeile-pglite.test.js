// ============================================================
//  K1-UMZUG-U5 (31.10.2026, Koordinator #43 6541726201, Deploy « KV-PLAN
//  Étape 6 ») — DOMÄNE fuelreq (state:fuelreq → kraftstoff_kv_eintraege,
//  eine Zeile je teil/id) : SCHREIB-TÜR JE ZEILE.
//   (a) zwei Geräte, dieselbe gelesene Version, VERSCHIEDENE Einträge
//       (Anfrage / Beleg / Konto) → beide bleiben, 0 Kollisionen, kein
//       Schreiben des ganzen Werts ;
//   (b) zwei Geräte, DERSELBE Eintrag → Kollision erkannt (teil/id genannt),
//       nichts überschrieben, kein Rückfall auf den ganzen Wert ;
//   (c) zwei Domänen gleichzeitig (fuelreq je Zeile, tankbelegzuordnung
//       ganz) → keine Wechselwirkung ;
//   (d) Schalter AUS → heutiger Weg zeichengleich, die Tür schreibt nichts ;
//   (e) Parität : Zeilen = KV-Kopie (kv_lese_paritaet) ;
//   (f) Rechte : Mitarbeiter (Part) schreibt über die Tür nichts Fremdes,
//       anon ohne Zugang, INVOKER, keine Policy auf der Zeilentabelle ;
//   (g) Abnahme Deploy ① : kein Schreibweg an der Tür vorbei.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { G, TUER, TUER_SIG, EIN, schalterName, B, MA, FK, TK, WK, admin, zeile, tuer, ganz, tuerB, alsKonto, roh,
  schalter, frisch, paritaet, zeilenParitaet, rueckfuellen, aufbauen, abbauen, abnahme, teilLeser } from "./_u5-pglite.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const D = "fuelreq";
const AN = { [schalterName(D)]: EIN };
const an = (i, extra = {}) => ({ id: "an-" + i, maId: "u5-ma", status: "eingereicht", kmEinfach: 10 + i, ...extra });
const W0 = () => ({
  anfragen: [an(1), an(2)], transaktionen: [{ id: "tx-1", maId: "u5-ma", betrag: 40.5 }], belege: [{ id: "be-1", transaktionId: "tx-1", betrag: 40.5 }],
  bewegungen: [], konten: { "u5-ma": { saldo: -12.4 } }, chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [],
  verbrauchRegeln: { standard: 7 },
});
const T0 = () => ({ "be-1": { baustelle: "b-1", am: "2026-10-30" } });
const zeilen = async () => Object.fromEntries((await admin("select teil, eintrag_id, daten from public.kraftstoff_kv_eintraege where quelle = $1 order by 1, 2", [FK]))
  .map((z) => [z.teil + "|" + z.eintrag_id, z.daten]));

let S;
beforeAll(async () => { ({ S } = await aufbauen({ [FK]: W0(), [TK]: T0(), [WK]: {} })); }, 300000);
afterAll(abbauen);

describe("K1-UMZUG-U5 · fuelreq · Schreib-Tür je Zeile", { timeout: 180000 }, () => {
  it("Manifest : eine NEUE Migration nennt fuelreq, Schalter, Rollback ; kein Recht, keine Daten", () => {
    const dir = path.join(process.cwd(), "supabase", "migrations");
    const mig = fs.readdirSync(dir).filter((f) => /umzug_u5_fuelreq/.test(f));
    expect(mig, "Migration umzug_u5_fuelreq fehlt").toHaveLength(1);
    const sql = fs.readFileSync(path.join(dir, mig[0]), "utf8");
    for (const s of ["MANIFEST", "ROLLBACK", schalterName(D), "state:fuelreq", "kraftstoff_kv_eintraege"]) expect(sql).toContain(s);
    const code = sql.split("\n").filter((z) => !/^\s*--/.test(z)).join("\n");
    expect(code).not.toMatch(/role_permissions|create policy|alter policy|(insert into|update|delete from) public\.app_config/i);
    expect(code).not.toMatch(/(insert into|update|delete from) public\.(app_state|kraftstoff_kv_eintraege|kraftstoff_anfragen)\b/i);
  });

  it("(a) zwei Geräte, dieselbe Version, VERSCHIEDENE Einträge → beide bleiben, 0 Kollisionen, kein ganzer Wert", async () => {
    await schalter(AN);
    const w = await frisch(FK, W0());
    const { v } = await zeile(FK);
    // Gerät B : Anfrage an-2 angenommen, auf derselben gelesenen Version
    const an2 = an(2, { status: "angenommen" });
    expect(await tuerB(FK, [{ teil: "anfragen", id: "an-2", alt: w.anfragen[1], neu: an2 }], v)).toMatchObject({ ok: true, version: v + 1 });
    // Gerät A (Browser) : eine NEUE Anfrage und das Konto, gebaut auf dem alten Stand
    G.protokoll.length = 0;
    const an3 = an(3);
    await S.sSet(FK, { ...w, anfragen: [...w.anfragen, an3], konten: { "u5-ma": { saldo: -2.4 } } });
    expect(tuer(FK).map((p) => p.status)).toEqual([200]);
    expect(ganz(FK), "keine Schreibung des ganzen Werts").toEqual([]);
    const z = await zeile(FK);
    expect(z.v).toBe(v + 2);
    expect(z.wert.anfragen).toEqual([an(1), an2, an3]);
    expect(z.wert.konten).toEqual({ "u5-ma": { saldo: -2.4 } });
    expect(await S.sGet(FK, null), "nach cas fiche neu gelesen").toEqual(z.wert);
    const t = await zeilen();
    expect(t["anfragen|an-2"]).toEqual(an2);
    expect(t["anfragen|an-3"]).toEqual(an3);
    expect(t["konten|u5-ma"]).toEqual({ saldo: -2.4 });
    // die nächste Geste : ein Beleg, genau eine Tür, kein ganzer Wert, der Eintrag des anderen bleibt
    G.protokoll.length = 0;
    const be2 = { id: "be-2", transaktionId: "tx-1", betrag: 12 };
    await S.sSet(FK, { ...z.wert, belege: [...z.wert.belege, be2] });
    const z2 = await zeile(FK);
    expect(z2.wert.anfragen[1]).toEqual(an2);
    expect(z2.wert.belege).toEqual([...W0().belege, be2]);
    expect(tuer(FK)).toHaveLength(1);
    expect(ganz(FK)).toEqual([]);
    expect((await zeilen())["belege|be-2"]).toEqual(be2);
  });

  it("(b) zwei Geräte, DERSELBE Eintrag → Kollision erkannt und genannt, nichts überschrieben, kein Rückfall", async () => {
    await schalter(AN);
    const w = await frisch(FK, W0());
    const { v } = await zeile(FK);
    const vonB = an(1, { status: "abgelehnt", grund: "B" });
    expect(await tuerB(FK, [{ teil: "anfragen", id: "an-1", alt: w.anfragen[0], neu: vonB }], v)).toMatchObject({ ok: true });
    const vorher = await zeile(FK);
    const zVorher = await zeilen();
    G.protokoll.length = 0;
    const e = await S.sSet(FK, { ...w, anfragen: [an(1, { status: "angenommen" }), w.anfragen[1]] }).then(() => null, (x) => x);
    expect(e && e.kollision, String(e)).toBe(true);
    expect(tuer(FK).map((p) => p.status)).toEqual([200]);
    expect(ganz(FK), "kein Rückfall auf den ganzen Wert").toEqual([]);
    expect(await zeile(FK)).toEqual(vorher);
    expect(await zeilen()).toEqual(zVorher);
    expect((await zeile(FK)).wert.anfragen[0]).toEqual(vonB);
    // die Tür nennt die Zeile ; die andere Zeile im selben Aufruf geht NICHT durch (alles oder nichts)
    const r = await tuerB(FK, [{ teil: "belege", id: "be-1", alt: w.belege[0], neu: { ...w.belege[0], betrag: 1 } },
      { teil: "anfragen", id: "an-1", alt: w.anfragen[0], neu: an(1, { status: "x" }) }], v);
    expect(r).toMatchObject({ ok: false, grund: "konflikt", teil: "anfragen", id: "an-1" });
    expect(await zeile(FK)).toEqual(vorher);
    // gleichzeitig angelegt : dieselbe neue id zweimal → die zweite ist eine Kollision
    expect(await tuerB(FK, [{ teil: "chats", id: "ch-9", alt: null, neu: { id: "ch-9", text: "eins" } }], vorher.v)).toMatchObject({ ok: true });
    expect(await tuerB(FK, [{ teil: "chats", id: "ch-9", alt: null, neu: { id: "ch-9", text: "zwei" } }], vorher.v)).toMatchObject({ ok: false, grund: "konflikt", id: "ch-9" });
    expect((await zeile(FK)).wert.chats).toEqual([{ id: "ch-9", text: "eins" }]);
  });

  it("(c) zwei Domänen gleichzeitig : fuelreq je Zeile, tankbelegzuordnung ganz → keine Wechselwirkung", async () => {
    await schalter(AN);
    const w = await frisch(FK, W0());
    const f = await zeile(FK), t = await zeile(TK);
    const ra = tuerB(FK, [{ teil: "anfragen", id: "an-2", alt: w.anfragen[1], neu: an(2, { status: "angenommen" }) }], f.v);
    const neuT = JSON.stringify({ ...T0(), "be-2": { baustelle: "b-2", am: "2026-10-31" } });
    const rt = alsKonto(B, async () => (await roh("update public.app_state set value = $2, version = version + 1 where key = $1 and version = $3 returning version", [TK, neuT, t.v])).length);
    const [x, y] = await Promise.all([ra, rt]);
    expect(x).toMatchObject({ ok: true, version: f.v + 1 });
    expect(y).toBe(1);
    expect((await zeile(TK)).text).toBe(neuT);
    expect((await zeile(FK)).wert.anfragen[1].status).toBe("angenommen");
    const tz = await admin("select eintrag_id from public.kraftstoff_kv_eintraege where quelle = $1 order by 1", [TK]);
    expect(tz.map((r) => r.eintrag_id)).toEqual(["be-1", "be-2"]);
    // die Tür nimmt keinen fremden Schlüssel ohne eigenen Schalter
    const fremd = await tuerB("state:lohnsaetze", [{ teil: "vma", alt: null, neu: JSON.stringify({ satz: 1 }) }], 1);
    expect(fremd.ok === true, JSON.stringify(fremd)).toBe(false);
  });

  it("(d) Schalter AUS → heutiger Weg zeichengleich, Tür wird nicht gerufen und schreibt selbst nichts", async () => {
    for (const karte of [{}, { [schalterName(D)]: "aus" }, { [schalterName(D)]: "an" }, { [schalterName(D)]: "EIN" }, { "fuelreq:cas": "eintrag" }]) {
      await schalter(karte);
      const w = await frisch(FK, W0());
      const { v } = await zeile(FK);
      expect(await tuerB(FK, [{ teil: "anfragen", id: "an-1", alt: w.anfragen[0], neu: an(1, { status: "z" }) }], v)).toMatchObject({ ok: false, grund: "aus" });
      expect((await zeile(FK)).v).toBe(v);
      G.protokoll.length = 0;
      const neu = { ...w, anfragen: [...w.anfragen, an(4)] };
      await S.sSet(FK, neu);
      expect(tuer(FK), JSON.stringify(karte)).toEqual([]);
      expect(ganz(FK).map((p) => [p.op, p.status])).toEqual([["update", 200]]);
      expect((await zeile(FK)).text).toBe(JSON.stringify(neu));
    }
  });

  it("(e) Parität : Zeilen = KV-Kopie nach Rückfüllen, Anlegen, Ändern, Konto, Wert-Teil und Doppelbeleg-Liste", async () => {
    await schalter(AN);
    const w = await frisch(FK, W0());
    const { v } = await zeile(FK);
    const n0 = 2 + 1 + 1 + 1 + 1;   // anfragen 2, transaktionen 1, belege 1, konten 1, verbrauchRegeln 1
    await admin("delete from public.kv_zeilen where domaene = $1", [D]);
    expect(await rueckfuellen(D, false)).toMatchObject({ angewendet: false, gelesen: n0, neu: n0, bereits: 0 });
    expect((await zeilenParitaet(D)).fehlen_in_zeilen).toBe(n0);
    expect(await rueckfuellen(D, true)).toMatchObject({ angewendet: true, neu: n0 });
    expect(await zeilenParitaet(D)).toMatchObject({ kv_eintraege: n0, gleich: n0, abweichend: 0, fehlen_in_zeilen: 0 });
    expect(await tuerB(FK, [
      { teil: "anfragen", id: "an-5", alt: null, neu: an(5) },
      { teil: "transaktionen", id: "tx-1", alt: w.transaktionen[0], neu: { ...w.transaktionen[0], betrag: 41 } },
      { teil: "konten", id: "u5-ma", alt: w.konten["u5-ma"], neu: { saldo: 0 } },
      { teil: "verbrauchRegeln", alt: w.verbrauchRegeln, neu: { standard: 6.5 } },
      { teil: "doppelVersuche", id: "dv-1", alt: null, neu: { id: "dv-1", status: "offen", gegenBelegId: "be-1" } },
    ], v)).toMatchObject({ ok: true, version: v + 1 });
    expect(await zeilenParitaet(D)).toMatchObject({ kv_eintraege: n0 + 2, gleich: n0 + 2, abweichend: 0, fehlen_in_zeilen: 0 });
    const t = await zeilen();
    expect(t["anfragen|an-5"]).toEqual(an(5));
    expect(t["transaktionen|tx-1"].betrag).toBe(41);
    expect(t["konten|u5-ma"]).toEqual({ saldo: 0 });
    const p = await paritaet(D);
    expect(p).toMatchObject({ abweichend: 0, unlesbar: 0 });
    expect(p.fehlt ?? 0).toBe(0);
    expect(p.ueberzaehlig ?? 0).toBe(0);
  });

  it("(f) Rechte : Mitarbeiter ohne Schreibrecht auf den ganzen Schlüssel → nichts geschrieben ; anon ohne Zugang ; INVOKER", async () => {
    await schalter(AN);
    const w = await frisch(FK, W0());
    const vor = await zeile(FK);
    const r = await tuerB(FK, [{ teil: "anfragen", id: "an-2", alt: w.anfragen[1], neu: an(2, { status: "angenommen" }) }], vor.v, MA);
    expect(r.ok === true, JSON.stringify(r)).toBe(false);
    expect(await zeile(FK)).toEqual(vor);
    const anon = await admin(`select has_function_privilege('anon', 'public.${TUER}${TUER_SIG}', 'execute') a`, []);
    expect(anon[0]).toEqual({ a: false });
    const def = await admin("select prosecdef from pg_proc where proname = $1", [TUER]);
    expect(def.map((x) => x.prosecdef)).toEqual([false]);
    const pol = await admin("select cmd from pg_policies where tablename = 'kraftstoff_kv_eintraege'", []);
    expect(pol.map((x) => x.cmd)).not.toContain("INSERT");
    expect(pol.map((x) => x.cmd)).not.toContain("UPDATE");
  });

  it("(g) Abnahme Deploy ① : kein Schreibweg auf state:fuelreq an der Tür vorbei ; angemeldet wie am Server", async () => {
    await abnahme(expect, D, /state:fuelreq|FUELREQ_KEY/);
  });

  it("(h) Mitarbeiter liest « en part » : mit Schalter EIN bleibt sein Schreiben beim heutigen Weg", async () => {
    await teilLeser(expect, D, FK, W0, (w) => ({ ...w, anfragen: [...w.anfragen, an(7)] }));
  });
});
