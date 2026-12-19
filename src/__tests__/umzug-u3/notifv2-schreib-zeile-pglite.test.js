// ============================================================
//  K1-UMZUG-U3 (31.10.2026, Koordinator #43 6541726201, KERN v2 570335a56
//  #43 6542276989) — DOMÄNE notifv2 (state:notifv2) : KOLLISIONSBANK.
//  Zwei Wege, beide mit zwei Geräten (zwei Konten, RLS echt), alle Migrationen :
//   P  Prod-Lage (read_from.notifications = tables, notifications:kv = aus) :
//      die Glocke geht je Zeile über glocke_senden in public.notifications ;
//      (a) zwei Geräte, verschiedene Glocken gleichzeitig → alle Zeilen, der
//          KV-Wert wird nicht geschrieben (0 Kollisionen möglich) ;
//      (b) dieselbe Glocke (quelle_id) von zwei Absendern → kein stilles
//          Überschreiben (E1 ②) ; zweimal zurückgezogen → eine Zeile, einmal.
//   K  KV-Kopie (notifications:kv nicht aus) AM KERN, Anmeldung
//      kv_zeilen_domaenen (Migration 20261031163340) und zeilenDomaeneAnmelden
//      (modules/notifications/repository.js, Ende), Schalter
//      read_from["schreib_zeile.notifv2"] = "ein", Standard AUS ; echte
//      Schreiber der App (kv-Backend : sende / zurueckziehen) :
//      (a) verschiedene Glocken gleichzeitig → 0 Kollisionen, 0 Verlust ;
//      (b) dieselbe Glocke → Konflikt erkannt, nichts überschrieben ;
//      (c) zwei Domänen gleichzeitig → keine Wechselwirkung ;
//      (d) AUS → heutiger Weg, Text zeichengleich, keine Zeile ;
//      (e) Parität und Rückfüllen (Vorschau/Zählung) : kv_zeilen = KV-Kopie ;
//      (f) Rechte : die Tür urteilt wie die ganze Ersetzung ;
//      (g) Abnahme Deploy ① : kein Schreibweg an der Tür vorbei.
//  Alle Daten erfunden.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { H, KONTO, q, alsKonto, aufbauen, abbauen, serverKarte, geraet, imGeraet, serverWert, serverZeile, nachklingen, kernRoh, messNeu, schlafen, zufall } from "./_zwei-geraete.js";

vi.mock("../../supabase.js", async () => (await import("./_zwei-geraete.js")).supabaseMock());
vi.setConfig({ testTimeout: 600000, hookTimeout: 600000 });

const NK = "state:notifv2", HK = "state:hinweise";
const MIG = "supabase/migrations/20261031163340_u3_notifv2_zeile_anmelden.sql";
const EIN = { "schreib_zeile.notifv2": "ein" };
const N = 5;
const laden = () => import("../../modules/notifications/repository.js");
const lesen = [[NK, []]];
const kvB = (g) => g.M._kvBackend;
const glocke = (id, extra = {}) => ({ id, an: "dispo", typ: "nachricht", titel: "Probe " + id, text: "erfunden", prioritaet: "info", ...extra });

async function frisch(karte, wert = []) {
  H.mess = messNeu(); H.antworten.length = 0; H.netzAus = false; H.vorRpc = null;
  await q("update public.app_state set value = $2, version = version + 1 where key = $1", [NK, JSON.stringify(wert)]);
  await q("update public.app_state set value = '[]', version = version + 1 where key = $1", [HK]);
  await q("delete from public.notifications");
  try { await q("delete from public.kv_zeilen where schluessel in ($1, $2)", [NK, HK]); } catch { /* vorher : kein Kern */ }
  await serverKarte(karte);
}

beforeAll(async () => {
  H.familie = (k) => String(k) === NK;
  await aufbauen();
  await q("insert into public.app_state (key, value, version) values ($1, '[]', 1) on conflict (key) do nothing", [NK]);
  await q("insert into public.app_state (key, value, version) values ($1, '[]', 1) on conflict (key) do nothing", [HK]);
});
afterAll(abbauen);

