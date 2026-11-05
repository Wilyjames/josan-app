// ============================================================
//  UMZUG Los U8/D8 (31.10.2026) — BETRIEB : 26 Domänen (19 angemeldet), JEDE ENTITÄT IHRE
//  ZEILE, über den KERN von K1-UMZUG-U1 (kv_zeilen_setzen, Haken in sSet).
//  PGlite, ALLE Migrationen, supabase.js + storage.js echt (Gerät A) ; Gerät B
//  = ein zweites Konto, das zwischen Lesen und Schreiben von A dieselbe Tür
//  benutzt (Bühne _zwei-geraete.js, aus U2 übernommen). Schalter
//  read_from["schreib_zeile.<d>"] = "ein".
//
//  Je angemeldete Domäne :
//   (a) VERSCHIEDENE Entitäten : 0 Kollision, 0 Verlust, A schreibt den ganzen
//       Wert nicht (keine app_state-Schreibung des Clients), Parität 0 :
//       KV-Kopie = kv_zeilen (kv_zeilen_paritaet) UND = Spiegel (trg_95)
//   (b) DIESELBE Entität : genau eine gewinnt (B), A bekommt eine benannte
//       Kollision NUR für diese Zeile (zeilenKonflikt {teil, id})
//   (c) Kaskaden-Geste (Entfernen + Ändern im selben sSet) : bei EIN durch
//       die Tür, keine Blob-Schreibung
//   (d) Schalter AUS : der ganze Wert wie heute, kv_zeilen unberührt
//  Je wartende Domäne (Entität nicht an `id`, KERN liest kein id-Feld) :
//   (a') Schalter EIN : heutiger Weg (Blob, CAS des Schlüssels), nichts
//        verloren — und die Liste der Wartenden ist genau die erwartete
//  Dazu (e) Geschäftsauslöser feuern nicht doppelt, (f) Anmeldung Server =
//  Client, (g) Grep : keine Schreibstelle schreibt am Haken vorbei.
//  DATEN ERFUNDEN.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { G } from "../w4/_pglite-rest.js";
import { buehne, abbau, zeile as zeileRoh, ganz, nachweis, roh, admin, alsB } from "./_zwei-geraete.js";

/** Der KV-Wert ohne die Wächter-Zeilen (Write-Skew, eigene Bank u8-write-skew-pglite). */
const zeile = async (k) => { const z = await zeileRoh(k); if (z.wert && typeof z.wert === "object" && !Array.isArray(z.wert)) delete z.wert.waechter; return z; };
import { U8_DOMAENEN, U8_ANGEMELDET, U8_WARTET_AUF_ID, U8_BLOB, u8Teile, u8ServerSpec, mitWaechter } from "../../lib/umzug/u8Domaenen.js";
import { eintragAenderungenNachSpec } from "../../lib/kvEintraege.js";

vi.setConfig({ testTimeout: 180000 });
vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

// ---- Muster-Entitäten (Mindestfelder der eigenen Spiegel-Tabellen) ----
const FELDER = {
  bareme: () => ({ strategie: "ausgewogen", wer: "u8" }),
  dokumentationen: (i) => ({ nummer: "DOK-U8-" + i, abteilungId: "a", art: "monat", schluessel: "s" + i, erstelltAm: "2026-10-0" + i + "T08:00:00.000Z" }),
  dokumentregister: (i) => ({ kategorie: "k", typ: "t", name: "Register " + i, versionen: [], erstelltAm: "2026-10-0" + i + "T08:00:00.000Z" }),
  dokumentregister_zeiger: (i) => ({ wurzel: "u8-dokumentregister-" + i, ziel: { art: "person", id: "p" + i }, rolle: "betrifft", gesetztAm: "2026-10-0" + i + "T08:00:00.000Z" }),
  unterkunft_entscheidungen: (i) => ({ mitarbeiterRef: "ma" + i, baustelle: "BS-" + i, von: "2026-10-01", bis: "2026-10-05" }),
};
const ID_WERT = { abIso: (i) => "2026-10-0" + i, am: (i) => "2026-10-0" + i + "T08:00:00.000Z", art: () => "schreiben_beim_laden",
  wurzel: (i, d) => "u8-" + d + "-" + i };
const WERT = { stand: "2026-10-01T00:00:00.000Z", v: 1, sortFeld: "name", sortRichtung: "auf", kategorien: null, regeln: null };

