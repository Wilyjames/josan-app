// Ja → heute getan → Rückgängig, sur deux ordres : une Aufgabe et une Nachricht im Kanal « Alle »
import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env, OUT = S + "/rueck"; fs.mkdirSync(OUT, { recursive: true });
const b = await bankStarten({ karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltFaelle({}) }); const q = async (s, p) => (await b.db.query(s, p)).rows;
const WER = E.WER || "chefin", ich = (await q("select id from public.profiles where drole = $1 and coalesce(aktiv, true) order by email limit 1", [WER]))[0].id;
const kv = await q("select left(value::text, 300) v from public.app_state where key = 'state:koordination'"); console.log("ko", kv[0]?.v, (await q("select count(*)::int n from public.kv_zeilen where schluessel = 'state:koordination'").catch((e) => [e.message]))[0]);
const T = { id: "j2-t1", titel: "Unterlagen für die Baustelle Beispielhausen prüfen", status: "in_arbeit", besitzerRolle: WER, prioritaet: "wichtig", erstelltAm: new Date().toISOString(), statusVerlauf: [], nachrichten: [] };
const alt = kv[0] ? JSON.parse((await q("select value v from public.app_state where key = 'state:koordination'"))[0].v) : {}; alt.todos = [T, ...(alt.todos || [])];
await b.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ich, role: 'authenticated' })]);
await q("insert into public.app_state (key, value, version, updated_at) values ('state:koordination', $1, 1, now()) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1, updated_at = now()", [JSON.stringify(alt)]);
await b.db.exec("set session_replication_role = replica");
await q("insert into public.team_alle_nachrichten (id, von, text) values ('j2-n1', $1, 'Treffen morgen um 7 Uhr am Tor') on conflict do nothing", [ich]).catch((e) => console.log("alle", e.message));
await b.db.exec("set session_replication_role = origin");
for (const [k, g, a, s, e] of [["j2:1", "pl.koordination.aufgabePflegen.aufgabeStatusSetzen", "koordination.aufgabePflegen", "koordination.aufgabeStatusSetzen", { id: "j2-t1", status: "erledigt" }], ["j2:2", "km.dispoteam.alleMitarbeiter.alleNachrichtLoeschen", "dispoteam.alleMitarbeiter", "dispoteam.alleNachrichtLoeschen", { id: "j2-n1" }]])
  await q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status, erstellt_von) values ($1,$2,$3,$4,$5::jsonb,3,'wartet_ja',$6)", [k, g, a, s, JSON.stringify(e), ich]);
const stand = async () => JSON.stringify([(await q("select status, ergebnis from public.zwilling_auftraege where schluessel like 'j2:%' order by schluessel")), JSON.parse((await q("select value v from public.app_state where key='state:koordination'"))[0].v).todos.filter((t) => t.id === "j2-t1").map((t) => t.status), (await q("select zurueckgezogen_am is null da from public.team_alle_nachrichten where id='j2-n1'"))]);
const s = await b.sitzung({ drole: WER, breite: 1440, planspiel: false, skala: 2 }), p = s.page; await s.geh("/mein_zwilling"); await p.waitForTimeout(6000);
const auf = async (a) => { await p.evaluate((a) => { const d = document.querySelector(`[data-anker="${a}"]`); const x = d && (d.matches("details") ? d : d.querySelector("details")); if (x) x.open = true; else d?.querySelector("summary,button")?.click();  }, a); await p.waitForTimeout(1500); };
const sehe = (a) => p.evaluate((a) => (document.querySelector(`[data-anker="${a}"]`) || {}).innerText?.replace(/\n+/g, " / ").slice(0, 900), a);
const knopf = async (a, re) => { const l = p.locator(`[data-anker="${a}"] button`).filter({ hasText: re }); const n = await l.count(); if (n) { await l.first().click(); await p.waitForTimeout(4000); await s.ruhig?.(); } return n; };
await auf("zn.vorschlaege"); console.log("VOR", await sehe("zn.vorschlaege")); await p.screenshot({ path: OUT + "/1-ja.png" });
if (E.GESTE) await new Function("return (async (p,s,b,auf,sehe,knopf,stand,OUT)=>{" + fs.readFileSync(E.GESTE, "utf8") + "})")()(p, s, b, auf, sehe, knopf, stand, OUT);
console.log("STAND", await stand()); console.log("4xx", s.http4.slice(0, 6).join(" || ").slice(0, 700)); await s.zu(); await b.zu(); process.exit(0);
