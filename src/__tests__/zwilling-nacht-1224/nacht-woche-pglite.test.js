// ============================================================
//  ZWILLING-SMART-3 (25.12.2026) · DIE NACHT AM SERVER SPIELT AUCH DIE WOCHE : die Migration 20261224017700 mit dem AUSGELIEFERTEN Paket von « zwilling-nacht », auf der erfundenen Welt.
//  Ein ganzer Durchgang, das Ergebnis von zwei Profilen über die Tür der App gelesen, mit Zeit und Last ; nichts am Plan geändert.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { wocheBauen } from "../../../scripts/planspiel-abnahme-1222/woche.mjs";
import { nachtLauf, standLesen, eingangBauen, schalterLeserSetzen as serverKarte } from "../../../supabase/functions/zwilling-nacht/rechner.gen.js";
import { wocheRechnen } from "../../modules/zwillingNacht/woche.js";
import { geteilteWoche, geteiltLesen } from "../../modules/zwillingNacht/teilen.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../modules/v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../modules/fuhrpark/logic.js";
import { sitzplaetze } from "../../modules/fahrgemeinschaft/sitze.js";
import { artikelStand, materialVerlauf } from "../../modules/material/logic.js";
import { suchLinks, suchFiche } from "../../modules/unterkunft/entscheidung.js";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", f), "utf8"));
const NAME = "20261224017700_zwilling_nacht_woche_1225", MIG = lies(`migrations/${NAME}.sql`), INV = lies(`rollback/${NAME}_inverse.sql`), VOR = lies("migrations/20261224015900_zwilling_nacht_server_1224.sql").split("-- la tâche")[0], AN = "zwilling:nacht_server_1224";
let db, heute;
const q = async (s, p) => (await db.query(s, p)).rows, eins = async (s, p) => Object.values((await q(s, p))[0])[0];
const karte = (o) => q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(o)]);
const karteLesen = () => eins("select value from public.app_config where key = 'read_from'");
const quelle = { appState: async (k) => { const r = await q("select value from public.app_state where key = $1", [k]); return r.length ? r[0].value : null; }, tuer: async () => null, standardwerte: async () => [],
  praefix: async (p) => Object.fromEntries((await q("select key, value from public.app_state where key like $1", [`${p}%`])).map((z) => [z.key, typeof z.value === "string" ? JSON.parse(z.value) : z.value])),
  planWochen: () => q("select tag, to_char(monday,'YYYY-MM-DD') monday from public.plan_wochen where kopf is not null and deleted_at is null order by monday"),
  planWochenLesen: async (m) => (await eins("select public.netz_plan_wochen_lesen($1::date[])", [m])) || [], werDa: async () => ({ zeilen: [], geprueft: [] }) };
const teile = (o = {}) => ({ karteLesen, standHolen: ({ karte: k, heute: h }) => standLesen({ db: quelle, karte: k, heute: h }), nehmen: () => eins("select public.zwilling_nacht_nehmen()"),
  speichern: (m, p) => eins("select public.zwilling_nacht_speichern($1, $2::jsonb)", [m, JSON.stringify(p)]), scheitern: (m, g) => q("select public.zwilling_nacht_scheitern($1, $2)", [m, g]), ...o });
const plan = async () => JSON.stringify([await q("select tag, version, struktur_hash from public.plan_wochen order by tag"), await q("select key, md5(value) m from public.app_state order by key")]);

