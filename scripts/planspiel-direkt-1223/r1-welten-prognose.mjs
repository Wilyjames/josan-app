// C4-PROGNOSE · 23.12.2026 — RÉSERVE R1 : la chaîne ENTIÈRE du direct sur des mondes INVENTÉS extrêmes (semaine courante, nuit du Nouvel An, semaine sans plan,
// aucun véhicule, base sans aucune donnée). Pour chaque monde : l'état de chaque Teil, les valeurs malades (NaN, « undefined », « Invalid Date », « [object Object] »)
// et, table par table, la preuve que le passage n'écrit rien. Pas une épreuve d'égalité.
//   BANK_TMP=<dossier> node scripts/planspiel-direkt-1223/r1-welten-prognose.mjs <CLES….tsv du bus> <huelle.mjs du bus> [monde,monde]
import { skriptBank } from "./skript-bank.mjs";
const [karte, huelle, nur] = process.argv.slice(2), B = await skriptBank({ karte, huelle, an: ["planspiel:plan_konzept_1222", "planspiel:innen_modell_1222"] }), q = async (s, p) => (await B.db.query(s, p)).rows;
const chef = (await q("select id, name from public.profiles where drole = 'chefin' limit 1"))[0]; (await B.lade("/src/lib/verlauf.js")).setVerlaufAkteur({ id: chef.id, name: chef.name || "Bank", rolle: "disposition", drole: "chefin", droles: ["chefin"] }); await (await B.lade("/src/lib/rechte.js")).rechteLaden(B.sb);
const { laufen, alleTeile } = await B.lade("/src/modules/planspielFassung/direkt/lauf.js"), { teile, fehler } = await alleTeile(); console.log("Teile", teile.length, "Ladefehler", fehler);
const tabellen = (await q("select c.relname t from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' order by 1")).map((x) => x.t);
const stand = async () => { const o = {}; for (const t of tabellen) o[t] = (await q(`select count(*)::int n, coalesce(sum(hashtextextended(x::text, 0)::numeric), 0)::text h from public."${t}" x`))[0]; return o; };
const krank = (w, pfad = "", aus = [], g = new Set(), tief = 0) => { if (aus.length > 40 || tief > 14) return aus; if (typeof w === "number") { if (!Number.isFinite(w)) aus.push(`${pfad} = ${w}`); } else if (typeof w === "string") { if (/\bundefined\b|\bNaN\b|Invalid Date|\[object Object\]/.test(w)) aus.push(`${pfad} = „${w.slice(0, 90)}“`); } else if (w && typeof w === "object" && !g.has(w)) { g.add(w); for (const [k, v] of w instanceof Map ? w : Object.entries(w)) krank(v, `${pfad}.${String(k).slice(0, 24)}`, aus, g, tief + 1); } return aus; };
const leeren = async (wo) => { await B.db.exec("set session_replication_role = replica"); for (const t of wo) await B.db.exec(`delete from public."${t}"`); await B.db.exec("set session_replication_role = origin"); };
const TAG = 86400000, WELTEN = {
  heute: { jetzt: Date.now() }, neujahr: { jetzt: Date.UTC(2026, 11, 31, 23, 30) }, ohneplan: { jetzt: Date.now() + 75 * TAG },
  ohnefahrzeug: { jetzt: Date.now(), vor: async () => { const fz = tabellen.filter((t) => /^(fahrzeug|fuhrpark)/.test(t)); await leeren(fz); await B.db.exec("set session_replication_role = replica"); const r = await q("delete from public.app_state where key ~ 'fuhrpark|fahrzeug' returning key"); await B.db.exec("set session_replication_role = origin"); console.log("  geleert:", fz.length, "Tabellen,", r.map((x) => x.key).join(" ")); } },
  leer: { jetzt: Date.now(), vor: async () => { const bleibt = /^(app_config|profiles|role_permissions|zwilling_katalog.*|zwilling_ablauf.*|.*schalter.*|.*register.*)$/; await leeren(tabellen.filter((t) => !bleibt.test(t))); } },
};
for (const [name, w] of Object.entries(WELTEN)) { if (nur && !nur.split(",").includes(name)) continue; if (w.vor) await w.vor();
  const vorher = await stand(), r0 = B.rufe.length, h0 = JSON.stringify(B.http4), t = Date.now(), K = await B.kontext({ jetzt: w.jetzt }), { bericht } = await laufen(K, teile), ms = Date.now() - t, nachher = await stand();
  console.log(`\n=== ${name} · ${K.heute} KW ${K.kw} · ${ms} ms · ${B.rufe.length - r0} Aufrufe · fertig ${bericht.filter((e) => e.zustand === "fertig").length}/${bericht.length}`);
  for (const e of bericht) if (e.zustand !== "fertig") console.log(`  ${e.zustand} ${e.name}: ${String(e.grund).slice(0, 170)}`);
  for (const te of teile) for (const n of te.liefert) if (K.werte.has(n)) { let l = []; try { l = krank(K.werte.get(n)); } catch (x) { l = ["?" + x.message]; } if (l.length) console.log(`  KRANK ${te.name}.${n}: ${l.length > 40 ? "40+" : l.length} · ${l.slice(0, 3).join(" · ")}`); }
  const neu = tabellen.filter((x) => JSON.stringify(vorher[x]) !== JSON.stringify(nachher[x])); console.log("  GESCHRIEBEN:", neu.map((x) => `${x} ${vorher[x].n}→${nachher[x].n}`).join(", ") || "nichts");
  if (JSON.stringify(B.http4) !== h0) console.log("  abgelehnt:", Object.entries(B.http4).filter(([k, v]) => (JSON.parse(h0)[k] || 0) !== v).map(([k]) => k.slice(0, 130)).join(" | ")); }
await B.zu(); process.exit(0);