function eintrag(domaene, teil, i, extra = {}) {
  const e = { ...(FELDER[domaene] ? FELDER[domaene](i) : {}), notiz: "start" };
  const ids = teil.id == null ? ["id"] : Array.isArray(teil.id) ? teil.id : [teil.id];
  for (const f of ids) if (e[f] == null) e[f] = ID_WERT[f] ? ID_WERT[f](i, domaene) : "u8-" + domaene + "-" + teil.teil + i;
  return { ...e, ...extra };
}
const hauptTeil = (d) => u8Teile(d).find((t) => t.form !== "wert") || d.teile.find((t) => t.form !== "wert");
const wartet = (d) => !u8Teile(d).some((t) => t.form !== "wert");

/** Wert mit zwei Entitäten im Hauptteil ; `aend` = { 1: extra, 2: extra, weg: [1] } */
function wert(d, aend = {}) {
  const haupt = hauptTeil(d);
  const samm = (t) => {
    const nr = (t === haupt && aend.drei ? [1, 2, 3] : [1, 2]).filter((i) => t !== haupt || !(aend.weg || []).includes(i));
    const mk = (i) => (t.form === "objekt" && t.pfad === null ? { notiz: "start", ...(t === haupt ? aend[i] || {} : {}) }
      : eintrag(d.domaene, t, i, t === haupt ? aend[i] || {} : {}));
    return t.form === "objekt" ? Object.fromEntries(nr.map((i) => ["k" + i, mk(i)])) : nr.map(mk);
  };
  if (haupt.pfad === null) return samm(haupt);
  const o = {};
  for (const t of d.teile) o[t.pfad] = t.form === "wert" ? WERT[t.pfad] : t === haupt ? samm(t) : t.form === "objekt" ? {} : [];
  if (d.domaene === "dokumentationen") o.zaehler = { "akte|2026": 2 };
  return o;
}

async function spiegelParitaet(domaene) {
  const p = (await roh("select public.kv_spiegel_angleichen($1, false) as r", [domaene]))[0].r.paritaet;
  return { p, schlecht: ["fehlt", "ueberzaehlig", "abweichend", "unlesbar", "ohne_id"].filter((k) => Number(p[k] || 0) !== 0) };
}
async function zeilenParitaet(domaene) {
  const p = (await roh("select public.kv_zeilen_paritaet($1) as r", [domaene]))[0].r;
  return { p, gut: p.abweichend === 0 && p.fehlen_in_zeilen === 0 && p.zeilen === p.kv_eintraege };
}
/** Gerät B schreibt über DIESELBE Tür (kv_zeilen_setzen), auf dem Stand, den es liest. */
async function bTuer(d, neu) {
  const { wert: jetzt } = await zeileRoh(d.key);
  const x = mitWaechter(d, jetzt, neu, null);   // B schreibt wie die Anmeldung : mit Wächter-Zeilen
  const plan = eintragAenderungenNachSpec({ domaene: d.domaene, teile: u8Teile(d) }, JSON.stringify(x.basis), JSON.stringify(x.wert));
  expect(plan, "B : je Zeile ausdrückbar").not.toBeNull();
  const r = (await alsB("select public.kv_zeilen_setzen($1, $2::jsonb) r", [d.key, JSON.stringify(plan.aenderungen)]))[0].r;
  expect(r.ok, JSON.stringify(r)).toBe(true);
}
/** Gerät B auf dem heutigen Weg (ganzer Wert, CAS der Version). */
async function bBlob(key, w) {
  const { v } = await zeile(key);
  return alsB("update public.app_state set value = $1, version = version + 1 where key = $2 and version = $3 returning key", [JSON.stringify(w), key, v]);
}

/** KERN B1 (faa4c2e47) : die Basis einer Geste ist die HERKUNFT des gesendeten Werts (Knoten aus sGet).
 *  Wie die App behält A die gelesenen Knoten für das, was es nicht ändert ; nur Geändertes ist neu. */
function teilen(g, z) {
  if (JSON.stringify(g) === JSON.stringify(z)) return g;
  if (Array.isArray(g) && Array.isArray(z)) {
    const nachId = new Map(g.filter((e) => e && e.id != null).map((e) => [e.id, e]));
    return z.map((e, i) => teilen(e && e.id != null ? nachId.get(e.id) : g[i], e));
  }
  if (g && z && typeof g === "object" && typeof z === "object" && !Array.isArray(g) && !Array.isArray(z))
    return Object.fromEntries(Object.entries(z).map(([k, v]) => [k, teilen(g[k], v)]));
  return z;
}

let S; let start;
/** Startwert, Schalter, kv_zeilen frisch aus dem KV (Rückfüllen wie im Runbook), A liest. */
async function neu(d, an, w = wert(d)) {
  if (U8_ANGEMELDET.includes(d)) {
    await admin("delete from public.kv_zeilen where schluessel = $1", [d.key]);
  }
  const r = await start(d.key, d.domaene, an, w);
  if (U8_ANGEMELDET.includes(d)) await admin("select public.kv_zeilen_rueckfuellen($1, true)", [d.domaene]);
  return r;
}

