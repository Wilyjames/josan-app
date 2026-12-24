// =============================================================================
// Z1 LOT N3 (13.12.2026) — MOYEN « 4→5 LN manquant » : « LN der KW fehlt » au serveur pour les AUTRES modes de LN
// (business:ln_kw_fehlt_alle_modi_1213, migration 20261213200600). Le banc reproduit le défaut (le filet Büro ignore un
// Kasten hors infrago_buero ; clé AUS : rien), puis le corrige (clé AN : cloche, couverture classique, retrait, droits).
// DONNÉES FICTIVES seulement.
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";

const KEY = "business:ln_kw_fehlt_alle_modi_1213";
const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function probe(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }
const karte = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(werte)]);
const setzen = (key, wert) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, J(wert)]);

// une journée compacte : 0 uhrzeit · 1 kunde · 2 anr · 3 ln · 6 status · 10 Projekt-Nr. ; ligne d'Einsatz [funktion, gemeldet, abgerechnet, auto]
const tag = (pnr = "", status = "", ln = "") => ["07:00-16:00", "Musterkunde", "", ln, "", "", status, "", "", "", pnr, "", ""];
const leer = () => ["", "", "", "", "", "", "", "", "", "", "", "", ""];
const kasten = (titel, d, besetzt) => ({ a: "Musterweg 1", rn: "", t: Array.from({ length: 7 }, () => titel), d,
  p: [Array.from({ length: 7 }, (_, i) => (besetzt.includes(i) ? ["SiPo", "ma-fiktiv-1", "", false] : ["", "", "", false]))], m: [] });
const WTAG = "14.12-20.12.26";
// Kasten 0 : Standard (aucun projet), Mo–Mi besetzt ; Kasten 1 : projet Büro (son filet à lui) ; Kasten 2 : Mo besetzt, Di Storniert ;
// Kasten 3 : la croix LN au plan le lundi (couvert) ; Kasten 4 : planifié SANS personne (ne compte pas)
const KW51 = () => ({ tag: WTAG, monday: "2026-12-14", blocks: [
  kasten("Ort Gamma", [tag(), tag(), tag(), leer(), leer(), leer(), leer()], [0, 1, 2]),
  kasten("Ort Beta", [tag("P-900002"), leer(), leer(), leer(), leer(), leer(), leer()], [0]),
  kasten("Ort Kappa", [tag(), tag("", "Storniert"), leer(), leer(), leer(), leer(), leer()], [0, 1]),
  kasten("Ort Lambda", [tag("", "", "X"), leer(), leer(), leer(), leer(), leer(), leer()], [0]),
  kasten("Ort My", [tag(), leer(), leer(), leer(), leer(), leer(), leer()], []),
] });
const PROJEKTE = [{ id: "proj-b", titel: "Projekt Süd", kunde: "Musterkunde", pnr: "P-900002", anrs: [], ln_modus: "infrago_buero" }];
async function welt(werte, { ln = {}, doks = [] } = {}) {
  await karte(werte);
  await setzen("state:projekte", PROJEKTE);
  await setzen("state:dokumente", doks);
  await setzen("state:ln", ln);
  const r = await als(db, "chefin", async () => (await q("select public.plan_woche_schreiben($1, $2::jsonb, null) r", [WTAG, J(KW51())]))[0].r);
  expect(r && r.ok !== false, J(r)).toBe(true);
}
const pruefen = async (heute = "2026-12-21") => (await q("select public.n3_ln_kw_fehlt_alle_pruefen($1::date) r", [heute]))[0].r;
const glocken = () => q(`select n.an, n.titel, n.text, n.prioritaet::text p, n.quelle_id, n.zurueckgezogen_am is not null weg, p.drole
  from public.notifications n join public.profiles p on p.id = n.empfaenger_id where n.typ = 'ln_kw_fehlt' order by n.quelle_id, p.drole`);
const quellen = (g) => [...new Set(g.filter((x) => !x.weg).map((x) => x.quelle_id))];

