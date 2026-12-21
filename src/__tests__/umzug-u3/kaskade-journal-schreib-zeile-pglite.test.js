// ============================================================
//  K1-UMZUG-U3 (31.10.2026, Koordinator #43 6541726201, KERN 066f9191b
//  #43 6542012254) — DOMÄNE kaskade_journal (state:kaskade_journal) AM KERN :
//  Anmeldung `kv_zeilen_domaenen` (Migration 20261031163320) und
//  `zeilenDomaeneAnmelden` (lib/kaskade-journal.js, Ende), Schalter
//  read_from["schreib_zeile.kaskade_journal"] = "ein", Standard AUS.
//  Zwei Geräte, echte API der App (absichtSchreiben / zweigErledigt /
//  absichtSchliessen), RLS echt, alle Migrationen :
//   (a) zwei Kaskaden auf zwei Geräten gleichzeitig → alle Absichten und
//       Zweige bleiben, 0 Kollisionen, kein ganzer Wert ;
//   (b) dieselbe Absicht, zwei Zweige gleichzeitig → Konflikt erkannt,
//       nichts überschrieben ; neu gespielt → beide Zweige ;
//   (c) zwei Domänen gleichzeitig (kaskade_journal je Zeile, state:hinweise
//       ganz) → keine Wechselwirkung ;
//   (d) Schalter AUS → heutiger Weg, Text zeichengleich, keine Zeile ;
//   (e) Parität : kv_zeilen = KV-Kopie = Spiegel kaskade_kv_eintraege ;
//   (f) Rechte : die Tür urteilt wie die ganze Ersetzung ;
//   (g) Abnahme Deploy ① + doppelte id → heutiger Weg (nicht je Zeile).
//  Alle Daten erfunden.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { H, KONTO, q, alsKonto, aufbauen, abbauen, serverKarte, geraet, imGeraet, serverWert, serverZeile, nachklingen, kernRoh, messNeu, schlafen, zufall } from "./_zwei-geraete.js";
import { eintragAenderungenNachSpec } from "../../lib/kvEintraege.js";

vi.mock("../../supabase.js", async () => (await import("./_zwei-geraete.js")).supabaseMock());
vi.setConfig({ testTimeout: 600000, hookTimeout: 600000 });

const KK = "state:kaskade_journal", HK = "state:hinweise";
const MIG = "supabase/migrations/20261031163320_u3_kaskade_journal_zeile_anmelden.sql";
const EIN = { "schreib_zeile.kaskade_journal": "ein" };
const N = 5;
const laden = () => import("../../lib/kaskade-journal.js");
const lesen = [[KK, []]];

async function frisch(karte, wert = []) {
  H.mess = messNeu(); H.antworten.length = 0; H.netzAus = false;
  await q("update public.app_state set value = $2, version = version + 1 where key = $1", [KK, JSON.stringify(wert)]);
  await q("update public.app_state set value = '[]', version = version + 1 where key = $1", [HK]);
  try { await q("delete from public.kv_zeilen where schluessel in ($1, $2)", [KK, HK]); } catch { /* vorher : kein Kern */ }
  await serverKarte(karte);
}
// Eine Geste der App, bei Kollision neu gelesen und neu gespielt (wie die Wiederaufnahme)
async function nochmal(g, fn) {
  for (let v = 0; v < 6; v++) {
    try { return await fn(); }
    catch (e) { if (!e || !e.kollision) throw e; g.kollisionen++; g.letzterKonflikt = e.zeilenKonflikt || null; await g.S.sGet(KK, []); }
  }
  g.fehler.push("aufgegeben");
  return null;
}

beforeAll(async () => {
  H.familie = (k) => String(k) === KK;
  await aufbauen({ spiegel: { kaskaden: "an" } });
  await q("insert into public.app_state (key, value, version) values ($1, '[]', 1)", [KK]);
  await q("insert into public.app_state (key, value, version) values ($1, '[]', 1) on conflict (key) do nothing", [HK]);
});
afterAll(abbauen);

