// « … kann einspringen » : auch die Vertretung hört die Glocke (Z4, 24.12.2026) : 20261224007400. ALLE DATEN ERFUNDEN, keine echte Datenbank.
//   node scripts/alarm-wahr-1224/einspringen.pglite.mjs
import fs from "node:fs";
import process from "node:process";
import { weltAufbauen, als, eins, KONTEN } from "../../src/__tests__/team-t2k/_welt.js";
const M = "20261224007400_glocke_einspringen_vertretung_1224";
let schlecht = 0;
const pruef = (was, ist, soll) => { const ok = JSON.stringify(ist) === JSON.stringify(soll); if (!ok) schlecht++; console.log(`${ok ? "ok " : "ROT"} ${was}${ok ? "" : ` — ist ${JSON.stringify(ist)}, soll ${JSON.stringify(soll)}`}`); };
const lies = (p) => fs.readFileSync(`supabase/${p}`, "utf8"), vor = lies(`rollback/${M}_inverse.sql`), neu = lies(`migrations/${M}.sql`);
const db = await weltAufbauen(); const q = async (s, p) => (await db.query(s, p)).rows, name = (id) => (Object.entries(KONTEN).find(([, k]) => k.sub === id) || [id])[0];
await db.exec(vor);
const SCHICHT = { text: "Kannst du?", bezug: { schicht: "2026-12-28|Turmhof|06:00", baustelle: "Turmhof", datum: "2026-12-28" } };
const stellen = (id) => als(db, "tom", () => eins(db, "select public.team_anforderung_stellen($1, 'verfuegbarkeit_abfragen', now() + interval '5 hours', $2::text[], $3::jsonb) r", [id, [KONTEN.ben.sub], JSON.stringify(SCHICHT)]));
const antwort = (id) => als(db, "ben", () => eins(db, "select public.team_anforderung_antworten($1, '{\"ja\":true}'::jsonb) r", [id]));
const wer = async (id) => (await q("select n.empfaenger_id e from public.notifications n where n.typ = 'team_anforderung_antwort' and n.ziel ->> 'anforderung' = $1", [id])).map((x) => name(x.e)).sort();
const tuer = async () => (await q("select e from public.glocke_empfaenger('dispo:einsatzleiter') e where public.team_dispo_konto(e)")).map((x) => name(x.e)).sort();
const lauf = async (id, weg) => { await stellen(id); if (weg) await q("update public.profiles set aktiv = false where id = $1", [KONTEN.tom.sub]); await antwort(id); if (weg) await q("update public.profiles set aktiv = true where id = $1", [KONTEN.tom.sub]); return wer(id); };
// die Einsatzleitung ist nur noch vertreten : eva trägt sie als zweites Profil, niemand mehr als erstes
const EL = (await q("select id, drole, droles from public.profiles where drole = 'einsatzleiter' and coalesce(aktiv, false)")).map((x) => x.id);
console.log("Einsatzleitung am Anfang :", EL.map(name).join(", "));
const vertreten = async (an) => { for (const id of EL) await q(an ? "update public.profiles set drole = 'verwaltung', droles = array['einsatzleiter'] where id = $1" : "update public.profiles set drole = 'einsatzleiter', droles = '{}' where id = $1", [id]); };

console.log("\n— VOR der Migration —");
await vertreten(true); pruef("nur vertreten : niemand hört die Antwort (der Fehler)", await lauf("anf-v-1", true), []); await vertreten(false);
console.log("\n— NACH der Migration —"); await db.exec(neu); await db.exec(neu);
pruef("wer gefragt hat, hört sie allein", await lauf("anf-n-1", false), ["tom"]);
pruef("nicht mehr aktiv : die Einsatzleitung, wie die gemeinsame Tür sie nennt", await lauf("anf-n-2", true), await tuer());
await vertreten(true); const T = await tuer();
pruef("nur vertreten : die Vertretung hört sie", [T.length > 0, await lauf("anf-n-3", true)], [true, T]); await vertreten(false);
console.log("\n— Die Inverse —"); await db.exec(vor);
await vertreten(true); pruef("zurück auf dem Stand von gestern", await lauf("anf-i-1", true), []);
await db.close(); console.log(schlecht ? `\n${schlecht} ROT` : "\nalles grün"); process.exit(schlecht ? 1 : 0);
