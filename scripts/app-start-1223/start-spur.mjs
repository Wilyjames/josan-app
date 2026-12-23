// Z5-SERVER · 23.12.2026 — ce que l'OUVERTURE de l'app demande au serveur, demande par demande (app montée, base inventée).
//   BANK_TMP=<dossier> node scripts/app-start-1223/start-spur.mjs --karte <CLES….tsv> [--profile chefin,einsatzleiter] [--an cle1,cle2] [--weg /lage] [--dist <build>] [--stapel] [--aus <json>]
// Deux mesures par profil : « erst » (appareil nu) et « wieder » (rechargement, comme au matin). Même appel, mêmes arguments = « gleich ».
// Le monde du banc met 8 Mo de « xxxx » dans `positionen`, un champ qu'aucun vrai document ne porte : il passe ici dans `tabellen`, comme dans verw-l-saat.mjs. Sans cela, les têtes pèsent 8 Mo pour rien.
import fs from "node:fs"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : (process.argv[i + 1] || "").startsWith("--") ? true : process.argv[i + 1] ?? true; };
const an = String(arg("an", "")).split(",").filter(Boolean), weg = arg("weg", "/lage"), alles = {};
export const ohneFueller = async (db) => {
  await db.query("select set_config('request.jwt.claims', '', false)");
  const v = (await db.query("select value from public.app_state where key = 'state:dokumente'")).rows[0].value, l = typeof v === "string" ? JSON.parse(v) : v;
  await db.query("update public.app_state set value = $1, version = version + 1, updated_at = now() where key = 'state:dokumente'", [JSON.stringify(l.map(({ positionen, ...d }) => (positionen ? { ...d, tabellen: { positionen } } : d)))]);
  return `documents : ${l.length}, remplissage rangé dans tabellen`;
};
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist") || undefined, an, welt: ohneFueller });
for (const drole of String(arg("profile", "chefin")).split(",")) {
  const s = await bank.sitzung({ drole, breite: 360, planspiel: false }); let l = [], t0 = Date.now(); const von = new Map();
  await s.page.addInitScript(() => { Error.stackTraceLimit = 60; const f = window.fetch, l = (window.__stapel = []); window.fetch = function (u, o) { l.push([String((u && u.url) || u), (o && o.body) || null, new Error().stack]); return f.apply(this, arguments); }; });
  s.page.on("request", (r) => { const u = new URL(r.url()); if (!u.pathname.startsWith("/rest/v1/")) return; const x = { am: Date.now() - t0, weg: r.method() + " " + u.pathname.slice(9), args: r.method() === "GET" ? decodeURIComponent(u.search) : r.postData() || "", url: r.url(), kb: 0 }; l.push(x); von.set(r, x); });
  s.page.on("requestfinished", async (r) => { const x = von.get(r); if (!x) return; const a = await r.response().catch(() => null), b = a && await a.body().catch(() => null); x.bis = Date.now() - t0; if (b) x.kb = Math.round(b.length / 102.4) / 10; x.st = a && a.status(); });
  await s.ruhig(30000, 3000);
  const messen = async (art) => {
    l = []; t0 = Date.now(); await s.page.goto(new URL(weg, s.page.url()).href); await s.ruhig(60000, 4000); const jetzt = l;
    if (arg("stapel")) { const st = await s.page.evaluate(() => window.__stapel); for (const x of jetzt) { const i = st.findIndex((y) => y[0] === x.url && (x.weg.startsWith("GET") || y[1] === x.args)); if (i >= 0) x.stapel = st.splice(i, 1)[0][2]; } }
    (alles[drole] ||= {})[art] = jetzt;
    const je = new Map(); for (const x of jetzt) je.set(x.weg + x.args, [...(je.get(x.weg + x.args) || []), x]);
    console.log(`\n## ${drole} · ${art} : ${jetzt.length} demandes, ${je.size} différentes, ${Math.round(jetzt.reduce((a, x) => a + x.kb, 0))} kB, dernière ${Math.max(...jetzt.map((x) => x.bis || 0))} ms`);
    for (const v of je.values()) if (v.length > 1) console.log(`  ${v.length}× ${v[0].weg} ${v[0].args.slice(0, 90)}  à ${v.map((x) => x.am).join(", ")} ms · ${v[0].kb} kB`);
    const d = jetzt.filter((x) => /dokumente_koepfe|dokumente_offene/.test(x.weg)); for (const x of d) console.log(`  documents : ${x.weg} ${x.args} ${x.kb} kB à ${x.am} ms`);
  };
  await s.page.evaluate(async () => { for (const d of await indexedDB.databases()) if (d.name === "josan-kopf-basis") await new Promise((ok) => { const r = indexedDB.deleteDatabase(d.name); r.onsuccess = r.onerror = r.onblocked = ok; }); });
  await messen("erst"); await messen("wieder"); await s.zu();
}
if (arg("aus")) fs.writeFileSync(arg("aus"), JSON.stringify(alles, null, 1)); await bank.zu(); process.exit(0);