describe("K1-UMZUG-U3 · notifv2 · P : Prod-Lage (tables, notifications:kv = aus) — die Glocke ist schon die Zeile", () => {
  it("(a) zwei Geräte, verschiedene Glocken gleichzeitig → alle Zeilen in notifications, state:notifv2 unberührt", async () => {
    await frisch({ notifications: "tables", "notifications:kv": "aus" });
    const vor = await serverZeile(NK);
    await Promise.all([KONTO.A, KONTO.B].map(async (sub, d) => {
      for (let i = 0; i < N; i++) { await schlafen(zufall() * 6); await alsKonto(sub, "select public.glocke_senden($1::jsonb) r", [JSON.stringify([glocke(`p-${d}-${i}`)])]); }
    }));
    const ids = (await q("select distinct quelle_id from public.notifications order by 1")).map((z) => z.quelle_id);
    expect(ids).toEqual([0, 1].flatMap((d) => Array.from({ length: N }, (_, i) => `p-${d}-${i}`)).sort());
    expect(await serverZeile(NK), "kein KV-Wert geschrieben").toEqual(vor);
  });

  it("(b) dieselbe quelle_id von zwei Absendern → kein stilles Überschreiben (E1 ②) ; zweimal zurückgezogen → einmal", async () => {
    await frisch({ notifications: "tables", "notifications:kv": "aus" });
    // ein Mitarbeiter und das Büro, dieselbe Kennung : die Zeile des Mitarbeiters bleibt, der zweite Absender wird genannt
    await alsKonto(KONTO.MA, "select public.glocke_senden($1::jsonb) r", [JSON.stringify([glocke("p-x", { titel: "vom MA" })])]);
    const r = (await alsKonto(KONTO.B, "select public.glocke_senden($1::jsonb) r", [JSON.stringify([glocke("p-x", { titel: "vom Büro" })])]))[0].r;
    const titel = await q("select distinct titel, absender_id from public.notifications where quelle_id = 'p-x'");
    console.log("[U3-notifv2] P(b) " + JSON.stringify({ r, titel }));
    expect(titel.map((z) => z.titel), "die Glocke des MA bleibt, das Büro überschreibt nicht still").toEqual(["vom MA"]);
    expect(r.fremder_absender, "der Konflikt wird genannt").toContain("p-x");
    // zwei Büro-Konten, dieselbe Kennung : gewollte Ersetzung (re-émettre remplace, deterministische ids), nachvollziehbar am Absender
    await alsKonto(KONTO.A, "select public.glocke_senden($1::jsonb) r", [JSON.stringify([glocke("p-y", { titel: "von A" })])]);
    await alsKonto(KONTO.B, "select public.glocke_senden($1::jsonb) r", [JSON.stringify([glocke("p-y", { titel: "von B" })])]);
    const y = await q("select distinct titel, absender_id::text a from public.notifications where quelle_id = 'p-y'");
    expect(y).toEqual([{ titel: "von B", a: KONTO.B }]);
    const z1 = (await alsKonto(KONTO.B, "select public.glocke_zurueckziehen($1::text[]) r", [["p-y"]]))[0].r;
    const z2 = (await alsKonto(KONTO.B, "select public.glocke_zurueckziehen($1::text[]) r", [["p-y"]]))[0].r;
    console.log("[U3-notifv2] P(b) zurück " + JSON.stringify([z1, z2]));
    expect((await q("select count(*)::int n from public.notifications where quelle_id = 'p-y' and zurueckgezogen_am is null"))[0].n).toBe(0);
    expect((await q("select count(*)::int n from public.notifications where quelle_id = 'p-x' and zurueckgezogen_am is null"))[0].n, "die Glocke des MA bleibt").toBeGreaterThan(0);
  });
});

