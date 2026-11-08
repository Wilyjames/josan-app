// ============================================================
//  K3-DOMAENEN (29.10.2026, #20 6492572997 Punkt 2) — SCHREIBEN JE EINTRAG
//  für dossiers, plan:praesenz:<Woche>, lohnsaetze : kv_eintraege_setzen
//  (Migration 20261031070100), Muster docs/MUSTER-CAS-JE-EINTRAG.md (K3-D2).
//  PGlite, alle Migrationen, 16 echte Konten.
//   ① Standard (kein Schalter) : bewegte Version → kollision wie der CAS
//     des Schlüssels ; unbewegt → geschrieben, version + 1, Rest zeichengenau ;
//   ② Schalter "eintrag" : zwei Konten, zwei Einträge, dieselbe gelesene
//     Version → 0 Kollisionen, beide Änderungen bleiben, cas:'fiche', Spiegel
//     trägt beide (Parität 0) ;
//   ③ Kollision bleibt : derselbe Eintrag, neues Dossier, Strukturfeld (nr),
//     demo:, unbekannter Schalterwert ;
//   ④ praesenz : zwei Sitzungen gleichzeitig ; eine lebend gewordene fremde
//     Sitzung entfernen → kollision ;
//   ⑤ lohnsaetze : loehne-Eintrag und Wert-Teil (vma) gleichzeitig ;
//   ⑦ der Browser (lib/kvEintraege.js) sagt den Text voraus, den der Server
//     baut : für jedes Paar der E-Werte zeichengleich ; nicht Ausdrückbares
//     (Feld außerhalb der Teile, verschwundener Teil, demo:, Liste ohne id) → null ;
//   ⑥ Rechte : je Rolle dasselbe Urteil wie die ganze Ersetzung (16 Rollen ×
//     3 Schlüssel), anon ohne Zugang, INVOKER, kein role_permissions.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ROLLEN } from "../../../scripts/domaenen/retest-e.mjs";
import { E_WERTE } from "./_e-werte.js";
import { eintragAenderungen, eintragSpec } from "../../lib/kvEintraege.js";

