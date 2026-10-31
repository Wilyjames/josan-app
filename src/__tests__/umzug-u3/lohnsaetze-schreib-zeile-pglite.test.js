// ============================================================
//  K1-UMZUG-U3 (31.10.2026, Koordinator #43 6541726201, KERN 066f9191b
//  #43 6542012254) — DOMÄNE lohnsaetze (state:lohnsaetze) AM KERN :
//  Anmeldung `kv_zeilen_domaenen` (Migration 20261031163310) und
//  `zeilenDomaeneAnmelden` (lib/lohnsaetze.js, Ende), Schalter
//  read_from["schreib_zeile.lohnsaetze"] = "ein", Standard AUS.
//  Zwei Geräte (zwei Modulgraphen, je ein Konto, RLS echt), alle Migrationen :
//   (a) verschiedene Personen gleichzeitig → beide bleiben, 0 Kollisionen,
//       kein ganzer Wert ;
//   (b) dieselbe Person → Konflikt erkannt (teil/id), nichts überschrieben ;
//   (c) zwei Domänen gleichzeitig (lohnsaetze je Zeile, dossiers ganz) →
//       keine Wechselwirkung ;
//   (d) Schalter AUS → heutiger Weg, Text zeichengleich, keine Zeile ;
//   (e) Parität : kv_zeilen = KV-Kopie = Spiegel lohnsatz_kv_eintraege ;
//   (f) Rechte : Mitarbeiter schreibt auch über die Tür nichts ;
//   (g) Abnahme Deploy ① : kein Schreibweg an der Tür vorbei.
//  Alle Daten erfunden.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { H, KONTO, q, alsKonto, aufbauen, abbauen, serverKarte, geraet, imGeraet, serverWert, serverZeile, nachklingen, geste, kernRoh, messNeu, schlafen, zufall } from "./_zwei-geraete.js";

vi.mock("../../supabase.js", async () => (await import("./_zwei-geraete.js")).supabaseMock());
vi.setConfig({ testTimeout: 600000, hookTimeout: 600000 });

const LK = "state:lohnsaetze", DK = "state:dossiers";
const MIG = "supabase/migrations/20261031163310_u3_lohnsaetze_zeile_anmelden.sql";
const EIN = { "schreib_zeile.lohnsaetze": "ein" };
const N = 6;   // Personen je Gerät
const W0 = () => ({
  loehne: Object.fromEntries(Array.from({ length: 2 * N }, (_, i) => ["m" + i, { std: 13 + i / 4 }])),
  funktionsZusaetze: { VA: 1 }, zuschlaege: { nacht: 25, sonntag: 50 }, vma: { lohnart: 900, satz: 14 },
});
const laden = () => import("../../lib/lohnsaetze.js");
const lesen = [[LK, null]];
const dos = (i, extra = {}) => ({ id: "do-" + i, nr: "D-" + i, faktId: "f-" + i, woche: "KW44", version: 1, stand: "offen", verlauf: [], ...extra });

async function frisch(karte, wert = W0()) {
  H.mess = messNeu(); H.antworten.length = 0; H.netzAus = false;
  await q("update public.app_state set value = $2, version = version + 1 where key = $1", [LK, JSON.stringify(wert)]);
  await q("update public.app_state set value = $2, version = version + 1 where key = $1", [DK, JSON.stringify([dos(1), dos(2)])]);
  try { await q("delete from public.kv_zeilen where schluessel in ($1, $2)", [LK, DK]); } catch { /* vorher : kein Kern */ }
  await serverKarte(karte);
}

beforeAll(async () => {
  H.familie = (k) => String(k) === LK;
  await aufbauen({ spiegel: { lohnsaetze: "an", dossiers: "an" } });
  await q("insert into public.app_state (key, value, version) values ($1, $2, 1)", [LK, JSON.stringify(W0())]);
  await q("insert into public.app_state (key, value, version) values ($1, $2, 1)", [DK, JSON.stringify([dos(1), dos(2)])]);
});
afterAll(abbauen);

