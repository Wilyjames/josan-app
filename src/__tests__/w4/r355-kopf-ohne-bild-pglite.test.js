// ============================================================
//  R3.5.5 · EXT-27 · H5 (28.10.2026) — 20261030350100 : DER KOPF TRÄGT DEN
//  STRICH DER UNTERSCHRIFT NICHT MEHR (Koordinator #35 6479267503 / 6479296747).
//  Welt der boot-bank (alle Migrationen, 16 Konten) ; state:dokumente = der
//  Katalog, den der Demo-Plan entstehen lässt, mit Unterschriften (PNG als
//  data URL, ERFUNDEN), Korrekturen, Freigaben, Archiv, Randfällen.
//   ① Server = Client : dokument_kopf_aus(d) = dokumentKopf(d), Fiche für
//     Fiche ; kein Kopf trägt einen Strich (nur KOPF_BILD) ;
//   ② 16 Rollen : dokumente_koepfe_stand_lesen / dokumente_koepfe_lesen =
//     die Köpfe des Clients (oder NULL, wenn die Rolle die Zeile nicht liest) ;
//   ③ jeder Kopf-Leser sagt dasselbe auf dem ganzen Katalog wie auf den
//     gekürzten Köpfen : postfachRechnen (jede Woche, alle), lnMenueQuellen,
//     inhaltGesperrt, offenePflicht, die Unterschriften ohne Bild,
//     nachfuehrenLetzte (jede Kette) ;
//   ④ alte Regel (der Rückweg aus dem Kopf der Migration) → Migration
//     erneut : state:dokumente bytegleich, n / pflicht / ids / eindeutig
//     unverändert, die Liste unterscheidet sich NUR im Bild ; zweimal
//     gespielt = einmal (wiederholbar) ; und der Kopf wird leichter.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { Buffer } from "node:buffer";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const { MEM, setDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../lib/roles.js");
const { dokumentAblage, DOKUMENTE_KEY, nachfuehrenLetzte } = await import("../../lib/dokument/ablage.js");
const { planFolgen } = await import("../../lib/dokument/planFolger.js");
const { normDokument, inhaltGesperrt, offenePflicht } = await import("../../lib/dokument/objekt.js");
const { dokumentKopf, KOPF_BILD } = await import("../../lib/dokument/koepfe.js");
const { postfachRechnen } = await import("../../modules/ln/postfachLage.js");
const { lnMenueQuellen } = await import("../../modules/ln/menueQuellen.js");
const { demoData } = await import("../../lib/demoData.js");

const MIG = path.resolve(import.meta.dirname, "../../../supabase/migrations/20261030350100_ext27_dokument_kopf_ohne_bild.sql");
const data = demoData();
let db; let roh; let voll; let koepfe;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const j = (x) => JSON.parse(JSON.stringify(x));
// ein erfundener „Strich“ : n Bytes, deterministisch
const strich = (n, s) => "data:image/png;base64," + Buffer.from(Array.from({ length: n }, (_, i) => (i * 31 + s * 7) % 256)).toString("base64");
const sig = (i, zone) => ({ zone, name: "Anna Muster " + (i % 3), maId: "ma-" + (i % 4), zeit: "2026-10-27T10:0" + (i % 10) + ":00Z", bild: strich(4000 + (i % 5) * 900, i), geraet: "tablet", von: "lnb" });
const ohneBild = (d) => (d ? d.unterschriften.map((u) => { const r = { ...u }; delete r.bild; return r; }) : null);

