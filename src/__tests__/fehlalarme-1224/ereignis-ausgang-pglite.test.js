// 24.12.2026 (Chef : « Corrige toutes les erreurs. ») — ein gemeldetes Ereignis schließt sich, wenn seine Sache geregelt ist ; eine Glocke ohne ihre Sache geht weg. Alles ERFUNDEN.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";
import { kurzHash } from "../../modules/zwillingZustand/kurzHash.js";
import { ficheEreignis, projektEreignis, baustelleEreignis } from "../../modules/zwillingZustand/n3Emittenten1213.js";

const N = "20261224007500_ereignis_ausgang_1224", lies = (p) => fs.readFileSync(p, "utf8");
const M = lies(`supabase/migrations/${N}.sql`), I = lies(`supabase/rollback/${N}_inverse.sql`), J = JSON.stringify;
const JETZT = "2026-12-16T09:00:00Z";   // Mittwoch
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const kv = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, typeof v === "string" ? v : J(v)]);
const schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [J(o)]);
const fakt = (e, o = {}) => q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, erste_am, letzte_am, inhaber, daten) values ($1, 'ereignis', $2, $2, $3, $4, 'x', $5, $6, $6, '{chefin}', $7::jsonb)",
  [`ereignis:${e.art}:${e.objektArt}:${e.objektRef}`, e.art, e.objektArt, e.objektRef, e.frist || null, o.am || "2026-12-14T09:00:00Z", J(o.daten || {})]);
const offen = async (art) => (await q("select objekt_ref r from public.zwilling_fakten where herkunft = $1 and offen", [art])).map((x) => x.r).sort();
const lauf = async () => (await q("select public.zwilling_ereignis_ausgang_1224($1::timestamptz) r", [JETZT]))[0].r;
const szene = async (f) => { await db.exec("begin"); try { await db.exec("set local session_replication_role = replica"); await schalter({ "zwilling:selbst_aufraeumen_1223": "an", "zwilling:meldungen_ablegen_1223": "an" }); return await f(); } finally { await db.exec("rollback"); } };
const person = (id) => ficheEreignis({ id });
const refs = (...e) => e.map((x) => x.objektRef).sort();
beforeAll(async () => { db = await basisAufbauen(); await db.exec(M); await db.exec(I); await db.exec(M); }, 600_000);
afterAll(async () => { await db?.close(); });

describe("ein Ereignis schließt sich, wenn seine Sache geregelt ist", () => {
  const leute = [{ id: "neu", name: "A" }, { id: "da", name: "B" }, { id: "weg", name: "C", austritt: "2026-12-10" }, { id: "nurstorno", name: "D" }];
  const woche = { tag: "14.12-20.12.26", monday: "2026-12-14", blocks: [
    { t: ["Nord", "", "", "", "", "", ""], d: [null, null, null, null, null, null, null], p: [[[0, "B", "", 0, "da", ""], null, null, null, null, null, null], [null, null, null, [0, "A", "", 0, "neu", ""], null, null, null]] },
    { t: ["Süd", "", "", "", "", "", ""], d: [[0, 0, 0, 0, 0, 0, "Storniert"], null, null, null, null, null, null], p: [[[0, "D", "", 0, "nurstorno", ""], null, null, null, null, null, null]] }] };
  it("Aufnahme : gelöscht, ausgetreten oder schon gearbeitet : zu ; neu, nur morgen geplant oder nur storniert : bleibt", async () => {
    await szene(async () => {
      await kv("app:stammdaten", { mitarbeiter: leute }); await kv("plan:week:14.12-20.12.26", woche);
      for (const id of ["neu", "da", "weg", "nurstorno", "geloescht"]) await fakt(person(id));
      await fakt(person("frisch"), { am: "2026-12-16T08:30:00Z" });   // die Fiche ist noch unterwegs
      expect((await lauf()).geschlossen).toEqual({ aufnahme: 3 });
      expect(await offen("aufnahme")).toEqual(refs(person("neu"), person("nurstorno"), person("frisch")));
      expect((await q("select daten ->> 'abschluss' g from public.zwilling_fakten where not offen")).map((x) => x.g).sort()).toEqual(["Die Person ist ausgetreten", "Die Person steht nicht mehr in den Stammdaten", "Die erste Schicht war schon"]);
      expect((await lauf()).geschlossen).toEqual({});
    });
  });
  it("Stammdaten nicht lesbar oder leer, oder Schalter aus : nichts schließt sich", async () => {
    for (const sd of ["{kaputt", { mitarbeiter: [] }, {}]) await szene(async () => { await kv("app:stammdaten", sd); await fakt(person("geloescht")); await lauf(); expect(await offen("aufnahme")).toHaveLength(1); });
    await szene(async () => { await kv("app:stammdaten", { mitarbeiter: leute }); await schalter({ "zwilling:selbst_aufraeumen_1223": "aus" }); await fakt(person("geloescht")); await lauf(); expect(await offen("aufnahme")).toHaveLength(1); });
  });
  it("Neuer Auftrag, Baustellenende : das Projekt ist weg oder vorbei, die Baustelle zurückgeholt : zu ; sonst bleibt es ; eine Kette behält ihren Fakt", async () => {
    await szene(async () => {
      await kv("app:stammdaten", { mitarbeiter: leute, baustellenArchiv: { "Nord  Bahnhof": { am: "2026-12-14" } } });
      await kv("state:projekte", [{ id: "p1", zeitraum: { bis: "2026-12-31" } }, { id: "p2", zeitraum: { bis: "2026-12-01" } }]);
      const p = (id) => projektEreignis({ id }), b = baustelleEreignis;
      for (const e of [p("p1"), p("p2"), p("p3"), b("Nord Bahnhof"), b("Süd")]) await fakt(e);
      await fakt({ art: "neuer_auftrag", objektArt: "projekt", objektRef: "kette-1" }, { daten: { spiegel: "1" } });
      expect((await lauf()).geschlossen).toEqual({ neuer_auftrag: 2, baustellenende: 1 });
      expect(await offen("neuer_auftrag")).toEqual([p("p1").objektRef, "kette-1"].sort()); expect(await offen("baustellenende")).toEqual([b("Nord Bahnhof").objektRef]);
    });
  });
  it("Nachweis läuft ab : erneuert und geprüft oder gelöscht : zu ; erneuert, aber nicht geprüft : bleibt", async () => {
    await szene(async () => {
      const d = (id, ma, bis, o = {}) => ({ id, mitarbeiterId: ma, typId: "t", ablaufAm: bis, ...o }), ok = { pruefung: { status: "geprueft" } };
      await kv("state:qualis", [{ id: "q1", ablauf: "2027-01-04" }]);
      await kv("state:verwaltung", { maDokumente: [d("a", "m1", "2027-01-01"), d("a2", "m1", "2028-01-01", ok), d("b", "m2", "2027-01-02"), d("b2", "m2", "2028-01-01"), d("c", "m3", "2027-01-03", { deletedAt: "2026-12-15" })] });
      const e = (n) => ({ art: "nachweis_ablauf", objektArt: "dokument", objektRef: kurzHash("nachweis|" + n), frist: `2027-01-0${n}` });
      for (const n of [1, 2, 3, 4]) await fakt(e(n));
      expect((await lauf()).geschlossen).toEqual({ nachweis_ablauf: 2 }); expect(await offen("nachweis_ablauf")).toEqual(refs(e(2), e(4)));
    });
  });
});

