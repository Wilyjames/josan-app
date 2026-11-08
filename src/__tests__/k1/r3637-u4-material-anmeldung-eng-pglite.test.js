// ============================================================
//  K1-BAU-U4E · Hotfix r363.7.1 — state:material : die Anmeldung am KERN
//  serverseitig auf die 4 Zeilen-Teile eingeengt (Auflage R27 A1, #43 6543933798).
//  Migration supabase/migrations/20261031560200_r3637_u4_material_anmeldung_eng.sql.
//
//  AUFBAU wie auf Prod : PGlite mit allen Migrationen BIS auf 560200, Schalter
//  schreib_zeile.material EIN, Rückfüllen, danach liegen Zeilen in kv_zeilen —
//  auch Zeilen der Regel-Teile (bewegungen über die Tür, inventar über den Blob).
//  DANN erst 560200. DATEN ERFUNDEN.
//
//  (1) die Anmeldung trägt genau die 4 Teile, die der Client als Zeile schreibt
//      (schreibZeile.js : MATERIAL_ZEILEN_TEILE minus MATERIAL_REGEL_TEILE).
//  (2) kv_zeilen_setzen mit `bewegungen` (und jedem anderen Regel-Teil) : 22023,
//      nichts geschrieben.
//  (3) die 4 Teile bleiben über die Tür schreibbar ; alte bewegungen bleiben im Wert.
//  (4) 560200 löscht und ändert KEINE vorhandene Zeile in kv_zeilen.
//  (5) der Blob-Weg (ganzer Wert, Schlüssel-CAS) läuft weiter ; Parität 0/0.
//  (6) Rechte unverändert (MA-Konto 42501/verweigert, anon ohne EXECUTE).
//  (7) zweiter Lauf von 560200 : dieselbe Spezifikation, keine Zeile weniger.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const U4E = "20261031560200_r3637_u4_material_anmeldung_eng.sql";
const MONA_U = "00000000-0000-4000-8000-0000a4e40001";
const BERTA_U = "00000000-0000-4000-8000-0000a4e40003";
const KEY = "state:material";
const TUER = "kv_zeilen_setzen";
const SCHALTER = "schreib_zeile.material";
const BS = "Musterstadt";
const REGEL = ["inventar", "bewegungen", "rueckgaben", "verbrauch", "nichtErhalten", "baustellenQr"];
const t = (x) => JSON.stringify(x);
const JETZT = Date.now();
const vor = (tage) => new Date(JETZT - tage * 86400000).toISOString();

let db;
let u4eDa = false;
let vorher = null;   // kv_zeilen vor 560200
const admin = async (text, p) => {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claims', '', false)");
  return (await db.query(text, p)).rows;
};
const als = async (sub, text, p) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return { rows: (await db.query(text, p)).rows, fehler: null }; }
  catch (e) { return { rows: null, fehler: { code: e.code, message: String(e.message || e) } }; }
  finally { await db.exec("reset role"); }
};
const zeile = async () => (await admin("select value, version from public.app_state where key = $1", [KEY]))[0];
const server = async () => JSON.parse((await zeile()).value);
const tuer = async (sub, aenderungen) => {
  const r = await als(sub, `select public.${TUER}($1, $2::jsonb) as a`, [KEY, t(aenderungen)]);
  return r.fehler ? { fehler: r.fehler } : r.rows[0].a;
};
const zeilenAlle = async () => admin(
  "select schluessel, teil, eintrag_id, domaene, daten::text as daten, version from public.kv_zeilen where domaene = 'material' order by teil, eintrag_id");

