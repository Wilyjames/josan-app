// ============================================================
//  ZWILLING-SMART-3 (24.12.2026) · T3, LA NUIT AU SERVEUR : la migration 20261224015900 et la fonction « zwilling-nacht » (le PAQUET déployé), sur le monde de banc.
//  Le même résultat que le calcul de l'app en un trait ; aucune écriture dans le plan ; une tranche à la fois ; les noms effacés à la fin.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { wocheBauen } from "../../../scripts/planspiel-abnahme-1222/woche.mjs";
import { buendel, ZIEL } from "../../../scripts/zwilling-nacht-buendel-1224.mjs";
import { nachtLauf, nachtMessen, standLesen, eingangBauen } from "../../../supabase/functions/zwilling-nacht/rechner.gen.js";
import { probeRechnen } from "../../modules/zwillingNacht/probe.js";
import { merkAus } from "../../modules/zwillingNacht/merken.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../modules/v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../modules/fuhrpark/logic.js";
import { sitzplaetze } from "../../modules/fahrgemeinschaft/sitze.js";
import { artikelStand, materialVerlauf } from "../../modules/material/logic.js";
import { suchLinks, suchFiche } from "../../modules/unterkunft/entscheidung.js";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", f), "utf8"));
const NAME = "20261224015900_zwilling_nacht_server_1224", MIG = lies(`migrations/${NAME}.sql`), INV = lies(`rollback/${NAME}_inverse.sql`), AN = "zwilling:nacht_server_1224";
let db, heute, morgen;
const q = async (s, p) => (await db.query(s, p)).rows, eins = async (s, p) => Object.values((await q(s, p))[0])[0];
const karte = (o) => q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(o)]);
const karteLesen = () => eins("select value from public.app_config where key = 'read_from'");
const lauf = async () => (await q("select * from public.zwilling_nacht_lauf"))[0] || null;
const quelle = { appState: async (k) => { const r = await q("select value from public.app_state where key = $1", [k]); return r.length ? r[0].value : null; }, tuer: async () => null, standardwerte: async () => [],
  praefix: async (p) => Object.fromEntries((await q("select key, value from public.app_state where key like $1", [`${p}%`])).map((z) => [z.key, typeof z.value === "string" ? JSON.parse(z.value) : z.value])),
  planWochen: () => q("select tag, to_char(monday,'YYYY-MM-DD') monday from public.plan_wochen where kopf is not null and deleted_at is null order by monday"),
  planWochenLesen: async (m) => (await eins("select public.netz_plan_wochen_lesen($1::date[])", [m])) || [] };
const teile = (o = {}) => ({ karteLesen, standHolen: ({ karte: k, heute: h }) => standLesen({ db: quelle, karte: k, heute: h }), nehmen: () => eins("select public.zwilling_nacht_nehmen()"),
  speichern: (m, p) => eins("select public.zwilling_nacht_speichern($1, $2::jsonb)", [m, JSON.stringify(p)]), scheitern: (m, g) => q("select public.zwilling_nacht_scheitern($1, $2)", [m, g]), ...o });
const plan = async () => JSON.stringify([await q("select tag, version, struktur_hash from public.plan_wochen order by tag"), await q("select key, md5(value) m from public.app_state order by key")]);

beforeAll(async () => {
  const w = await weltBauen({ log: () => {} }); db = w.db; await wocheBauen(db, { tags: w.tags, konten: KONTEN });
  await db.exec(`drop schema if exists cron cascade; create schema cron; create table cron.job (jobid bigint generated always as identity primary key, jobname text unique, schedule text, command text);
    create function cron.schedule(n text, s text, c text) returns bigint language sql as $$ insert into cron.job (jobname, schedule, command) values (n, s, c) returning jobid $$;
    create function cron.unschedule(n text) returns boolean language sql as $$ delete from cron.job where jobname = n returning true $$;`);
  await db.exec(MIG); await db.exec(MIG);
  heute = await eins("select (now() at time zone 'Europe/Berlin')::date::text"); morgen = await eins("select ((now() at time zone 'Europe/Berlin')::date + 1)::text");
}, 600000);
afterAll(async () => { schalterLeserSetzen(null); _werkzeugeLeeren(); if (db) await db.close(); });
beforeEach(async () => { await q("delete from public.zwilling_nacht_lauf"); await q("delete from public.zwilling_nacht_probe"); await karte({ [AN]: "an", "zwilling:nacht_probe_1224": "an", "zwilling:nacht_teilen_1224": "an" }); });

