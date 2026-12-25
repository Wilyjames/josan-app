// JUMEAU-2 (25.12.2026, ZWILLING-AGIT 4) — quatre événements se ferment quand leur cause est réglée (20261224021600) ; le risque de sécurité jamais seul. Alles ERFUNDEN.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";
import { chatEreignisse } from "../../modules/v2/kanal/chatEreignis.js";
import { lnAbgelehntEreignisse } from "../../modules/zwillingZustand/assistenten.js";
import { fahrzeugKette } from "../../modules/zwillingZustand/objektSchluessel1213.js";
import { kurzHash } from "../../modules/zwillingZustand/kurzHash.js";
import { objektRef } from "../../modules/zwillingRegler/conceptReste/reglerReste.js";
import { abgeleiteteSid } from "../../lib/schichtId.js";

const N = "20261224021600_ereignis_ende_1225", J = JSON.stringify, M = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), I = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
const JETZT = "2026-12-16T09:00:00Z", W = "14.12-20.12.26";
let db;
const q = async (s, p) => (await db.query(s, p)).rows, kv = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, typeof v === "string" ? v : J(v)]);
const schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [J(o)]);
const fakt = (e, o = {}) => q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, erste_am, letzte_am, inhaber, daten) values ($1, 'ereignis', $2, $2, $3, $4, 'x', $5, $6, $6, '{chefin}', $7::jsonb)",
  [`ereignis:${e.art}:${e.objektArt}:${e.objektRef}`.toLowerCase(), e.art, e.objektArt, e.objektRef, e.frist || null, o.am || "2026-12-14T09:00:00Z", J(o.daten || {})]);
const offen = async (art) => (await q("select objekt_ref r from public.zwilling_fakten where herkunft = $1 and offen", [art])).map((x) => x.r).sort(), lauf = async () => (await q("select public.zwilling_ereignis_ende_1225($1::timestamptz) r", [JETZT]))[0].r;
const szene = async (f) => { await db.exec("begin"); try { await db.exec("set local session_replication_role = replica"); await schalter({ "zwilling:selbst_aufraeumen_1223": "an" }); return await f(); } finally { await db.exec("rollback"); } };
const ln = (key) => lnAbgelehntEreignisse([{ key, lnStatus: "abgelehnt", title: "Nord" }])[0], sperr = (sid, art = "sperrpause") => ({ art, objektArt: "schicht", objektRef: objektRef(sid) }), panne = (ref) => ({ art: "panne", objektArt: "fahrzeug", objektRef: ref });
beforeAll(async () => { db = await basisAufbauen(); await db.exec(M); await db.exec(I); await db.exec(M); }, 600_000);
afterAll(async () => { await db?.close(); });