const WOCHE = "zwilling:nacht_woche_1224", plus = (n) => new Date(Date.parse(`${heute}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10), koerper = async () => q("select proname, md5(prosrc) h from pg_proc where proname like 'zwilling_nacht%' order by 1");
const tage = async () => q("select tag::text, stand from public.zwilling_nacht_lauf order by tag"), ticken = () => eins("select public.zwilling_nacht_ticken(((now() at time zone 'Europe/Berlin')::date + time '02:30') at time zone 'Europe/Berlin')");
/** Die Sitzung dieses Profils, über die Tür der App. */
const als = (k) => async (name, args) => { await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(k ? { sub: k.sub || k.id, role: "authenticated", email: k.email } : { role: "anon" })]); await db.exec(`set role ${k ? "authenticated" : "anon"}`); try { return await eins(`select public.${name}(${Object.keys(args).map((a, i) => `${a} => $${i + 1}`).join(", ")})`, Object.values(args)); } finally { await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); } };
const konto = async (drole) => { const r = await q("select id::text sub, email from public.profiles where drole = $1 and coalesce(aktiv, true) limit 1", [drole]); return r[0] || null; };

beforeAll(async () => {
  const w = await weltBauen({ log: () => {} }); db = w.db; await wocheBauen(db, { tags: w.tags, konten: KONTEN });
  await db.exec(MIG); await db.exec(MIG); heute = await eins("select (now() at time zone 'Europe/Berlin')::date::text");
}, 600000);
afterAll(async () => { schalterLeserSetzen(null); _werkzeugeLeeren(); if (db) await db.close(); });
beforeEach(async () => { await q("delete from public.zwilling_nacht_lauf"); await q("delete from public.zwilling_nacht_probe"); await karte({ [AN]: "an", [WOCHE]: "an", "zwilling:nacht_probe_1224": "an", "zwilling:nacht_teilen_1224": "an" }); });

/** Jeder Schlüssel an (außer der Herkunft der Daten) ; merkt sich, wonach gefragt wurde. */
const allesAn = (k, gefragt) => new Proxy({ ...k }, { get: (o, n) => { if (typeof n !== "string") return o[n]; gefragt.add(n); return n in o || /^(kvs?:|planung$|then$|toJSON$)/.test(n) ? o[n] : "an"; } });

describe("die Nacht am Server : morgen und die Woche", () => {
  it("« Wer ist da? » (plan:verfuegbarkeit_woche_1226), trois cas : jamais remplie = la liste des Mitarbeiter, comme aujourd'hui ; à moitié = la fiche pour qui a une réponse, la liste pour les autres ; remplie = la fiche", async () => {
    v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, artikelStand, materialVerlauf, suchLinks, suchFiche });
    const K = "plan:verfuegbarkeit_woche_1226", T = Date.now(), k0 = await karteLesen(), ruf = [], mo = (n) => { const d = new Date(Date.parse(`${heute}T12:00:00Z`) + n * 7 * 864e5); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); }, WO = [mo(0), mo(1), mo(2)];
    const nacht = async (an, zeilen) => { const k = { ...k0, [K]: an ? "an" : "aus" }; schalterLeserSetzen(() => k); serverKarte(() => k); /* das Paket hat sein eigenes Gedächtnis */ const s = await standLesen({ db: { ...quelle, werDa: async (von, bis) => { ruf.push([von, bis]); return { zeilen, geprueft: [] }; } }, karte: k, heute }); return { leute: s.sd.mitarbeiter.map((m) => m.id), w: wocheRechnen(eingangBauen(s, T)), s }; };
    const nein = (s, id) => Object.values((s.verf || {})[id] || {}).filter((x) => x === "nein").length, zeile = (id, stand) => WO.map((woche) => ({ ma_id: id, woche, stand, tage: null }));
    const h = await nacht(false, []); expect(ruf).toEqual([]); const nie = await nacht(true, []); expect(ruf.length).toBe(1); expect(JSON.parse(JSON.stringify(nie.w))).toEqual(JSON.parse(JSON.stringify(h.w)));
    const X = h.leute[0], Y = h.leute[1], halb = await nacht(true, zeile(X, "nicht")); expect(nein(halb.s, X)).toBeGreaterThanOrEqual(7); expect(nein(halb.s, Y)).toBe(nein(h.s, Y));
    const voll = await nacht(true, h.leute.flatMap((id) => zeile(id, "nicht"))); expect(voll.leute.every((id) => nein(voll.s, id) >= 7)).toBe(true); expect(voll.w.zahl.bereit).toBe(0); schalterLeserSetzen(null);
  }, 120000);
  it("ein ganzer Durchgang ohne ein offenes Gerät : sieben Tage, gleich wie der Rechner der App ; zwei Profile lesen es, ohne Wochenplan niemand ; der Plan bleibt, wie er war", async () => {
    const vorher = await plan(), T = Date.now(), k = await karteLesen(), EIN = eingangBauen(await standLesen({ db: quelle, karte: k, heute }), T), ms = [], fragen = { n: 0, ms: 0 }, echt = db.query.bind(db);
    db.query = async (...a) => { const t0 = performance.now(); try { return await echt(...a); } finally { fragen.n += 1; fragen.ms += performance.now() - t0; } };
    let rufe = 0; try { for (; rufe < 90; rufe++) { const t0 = performance.now(), r = await nachtLauf(teile({ jetzt: () => T })); ms.push(performance.now() - t0); if (r.grund) { expect(r.grund).toBe("fertig"); break; } } } finally { db.query = echt; }
    expect(await tage()).toEqual([1, 2, 3, 4, 5, 6, 7].map((n) => ({ tag: plus(n), stand: "fertig" }))); expect(rufe).toBeLessThan(90);   // 02:10 bis 03:40 : ein Ruf je Minute
    schalterLeserSetzen(() => k); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, artikelStand, materialVerlauf, suchLinks, suchFiche });
    const soll = wocheRechnen(EIN), leser = [], lesems = [];
    for (const p of ["einsatzleiter", "teamleiter"]) { const c = await konto(p); expect(c, p).toBeTruthy(); const t0 = performance.now(), wo = await geteilteWoche(T, { rpc: als(c), an: () => true }); lesems.push(performance.now() - t0); leser.push(p); expect(wo, p).toMatchObject({ gelesen: true, heute, satz: soll.satz, zahl: soll.zahl }); expect(wo.tage.map((t) => [t.tag, t.von, t.zahl])).toEqual(soll.tage.map((t) => [t.tag, t.von, t.zahl])); expect((await geteiltLesen(plus(1), { rpc: als(c), an: () => true })).satz).toMatch(/^Für morgen/); }
    const ma = (await q("select id::text sub, email from public.profiles where role = 'mitarbeiter' limit 1"))[0]; await expect(als(ma)("zwilling_nacht_woche_lesen", { p_heute: heute })).rejects.toThrow(/Berechtigung/); await expect(als(null)("zwilling_nacht_woche_lesen", { p_heute: heute })).rejects.toThrow();
    expect(await plan()).toBe(vorher); expect(await q("select 1 from public.zwilling_nacht_lauf where eingang is not null or proben is not null")).toEqual([]); expect(JSON.stringify(await q("select merk from public.zwilling_nacht_probe"))).not.toMatch(/Testmann|pa-ma/);
    const r = (x) => Math.round(x); console.log(`[nacht-woche] ${JSON.stringify({ rufe, pannen: soll.von, satz: soll.satz, ms_je_ruf: { mittel: r(ms.reduce((a, b) => a + b, 0) / ms.length), hoechstens: r(Math.max(...ms)) }, fragen: { zahl: fragen.n, ms: r(fragen.ms) }, lesen_ms: lesems.map(r), profile: leser })}`);
  }, 300000);
  it("Schlüssel der Woche aus : nur morgen, wie bisher ; ohne den Schlüssel der Nacht : nichts", async () => {
    await karte({ [WOCHE]: "aus" }); for (let i = 0; i < 30; i++) if ((await nachtLauf(teile())).grund) break; expect(await tage()).toEqual([{ tag: plus(1), stand: "fertig" }]); expect(await geteilteWoche(Date.now(), { rpc: als(await konto("einsatzleiter")), an: () => true })).toBe(null); expect(await ticken()).toBe("fertig");
    await karte({ [AN]: "aus" }); expect(await ticken()).toBe("aus"); expect(await eins("select public.zwilling_nacht_nehmen()")).toEqual({ grund: "aus" });
  }, 120000);
  it("REGLER-100 : mit allen Schlüsseln an fragt die Nacht nie nach einer Frist ; eine geänderte Frist macht das Ergebnis also nicht alt", async () => {
    await karte({ [WOCHE]: "aus" }); const gefragt = new Set(); for (let i = 0; i < 30; i++) if ((await nachtLauf(teile({ karteLesen: async () => allesAn(await karteLesen(), gefragt) }))).grund) break;
    expect(await tage()).toEqual([{ tag: plus(1), stand: "fertig" }]); expect(gefragt.size).toBeGreaterThan(20); expect([...gefragt].filter((k) => /fristen|q1_konzept/.test(k))).toEqual([]);   // rot = eine Rechnung liest jetzt Fristen : dann muss der Server sie laden (fristenSetzen), sonst gilt dort still der Standard
  }, 120000);
  it("gestern für übermorgen gerechnet : heute noch einmal ; und bis dahin nicht als heute ausgegeben", async () => {
    await q("insert into public.zwilling_nacht_lauf (tag, stand, begonnen_am) values ($1, 'fertig', now() - interval '1 day'), ($2, 'fertig', now() - interval '1 day')", [plus(1), plus(2)]); await q("insert into public.zwilling_nacht_probe (tag, merk) select $1::date + n, jsonb_build_object('heute', $2::text, 'zahl', '{}'::jsonb) from generate_series(2, 7) n", [heute, plus(-1)]);
    expect((await als(await konto("einsatzleiter"))("zwilling_nacht_woche_lesen", { p_heute: heute })).tage).toEqual([]); expect(await ticken()).toBe("url_fehlt"); expect(await eins("select public.zwilling_nacht_nehmen()")).toMatchObject({ tag: plus(1), ab: 0 }); expect(await ticken()).toBe("laeuft"); expect(await tage()).toEqual([{ tag: plus(1), stand: "offen" }]);
  });
  it("ein Tag fällt : die anderen werden trotzdem gerechnet, und die Woche behauptet nichts", async () => {
    for (let i = 0; i < 40; i++) { const r = await nachtLauf(teile({ standHolen: async (x) => { const l = await q("select tag::text from public.zwilling_nacht_lauf where genommen_bis is not null"); if (l[0].tag === plus(3)) throw new Error("weg"); return teile().standHolen(x); } })).catch(() => ({})); if (r.grund) { expect(r.grund).toBe("fehler"); break; } }
    expect((await tage()).map((t) => t.stand)).toEqual(["fertig", "fertig", "fehler", "fertig", "fertig", "fertig", "fertig"]); expect(await geteilteWoche(Date.now(), { rpc: als(await konto("einsatzleiter")), an: () => true })).toBe(null); expect(await ticken()).toBe("fehler");
  }, 300000);
  it("Rechte ; die Umkehr stellt 015900 wieder her", async () => {
    for (const f of ["zwilling_nacht_nehmen()", "zwilling_nacht_speichern(uuid,jsonb)"]) expect(await q("select has_function_privilege('anon', $1, 'execute') a, has_function_privilege('authenticated', $1, 'execute') b, has_function_privilege('service_role', $1, 'execute') c", [`public.${f}`]), f).toEqual([{ a: false, b: false, c: true }]);
    await db.exec(INV); const zurueck = await koerper(); await db.exec(INV); await db.exec(VOR); expect(await koerper()).toEqual(zurueck); await db.exec(MIG); expect(await eins("select count(*)::int from pg_proc where proname in ('zwilling_nacht_tage', 'zwilling_nacht_woche_lesen')")).toBe(2);
  });
});