beforeAll(async () => { db = await basisAufbauen(); }, 600000);
afterAll(async () => { await db?.close(); });

describe("① le défaut : le filet Büro ignore le Kasten hors infrago_buero ; clé AUS : rien", () => {
  it("filet Büro AN : seule la box du projet Büro sonne — « Ort Gamma » (Standard) n'a aucune cloche", async () => {
    const g = await probe(async () => { await welt({ "ln:offenbach_signal_1208": "an", "ln:projekt_buero_1203": "an" });
      await q("select public.ln_offenbach_ln_fehlt_pruefen('2026-12-21'::date)"); return glocken(); });
    expect(quellen(g)).toEqual(["ln-kw-fehlt:proj-b:2026-W51:b1"]);
  });
  it("clé AUS : « aus » sans lecture, aucune cloche", async () => {
    const r = await probe(async () => { await welt({}); return { r: await pruefen(), g: await glocken() }; });
    expect(r).toEqual({ r: { aus: true }, g: [] });
  });
});

describe("② clé AN : la cloche pour les autres modes", () => {
  it("Kasten 0 (3 jours) et 2 (1 jour : Storniert dispensé) → LN-Management ET Leitung ; Büro, croix LN, sans personne : rien", async () => {
    const r = await probe(async () => { await welt({ [KEY]: "an" }); return { r: await pruefen(), g: await glocken() }; });
    expect(r.r).toMatchObject({ kw: "2026-W51", kaesten: 2 });
    expect(quellen(r.g)).toEqual(["ln-kw-fehlt-alle:2026-W51:b0", "ln-kw-fehlt-alle:2026-W51:b2"]);
    const a = r.g.filter((x) => x.quelle_id.endsWith(":b0"));
    expect(a.map((x) => [x.drole, x.an])).toEqual([["chefin", "dispo:chefin"], ["lnb", "dispo:lnb"], ["master", "dispo:lnb"]]);
    for (const x of a) expect(x).toMatchObject({ titel: "LN der KW 51 noch nicht erzeugt", text: "Ort Gamma · KW 51/2026 · 3 Tage ohne LN", p: "wichtig" });
    expect(r.g.find((x) => x.quelle_id.endsWith(":b2")).text).toBe("Ort Kappa · KW 51/2026 · 1 Tag ohne LN");
  });
  it("rejouer = aucune cloche de plus ; les deux filets ensemble ne se doublent pas (Büro garde b1, celui-ci b0/b2)", async () => {
    const r = await probe(async () => {
      await welt({ [KEY]: "an", "ln:offenbach_signal_1208": "an", "ln:projekt_buero_1203": "an" });
      await pruefen(); await q("select public.ln_offenbach_ln_fehlt_pruefen('2026-12-21'::date)");
      const n = (await glocken()).length;
      const z = await pruefen(); await q("select public.ln_offenbach_ln_fehlt_pruefen('2026-12-21'::date)");
      return { n, n2: (await glocken()).length, z, g: await glocken() };
    });
    expect(r.n2).toBe(r.n);
    expect(r.z.glocken).toBe(0);
    expect(quellen(r.g)).toEqual(["ln-kw-fehlt-alle:2026-W51:b0", "ln-kw-fehlt-alle:2026-W51:b2", "ln-kw-fehlt:proj-b:2026-W51:b1"]);
  });
});

