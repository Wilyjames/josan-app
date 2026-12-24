// 24.12.2026 — BANK (PGlite, der ganze Baum der Migrationen, ERFUNDENE DATEN) : node scripts/falsche-alarme-1224.mjs
// Vor der Migration (ihre Umkehr) ist jeder falsche Fall da, danach keiner ; der wahre Fall daneben bleibt. Zwei Läufe geben dasselbe.
import fs from "node:fs";
import { weltBauen, LESETUER_STAGING } from "./r33/boot-bank/welt.mjs";
import { lvVerbrauchAlarme } from "../src/modules/projekte/lvVerbrauch1213.js";

const DATEI = fs.readdirSync("supabase/migrations").find((f) => f.endsWith("_falsche_alarme_dinge_1224.sql"));
const NEU = fs.readFileSync(`supabase/migrations/${DATEI}`, "utf8"), ALT = fs.readFileSync(`supabase/rollback/${DATEI.replace(".sql", "_inverse.sql")}`, "utf8");
const J = JSON.stringify, tag = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }), de = (n) => tag(n).split("-").reverse().join(".");
const { db } = await weltBauen({ lesetuer: LESETUER_STAGING });
const q = async (s, p) => (await db.query(s, p)).rows;
const kv = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, J(v)]);
let rot = 0; const pruefe = (was, ist, soll) => { const ok = J(ist) === J(soll); if (!ok) rot += 1; console.log(`${ok ? "ok " : "ROT"} ${was}${ok ? "" : `\n      ist  ${J(ist)}\n      soll ${J(soll)}`}`); };

const P = (id, menge, bis, datum = tag(-60)) => ({ id, titel: `Test ${id}`, ...(bis ? { zeitraum: { von: tag(-300), bis } } : {}), lose: [{ id: `l-${id}`, projektNr: "7", positionen: [{ nr: "1.1", kurztext: "Posten", mengeLV: 100, preis: 10 }], abrufe: [{ ln: "LN-1", datum, mengen: { "1.1": menge } }] }] });
const PROJEKTE = [P("fast", 90), P("voll", 100), P("ueber", 101), P("laeuft", 101), P("entwurf", 101), P("fertig", 95, tag(-30)), P("fertigueber", 120, tag(-30)), P("weiter", 95, tag(-30), tag(-5)), P("offen", 95, tag(30))];
const NT = [["laeuft", "eingereicht"], ["entwurf", "erfasst"]].map(([p, status]) => ({ id: `n-${p}`, ref: `lv:l-${p}`, status, positionen: [{ nr: "1.1.", menge: 50 }] }));
const lv = async () => Object.fromEntries((await q("select * from public._n3_lv_verbrauch_soll($1, $2)", [J(PROJEKTE), J(NT)])).map((x) => [x.o_basis.split(":")[1], [x.o_prio, x.o_titel, x.o_text]]));
const browser = Object.fromEntries(lvVerbrauchAlarme(PROJEKTE, { nachtraege: NT, heute: tag(0) }).meldungen.filter((m) => m.an === "dispo:chefin").map((m) => [m.id.split(":")[1], [m.prioritaet, m.titel, m.text]]));

const V = (id, u, von, bis, x = {}) => ({ id, unterkunftId: u, von, bis, status: "Aktiv", partner: "Test", ...x });
await kv("state:unterkunft", { unterkuenfte: ["u1", "u2", "u3"].map((id) => ({ id, name: `Haus ${id}` })) });
await kv("state:unterkunft_zahlungen", { zahlungen: [{ id: "z0", unterkunftId: "u1", betragSoll: 0, faelligAm: tag(-5) }, { id: "z1", unterkunftId: "u1", betragSoll: 500, faelligAm: tag(-5) }, { id: "z2", unterkunftId: "u1", betragSoll: 500, betragIst: 500, faelligAm: tag(-5) }] });
await kv("state:unterkunft_vertraege", { vertraege: [V("v1", "u1", tag(-90), tag(20)), V("v1b", "u1", tag(21), ""), V("v2", "u2", tag(-90), tag(20)), V("v2b", "u2", tag(21), tag(200), { status: "Storniert" }), V("v3", "u3", tag(-90), tag(20)), V("v3b", "u3", tag(40), tag(200))] });
const uk = async () => [...new Set((await q("select quelle_id from public.uk_fristen_soll()")).map((x) => x.quelle_id.split(":").pop()))].sort();

