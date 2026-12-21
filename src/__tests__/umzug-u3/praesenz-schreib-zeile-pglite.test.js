// ============================================================
//  K1-UMZUG-U3 (31.10.2026, Koordinator #43 6541726201, KERN 066f9191b
//  #43 6542012254) — DOMÄNE praesenz (plan:praesenz:<tag>) AM KERN :
//  Anmeldung `kv_zeilen_domaenen` (Migration 20261031163330), Anmeldung und
//  `praesenzSchreiben` in data/repositories/planung.js (Ende), Schalter
//  read_from["schreib_zeile.praesenz"] = "ein", Standard AUS.
//  Zwei Geräte, echte API (planungRepository.praesenzSetzen / praesenzVerlassen),
//  RLS echt, alle Migrationen :
//   (a) zwei Geräte setzen gleichzeitig ihre Pastille (Herzschlag) → beide
//       bleiben, 0 Kollisionen, kein ganzer Wert ;
//   (b) dieselbe Zeile → Konflikt erkannt ; Aufräumen TOLERANT : erneuert sich
//       eine abgelaufene fremde Sitzung genau jetzt, bleibt sie stehen, die
//       eigene Pastille sitzt trotzdem, nichts scheitert ;
//   (c) zwei Domänen gleichzeitig → keine Wechselwirkung ;
//   (d) Schalter AUS → heutiger Weg (eine Schreibung, Aufräumen inbegriffen),
//       Text zeichengleich, keine Zeile ;
//   (e) Parität : kv_zeilen = KV-Kopie = Spiegel plan_praesenz ;
//   (f) Rechte : die Tür urteilt wie die ganze Ersetzung ;
//   (g) Abnahme Deploy ① : kein Schreibweg an praesenzSchreiben vorbei.
//  Alle Daten erfunden.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { H, KONTO, q, alsKonto, aufbauen, abbauen, serverKarte, geraet, imGeraet, serverWert, serverZeile, kernRoh, messNeu, schlafen, zufall } from "./_zwei-geraete.js";

vi.mock("../../supabase.js", async () => (await import("./_zwei-geraete.js")).supabaseMock());
vi.setConfig({ testTimeout: 600000, hookTimeout: 600000 });

const TAG = "26.10-01.11.2026";
const PK = "plan:praesenz:" + TAG, HK = "state:hinweise";
const MIG = "supabase/migrations/20261031163330_u3_praesenz_zeile_anmelden.sql";
const EIN = { "schreib_zeile.praesenz": "ein" };
const N = 5;
const laden = () => import("../../data/repositories/planung.js");
const lesen = [[PK, {}]];
const ALT = { name: "Früher", kasten: "9|9", seit: "2026-10-26T06:00:00.000Z", bis: 1000 };   // längst abgelaufen
const sz = (g) => g.M.sitzungsKennung();
const repo = (g) => g.M.planungRepository;

async function frisch(karte, wert = {}) {
  H.mess = messNeu(); H.antworten.length = 0; H.netzAus = false; H.vorRpc = null;
  await q("update public.app_state set value = $2, version = version + 1 where key = $1", [PK, JSON.stringify(wert)]);
  await q("update public.app_state set value = '[]', version = version + 1 where key = $1", [HK]);
  try { await q("delete from public.kv_zeilen where schluessel in ($1, $2)", [PK, HK]); } catch { /* vorher : kein Kern */ }
  await serverKarte(karte);
}

beforeAll(async () => {
  H.familie = (k) => String(k) === PK;
  await aufbauen({ spiegel: { praesenz: "an" } });
  await q("insert into public.app_state (key, value, version) values ($1, '{}', 1)", [PK]);
  await q("insert into public.app_state (key, value, version) values ($1, '[]', 1) on conflict (key) do nothing", [HK]);
});
afterAll(abbauen);

