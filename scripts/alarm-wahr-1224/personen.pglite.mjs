// KEINE FALSCHEN ALARME, Seite Personen, am Server (Z4, 24.12.2026) : 20261224005600, auf dem ganzen Baum der Migrationen. ALLE DATEN ERFUNDEN, keine echte Datenbank.
//   node scripts/alarm-wahr-1224/personen.pglite.mjs
// Jede Prüfung läuft zweimal : VOR der Migration (die falsche Meldung muss da sein) und NACH ihr (sie ist weg, die echte bleibt). Danach die Inverse.
import fs from "node:fs";
import process from "node:process";
import { weltAufbauen } from "../../src/__tests__/m2-s-droits/_welt.js";
import { spielen, migrationsListe } from "../../src/__tests__/bugs947/l15/_pglite-dekor.js";
import { kurzHash } from "../../src/modules/zwillingZustand/assistenten.js";

const M = "20261224005600_falsche_alarme_personen_1224";
let schlecht = 0;
const pruef = (was, ist, soll) => { const ok = JSON.stringify(ist) === JSON.stringify(soll); if (!ok) schlecht++; console.log(`${ok ? "ok " : "ROT"} ${was}${ok ? "" : ` — ist ${JSON.stringify(ist)}, soll ${JSON.stringify(soll)}`}`); };
const inv = fs.readFileSync(`supabase/rollback/${M}_inverse.sql`, "utf8");
if (!migrationsListe().includes(M + ".sql")) throw new Error("Migration fehlt im Baum");
const db = await weltAufbauen();
await db.exec(inv);   // zuerst der Stand davor
const q = async (s, p) => (await db.query(s, p)).rows;
const w1 = async (s, p) => Object.values((await q(s, p))[0] || { x: null })[0];
const setzen = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
const plus = (iso, n) => { const t = new Date(`${iso}T12:00:00Z`); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const HEUTE = await w1("select ((now() at time zone 'Europe/Berlin')::date)::text");
const MONTAG = plus(HEUTE, 7 - ((new Date(`${HEUTE}T12:00:00Z`).getUTCDay() + 6) % 7));
const kurz = (iso, j) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}${j ? "." + iso.slice(2, 4) : ""}`;
const W = `${kurz(MONTAG)}-${kurz(plus(MONTAG, 6), true)}`;
const T = (d) => plus(MONTAG, d);
const Z = (n, id) => [0, n, "", 0, id, ""];
const KAI = ["Kai Muster", "erf-kai"], LEA = ["Lea Probe", "erf-lea"];
const woche = (o = {}) => ({ tag: W, monday: MONTAG, blocks: [{ t: ["Nord", "Nord", "Nord", "Nord", "", "", ""],
  d: [0, 1, 2, 3, 4, 5, 6].map((d) => (d === o.storno ? [0, 0, 0, 0, 0, 0, "Storniert"] : null)),
  p: [[0, 1, 2, 3].map((d) => (d === o.ersetzt ? Z(...LEA) : Z(...KAI))).concat([null, null, null])] }] });
const krank = (x = {}) => ({ id: "k1", typ: "krank", name: KAI[0], maId: KAI[1], von: T(0), bis: T(3), status: "eingereicht", ...x });
const offen = async () => (await q("select objekt_ref r from public.zwilling_fakten where regel = 'ausfall' and offen")).map((x) => [0, 1, 2, 3, 9].filter((d) => x.r === kurzHash(`schicht:${W}|0|${d}`))[0] ?? "?").sort();
const abgleich = (t) => w1("select public.zwilling_ausfall_abgleichen($1::timestamptz)", [t || new Date().toISOString()]);

await q(`insert into public.app_config (key, value) values ('read_from', '{"n3:q2_reste_1213":"an","zwilling:ein_zustand_1213":"an","bestaetigung:planungsfall_erinnerung_1130":"an"}') on conflict (key) do update set value = public.app_config.value || excluded.value`);

console.log("\n— VOR der Migration : die falschen Meldungen —");
await setzen("plan:week:" + W, woche());
await setzen("state:antraege", []);
await setzen("state:antraege", [krank()]);
pruef("Ausfall : vier Schichten ohne Kai", await offen(), [0, 1, 2, 3]);
await setzen("plan:week:" + W, woche({ storno: 1, ersetzt: 2 }));
pruef("VOR : storniert und ersetzt bleiben als Ausfall stehen", await offen(), [0, 1, 2, 3]);

const FALL = (id, tag, day, x = {}) => ({ id, tag, day, created_at: "2026-12-01T09:00:00.000Z", status: "offen", name: KAI[0], maId: KAI[1], quelle: "abwesenheit", schichtKey: `b0:t${day}:p0`, ...x });
const VMO = plus(MONTAG, -14), VW = `${kurz(VMO)}-${kurz(plus(VMO, 6), true)}`;
await setzen("state:planungsfaelle", [FALL("f-echt", W, 0), FALL("f-storno", W, 1), FALL("f-ersetzt", W, 2), FALL("f-vorbei", VW, 1), FALL("f-ohne-tag", "", 1), FALL("f-woche-fremd", `${kurz(T(7))}-${kurz(T(13), true)}`, 1)]);
const TAGS = `${plus(HEUTE, 0)}T11:00:00Z`;
const klingelt = async () => { await q("select public.planungsfall_offen_erinnern($1::timestamptz)", [TAGS]); return (await q("select distinct split_part(quelle_id, ':', 2) f from public.notifications where quelle_id like 'planungsfall-offen:%' and zurueckgezogen_am is null order by 1")).map((x) => x.f); };
pruef("VOR : alle sechs Fälle klingeln", await klingelt(), ["f-echt", "f-ersetzt", "f-ohne-tag", "f-storno", "f-vorbei", "f-woche-fremd"].sort());

const U = (n) => `00000000-0000-4000-8000-00000012240${n}`;
await q("insert into public.dokument_typen (id, name, kategorie, pflicht, source_key, warnung_tage) select $1, 'Schweißschein (erf.)', (enum_range(null::public.dokument_kategorie))[1], false, 'erf-typ', '{30,7}'", [U(0)]);
await q("select set_config('josan.intern', 'on', false)");
const leute = { 1: "echt", 2: "erneuert", 3: "neu ungeprüft", 4: "ausgetreten", 5: "geht vorher" };
for (const n of [1, 2, 3, 4, 5]) await q("insert into public.mitarbeiter (id, name, source_key, aktiv, austritt) values ($1, $2, $3, $4, $5)", [U(n), `Erfunden ${n}`, `erf-${n}`, n !== 4, n === 5 ? plus(HEUTE, 3) : null]);
const dok = async (n, abl, status) => q("insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am, daten, source_key) values ($1, $2, $3, $4::jsonb, $5)", [U(n), U(0), abl, JSON.stringify(status ? { pruefung: { status } } : {}), `erf-dok-${n}-${abl}-${status}`]);
const doks = async () => { for (const n of [1, 2, 3, 4, 5]) await dok(n, plus(HEUTE, 7), "geprueft"); await dok(2, plus(HEUTE, 400), "geprueft"); await dok(3, plus(HEUTE, 400), "offen"); };
const dokGemeldet = async () => { await q("select public.dokumente_ablauf_pruefen()"); return (await q("select distinct m.source_key k from public.erinnerungen e join public.ma_dokumente d on d.id = e.ref_id join public.mitarbeiter m on m.id = d.mitarbeiter_id where e.typ = 'dokument_ablauf' and d.typ_id = $1 order by 1", [U(0)])).map((x) => leute[x.k.slice(4)]); };
await doks();
pruef("VOR : alle fünf Dokumente klingeln", await dokGemeldet(), ["echt", "erneuert", "neu ungeprüft", "ausgetreten", "geht vorher"]);
await q("delete from public.erinnerungen where typ = 'dokument_ablauf'"); await q("delete from public.ma_dokumente where typ_id = $1", [U(0)]);

const au = async (antr, ...mehr) => (await q("select o_an, o_quelle from public._au_fehlt_soll($1::jsonb, $2::jsonb, now())", [JSON.stringify([antr, ...mehr]), JSON.stringify([{ id: "m-1", name: "Ali Gleich" }, { id: "m-2", name: "Ali Gleich" }, { id: "m-3", name: "Eva Einzig" }])])).map((x) => x.o_an).filter((x) => x.startsWith("ma:")).sort();
const AU = { id: "a1", typ: "krank", status: "genehmigt", von: plus(HEUTE, -10), bis: plus(HEUTE, -8) };
pruef("VOR : zwei Ali, der Antrag gehört m-1, die Mahnung geht an m-2", await au({ ...AU, name: "Ali Gleich", maId: "m-1" }), ["ma:m-2"]);

const DECKT = { ...AU, id: "a2", name: "Eva Einzig", maId: "m-3", von: plus(HEUTE, -12), bis: plus(HEUTE, -7), fileId: "f1" };
pruef("VOR : die AU liegt an einer anderen Krankmeldung, gemahnt wird trotzdem", await au({ ...AU, name: "Eva Einzig", maId: "m-3" }, DECKT), ["ma:m-3"]);
console.log("\n— NACH der Migration —");
await spielen(db, M + ".sql"); await spielen(db, M + ".sql");   // zweimal : wiederholbar
await q("update public.zwilling_fakten set offen = false, geschlossen_am = now() where regel = 'ausfall' and objekt_ref = $1", [kurzHash(`schicht:${W}|0|3`)]);   // eine Person hat ihn geschlossen
pruef("Abgleich : storniert und ersetzt schließen", await abgleich(), { geoeffnet: 0, geschlossen: { "Es fehlt niemand mehr": 1, "Die Schicht findet nicht statt": 1 } });
pruef("offen bleibt der echte Ausfall ; der von Hand geschlossene bleibt zu", await offen(), [0]);
pruef("zweimal rechnen ändert nichts", await abgleich(), { geoeffnet: 0, geschlossen: {} });
await setzen("plan:week:" + W, woche());
pruef("Schicht findet doch statt, Kai steht wieder darauf : beide öffnen wieder", [(await abgleich()).geoeffnet, await offen()], [2, [0, 1, 2]]);
await setzen("state:antraege", [krank({ status: "abgelehnt" })]);
await abgleich();
pruef("Abwesenheit zurückgezogen : nichts mehr offen", await offen(), []);
await setzen("state:antraege", [krank()]);
await abgleich();
pruef("dieselbe Abwesenheit kommt wieder : wieder offen", await offen(), [0, 1, 2].concat((await offen()).includes(3) ? [3] : []));
await q("update public.zwilling_fakten set daten = jsonb_build_object('ursache', 'Ausfall · nicht verfügbar') where regel = 'ausfall' and objekt_ref = $1", [kurzHash(`schicht:${W}|0|0`)]);
await setzen("state:antraege", []);
await abgleich();
pruef("Ausfall aus dem Büro : ohne Antrag bleibt er offen", await offen(), [0]);
await db.exec("alter table public.app_state disable trigger user"); await q("update public.app_state set value = '{kaputt' where key = 'state:antraege'"); await db.exec("alter table public.app_state enable trigger user");
pruef("Anträge nicht lesbar : es wird nichts geschlossen und nichts geöffnet", await abgleich(), { geoeffnet: 0, geschlossen: {} });
await setzen("state:antraege", []);
pruef("der Tag danach schließt ihn", (await abgleich(`${T(1)}T10:00:00Z`)).geschlossen, { "Der Tag ist vorbei": 1 });
pruef("Rechte : nur der Server", await q("select has_function_privilege('authenticated', 'public.zwilling_ausfall_abgleichen(timestamptz)', 'execute') a, has_function_privilege('anon', 'public.planungsfall_hinfaellig(jsonb,date)', 'execute') b, has_function_privilege('authenticated', 'public.dokument_ablauf_erledigt(uuid)', 'execute') c, has_function_privilege('service_role', 'public.zwilling_ausfall_abgleichen(timestamptz)', 'execute') d"), [{ a: false, b: false, c: false, d: true }]);

await setzen("plan:week:" + W, woche({ storno: 1, ersetzt: 2 }));
pruef("Planungs-Fall : nur der echte und die nicht beurteilbaren klingeln noch", await klingelt(), ["f-echt", "f-ohne-tag", "f-woche-fremd"]);
await doks();
pruef("Dokument : nur das echte und das mit ungeprüftem Nachfolger klingeln", await dokGemeldet(), ["echt", "neu ungeprüft"]);
pruef("AU : die Mahnung geht an m-1", await au({ ...AU, name: "Ali Gleich", maId: "m-1" }), ["ma:m-1"]);
pruef("AU : doppelter Name ohne Nummer mahnt keine falsche Person", await au({ ...AU, name: "Ali Gleich" }), []);
pruef("AU : eindeutiger Name wie bisher", await au({ ...AU, name: "eva einzig" }), ["ma:m-3"]);
pruef("AU : liegt sie an einer anderen Krankmeldung, die alles deckt, schweigt die Mahnung", await au({ ...AU, name: "Eva Einzig", maId: "m-3" }, DECKT), []);
pruef("AU : deckt die andere nicht alle Tage oder gehört sie jemand anderem, wird gemahnt", [await au({ ...AU, name: "Eva Einzig", maId: "m-3" }, { ...DECKT, bis: plus(HEUTE, -9) }), await au({ ...AU, name: "Eva Einzig", maId: "m-3" }, { ...DECKT, maId: "m-1" })], [["ma:m-3"], ["ma:m-3"]]);

console.log("\n— Die Inverse —");
await db.exec(inv);
pruef("die vier neuen Funktionen sind weg", await w1("select count(*)::int from pg_proc where proname in ('zwilling_ausfall_abgleichen','planungsfall_hinfaellig','dokument_ablauf_erledigt','plan_schichten_1224')"), 0);
pruef("AU wie vorher", await au({ ...AU, name: "Ali Gleich", maId: "m-1" }), ["ma:m-2"]);
await db.close();
console.log(schlecht ? `\n${schlecht} ROT` : "\nalles grün"); process.exit(schlecht ? 1 : 0);