beforeAll(async () => {
  const werte = Object.fromEntries(U8_DOMAENEN.map((d) => [d.key, wert(d)]));
  ({ S, start } = await buehne({ domaenen: U8_DOMAENEN.map((d) => d.domaene), werte }));
  await import("../../lib/umzug/u8Domaenen.js");   // Anmeldung Client (wie main.jsx)
}, 600000);
afterAll(abbau);

describe("U8 · Startwerte : der Spiegel trägt jede Muster-Entität (Parität 0)", () => {
  for (const d of U8_DOMAENEN) {
    it(d.domaene, async () => {
      const { p, schlecht } = await spiegelParitaet(d.domaene);
      expect(schlecht, JSON.stringify(p)).toEqual([]);
    });
  }
});

for (const d of U8_ANGEMELDET.filter((x) => !wartet(x))) {
  const KEY = d.key;
  describe(`U8 · ${d.domaene} (${KEY}) · Schalter EIN, zwei Geräte`, () => {
    it("(a) B ändert Entität 1, A Entität 2 → beide bleiben, 0 Kollision, kein Blob, Parität 0", async () => {
      const g = await neu(d, true);
      expect(g).toEqual(wert(d));
      await bTuer(d, wert(d, { 1: { notiz: "B" } }));
      G.protokoll.length = 0;
      const e = await S.sSet(KEY, teilen(g, wert(d, { 2: { notiz: "A" } }))).then(() => null, (x) => x);
      expect(nachweis(e), "0 Kollision").toBeNull();
      expect(ganz(KEY), "A schreibt nie den ganzen Wert").toEqual([]);
      expect((await zeile(KEY)).wert, "0 Verlust").toEqual(wert(d, { 1: { notiz: "B" }, 2: { notiz: "A" } }));
      const z = await zeilenParitaet(d.domaene);
      expect(z.gut, "KV-Kopie = kv_zeilen " + JSON.stringify(z.p)).toBe(true);
      const s = await spiegelParitaet(d.domaene);
      expect(s.schlecht, "KV-Kopie = Spiegel " + JSON.stringify(s.p)).toEqual([]);
    });

    it("(b) dieselbe Entität → B gewinnt, A bekommt die benannte Kollision dieser Zeile, nichts überschrieben", async () => {
      const g = await neu(d, true);
      await bTuer(d, wert(d, { 2: { notiz: "B" } }));
      G.protokoll.length = 0;
      const e = await S.sSet(KEY, teilen(g, wert(d, { 2: { notiz: "A" } }))).then(() => null, (x) => x);
      expect(e && e.kollision, nachweis(e)).toBe(true);
      const h = hauptTeil(d);
      const samm = h.pfad === null ? wert(d) : wert(d)[h.pfad];
      expect(e.zeilenKonflikt, "nur diese Zeile").toEqual({ teil: h.teil, id: h.form === "objekt" ? "k2" : samm[1].id });
      expect(ganz(KEY), "kein Blob-Nachschuss").toEqual([]);
      expect((await zeile(KEY)).wert).toEqual(wert(d, { 2: { notiz: "B" } }));
      expect((await zeilenParitaet(d.domaene)).gut).toBe(true);
    });

    // Mit KERN v2c (c52db4b7b) grün : Entfernen über die Tür (Fehler 7 behoben, p_entfernen für die Listen-Wache).
    it("(c) Kaskaden-Geste (Entfernen von 1 + Ändern von 2) bei EIN : durch die Tür, kein Blob", async () => {
      // KERN B1 : eine Geste, die KEINEN gelesenen Knoten mehr trägt (alles entfernt oder geändert), geht
      // den heutigen Weg (ZEILE_BLOB, sicher). Wie im Betrieb bleibt hier eine dritte Entität unberührt.
      const g = await neu(d, true, wert(d, { drei: true }));
      G.protokoll.length = 0;
      const ziel = teilen(g, wert(d, { drei: true, weg: [1], 2: { notiz: "kaskade" } }));
      const h = hauptTeil(d), samm = h.pfad === null ? wert(d) : wert(d)[h.pfad];
      const weg = h.form === "objekt" ? "k1" : samm[0].id;   // angekündigt wie die Kaskade (Listen-Wache 3.5.4)
      const e = await S.sSet(KEY, ziel, { entfernen: [weg], grund: "U8-Bank Kaskade" }).then(() => null, (x) => x);
      expect(nachweis(e)).toBeNull();
      expect(ganz(KEY), "keine Blob-Schreibung").toEqual([]);
      expect((await zeile(KEY)).wert).toEqual(ziel);
      const zp = await zeilenParitaet(d.domaene);
      expect(zp.gut, JSON.stringify(zp.p)).toBe(true);
    });

    it("(d) Schalter AUS : der ganze Wert wie heute, kv_zeilen unberührt", async () => {
      await neu(d, false);
      const vorher = await admin("select teil, eintrag_id, version from public.kv_zeilen where schluessel = $1 order by 1, 2", [KEY]);
      G.protokoll.length = 0;
      await S.sSet(KEY, wert(d, { 1: { notiz: "AUS" } }));
      expect(ganz(KEY).length, "heute : der ganze Wert").toBeGreaterThan(0);
      expect((await zeile(KEY)).wert).toEqual(wert(d, { 1: { notiz: "AUS" } }));
      expect(await admin("select teil, eintrag_id, version from public.kv_zeilen where schluessel = $1 order by 1, 2", [KEY])).toEqual(vorher);
      const r = (await alsB("select public.kv_zeilen_setzen($1, '[{\"teil\":\"\",\"id\":\"x\",\"alt\":null,\"neu\":null}]'::jsonb) r", [KEY]))[0].r;
      expect(r.grund, "Server AUS").toBe("aus");
    });
  });
}