const START = () => ({
  inventar: [
    { id: "art-sh2", name: "Sh2 Schutzhaltscheibe", kategorie: "Signale", einheit: "Stück", bestand: 10, mindest: 2, preis: 40, standort: "Regal 1", notiz: null, createdAt: vor(60) },
    { id: "art-lampe", name: "Warnleuchte", kategorie: "Sicherung", einheit: "Stück", bestand: 1, mindest: 1, preis: 80, standort: "Regal 3", notiz: null, createdAt: vor(60) },
  ],
  bewegungen: [
    { id: "b-berta-sh2", artikelId: "art-sh2", typ: "ausgabe", menge: 4, baustelle: BS, wer: "Mona Lager", empfaenger: "Berta Muster", empfaengerId: "ma-berta", einheitNr: null, ts: vor(20) },
  ],
  rueckgaben: [], verbrauch: [], nichtErhalten: [],
  vorschlagEntscheidungen: { "art-sh2|nachbestellen": { status: "abgelehnt", wer: "Mona Lager", ts: vor(5) } },
  qrEinzelKategorien: {}, geloeschteStammdaten: [],
  baustellenQr: { musterstadt: { baustelle: BS, token: "bsqr-u4e-1", erzeugtAm: vor(2), alt: [] } },
  audit: [{ id: "a-1", aktion: "ausgabe_gebucht", zielId: "b-berta-sh2", wer: "Mona Lager", ts: vor(20) }],
});

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  u4eDa = fs.existsSync(path.join(MIG, U4E));
  for (const f of migrationsListe()) if (f !== U4E) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await admin("insert into auth.users (id, email) values ($1, 'mona@u4e.test'), ($2, 'berta@u4e.test')", [MONA_U, BERTA_U]);
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'mona@u4e.test', 'material', 'material')", [MONA_U]);
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'berta@u4e.test', 'mitarbeiter', 'mitarbeiter', 'ma-berta')", [BERTA_U]);
  await admin("insert into public.app_config (key, value) values ('kv_spiegel', '{\"material\":\"an\"}'::jsonb) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value");
  await admin("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 7) on conflict (key) do update set value = excluded.value, version = 7", [KEY, t(START())]);
  const { sqlFuer } = await import("../../../scripts/w4/lese-schalter.mjs");
  await admin(sqlFuer("schalten", "material", "dual"));
  await admin(sqlFuer("schalten", "material", "tables"));
  // WIE AUF PROD (EIN seit 21:42Z) : Schalter EIN, Rückfüllen, dann Schreibungen über die Tür UND über den Blob
  await admin("update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object($1::text, 'ein') where key = 'read_from'", [SCHALTER]);
  await admin("select public.kv_zeilen_rueckfuellen('material', true)");
  const b2 = { id: "b-prod-alt", artikelId: "art-sh2", typ: "ausgabe", menge: 1, baustelle: BS, wer: "Mona Lager", empfaenger: "Berta Muster", empfaengerId: "ma-berta", einheitNr: null, ts: vor(1) };
  const r0 = await tuer(MONA_U, [{ teil: "bewegungen", id: b2.id, alt: null, neu: t(b2) }]);
  if (!(r0 && r0.ok)) throw new Error(`Vorbereitung (Zeile vor 560200) : ${t(r0)}`);
  const w = await server();
  w.inventar = w.inventar.map((a) => (a.id === "art-sh2" ? { ...a, bestand: 9 } : a));
  await als(MONA_U, "update public.app_state set value = $1, version = version + 1 where key = $2", [t(w), KEY]);
  vorher = await zeilenAlle();
  if (u4eDa) await spielen(db, U4E);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("r363.7.1 U4E · material : Anmeldung am KERN eng (R27 A1)", () => {
  it("(0) vor 560200 liegen schon Zeilen der Regel-Teile in kv_zeilen (wie auf Prod)", () => {
    const teile = new Set(vorher.filter((z) => z.daten !== null).map((z) => z.teil));
    expect([...teile].filter((x) => REGEL.includes(x)).sort()).toEqual(["baustellenQr", "bewegungen", "inventar"]);
    expect(vorher.some((z) => z.teil === "bewegungen" && z.eintrag_id === "b-prod-alt")).toBe(true);
  });

  it("(1) die Anmeldung trägt genau die 4 Zeilen-Teile des Clients", async () => {
    expect(u4eDa, `Migration ${U4E} fehlt`).toBe(true);
    const spec = (await admin("select spec from public.kv_zeilen_domaenen where domaene = 'material'"))[0].spec;
    expect(spec).toEqual([
      { teil: "audit", pfad: ["audit"], form: "liste" },
      { teil: "vorschlagEntscheidungen", pfad: ["vorschlagEntscheidungen"], form: "objekt" },
      { teil: "qrEinzelKategorien", pfad: ["qrEinzelKategorien"], form: "objekt" },
      { teil: "geloeschteStammdaten", pfad: ["geloeschteStammdaten"], form: "wert" },
    ]);
    // gegen den Client nachgerechnet : MATERIAL_ZEILEN_TEILE minus MATERIAL_REGEL_TEILE (Quelltext, unverändert)
    const src = fs.readFileSync(new URL("../../modules/material/schreibZeile.js", import.meta.url), "utf8");
    const alle = [...src.match(/MATERIAL_ZEILEN_TEILE = Object\.freeze\(\[([\s\S]*?)\]\);/)[1].matchAll(/teil: "([^"]+)"/g)].map((m) => m[1]);
    const regel = [...src.match(/MATERIAL_REGEL_TEILE = Object\.freeze\(\[([^\]]*)\]\)/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    expect(regel.sort()).toEqual([...REGEL].sort());
    expect(spec.map((s) => s.teil)).toEqual(alle.filter((x) => !regel.includes(x)));
  });

  it("(2) kv_zeilen_setzen mit `bewegungen` und jedem Regel-Teil : 22023, nichts geschrieben", async () => {
    const z0 = await zeile();
    const s = await server();
    const b = { id: "b-direkt", artikelId: "art-lampe", typ: "ausgabe", menge: 1, baustelle: BS, wer: "Mona Lager", empfaenger: "Berta Muster", empfaengerId: "ma-berta", einheitNr: null, ts: vor(0) };
    const r = await tuer(MONA_U, [{ teil: "bewegungen", id: b.id, alt: null, neu: t(b) }]);
    expect(r && r.fehler && r.fehler.code, `bewegungen muss abgelehnt werden : ${t(r)}`).toBe("22023");
    const proTeil = {
      inventar: { id: "art-lampe", alt: s.inventar.find((a) => a.id === "art-lampe"), neu: t({ ...s.inventar.find((a) => a.id === "art-lampe"), bestand: 0 }) },
      rueckgaben: { id: "r-x", alt: null, neu: t({ id: "r-x", artikelId: "art-sh2", menge: 1 }) },
      verbrauch: { id: "v-x", alt: null, neu: t({ id: "v-x", artikelId: "art-sh2", menge: 1 }) },
      nichtErhalten: { id: "n-x", alt: null, neu: t({ id: "n-x", artikelId: "art-sh2" }) },
      baustellenQr: { id: "beispielhausen", alt: null, neu: t({ baustelle: "Beispielhausen", token: "bsqr-u4e-1", alt: [] }) },
    };
    for (const [teil, a] of Object.entries(proTeil)) {
      const ri = await tuer(MONA_U, [{ teil, ...a }]);
      expect(ri && ri.fehler && ri.fehler.code, `${teil} : ${t(ri)}`).toBe("22023");
    }
    // auch versteckt hinter einem erlaubten Teil : die ganze Geste fällt, nichts geschrieben
    const rm = await tuer(MONA_U, [{ teil: "audit", id: "a-versteckt", alt: null, neu: t({ id: "a-versteckt", aktion: "x", ts: vor(0) }) },
      { teil: "bewegungen", id: b.id, alt: null, neu: t(b) }]);
    expect(rm && rm.fehler && rm.fehler.code, t(rm)).toBe("22023");
    const z1 = await zeile();
    expect(z1.version).toBe(z0.version);
    expect(z1.value).toBe(z0.value);
  });

  it("(3) die 4 Teile bleiben über die Tür schreibbar ; alte Einträge der Regel-Teile bleiben im Wert", async () => {
    const z0 = await zeile();
    const s = await server();
    const r = await tuer(MONA_U, [
      { teil: "audit", id: "a-u4e-1", alt: null, neu: t({ id: "a-u4e-1", aktion: "qr_einzel_kategorie", wer: "Mona Lager", ts: vor(0) }) },
      { teil: "qrEinzelKategorien", id: "Signale", alt: null, neu: t(true) },
      { teil: "vorschlagEntscheidungen", id: "art-lampe|nachbestellen", alt: null, neu: t({ status: "angenommen", wer: "Mona Lager", ts: vor(0) }) },
      { teil: "geloeschteStammdaten", id: "", alt: s.geloeschteStammdaten, neu: t(["art-alt-1"]) },
    ]);
    expect(r && r.ok, t(r)).toBe(true);
    const n = await server();
    expect((await zeile()).version).toBe(z0.version + 1);
    expect(n.audit.map((a) => a.id)).toEqual(["a-1", "a-u4e-1"]);
    expect(n.qrEinzelKategorien).toEqual({ Signale: true });
    expect(n.vorschlagEntscheidungen["art-lampe|nachbestellen"].status).toBe("angenommen");
    expect(n.geloeschteStammdaten).toEqual(["art-alt-1"]);
    expect(n.bewegungen.map((b) => b.id)).toEqual(["b-berta-sh2", "b-prod-alt"]);
    expect(n.inventar).toEqual(s.inventar);
    expect(n.baustellenQr).toEqual(s.baustellenQr);
  });

  it("(4) 560200 löscht und ändert keine vorhandene Zeile in kv_zeilen", async () => {
    const nachher = await zeilenAlle();
    const schl = (z) => `${z.teil}|${z.eintrag_id}`;
    const nMap = new Map(nachher.map((z) => [schl(z), z]));
    for (const z of vorher) {
      expect(nMap.has(schl(z)), `Zeile ${schl(z)} fehlt`).toBe(true);
      if (REGEL.includes(z.teil)) expect(nMap.get(schl(z)), `Zeile ${schl(z)} geändert`).toEqual(z);
    }
    expect(nachher.length).toBeGreaterThanOrEqual(vorher.length);
  });

  it("(5) der Blob-Weg (ganzer Wert, Schlüssel-CAS) läuft weiter ; Parität der 4 Teile 0/0", async () => {
    const z0 = await zeile();
    const w = JSON.parse(z0.value);
    w.bewegungen = [...w.bewegungen, { id: "b-blob-1", artikelId: "art-lampe", typ: "ausgabe", menge: 1, baustelle: BS, wer: "Mona Lager", empfaenger: "Berta Muster", empfaengerId: "ma-berta", einheitNr: null, ts: vor(0) }];
    w.inventar = w.inventar.map((a) => (a.id === "art-lampe" ? { ...a, bestand: 0 } : a));
    w.audit = [...w.audit, { id: "a-blob-1", aktion: "ausgabe_gebucht", zielId: "b-blob-1", wer: "Mona Lager", ts: vor(0) }];
    const r = await als(MONA_U, "update public.app_state set value = $1, version = version + 1 where key = $2 and version = $3 returning version", [t(w), KEY, z0.version]);
    expect(r.fehler, t(r.fehler)).toBe(null);
    expect(r.rows.length).toBe(1);
    const n = await server();
    expect(n.bewegungen.map((b) => b.id)).toEqual(["b-berta-sh2", "b-prod-alt", "b-blob-1"]);
    const p = (await admin("select public.kv_zeilen_paritaet('material') as p"))[0].p;
    expect({ abweichend: p.abweichend, fehlen: p.fehlen_in_zeilen }, t(p)).toEqual({ abweichend: 0, fehlen: 0 });
    // die Spur der Regel-Teile bleibt stehen (nicht gelöscht), der Auslöser bucht dort nichts mehr
    const spur = await admin("select count(*)::int as n from public.kv_zeilen where domaene = 'material' and teil = 'bewegungen' and daten is not null");
    expect(spur[0].n).toBe(vorher.filter((z) => z.teil === "bewegungen" && z.daten !== null).length);
  });

  it("(6) Rechte unverändert : das MA-Konto schreibt über die Tür nichts ; anonym kein EXECUTE", async () => {
    const z0 = await zeile();
    const r = await tuer(BERTA_U, [{ teil: "audit", id: "a-berta", alt: null, neu: t({ id: "a-berta", aktion: "notiz", ts: vor(0) }) }]);
    const verweigert = (r && r.fehler && r.fehler.code === "42501") || (r && r.ok === false && r.grund === "verweigert");
    expect(verweigert, t(r)).toBe(true);
    expect((await zeile()).value).toBe(z0.value);
    const anon = await admin(`select has_function_privilege('anon', 'public.${TUER}(text, jsonb, jsonb)', 'execute') as x`);
    expect(anon[0].x).toBe(false);
    // die Anmeldung selbst bleibt für Konten unschreibbar (RLS ohne Policy) — niemand weitet sie am Client vorbei
    const dom = await als(MONA_U, "update public.kv_zeilen_domaenen set spec = '[]'::jsonb where domaene = 'material' returning 1");
    expect(dom.fehler !== null || dom.rows.length === 0, t(dom)).toBe(true);
    expect((await admin("select jsonb_array_length(spec) as n from public.kv_zeilen_domaenen where domaene = 'material'"))[0].n).toBe(u4eDa ? 4 : 10);
  });

  it("(7) zweiter Lauf von 560200 : dieselbe Spezifikation, keine Zeile weniger", async () => {
    expect(u4eDa).toBe(true);
    const s0 = (await admin("select spec, los from public.kv_zeilen_domaenen where domaene = 'material'"))[0];
    const n0 = (await zeilenAlle()).length;
    await spielen(db, U4E);
    const s1 = (await admin("select spec, los from public.kv_zeilen_domaenen where domaene = 'material'"))[0];
    expect(s1).toEqual(s0);
    expect((await zeilenAlle()).length).toBe(n0);
  });
});