describe("K1-UMZUG-U3 · notifv2 · K : die KV-Kopie am KERN", () => {
  it("Anmeldung : neue Migration, eine Zeile in kv_zeilen_domaenen, kein Recht berührt", async () => {
    const sql = fs.readFileSync(path.join(process.cwd(), MIG), "utf8");
    const code = sql.split("\n").filter((z) => !/^\s*--/.test(z)).join("\n");
    expect(code).toContain("kv_zeilen_domaenen");
    expect(code).not.toMatch(/role_permissions|create policy|alter policy|grant |revoke |(insert into|update|delete from) public\.(app_config|app_state)\b/i);
    const d = await q("select muster, spec, los from public.kv_zeilen_domaenen where domaene = 'notifv2'");
    expect(d).toEqual([{ muster: "^state:notifv2$", spec: [{ teil: "", pfad: [], form: "liste" }], los: "U3" }]);
  });

  it("(a)+(e) EIN : zwei Geräte senden gleichzeitig verschiedene Glocken → 0 Kollisionen, 0 Verlust, Zeilen = KV, Rückfüllen zählt", async () => {
    await frisch(EIN);
    const geraete = [await geraet(0, EIN, { laden, lesen }), await geraet(1, EIN, { laden, lesen })];
    await Promise.all(geraete.map((g) => imGeraet(g, async () => {
      for (let i = 0; i < N; i++) {
        await schlafen(zufall() * 12);
        try { await kvB(g).sende(glocke(`k-${g.d}-${i}`)); }
        catch (e) { if (e && e.kollision) g.kollisionen++; else throw e; }
      }
    })));
    await nachklingen(geraete);
    const wert = await serverWert(NK);
    const r = { blob: H.mess.setFamilie, kollServer: H.mess.kollisionFamilie, kollGeste: geraete.reduce((n, g) => n + g.kollisionen, 0), n: wert.length, rpc: H.mess.rpc };
    console.log("[U3-notifv2] K(a) " + JSON.stringify(r));
    expect(r.blob, "kein Gerät schreibt die ganze Liste").toBe(0);
    expect(r.kollServer).toBe(0);
    expect(r.kollGeste, "0 Kollisionen").toBe(0);
    expect(wert.map((x) => x.id).sort(), "0 Verlust").toEqual([0, 1].flatMap((d) => Array.from({ length: N }, (_, i) => `k-${d}-${i}`)).sort());
    const p = (await q("select public.kv_zeilen_paritaet('notifv2') p"))[0].p;
    expect(p).toMatchObject({ kv_eintraege: 2 * N, gleich: 2 * N, abweichend: 0, fehlen_in_zeilen: 0, schalter: true });
    // Rückfüllen (der fehlende Spiegel) : eine Glocke, die nur im KV steht (alter Client), zählt die Vorschau, schreibt nichts.
    // FEHLER 100 (KERN v2g (B), 161800) : unter EIN zieht der Auslöser jede Schreibung an der Tür vorbei SOFORT nach ;
    // eine Glocke NUR im KV entsteht also, solange der Schalter AUS ist (alter Client vor dem Umlegen) — so gespielt :
    const w = await serverZeile(NK);
    await serverKarte({});
    await q("update public.app_state set value = $2, version = version + 1 where key = $1", [NK, JSON.stringify([...JSON.parse(w.value), glocke("alt-1")])]);
    await serverKarte(EIN);
    const v = (await q("select public.kv_zeilen_rueckfuellen('notifv2', false) v"))[0].v;
    expect(v).toMatchObject({ angewendet: false, neu: 1, bereits: 2 * N });
    expect((await q("select public.kv_zeilen_paritaet('notifv2') p"))[0].p).toMatchObject({ fehlen_in_zeilen: 1 });
    await q("select public.kv_zeilen_rueckfuellen('notifv2', true)");
    expect((await q("select public.kv_zeilen_paritaet('notifv2') p"))[0].p).toMatchObject({ gleich: 2 * N + 1, fehlen_in_zeilen: 0, abweichend: 0 });
    // … und unter EIN : der alte Client schreibt an der Tür vorbei → sofort nachgezogen (0 Verlust, nichts zum Rückfüllen)
    const w2 = await serverZeile(NK);
    await q("update public.app_state set value = $2, version = version + 1 where key = $1", [NK, JSON.stringify([...JSON.parse(w2.value), glocke("alt-2")])]);
    expect((await q("select public.kv_zeilen_rueckfuellen('notifv2', false) v"))[0].v).toMatchObject({ angewendet: false, neu: 0, bereits: 2 * N + 2 });
    expect((await q("select public.kv_zeilen_paritaet('notifv2') p"))[0].p).toMatchObject({ gleich: 2 * N + 2, fehlen_in_zeilen: 0, abweichend: 0 });
  });

  it("(b) EIN : dieselbe Glocke auf zwei Geräten → Konflikt erkannt, nichts überschrieben ; Zurückziehen bleibt je Zeile", async () => {
    await frisch(EIN, [glocke("x"), glocke("y")]);
    const geraete = [await geraet(0, EIN, { laden, lesen }), await geraet(1, EIN, { laden, lesen })];
    const gelesen = await Promise.all(geraete.map((g) => imGeraet(g, () => g.S.sGet(NK, []))));
    const erg = await Promise.all(geraete.map((g) => imGeraet(g, async () => {
      try { await g.S.sSet(NK, gelesen[g.d].map((n) => (n.id === "x" ? { ...n, deadline: "2026-11-0" + (g.d + 1) } : n))); return "ok"; }
      catch (e) { return e && e.kollision ? { kollision: e.zeilenKonflikt } : "fehler " + e.message; }
    })));
    expect(erg.filter((x) => x === "ok")).toHaveLength(1);
    expect(erg.find((x) => x !== "ok")).toEqual({ kollision: { teil: "", id: "x" } });
    const sieger = erg.indexOf("ok");
    expect((await serverWert(NK)).find((n) => n.id === "x").deadline).toBe("2026-11-0" + (sieger + 1));
    expect(H.mess.setFamilie).toBe(0);
    // Gerät 0 zieht y zurück, Gerät 1 sendet z — gleichzeitig : beides bleibt
    await Promise.all([
      imGeraet(geraete[0], async () => { await geraete[0].S.sGet(NK, []); return kvB(geraete[0]).zurueckziehen("y"); }),
      imGeraet(geraete[1], async () => { await geraete[1].S.sGet(NK, []); return kvB(geraete[1]).sende(glocke("z")); }),
    ]);
    expect((await serverWert(NK)).map((n) => n.id).sort()).toEqual(["x", "z"]);
    expect(H.mess.setFamilie).toBe(0);
  });

  it("(c) EIN : zwei Domänen gleichzeitig (notifv2 je Zeile, state:hinweise ganz) → keine Wechselwirkung", async () => {
    await frisch(EIN);
    const [A, B] = [await geraet(0, EIN, { laden, lesen }), await geraet(1, EIN, { laden, lesen: [[HK, []]] })];
    await Promise.all([
      imGeraet(A, async () => { for (let i = 0; i < N; i++) { await schlafen(zufall() * 8); await kvB(A).sende(glocke("c-" + i)); } }),
      imGeraet(B, async () => { for (let i = 0; i < N; i++) { await schlafen(zufall() * 8); await B.S.sSet(HK, Array.from({ length: i + 1 }, (_, k) => ({ id: "h" + k }))); } }),
    ]);
    expect((await serverWert(NK)).map((n) => n.id).sort()).toEqual(Array.from({ length: N }, (_, i) => "c-" + i).sort());
    expect(await serverWert(HK)).toHaveLength(N);
    expect(H.mess.setFamilie).toBe(0);
    expect((await q("select count(*)::int n from public.kv_zeilen where schluessel = $1", [HK]))[0].n).toBe(0);
  });

  it("(d) AUS (Standard) : die ganze Liste wie heute, Text zeichengleich, keine Zeile, der Server sagt « aus »", async () => {
    for (const karte of [{}, { "schreib_zeile.notifv2": "aus" }, { "schreib_zeile.notifications": "ein" }]) {
      await frisch(karte);
      const A = await geraet(0, karte, { laden, lesen });
      await imGeraet(A, () => kvB(A).sende(glocke("d-1")));
      expect(H.mess.setFamilie, "der ganze Wert, wie heute").toBe(1);
      expect(H.antworten).toEqual([]);
      const lokal = await imGeraet(A, () => A.S.sGet(NK, []));
      expect((await serverZeile(NK)).value, "zeichengleich").toBe(JSON.stringify(lokal));
      expect((await q("select count(*)::int n from public.kv_zeilen where schluessel = $1", [NK]))[0].n).toBe(0);
      expect(await kernRoh(KONTO.A, NK, [{ id: "z", alt: null, neu: JSON.stringify({ id: "z" }) }])).toMatchObject({ ok: false, grund: "aus" });
    }
  });

  it("(h) Delta 2 (Deploy U3 @ 7a9136ea3, niedrig) : kuerzen wählt das Älteste mit EIN nach created_at, nicht nach Position ; AUS wie heute", async () => {
    const SK = "state:notifstatus";
    const liste = Array.from({ length: 2002 }, (_, i) => ({ id: "h" + i, an: "dispo", typ: "nachricht", titel: "erfunden",
      created_at: i < 2 ? `2026-10-31T10:0${i}:00.000Z` : new Date(Date.parse("2026-10-01T00:00:00.000Z") + i * 60000).toISOString() }));
    const status = Object.fromEntries(liste.map((x) => [x.id, { g: 1 }]));
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [SK, JSON.stringify(status)]);
    const weg = {};
    for (const [name, karte] of [["aus", {}], ["ein", EIN]]) {
      await frisch(karte);
      const A = await geraet(0, karte, { laden, lesen: [[NK, []], [SK, {}]] });
      const r = await imGeraet(A, () => A.M._kuerzenFuerBank(liste));
      const bleibt = new Set(r.map((x) => x.id));
      weg[name] = liste.filter((x) => !bleibt.has(x.id)).map((x) => x.id);
      expect(r.map((x) => x.id), name + " : die Reihenfolge der Liste bleibt").toEqual(liste.map((x) => x.id).filter((id) => bleibt.has(id)));
    }
    expect(weg.aus, "AUS : nach Position, wie heute").toEqual(["h0", "h1"]);
    expect(weg.ein, "EIN : die zwei ältesten nach created_at").toEqual(["h2", "h3"]);
  });

  it("(f) Rechte : die Tür urteilt wie die ganze Ersetzung, je Konto", async () => {
    for (const sub of [KONTO.A, KONTO.MA]) {
      await frisch(EIN, [glocke("f-1")]);
      const vor = await serverZeile(NK);
      const ganz = await alsKonto(sub, "update public.app_state set value = $2 where key = $1 returning 1",
        [NK, JSON.stringify([{ ...glocke("f-1"), titel: "geändert" }])]).then((r) => r.length === 1, () => false);
      await q("update public.app_state set value = $2, version = $3 where key = $1", [NK, vor.value, vor.version]);
      const r = await kernRoh(sub, NK, [{ id: "f-1", alt: glocke("f-1"), neu: JSON.stringify({ ...glocke("f-1"), titel: "geändert" }) }]);
      expect(!!(r && r.ok), sub + " " + JSON.stringify(r)).toBe(ganz);
      if (!ganz) expect(await serverZeile(NK)).toEqual(vor);
    }
  });

  it("(g) Abnahme Deploy ① : kein Schreibweg auf state:notifv2 an der Tür vorbei ; die App meldet die Domäne an", () => {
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
      if (!/state:notifv2|KV_NOTIF_V2_KEY/.test(zeile)) return;
      if (/setTeil|setMitEntfernen|eigenSchreiben|app_state_eigen_schreiben|window\.storage\.set|from\(["']app_state["']\)\.(update|upsert|insert)/.test(zeile))
        umgehen.push(path.relative(process.cwd(), f) + ":" + (i + 1));
    });
    expect(umgehen).toEqual([]);
    expect(fs.readFileSync(path.join(src, "lib", "kvEigen.js"), "utf8")).not.toContain('"state:notifv2"');
    expect(fs.readFileSync(path.join(src, "modules", "notifications", "repository.js"), "utf8")).toMatch(/u3ZeilenAnmelden\(\{ domaene: "notifv2"/);
  });
});