describe("K1-UMZUG-U3 · kaskade_journal · Zeile statt Blob (KERN)", () => {
  it("Anmeldung : neue Migration, eine Zeile in kv_zeilen_domaenen, kein Recht berührt", async () => {
    const sql = fs.readFileSync(path.join(process.cwd(), MIG), "utf8");
    const code = sql.split("\n").filter((z) => !/^\s*--/.test(z)).join("\n");
    expect(code).toContain("kv_zeilen_domaenen");
    expect(code).not.toMatch(/role_permissions|create policy|alter policy|grant |revoke |(insert into|update|delete from) public\.(app_config|app_state)\b/i);
    const d = await q("select muster, spec, los from public.kv_zeilen_domaenen where domaene = 'kaskade_journal'");
    expect(d).toEqual([{ muster: "^state:kaskade_journal$", spec: [{ teil: "", pfad: [], form: "liste" }], los: "U3" }]);
  });

  it("(a)+(e) EIN : zwei Kaskaden auf zwei Geräten gleichzeitig → 0 Kollisionen, 0 Verlust, Zeilen = KV = Spiegel", async () => {
    await frisch(EIN);
    const geraete = [await geraet(0, EIN, { laden, lesen }), await geraet(1, EIN, { laden, lesen })];
    await Promise.all(geraete.map((g) => imGeraet(g, async () => {
      for (let i = 0; i < N; i++) {
        await schlafen(zufall() * 12);
        const id = `loeschen:g${g.d}-b${i}`;
        await nochmal(g, () => g.M.absichtSchreiben({ id, art: "loeschen", ziele: [`g${g.d}-b${i}`], zweige: ["plan", "material"] }));
        await nochmal(g, () => g.M.zweigErledigt(id, "plan", { n: i }));
      }
    })));
    await nachklingen(geraete);
    const wert = await serverWert(KK);
    const r = { blob: H.mess.setFamilie, kollServer: H.mess.kollisionFamilie, kollGeste: geraete.reduce((n, g) => n + g.kollisionen, 0),
      ids: wert.length, fehler: geraete.flatMap((g) => g.fehler), rpc: H.mess.rpc };
    console.log("[U3-kaskade] (a) " + JSON.stringify(r));
    expect(r.fehler).toEqual([]);
    expect(r.blob, "kein Gerät schreibt den ganzen Wert").toBe(0);
    expect(r.kollServer).toBe(0);
    expect(r.kollGeste, "0 Kollisionen").toBe(0);
    for (const g of [0, 1]) for (let i = 0; i < N; i++) {
      const e = wert.find((x) => x.id === `loeschen:g${g}-b${i}`);
      expect(e, `g${g}-b${i}`).toBeTruthy();
      expect(e.offen).toBe(true);
      expect(Object.keys(e.erledigt)).toEqual(["plan"]);
    }
    expect(wert).toHaveLength(2 * N);
    // (e)
    const p = (await q("select public.kv_zeilen_paritaet('kaskade_journal') p"))[0].p;
    console.log("[U3-kaskade] (e) " + JSON.stringify(p));
    expect(p).toMatchObject({ kv_eintraege: 2 * N, gleich: 2 * N, abweichend: 0, fehlen_in_zeilen: 0, zeilen: 2 * N, schalter: true });
    const sp = (await q("select public.kv_lese_paritaet('kaskaden', false) p"))[0].p;
    expect(sp).toMatchObject({ abweichend: 0, unlesbar: 0 });
  });

  it("(b) EIN : dieselbe Absicht, zwei Zweige gleichzeitig → Konflikt erkannt, nichts überschrieben ; neu gespielt → beide", async () => {
    await frisch(EIN);
    const id = "loeschen:b-1";
    const A0 = await geraet(0, EIN, { laden, lesen });
    await imGeraet(A0, () => A0.M.absichtSchreiben({ id, art: "loeschen", ziele: ["b-1"], zweige: ["plan", "material"] }));
    const geraete = [await geraet(0, EIN, { laden, lesen }), await geraet(1, EIN, { laden, lesen })];
    const zweig = ["plan", "material"];
    // beide Geräte lesen DENSELBEN Stand, dann schreibt jedes seinen Zweig (wie zweigErledigt)
    const gelesen = await Promise.all(geraete.map((g) => imGeraet(g, () => g.S.sGet(KK, []))));
    const erg = await Promise.all(geraete.map((g) => imGeraet(g, async () => {
      const jetzt = new Date().toISOString();
      const neu = gelesen[g.d].map((e) => (e.id === id ? { ...e, erledigt: { ...e.erledigt, [zweig[g.d]]: { am: jetzt, ergebnis: null } } } : e));
      try { await g.S.sSet(KK, neu); return "ok"; }
      catch (e) { return e && e.kollision ? { kollision: e.zeilenKonflikt } : "fehler " + e.message; }
    })));
    console.log("[U3-kaskade] (b) " + JSON.stringify(erg));
    expect(erg.filter((x) => x === "ok")).toHaveLength(1);
    expect(erg.find((x) => x !== "ok")).toEqual({ kollision: { teil: "", id } });
    const sieger = erg.indexOf("ok");
    expect(Object.keys((await serverWert(KK))[0].erledigt), "der Zweig des Siegers bleibt").toEqual([zweig[sieger]]);
    expect(H.mess.setFamilie, "kein Rückfall auf den ganzen Wert").toBe(0);
    const g = geraete[1 - sieger];
    await imGeraet(g, () => nochmal(g, async () => { await g.S.sGet(KK, []); return g.M.zweigErledigt(id, zweig[g.d]); }));
    const e = (await serverWert(KK))[0];
    expect(Object.keys(e.erledigt).sort()).toEqual(["material", "plan"]);
    // die echte API auf beiden Geräten gleichzeitig (zweigGescheitert / zweigErledigt) : nach Neuspielen ist nichts verloren
    await Promise.all(geraete.map((h) => imGeraet(h, () => nochmal(h, async () => { await h.S.sGet(KK, []); return h.d ? h.M.zweigGescheitert(id, "plan", "Netz") : h.M.zweigErledigt(id, "material", { n: 2 }); }))));
    const e2 = (await serverWert(KK))[0];
    expect(e2.fehler.plan, "das Scheitern des einen bleibt").toBeTruthy();
    expect(e2.erledigt.material, "der Erfolg des anderen bleibt").toMatchObject({ ergebnis: { n: 2 } });
    expect(geraete.flatMap((h) => h.fehler)).toEqual([]);
    // schließen : eine Zeile, Version zählt weiter
    await imGeraet(g, () => nochmal(g, async () => { await g.S.sGet(KK, []); return g.M.zweigErledigt(id, "plan"); }));
    await imGeraet(g, () => nochmal(g, async () => { await g.S.sGet(KK, []); return g.M.absichtSchliessen(id); }));
    expect((await serverWert(KK))[0].offen).toBe(false);
    expect(Number((await q("select version from public.kv_zeilen where schluessel = $1 and eintrag_id = $2", [KK, id]))[0].version)).toBeGreaterThanOrEqual(3);
  });

  it("(c) EIN : zwei Domänen gleichzeitig (kaskade_journal je Zeile, state:hinweise ganz) → keine Wechselwirkung", async () => {
    await frisch(EIN);
    const [A, B] = [await geraet(0, EIN, { laden, lesen }), await geraet(1, EIN, { laden, lesen: [[HK, []]] })];
    await Promise.all([
      imGeraet(A, async () => { for (let i = 0; i < N; i++) { await schlafen(zufall() * 8); await nochmal(A, () => A.M.absichtSchreiben({ id: "c:" + i, art: "c", ziele: ["c" + i], zweige: ["x"] })); } }),
      imGeraet(B, async () => { for (let i = 0; i < N; i++) { await schlafen(zufall() * 8); await B.S.sSet(HK, Array.from({ length: i + 1 }, (_, k) => ({ id: "h" + k }))); } }),
    ]);
    expect((await serverWert(KK)).map((e) => e.id).sort()).toEqual(Array.from({ length: N }, (_, i) => "c:" + i).sort());
    expect(await serverWert(HK)).toHaveLength(N);
    expect(H.mess.setAndere[HK], "die andere Domäne schreibt wie heute").toBeGreaterThanOrEqual(N);
    expect(H.mess.setFamilie).toBe(0);
    expect((await q("select count(*)::int n from public.kv_zeilen where schluessel = $1", [HK]))[0].n).toBe(0);
  });

  it("(d) AUS (Standard) : die ganze Liste wie heute, Text zeichengleich, keine Zeile, der Server sagt « aus »", async () => {
    for (const karte of [{}, { "schreib_zeile.kaskade_journal": "aus" }, { "schreib_zeile.kaskaden": "ein" }]) {
      await frisch(karte);
      const A = await geraet(0, karte, { laden, lesen });
      await imGeraet(A, async () => {
        expect(A.Z ? A.Z.zeileSchreibenAn("kaskade_journal") : false).toBe(false);
        await A.M.absichtSchreiben({ id: "d:1", art: "d", ziele: ["d1"], zweige: ["x"] });
        await A.M.zweigErledigt("d:1", "x");
      });
      expect(H.mess.setFamilie, "der ganze Wert, wie heute").toBe(2);
      expect(H.antworten).toEqual([]);
      const lokal = await imGeraet(A, () => A.S.sGet(KK, []));
      expect((await serverZeile(KK)).value, "zeichengleich").toBe(JSON.stringify(lokal));
      expect((await q("select count(*)::int n from public.kv_zeilen where schluessel = $1", [KK]))[0].n).toBe(0);
      expect(await kernRoh(KONTO.A, KK, [{ id: "z", alt: null, neu: JSON.stringify({ id: "z" }) }])).toMatchObject({ ok: false, grund: "aus" });
    }
  });

  it("(h) Delta 2 (Deploy U3 @ 7a9136ea3, niedrig) : doppelte id im Wert → Blob-Rückfall, zwei Geräte, 0 Verlust, keine Zeile", async () => {
    const doppelt = [{ id: "x", offen: false, erledigt: {} }, { id: "x", offen: false, erledigt: {} }];
    await frisch(EIN, doppelt);
    const geraete = [await geraet(0, EIN, { laden, lesen }), await geraet(1, EIN, { laden, lesen })];
    await Promise.all(geraete.map((g) => imGeraet(g, () => nochmal(g, () => g.M.absichtSchreiben({ id: "h:" + g.d, art: "h", ziele: ["h" + g.d], zweige: ["y"] })))));
    await nachklingen(geraete);
    const wert = await serverWert(KK);
    console.log("[U3-kaskade] (h) " + JSON.stringify({ blob: H.mess.setFamilie, koll: H.mess.kollisionFamilie, rpc: H.mess.rpc, ids: wert.map((e) => e.id) }));
    expect(geraete.flatMap((g) => g.fehler)).toEqual([]);
    // Hotfix 02.11.2026 (archivEindeutig) : die Doppelten bleiben BEIDE, die ältere geschlossene trägt fortan `id@Zeit`
    expect(wert.map((e) => e.id).sort(), "beide neu, die Doppelten bleiben (eindeutig benannt)").toEqual(["h:0", "h:1", "x", "x@ohne-zeit"]);
    expect(wert.find((e) => e.id === "x@ohne-zeit"), "nichts verloren").toMatchObject({ archivVon: "x", offen: false });
    expect(H.mess.setFamilie, "die erste Geste : der ganze Wert (Rückfall, die Basis trägt die Doppelten)").toBeGreaterThanOrEqual(1);
    // Hotfix 02.11. : danach ist jede id eindeutig — die nächste Geste darf wieder als Zeile gehen
    expect(new Set(wert.map((e) => e.id)).size, "keine doppelte id mehr im Wert").toBe(wert.length);
    expect(H.antworten.filter((a) => a && a.ok).length, "höchstens die zweite Geste als Zeile").toBeLessThanOrEqual(1);
  });

  it("(i) Delta 2 : beschneiden — Gleichstand im Archiv mit EIN nach begonnenAm, nicht nach Position ; AUS wie heute", async () => {
    const liste = Array.from({ length: 22 }, (_, i) => ({ id: "i" + i, offen: false, beendetAm: "2026-10-31T09:00:00.000Z",
      begonnenAm: i < 2 ? `2026-10-31T08:0${i}:00.000Z` : new Date(Date.parse("2026-10-30T00:00:00.000Z") + i * 60000).toISOString() }));
    const weg = {};
    for (const [name, karte] of [["aus", {}], ["ein", EIN]]) {
      await frisch(karte);
      const A = await geraet(0, karte, { laden, lesen });
      const r = await imGeraet(A, () => A.M._beschneidenFuerBank(liste));
      const bleibt = new Set(r.map((e) => e.id));
      weg[name] = liste.filter((e) => !bleibt.has(e.id)).map((e) => e.id);
    }
    expect(weg.aus, "AUS : nach Position, wie heute").toEqual(["i0", "i1"]);
    expect(weg.ein, "EIN : die zwei ältesten nach begonnenAm").toEqual(["i2", "i3"]);
  });

  it("(f) Rechte : die Tür urteilt wie die ganze Ersetzung, je Konto", async () => {
    await frisch(EIN, [{ id: "f:1", offen: true, erledigt: {} }]);
    for (const sub of [KONTO.A, KONTO.MA]) {
      const vor = await serverZeile(KK);
      const ganz = await alsKonto(sub, "update public.app_state set value = value where key = $1 returning 1", [KK]).then((r) => r.length === 1, () => false);
      const r = await kernRoh(sub, KK, [{ id: "f:1", alt: { id: "f:1", offen: true, erledigt: {} }, neu: JSON.stringify({ id: "f:1", offen: false, erledigt: {} }) }]);
      expect(!!(r && r.ok), sub + " " + JSON.stringify(r)).toBe(ganz);
      if (!ganz) expect(await serverZeile(KK)).toEqual(vor);
      else await frisch(EIN, [{ id: "f:1", offen: true, erledigt: {} }]);
    }
  });

  it("(g) Abnahme Deploy ① : kein Schreibweg an der Tür vorbei ; doppelte id → heutiger Weg", () => {
    const src = path.join(process.cwd(), "src");
    const dateien = [];
    const lauf = (d) => { for (const n of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, n.name);
      if (n.isDirectory()) { if (n.name !== "__tests__" && n.name !== "diagnose") lauf(p); }
      else if (/\.(js|jsx|mjs)$/.test(n.name) && !/\.test\./.test(n.name)) dateien.push(p);
    } };
    lauf(src);
    const umgehen = [];
    for (const f of dateien) fs.readFileSync(f, "utf8").split("\n").forEach((zeile, i) => {
      if (!/state:kaskade_journal|KASKADE_JOURNAL_KEY/.test(zeile)) return;
      if (/setTeil|setMitEntfernen|eigenSchreiben|app_state_eigen_schreiben|window\.storage\.set|from\(["']app_state["']\)\.(update|upsert|insert)/.test(zeile))
        umgehen.push(path.relative(process.cwd(), f) + ":" + (i + 1));
    });
    expect(umgehen).toEqual([]);
    expect(fs.readFileSync(path.join(src, "lib", "kvEigen.js"), "utf8")).not.toContain('"state:kaskade_journal"');
    expect(fs.readFileSync(path.join(src, "lib", "kaskade-journal.js"), "utf8")).toMatch(/u3ZeilenAnmelden\(\{ domaene: "kaskade_journal"/);
    const spec = { domaene: "kaskade_journal", teile: [{ teil: "", pfad: null, form: "liste" }] };
    const doppelt = JSON.stringify([{ id: "x", offen: false }, { id: "x", offen: true }]);
    expect(eintragAenderungenNachSpec(spec, doppelt, JSON.stringify([{ id: "x", offen: false }, { id: "x", offen: false }]))).toBeNull();
  });
});
