// DIE ÜBRIGEN GEREGELTEN GLOCKEN (Z4, 24.12.2026) : 20261224007100, auf dem ganzen Baum der Migrationen. ALLE DATEN ERFUNDEN, keine echte Datenbank.
//   node scripts/alarm-wahr-1224/rest.pglite.mjs
import fs from "node:fs";
import process from "node:process";
import { weltAufbauen } from "../../src/__tests__/m2-s-droits/_welt.js";
import { spielen, migrationsListe } from "../../src/__tests__/bugs947/l15/_pglite-dekor.js";

const M = "20261224007100_glocken_rest_geregelt_1224";
let schlecht = 0;
const pruef = (was, ist, soll) => { const ok = JSON.stringify(ist) === JSON.stringify(soll); if (!ok) schlecht++; console.log(`${ok ? "ok " : "ROT"} ${was}${ok ? "" : ` — ist ${JSON.stringify(ist)}, soll ${JSON.stringify(soll)}`}`); };
const inv = fs.readFileSync(`supabase/rollback/${M}_inverse.sql`, "utf8");
if (!migrationsListe().includes(M + ".sql")) throw new Error("Migration fehlt im Baum");
const db = await weltAufbauen(); await db.exec(inv);
const q = async (s, p) => (await db.query(s, p)).rows, J = JSON.stringify, zahl = async (s, p) => Number((await q(s, p))[0].n);
const JETZT = "2026-12-24T14:00:00Z", KEY = "zwilling:meldungen_ablegen_1223", HER = "2026-12-20T08:00:00Z", ALT = "2026-11-20T08:00:00Z";
const EMP = (await q("select id from public.profiles order by id limit 1"))[0].id;
const karte = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [J(o)]);
const buch = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, typeof v === "string" ? v : J(v)]);
const glocke = (name, typ, { quelle = name, an = "dispo:einsatzleiter", prio = "wichtig", text = "Text", ziel = {}, am = HER } = {}) => q("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id, ziel, created_at) values ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)", [EMP, an, typ, prio, name, text, quelle, J(ziel), am]);
const offen = async () => (await q("select titel t from public.notifications where zurueckgezogen_am is null and (titel ~ '^[+-] ') order by 1")).map((x) => x.t);
const lauf = async (t = JETZT) => { await q("select public.signale_faelle_zu_1223($1::timestamptz)", [t]); return q("select public.glocken_rest_geregelt_1224($1::timestamptz)", [t]).catch(() => null); };
const tag = (d) => ({ weekTag: "21.12-27.12.26", block: 0, tag: d }), MA = { an: "ma:erf1" }, LOHN = { an: "dispo:lohn" };
const ANTR = [{ id: "a1", typ: "urlaub", status: "genehmigt" }, { id: "a2", typ: "urlaub", status: "eingereicht" }, { id: "a3", typ: "krank", status: "genehmigt", bis: "2026-12-30" }, { id: "a4", typ: "urlaub", status: "storniert" }];
const SONST = { antraege: [{ id: "s1", typ: "vorschuss", status: "abgelehnt" }, { id: "s2", typ: "vorschuss", status: "eingereicht" }] };
await db.exec("set session_replication_role = replica");
await karte({ [KEY]: "an" }); await buch("state:antraege", ANTR); await buch("state:sonstige_antraege", SONST);
// « - » : geregelt, muss gehen ; « + » : echt oder unklar, muss bleiben
await glocke("- aus Schicht entfernt, gestern vorbei", "schicht_entfernt", { ...MA, prio: "kritisch", ziel: tag(0) }); await glocke("+ aus Schicht entfernt, morgen", "schicht_entfernt", { ...MA, prio: "kritisch", ziel: tag(4) });
await glocke("- Schicht geändert, vorbei", "schicht_aenderung", { ...MA, prio: "kritisch", ziel: tag(1) }); await glocke("+ Schicht geändert, ohne Tag", "schicht_aenderung", { ...MA, prio: "kritisch" });
await glocke("- Baustelle storniert, vorbei", "baustelle_storniert", { ...MA, ziel: tag(2) }); await glocke("+ Baustelle storniert, heute", "baustelle_storniert", { ...MA, ziel: tag(3) });
await glocke("- Antwort auf eine Schicht, vorbei", "zuweisung_status", { ziel: tag(1) }); await glocke("+ Antwort für die ganze Woche, sie läuft noch", "zuweisung_status", { ziel: { weekTag: "21.12-27.12.26" } });
await glocke("- Lohn, Urlaub genehmigt", "antrag_neu", { ...LOHN, quelle: "antrag:a1" }); await glocke("+ Lohn, Urlaub noch offen", "antrag_neu", { ...LOHN, quelle: "antrag:a2:lohn" }); await glocke("+ Lohn, krank bis zum 30.", "antrag_neu", { ...LOHN, quelle: "antrag:a3:lohn" });
await glocke("- Lohn, storniert", "antrag_neu", { ...LOHN, quelle: "antrag:a4:lohn" }); await glocke("- Lohn, Vorschuss abgelehnt", "antrag_neu", { ...LOHN, quelle: "antrag:s1:lohn" }); await glocke("+ Lohn, Vorschuss offen", "antrag_neu", { ...LOHN, quelle: "antrag:s2:lohn" });
await glocke("- Lohn, Antrag gibt es nicht mehr", "antrag_neu", { ...LOHN, quelle: "antrag:weg:lohn", am: ALT }); await glocke("+ Lohn, Antrag noch nicht angekommen", "antrag_neu", { ...LOHN, quelle: "antrag:neu:lohn", am: "2026-12-23T08:00:00Z" });
await glocke("+ Lohn, eine andere alte Auskunft", "dokument_unterschrieben", { ...LOHN, prio: "info", am: ALT });
await glocke("- Abwesenheit, Tag vorbei", "abwesenheit_konflikt", { text: "Erfunden Eins: Abwesenheit (Urlaub) am 21.12.2026 trotz bestätigter Zuweisung (Bau X)." }); await glocke("+ Abwesenheit, Tag kommt", "abwesenheit_konflikt", { text: "Erfunden Eins: Abwesenheit (Urlaub) am 28.12.2026 trotz bestätigter Zuweisung (Bau X)." });
await glocke("- Zusage aufgehoben, Tag vorbei", "abwesenheit_konflikt", { ...MA, text: "Bau X · 20.12.2026: Abwesenheit (Urlaub) — du musst diese Schicht nicht antreten." }); await glocke("+ Abwesenheit, kein Tag", "abwesenheit_konflikt", { text: "Erfunden: Abwesenheit" });
await glocke("- Baustelle weg, Wochen vorbei", "baustelle_geloescht", { ...MA, prio: "kritisch", quelle: "baustelle-geloescht:erf1:bau-x:07.12-13.12.26,14.12-20.12.26" }); await glocke("+ Baustelle weg, eine Woche kommt", "baustelle_geloescht", { ...MA, prio: "kritisch", quelle: "baustelle-geloescht:erf1:bau-y:14.12-20.12.26,28.12-03.01.27" });
await glocke("+ Baustelle weg, ohne Woche", "baustelle_geloescht", { ...MA, prio: "kritisch", quelle: "baustelle-geloescht:erf1:bau-z", am: ALT });
await glocke("- Dokument unterschrieben, alt", "dokument_unterschrieben", { prio: "info", am: ALT }); await glocke("+ Dokument unterschrieben, neu", "dokument_unterschrieben", { prio: "info" });
await glocke("- unterschrieben zurück, alt", "dokument_unterschrieben_zurueck", { am: ALT }); await glocke("- Schicht erfasst, alt", "schicht_erfasst", { ...MA, prio: "info", am: ALT }); await glocke("+ Nachweis der Person gelöscht, alt", "dokument_geloescht", { ...MA, am: ALT });
await glocke("+ Tankbeleg fehlt, alt", "beleg_fehlt", { am: ALT }); await glocke("+ Unfall, alt", "arbeitsunfall", { prio: "kritisch", am: ALT });
await db.exec("set session_replication_role = origin");
const ALLE = await offen(), BLEIBT = ALLE.filter((x) => x.startsWith("+")), GEHT = ALLE.filter((x) => x.startsWith("-"));