describe("③ la couverture classique ; le retrait quand le LN arrive", () => {
  it("un LN de box au magasin (state:ln « <tag>|0|box ») couvre le Kasten 0 ; refusé (abgelehnt) : ne couvre pas", async () => {
    const ok = await probe(async () => { await welt({ [KEY]: "an" }, { ln: { [`${WTAG}|0|box`]: { st: "hochgeladen", fileId: "f-1" } } }); await pruefen(); return quellen(await glocken()); });
    expect(ok).toEqual(["ln-kw-fehlt-alle:2026-W51:b2"]);
    const nein = await probe(async () => { await welt({ [KEY]: "an" }, { ln: { [`${WTAG}|0|box`]: { st: "abgelehnt" } } }); await pruefen(); return quellen(await glocken()); });
    expect(nein).toContain("ln-kw-fehlt-alle:2026-W51:b0");
  });
  it("un LN par jour couvre ce jour seulement : 2 des 3 jours couverts → « 1 Tag ohne LN »", async () => {
    const g = await probe(async () => { await welt({ [KEY]: "an" }, { ln: { [`${WTAG}|0|0`]: { st: "geprueft" }, [`${WTAG}|0|1`]: { st: "hochgeladen" } } }); await pruefen(); return glocken(); });
    expect(g.find((x) => x.quelle_id.endsWith(":b0")).text).toBe("Ort Gamma · KW 51/2026 · 1 Tag ohne LN");
  });
  it("un document LN né du plan (sids) couvre son jour", async () => {
    const g = await probe(async () => {
      await welt({ [KEY]: "an" });
      const sids = (await q(`select public.netz_plan_sid(case when s.sid is null then 'null'::jsonb else to_jsonb(s.sid) end, w.kopf ->> 'tag', b.block_index, s.wochentag) sid
                              from public.schichten s join public.plan_bloecke b on b.id = s.block_id join public.plan_wochen w on w.id = b.woche_id
                              where w.monday = '2026-12-14' and b.block_index = 2 and s.wochentag = 0`)).map((x) => x.sid);
      expect(sids.length && sids[0]).toBeTruthy();
      await setzen("state:dokumente", [{ id: "d-1", vorlage: "LN-ABGELEITET", sids, zustand: "Entwurf" }]);
      await pruefen(); return quellen(await glocken());
    });
    expect(g).toEqual(["ln-kw-fehlt-alle:2026-W51:b0"]);
  });
  it("le LN arrive après la cloche : le passage suivant la retire (jamais effacée)", async () => {
    const r = await probe(async () => {
      await welt({ [KEY]: "an" }); await pruefen();
      await setzen("state:ln", { [`${WTAG}|0|box`]: { st: "hochgeladen" } });
      const z = await pruefen();
      return { z, g: await glocken() };
    });
    expect(r.z.zurueckgezogen).toBe(3);   // trois destinataires du Kasten 0
    expect(r.g.filter((x) => x.quelle_id.endsWith(":b0")).every((x) => x.weg)).toBe(true);
    expect(r.g.filter((x) => x.quelle_id.endsWith(":b2")).every((x) => !x.weg)).toBe(true);
  });
});