describe("U8 · (h) Tür fehlt am Server (RPC nicht da) : bei EIN fällt jede Domäne auf den heutigen Weg zurück", () => {
  // Mit KERN v2c grün : tuerFehlt → ZEILE_BLOB (Fehler 8 behoben).
  it("alle angemeldeten Domänen : kein Fehler, der ganze Wert wie heute, nichts verloren", async () => {
    const fehler = [];
    for (const d of U8_ANGEMELDET.filter((x) => !wartet(x))) {
      await neu(d, true);
      await admin("alter function public.kv_zeilen_setzen(text, jsonb, jsonb) rename to kv_zeilen_setzen_u8_weg");
      try {
        G.protokoll.length = 0;
        const e = await S.sSet(d.key, wert(d, { 1: { notiz: "ohne-tuer" } })).then(() => null, (x) => x);
        if (e) fehler.push(d.domaene + ": " + nachweis(e));
        else if (JSON.stringify((await zeile(d.key)).wert) !== JSON.stringify(wert(d, { 1: { notiz: "ohne-tuer" } }))) fehler.push(d.domaene + ": Wert");
      } finally {
        await admin("alter function public.kv_zeilen_setzen_u8_weg(text, jsonb, jsonb) rename to kv_zeilen_setzen");
      }
    }
    expect(fehler).toEqual([]);
  });
});

describe("U8 · Write-Skew (a) : Domänen mit Regeln über mehrere Einträge bleiben beim ganzen Wert", () => {
  it("genau diese", () => {
    expect([...U8_BLOB].sort()).toEqual(["fahrgemeinschaft_regeln", "planungsfaelle", "unterkunft_entscheidung_regeln", "unterkunft_regeln"]);
  });
  for (const d of U8_DOMAENEN.filter((x) => U8_BLOB.includes(x.domaene))) {
    it(`${d.domaene} : bei EIN der ganze Wert (CAS des Schlüssels), keine Tür`, async () => {
      await neu(d, true);
      G.protokoll.length = 0;
      await S.sSet(d.key, wert(d, { 1: { notiz: "blob" } }));
      expect(ganz(d.key).length).toBeGreaterThan(0);
      expect(G.protokoll.filter((p) => p.rpc === "kv_zeilen_setzen")).toEqual([]);
      expect((await zeile(d.key)).wert).toEqual(wert(d, { 1: { notiz: "blob" } }));
    });
  }
});

describe("U8 · Wartende Domänen (Entität nicht an `id`) : bei EIN heutiger Weg, nichts verloren", () => {
  it("die Liste der Wartenden ist genau diese (offen beim KERN)", () => {
    expect([...U8_WARTET_AUF_ID].sort()).toEqual(["bareme", "dokumentregister", "koordination.entscheidungAufschuebe",
      "rechnreg.rows", "sentinelle.konstate", "smart_bilanz.wochen"]);
  });
  for (const d of U8_DOMAENEN.filter(wartet)) {
    it(`(a') ${d.domaene} : B (Blob) ändert 1, A ändert 2 → Kollision wie heute benannt ODER zusammengeführt, nie still verloren`, async () => {
      await neu(d, true);
      expect(await bBlob(d.key, wert(d, { 1: { notiz: "B" } }))).toHaveLength(1);
      const e = await S.sSet(d.key, wert(d, { 2: { notiz: "A" } })).then(() => null, (x) => x);
      const w = JSON.stringify((await zeile(d.key)).wert);
      expect(w.includes("\"notiz\":\"B\""), "die Fassung von B steht").toBe(true);
      expect(!!(e && e.kollision) || w.includes("\"notiz\":\"A\""), nachweis(e)).toBe(true);
    });
  }
});