describe("K1-UMZUG-U3 · praesenz · Zeile statt Blob (KERN)", () => {
  it("Anmeldung : neue Migration, eine Zeile in kv_zeilen_domaenen, kein Recht berührt", async () => {
    const sql = fs.readFileSync(path.join(process.cwd(), MIG), "utf8");
    const code = sql.split("\n").filter((z) => !/^\s*--/.test(z)).join("\n");
    expect(code).toContain("kv_zeilen_domaenen");
    expect(code).not.toMatch(/role_permissions|create policy|alter policy|grant |revoke |(insert into|update|delete from) public\.(app_config|app_state)\b/i);
    const d = await q("select muster, spec, los from public.kv_zeilen_domaenen where domaene = 'praesenz'");
    expect(d).toEqual([{ muster: "^plan:praesenz:.+$", spec: [{ teil: "", pfad: [], form: "objekt" }], los: "U3" }]);
    expect((await q("select (public.kv_zeilen_domaene('plan:praesenz:')).domaene d"))[0].d).toBeNull();
  });

  it("(a)+(e) EIN : zwei Geräte setzen gleichzeitig ihre Pastille → 0 Kollisionen, 0 Verlust, Zeilen = KV = Spiegel", async () => {
    await frisch(EIN);
    const geraete = [await geraet(0, EIN, { laden, lesen }), await geraet(1, EIN, { laden, lesen })];
    const erg = await Promise.all(geraete.map((g) => imGeraet(g, async () => {
      const r = [];
      for (let i = 0; i < N; i++) { await schlafen(zufall() * 12); r.push(await repo(g).praesenzSetzen(TAG, `${g.d}|${i}`)); }
      return r;
    })));
    const wert = await serverWert(PK);
    const rr = { blob: H.mess.setFamilie, kollServer: H.mess.kollisionFamilie, nicht: erg.flat().filter((x) => !x.gesetzt), rpc: H.mess.rpc };
    console.log("[U3-praesenz] (a) " + JSON.stringify(rr));
    expect(rr.nicht, "jede Pastille sitzt").toEqual([]);
    expect(rr.blob, "kein Gerät schreibt den ganzen Wert").toBe(0);
    expect(rr.kollServer).toBe(0);
    expect(Object.keys(wert).sort()).toEqual(geraete.map(sz).sort());
    for (const g of geraete) expect(wert[sz(g)].kasten).toBe(`${g.d}|${N - 1}`);
    // (e)
    const p = (await q("select public.kv_zeilen_paritaet('praesenz') p"))[0].p;
    expect(p).toMatchObject({ kv_eintraege: 2, gleich: 2, abweichend: 0, fehlen_in_zeilen: 0, schalter: true });
    const sp = (await q("select public.kv_lese_paritaet('praesenz', false) p"))[0].p;
    expect(sp).toMatchObject({ abweichend: 0, unlesbar: 0 });
    // verlassen : die eigene Zeile geht, die andere bleibt
    await imGeraet(geraete[0], () => repo(geraete[0]).praesenzVerlassen(TAG));
    expect(Object.keys(await serverWert(PK))).toEqual([sz(geraete[1])]);
  });

  it("(b) EIN : dieselbe Zeile → Konflikt ; Aufräumen tolerant : die gerade erneuerte fremde Sitzung bleibt, die eigene sitzt", async () => {
    await frisch(EIN, { "sz-alt": ALT });
    const A = await geraet(0, EIN, { laden, lesen }), B = await geraet(1, EIN, { laden, lesen });
    // genau zwischen A's eigener Zeile und A's Aufräumen erneuert sich die alte Sitzung (ein drittes Gerät)
    const frischAlt = { ...ALT, bis: Date.now() + 600000, kasten: "8|8" };
    H.vorRpc = async (args, n) => {
      if (n !== 2) return;
      H.vorRpc = null;
      expect(await kernRoh(KONTO.B, PK, [{ teil: "", id: "sz-alt", alt: ALT, neu: JSON.stringify(frischAlt) }])).toMatchObject({ ok: true });
    };
    const r = await imGeraet(A, () => repo(A).praesenzSetzen(TAG, "1|1"));
    expect(r, "die eigene Pastille sitzt, das Aufräumen scheitert nicht laut").toMatchObject({ gesetzt: true });
    const w = await serverWert(PK);
    expect(w["sz-alt"], "die erneuerte fremde Sitzung bleibt").toEqual(frischAlt);
    expect(w[sz(A)].kasten).toBe("1|1");
    expect(H.antworten.filter((x) => x && x.ok === false && x.grund === "konflikt"), "das Aufräumen traf den Konflikt").toHaveLength(1);
    expect(H.mess.setFamilie).toBe(0);
    // ohne Erneuerung : das Aufräumen entfernt die abgelaufene Sitzung
    await frisch(EIN, { "sz-alt": ALT });
    const A2 = await geraet(0, EIN, { laden, lesen });
    expect(await imGeraet(A2, () => repo(A2).praesenzSetzen(TAG, "2|2"))).toMatchObject({ gesetzt: true });
    expect(Object.keys(await serverWert(PK))).toEqual([sz(A2)]);
    // dieselbe Zeile auf zwei Geräten (gleicher Stand gelesen) : genau eine geht durch, die andere erfährt den Konflikt
    await frisch(EIN, { "sz-x": { name: "X", kasten: "0|0", seit: "2026-10-26T10:00:00.000Z", bis: 1893456000000 } });
    const geraete = [await geraet(0, EIN, { laden, lesen }), B];
    await imGeraet(B, () => B.S.sGet(PK, {}));
    const gelesen = await Promise.all(geraete.map((g) => imGeraet(g, () => g.S.sGet(PK, {}))));
    const erg = await Promise.all(geraete.map((g) => imGeraet(g, async () => {
      // FEHLER 100 (KERN v2h, v2c⑤) : die Basis ist die LESUNG selbst (ihr Knoten), wie in praesenzSchreiben — die Zeile wird in ihr gesetzt
      const w = gelesen[g.d]; w["sz-x"] = { ...w["sz-x"], kasten: g.d + "|9" };
      try { await g.S.sSet(PK, w); return "ok"; }
      catch (e) { return e && e.kollision ? { kollision: e.zeilenKonflikt } : "fehler " + e.message; }
    })));
    expect(erg.filter((x) => x === "ok")).toHaveLength(1);
    expect(erg.find((x) => x !== "ok")).toEqual({ kollision: { teil: "", id: "sz-x" } });
    expect((await serverWert(PK))["sz-x"].kasten).toBe(erg.indexOf("ok") + "|9");
    expect(H.mess.setFamilie, "über die Tür, kein ganzer Wert").toBe(0);
    // Gegenprobe (Verhalten KERN v2c⑤ / Deploy c1b) : eine flache Kopie, deren EINZIGE Zeile neu gebaut ist, trägt keinen gelesenen
    // Knoten → ganzer Wert mit CAS des Schlüssels : genau einer geht durch, der andere erfährt die Kollision, nichts geht verloren
    await frisch(EIN, { "sz-x": { name: "X", kasten: "0|0", seit: "2026-10-26T10:00:00.000Z", bis: 1893456000000 } });
    const kopie = [await geraet(0, EIN, { laden, lesen }), await geraet(1, EIN, { laden, lesen })];
    const gelesen2 = await Promise.all(kopie.map((g) => imGeraet(g, () => g.S.sGet(PK, {}))));
    const erg2 = await Promise.all(kopie.map((g) => imGeraet(g, async () => {
      try { await g.S.sSet(PK, { ...gelesen2[g.d], "sz-x": { ...gelesen2[g.d]["sz-x"], kasten: g.d + "|7" } }); return "ok"; }
      catch (e) { return e && e.kollision ? { kollision: true, zeile: e.zeilenKonflikt || null, schluessel: String(e.message).includes(PK) } : "fehler " + e.message; }
    })));
    expect(erg2.filter((x) => x === "ok")).toHaveLength(1);
    expect(erg2.find((x) => x !== "ok")).toEqual({ kollision: true, zeile: null, schluessel: true });
    expect((await serverWert(PK))["sz-x"].kasten).toBe(erg2.indexOf("ok") + "|7");
    expect({ blob: H.mess.setFamilie, koll: H.mess.kollisionFamilie, rpc: H.mess.rpc }).toEqual({ blob: 2, koll: 1, rpc: 0 });
  });

  it("(c) EIN : zwei Domänen gleichzeitig (praesenz je Zeile, state:hinweise ganz) → keine Wechselwirkung", async () => {
    await frisch(EIN);
    const [A, B] = [await geraet(0, EIN, { laden, lesen }), await geraet(1, EIN, { laden, lesen: [[HK, []]] })];
    await Promise.all([
      imGeraet(A, async () => { for (let i = 0; i < N; i++) { await schlafen(zufall() * 8); await repo(A).praesenzSetzen(TAG, "c|" + i); } }),
      imGeraet(B, async () => { for (let i = 0; i < N; i++) { await schlafen(zufall() * 8); await B.S.sSet(HK, Array.from({ length: i + 1 }, (_, k) => ({ id: "h" + k }))); } }),
    ]);
    expect((await serverWert(PK))[sz(A)].kasten).toBe("c|" + (N - 1));
    expect(await serverWert(HK)).toHaveLength(N);
    expect(H.mess.setFamilie).toBe(0);
    expect((await q("select count(*)::int n from public.kv_zeilen where schluessel = $1", [HK]))[0].n).toBe(0);
  });

  it("(d) AUS (Standard) : eine Schreibung wie heute (Aufräumen inbegriffen), Text zeichengleich, keine Zeile", async () => {
    for (const karte of [{}, { "schreib_zeile.praesenz": "aus" }, { "praesenz:cas": "eintrag" }]) {
      await frisch(karte, { "sz-alt": ALT });
      const A = await geraet(0, karte, { laden, lesen });
      const r = await imGeraet(A, () => repo(A).praesenzSetzen(TAG, "3|3"));
      expect(r).toMatchObject({ gesetzt: true });
      expect(H.mess.setFamilie, "der ganze Wert, einmal, wie heute").toBe(1);
      expect(H.antworten).toEqual([]);
      const w = await serverWert(PK);
      expect(Object.keys(w), "die abgelaufene Sitzung ist im selben Zug weg").toEqual([sz(A)]);
      const lokal = await imGeraet(A, () => A.S.sGet(PK, {}));
      expect((await serverZeile(PK)).value, "zeichengleich").toBe(JSON.stringify(lokal));
      expect((await q("select count(*)::int n from public.kv_zeilen where schluessel = $1", [PK]))[0].n).toBe(0);
      expect(await kernRoh(KONTO.A, PK, [{ teil: "", id: "z", alt: null, neu: "{}" }])).toMatchObject({ ok: false, grund: "aus" });
    }
  });

  it("(h) Befund 2 (Deploy U3 @ 7a9136ea3) : EIN offline → die Pastille geht NICHT in die Warteschlange (flüchtig) ; Netz zurück → sie sitzt", async () => {
    await frisch(EIN);
    const A = await geraet(0, EIN, { laden, lesen });
    H.netzAus = true;
    const r = await imGeraet(A, () => repo(A).praesenzSetzen(TAG, "4|4"));
    const warten = await imGeraet(A, () => A.S.ausstehendeSchreibungen().map((x) => x.key));
    H.netzAus = false;
    expect(r, "offline : nicht gesetzt, kein Fehler nach oben").toMatchObject({ gesetzt: false });
    expect(warten.filter((k) => k.startsWith("plan:praesenz:")), "nichts wartet").toEqual([]);
    await imGeraet(A, () => A.S.ausstandSenden());
    expect(await serverWert(PK), "kein Nachsenden einer alten Pastille").toEqual({});
    const r2 = await imGeraet(A, () => repo(A).praesenzSetzen(TAG, "4|4"));
    expect(r2).toMatchObject({ gesetzt: true });
    expect((await serverWert(PK))[sz(A)].kasten).toBe("4|4");
    expect(H.mess.setFamilie).toBe(0);
  });

  it("(h2) Befund 2 : eine früher (AUS, offline) wartende Pastille wird mit EIN verworfen, nicht als Kollision gehalten — auch nach Neuladen", async () => {
    await frisch({});
    const A = await geraet(0, {}, { laden, lesen });
    H.netzAus = true;
    await imGeraet(A, () => repo(A).praesenzSetzen(TAG, "5|5"));
    H.netzAus = false;
    const vorher = await imGeraet(A, () => A.S.ausstehendeSchreibungen().map((x) => x.key));
    expect(vorher, "AUS : wie heute, sie wartet").toContain(PK);
    await serverKarte(EIN);
    const A2 = await geraet(0, EIN, { laden });   // Neuladen : dasselbe Gerät, dieselbe Ablage
    for (const [k, v] of A.ctx.ls) A2.ctx.ls.set(k, v);
    H.mess = messNeu();
    await imGeraet(A2, () => A2.S.ausstandSenden());
    const nachher = await imGeraet(A2, () => A2.S.ausstehendeSchreibungen());
    expect(nachher.filter((x) => x.key === PK), "verworfen, nicht gehalten").toEqual([]);
    expect(H.mess.setFamilie, "kein ganzer Wert nachgesendet").toBe(0);
    expect(await serverWert(PK), "die alte Pastille kommt nicht an").toEqual({});
  });

  it("(f) Rechte : die Tür urteilt wie die ganze Ersetzung, je Konto", async () => {
    const X = { name: "X", kasten: "0|0", seit: "2026-10-26T10:00:00.000Z", bis: 1893456000000 };
    for (const sub of [KONTO.A, KONTO.MA]) {
      await frisch(EIN, { "sz-x": X });
      const vor = await serverZeile(PK);
      const ganz = await alsKonto(sub, "update public.app_state set value = value where key = $1 returning 1", [PK]).then((r) => r.length === 1, () => false);
      const r = await kernRoh(sub, PK, [{ teil: "", id: "sz-x", alt: X, neu: JSON.stringify({ ...X, kasten: "1|1" }) }]);
      expect(!!(r && r.ok), sub + " " + JSON.stringify(r)).toBe(ganz);
      if (!ganz) expect(await serverZeile(PK)).toEqual(vor);
    }
  });

  it("(g) Abnahme Deploy ① : kein Schreibweg auf plan:praesenz:* an praesenzSchreiben vorbei", () => {
    const src = path.join(process.cwd(), "src");
    const dateien = [];
    const lauf = (d) => { for (const n of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, n.name);
      if (n.isDirectory()) { if (n.name !== "__tests__" && n.name !== "diagnose") lauf(p); }
      else if (/\.(js|jsx|mjs)$/.test(n.name) && !/\.test\./.test(n.name)) dateien.push(p);
    } };
    lauf(src);
    const treffer = [];
    for (const f of dateien) fs.readFileSync(f, "utf8").split("\n").forEach((zeile, i) => {
      if (/sSet\(\s*praesenzKey|sSet\(\s*["'`]plan:praesenz|setTeil\([^)]*praesenz|window\.storage\.set\([^)]*praesenz/.test(zeile)) treffer.push(path.relative(process.cwd(), f) + ":" + (i + 1));
    });
    const pl = fs.readFileSync(path.join(src, "data", "repositories", "planung.js"), "utf8").split("\n");
    const helfer = pl.findIndex((z) => /^async function praesenzSchreiben/.test(z)) + 1;
    expect(helfer).toBeGreaterThan(0);
    expect(treffer.every((t) => t.startsWith("src/data/repositories/planung.js:") && Number(t.split(":")[1]) > helfer), JSON.stringify(treffer)).toBe(true);
    expect(treffer.length).toBe(3);
    expect(pl.join("\n")).toMatch(/u3ZeilenAnmelden\(\{ domaene: "praesenz"/);
  });
});
