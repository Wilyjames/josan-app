// ============================================================
//  K3-F2-PLANUNG (29.10.2026, #36 6494173344) — Z « VERLAUF » : der Tabellenweg
//  P15 (event_log, verlauf_anhaengen, verlauf_seite, verlauf_uebernahme_aus_kv,
//  read_from.verlauf) ist gebaut ; kein zweiter Spiegel. Diese Bank sichert,
//  was die vorhandenen (r35-verlauf-je-domaene, rls-lesen ⑦, verlauf-saetze)
//  nicht prüfen :
//   ① direktes select auf event_log (REST, ohne verlauf_seite) × 16 Rollen :
//     nur wer `verlauf.select` hat, sieht Zeilen ; Policy-Text ; Gegenprobe
//     `using (true)` → rot ;
//   ② verlauf_seite × 16 Rollen über das übernommene Volumen : Dispo (unscharf)
//     alles, der Mitarbeiter genau seine Zeilen ;
//   ③ Grenze Volumen : höchstens 500 je Seite, Keyset vollständig und ohne
//     Doppel auch bei gleichem `am`, Zeitraum exakt, Limit ≤ 0 → 1 ;
//   ④ Übernahme aller Familien mit Einträgen (eventlog, _tag_*, _archiv,
//     _archiv_tag_*) : trocken zählt nur, angewendet schreibt n Zeilen, ein
//     zweiter Lauf 0 neu ; Zähler (_stand) und fremde Formen werden gezählt,
//     nicht übernommen ; der KV bleibt gleich ; nur der Eigentümer ruft ;
//   ⑤ scripts/domaenen/verlauf-messung.mjs trocken : zählt wie die Übernahme,
//     schreibt nichts, gibt keinen Wert aus ; Schreib-Wache ; Erlaubnisliste.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { messen, nurLesend, refErlaubt, tabelle, STAGING, PRODUKTION } from "../../../scripts/domaenen/verlauf-messung.mjs";

const DISPO = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
const ROLLEN = [...DISPO, "mitarbeiter"];
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, `00000000-0000-4000-8000-00000a0${String(i + 1).padStart(5, "0")}`]));
const DOM = ["plan", "lohn", "kraftstoff", "unterkunft", "zugaenge", "unbekannt_xy"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB[rolle], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const kv = (key, wert) => q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, typeof wert === "string" ? wert : JSON.stringify(wert)]);
const kvAbdruck = () => q("select key, md5(value) h, version from public.app_state where key like 'state:eventlog%' order by key");
const verlaufZeilen = async () => (await q("select count(*)::int n from public.event_log where quelle_key = 'verlauf'"))[0].n;

// Familien mit Einträgen ; das Archiv mit vielen gleichen Zeitstempeln (Keyset-Grenze)
const eintrag = (id, i, extra = {}) => ({ id, ts: new Date(Date.UTC(2026, 9, 1 + (i % 25), 8, Math.floor(i / 60) % 60, 0)).toISOString(),
  domaene: DOM[i % DOM.length], aktion: "z_probe", akteur: "Prüfer Ä", rolle: "chefin", ref: "r-" + (i % 7), ...extra });
