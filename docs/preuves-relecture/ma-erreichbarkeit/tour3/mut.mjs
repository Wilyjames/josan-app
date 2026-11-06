import fs from "node:fs"; import { execSync } from "node:child_process";
const PS="src/modules/einsatzsteuerung/planSenden.js", SQL="supabase/migrations/20261106120600_lauf4_bestaetigung_erinnerung.sql", HK="src/modules/bestaetigung/hooks.js", BF="src/modules/bestaetigung/befehle.js", VW="src/modules/verwaltung/hooks.js";
const M = [
 ["M1 gesendetVon : plus ancien → plus récent", PS, ".filter(Boolean).sort()[0] || null", ".filter(Boolean).sort().pop() || null", 1],
 ["M2 kanon : nom de fiche ignoré", PS, "kanon.set(id, { name: ficheN || namen[0], namen });", "kanon.set(id, { name: namen[0], namen });", 1],
 ["M3 envoi : autres noms sans heure", PS, "namenVon(n).forEach((x) => { if (namensSchluessel(x) !== namensSchluessel(n)) ficheName.set(x, x); });", "", 1],
 ["M4 planAusschluss : Urlaub non filtré si inconnu", PS, "freigaben === undefined ? liste.filter((a) => a && a.typ !== \"urlaub\") : liste", "liste", 1],
 ["M5 lage : ausser sur e (pas zellSicht)", PS, "ausser && ausser(zellSicht(e))", "ausser && ausser(e)", 1],
 ["M6 envoi : abwesend sur e (pas zellSicht)", PS, "!abwesend(zellSicht(e))", "!abwesend(e)", 1],
 ["M7 veraltet : stand du seul nom canonique", PS, "namenVon(n).map((x) => neuester.get(namensSchluessel(x))).filter(Boolean).sort().pop()", "neuester.get(namensSchluessel(n))", 1],
 ["M8 SQL fenêtre par wk", SQL, "partition by p.tag, coalesce(p.ma_id, 'wk:' || p.wk)", "partition by p.tag, p.wk", 1],
 ["M9 SQL group by wk", SQL, "group by o.tag, o.ma_id, case when o.ma_id is null then o.wk end", "group by o.tag, o.ma_id, o.wk", 1],
 ["M10 SQL lookbehind ôtée", SQL, "(?<!\\\\)((?:\\\\\\\\)*)\\\\u0000", "((?:\\\\\\\\)*)\\\\u0000", 3],
 ["M11 SQL paires ôtées", SQL, "(?<!\\\\)((?:\\\\\\\\)*)\\\\u0000', '\\1'", "(?<!\\\\)\\\\u0000', ''", 3],
 ["M12 SQL min→max", SQL, "min(o.erst_gesendet) as gesendet", "max(o.erst_gesendet) as gesendet", 1],
 ["M13 SQL fenêtre ôtée (par ligne)", SQL, "min(public.kv_ts(p_wa ->> p.wk)) over (partition by p.tag, coalesce(p.ma_id, 'wk:' || p.wk))", "public.kv_ts(p_wa ->> p.wk)", 1],
 ["M14 hook : projection sans nom", HK, "onLegacyRef.current(...projektion)", "onLegacyRef.current(projektion[0], e.name)", 1],
 ["M15 antwortProjektion : nom de session", BF, "[gruen, einsatz && einsatz.name]", "[gruen, null]", 1],
 ["M16 vw hook : {} avant lecture", VW, "urlaubFreigaben: q.data ? (daten.urlaubFreigaben || {}) : undefined,", "urlaubFreigaben: daten.urlaubFreigaben,", 1],
];
const only = process.argv[2];
for (const [nom, f, a, b, n] of M) {
  if (only && !nom.startsWith(only + " ")) continue;
  const src = fs.readFileSync(f, "utf8");
  const cnt = src.split(a).length - 1;
  if (cnt !== n) { console.log(`${nom} : MOTIF ${cnt}/${n} — non appliqué`); continue; }
  fs.writeFileSync(f, src.split(a).join(b));
  let out = "";
  try { out = execSync("npx vitest run src/__tests__/ma-erreichbarkeit/ src/__tests__/sim5-plansenden-knopf.test.js src/modules/einsatzsteuerung/__tests__/plan-senden-urgence-kw44.test.js 2>&1", { encoding: "utf8", timeout: 600000 }); } catch (e) { out = e.stdout || ""; }
  fs.writeFileSync(f, src);
  const m = out.match(/^\s+Tests\s+(.*)$/m);
  console.log(`${nom} : ${/failed/.test(m ? m[1] : "") ? "TUÉ" : "SURVIT"} (${m ? m[1].trim() : "?"})`);
}