console.log("\n— VOR der Migration —"); await db.exec("begin"); await q("select public.signale_faelle_zu_1223($1::timestamptz)", [JETZT]); await q("select public.signale_faelle_zu_2_1223($1::timestamptz)", [JETZT]); await q("select public.zwilling_auskunft_ablegen($1::timestamptz)", [JETZT]);
pruef("die drei Läufe von gestern lassen alle geregelten klingeln", (await offen()).filter((x) => x.startsWith("-")), GEHT); await db.exec("rollback");
console.log("\n— NACH der Migration —"); await spielen(db, M + ".sql"); await spielen(db, M + ".sql");
pruef("das Aufsetzen allein zieht nichts zurück", (await offen()).length, ALLE.length);
await karte({}); await lauf(); pruef("Schalter aus : nichts geschieht", (await offen()).length, ALLE.length);
await karte({ [KEY]: "an" }); const vor = await zahl("select count(*) n from public.notifications");
await lauf(); pruef("alle geregelten gehen, alle echten und unklaren bleiben", await offen(), BLEIBT);
pruef("nichts gelöscht, keine neue Meldung ; jede nennt ihren Grund", [await zahl("select count(*) n from public.notifications") - vor, await zahl("select count(*) n from public.notifications where titel like '- %' and daten ->> 'zurueck_weil' is null")], [0, 0]);
await lauf(); pruef("zweimal rechnen ändert nichts", await offen(), BLEIBT);
await q("select set_config('josan.intern', 'on', false)");
await glocke("+ Büro, derselbe Antrag", "antrag_neu", { quelle: "antrag:a2:einsatzleiter" });
await buch("state:antraege", ANTR.map((x) => (x.id === "a2" ? { ...x, status: "genehmigt" } : x)));
pruef("Antrag entschieden : im Büro und bei Lohn geht die Glocke im selben Augenblick", (await offen()).filter((x) => /noch offen|derselbe/.test(x)), []);
await buch("state:sonstige_antraege", "{kaputt").catch(() => null); await lauf("2026-12-24T15:00:00Z");
pruef("ein unlesbares Buch schließt nichts", (await offen()).includes("+ Lohn, Vorschuss offen"), true);
pruef("Rechte : nur der Server", await q("select has_function_privilege('authenticated', 'public.glocken_rest_geregelt_1224(timestamptz,boolean)', 'execute') a, has_function_privilege('authenticated', 'public.glocken_rest_urteil_1224(timestamptz,boolean)', 'execute') b, has_function_privilege('service_role', 'public.glocken_rest_geregelt_1224(timestamptz,boolean)', 'execute') c"), [{ a: false, b: false, c: true }]);

console.log("\n— Die Inverse —"); await db.exec(inv);
pruef("Funktionen und Auslöser weg, die alte Liste zurück", [await zahl("select count(*) n from pg_proc where proname like 'glocke%\\_1224'"), await zahl("select count(*) n from pg_trigger where tgname like 'trg_96_glocken_antrag%'"), await zahl("select cardinality(public.signal_schicht_vorbei_typen()) n")], [0, 0, 27]);
await db.close(); console.log(schlecht ? `\n${schlecht} ROT` : "\nalles grün"); process.exit(schlecht ? 1 : 0);
