// EINE GEREGELTE SACHE KLINGELT NICHT WEITER (Z4, 24.12.2026) : 20261224006300, auf dem ganzen Baum der Migrationen. ALLE DATEN ERFUNDEN, keine echte Datenbank.
//   node scripts/alarm-wahr-1224/glocken.pglite.mjs
import fs from "node:fs";
import process from "node:process";
import { weltAufbauen } from "../../src/__tests__/m2-s-droits/_welt.js";
import { spielen, migrationsListe } from "../../src/__tests__/bugs947/l15/_pglite-dekor.js";

const M = "20261224006300_glocken_geregelt_1224";
let schlecht = 0;
const pruef = (was, ist, soll) => { const ok = JSON.stringify(ist) === JSON.stringify(soll); if (!ok) schlecht++; console.log(`${ok ? "ok " : "ROT"} ${was}${ok ? "" : ` — ist ${JSON.stringify(ist)}, soll ${JSON.stringify(soll)}`}`); };
const inv = fs.readFileSync(`supabase/rollback/${M}_inverse.sql`, "utf8");
if (!migrationsListe().includes(M + ".sql")) throw new Error("Migration fehlt im Baum");
const db = await weltAufbauen(); await db.exec(inv);
const q = async (s, p) => (await db.query(s, p)).rows;
const HEUTE = (await q("select ((now() at time zone 'Europe/Berlin')::date)::text d"))[0].d;
const plus = (n) => { const t = new Date(`${HEUTE}T12:00:00Z`); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const U = (n) => `00000000-0000-4000-8000-0000012240${String(n).padStart(2, "0")}`;
await db.exec("set session_replication_role = replica");
await q("insert into public.dokument_typen (id, name, kategorie, pflicht, source_key, warnung_tage) values ($1, 'Schein (erf.)', (enum_range(null::public.dokument_kategorie))[1], false, 'erf-t', '{30,7}')", [U(0)]);
for (let n = 1; n <= 8; n++) await q("insert into public.mitarbeiter (id, name, source_key, aktiv) values ($1, $2, $3, $4)", [U(n), `Erfunden ${n}`, `erf-${n}`, n !== 5]);
const E1 = (await q("select id from public.profiles order by id limit 1"))[0].id, E2 = (await q("select id from public.profiles order by id offset 1 limit 1"))[0].id;
const dok = (id, ma, ab, status = "geprueft", x = {}) => q("insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am, daten, source_key, deleted_at) values ($1, $2, $3, $4, $5::jsonb, $6, $7)", [U(id), U(ma), U(0), ab, JSON.stringify({ pruefung: { status } }), x.kv === null ? null : `k${id}`, x.weg || null]);
const glocke = (name, quelle, { emp = E1, text = "bis bald", ref = null, typ = "dokument_ablauf" } = {}) => q("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id, ref_tabelle, ref_id, daten) values ($1, 'dispo:verwaltung', $2, 'wichtig', $3, $4, $5, $6, $7, '{\"x\":1}')", [emp, typ, name, text, quelle, ref ? "ma_dokumente" : null, ref]);
const offen = async () => (await q("select titel t from public.notifications where typ like '%dokument_ablauf' and zurueckgezogen_am is null order by 1")).map((x) => x.t);
const A = plus(5), B = plus(-3), C = plus(400);
await dok(11, 1, A); await dok(12, 2, B); await dok(13, 2, C); await dok(14, 3, B); await dok(15, 3, C, "offen"); await dok(16, 4, C); await dok(17, 5, A); await dok(18, 6, A, "geprueft", { weg: "2026-12-01" }); await dok(19, 7, B); await dok(20, 8, A);
await glocke("a echt, 7 Tage", `dok-ablauf:k11:${A}:7`); await glocke("a alt, 30 Tage", `dok-ablauf:k11:${A}:30`); await glocke("a andere Person im Büro, nur 30", `dok-ablauf:k11:${A}:30`, { emp: E2 });
await glocke("b erneuert", `dok-ablauf:k12:${B}:abgelaufen`); await glocke("c Nachfolger ungeprüft, echt abgelaufen", `dok-ablauf-ma:k14:${B}:abgelaufen`); await glocke("d anderes Datum", `dok-ablauf:k16:${A}:7`);
await glocke("e ausgetreten", `dok-ablauf:k17:${A}:7`); await glocke("f gelöscht", `dok-ablauf-ma:k18:${A}:7`); await glocke("g Satz falsch, Tag vorbei", null, { ref: U(19), text: "Ein Nachweis läuft in 7 Tagen ab." });
await glocke("h unbekanntes Dokument", `dok-ablauf:weg:${A}:7`); await glocke("i Leitung 30", null, { ref: U(20), text: "Ein Nachweis läuft in 30 Tagen ab." });
await db.exec("set session_replication_role = origin");
const ALLE = ["a alt, 30 Tage", "a andere Person im Büro, nur 30", "a echt, 7 Tage", "b erneuert", "c Nachfolger ungeprüft, echt abgelaufen", "d anderes Datum", "e ausgetreten", "f gelöscht", "g Satz falsch, Tag vorbei", "h unbekanntes Dokument", "i Leitung 30"];
await q("select public.signale_faelle_zu_1223(now())").catch(() => null); await q("select public.zwilling_meldungen_erledigt(now())").catch(() => null);
console.log("\n— VOR der Migration —"); pruef("alle elf bleiben offen", (await offen()).sort(), [...ALLE].sort());

console.log("\n— NACH der Migration —");
await spielen(db, M + ".sql"); await spielen(db, M + ".sql");
pruef("die Lesung zählt, ohne zu schreiben", (await q("select grund, count(*)::int n from public.dok_glocken_urteil_1224(null) group by 1 order by 1")).map((x) => [x.grund, x.n]).sort(), [["Dokument erneuert", 1], ["Dokument gelöscht", 1], ["Person ausgetreten", 1], ["anderes Datum", 1], ["der Tag ist vorbei", 1], ["nächste Stufe hat geklingelt", 1]]);
pruef("das Aufsetzen allein zieht nichts zurück", (await offen()).length, 11);
const vor = Number((await q("select count(*)::int n from public.notifications"))[0].n);
pruef("sechs gehen", (await q("select public.dok_glocken_geregelt_1224(null, now()) n"))[0].n, 6);
const BLEIBT = ["a andere Person im Büro, nur 30", "a echt, 7 Tage", "c Nachfolger ungeprüft, echt abgelaufen", "h unbekanntes Dokument", "i Leitung 30"];
pruef("die echten und die unklaren bleiben", (await offen()).sort(), [...BLEIBT].sort());
pruef("nichts gelöscht, keine neue Meldung, Inhalt gleich", [Number((await q("select count(*)::int n from public.notifications"))[0].n) - vor, (await q("select count(*)::int n from public.notifications where typ = 'dokument_ablauf' and daten <> '{\"x\":1}'"))[0].n], [0, 0]);
pruef("zweimal rechnen ändert nichts", (await q("select public.dok_glocken_geregelt_1224(null, now()) n"))[0].n, 0);
await q("select set_config('josan.intern', 'on', false)");
await q("update public.ma_dokumente set daten = '{\"pruefung\":{\"status\":\"geprueft\"}}' where id = $1", [U(15)]);
pruef("Nachfolger geprüft : die Glocke geht im selben Augenblick", (await offen()).includes("c Nachfolger ungeprüft, echt abgelaufen"), false);
await glocke("i Leitung 7", null, { ref: U(20), text: "Ein Nachweis läuft in 7 Tagen ab." });
pruef("die nächste Stufe klingelt : die davor geht sofort, die neue bleibt", (await offen()).filter((x) => x.startsWith("i ")), ["i Leitung 7"]);
await dok(21, 1, C);
pruef("neues Dokument eingetragen : alle Glocken des alten gehen sofort", (await offen()).filter((x) => x.startsWith("a ")), []);
pruef("Rechte : nur der Server", await q("select has_function_privilege('authenticated', 'public.dok_glocken_geregelt_1224(uuid,timestamptz)', 'execute') a, has_function_privilege('authenticated', 'public.dok_glocken_urteil_1224(uuid,date)', 'execute') b, has_function_privilege('service_role', 'public.dok_glocken_geregelt_1224(uuid,timestamptz)', 'execute') c"), [{ a: false, b: false, c: true }]);

console.log("\n— Die Inverse —"); await db.exec(inv);
pruef("Funktionen und Auslöser weg", [(await q("select count(*)::int n from pg_proc where proname like 'dok\\_glocken\\_%1224'"))[0].n, (await q("select count(*)::int n from pg_trigger where tgname in ('trg_70_dok_glocke_stufe', 'trg_70_glocken_geregelt', 'trg_70_glocken_geregelt_neu')"))[0].n], [0, 0]);
await db.close(); console.log(schlecht ? `\n${schlecht} ROT` : "\nalles grün"); process.exit(schlecht ? 1 : 0);