const MIG = "supabase/migrations/20261031070100_ext_e_eintraege_setzen.sql";
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, `00000000-0000-4000-8000-0000007${String(i + 1).padStart(5, "0")}`]));
const DK = "state:dossiers", PK = "plan:praesenz:26.10-01.11.2026", LK = "state:lohnsaetze";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB[rolle], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const setzeCfg = (key, wert) => q(`insert into public.app_config (key, value) values ($1, $2::jsonb)
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
const schalter = (m) => setzeCfg("read_from", m);
const kv = async (key) => (await q("select value, version from public.app_state where key = $1", [key]))[0];
const legen = async (key, wert, version = 500) => q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, typeof wert === "string" ? wert : JSON.stringify(wert), version]);
// `neu` geht als JSON-TEXT (wie der Client ihn schreibt) ; null = entfernen
const alsText = (aend) => aend.map((a) => ({ ...a, neu: a.neu == null ? null : JSON.stringify(a.neu) }));
const setzen = (rolle, key, aend, version) => als(rolle, async () => {
  try { return (await q("select public.kv_eintraege_setzen($1, $2::jsonb, $3) r", [key, JSON.stringify(alsText(aend)), version]))[0].r; }
  catch (e) { return { fehler: e.code || e.message }; }
});
const ganz = (rolle, key, wert, version) => als(rolle, async () => {
  try { return (await q("update public.app_state set value = $2, version = version + 1 where key = $1 and version = $3 returning version", [key, wert, version])).length ? "ok" : "0"; }
  catch (e) { return "refus:" + (e.code || ""); }
});
const D = (i) => JSON.parse(JSON.stringify(E_WERTE.dossiers[0].wert[i]));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q(`insert into public.mitarbeiter (name, source_key) values ('Rolle Probe', 'e-es')`);
  for (const r of ROLLEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [SUB[r], r + "@ees.test"]);
    if (r === "mitarbeiter") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'e-es', 'Rolle Probe')", [SUB[r], r + "@ees.test"]);
    else await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [SUB[r], r + "@ees.test", r]);
  }
  await setzeCfg("kv_spiegel", { dossiers: "an", praesenz: "an", lohnsaetze: "an" });
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("K3-DOMAENEN · kv_eintraege_setzen — Standard = CAS des Schlüssels", () => {
  it("① ohne Schalter : bewegte Version → kollision, nichts geschrieben ; unbewegt → geschrieben, Rest zeichengenau", async () => {
    await schalter({});
    const text = JSON.stringify(E_WERTE.dossiers[0].wert);
    await legen(DK, text, 500);
    const neu1 = { ...D(1), stand: "erledigt" };
    const zuAlt = await setzen("master", DK, [{ id: "do-1", alt: D(1), neu: neu1 }], 499);
    expect(zuAlt).toEqual({ ok: false, grund: "kollision" });
    expect(await kv(DK)).toEqual({ value: text, version: 500 });
    const r = await setzen("master", DK, [{ id: "do-1", alt: D(1), neu: neu1 }], 500);
    expect(r).toEqual({ ok: true, version: 501 });
    const nach = await kv(DK);
    expect(JSON.parse(nach.value)).toEqual([D(0), neu1, D(2)]);
    // die anderen Einträge zeichengenau (Text, nicht nur Inhalt)
    for (const i of [0, 2]) expect(nach.value).toContain(JSON.stringify(D(i)));
    expect(nach.value, "der Text ist der des Browsers, nicht jsonb-Format").toBe(JSON.stringify([D(0), neu1, D(2)]));
    // neu ist Text mit GENAU einem JSON-Wert ; ein Objekt statt Text oder zwei Werte : abgewiesen
    const roh = (aend) => als("master", async () => { try { return (await q("select public.kv_eintraege_setzen($1, $2::jsonb, $3) r", [DK, JSON.stringify(aend), 501]))[0].r; } catch (e) { return { fehler: e.code }; } });
    expect(await roh([{ id: "do-1", alt: neu1, neu: neu1 }])).toEqual({ fehler: "22023" });
    expect(await roh([{ id: "do-1", alt: neu1, neu: JSON.stringify(neu1) + "," + JSON.stringify(D(0)) }])).toEqual({ fehler: "22P02" });
    expect((await kv(DK)).version).toBe(501);
  });
});

describe("K3-DOMAENEN · kv_eintraege_setzen — Schalter \"eintrag\" (dossiers)", () => {
  it("② zwei Konten, zwei Einträge, dieselbe Version → 0 Kollisionen, beide bleiben, cas fiche, Spiegel trägt beide", async () => {
    await schalter({ "kvs:dossiers": "tables", "dossiers:cas": "eintrag" });   // wie Prod (dossiers liest seit 27.10. tables)
    await legen(DK, E_WERTE.dossiers[0].wert, 600);
    await q("select public.kv_lese_paritaet('dossiers', true)");   // lese-schalter form (wie vor dem Schalten)
    const a = { ...D(1), stand: "erledigt" }, b = { ...D(2), stand: "aufgeschoben", aufschub: { bis: "2026-11-09", grund: "Gerüst" } };
    const ra = await setzen("master", DK, [{ id: "do-1", alt: D(1), neu: a }], 600);
    const rb = await setzen("einsatzleiter", DK, [{ id: "do-2", alt: D(2), neu: b }], 600);
    expect(ra).toEqual({ ok: true, version: 601 });
    expect(rb).toEqual({ ok: true, version: 602, cas: "fiche" });
    expect(JSON.parse((await kv(DK)).value)).toEqual([D(0), a, b]);
    const sp = await q("select id, daten from public.dossiers order by id");
    expect(Object.fromEntries(sp.map((z) => [z.id, z.daten]))).toEqual({ "do-1": a, "do-2": b, "do-3": D(0) });
    const par = (await q("select public.kv_lese_paritaet('dossiers', false) p"))[0].p;
    expect(par).toMatchObject({ schluessel: 1, gleich: 1, abweichend: 0, unlesbar: 0 });
    // entfernen eines unveränderten Eintrags auf bewegter Version : erlaubt
    const rc = await setzen("master", DK, [{ id: "do-3", alt: D(0), neu: null }], 600);
    expect(rc).toEqual({ ok: true, version: 603, cas: "fiche" });
    expect(JSON.parse((await kv(DK)).value).map((d) => d.id)).toEqual(["do-1", "do-2"]);
  });

  it("③ Kollision bleibt : derselbe Eintrag, neues Dossier, Strukturfeld nr, demo:, unbekannter Schalterwert", async () => {
    await schalter({ "dossiers:cas": "eintrag" });
    const text = JSON.stringify(E_WERTE.dossiers[0].wert);
    await legen(DK, text, 700);
    expect(await setzen("master", DK, [{ id: "do-1", alt: D(1), neu: { ...D(1), stand: "erledigt" } }], 700)).toMatchObject({ ok: true });
    const stand = await kv(DK);
    // derselbe Eintrag, gelesen bei 700
    expect(await setzen("einsatzleiter", DK, [{ id: "do-1", alt: D(1), neu: { ...D(1), stand: "verworfen" } }], 700))
      .toEqual({ ok: false, grund: "kollision", teil: "", id: "do-1" });
    // neues Dossier auf bewegter Version (Nummer/Idempotenz hängen am Ganzen) ; unbewegt geht es
    const d9 = { ...D(0), id: "do-9", nr: "D-9", faktId: "f-do-9" };
    expect(await setzen("einsatzleiter", DK, [{ id: "do-9", alt: null, neu: d9 }], 700)).toMatchObject({ ok: false, id: "do-9" });
    // Strukturfeld nr auf bewegter Version
    expect(await setzen("einsatzleiter", DK, [{ id: "do-2", alt: D(2), neu: { ...D(2), nr: "D-22" } }], 700)).toMatchObject({ ok: false, id: "do-2" });
    // alles abgewiesen = nichts geschrieben (auch nicht teilweise : zwei Änderungen, die zweite kollidiert)
    expect(await setzen("einsatzleiter", DK, [{ id: "do-2", alt: D(2), neu: { ...D(2), stand: "x" } }, { id: "do-1", alt: D(1), neu: null }], 700)).toMatchObject({ ok: false, id: "do-1" });
    expect(await kv(DK)).toEqual(stand);
    const r = await setzen("einsatzleiter", DK, [{ id: "do-9", alt: null, neu: d9 }], stand.version);
    expect(r).toEqual({ ok: true, version: stand.version + 1 });
    expect(JSON.parse((await kv(DK)).value).map((d) => d.id)).toEqual(["do-3", "do-1", "do-2", "do-9"]);
    // demo: bleibt beim CAS des Schlüssels
    await legen("demo:" + DK, text, 50);
    expect(await setzen("master", "demo:" + DK, [{ id: "do-2", alt: D(2), neu: { ...D(2), stand: "x" } }], 49)).toEqual({ ok: false, grund: "kollision" });
    // unbekannter Schalterwert = Standard
    await schalter({ "dossiers:cas": "fiche" });
    const v = (await kv(DK)).version;
    expect(await setzen("master", DK, [{ id: "do-2", alt: D(2), neu: { ...D(2), stand: "x" } }], v - 1)).toEqual({ ok: false, grund: "kollision" });
  });
});

describe("K3-DOMAENEN · kv_eintraege_setzen — dossiers : Gruppe faktId (Variante b, 6493839065)", () => {
  // die Kette : do-1 (D-1) und sein Nachfolger do-1b (D-2, vorgaenger do-1) teilen faktId f-do-1
  const nachfolger = () => ({ ...D(1), id: "do-1b", nr: "D-2", vorgaenger: "do-1", version: 1, stand: "offen" });
  it("④b mit Schalter : Löschen bei geborenem Nachfolger → kollision ; Geste auf dem überholten Dossier → kollision", async () => {
    await schalter({ "dossiers:cas": "eintrag" });
    await legen(DK, E_WERTE.dossiers[0].wert, 3000);
    // Konto B gebiert den Nachfolger (unbewegte Version : geht, wie heute)
    expect(await setzen("einsatzleiter", DK, [{ id: "do-1b", alt: null, neu: nachfolger() }], 3000)).toEqual({ ok: true, version: 3001 });
    const stand = await kv(DK);
    // Konto A hat bei 3000 gelesen : do-1 löschen → der Nachfolger zeigte ins Leere
    expect(await setzen("master", DK, [{ id: "do-1", alt: D(1), neu: null }], 3000)).toEqual({ ok: false, grund: "kollision", teil: "", id: "do-1" });
    // Konto A ändert das überholte Dossier (alt stimmt) → es ist nicht mehr das aktive
    expect(await setzen("master", DK, [{ id: "do-1", alt: D(1), neu: { ...D(1), stand: "erledigt" } }], 3000)).toMatchObject({ ok: false, id: "do-1" });
    expect(await kv(DK)).toEqual(stand);
    // ein Dossier einer ANDEREN Gruppe geht auf derselben bewegten Version weiter durch
    expect(await setzen("master", DK, [{ id: "do-2", alt: D(2), neu: { ...D(2), stand: "erledigt" } }], 3000)).toEqual({ ok: true, version: 3002, cas: "fiche" });
    // zwei Mitglieder derselben Gruppe im selben Aufruf, bewegte Version → kollision
    const v = (await kv(DK)).version;
    const jetzt = JSON.parse((await kv(DK)).value);
    const d1 = jetzt.find((d) => d.id === "do-1"), d1b = jetzt.find((d) => d.id === "do-1b");
    expect(await setzen("master", DK, [{ id: "do-1", alt: d1, neu: { ...d1, stand: "x" } }, { id: "do-1b", alt: d1b, neu: { ...d1b, stand: "y" } }], v - 1)).toMatchObject({ ok: false });
    // unbewegte Version : die Gruppe ist kein Hindernis (heutiger CAS des Schlüssels)
    expect(await setzen("master", DK, [{ id: "do-1", alt: d1, neu: null }], v)).toEqual({ ok: true, version: v + 1 });
  });
  it("⑤ vorgaenger ist Strukturfeld : umhängen bei bewegter Version → kollision", async () => {
    await schalter({ "dossiers:cas": "eintrag" });
    await legen(DK, E_WERTE.dossiers[0].wert, 3100);
    expect(await setzen("master", DK, [{ id: "do-3", alt: D(0), neu: { ...D(0), stand: "z" } }], 3100)).toMatchObject({ ok: true });
    expect(await setzen("einsatzleiter", DK, [{ id: "do-2", alt: D(2), neu: { ...D(2), vorgaenger: "do-3" } }], 3100)).toMatchObject({ ok: false, id: "do-2" });
    expect(await setzen("einsatzleiter", DK, [{ id: "do-2", alt: D(2), neu: { ...D(2), stand: "w" } }], 3100)).toEqual({ ok: true, version: 3102, cas: "fiche" });
  });
});

describe("K3-DOMAENEN · kv_eintraege_setzen — praesenz und lohnsaetze", () => {
  it("④ praesenz : zwei Sitzungen gleichzeitig → beide ; fremde Sitzung, die inzwischen lebt, entfernen → kollision", async () => {
    await schalter({ "praesenz:cas": "eintrag" });
    const w = E_WERTE.praesenz[0].wert;
    await legen(PK, w, 800);
    const x = { name: "X", kasten: "2|0", seit: "2026-10-27T08:00:00.000Z", bis: 1893456001000 };
    const a2 = { ...w["sz-a"], kasten: "0|3", bis: 1893456002000 };
    expect(await setzen("master", PK, [{ id: "sz-x", alt: null, neu: x }], 800)).toEqual({ ok: true, version: 801 });
    expect(await setzen("einsatzleiter", PK, [{ id: "sz-a", alt: w["sz-a"], neu: a2 }], 800)).toEqual({ ok: true, version: 802, cas: "fiche" });
    expect(JSON.parse((await kv(PK)).value)).toEqual({ "sz-b": w["sz-b"], "sz-a": a2, "sz-x": x });
    // „sz-a“ hat inzwischen geschrieben : wer sie bei 800 für tot hielt, darf sie nicht entfernen
    expect(await setzen("teamleiter", PK, [{ id: "sz-a", alt: w["sz-a"], neu: null }], 800)).toMatchObject({ ok: false, id: "sz-a" });
    expect(Object.keys(JSON.parse((await kv(PK)).value))).toEqual(["sz-b", "sz-a", "sz-x"]);
    const sp = await q("select sitzung from public.plan_praesenz where tag = '26.10-01.11.2026' order by sitzung");
    expect(sp.map((z) => z.sitzung)).toEqual(["sz-a", "sz-b", "sz-x"]);
  });

  it("⑤ lohnsaetze : loehne-Eintrag (master) und vma (lohn) auf dieselbe Version → beide ; Formtabelle folgt", async () => {
    await schalter({ "lohnsaetze:cas": "eintrag" });
    const w = E_WERTE.lohnsaetze[0].wert;
    await legen(LK, w, 900);
    const m1 = { ...w.loehne.m1, std: 15 };
    expect(await setzen("master", LK, [{ teil: "loehne", id: "m1", alt: w.loehne.m1, neu: m1 }], 900)).toEqual({ ok: true, version: 901 });
    expect(await setzen("lohn", LK, [{ teil: "vma", alt: w.vma, neu: { lohnart: 900, satz: 15 } }], 900)).toEqual({ ok: true, version: 902, cas: "fiche" });
    expect(await setzen("chefin", LK, [{ teil: "loehne", id: "m1", alt: w.loehne.m1, neu: { ...m1, std: 16 } }], 900)).toMatchObject({ ok: false, teil: "loehne", id: "m1" });
    const nach = JSON.parse((await kv(LK)).value);
    expect(nach).toEqual({ ...w, loehne: { ...w.loehne, m1 }, vma: { lohnart: 900, satz: 15 } });
    const t = await q("select teil, eintrag_id, daten from public.lohnsatz_kv_eintraege where (teil = 'loehne' and eintrag_id = 'm1') or teil = 'vma' order by teil");
    expect(t.map((z) => [z.teil, z.daten])).toEqual([["loehne", m1], ["vma", { lohnart: 900, satz: 15 }]]);
  });
});

describe("K3-DOMAENEN · kv_eintraege_setzen — Rechte unverändert", () => {
  it("⑥ je Rolle dasselbe Urteil wie die ganze Ersetzung (16 Rollen × 3 Schlüssel), unbewegte Version", async () => {
    await schalter({});
    const faelle = [
      [DK, E_WERTE.dossiers[0].wert, (w) => [{ id: "do-2", alt: w[2], neu: { ...w[2], stand: "x" } }], (w) => [w[0], w[1], { ...w[2], stand: "x" }]],
      [PK, E_WERTE.praesenz[0].wert, (w) => [{ id: "sz-b", alt: w["sz-b"], neu: null }], (w) => ({ "sz-a": w["sz-a"] })],
      [LK, E_WERTE.lohnsaetze[0].wert, (w) => [{ teil: "vma", alt: w.vma, neu: { satz: 1 } }], (w) => ({ ...w, vma: { satz: 1 } })],
    ];
    const urteile = [];
    for (const [key, w, aend, ganzWert] of faelle) for (const r of ROLLEN) {
      await legen(key, w, 1000);
      const g = await ganz(r, key, JSON.stringify(ganzWert(w)), 1000);
      await legen(key, w, 1000);
      const e = await setzen(r, key, aend(w), 1000);
      const eu = e.ok ? "ok" : e.fehler ? "refus" : "0";
      urteile.push(`${key} ${r} ${g.startsWith("refus") ? "refus" : g}/${eu}`);
      expect(eu === "ok", `${key} ${r} ganz=${g} eintrag=${JSON.stringify(e)}`).toBe(g === "ok");
      if (eu !== "ok") expect((await kv(key)).version).toBe(1000);
    }
    // die Probe prüft etwas : beide Urteile kommen vor, MA darf keinen der drei Schlüssel ganz schreiben
    expect(urteile.some((u) => u.endsWith("ok/ok"))).toBe(true);
    expect(urteile.some((u) => !u.endsWith("ok/ok"))).toBe(true);
    expect(urteile.filter((u) => u.includes(" mitarbeiter ")).every((u) => !u.endsWith("ok/ok"))).toBe(true);
  });

  it("⑥ anon ohne Zugang ; INVOKER ; die Migration berührt keine Rechte-Tabelle", async () => {
    await db.exec("set role anon");
    let fehler = null;
    try { await q("select public.kv_eintraege_setzen('state:dossiers', '[]'::jsonb, 1)"); } catch (e) { fehler = e.code; }
    await db.exec("reset role");
    expect(fehler).toBe("42501");
    const f = await q("select proname, prosecdef from pg_proc where proname in ('kv_eintraege_setzen', 'kv_eintrag_text', 'kv_eintrag_spec') order by proname");
    expect(f.map((z) => [z.proname, z.prosecdef])).toEqual([["kv_eintraege_setzen", false], ["kv_eintrag_spec", false], ["kv_eintrag_text", false]]);
    const sql = fs.readFileSync(MIG, "utf8").replace(/--.*$/gm, "");
    expect(sql).not.toMatch(/role_permissions|rechte_katalog|create policy|alter policy|grant [^;]* to anon/i);
    // unbekannter Schlüssel : abgewiesen
    expect((await setzen("master", "state:projekte", [{ id: "x", alt: null, neu: {} }], 1)).fehler).toBe("22023");
  });
});

describe("K3-DOMAENEN · lib/kvEintraege.js gegen den Server", () => {
  it("⑦ für jedes Paar der E-Werte : Änderungen je Eintrag, der Text des Servers = die Voraussage", async () => {
    await schalter({});
    let n = 0, gleichNicht = 0;
    for (const d of ["dossiers", "praesenz", "lohnsaetze"]) {
      const werte = E_WERTE[d].map((x) => x.wert);
      const key = E_WERTE[d][0].key;
      for (const b of werte) for (const w of werte) {
        const bt = JSON.stringify(b), wt = JSON.stringify(w);
        const plan = eintragAenderungen(key, bt, wt);
        if (bt === wt) { expect(plan).toBeNull(); continue; }
        if (!plan) continue;
        await legen(key, bt, 2000);
        const r = (await q("select public.kv_eintraege_setzen($1, $2::jsonb, 2000) r", [key, JSON.stringify(plan.aenderungen)]))[0].r;
        expect(r, `${d} ${bt} → ${wt}`).toEqual({ ok: true, version: 2001 });
        const text = (await kv(key)).value;
        expect(text, `${d} ${bt} → ${wt}`).toBe(plan.text);
        // Inhalt = der gewollte Wert, bis auf die Reihenfolge (neue Einträge hängt der Server an) ;
        // weicht der Text ab, liest der Browser neu (supabase.js : cas fiche)
        const norm = (x) => (Array.isArray(x) ? Object.fromEntries(x.map((e) => [e.id, e])) : x);
        expect(norm(JSON.parse(text)), "Inhalt = der gewollte Wert").toEqual(norm(w));
        if (text !== wt) gleichNicht += 1;
        n += 1;
      }
    }
    expect(n, "die Probe hat geschrieben").toBeGreaterThanOrEqual(10);
    expect(gleichNicht, "es gibt Fälle mit anderer Reihenfolge (dort liest der Browser neu)").toBeGreaterThan(0);
    expect(gleichNicht).toBeLessThan(n);
  });
  it("⑦ nicht je Eintrag ausdrückbar → null (heutiger Weg)", () => {
    const l = E_WERTE.lohnsaetze[0].wert;
    expect(eintragAenderungen(LK, JSON.stringify(l), JSON.stringify({ ...l, _feld: { anders: 1 } }))).toBeNull();
    const { loehne, ...ohne } = l;
    expect(loehne).toBeTruthy();
    expect(eintragAenderungen(LK, JSON.stringify(l), JSON.stringify(ohne))).toBeNull();
    expect(eintragSpec("demo:" + DK)).toBeNull();
    expect(eintragSpec("state:projekte")).toBeNull();
    expect(eintragAenderungen(DK, "[]", JSON.stringify([{ nr: "ohne id" }]))).toBeNull();
    expect(eintragAenderungen(DK, "[]", JSON.stringify([D(0), D(0)]))).toBeNull();
    expect(eintragAenderungen(DK, "{kaputt", "[]")).toBeNull();
    // nicht kompakte Basis : Änderungen ja, Voraussage nein (der Browser liest danach neu)
    const p = eintragAenderungen(DK, JSON.stringify([D(0)], null, 1), JSON.stringify([{ ...D(0), stand: "x" }]));
    expect(p.aenderungen).toHaveLength(1);
    expect(p.text).toBeNull();
  });
});