const jetzt = new Date().toISOString(), F = (id, status = "verfuegbar") => ({ id, status }), E = (fahrzeugId) => ({ id: `e-${fahrzeugId}`, typ: "panne", panneStatus: "gemeldet", fahrzeugId, createdAt: jetzt });
await kv("state:fuhrpark", { fahrzeuge: [F("f1"), F("f2", "stillgelegt")], ereignisse: ["f1", "f2", "f3"].map(E) });
const D = (artikelId, typ, menge, x = {}) => ({ id: `${artikelId}-${typ}`, artikelId, typ, menge, ts: jetzt, ...x });
await kv("state:material", { inventar: [], bewegungen: [D("a1", "schaden", 2, { zustand: "defekt" }), D("a1", "defekt_erledigt", 1), D("a2", "schaden", 2, { zustand: "defekt" }), D("a2", "defekt_erledigt", 2)] });
await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [J({ "concept:v2_ereignisse_r10_1218": "an", "concept:v2_befund_l2_1218": "an", "zwilling:selbst_aufraeumen_1223": "an" })]);
const wer = (await q("select id from public.profiles limit 1"))[0].id;
await db.exec("set session_replication_role = replica");
const glocke = (typ, quelle, titel, text) => q("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id) values ($1, 'x', $2, 'info', $3, $4, $5)", [wer, typ, titel, text, quelle]);
await glocke("fahrgemeinschaft_fahrer_fehlt", `fahrt-fahrer-fehlt:fg1:${tag(-2)}`, "t", "t"); await glocke("fahrgemeinschaft_fahrer_fehlt", `fahrt-fahrer-fehlt:fg2:${tag(1)}`, "t", "t");
for (const [id, a, b] of [["b1", de(-9), de(-3)], ["b2", de(-3), de(3)], ["b3", de(-3), "offen"]]) await glocke("unterkunft_zugewiesen", `uk-belegt:m1:${id}`, "Aufenthalt entfernt", `Haus — ${a} → ${b} entfällt.`);
const kompass = (regel, t) => q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, daten, schwere, inhaber, melder, geschuetzt, offen) values ($1, 'kompass', $2, $2, 'Bank', $3, 'rot', '{verwaltung}', $4, false, true)", [`kompass:${regel}:${t}`, regel, J({ tag: tag(t) }), [wer]]);
// Schicht nicht beendet : d0 wirklich offen, d1 storniert, d2 vom Büro bestätigt, d3 nur eine von zwei Personen bestätigt
const S = (d) => `W-TEST:0:${d}`, [woche] = await q("insert into public.plan_wochen (tag, monday) values ('W-TEST', $1) returning id", [tag(-4)]);
for (const d of [0, 1, 2, 3]) {
  const [s] = await q("insert into public.schichten (woche_id, datum, von, bis, status, block_index, wochentag, baustelle_id) values ($1, $2, '07:00', '15:00', $3, 0, $4, gen_random_uuid()) returning id", [woche.id, tag(-4), d === 1 ? "storniert" : "geplant", d]);
  for (const i of d === 3 ? [0, 1] : [0]) { await q("insert into public.schicht_zeilen (schicht_id, zeilen_index, gemeldet_kv_id) values ($1, $2, $3)", [s.id, i, `kv${i}`]);
    await q("insert into public.ma_checkin_status (profile_id, zuweisung_ref, mitarbeiter_id, vor_ort_am) values ($1, $2, $3, now() - interval '4 days')", [wer, `${S(d)}:kv${i}`, `kv${i}`]); }
}
await kv("state:ist", { "W-TEST_0_2_0": { st: "ok", von: "07:00", bis: "15:00" }, "W-TEST_0_3_0": { st: "ok", von: "07:00", bis: "15:00" }, "W-TEST_0_0_0": { st: "offen", von: "07:00", bis: "15:00" } });
const schichtOffen = (d) => q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, daten, schwere, inhaber, melder, geschuetzt, offen) values ($1, 'ereignis', 'schicht_offen', 'schicht_offen', 'schicht', $2, 'Bank', '{\"r10\": true}', 'orange', '{lnb}', '{}', false, true)", [`ereignis:schicht_offen:schicht:${S(d).toLowerCase()}`, S(d)]);
const neueWelt = async () => { await q("delete from public.zwilling_fakten"); for (const r of ["unterkunft_fehlt", "fahrt_nach_planaenderung"]) for (const t of [-1, 0]) await kompass(r, t); for (const d of [0, 1, 2, 3]) await schichtOffen(d); };
const ticks = async () => { await q("select public.v2_ereignisse_r10_ticken(now())"); await q("select public.v2_befund_l2_ticken(now())"); await q("select public.zwilling_tag_vorbei_schliessen(now())");
  const l = await q("select herkunft h, objekt_ref r, daten ->> 'tag' t from public.zwilling_fakten where offen and herkunft in ('panne', 'material_defekt', 'fahrer_fehlt', 'unterkunft_weg', 'unterkunft_fehlt', 'fahrt_nach_planaenderung', 'schicht_offen') order by 1, 2, 3");
  const je = {}; for (const x of l) (je[x.h] ||= []).push(x.t ? (x.t === tag(0) ? "heute" : "gestern") : x.r); return Object.fromEntries(Object.entries(je).map(([k, v]) => [k, k === "fahrer_fehlt" ? v.length : v])); };