const FAMILIEN = {
  "state:eventlog": Array.from({ length: 30 }, (_, i) => eintrag("zl-" + i, i)),
  "state:eventlog_tag_2026-10-20": Array.from({ length: 40 }, (_, i) => eintrag("zt-" + i, i + 30)),
  "state:eventlog_archiv": Array.from({ length: 20 }, (_, i) => eintrag("za-" + i, i + 70)),
  // 1100 Einträge, je 100 mit DEMSELBEN Zeitstempel
  "state:eventlog_archiv_tag_2026-09-01": Array.from({ length: 1100 }, (_, i) =>
    ({ ...eintrag("zat-" + i, i), ts: new Date(Date.UTC(2026, 8, 1 + Math.floor(i / 100), 6, 0, 0)).toISOString() })),
};
const MA_ZEILEN = ["zl-3", "zt-5", "za-1"];
for (const f of Object.values(FAMILIEN)) for (const e of f) if (MA_ZEILEN.includes(e.id)) e.details = { maId: "z-ma" };
const MIT_ID = Object.values(FAMILIEN).reduce((n, l) => n + l.length, 0);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  // ZUG5 (04.11.2026) : S1 EIN (20261103180290) arme la ligne state:eventlog* de la Lesematrix (ansicht.verlauf) —
  // les profils sans le menu lisent alors LEURS domaines (banc s1-rls-fermer). Ce banc mesure la reprise du journal
  // « unscharf » (son en-tête, ② et ⑤) : il désarme cette seule ligne, comme avant 180290.
  await db.exec("update public.app_state_lesematrix set scharf = false where grundschluessel = 'state:eventlog*'");
  await q(`insert into public.mitarbeiter (name, source_key) values ('Zora Muster', 'z-ma')`);
  for (const r of ROLLEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [SUB[r], r + "@zvl.test"]);
    if (r === "mitarbeiter") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'z-ma', 'Zora Muster')", [SUB[r], r + "@zvl.test"]);
    else await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'dispo', $3, $3)", [SUB[r], r + "@zvl.test", r]);
  }
  for (const [k, l] of Object.entries(FAMILIEN)) await kv(k, l);
  // Ränder : ein Eintrag ohne gültige id, eine Tranche in fremder Form, die Zähler
  await kv("state:eventlog_tag_2026-10-21", [{ ts: "2026-10-21T08:00:00Z", domaene: "plan", aktion: "ohne_id" },
    { ...eintrag("x", 4), id: "ungültig id!" }, eintrag("zt-x", 3)]);
  await kv("state:eventlog_archiv_tag_2026-08-01", { kaputt: true });
  await kv("state:eventlog_stand", { anzahl: 70, stand: "2026-10-28" });
  await kv("state:eventlog_archiv_stand", { tage: 2 });
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("K3-F2-PLANUNG · Z Verlauf (P15) — Nachweis ohne zweiten Spiegel", () => {
  it("④ Übernahme : trocken zählt, angewendet schreibt, zweiter Lauf 0 neu ; KV gleich ; nur der Eigentümer", async () => {
    const vorher = await kvAbdruck();
    const n = MIT_ID + 1;   // + zt-x
    expect(await verlaufZeilen()).toBe(0);
    const trocken = (await q("select public.verlauf_uebernahme_aus_kv(false) r"))[0].r;
    expect(trocken).toMatchObject({ angewendet: false, gelesen: n + 2, neu: n, bereits: 0, ohne_id: 2, unlesbare_zeilen: 1 });
    expect(await verlaufZeilen(), "trocken schreibt nichts").toBe(0);
    const an = (await q("select public.verlauf_uebernahme_aus_kv(true) r"))[0].r;
    expect(an).toMatchObject({ angewendet: true, neu: n, bereits: 0 });
    expect(await verlaufZeilen()).toBe(n);
    const wieder = (await q("select public.verlauf_uebernahme_aus_kv(true) r"))[0].r;
    expect(wieder).toMatchObject({ neu: 0, bereits: n });
    expect(await verlaufZeilen(), "idempotent").toBe(n);
    // jede Familie mit Einträgen ist angekommen, die Zähler nicht
    const herkunft = await q(`select payload ->> 'uebernommen_aus' k, count(*)::int n from public.event_log
                               where quelle_key = 'verlauf' group by 1 order by 1`);
    expect(Object.fromEntries(herkunft.map((h) => [h.k, h.n]))).toEqual({
      ...Object.fromEntries(Object.entries(FAMILIEN).map(([k, l]) => [k, l.length])), "state:eventlog_tag_2026-10-21": 1 });
    // unbekannte Domäne : unter app, roher Name bleibt
    expect((await q(`select count(*)::int n from public.event_log where quelle_key = 'verlauf' and domaene = 'app'
                      and payload ->> 'domaene_roh' = 'unbekannt_xy'`))[0].n).toBeGreaterThan(0);
    expect(await kvAbdruck(), "der KV bleibt unverändert").toEqual(vorher);
    for (const r of ["master", "mitarbeiter"]) {
      let fehler = null;
      try { await als(r, () => q("select public.verlauf_uebernahme_aus_kv(false)")); } catch (e) { fehler = String(e.message || e); }
      expect(fehler, r).toMatch(/permission denied/);
    }
  });

  it("① direktes select auf event_log × 16 Rollen : nur `verlauf.select` sieht Zeilen ; Policy-Text", async () => {
    const pol = await q("select qual from pg_policies where schemaname = 'public' and tablename = 'event_log' and cmd = 'SELECT'");
    expect(pol.length).toBe(1);
    expect(pol[0].qual.replace(/\s+/g, "")).toContain("authorize('verlauf.select'");
    const n = await verlaufZeilen();
    const mit = [];
    const ohne = [];
    for (const r of ROLLEN) {
      const darf = (await als(r, () => q("select public.authorize('verlauf.select') ok")))[0].ok;
      const k = (await als(r, () => q("select count(*)::int n from public.event_log where quelle_key = 'verlauf'")))[0].n;
      expect(k, `${r} (verlauf.select=${darf})`).toBe(darf ? n : 0);
      (darf ? mit : ohne).push(r);
    }
    expect(mit).toContain("master");
    expect(ohne).toContain("mitarbeiter");
    expect(ohne.length).toBeGreaterThan(1);

    // 29.10.2026 · PRÜFER-6 6494852324 Befund 1 : jede Partition ist per REST direkt lesbar und hat ihre EIGENE
    // Policy — dieselbe Regel je Partition, sonst liest ein Konto über /rest/v1/event_log_<monat> das Journal.
    const teile = (await q(`select c.relname t from pg_inherits i join pg_class c on c.oid = i.inhrelid
                             where i.inhparent = 'public.event_log'::regclass order by 1`)).map((z) => z.t);
    expect(teile.length).toBeGreaterThan(1);
    let mitZeilen = 0;
    for (const t of teile) {
      const p = await q("select qual from pg_policies where schemaname = 'public' and tablename = $1 and cmd = 'SELECT'", [t]);
      expect(p.length, `${t} Policies`).toBe(1);
      expect(p[0].qual.replace(/\s+/g, ""), t).toContain("authorize('verlauf.select'");
      expect((await q("select relrowsecurity r from pg_class where oid = ('public.' || $1)::regclass", [t]))[0].r, `${t} RLS`).toBe(true);
      const gesamt = (await q(`select count(*)::int n from public.${t} where quelle_key = 'verlauf'`))[0].n;
      if (gesamt > 0) mitZeilen += 1;
      for (const r of ROLLEN) {
        const k = (await als(r, () => q(`select count(*)::int n from public.${t} where quelle_key = 'verlauf'`)))[0].n;
        expect(k, `${t}/${r}`).toBe(mit.includes(r) ? gesamt : 0);
      }
    }
    expect(mitZeilen, "mindestens eine Partition trägt Testzeilen").toBeGreaterThan(0);
  });

  it("② verlauf_seite × 16 Rollen (unscharf) : Dispo alles über Seiten, der Mitarbeiter genau seine Zeilen", async () => {
    const n = await verlaufZeilen();
    const alle = async (r) => {
      const ids = [];
      let cur = { am: null, id: null };
      for (let s = 0; s < 20; s += 1) {
        const seite = await als(r, () => q("select server_id, id, ts from public.verlauf_seite(p_vor_am => $1, p_vor_id => $2, p_limit => 500)", [cur.am, cur.id]));
        ids.push(...seite.map((z) => z.id));
        if (seite.length < 500) break;
        cur = { am: seite[seite.length - 1].ts, id: seite[seite.length - 1].server_id };
      }
      return ids;
    };
    for (const r of DISPO) {
      const ids = await alle(r);
      expect(ids.length, r).toBe(n);
      expect(new Set(ids).size, `${r} ohne Doppel`).toBe(n);
    }
    expect((await alle("mitarbeiter")).sort()).toEqual([...MA_ZEILEN].sort());
  });

  it("③ Grenze Volumen : ≤ 500 je Seite, Keyset bei gleichem `am` vollständig, Zeitraum exakt, Limit ≤ 0 → 1", async () => {
    const seite = (p) => als("master", () => q(`select server_id, id, ts from public.verlauf_seite(p_von => $1, p_bis => $2,
      p_vor_am => $3, p_vor_id => $4, p_limit => $5)`, [p.von ?? null, p.bis ?? null, p.am ?? null, p.id ?? null, p.limit ?? null]));
    expect((await seite({ limit: 100000 })).length).toBe(500);
    expect((await seite({})).length).toBe(200);
    expect((await seite({ limit: 0 })).length).toBe(1);
    expect((await seite({ limit: -5 })).length).toBe(1);
    // das Archiv : 1100 Zeilen, je 100 mit gleichem am — Seiten zu 30 mitten durch die Gleichstände
    const von = "2026-09-01T00:00:00Z";
    const bis = "2026-09-12T00:00:00Z";
    const ids = [];
    let cur = {};
    let vorige = null;
    for (let s = 0; s < 100; s += 1) {
      const z = await seite({ von, bis, am: cur.am, id: cur.id, limit: 30 });
      for (const x of z) {
        const k = [new Date(x.ts).getTime(), Number(x.server_id)];
        if (vorige) expect(k[0] < vorige[0] || (k[0] === vorige[0] && k[1] < vorige[1]), "streng absteigend").toBe(true);
        vorige = k;
      }
      ids.push(...z.map((x) => x.id));
      if (z.length < 30) break;
      cur = { am: z[z.length - 1].ts, id: z[z.length - 1].server_id };
    }
    expect(ids.length).toBe(1100);
    expect(new Set(ids).size).toBe(1100);
    expect(ids.every((i) => i.startsWith("zat-"))).toBe(true);
    // Zeitraum : [von, bis) — genau ein Tag = 100 Zeilen
    expect((await seite({ von: "2026-09-03T00:00:00Z", bis: "2026-09-04T00:00:00Z", limit: 500 })).length).toBe(100);
  });

  it("⑤ verlauf-messung.mjs trocken : zählt wie die Übernahme, nur lesend, ohne Werte ; Wache und Erlaubnisliste", async () => {
    const lesenSql = async (sql) => {
      await db.exec("begin transaction read only");
      try { return (await db.query(sql)).rows; } finally { await db.exec("rollback"); }
    };
    const vorher = [await kvAbdruck(), await verlaufZeilen()];
    const aus = await messen(lesenSql);
    for (const [k, v] of Object.entries(aus)) expect(v && v.fehler, k).toBeFalsy();
    const n = MIT_ID + 1;
    const ueb = aus.uebernahme[0];
    // nach ④ : alles übernommen ; dieselbe Zählung wie verlauf_uebernahme_aus_kv(false)
    const fkt = (await q("select public.verlauf_uebernahme_aus_kv(false) r"))[0].r;
    expect({ gelesen: Number(ueb.gelesen), neu: Number(ueb.neu), bereits: Number(ueb.bereits), ohne_id: Number(ueb.ohne_id), unlesbar: ueb.unlesbare_tranchen })
      .toEqual({ gelesen: fkt.gelesen, neu: fkt.neu, bereits: fkt.bereits, ohne_id: fkt.ohne_id, unlesbar: fkt.unlesbare_zeilen });
    expect(Number(ueb.bereits)).toBe(n);
    const fam = Object.fromEntries(aus.kv.map((r) => [r.familie, r]));
    expect(Object.keys(fam).sort()).toEqual(["state:eventlog", "state:eventlog_archiv", "state:eventlog_archiv_stand",
      "state:eventlog_archiv_tag_*", "state:eventlog_stand", "state:eventlog_tag_*"]);
    expect(Number(fam["state:eventlog_archiv_tag_*"].eintraege)).toBe(1100);
    expect(aus.tabelle.reduce((s, r) => s + r.zeilen, 0)).toBe(n);
    expect(aus.schalter[0]).toMatchObject({ read_from_verlauf: "kv", lesezeile_scharf: false });
    expect(aus.partitionen.length).toBeGreaterThan(0);
    expect([await kvAbdruck(), await verlaufZeilen()], "die Messung schreibt nichts").toEqual(vorher);
    const text = tabelle(aus) + JSON.stringify(aus);
    for (const verboten of ["zl-", "zat-", "Prüfer", "z-ma", "2026-09-01T", "_tag_2026", "r-3"]) expect(text, verboten).not.toContain(verboten);
    // Wache : Schreibwörter und mehrere Anweisungen ab ; jede Abfrage des Skripts geht durch
    for (const sql of ["update public.app_state set value = '1'", "select 1; delete from public.event_log",
      "with x as (delete from public.event_log returning 1) select * from x", "select public.verlauf_uebernahme_aus_kv(true)",
      "insert into public.event_idempotenz values ('x')", "do $$ begin end $$",
      "select 1 from public.app_state for update", "with x as (select 1) select pg_advisory_lock(1)", "select setval('s', 1)"]) expect(() => nurLesend(sql), sql).toThrow();
    // Erlaubnisliste : Staging und Prod (nur lesend), sonst EXIT 2 ohne Netz
    expect(refErlaubt(STAGING) && refErlaubt(PRODUKTION)).toBe(true);
    for (const ref of ["", "irgendwas"]) {
      const r = spawnSync(process.execPath, ["scripts/domaenen/verlauf-messung.mjs", "--ref", ref || "x"], { encoding: "utf8", env: { PATH: process.env.PATH } });
      expect(r.status, ref).toBe(2);
    }
    const ohneToken = spawnSync(process.execPath, ["scripts/domaenen/verlauf-messung.mjs", "--ref", STAGING], { encoding: "utf8", env: { PATH: process.env.PATH } });
    expect(ohneToken.status).toBe(2);
  });
});