describe("U8 · (e) Geschäftsauslöser feuern nicht doppelt : weder Blob noch Tür schreibt eine Prozess-Tabelle", () => {
  const FAELLE = [["koordination", "todos", "trg_60_zuweisung"], ["notation", "stellungnahmen", "trg_60_stell_aktiv"], ["rechnungzuordnung", "rechnung_zuordnungen", "trg_45_erloes"]];
  for (const [domaene, tabelle, trg] of FAELLE) {
    it(`${domaene} → ${tabelle} (${trg}) unverändert`, async () => {
      const d = U8_DOMAENEN.find((x) => x.domaene === domaene);
      const zaehl = () => admin(`select count(*)::int n, coalesce(md5(string_agg(t::text, '|' order by t::text)), '') m from public.${tabelle} t`, []);
      const vorher = await zaehl();
      expect((await roh("select count(*)::int n from pg_trigger t join pg_class c on c.oid = t.tgrelid where c.relname = $1 and t.tgname = $2", [tabelle, trg]))[0].n).toBe(1);
      for (const an of [false, true]) {
        await neu(d, an);
        expect(nachweis(await S.sSet(d.key, wert(d, { 1: { notiz: "e-" + an } })).then(() => null, (x) => x))).toBeNull();
      }
      expect(await zaehl()).toEqual(vorher);
    });
  }
});

describe("U8 · (f) Anmeldung : Server (kv_zeilen_domaenen) = Client (u8Domaenen.js)", () => {
  it("genau die angemeldeten Domänen von U8, gleiche Spezifikation, Muster trifft nur den eigenen Schlüssel", async () => {
    const z = await admin("select domaene, muster, spec from public.kv_zeilen_domaenen where los = 'D8' order by domaene", []);
    expect(z.map((x) => x.domaene)).toEqual(U8_ANGEMELDET.map((d) => d.domaene).sort());
    for (const d of U8_ANGEMELDET) {
      const r = z.find((x) => x.domaene === d.domaene);
      expect(r.spec, d.domaene).toEqual(u8ServerSpec(d));
      expect((await roh("select (public.kv_zeilen_domaene($1)).domaene d", [d.key]))[0].d, d.key).toBe(d.domaene);
    }
    for (const k of ["state:akten", "state:material", "state:unterkunft_x", "state:bareme", "state:sentinelle", "state:dokumentregister"]) {
      const dom = (await roh("select (public.kv_zeilen_domaene($1)).domaene d", [k]))[0].d; expect(dom === null || !U8_ANGEMELDET.some((u) => u.domaene === dom), `${k} -> ${dom}`).toBe(true);   // andere Lose (U2 akten, U4 material) dürfen eigene Domänen anmelden; U8 darf diese Schlüssel nie greifen
    }
  });
  it("die Migrationen ändern keine Rechte", () => {
    for (const f of ["20261031530000_umzug_u8_kv_zeilen_domaenen.sql"]) {
      const mig = fs.readFileSync("supabase/migrations/" + f, "utf8").replace(/--.*$/gm, "");
      expect(mig, f).not.toMatch(/role_permissions|policy|grant|revoke|row level|create function|create or replace/i);
    }
  });
  it("main.jsx lädt die Anmeldung", () => {
    expect(fs.readFileSync("src/main.jsx", "utf8")).toMatch(/import "\.\/lib\/umzug\/u8Domaenen\.js";/);
  });
});

describe("U8 · (g) Grep : keine Schreibstelle von U8 schreibt am Haken (sSet → zeilenTuerSchreiben) vorbei", () => {
  const DIREKT = /window\.storage\.set\(|\.from\(\s*["']app_state["']\s*\)|rpc\(\s*["']app_state_(?:setzen|schreiben|eigen_schreiben)["']/;
  for (const datei of [...new Set(U8_DOMAENEN.flatMap((d) => d.schreibstellen))]) {
    it(datei, () => {
      const text = fs.readFileSync(datei, "utf8");
      expect(text).toMatch(/\bsSet\(|\bsSeriell\(|seriellesRepository\(/);
      expect(text.split("\n").filter((l) => DIREKT.test(l))).toEqual([]);
    });
  }
});
