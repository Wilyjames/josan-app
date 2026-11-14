// ============================================================
//  E4 · banc LOCAL du fichier E4-requetes-select.sql (M4.r-paie-39).
//  PGlite + toutes les migrations du dépôt + 5 personnes INVENTÉES (aucune donnée réelle).
//  Il prouve trois choses :
//   ① chaque bloc est un SELECT seul (WITH … SELECT), sans mot d'écriture ;
//   ② il tourne en transaction READ ONLY, et le compte de lignes de CHAQUE table public est le même avant et après ;
//   ③ chaque contrôle compte juste sur son cas posé.
//  Lancement, depuis la racine d'un clone de josan-app, sous le piège :
//    node <bus>/travail/M4.r-paie-39/e4-banc.mjs <bus>/travail/M4.r-paie-39/E4-requetes-select.sql
//  Sortie : « E4 banc : VERT » et code 0, ou la liste des échecs et code 1.
// ============================================================
import fs from "node:fs";
import path from "node:path";
const racine = process.cwd();
const { PGlite } = await import(path.join(racine, "node_modules/@electric-sql/pglite/dist/index.js"));
const { pgcrypto } = await import(path.join(racine, "node_modules/@electric-sql/pglite/dist/contrib/pgcrypto.js"));
const { DECOR, migrationsListe, spielen } = await import(path.join(racine, "src/__tests__/bugs947/l15/_pglite-dekor.js"));
const fichier = process.argv[2];
const blocs = fs.readFileSync(fichier, "utf8").split(/\n(?=-- ===== )/).filter((b) => b.startsWith("-- ===== "))
  .map((b) => ({ titre: b.split("\n")[0].slice(9), sql: b.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n").trim().replace(/;\s*$/, "") }));
const fautes = [];
if (blocs.length !== 32) fautes.push(`32 blocs attendus, ${blocs.length} lus`);
for (const b of blocs) {   // ①
  if (!/^(with|select)\b/i.test(b.sql)) fautes.push(`${b.titre} : ne commence pas par WITH/SELECT`);
  if (/\b(insert|update|delete|merge|create|alter|drop|truncate|grant|revoke|copy|call|do|lock|vacuum|set)\b/i.test(b.sql.replace(/--[^\n]*/g, "").replace(/'[^']*'/g, "''"))) fautes.push(`${b.titre} : mot d'écriture`);
  if (b.sql.replace(/--[^\n]*/g, "").replace(/'[^']*'/g, "''").includes(";")) fautes.push(`${b.titre} : plusieurs instructions`);
}
const db = new PGlite({ extensions: { pgcrypto } });
await db.exec(DECOR);
for (const f of migrationsListe()) await spielen(db, f);
const blob = { mitarbeiter: [
  { id: "m1", name: "Probe Eins", vertrag: "vollzeit_168", urlaubTage: 26 },
  { id: "m2", name: "Probe Zwei", vertrag: "teilzeit_80_oz" },
  { id: "m3", name: "Probe Drei", vertrag: "" },
  { id: "m4", name: "Probe Vier", vertrag: "minijob_x" },
  { id: "m5", name: "Probe Fünf", vertrag: "vollzeit_168", archiviert: true },
], absenzRegeln: { teilzeit_80_oz: { urlaub: true } }, pausenregelAb: "2026-09-01", minijobGrenze: 603 };
const lohn = { loehne: { m1: { std: "15,50", zusaetze: { VA: 1 } }, m2: { std: 14 } }, funktionsZusaetze: { VA: 1.5, SAKRA: 2 },
  zuschlaege: { regeln: [{ id: "z-nacht", name: "Nacht", proz: 25, aktiv: true }, { id: "z-fei", name: "Feiertag", proz: 125, aktiv: true }] } };
await db.query("insert into public.app_state(key,value) values ('app:stammdaten',$1),('state:lohnsaetze',$2) on conflict (key) do update set value=excluded.value", [JSON.stringify(blob), JSON.stringify(lohn)]);
await db.exec(`set session_replication_role = replica;
insert into public.lohn_stundensaetze(mitarbeiter_ref,art,satz,gueltig_ab) values ('m1','grundlohn',15.5,'2026-01-01'),('m2','grundlohn',13,'2026-01-01'),('m4','grundlohn',12,'2026-01-01');
insert into public.lohn_funktionszusaetze(funktion,zusatz,gueltig_ab) values ('VA',1.5,'2026-01-01'),('SAKRA',2.5,'2026-01-01');
insert into public.lohn_zuschlagsregeln(regel_ref,name,proz,typ,aktiv) values ('z-nacht','Nacht',25,'nacht',true),('z-fei','Feiertag',100,'feiertag',true);
insert into public.lohn_abrechnungen(mitarbeiter_ref,monat) values ('m1',to_char(current_date,'YYYY-MM')),('m2',to_char(current_date,'YYYY-MM'));
insert into public.lohn_freigaben(mitarbeiter_ref,monat,status) values ('m1',to_char(current_date,'YYYY-MM'),'freigegeben'),('m3',to_char(current_date,'YYYY-MM'),'freigegeben');
insert into public.lohn_abrechnungsstand(mitarbeiter_ref,monat,abgerechnet) values ('m2',to_char(current_date,'YYYY-MM'),true);
set session_replication_role = origin;`);
const zaehlen = async () => {   // ② compte de lignes de chaque table public
  const t = (await db.query("select tablename from pg_tables where schemaname='public' order by 1")).rows.map((r) => r.tablename);
  const out = {};
  for (const n of t) out[n] = Number((await db.query(`select count(*)::int as n from public."${n}"`)).rows[0].n);
  return out;
};
const vorher = await zaehlen();
const erwartet = { "E4-06": 3, "E4-07": 3 };   // ③ les autres : 1 ligne chacun
for (const b of blocs) {
  let r;
  await db.exec("begin transaction read only");   // chaque bloc dans SA transaction read only
  try { r = await db.query(b.sql); } catch (e) { fautes.push(`${b.titre} : ${String(e.message).slice(0, 120)}`); await db.exec("rollback"); continue; }
  await db.exec("rollback");
  const code = (b.titre.match(/E4-\d\d/) || [])[0];
  if (/· COMPTE ·/.test(b.titre) && code) {
    const lignes = r.rows[0] ? Number(r.rows[0].lignes) : 0;
    if (lignes !== (erwartet[code] ?? 1)) fautes.push(`${code} : ${lignes} lignes, ${erwartet[code] ?? 1} attendues`);
    if (r.rows.some((x) => "name" in x || "detail" in x)) fautes.push(`${code} COMPTE : porte un nom ou un détail`);
  }
  if (/^Q00/.test(b.titre) && Number(r.rows[0].personnes_actives) !== 4) fautes.push("Q00 : 4 personnes actives attendues");
  if (/^TABLEAU/.test(b.titre) && r.rows.length !== 4) fautes.push(`TABLEAU : ${r.rows.length} lignes, 4 attendues`);
}
await db.exec("begin transaction read only");
try { await db.exec("insert into public.lohn_konfig default values"); fautes.push("la transaction accepte une écriture"); } catch { /* refus attendu */ }
await db.exec("rollback");
const nachher = await zaehlen();
for (const n of Object.keys(vorher)) if (vorher[n] !== nachher[n]) fautes.push(`table ${n} : ${vorher[n]} → ${nachher[n]}`);
console.log(`E4 banc : ${blocs.length} blocs, ${Object.keys(vorher).length} tables comptées avant/après`);
if (fautes.length) { console.log("E4 banc : ROUGE\n- " + fautes.join("\n- ")); process.exit(1); }
console.log("E4 banc : VERT"); process.exit(0);
