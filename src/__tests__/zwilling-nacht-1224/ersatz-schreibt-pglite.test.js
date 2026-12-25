// ============================================================
//  ZWILLING-SMART-3 (25.12.2026) · T5, l'Ersatz ÉCRIT par le serveur : la migration 20261224016800 et le PAQUET déployé, sur le monde de banc.
//  La même case, la même chaîne que l'app, sous « Wily (automatisch) » ; l'app reste première ; tout ou rien.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { wocheBauen } from "../../../scripts/planspiel-abnahme-1222/woche.mjs";
import { ersatzSchreiben, ersatzUrteil, standLesen, ERSATZ_SCHREIBT_SCHALTER as AN, WILY_AUTO } from "../../../supabase/functions/zwilling-ersatz/rechner.gen.js";
import { schichtBeginn } from "../../modules/zwillingNacht/frist.js";
import { NICHT_GESCHRIEBEN } from "../../modules/zwillingNacht/ersatzTun.js";
import { ersatzEinsetzen, ersatzZurueck } from "../../lib/ketten/planErsatz.js";
import { planStandStempeln } from "../../lib/planStand.js";
import { packWeek, unpackWeek } from "../../lib/woche.js";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", f), "utf8"));
const NAME = "20261224016800_zwilling_ersatz_schreibt_1225", MIG = lies(`migrations/${NAME}.sql`), INV = lies(`rollback/${NAME}_inverse.sql`), VOR = lies("migrations/20261224016200_zwilling_ersatz_server_1224.sql"), GESTE = "pl.app.ersatzKette.ersatzSchichtUebernehmen";
let db, MO, W, ZELLE, AB, ER, T, START;
const q = async (s, p) => (await db.query(s, p)).rows, eins = async (s, p) => Object.values((await q(s, p))[0])[0];
const karte = (o) => q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(o)]);
const karteLesen = () => eins("select value from public.app_config where key = 'read_from'");
const kv = async (k) => { const r = await q("select value from public.app_state where key = $1", [k]); return r.length ? JSON.parse(r[0].value) : null; };
const kvSetzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
const quelle = { appState: async (k) => { const r = await q("select value from public.app_state where key = $1", [k]); return r.length ? r[0].value : null; }, tuer: async () => null,
  planWochen: () => q("select tag, to_char(monday,'YYYY-MM-DD') monday from public.plan_wochen where kopf is not null and deleted_at is null order by monday"),
  planWochenLesen: async (m) => (await eins("select public.netz_plan_wochen_lesen($1::date[])", [m])) || [] };
const standHolen = ({ karte: k, weekTags }) => standLesen({ db: quelle, karte: k, weekTags });
const teile = (o = {}) => ({ karteLesen, standHolen, kettenLesen: () => kv("state:ketten"), jetzt: () => T, reifen: () => eins("select public.zwilling_ersatz_reifen()"),
  schreiben: (id, m, p) => eins("select public.zwilling_ersatz_schreiben($1, $2, $3::jsonb)", [id, m, JSON.stringify(p)]), ablehnen: (id, m, g, t) => eins("select public.zwilling_ersatz_ablehnen($1, $2, $3, $4)", [id, m, g, t]), loslassen: (id, m) => eins("select public.zwilling_ersatz_loslassen($1, $2)", [id, m]), ...o });
const auftrag = (o = {}, bis = "-6 minutes", status = "faellig", stufe = 4) => eins("insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, stufe, status, einspruch_bis, entwurf) values (gen_random_uuid()::text, $1, 'D1.app.ersatzKette', 'app.ersatzSchichtUebernehmen', $2, $3, now() + $4::interval, $5::jsonb) returning id", [GESTE, stufe, status, bis, JSON.stringify({ weekTag: W.tag, ...ZELLE, ersatzMaId: ER.id, abwesenderMaId: AB.id, ...o })]);
const zeile = async (id) => (await q("select * from public.zwilling_auftraege where id = $1", [id]))[0];
const zellen = () => q("select b.block_index b, s.wochentag t, z.zeilen_index p, z.roh, z.abgerechnet_name n, z.abgerechnet_kv_id k from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id join public.plan_bloecke b on b.id = s.block_id join public.plan_wochen w on w.id = b.woche_id where w.tag = $1 order by 1, 2, 3", [W.tag]);
const woche = async () => unpackWeek((await eins("select public.netz_plan_wochen_lesen($1::date[])", [[MO]])).find((x) => x.woche.tag === W.tag).woche);
const bild = async () => JSON.stringify([await zellen(), await q("select tag, version from public.plan_wochen order by tag"), await kv("state:ketten"), await eins("select count(*)::int from public.event_log where quelle_key = 'verlauf'"), await q("select id, status, ergebnis from public.zwilling_auftraege order by id")]);
const krankWeg = () => kvSetzen("state:antraege", START.antraege.filter((a) => a.id !== "t1"));