describe("ein Ereignis schließt sich, wenn seine Sache geregelt ist", () => {
  const tag = (sid, st = "") => ["8:00", "", "", "", "", "", st, "", "", "", "", "", "", sid];
  it("Sperrpause : Tag vorbei oder Schicht storniert : zu ; morgen oder unbekannt : bleibt", async () => {
    await szene(async () => {
      await kv(`plan:week:${W}`, { tag: W, monday: "2026-12-14", blocks: [{ t: ["Nord", "Nord", "Nord", "Nord", "Nord", "", ""], d: [tag("s-alt"), tag(""), tag("s-heute"), tag("s-storno", "Storniert"), tag("s-morgen"), null, null], p: [] }] });
      for (const s of ["s-alt", abgeleiteteSid(W, 0, 1), "s-heute", "s-storno", "s-morgen", "s-unbekannt"]) await fakt(sperr(s));
      expect(await lauf()).toEqual({ geschlossen: { sperrpause: 3 }, geoeffnet: 0 }); expect(await offen("sperrpause")).toEqual(["s-heute", "s-morgen", "s-unbekannt"]);
    });
  });
  it("LN abgelehnt : neue Fassung, zurückgenommen, Zeitraum angenommen : zu ; noch abgelehnt : bleibt ; neu abgelehnt : wieder offen", async () => {
    await szene(async () => {
      const k = (b, d) => `${W}|${b}|${d}`, ab = { st: "abgelehnt", ts: "2026-12-14T08:00:00Z", pruefTs: "2026-12-14T09:00:00Z" };
      const S = { [k(0, 0)]: ab, [k(0, 1)]: { st: "hochgeladen", ts: "2026-12-15T08:00:00Z" }, [k(0, 2)]: { st: "geprueft" }, [k(1, 0)]: ab, [k(1, "box")]: { bestaetigt: true, ts: "2026-12-15T10:00:00Z" }, [k(2, 0)]: ab, [k(2, "box")]: { bestaetigt: true, ts: "2026-12-13T10:00:00Z" },
        [k(4, 0)]: ab, [k(4, 1)]: ab, [k(4, "box")]: { bestaetigt: true, ts: "2026-12-15T10:00:00Z", tage: [0], abgelehnteTage: [1] }, [k(5, 0)]: ab, [k(5, 2)]: { st: "hochgeladen", ts: "2026-12-15T10:00:00Z", zeitraum: { von: "2026-12-14", bis: "2026-12-16" } } };
      await kv("state:ln", S); for (const x of [k(0, 0), k(0, 1), k(0, 2), k(1, 0), k(2, 0), k(3, 0), k(4, 0), k(4, 1), k(5, 0)]) await fakt(ln(x));
      expect(await lauf()).toEqual({ geschlossen: { ln_abgelehnt: 6 }, geoeffnet: 0 }); expect(await offen("ln_abgelehnt")).toEqual([ln(k(0, 0)).objektRef, ln(k(2, 0)).objektRef, ln(k(4, 1)).objektRef].sort()); expect((await lauf()).geschlossen).toEqual({});
      await kv("state:ln", { ...S, [k(0, 1)]: ab }); expect(await lauf()).toEqual({ geschlossen: {}, geoeffnet: 1 }); expect(await offen("ln_abgelehnt")).toContain(ln(k(0, 1)).objektRef);
    });
  });
  it("Problem im Chat : gelesen : zu ; noch eine ungelesen : bleibt", async () => {
    const [e] = chatEreignisse([{ schicht: {}, baustelle: "Nord", tag: "2026-12-14" }]), m = (id, rd, ts) => ({ id, from: "ma", topic: "problem", rd, ts });
    await szene(async () => { await kv("state:msgs", [m("1", true, "2026-12-14T08:00:00Z"), m("0", false, "2026-12-01T08:00:00Z"), { id: "9", from: "dispo", topic: "problem", rd: false, ts: "2026-12-15T08:00:00Z" }]); await fakt(e); expect((await lauf()).geschlossen).toEqual({ chat_problem: 1 }); });
    await szene(async () => { await kv("state:msgs", [m("1", true, "2026-12-14T08:00:00Z"), m("2", false, "2026-12-14T10:00:00Z")]); await fakt(e); expect((await lauf()).geschlossen).toEqual({}); });
  });
  it("Panne von Hand gemeldet : alle Pannen des Fahrzeugs erledigt : zu ; eine offen oder keine eingetragen : bleibt", async () => {
    await szene(async () => {
      const p = (id, f, s) => ({ id, typ: "panne", fahrzeugId: f, panneStatus: s, createdAt: "2026-12-14T10:00:00Z" });
      await kv("state:fuhrpark", { fahrzeuge: ["f1", "f2", "f3", "f4"].map((id) => ({ id, kennzeichen: `XX YY ${id}` })), ereignisse: [p("a", "f1", "erledigt"), p("b", "f2", "erledigt"), p("c", "f2", "gemeldet"), p("d", "f4", "erledigt")] });
      for (const r of [kurzHash(fahrzeugKette("f1")), kurzHash(fahrzeugKette("f2")), kurzHash(fahrzeugKette("f3")), objektRef("XX YY f4")]) await fakt(panne(r));
      expect((await lauf()).geschlossen).toEqual({ panne: 2 }); expect(await offen("panne")).toEqual([kurzHash(fahrzeugKette("f2")), kurzHash(fahrzeugKette("f3"))].sort());
    });
  });
  it("Sicherheitsrisiko : nie allein ; Quelle unlesbar oder leer, Schalter aus : nichts schließt sich ; kein Konto darf rufen", async () => {
    await szene(async () => { await kv(`plan:week:${W}`, { tag: W, monday: "2026-12-14", blocks: [{ t: ["Nord"], d: [tag("s-alt")], p: [] }] }); await fakt(sperr("s-alt", "sicherheitsrisiko")); expect((await lauf()).geschlossen).toEqual({}); });
    for (const leer of ["{kaputt", "{}", "[]"]) await szene(async () => { for (const k of ["state:ln", "state:msgs", "state:fuhrpark"]) await kv(k, leer); await fakt(ln(`${W}|0|0`)); await fakt(panne("f1")); await fakt({ art: "chat_problem", objektArt: "baustelle", objektRef: "x1" }); expect((await lauf()).geschlossen).toEqual({}); });
    await szene(async () => { await schalter({ "zwilling:selbst_aufraeumen_1223": "aus" }); expect(await lauf()).toEqual({ aus: true }); });
    expect((await q("select has_function_privilege('authenticated', 'public.zwilling_ereignis_ende_1225(timestamptz)', 'execute') d"))[0].d).toBe(false);
  });
});
