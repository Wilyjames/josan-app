// ============================================================
//  ZWILLING-SMART-3 (24.12.2026) · T5, L'ERSATZ SANS BUREAU OUVERT, À BLANC : la migration 20261224016200 et la fonction « zwilling-ersatz » (le PAQUET déployé), sur le monde de banc.
//  Le serveur note ce qu'il aurait fait ; le plan et les ordres ne bougent pas ; aucun nom n'est gardé.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { wocheBauen } from "../../../scripts/planspiel-abnahme-1222/woche.mjs";
import { buendel, ZIEL } from "../../../scripts/zwilling-ersatz-buendel-1224.mjs";
import { ersatzLauf, ersatzMessen, ersatzUrteil, standLesen } from "../../../supabase/functions/zwilling-ersatz/rechner.gen.js";
import { schichtBeginn } from "../../modules/zwillingNacht/frist.js"; import { dayDate, isoDay } from "../../lib/dates.js";
import { NICHT_GESCHRIEBEN } from "../../modules/zwillingNacht/ersatzTun.js";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", f), "utf8"));
const NAME = "20261224016200_zwilling_ersatz_server_1224", MIG = lies(`migrations/${NAME}.sql`), INV = lies(`rollback/${NAME}_inverse.sql`), AN = "zwilling:ersatz_server_1224", GESTE = "pl.app.ersatzKette.ersatzSchichtUebernehmen";
let db, W, ZELLE, AB, ER;
const q = async (s, p) => (await db.query(s, p)).rows, eins = async (s, p) => Object.values((await q(s, p))[0])[0];
const karte = (o) => q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(o)]);
const karteLesen = () => eins("select value from public.app_config where key = 'read_from'");
const quelle = { appState: async (k) => { const r = await q("select value from public.app_state where key = $1", [k]); return r.length ? r[0].value : null; }, tuer: async () => null,
  planWochen: () => q("select tag, to_char(monday,'YYYY-MM-DD') monday from public.plan_wochen where kopf is not null and deleted_at is null order by monday"),
  planWochenLesen: async (m) => (await eins("select public.netz_plan_wochen_lesen($1::date[])", [m])) || [] };
const standHolen = ({ karte: k, weekTags }) => standLesen({ db: quelle, karte: k, weekTags });
const teile = (o = {}) => ({ karteLesen, standHolen, nehmen: () => eins("select public.zwilling_ersatz_nehmen()"), speichern: (m, p) => eins("select public.zwilling_ersatz_speichern($1, $2::jsonb)", [m, JSON.stringify(p)]), jetzt: () => Date.parse(`${W.monday}T00:00:00Z`) - 86400000, ...o });
const bild = async () => JSON.stringify([await q("select tag, version, struktur_hash from public.plan_wochen order by tag"), await q("select key, md5(value) m from public.app_state order by key"), await q("select * from public.zwilling_auftraege order by id")]);
const auftrag = async (o = {}, status = "einspruch_frist", bis = "1 minute", geste = GESTE, stufe = 4) => eins("insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, stufe, status, einspruch_bis, entwurf) values (gen_random_uuid()::text, $1, 'D1.app.ersatzKette', 'app.ersatzSchichtUebernehmen', $2, $3, now() + $4::interval, $5::jsonb) returning id", [geste, stufe, status, bis, JSON.stringify({ weekTag: W.tag, ...ZELLE, ersatzMaId: ER.id, abwesenderMaId: AB.id, ...o })]);
const probe = async (id) => (await q("select urteil, grund, versuche from public.zwilling_ersatz_probe where auftrag_id = $1", [id]))[0] || null;
const krank = (s) => ({ ...s, antraege: [...s.antraege, { id: "t1", typ: "krank", status: "genehmigt", maId: AB.id, name: AB.name, von: W.monday, bis: "2099-01-01" }] });

