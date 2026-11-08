// ============================================================
//  R355 · 28.10.2026 — lohn STELLT DEN EINSATZBEREICH UM, DIE ZEILE FOLGT
//  IN BEIDE RICHTUNGEN (Inhaber #20 6474324135 ; Koordinator #25 6476544541 ;
//  Migration 20261030311000 ; PGlite, alle Migrationen).
//
//  « rein » = die KV-Fiche unterscheidet sich von der Zeile NUR in den Feldern,
//  die `einsatzbereichUmstellen` schreibt (`einsatzbereich`, `einsatzbereichAb`).
//  Dann zieht die Tür die Zeile aus dem KV nach — Baustelle → Büro UND
//  Büro → Baustelle. Alles andere bleibt die Härtung aus 3445fd06d : eine
//  Baustellen-Zeile wird nie frei überschrieben. Rot ohne die Migration
//  (EXT_R355_OHNE=1 : die Tür von 20261030310000).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, lesen, aendern, U } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE, ok } from "../w4/_r32.js";
import { ficheAusZeile, ficheGleich } from "../../data/repositories/stammdatenTabellen.js";

const MIGRATION = "20261030311000_r355_einsatzbereich_wechsel_zeile.sql";
const OHNE = globalThis.process?.env?.EXT_R355_OHNE === "1";
const KEY = "app:stammdaten";
const BERT = { id: "bert-b", name: "Bert Brandt", email: "bert@test", tel: "2", eintritt: "2024-01-01" };
const OLGA = { id: "olga-o", name: "Olga Office", einsatzbereich: "buero", einsatzbereichAb: "2026-11-01", eintritt: "2026-11-01", tel: "0171 5", start: "Mainz", datevPersonalnr: "205" };
const SD = (mas = [BERT, OLGA]) => ({ firma: "Josan", schreibrechte: {}, mitarbeiter: mas.map((m) => ({ ...m })), austritte: {} });
const LOHN_WRITE = ["master", "chefin", "lohn"];