const rechte = () => q("select proname, proacl::text a, prosecdef d, proconfig::text c, provolatile v from pg_proc where proname in ('_n3_lv_verbrauch_soll','uk_fristen_soll','v2_befund_l2_ticken','v2_ereignisse_r10_ticken','zwilling_fakt_letzter_tag','zwilling_tag_vorbei_schliessen') order by 1");
const rechteNeu = J(await rechte());
await db.exec("set session_replication_role = origin"); await db.exec(ALT); await db.exec("set session_replication_role = replica");
console.log("— vorher (die Umkehr liegt) : die falschen Fälle sind da");
pruefe("LV : genau voll heißt noch « über dem LV », fertiges Projekt meldet", [(await lv()).voll[1].includes("über dem LV"), !!(await lv()).fertig], [true, true]);
pruefe("Unterkunft : 0 € überfällig, verlängerter Vertrag endet", await uk(), ["v1", "v2", "v3", "z0", "z1"]);
await neueWelt();
pruefe("Lage", await ticks(), { fahrer_fehlt: 2, fahrt_nach_planaenderung: ["gestern", "heute"], material_defekt: ["a1", "a2"], panne: ["f1", "f2", "f3"], schicht_offen: [0, 1, 2, 3].map(S), unterkunft_fehlt: ["gestern", "heute"], unterkunft_weg: ["b1", "b2", "b3"] });
await db.exec(NEU);
console.log("— nachher");
const s = await lv();
pruefe("LV : Server und Browser sagen Wort für Wort dasselbe", s, browser);
pruefe("LV : wer noch gemeldet ist", Object.keys(s), ["fast", "voll", "ueber", "laeuft", "entwurf", "fertigueber", "weiter", "offen"]);
pruefe("LV : die Worte", ["voll", "laeuft"].map((k) => s[k].slice(0, 2)), [["kritisch", "Test voll · Los 7: LV ganz verbraucht — Nachtrag beantragen"], ["wichtig", "Test laeuft · Los 7: Leistung über dem LV — Nachtrag läuft, nachfassen"]]);
pruefe("Unterkunft", await uk(), ["v2", "v3", "z1"]);
const soll = { fahrer_fehlt: 1, fahrt_nach_planaenderung: ["heute"], material_defekt: ["a1"], panne: ["f1"], schicht_offen: [0, 3].map(S), unterkunft_fehlt: ["heute"], unterkunft_weg: ["b2", "b3"] };
pruefe("Lage : die schon offenen falschen Fälle schließen", await ticks(), soll); pruefe("Lage : zweimal gleich", await ticks(), soll);
await neueWelt(); pruefe("Lage : leer angefangen", await ticks(), soll);
pruefe("Rechte unverändert", J(await rechte()), rechteNeu);
await db.close(); console.log(rot ? `${rot} ROT` : "alles grün"); process.exit(rot ? 1 : 0);