describe("eine Glocke ohne ihre Sache geht weg", () => {
  it("die Aktion des alten Ablaufs ist gelöscht, die Aufgabe gibt es nicht mehr : zurückgezogen ; sonst bleibt sie", async () => {
    await szene(async () => {
      const g = (typ, quelle, am = "2026-12-02T08:00:00Z") => q("insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, quelle_id, created_at) values ($1, $2, 'wichtig', 'x', 'x', $3, $4)", [KONTEN.chefin.sub, typ, quelle, am]);
      const da = (await q("insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, stufe, zustand) values ('probe', 'erinnern', 'probe', 1, 'a', 1, 'ausgefuehrt') returning id"))[0].id;
      await kv("state:koordination", { todos: [{ id: "t1", status: "offen" }] });
      await g("netz_motor", "netz:motor:00000000-0000-4000-9000-000000000001"); await g("netz_motor", `netz:motor:${da}`); await g("netz_motor", "netz:digest:x:2026-12-15");
      await g("netz_motor", "netz:motor:00000000-0000-4000-9000-000000000002", "2026-12-16T08:59:00Z");
      await g("aufgabe_zugewiesen", "aufgabe-zugewiesen:t1:qm"); await g("aufgabe_zugewiesen", "aufgabe-zugewiesen:t9:qm");
      await g("aufgabe_zugewiesen", "alt-ohne-aufgabe", "2026-12-10T08:00:00Z"); await g("aufgabe_geloescht", "weg-alt", "2026-11-20T08:00:00Z"); await g("aufgabe_geloescht", "weg-neu", "2026-12-10T08:00:00Z"); await g("aufgabe_zugewiesen", "alt-ohne-aufgabe-2", "2026-11-20T08:00:00Z");
      expect((await lauf()).glocken).toBe(4);
      expect((await q("select quelle_id i from public.notifications where zurueckgezogen_am is not null")).map((x) => x.i).sort()).toEqual(["alt-ohne-aufgabe-2", "aufgabe-zugewiesen:t9:qm", "netz:motor:00000000-0000-4000-9000-000000000001", "weg-alt"]);
      await kv("state:koordination", "{kaputt"); await g("aufgabe_zugewiesen", "aufgabe-zugewiesen:t8:qm"); expect((await lauf()).glocken).toBe(0);
    });
  });
});

describe("eine Panne schweigt nicht, wenn die Fahrzeugliste nicht gelesen ist", () => {
  it("keine Liste : die Panne bleibt gesagt ; Liste da und Fahrzeug fort : still", async () => {
    for (const [fahrzeuge, n] of [[undefined, 1], [[], 0], [[{ id: "FZ-1" }], 1], [[{ id: "FZ-1", status: "stillgelegt" }], 0]]) await szene(async () => {
      await schalter({ "concept:v2_ereignisse_r10_1218": "an" }); await kv("state:fuhrpark", { ...(fahrzeuge ? { fahrzeuge } : {}), ereignisse: [{ typ: "panne", fahrzeugId: "FZ-1", createdAt: "2026-12-16T08:00:00Z" }] });
      expect((await q("select public.v2_ereignisse_r10_ticken($1::timestamptz) r", [JETZT]))[0].r.aus).toBe(false);
      expect(await offen("panne")).toHaveLength(n);
    });
  });
});