describe("K1-UMZUG-U3 · lohnsaetze · Zeile statt Blob (KERN)", () => {
  it("Anmeldung : neue Migration, eine Zeile in kv_zeilen_domaenen, kein Recht berührt", async () => {
    const sql = fs.readFileSync(path.join(process.cwd(), MIG), "utf8");
    const code = sql.split("\n").filter((z) => !/^\s*--/.test(z)).join("\n");
    expect(code).toContain("kv_zeilen_domaenen");
    expect(code).not.toMatch(/role_permissions|create policy|alter policy|grant |revoke |(insert into|update|delete from) public\.(app_config|app_state)\b/i);
    const d = await q("select muster, spec, los from public.kv_zeilen_domaenen where domaene = 'lohnsaetze'");
    expect(d).toHaveLength(1);
    expect(d[0].muster).toBe("^state:lohnsaetze$");
    expect(d[0].los).toBe("U3");
    expect((await q("select (public.kv_zeilen_domaene('state:lohnsaetze')).domaene d"))[0].d).toBe("lohnsaetze");
    expect((await q("select (public.kv_zeilen_domaene('state:lohnsaetze_x')).domaene d"))[0].d).toBeNull();
  });

  it("(a)+(e) EIN : zwei Geräte, verschiedene Personen gleichzeitig → 0 Kollisionen, 0 Verlust, Zeilen = KV = Spiegel", async () => {
    await frisch(EIN);
    const geraete = [await geraet(0, EIN, { laden, lesen }), await geraet(1, EIN, { laden, lesen })];
    await Promise.all(geraete.map((g) => imGeraet(g, async () => {
      for (let i = 0; i < N; i++) {
        await schlafen(zufall() * 15);
        const id = "m" + (g.d * N + i);
        await geste(g, LK, null, (alt) => ({ ...alt, loehne: { ...alt.loehne, [id]: { std: 20 + g.d + i / 10 } } }));
      }
    })));
    await nachklingen(geraete);
    const wert = await serverWert(LK);
    const fehlt = geraete.flatMap((g) => Array.from({ length: N }, (_, i) => ["m" + (g.d * N + i), 20 + g.d + i / 10]))
      .filter(([id, std]) => !wert.loehne[id] || wert.loehne[id].std !== std).map(([id]) => id);
    const r = { blob: H.mess.setFamilie, kollServer: H.mess.kollisionFamilie, kollGeste: geraete.reduce((n, g) => n + g.kollisionen, 0),
      fehlt, fehler: geraete.flatMap((g) => g.fehler), rpc: H.mess.rpc };
    console.log("[U3-lohnsaetze] (a) " + JSON.stringify(r));
    expect(r.fehler).toEqual([]);
    expect(r.blob, "kein Gerät schreibt den ganzen Wert").toBe(0);
    expect(r.kollServer).toBe(0);
    expect(r.kollGeste, "0 Kollisionen").toBe(0);
    expect(r.fehlt, "0 Verlust").toEqual([]);
    expect(r.rpc).toBe(2 * N);
    expect(wert.vma).toEqual(W0().vma);
    // (e) Parität : Kern-Zeilen = KV-Kopie, und der Spiegel (Lesequelle) folgt
    expect((await q("select count(*)::int n from public.kv_zeilen where schluessel = $1", [LK]))[0].n).toBe(2 * N);
    const vorschau = (await q("select public.kv_zeilen_rueckfuellen('lohnsaetze', false) v"))[0].v;
    expect(vorschau).toMatchObject({ angewendet: false, bereits: 2 * N });
    await q("select public.kv_zeilen_rueckfuellen('lohnsaetze', true)");
    const p = (await q("select public.kv_zeilen_paritaet('lohnsaetze') p"))[0].p;
    console.log("[U3-lohnsaetze] (e) " + JSON.stringify(p));
    expect(p).toMatchObject({ abweichend: 0, fehlen_in_zeilen: 0, schalter: true });
    expect(p.gleich).toBe(p.kv_eintraege);
    const sp = (await q("select public.kv_lese_paritaet('lohnsaetze', false) p"))[0].p;
    expect(sp).toMatchObject({ abweichend: 0, unlesbar: 0 });
    const spiegel = await q("select eintrag_id, daten from public.lohnsatz_kv_eintraege where quelle = $1 and teil = 'loehne'", [LK]);
    expect(Object.fromEntries(spiegel.map((z) => [z.eintrag_id, z.daten]))).toEqual(wert.loehne);
  });

  it("(b) EIN : dieselbe Person auf zwei Geräten → Konflikt erkannt, nichts überschrieben", async () => {
    await frisch(EIN);
    const geraete = [await geraet(0, EIN, { laden, lesen }), await geraet(1, EIN, { laden, lesen })];
    const erg = await Promise.all(geraete.map((g) => imGeraet(g, async () => {
      const alt = await g.S.sGet(LK, null);
      try { await g.S.sSet(LK, { ...alt, loehne: { ...alt.loehne, m1: { std: 30 + g.d } } }); return "ok"; }
      catch (e) { return e && e.kollision ? { kollision: e.zeilenKonflikt } : "fehler " + e.message; }
    })));
    console.log("[U3-lohnsaetze] (b) " + JSON.stringify(erg));
    expect(erg.filter((x) => x === "ok")).toHaveLength(1);
    expect(erg.find((x) => x !== "ok")).toEqual({ kollision: { teil: "loehne", id: "m1" } });
    const sieger = erg.indexOf("ok");
    const w = await serverWert(LK);
    expect(w.loehne.m1, "der Stand des Siegers, nicht still überschrieben").toEqual({ std: 30 + sieger });
    expect(w.loehne.m2).toEqual(W0().loehne.m2);
    expect(H.mess.setFamilie, "kein Rückfall auf den ganzen Wert").toBe(0);
    // der Verlierer liest neu und spielt die Geste noch einmal : jetzt geht sie durch
    const g = geraete[1 - sieger];
    await imGeraet(g, () => geste(g, LK, null, (alt) => ({ ...alt, loehne: { ...alt.loehne, m1: { std: 40 } } })));
    expect((await serverWert(LK)).loehne.m1).toEqual({ std: 40 });
    expect(Number((await q("select version from public.kv_zeilen where schluessel = $1 and teil = 'loehne' and eintrag_id = 'm1'", [LK]))[0].version)).toBe(2);
    // Wert-Teil (vma) gleichzeitig : ebenso eine Zeile, ebenso CAS
    const alt = JSON.parse((await serverZeile(LK)).value).vma;
    expect(await kernRoh(KONTO.A, LK, [{ teil: "vma", alt, neu: JSON.stringify({ lohnart: 900, satz: 15 }) }])).toMatchObject({ ok: true });
    expect(await kernRoh(KONTO.B, LK, [{ teil: "vma", alt, neu: JSON.stringify({ lohnart: 900, satz: 16 }) }])).toMatchObject({ ok: false, grund: "konflikt", teil: "vma" });
    expect((await serverWert(LK)).vma).toEqual({ lohnart: 900, satz: 15 });
  });

  it("(c) EIN : zwei Domänen gleichzeitig (lohnsaetze je Zeile, dossiers ganz) → keine Wechselwirkung", async () => {
    await frisch(EIN);
    const [A, B] = [await geraet(0, EIN, { laden, lesen }), await geraet(1, EIN, { laden, lesen: [[DK, []]] })];
    await Promise.all([
      imGeraet(A, async () => { for (let i = 0; i < N; i++) { await schlafen(zufall() * 8); await geste(A, LK, null, (alt) => ({ ...alt, loehne: { ...alt.loehne, ["c" + i]: { std: 11 } } })); } }),
      imGeraet(B, async () => { for (let i = 0; i < N; i++) { await schlafen(zufall() * 8); await geste(B, DK, [], (alt) => [...alt.filter((x) => x.id !== "do-x" + i), dos("x" + i)]); } }),
    ]);
    const l = await serverWert(LK), d = await serverWert(DK);
    expect(Array.from({ length: N }, (_, i) => l.loehne["c" + i])).toEqual(Array(N).fill({ std: 11 }));
    expect(d.map((x) => x.id)).toEqual(["do-1", "do-2", ...Array.from({ length: N }, (_, i) => "do-x" + i)]);
    expect(H.mess.setAndere[DK], "die andere Domäne schreibt wie heute").toBeGreaterThanOrEqual(N);
    expect(H.mess.setFamilie).toBe(0);
    expect((await q("select count(*)::int n from public.kv_zeilen where schluessel = $1", [DK]))[0].n).toBe(0);
    expect((await q("select count(*)::int n from public.lohnsatz_kv_eintraege where quelle <> $1", [LK]))[0].n).toBe(0);
  });

  it("(d) AUS (Standard) : der ganze Wert wie heute, Text zeichengleich, keine Zeile, der Server sagt « aus »", async () => {
    for (const karte of [{}, { "schreib_zeile.lohnsaetze": "aus" }, { "schreib_zeile.lohnsaetze": "an" }, { "schreib_zeile.lohnsaetze": "EIN" }]) {
      await frisch(karte);
      const A = await geraet(0, karte, { laden, lesen });
      let neu;
      await imGeraet(A, async () => {
        expect(A.Z ? A.Z.zeileSchreibenAn("lohnsaetze") : false, JSON.stringify(karte)).toBe(false);
        const alt = await A.S.sGet(LK, null);
        neu = { ...alt, loehne: { ...alt.loehne, m3: { std: 14.9 } } };
        await A.S.sSet(LK, neu);
      });
      expect(H.mess.setFamilie, "der ganze Wert, wie heute").toBe(1);
      expect(H.antworten, "keine Zeilen-RPC").toEqual([]);
      expect((await serverZeile(LK)).value, "zeichengleich").toBe(JSON.stringify(neu));
      expect((await q("select count(*)::int n from public.kv_zeilen where schluessel = $1", [LK]))[0].n).toBe(0);
      const v = await serverZeile(LK);
      expect(await kernRoh(KONTO.A, LK, [{ teil: "loehne", id: "m1", alt: W0().loehne.m1, neu: "{}" }])).toMatchObject({ ok: false, grund: "aus" });
      expect((await serverZeile(LK)).version).toBe(v.version);
    }
  });

  it("(f) Rechte : wer state:lohnsaetze nicht ändern darf, ändert über die Tür auch nichts", async () => {
    await frisch(EIN);
    const vor = await serverZeile(LK);
    const r = await kernRoh(KONTO.MA, LK, [{ teil: "loehne", id: "m1", alt: W0().loehne.m1, neu: JSON.stringify({ std: 1 }) }]);
    expect(r.ok === true, JSON.stringify(r)).toBe(false);
    expect(await serverZeile(LK)).toEqual(vor);
    expect((await q("select count(*)::int n from public.kv_zeilen where schluessel = $1", [LK]))[0].n).toBe(0);
    // dasselbe Urteil wie die ganze Ersetzung durch dieses Konto
    const ganz = await alsKonto(KONTO.MA, "update public.app_state set value = value where key = $1 returning 1", [LK]).catch((e) => "refus:" + e.code);
    expect(ganz === "refus:42501" || (Array.isArray(ganz) && ganz.length === 0), JSON.stringify(ganz)).toBe(true);
  });

  it("(g) Abnahme Deploy ① : kein Schreibweg auf state:lohnsaetze an der Tür vorbei ; die App meldet die Domäne an", () => {
    const src = path.join(process.cwd(), "src");
    const dateien = [];
    const lauf = (d) => { for (const n of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, n.name);
      if (n.isDirectory()) { if (n.name !== "__tests__" && n.name !== "diagnose") lauf(p); }
      else if (/\.(js|jsx|mjs)$/.test(n.name) && !/\.test\./.test(n.name)) dateien.push(p);
    } };
    lauf(src);
    const umgehen = [];
    for (const f of dateien) {
      fs.readFileSync(f, "utf8").split("\n").forEach((zeile, i) => {
        if (!/state:lohnsaetze|LOHNSAETZE_KEY/.test(zeile)) return;
        if (/setTeil|setMitEntfernen|eigenSchreiben|app_state_eigen_schreiben|window\.storage\.set|from\(["']app_state["']\)\.(update|upsert|insert)/.test(zeile))
          umgehen.push(path.relative(process.cwd(), f) + ":" + (i + 1));
      });
    }
    expect(umgehen).toEqual([]);
    expect(fs.readFileSync(path.join(src, "lib", "kvEigen.js"), "utf8")).not.toContain('"state:lohnsaetze"');
    const ls = fs.readFileSync(path.join(src, "lib", "lohnsaetze.js"), "utf8");
    expect(ls).toMatch(/zeilenDomaeneAnmelden\(\{ domaene: "lohnsaetze"/);
  });
});