beforeAll(async () => {
  const w = await weltBauen({ log: () => {} }); db = w.db; await wocheBauen(db, { tags: w.tags, konten: KONTEN });
  await db.exec(`drop schema if exists cron cascade; create schema cron; create table cron.job (jobid bigint generated always as identity primary key, jobname text unique, schedule text, command text);
    create function cron.schedule(n text, s text, c text) returns bigint language sql as $$ insert into cron.job (jobname, schedule, command) values (n, s, c) returning jobid $$;
    create function cron.unschedule(n text) returns boolean language sql as $$ delete from cron.job where jobname = n returning true $$;`);
  await db.exec(VOR); await db.exec(MIG); await db.exec(MIG); await karte({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an" });
  const k = await karteLesen(), alle = (await quelle.planWochen()).map((x) => x.tag);
  for (const t of alle.reverse()) { const s = await standHolen({ karte: k, weekTags: [t] }); W = s.weeks[0]; if (!W) continue; MO = await eins("select to_char(monday, 'YYYY-MM-DD') from public.plan_wochen where tag = $1", [t]); T = Date.parse(`${MO}T00:00:00Z`) - 86400000;
    for (let block = 0; block < W.blocks.length && !ER; block++) for (let pi = 0; pi < W.blocks[block].pers.length && !ER; pi++) for (let tag = 0; tag < 7 && !ER; tag++) {
      const pd = (W.blocks[block].pers[pi].perDay || [])[tag], n = pd && (pd.abgerechnet || pd.gemeldet); AB = s.sd.mitarbeiter.find((m) => m.name === n); if (!AB || !schichtBeginn(W, { block, tag })?.mitUhr) continue; ZELLE = { block, tag, pi };
      const krank = { ...s, antraege: [...s.antraege, { id: "t1", typ: "krank", status: "genehmigt", maId: AB.id, name: AB.name, von: MO, bis: "2099-01-01" }] };
      ER = s.sd.mitarbeiter.find((m) => m.id !== AB.id && ersatzUrteil({ entwurf: { weekTag: W.tag, ...ZELLE, ersatzMaId: m.id, abwesenderMaId: AB.id } }, krank, T).urteil === "eingesetzt") || null; if (ER) START = { antraege: krank.antraege, roh: JSON.stringify((await zellen()).map((x) => x.roh)) }; }
    if (ER) break; }
}, 600000);
afterAll(async () => { if (db) await db.close(); });
beforeEach(async () => {
  await q("delete from public.zwilling_auftraege"); await karte({ [AN]: "an", "zwilling:ersatz_server_1224": "an" }); await kvSetzen("state:antraege", START.antraege); await kvSetzen("state:ketten", [{ id: "fremd", kette: "x", schritte: [] }]);
  await q("update public.schicht_zeilen z set roh = $1::jsonb, abgerechnet_name = nullif($1::jsonb ->> 2, ''), abgerechnet_kv_id = nullif($1::jsonb ->> 5, '') from public.schichten s, public.plan_bloecke b, public.plan_wochen w where s.id = z.schicht_id and b.id = s.block_id and w.id = b.woche_id and w.tag = $2 and b.block_index = $3 and s.wochentag = $4 and z.zeilen_index = $5",
    [JSON.stringify(packWeek(W).blocks[ZELLE.block].p[ZELLE.pi][ZELLE.tag]), W.tag, ZELLE.block, ZELLE.tag, ZELLE.pi]);
});

describe("l'Ersatz écrit par le serveur", () => {
  it("clé éteinte, ou seulement la clé d'écriture : rien n'est réservé, rien n'est lu", async () => {
    const id = await auftrag(), nein = () => { throw new Error("gelesen"); }; await karte({ [AN]: "aus" }); const v = await bild();
    expect(await ersatzSchreiben(teile({ standHolen: nein, reifen: nein }))).toEqual({ aus: true }); expect(await eins("select public.zwilling_ersatz_reifen()")).toEqual({ grund: "aus" });
    await karte({ [AN]: "an", "zwilling:ersatz_server_1224": "aus" }); expect(await eins("select public.zwilling_ersatz_reifen()")).toEqual({ grund: "aus" }); expect(await eins("select public.zwilling_ersatz_ticken()")).toBe("aus"); expect(await bild()).toBe(v); expect((await zeile(id)).reserviert_marke).toBe(null);
  });
  it("l'app est première : avant cinq minutes, réservé par un bureau, pas échu, retenu, niveau 3 : pas à nous", async () => {
    await auftrag({}, "-4 minutes"); await auftrag({}, "-1 hour", "einspruch_frist"); await auftrag({}, "-1 hour", "wartet_ja", 3); const r = await auftrag(), g = await auftrag();
    await q("update public.zwilling_auftraege set reserviert_marke = gen_random_uuid(), reserviert_bis = now() + interval '1 minute' where id = $1", [r]); await q("update public.zwilling_auftraege set gehalten_am = now() where id = $1", [g]);
    expect((await eins("select public.zwilling_ersatz_reifen()")).auftraege).toEqual([]); expect(await ersatzSchreiben(teile())).toEqual({ aus: false, auftraege: 0, eingesetzt: 0, abgelehnt: 0, wartet: 0 });
  });
  it("inscrit : une case, la même que l'app ; la chaîne, le Verlauf et l'ordre disent « Wily (automatisch) » ; Rückgängig remet la case", async () => {
    const id = await auftrag(), vorW = await woche(), vor = await zellen(); expect(await ersatzSchreiben(teile())).toMatchObject({ auftraege: 1, eingesetzt: 1 });
    const nach = await zellen(), anders = nach.filter((x, i) => JSON.stringify(x) !== JSON.stringify(vor[i])); expect(anders).toHaveLength(1); expect(anders[0]).toMatchObject({ b: ZELLE.block, t: ZELLE.tag, p: ZELLE.pi, n: ER.name, k: ER.id });
    // le résultat de l'app, sur la même semaine d'avant
    const am = new Date(T).toISOString(), soll = planStandStempeln(vorW, ersatzEinsetzen(vorW, { ...ZELLE, abwesender: AB.name, ersatz: ER.name, ersatzMaId: ER.id }).woche, { jetzt: am, von: WILY_AUTO }).woche, ist = await woche(); expect(packWeek(ist)).toEqual(packWeek(soll));
    const a = await zeile(id); expect(a).toMatchObject({ status: "ausgefuehrt", ergebnis: { ohne_buero: true } }); expect(a.ausgefuehrt_am).toBeTruthy();
    const l = await kv("state:ketten"), k = l.find((x) => x.id === a.ergebnis.ketteId), s = k.schritte.find((x) => x.code === "plan_ersetzen"); expect(l[0]).toEqual({ id: "fremd", kette: "x", schritte: [] }); expect(l).toHaveLength(2); expect(k.eroeffnetVon).toBe(WILY_AUTO);
    expect(s).toMatchObject({ stand: "erledigt", freigabe: { von: WILY_AUTO }, ergebnis: { nachher: { abgerechnet: ER.name, abMaId: ER.id } } }); expect(k.schritte.filter((x) => x.stand === "erledigt")).toHaveLength(1);
    const z = ersatzZurueck(ist, { ...ZELLE, vorher: s.ergebnis.vorher, nachher: s.ergebnis.nachher }); expect(z.refus).toBeUndefined(); expect(packWeek(z.woche).blocks[ZELLE.block].p).toEqual(packWeek(vorW).blocks[ZELLE.block].p);
    const e = await q("select aktion, akteur, akteur_name, payload from public.event_log where payload #>> '{details,auftrag}' = $1 order by id", [id]); expect(e.map((x) => x.aktion)).toEqual(["kette_eroeffnet", "kette_schritt_freigegeben", "kette_schritt_erledigt"]); expect(e.every((x) => x.akteur === null && x.akteur_name === WILY_AUTO)).toBe(true);
    expect(await ersatzSchreiben(teile())).toMatchObject({ auftraege: 0 });
  });
  it("un bureau enregistre ensuite la même semaine : la base reconnaît la case, rien à réécrire, aucun conflit", async () => {
    await auftrag(); await ersatzSchreiben(teile()); await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.find((k) => k.drole === "master").id, role: "authenticated" })]);
    try { const l = await eins("select public.plan_woche_lesen($1)", [W.tag]), r = await eins("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb)", [W.tag, JSON.stringify(l.woche), JSON.stringify(l.gelesen)]); expect(r).toMatchObject({ ok: true, geschrieben: [] }); expect(l.gelesen.bloecke[ZELLE.block]).toBe(await eins("select public.plan_kasten_hash($1::jsonb)", [JSON.stringify(l.woche.blocks[ZELLE.block])])); }
    finally { await q("select set_config('request.jwt.claims', '', false)"); }
  });
  it("un refus de l'app : l'ordre finit avec la phrase de l'app, le plan ne bouge pas", async () => {
    await krankWeg(); const id = await auftrag(), v = JSON.stringify(await zellen()); expect(await ersatzSchreiben(teile())).toMatchObject({ abgelehnt: 1, eingesetzt: 0 });
    expect(await zeile(id)).toMatchObject({ status: "fehler", ergebnis: { text: NICHT_GESCHRIEBEN.ohne_abwesenheit } }); expect(JSON.stringify(await zellen())).toBe(v);
  });
  it("une source pas lue : l'ordre est rendu tout de suite au bureau ; le serveur ne revient que dix minutes plus tard", async () => {
    const id = await auftrag(); expect(await ersatzSchreiben(teile({ standHolen: async () => { throw new Error("weg"); } }))).toMatchObject({ wartet: 1 }); expect(await zeile(id)).toMatchObject({ status: "faellig", reserviert_bis: null, reserviert_marke: null });
    expect(await ersatzSchreiben(teile())).toMatchObject({ auftraege: 0 }); await q("update public.zwilling_ersatz_schreibt set naechster = now()"); expect(await ersatzSchreiben(teile())).toMatchObject({ eingesetzt: 1 });
  });
  it("entre la lecture et l'écriture tout peut changer : case, chaîne, marque, mois ; rien n'est écrit, tout ou rien", async () => {
    const lauf = async (stoeren) => { await q("delete from public.zwilling_auftraege"); const id = await auftrag(); let vor; const t = teile(); const r = await ersatzSchreiben({ ...t, schreiben: async (i, m, p) => { p = (await stoeren(i, p)) || p; vor = JSON.stringify([await zellen(), await kv("state:ketten")]); const x = await t.schreiben(i, m, p); expect(x.ok).toBe(false); expect(JSON.stringify([await zellen(), await kv("state:ketten")])).toBe(vor); return x; } }); return [r, (await zeile(id)).status]; };
    expect((await lauf(async (i, p) => ({ ...p, kette: { ...p.kette, kontext: { ...p.kette.kontext, ersatzMaId: "x" } } })))[1]).toBe("faellig");
    expect((await lauf(async (i) => { await q("update public.zwilling_auftraege set reserviert_marke = gen_random_uuid() where id = $1", [i]); }))[1]).toBe("faellig");
    expect((await lauf(async (i, p) => { await kvSetzen("state:ketten", [{ id: p.kette_id, neu: 1 }]); }))[1]).toBe("faellig"); await kvSetzen("state:ketten", []);
    const m = await eins("select to_char($1::date + $2::int, 'YYYY-MM')", [MO, ZELLE.tag]); expect((await lauf(async () => { await kvSetzen("state:monatsabschluss", { [m]: { status: "geschlossen" } }); }))[1]).toBe("fehler"); await q("delete from public.app_state where key = 'state:monatsabschluss'");
    expect((await lauf(async () => { await q("update public.schicht_zeilen z set abgerechnet_name = 'Jemand Neues' from public.schichten s, public.plan_bloecke b, public.plan_wochen w where s.id = z.schicht_id and b.id = s.block_id and w.id = b.woche_id and w.tag = $1 and b.block_index = $2 and s.wochentag = $3 and z.zeilen_index = $4", [W.tag, ZELLE.block, ZELLE.tag, ZELLE.pi]); }))[1]).toBe("fehler");
  });
  it("la Plansperre du serveur (tables) vaut aussi ici : gesperrt, l'ordre finit « nicht planbar », rien n'est écrit ; Nachweis valable : inscrit", async () => {
    await q("insert into public.app_config (key, value) values ('kv_spiegel', '{\"stammdaten\":\"an\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value"); const sd = await kv("app:stammdaten"); await kvSetzen("app:stammdaten", { ...sd, mitarbeiter: sd.mitarbeiter.map((m) => (m.id === ER.id ? { ...m, probe: 1 } : m)) });
    const ma = await eins("select public.plan_zeile_ma_aufloesen($1, $2)", [ER.id, ER.name]); expect(ma).toBeTruthy();
    await q("insert into public.dokument_typen (id, name, kategorie, pflicht, aktiv, source_key) values ('00000000-0000-4000-8000-0000000000d1', 'Pflicht (Übung)', 'schein', true, true, 'dt-pflicht')"); await q("insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am, source_key) values ($1, '00000000-0000-4000-8000-0000000000d1', '2020-01-01', 'dok-alt')", [ma]);
    try {
      await karte({ "plan.sperre_serveur": "ein" }); const id = await auftrag(), v = JSON.stringify(await zellen()); expect(await ersatzSchreiben(teile())).toMatchObject({ abgelehnt: 1, eingesetzt: 0 });
      expect(await zeile(id)).toMatchObject({ status: "fehler", ergebnis: { text: NICHT_GESCHRIEBEN.nicht_planbar } }); expect(JSON.stringify(await zellen())).toBe(v);
      await q("update public.ma_dokumente set ablauf_am = '2099-01-01', pruefung_status = 'geprueft' where source_key = 'dok-alt'"); await auftrag(); expect(await ersatzSchreiben(teile())).toMatchObject({ eingesetzt: 1 });
    } finally { await karte({ "plan.sperre_serveur": "aus" }); await q("delete from public.ma_dokumente where source_key = 'dok-alt'"); await q("delete from public.dokument_typen where source_key = 'dt-pflicht'"); await kvSetzen("app:stammdaten", sd); }
  });
  it("l'horloge appelle pour un ordre mûr, et seulement clé allumée ; les droits : le service seul ; l'inverse", async () => {
    await auftrag(); await q("insert into public.zwilling_ersatz_probe (auftrag_id, urteil) select id, 'nicht' from public.zwilling_auftraege"); const t = () => eins("select public.zwilling_ersatz_ticken()"); expect(await t()).toBe("url_fehlt"); await karte({ [AN]: "aus" }); expect(await t()).toBe("nichts_zu_tun");
    for (const f of ["zwilling_ersatz_reifen()", "zwilling_ersatz_schreiben(uuid,uuid,jsonb)", "zwilling_ersatz_ablehnen(uuid,uuid,text,text)", "zwilling_ersatz_loslassen(uuid,uuid)"]) expect(await q("select has_function_privilege('anon', $1, 'execute') a, has_function_privilege('authenticated', $1, 'execute') b, has_function_privilege('service_role', $1, 'execute') c", [`public.${f}`]), f).toEqual([{ a: false, b: false, c: true }]);
    for (const r of ["anon", "authenticated", "service_role"]) expect(await eins("select has_function_privilege($1, 'public.zwilling_ersatz_meiner(uuid,uuid)', 'execute') or has_table_privilege($1, 'public.zwilling_ersatz_schreibt', 'select')", [r])).toBe(false);
    await db.exec(INV); await db.exec(INV); expect(await eins("select to_regclass('public.zwilling_ersatz_schreibt')")).toBe(null); await karte({ [AN]: "an" }); expect(await t()).toBe("nichts_zu_tun"); expect(await eins("select to_regprocedure('public.zwilling_ersatz_reifen()')")).toBe(null); await db.exec(MIG);
  });
});