beforeAll(async () => {
  const w = await weltBauen({ log: () => {} }); db = w.db; await wocheBauen(db, { tags: w.tags, konten: KONTEN });
  await db.exec(`drop schema if exists cron cascade; create schema cron; create table cron.job (jobid bigint generated always as identity primary key, jobname text unique, schedule text, command text);
    create function cron.schedule(n text, s text, c text) returns bigint language sql as $$ insert into cron.job (jobname, schedule, command) values (n, s, c) returning jobid $$;
    create function cron.unschedule(n text) returns boolean language sql as $$ delete from cron.job where jobname = n returning true $$;`);
  await db.exec(MIG); await db.exec(MIG);
  // une case occupée, et quelqu'un que la porte du plan accepte à sa place
  const k = await karteLesen(), wochen = (await quelle.planWochen()).map((x) => x.tag);
  for (const t of wochen.reverse()) { const s = await standHolen({ karte: k, weekTags: [t] }); W = s.weeks[0]; if (!W) continue;
    for (let block = 0; block < W.blocks.length && !ER; block++) for (let pi = 0; pi < W.blocks[block].pers.length && !ER; pi++) for (let tag = 0; tag < 7 && !ER; tag++) {
      const pd = (W.blocks[block].pers[pi].perDay || [])[tag], n = pd && (pd.abgerechnet || pd.gemeldet); AB = s.sd.mitarbeiter.find((m) => m.name === n); if (!AB || !schichtBeginn(W, { block, tag })?.mitUhr) continue; ZELLE = { block, tag, pi };
      ER = s.sd.mitarbeiter.find((m) => m.id !== AB.id && ersatzUrteil({ entwurf: { weekTag: W.tag, ...ZELLE, ersatzMaId: m.id, abwesenderMaId: AB.id } }, krank(s), Date.parse(`${W.monday}T00:00:00Z`) - 86400000).urteil === "eingesetzt") || null; }
    if (ER) break; }
}, 600000);
afterAll(async () => { if (db) await db.close(); });
beforeEach(async () => { await q("delete from public.zwilling_auftraege"); await karte({ [AN]: "an" }); });

/** Jeder Schlüssel an (außer der Herkunft der Daten) ; merkt sich, wonach gefragt wurde. */
const allesAn = (k, gefragt) => new Proxy({ ...k }, { get: (o, n) => { if (typeof n !== "string") return o[n]; gefragt.add(n); return n in o || /^(kvs?:|planung$|then$|toJSON$)/.test(n) ? o[n] : "an"; } });