let db;
async function als(wer, fn) {
  const rolle = wer === "anna" ? "mitarbeiter" : "disposition";
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const nachziehen = (wer, refs) => als(wer, () => db.query("select public.stammdaten_buero_zeilen_nachziehen($1::text[]) as r", [refs]))
  .then((r) => ({ ok: true, r: r.rows[0].r }), (e) => ({ ok: false, code: e.code, message: String(e.message || e) }));
const zeile = async (ref) => {
  const r = await als("master", () => db.query("select public.stammdaten_fichen_lesen($1::text[]) as f", [[ref]]));
  const liste = r.rows[0].f;
  const z = (Array.isArray(liste) ? liste : typeof liste === "string" ? JSON.parse(liste) : []).find((x) => x && x.source_key === ref);
  return z ? ficheAusZeile(z) : null;
};
const roh = async (ref) => (await db.query("select to_jsonb(m) - 'updated_at' as z from public.mitarbeiter m where m.source_key = $1", [ref])).rows[0]?.z ?? null;
const kvFiche = async (id) => (await lesen(db, KEY)).value.mitarbeiter.find((m) => m.id === id);
const umstellen = (id, patch) => (s) => ({ ...s, mitarbeiter: s.mitarbeiter.map((m) => (m.id === id ? { ...m, ...patch } : m)) });

// Ausgangslage : Bert als Baustellen-Zeile, Olga als Büro-Zeile — KV und Zeilen gleich.
async function ausgang() {
  await setzen(db, KEY, SD());
  await db.query("select public.sd_fiche_ablegen($1::jsonb, 'app')", [JSON.stringify(BERT)]);
  await db.query("select public.sd_fiche_ablegen($1::jsonb, 'app')", [JSON.stringify(OLGA)]);
}

beforeAll(async () => { db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe(`R355 · reiner Wechsel des Einsatzbereichs — die Zeile folgt${OHNE ? " (OHNE Migration)" : ""}`, () => {
  it("① Baustelle → Büro, rein : die Zeile folgt, Zeile = KV", async () => {
    await ausgang();
    ok(await aendern(db, "lohn", KEY, umstellen("bert-b", { einsatzbereich: "buero", einsatzbereichAb: "2026-11-01" })), "lohn");
    const r = await nachziehen("lohn", ["bert-b"]);
    expect(r, r.message).toMatchObject({ ok: true });
    expect(r.r.fichen.map((f) => f.ref)).toContain("bert-b");
    expect(r.r.gewechselt).toEqual(["bert-b"]);
    const kv = await kvFiche("bert-b");
    expect(ficheGleich(await zeile("bert-b"), kv), JSON.stringify({ z: await zeile("bert-b"), kv })).toBe(true);
  });

  it("② Büro → Baustelle, rein : die Zeile folgt, Zeile = KV", async () => {
    await ausgang();
    ok(await aendern(db, "lohn", KEY, umstellen("olga-o", { einsatzbereich: "baustelle", einsatzbereichAb: "2026-12-01" })), "lohn");
    const r = await nachziehen("lohn", ["olga-o"]);
    expect(r, r.message).toMatchObject({ ok: true });
    expect(r.r.gewechselt).toEqual(["olga-o"]);
    const kv = await kvFiche("olga-o");
    const z = await zeile("olga-o");
    expect(z).toMatchObject({ einsatzbereich: "baustelle", einsatzbereichAb: "2026-12-01" });
    expect(ficheGleich(z, kv), JSON.stringify({ z, kv })).toBe(true);
  });

  it("② ohne `einsatzbereich` im KV (Baustelle = Vorgabe) : ebenso rein", async () => {
    await ausgang();
    ok(await aendern(db, "lohn", KEY, (s) => ({ ...s, mitarbeiter: s.mitarbeiter.map((m) => { if (m.id !== "olga-o") return m; const r = { ...m }; delete r.einsatzbereich; delete r.einsatzbereichAb; return r; }) })), "lohn");
    const r = await nachziehen("lohn", ["olga-o"]);
    expect(r, r.message).toMatchObject({ ok: true, r: { gewechselt: ["olga-o"] } });
    expect(ficheGleich(await zeile("olga-o"), await kvFiche("olga-o"))).toBe(true);
  });

  // Wächter — die Härtung aus 3445fd06d bleibt. Zwei Schichten : (1) die Feldprojektion (trg_17) lässt lohn
  // an einer Baustellen-Fiche NUR den Einsatzbereich schreiben — tel/name verwirft sie ; (2) läuft die Zeile
  // dem KV hinterher (der KV trägt mehr als den Wechsel), ist der Wechsel nicht rein : die Tür schreibt nicht.
  it("Schicht 1 : lohn kippt Baustelle → Büro UND ändert tel — die Projektion verwirft tel, der KV trägt nur den Wechsel, die Zeile folgt ohne tel", async () => {
    await ausgang();
    ok(await aendern(db, "lohn", KEY, umstellen("bert-b", { einsatzbereich: "buero", einsatzbereichAb: "2026-11-01", tel: "999" })), "lohn");
    expect(await kvFiche("bert-b")).toMatchObject({ tel: "2", einsatzbereich: "buero" });
    expect((await nachziehen("lohn", ["bert-b"])).r.gewechselt).toEqual(["bert-b"]);
    expect(await zeile("bert-b")).toMatchObject({ tel: "2", einsatzbereich: "buero" });
  });
  it("③ Baustelle → Büro, der KV trägt AUCH ein anderes Feld (tel, Zeile hinterher) : die Baustellen-Zeile bleibt bytegleich, `uebersprungen`", async () => {
    await ausgang();
    const vor = await roh("bert-b");
    await setzen(db, KEY, umstellen("bert-b", { einsatzbereich: "buero", einsatzbereichAb: "2026-11-01", tel: "999" })(SD()));
    const r = await nachziehen("lohn", ["bert-b"]);
    expect(r, r.message).toMatchObject({ ok: true });
    expect(r.r.fichen.map((f) => f.ref)).not.toContain("bert-b");
    expect(r.r.uebersprungen).toEqual(["bert-b"]);
    expect(await roh("bert-b")).toEqual(vor);
  });

  it("④ Büro → Baustelle, der KV trägt AUCH ein anderes Feld (tel) : 42501, die Zeile bleibt bytegleich", async () => {
    await ausgang();
    const vor = await roh("olga-o");
    await setzen(db, KEY, umstellen("olga-o", { einsatzbereich: "baustelle", einsatzbereichAb: "2026-12-01", tel: "999" })(SD()));
    expect(await nachziehen("lohn", ["olga-o"])).toMatchObject({ ok: false, code: "42501" });
    expect(await roh("olga-o")).toEqual(vor);
  });

  it("⑤ eine Büro-Fiche mit fremdem Namen auf der ref einer Baustellen-Zeile : bytegleich", async () => {
    await ausgang();
    const vor = await roh("bert-b");
    await setzen(db, KEY, umstellen("bert-b", { name: "Fremd", einsatzbereich: "buero", einsatzbereichAb: "2026-11-01" })(SD()));
    const r = await nachziehen("lohn", ["bert-b"]);
    if (r.ok) expect(r.r.fichen.map((f) => f.ref)).not.toContain("bert-b");
    expect(await roh("bert-b")).toEqual(vor);
  });

  it("⑥ kein Wechsel im KV : eine Baustellen-Fiche bleibt für lohn gesperrt (42501), die Zeile unverändert", async () => {
    await ausgang();
    const vor = await roh("bert-b");
    expect(await nachziehen("lohn", ["bert-b"])).toMatchObject({ ok: false, code: "42501" });
    expect(await nachziehen("lohn", ["olga-o", "bert-b"])).toMatchObject({ ok: false, code: "42501" });   // gemischt : die ganze Liste wird verworfen
    expect(await roh("bert-b")).toEqual(vor);
  });

  it("⑥ Büro → Baustelle ohne bestehende Zeile : 42501 — lohn legt keine Baustellen-Zeile an", async () => {
    await setzen(db, KEY, SD([BERT, { ...OLGA, id: "neu-n", name: "Nora Neu", einsatzbereich: "baustelle" }]));
    expect(await nachziehen("lohn", ["neu-n"])).toMatchObject({ ok: false, code: "42501" });
    expect(await roh("neu-n")).toBeNull();
  });

  it("⑥ eine Zeile im Papierkorb ist nie « rein » : sie bleibt, wie sie war", async () => {
    await ausgang();
    await db.query("update public.mitarbeiter set deleted_at = now() where source_key = 'bert-b'");
    const vor = await roh("bert-b");
    ok(await aendern(db, "lohn", KEY, umstellen("bert-b", { einsatzbereich: "buero", einsatzbereichAb: "2026-11-01" })), "lohn");
    const r = await nachziehen("lohn", ["bert-b"]);
    if (r.ok) expect(r.r.fichen.map((f) => f.ref)).not.toContain("bert-b");
    expect(await roh("bert-b")).toEqual(vor);
    await db.query("update public.mitarbeiter set deleted_at = null where source_key = 'bert-b'");
  });

  it("⑦ 16 Rollen, reiner Wechsel : nur wer lohn.write trägt (master, chefin, lohn) — die anderen 42501", async () => {
    await ausgang();
    ok(await aendern(db, "lohn", KEY, umstellen("bert-b", { einsatzbereich: "buero", einsatzbereichAb: "2026-11-01" })), "lohn");
    const tab = {};
    for (const p of [...PROFILE, "anna"]) { const r = await nachziehen(p, ["bert-b"]); tab[p] = r.ok ? "ok" : r.code; }
    expect(tab).toEqual(Object.fromEntries([...PROFILE, "anna"].map((p) => [p, LOHN_WRITE.includes(p) ? "ok" : "42501"])));
  });

  it("die Probe hinterlässt nichts : ein nicht reiner Wechsel ändert weder Zeile noch Protokoll", async () => {
    await ausgang();
    await setzen(db, KEY, umstellen("bert-b", { einsatzbereich: "buero", tel: "999" })(SD()));
    const zaehlen = async () => (await db.query("select (select count(*) from public.mitarbeiter)::int as m, (select max(fiche_version) from public.mitarbeiter where source_key = 'bert-b')::int as v")).rows[0];
    const vor = await zaehlen();
    await nachziehen("lohn", ["bert-b"]);
    expect(await zaehlen()).toEqual(vor);
  });
});

// Koordinator Q2 : die Savepoint-Probe nur, wenn `sd_fiche_ablegen` samt Triggern keine
// nicht-transaktionale Nebenwirkung hat. Der Wächter läuft den Trigger-Graphen ab
// `mitarbeiter` ab (Trigger-Funktionen, die Funktionen, die sie rufen, die Tabellen, die
// sie schreiben, deren Trigger …) und sucht http / dblink / pg_net / externe Queues.
describe("Q2 · `sd_fiche_ablegen` und sein Trigger-Graph : keine nicht-transaktionale Nebenwirkung", () => {
  it("kein http / dblink / pg_net / pg_background / COPY … PROGRAM im Graphen", async () => {
    const quelle = async (name) => (await db.query("select p.proname, p.prosrc from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1", [name])).rows;
    const trigger = async (tab) => (await db.query(`select p.proname from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_namespace n on n.oid = c.relnamespace
      join pg_proc p on p.oid = t.tgfoid where not t.tgisinternal and n.nspname = 'public' and c.relname = $1`, [tab])).rows.map((r) => r.proname);
    const fns = new Set(); const tabs = new Set(["mitarbeiter"]); const offen = ["sd_fiche_ablegen", "stammdaten_buero_zeilen_nachziehen"]; const tabOffen = ["mitarbeiter"];
    const VERBOTEN = /\b(net\.http_|http_(post|get|request)|dblink|pg_background|supabase_functions\.http_request|pgmq\.|to\s+program|lo_export|push_uhr_ticken)\b/i;
    const funde = [];
    while (offen.length || tabOffen.length) {
      while (tabOffen.length) for (const f of await trigger(tabOffen.pop())) offen.push(f);
      const f = offen.pop(); if (!f || fns.has(f)) continue; fns.add(f);
      for (const { prosrc } of await quelle(f)) {
        const src = String(prosrc || "").replace(/--[^\n]*/g, "");
        if (VERBOTEN.test(src)) funde.push(f);
        for (const m of src.matchAll(/\bpublic\.([a-z_0-9]+)\s*\(/gi)) offen.push(m[1].toLowerCase());
        for (const m of src.matchAll(/\b(?:insert\s+into|update|delete\s+from)\s+(?:public\.)?([a-z_0-9]+)/gi)) { const t = m[1].toLowerCase(); if (!tabs.has(t)) { tabs.add(t); tabOffen.push(t); } }
      }
    }
    if (globalThis.process?.env?.R355_GRAPH) console.log("R355_GRAPH", JSON.stringify({ funktionen: [...fns].sort(), tabellen: [...tabs].sort() }));
    expect(fns.size, [...fns].join(",")).toBeGreaterThan(3);
    expect(funde, `im Graphen : ${[...fns].sort().join(", ")} · Tabellen : ${[...tabs].sort().join(", ")}`).toEqual([]);
  });
});