describe("③b un jour refusé dans une carte acceptée (20261224004000)", () => {
  const nein = { st: "abgelehnt", ts: "2026-12-15T08:00:00.000Z", pruefTs: "2026-12-15T09:00:00.000Z" }, box = { st: "geprueft", bestaetigt: true, tage: [0, 2], abgelehnteTage: [1], ts: "2026-12-16T08:00:00.000Z" };
  const lauf = (ln) => probe(async () => { await welt({ [KEY]: "an" }, { ln: Object.fromEntries(Object.entries(ln).map(([k, v]) => [`${WTAG}|0|${k}`, v])) }); await pruefen(); const g = (await glocken()).find((x) => x.quelle_id.endsWith(":b0") && !x.weg); return g ? g.text : null; });
  it("le jour refusé est relancé, lui seul", async () => { expect(await lauf({ box, 1: nein })).toBe("Ort Gamma · KW 51/2026 · 1 Tag ohne LN"); });
  it("le nouveau LN du jour, ou un LN plus neuf qui le couvre par sa période : plus rien", async () => {
    expect(await lauf({ box, 1: { st: "hochgeladen", ts: "2026-12-17T08:00:00.000Z" } })).toBeNull();
    const z = { von: "2026-12-14", bis: "2026-12-16" };
    expect(await lauf({ box, 1: nein, 2: { st: "hochgeladen", ts: "2026-12-17T08:00:00.000Z", zeitraum: z } })).toBeNull();
    expect(await lauf({ box, 1: nein, 2: { st: "hochgeladen", ts: "2026-12-14T08:00:00.000Z", zeitraum: z } })).toContain("1 Tag ohne LN");   // plus vieux que le refus
  });
  it("une carte sans note se lit comme hier", async () => { expect(await lauf({ box: { st: "geprueft", bestaetigt: true }, 1: nein })).toBeNull(); });
  it("aller, retour, aller : rejouable, droits inchangés", async () => {
    const sql = (o, n) => fs.readFileSync(path.join(process.cwd(), `supabase/${o}/20261224004000_ln_kw_fehlt_abgelehnter_tag_1224${n}.sql`), "utf8"), fn = async () => (await q("select prosrc s, proacl::text a from pg_proc where proname = 'n3_ln_kw_fehlt_alle_kaesten'"))[0];
    await probe(async () => { const neu = await fn(); expect(neu.s).toContain("abgelehnteTage"); await db.exec(sql("rollback", "_inverse")); const alt = await fn(); expect(alt.s).not.toContain("abgelehnteTage"); await db.exec(sql("rollback", "_inverse"));
      await db.exec(sql("migrations", "")); await db.exec(sql("migrations", "")); expect(await fn()).toEqual(neu);
      const roh = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261213200600_n3_ln_kw_fehlt_alle.sql"), "utf8"); expect(roh.replace(/\r/g, "")).toContain(alt.s.trim()); });
  });
});

describe("④ droits, migration, inverse", () => {
  it("personne côté client : MA, LN-Management, Leitung refusés (42501) ; anon non plus", async () => {
    for (const k of ["ma", "lnb", "chefin"]) {
      expect(await code(als(db, k, () => db.query("select public.n3_ln_kw_fehlt_alle_pruefen('2026-12-21'::date)")))).toBe("42501");
      expect(await code(als(db, k, () => db.query("select public.n3_ln_kw_fehlt_alle_ticken()")))).toBe("42501");
    }
    expect((await q("select has_function_privilege('anon', 'public.n3_ln_kw_fehlt_alle_kaesten(date, jsonb, jsonb, jsonb)', 'execute') a"))[0].a).toBe(false);
  });
  it("le texte de la migration : aucun DELETE, aucune table de paie, aucun grant au client", () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261213200600_n3_ln_kw_fehlt_alle.sql"), "utf8")
      .split("\n").filter((l) => !/^\s*--/.test(l)).join("\n");
    expect(sql).not.toMatch(/\bdelete\b/i);
    expect(sql).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel/i);
    expect(sql).not.toMatch(/grant [^;]* to [^;]*(authenticated|anon)/i);
  });
  it("l'inverse : refusé clé AN ; clé AUS : fonctions retirées, cloches intactes", async () => {
    const inv = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261213200600_n3_ln_kw_fehlt_alle_inverse.sql"), "utf8");
    const r = await probe(async () => {
      await welt({ [KEY]: "an" }); await pruefen();
      await db.exec("savepoint inv");
      const refus = await code(db.exec(inv));
      await db.exec("rollback to savepoint inv");
      await q(`update public.app_config set value = value - '${KEY}' where key = 'read_from'`);
      const vor = (await glocken()).length;
      await db.exec(inv);
      return { refus, vor, nach: (await glocken()).length, f: (await q("select to_regprocedure('public.n3_ln_kw_fehlt_alle_pruefen(date)') f"))[0].f };
    });
    expect(r.refus).toBe("55000");
    expect(r.nach).toBe(r.vor);
    expect(r.vor).toBeGreaterThan(0);
    expect(r.f).toBeNull();
  });
  it("la fiche existe", () => {
    expect(fs.existsSync(path.join(process.cwd(), "docs/schalter/business-ln-kw-fehlt-alle-modi-1213.md"))).toBe(true);
  });
});