describe("l'Ersatz au serveur, à blanc", () => {
  it("le paquet vient du code du jour, n'importe plus rien, reste petit ; le banc a trouvé une vraie case", async () => {
    const t = fs.readFileSync(ZIEL, "utf8"); expect(t === (await buendel())).toBe(true); expect(t).not.toMatch(/\bfrom\s*["']/); expect(t.length).toBeLessThan(500_000); expect(ER && AB && ER.id !== AB.id).toBe(true);
  }, 60000);
  it("clé éteinte : seule la carte est lue ; le tic et les portes ne font rien", async () => {
    await karte({ [AN]: "aus" }); await auftrag(); const nein = () => { throw new Error("gelesen"); };
    expect(await ersatzLauf(teile({ standHolen: nein, nehmen: nein }))).toEqual({ aus: true }); expect(await eins("select public.zwilling_ersatz_ticken()")).toBe("aus"); expect(await eins("select public.zwilling_ersatz_nehmen()")).toEqual({ grund: "aus" }); expect(await q("select 1 from public.zwilling_ersatz_probe")).toEqual([]);
  });
  it("absence enregistrée : « eingesetzt » ; sans absence : « ohne_abwesenheit » ; le plan et l'ordre n'ont pas bougé, aucun nom gardé", async () => {
    const id = await auftrag(), vorher = await bild(), r = await ersatzLauf(teile({ standHolen: async (x) => krank(await standHolen(x)) })); expect(r).toMatchObject({ auftraege: 1, gespeichert: 1, eingesetzt: 1 }); expect(await probe(id)).toEqual({ urteil: "eingesetzt", grund: null, versuche: 1 });
    const id2 = await auftrag(); await ersatzLauf(teile()); expect(await probe(id2)).toMatchObject({ urteil: "nicht", grund: "ohne_abwesenheit" }); await q("delete from public.zwilling_auftraege where id = $1", [id2]); expect(await bild()).toBe(vorher);
    const alles = JSON.stringify(await q("select * from public.zwilling_ersatz_probe")); expect(alles).not.toContain(AB.name); expect(alles).not.toContain(ER.id); expect(await ersatzLauf(teile())).toEqual({ aus: false, auftraege: 0 });
  });
  it("« Wer ist da? » (plan:verfuegbarkeit_woche_1226) : « Nicht verfügbar » n'est jamais mis au plan ; semaine jamais remplie, à moitié remplie, ligne retirée ou clé éteinte : comme hier ; pas lisible : rien ne se fait", async () => {
    const K = "plan:verfuegbarkeit_woche_1226", mo = isoDay(dayDate(W.monday, 0)), ruf = [];
    const lauf = async (zeilen) => { const id = await auftrag(); await ersatzLauf(teile({ standHolen: async ({ karte: k, weekTags }) => krank(await standLesen({ db: { ...quelle, werDa: async (von, bis) => { ruf.push([von, bis]); return zeilen; } }, karte: k, weekTags })) })); return probe(id); };
    const nein = { zeilen: [{ ma_id: ER.id, woche: mo, stand: "nicht", tage: null }], geprueft: [] };
    expect(await lauf(nein)).toMatchObject({ urteil: "eingesetzt" }); expect(ruf).toEqual([]); await karte({ [K]: "an" });
    try { expect(await lauf(nein)).toMatchObject({ urteil: "nicht", grund: "nicht_planbar" }); expect(ruf).toEqual([[mo, mo]]); expect(await lauf({ zeilen: [], geprueft: [] })).toMatchObject({ urteil: "eingesetzt" });
      // à moitié remplie : une réponse pour d'autres seulement, la liste des Mitarbeiter vaut pour cette personne ; remplie, elle est « da » : la fiche le dit
      expect(await lauf({ zeilen: [{ ma_id: AB.id, woche: mo, stand: "nicht", tage: null }], geprueft: [] })).toMatchObject({ urteil: "eingesetzt" }); expect(await lauf({ zeilen: [{ ma_id: ER.id, woche: mo, stand: "da", tage: null }], geprueft: [mo] })).toMatchObject({ urteil: "eingesetzt" });
      expect((await lauf(null)) || { urteil: "nicht" }).not.toMatchObject({ urteil: "eingesetzt" }); } finally { await karte({ [K]: "aus" }); }
  }, 60000);
  it("les refus de l'app, un par un, avec ses mots", async () => {
    const s = krank(await standHolen({ karte: await karteLesen(), weekTags: [W.tag] })), T = Date.parse(`${W.monday}T00:00:00Z`) - 86400000, u = (e = {}, st = s, jetzt = T, a = {}) => ersatzUrteil({ entwurf: { weekTag: W.tag, ...ZELLE, ersatzMaId: ER.id, abwesenderMaId: AB.id, ...e }, ...a }, st, jetzt).grund;
    expect(u()).toBe(null); expect(u({ ersatzMaId: "weg" })).toBe("person"); expect(u({ abwesenderMaId: ER.id, ersatzMaId: AB.id })).toBe("veraltet"); expect(u({ block: 99 })).toBe("angabe_fehlt"); expect(u({ tag: -1 })).toBe("angabe_fehlt"); expect(u({}, s, schichtBeginn(W, ZELLE).ms)).toBe("begonnen"); expect(u({ weekTag: "KW0-0" })).toBe("nicht_gelesen");
    for (const k of ["antraege", "qualis", "verf", "maDokumente", "dokumentTypen", "schulungen"]) expect(u({}, { ...s, [k]: null }), k).toBe("nicht_gelesen");
    expect(u({}, s, T, { stopp: true })).toBe("stopp"); expect(u({}, s, T, { monat_zu: true })).toBe("monat_zu"); expect(u({}, { ...s, antraege: [...s.antraege, { id: "t2", typ: "urlaub", status: "genehmigt", maId: ER.id, name: ER.name, von: W.monday, bis: "2099-01-01" }] })).toBe("nicht_planbar");
    for (const k of ["person", "veraltet", "nicht_planbar", "ohne_abwesenheit", "monat_zu", "angabe_fehlt", "begonnen", "nicht_gelesen", "sonst"]) expect(NICHT_GESCHRIEBEN[k], k).toBeTruthy();
  });
  it("les bons ordres seulement : ce geste, le niveau 4, le délai fini à deux minutes près, pas retenu, jamais deux fois", async () => {
    const [a, b] = [await auftrag(), await auftrag({}, "faellig", "-1 hour")]; await auftrag({}, "einspruch_frist", "10 minutes"); await auftrag({}, "einspruch_frist", "1 minute", "t.g"); await auftrag({}, "wartet_ja", "1 minute", GESTE, 3); await auftrag({}, "ausgefuehrt", "-1 minute"); const h = await auftrag(); await q("update public.zwilling_auftraege set gehalten_am = now() where id = $1", [h]);
    const n = await eins("select public.zwilling_ersatz_nehmen()"); expect(n.auftraege.map((x) => x.id)).toEqual([b, a]); expect(n.auftraege[0]).toMatchObject({ stopp: expect.any(Boolean), monat_zu: false }); expect((await eins("select public.zwilling_ersatz_nehmen()")).auftraege).toEqual([]);
    await q("update public.zwilling_ersatz_probe set genommen_bis = now() - interval '1 second'"); expect((await eins("select public.zwilling_ersatz_nehmen()")).auftraege.length).toBe(2);   // un deuxième essai
    await q("update public.zwilling_ersatz_probe set genommen_bis = now() - interval '1 second'"); expect((await eins("select public.zwilling_ersatz_nehmen()")).auftraege).toEqual([]); expect((await eins("select public.zwilling_ersatz_vergleich()")).ohne_antwort).toBe(2);
  });
  it("le mois clos est jugé par la base", async () => {
    await auftrag(); const m = await eins("select to_char($1::date + $2::int, 'YYYY-MM')", [W.monday, ZELLE.tag]); await q("insert into public.app_state (key, value) values ('state:monatsabschluss', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify({ [m]: { status: "geschlossen" } })]);
    try { expect((await eins("select public.zwilling_ersatz_nehmen()")).auftraege[0].monat_zu).toBe(true); } finally { await q("delete from public.app_state where key = 'state:monatsabschluss'"); }
  });
  it("une lecture tombée : « nicht_gelesen », jamais « eingesetzt » ; un mauvais numéro n'écrit rien ; rien de libre n'entre", async () => {
    const id = await auftrag(); await ersatzLauf(teile({ standHolen: async () => { throw new Error("weg"); } })); expect(await probe(id)).toMatchObject({ urteil: "nicht", grund: "nicht_gelesen" });
    const id2 = await auftrag(), n = await eins("select public.zwilling_ersatz_nehmen()"), s = (m, p) => eins("select public.zwilling_ersatz_speichern($1, $2::jsonb)", [m, JSON.stringify(p)]);
    expect(await s("00000000-0000-0000-0000-000000000000", [{ id: id2, urteil: "eingesetzt" }])).toEqual({ gespeichert: 0 }); expect(await s(n.marke, [{ id: id2, urteil: "nicht", grund: "Name Nachname" }])).toEqual({ gespeichert: 1 }); expect((await probe(id2)).grund).toBe("unbekannt");
  });
  it("à côté de l'app : gleich, anders, wartet ; l'app plus rapide : le verdict ne compte pas", async () => {
    const v = () => eins("select public.zwilling_ersatz_vergleich()"), mit = teile({ standHolen: async (x) => krank(await standHolen(x)) }), setze = (id, st) => q("update public.zwilling_auftraege set status = $2, ausgefuehrt_am = now() where id = $1", [id, st]);
    const a = await auftrag(), b = await auftrag(), c = await auftrag(); await ersatzLauf(mit); expect(await v()).toMatchObject({ beurteilt: 3, wartet: 3, gleich: 0, anders: [] });
    await setze(a, "ausgefuehrt"); await setze(b, "fehler"); await setze(c, "einspruch"); expect(await v()).toMatchObject({ gleich: 1, wartet: 0, entfallen: 1, anders: [{ auftrag: b, server: "eingesetzt", grund: null, app: "fehler" }] });
    const d = await auftrag(); await ersatzLauf({ ...mit, standHolen: async (x) => { await setze(d, "ausgefuehrt"); return krank(await standHolen(x)); } }); expect((await probe(d)).grund).toBe("zu_spaet"); expect((await v()).entfallen).toBe(2);
  });
  it("l'horloge : aucun ordre à juger, aucun appel ; sans adresse, elle le dit ; une tâche, chaque minute", async () => {
    const t = () => eins("select public.zwilling_ersatz_ticken()"); expect(await t()).toBe("nichts_zu_tun"); await auftrag(); expect(await t()).toBe("url_fehlt"); expect(await q("select jobname, schedule from cron.job")).toEqual([{ jobname: "zwilling-ersatz", schedule: "* * * * *" }]);
  });
  it("les droits : personne d'autre que le service ; les tables fermées à tous", async () => {
    for (const f of ["zwilling_ersatz_nehmen()", "zwilling_ersatz_speichern(uuid,jsonb)", "zwilling_ersatz_tor(text,text)", "zwilling_ersatz_vergleich()"]) expect(await q("select has_function_privilege('anon', $1, 'execute') a, has_function_privilege('authenticated', $1, 'execute') b, has_function_privilege('service_role', $1, 'execute') c", [`public.${f}`]), f).toEqual([{ a: false, b: false, c: true }]);
    for (const t of ["probe", "uhr", "verbraucht"]) for (const r of ["anon", "authenticated", "service_role"]) expect(await eins("select has_table_privilege($1, $2, 'select')", [r, `public.zwilling_ersatz_${t}`]), r).toBe(false); expect(await eins("select public.zwilling_ersatz_tor('1', 'x')")).toBe(false);
  });
  it("la mesure : des nombres seulement, rien n'est écrit, même clé éteinte", async () => {
    await karte({ [AN]: "aus" }); const vorher = await bild(), r = await ersatzMessen({ karteLesen, standHolen, weekTag: W.tag }); expect(r).toMatchObject({ messen: true, gelesen: true }); expect(r.zellen).toBeGreaterThan(5); expect(JSON.stringify(r)).not.toContain(AB.name); expect(await bild()).toBe(vorher);
  });
  it("REGLER-100 : mit allen Schlüsseln an fragt das Urteil nie nach einer Frist", async () => {
    const id = await auftrag(), gefragt = new Set(); await ersatzLauf(teile({ karteLesen: async () => allesAn(await karteLesen(), gefragt), standHolen: async (x) => krank(await standHolen(x)) })); expect((await probe(id)).urteil).toBeTruthy();
    expect(gefragt.size).toBeGreaterThan(5); expect([...gefragt].filter((k) => /fristen|q1_konzept/.test(k))).toEqual([]);
  });
  it("l'inverse retire tout, se rejoue, et laisse les ordres", async () => {
    await auftrag(); await db.exec(INV); await db.exec(INV); expect(await eins("select to_regclass('public.zwilling_ersatz_probe')")).toBe(null); expect(await q("select 1 from cron.job")).toEqual([]); expect(await eins("select count(*)::int from public.zwilling_auftraege")).toBe(1); await db.exec(MIG);
  });
});