beforeAll(async () => {
  ({ db } = await weltBauen());
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur({ name: "Test master", drole: "master" });
  await planFolgen(data, { ablage: dokumentAblage, von: "Test" });
  const basis = Array.isArray(MEM[DOKUMENTE_KEY]) ? MEM[DOKUMENTE_KEY] : JSON.parse(MEM[DOKUMENTE_KEY]);
  expect(basis.length).toBeGreaterThan(5);
  const mehr = basis.map((d, i) => {
    const x = j(d);
    x.felder = { ...(x.felder || {}), anr: { wert: "A-" + (i % 4) }, lnNr: { wert: "LN-" + i }, baustelle: { wert: "BS " + (i % 5) }, kunde: { wert: "K" } };
    if (i % 4 === 1) { x.unterschriften = [sig(i, "sakra"), ...(i % 8 === 1 ? [sig(i + 1, "kunde")] : [])]; x.zustand = "unterschrieben"; }
    if (i % 4 === 2) x.entscheidungen = [{ art: "korrektur_angefordert", anfrageArt: "feld", grund: "Menge falsch", version: x.version || 1, von: "Karl Kunde", am: "2026-10-26T09:00:00Z", zellen: [{ tabelle: "blatt1", zeile: 0, spalte: "menge" }] }];
    if (i % 4 === 3) x.zuErgaenzen = [{ feld: "x", label: "X", pflicht: true, grund: "" }];
    if (i % 7 === 4) x.zustand = "archiviert";
    return x;
  });
  // Randfälle : Bild ohne data:image (fällt in normDokument ohnehin), mit Leerraum davor, keine Zeichenkette ;
  // unterschriften keine Liste ; Einträge null / Liste ; eine Unterschrift ohne Zeit.
  const rand = [
    { ...j(mehr[0]), id: "rand-1", unterschriften: [{ ...sig(1, "a"), bild: "http://x/y.png" }, { ...sig(2, "b"), bild: "  " + strich(300, 2) }, { ...sig(3, "c"), bild: 7 }, null, [1], "x"] },
    { ...j(mehr[0]), id: "rand-2", unterschriften: "frei" },
    { ...j(mehr[0]), id: "rand-3", unterschriften: [{ ...sig(4, "d"), zeit: "" }] },
    { id: "rand-4", unterschriften: [sig(5, "e")] },
    null, "fiche", 7,
  ];
  roh = [...mehr, ...rand];
  MEM[DOKUMENTE_KEY] = roh;
  voll = await dokumentAblage.liste();
  koepfe = voll.map((d) => normDokument(dokumentKopf(d))).filter(Boolean);
  await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)");
  await q("update public.app_state set value = $1, version = version + 1 where key = 'state:dokumente'", [JSON.stringify(roh)]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("R3.5.5 · H5 : der Kopf ohne den Strich", () => {
  it("die Welt trägt Unterschriften, und sie zählen", () => {
    expect(KONTEN).toHaveLength(16);
    const n = voll.filter((d) => d.unterschriften.length).length;
    expect(n, "Fiches mit Unterschrift").toBeGreaterThan(2);
    expect(voll.filter((d) => offenePflicht(d).length).length, "offene Pflicht").toBeGreaterThan(0);
  });

  it("① Server = Client, Fiche für Fiche ; kein Kopf trägt einen Strich", async () => {
    for (const d of roh) {
      const [r] = await q("select public.dokument_kopf_aus($1::jsonb) r", [JSON.stringify(d)]);
      expect(r.r, d && d.id).toEqual(j(dokumentKopf(d)));
    }
    expect(KOPF_BILD).toMatch(/^data:image\//);
    for (const k of roh.map(dokumentKopf)) {
      for (const u of (k && Array.isArray(k.unterschriften) ? k.unterschriften : [])) {
        if (u && typeof u === "object" && typeof u.bild === "string" && u.bild.startsWith("data:image/")) expect(u.bild).toBe(KOPF_BILD);
      }
    }
    // Whitelist : alles andere bleibt (Randfälle wörtlich)
    const r1 = dokumentKopf(roh.find((d) => d && d.id === "rand-1"));
    expect(r1.unterschriften.slice(2)).toEqual([{ ...sig(3, "c"), bild: 7 }, null, [1], "x"]);
    expect(r1.unterschriften[0].bild).toBe("http://x/y.png");
    expect(r1.unterschriften[1].bild.startsWith("  data:image/")).toBe(true);
    expect(dokumentKopf(roh.find((d) => d && d.id === "rand-2")).unterschriften).toBe("frei");
  });

  for (const k of KONTEN) {
    it(`② ${k.drole} : die Köpfe des Servers = die des Clients (oder NULL)`, async () => {
      const zeile = await als(k.id, () => q("select value from public.app_state where key = 'state:dokumente'"));
      const s = await als(k.id, () => q("select public.dokumente_koepfe_stand_lesen() s, public.dokumente_koepfe_lesen() l"));
      if (!zeile.length) { expect(s[0].s).toBeNull(); expect(s[0].l).toBeNull(); return; }
      const erwartet = j(JSON.parse(zeile[0].value).map(dokumentKopf));
      expect(s[0].s.liste).toEqual(erwartet);
      expect(s[0].l.liste).toEqual(erwartet);
      expect(s[0].s.n).toBeGreaterThan(0);   // n / pflicht unverändert : ④
      expect(JSON.stringify(s[0].s.liste)).not.toMatch(/"data:image\/png/);   // nur der Randfall mit Leerraum davor bleibt wörtlich
    }, 120000);
  }

  it("③ jeder Kopf-Leser : ganzer Katalog = gekürzte Köpfe", () => {
    const fenster = [data.weeks, ...data.weeks.map((w) => [w])];
    for (const weeks of fenster) {
      const a = postfachRechnen({ dokumente: voll, lnState: {}, weeks, stand: null, zeiger: [] });
      const b = postfachRechnen({ dokumente: koepfe, lnState: {}, weeks, stand: null, zeiger: [] });
      expect(j(b.quellen)).toEqual(j(a.quellen));
    }
    const pa = postfachRechnen({ dokumente: voll, lnState: {}, weeks: data.weeks, stand: null, zeiger: [] }).quellen;
    const pb = postfachRechnen({ dokumente: koepfe, lnState: {}, weeks: data.weeks, stand: null, zeiger: [] }).quellen;
    expect(j(lnMenueQuellen({ postfach: pb, dokumente: koepfe, lnState: {}, schwelle: 2 }))).toEqual(j(lnMenueQuellen({ postfach: pa, dokumente: voll, lnState: {}, schwelle: 2 })));
    expect(koepfe.map((d) => d.id)).toEqual(voll.map((d) => d.id));
    for (let i = 0; i < voll.length; i++) {
      expect(inhaltGesperrt(koepfe[i]), voll[i].id).toBe(inhaltGesperrt(voll[i]));
      expect(offenePflicht(koepfe[i])).toEqual(offenePflicht(voll[i]));
      expect(ohneBild(koepfe[i])).toEqual(ohneBild(voll[i]));
    }
    const ketten = new Map();
    for (const d of voll) ketten.set(JSON.stringify([d.vorlage, d.akte, d.anr, d.baustelle, d.zeitraum]), { vorlage: d.vorlage, akte: d.akte, anr: d.anr, baustelle: d.baustelle, zeitraum: d.zeitraum });
    expect(ketten.size).toBeGreaterThan(1);
    for (const a of ketten.values()) expect((nachfuehrenLetzte(koepfe, a) || {}).id).toBe((nachfuehrenLetzte(voll, a) || {}).id);
  });

  it("④ alte Regel → Migration : state:dokumente bytegleich, n/pflicht/ids gleich, nur das Bild anders ; wiederholbar ; leichter", async () => {
    const sql = fs.readFileSync(MIG, "utf8");
    const rueck = sql.split("\n").filter((z) => /^-- {3}/.test(z)).map((z) => z.slice(5)).join("\n").replace(/\$f\$/g, "$$$$");
    expect(rueck).toMatch(/create or replace function public\.dokument_kopf_aus/);
    const stand = async () => (await q("select liste, n, pflicht, ids, eindeutig, gueltig, octet_length(liste::text) o from public.dokumente_kopf_stand where key = 'state:dokumente'"))[0];
    const wert = async () => (await q("select value, version from public.app_state where key = 'state:dokumente'"))[0];
    const neu0 = await stand();
    await db.exec(rueck);
    await q("select public.dokumente_kopf_stand_setzen(a.key, a.value, a.version, a.updated_at) from public.app_state a where a.key = 'state:dokumente'");
    const w0 = await wert(); const alt = await stand();
    expect(JSON.stringify(alt.liste)).toMatch(/data:image\/png/);
    await db.exec(sql);
    const w1 = await wert(); const neu = await stand();
    await db.exec(sql);
    const neu2 = await stand(); const w2 = await wert();
    expect(w1.value).toBe(w0.value); expect(w2.value).toBe(w0.value); expect(w1.version).toBe(w0.version);
    for (const f of ["n", "pflicht", "ids", "eindeutig", "gueltig"]) { expect(neu[f], f).toEqual(alt[f]); expect(neu2[f], f).toEqual(alt[f]); }
    expect(neu2.liste).toEqual(neu.liste); expect(neu.liste).toEqual(neu0.liste);
    expect(neu.liste).toEqual(j(JSON.parse(w0.value).map(dokumentKopf)));
    const ohne = (l) => j(l).map((d) => (d && typeof d === "object" && Array.isArray(d.unterschriften) ? { ...d, unterschriften: d.unterschriften.map((u) => (u && typeof u === "object" && !Array.isArray(u) ? { ...u, bild: typeof u.bild === "string" && u.bild.startsWith("data:image/") ? "BILD" : u.bild } : u)) } : d));
    expect(ohne(neu.liste)).toEqual(ohne(alt.liste));
    expect(neu.o).toBeLessThan(alt.o);
    console.log(`H5 Kopf-Bytes : alt ${alt.o} o → neu ${neu.o} o (−${alt.o - neu.o} o, ${(100 * (alt.o - neu.o) / alt.o).toFixed(1)} % des Kopfes)`);
  }, 120000);
});