describe("la nuit au serveur", () => {
  it("le paquet vient du code du jour, n'importe plus rien, reste petit", async () => {
    const t = fs.readFileSync(ZIEL, "utf8"); expect(t === (await buendel())).toBe(true); expect(t).not.toMatch(/\bfrom\s*["']/); expect(t.length).toBeLessThan(1_500_000);
  }, 60000);
  it("les prix connus entrent dans le calcul, comme sur la page ; une source tombée : la nuit se calcule sans eux ; aucun montant dans le résultat", async () => {
    const k = await karteLesen(), mit = await standLesen({ db: quelle, karte: k, heute }), ohne = await standLesen({ db: { ...quelle, praefix: async () => { throw new Error("zu"); } }, karte: k, heute });
    expect(Object.keys(mit.preise).sort()).toEqual(["bett", "km", "kmMatrix", "kmh", "nacht", "standard", "tarif"]); expect(ohne.preise).toBe(undefined); expect(ohne.weeks.length).toBe(mit.weeks.length); expect("preis" in mit.sd).toBe(false);
    const EIN = eingangBauen(mit, Date.now()); expect(EIN.preise).toEqual(mit.preise); expect("preise" in EIN.stand).toBe(false);
    expect(JSON.stringify(await nachtMessen({ karteLesen, standHolen: async () => mit, heute, tag: morgen, vergleich: true }))).not.toMatch(/preis|tarif|€/i);
  }, 120000);
  it("clé éteinte : seule la carte est lue, rien n'est écrit ; le tic ne fait rien", async () => {
    await karte({ [AN]: "aus" }); const nein = () => { throw new Error("gelesen"); };
    expect(await nachtLauf(teile({ standHolen: nein, nehmen: nein }))).toEqual({ aus: true }); expect(await eins("select public.zwilling_nacht_ticken()")).toBe("aus"); expect(await eins("select public.zwilling_nacht_nehmen()")).toEqual({ grund: "aus" }); expect(await lauf()).toBe(null);
  });
  it("de tranche en tranche : le même souvenir que le calcul de l'app en un trait ; le plan n'a pas bougé ; les noms sont effacés", async () => {
    const vorher = await plan(), T = Date.now(), k = await karteLesen(), EIN = eingangBauen(await standLesen({ db: quelle, karte: k, heute }), T), schritte = [];
    let n = 0; const uhr = () => (n += 400);   // deux pannes par tranche, au plus
    for (let i = 0; i < 60; i++) { const r = await nachtLauf(teile({ jetzt: () => T, uhr })); schritte.push(r); if (r.grund) break; if (i === 0) expect((await lauf()).eingang).toContain("mitarbeiter"); }
    expect(schritte[0]).toMatchObject({ schritt: "eingang" }); expect(schritte.at(-1)).toEqual({ aus: false, grund: "fertig" }); expect(schritte[0].pannen).toBeGreaterThan(2); expect(schritte.length).toBeGreaterThan(3);   // un samedi, le monde inventé n'a que trois pannes : encore deux tranches
    schalterLeserSetzen(() => k); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, artikelStand, materialVerlauf, suchLinks, suchFiche });
    const soll = JSON.parse(JSON.stringify(merkAus(probeRechnen(EIN, { tag: morgen }), T))), z = (await q("select merk, gerechnet_von from public.zwilling_nacht_probe where tag = $1", [morgen]))[0];
    expect(z.merk.plaene).toEqual(soll.plaene); expect(z.merk.zahl).toEqual(soll.zahl); expect(z.merk.geprueft).toEqual(soll.geprueft); expect(z.merk).toMatchObject({ v: 1, heute, tag: morgen }); expect(z.gerechnet_von).toBe(null);
    expect(await lauf()).toMatchObject({ stand: "fertig", eingang: null, proben: null, marke: null }); expect(await plan()).toBe(vorher);
  }, 120000);
  it("sans la paie : l'entrée gardée ne porte aucun champ de paie", async () => {
    const s = await standLesen({ db: quelle, karte: await karteLesen(), heute }); expect(Object.keys(s.sd).filter((x) => /loehne|social|zuschlaege|funktionsZusaetze|vma|preis/.test(x))).toEqual([]);
    expect(s.weeks.length).toBeGreaterThan(3); expect(s.weeks.length).toBeLessThan(10); expect(Array.isArray(s.maDokumente)).toBe(true);
  });
  it("une tranche à la fois ; une réponse en retard n'écrit rien ; deux échecs : « fehler », et les noms partent", async () => {
    const a = await eins("select public.zwilling_nacht_nehmen()"); expect(a.marke).toBeTruthy(); expect(await eins("select public.zwilling_nacht_nehmen()")).toEqual({ grund: "laeuft" });
    expect(await eins("select public.zwilling_nacht_speichern(gen_random_uuid(), '{}'::jsonb)")).toEqual({ gespeichert: false, grund: "marke" });
    await q("select public.zwilling_nacht_speichern($1, $2::jsonb)", [a.marke, JSON.stringify({ eingang: '{"x":"Name"}', proben: [{ art: "person", id: "p1" }], ms: 5 })]);
    const weg = teile({ speichern: async () => { throw new Error("weg"); } }); await q("update public.zwilling_nacht_lauf set eingang = '{'");
    await expect(nachtLauf(weg)).rejects.toThrow(); expect((await lauf()).grund).toBe("abbruch"); await expect(nachtLauf(weg)).rejects.toThrow();
    expect(await nachtLauf(weg)).toEqual({ aus: false, grund: "fehler" }); expect(await lauf()).toMatchObject({ stand: "fehler", eingang: null, proben: null }); expect(await q("select 1 from public.zwilling_nacht_probe")).toEqual([]);
  });
  it("rien de libre n'entre ; une tranche à la mauvaise place est refusée", async () => {
    const a = await eins("select public.zwilling_nacht_nehmen()"); await q("select public.zwilling_nacht_speichern($1, $2::jsonb)", [a.marke, JSON.stringify({ eingang: "{}", proben: [1, 2], ms: 5 })]);
    const b = await eins("select public.zwilling_nacht_nehmen()"), s = (t) => eins("select public.zwilling_nacht_speichern($1, $2::jsonb)", [b.marke, JSON.stringify({ teile: t })]);
    await expect(s([{ i: 1, art: "person", id: "abc", zustand: "ruhig" }])).rejects.toThrow(/Stelle/); await expect(s([{ i: 0, art: "person", id: "Name Nachname", zustand: "ruhig" }])).rejects.toThrow(/Stelle/); await expect(s([])).rejects.toThrow(/Stelle/);
    expect(await s([{ i: 0, art: "person", id: "abc", zustand: "ruhig", plan: "", frei: "Name" }])).toEqual({ gespeichert: true, fertig: false }); expect(JSON.stringify((await lauf()).teile)).not.toContain("Name");
  });
  it("un calcul plus frais d'un bureau n'est pas remplacé", async () => {
    await q("insert into public.zwilling_nacht_probe (tag, merk, gerechnet_am) values ($1, '{\"v\":9}', now() + interval '1 minute')", [morgen]); const a = await eins("select public.zwilling_nacht_nehmen()");
    expect(await eins("select public.zwilling_nacht_speichern($1, $2::jsonb)", [a.marke, JSON.stringify({ eingang: "{}", proben: [], ms: 5 })])).toEqual({ gespeichert: true, fertig: true }); expect((await q("select merk from public.zwilling_nacht_probe"))[0].merk).toEqual({ v: 9 });
  });
  it("l'horloge : 02:10–03:40 à Berlin, été comme hiver ; sans adresse, elle le dit ; finie, elle n'appelle plus", async () => {
    const t = (x) => eins("select public.zwilling_nacht_ticken($1::timestamptz)", [x]);
    for (const x of ["2026-12-25T01:09:59Z", "2026-12-25T02:40:00Z", "2026-07-01T00:09:59Z", "2026-07-01T01:40:00Z"]) expect(await t(x), x).toBe("nicht_jetzt"); for (const x of ["2026-12-25T01:10:00Z", "2026-07-01T00:10:00Z"]) expect(await t(x), x).toBe("url_fehlt");
    await q("insert into public.zwilling_nacht_lauf (tag, stand) values ('2026-12-26', 'fertig')"); expect(await t("2026-12-25T01:30:00Z")).toBe("fertig");
    expect(await q("select jobname, schedule from cron.job")).toEqual([{ jobname: "zwilling-nacht", schedule: "* 0-2 * * *" }]);
  });
  it("les droits : personne d'autre que le service ; la table fermée à tous", async () => {
    for (const f of ["zwilling_nacht_nehmen()", "zwilling_nacht_speichern(uuid,jsonb)", "zwilling_nacht_scheitern(uuid,text)", "zwilling_nacht_tor(text,text)"]) expect(await q("select has_function_privilege('anon', $1, 'execute') a, has_function_privilege('authenticated', $1, 'execute') b, has_function_privilege('service_role', $1, 'execute') c", [`public.${f}`]), f).toEqual([{ a: false, b: false, c: true }]);
    for (const r of ["anon", "authenticated", "service_role"]) expect(await eins("select has_table_privilege($1, 'public.zwilling_nacht_lauf', 'select')", [r]), r).toBe(false); expect(await eins("select public.zwilling_nacht_tor('1', 'x')")).toBe(false);
  });
  it("la mesure à blanc : des nombres seulement, rien n'est écrit, même clé éteinte", async () => {
    await karte({ [AN]: "aus" }); const vorher = await plan(), r = await nachtMessen({ ...teile(), heute, tag: morgen }); expect(r).toMatchObject({ messen: true, gelesen: true }); expect(r.pannen).toBeGreaterThan(2); expect(r.scheibe.bis).toBeGreaterThan(0);
    expect(JSON.stringify(r)).not.toMatch(/Testmann|pa-ma/); expect(await lauf()).toBe(null); expect(await plan()).toBe(vorher);
  });
  it("à côté de la page : les mêmes empreintes que le souvenir gardé par un bureau, écart 0 ; aucun nom", async () => {
    const k = await karteLesen(), T = Date.now(), stand = await standLesen({ db: quelle, karte: k, heute }); let n = 0;
    const r = await nachtMessen({ ...teile(), heute, tag: morgen, vergleich: true, jetzt: () => T, uhr: () => (n += 0.01) }); expect(r.scheibe.bis).toBe(r.pannen); expect(JSON.stringify(r)).not.toMatch(/Testmann|pa-ma/);
    schalterLeserSetzen(() => k); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, artikelStand, materialVerlauf, suchLinks, suchFiche }); const merk = merkAus(probeRechnen(eingangBauen(stand, T), { tag: morgen }), T);
    await q("insert into public.zwilling_nacht_probe (tag, merk, gerechnet_am) values ($1, $2::jsonb, now()) on conflict (tag) do update set merk = excluded.merk", [morgen, JSON.stringify(merk)]);
    const sql = (inhalt) => q(`with server as (select x from jsonb_array_elements(($1::jsonb) -> 'plaene') x), seite as (select x from public.zwilling_nacht_probe p, jsonb_array_elements(p.merk -> 'plaene') x where p.tag = ($1::jsonb ->> 'tag')::date)
      select (select count(*) from (select x from server except select x from seite) a)::int nur_server, (select count(*) from (select x from seite except select x from server) b)::int nur_seite, (select count(*) from server)::int server, (select count(*) from seite)::int seite`, [JSON.stringify(inhalt)]);
    const g = (await sql(r))[0]; expect(g).toMatchObject({ nur_server: 0, nur_seite: 0 }); expect(g.server).toBe(g.seite); expect(g.server).toBeGreaterThan(2); expect((await sql({ ...r, plaene: r.plaene.slice(1) }))[0].nur_seite).toBe(1);
  }, 120000);
  it("l'inverse retire tout, et se rejoue", async () => {
    await db.exec(INV); await db.exec(INV); expect(await eins("select to_regclass('public.zwilling_nacht_lauf')")).toBe(null); expect(await q("select 1 from cron.job")).toEqual([]); await db.exec(MIG); expect(await lauf()).toBe(null);
  });
});
