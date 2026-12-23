// 23.12.2026 — app_config tombe à l'ouverture (503), puis répond : aucune vraie cloche perdue, aucune fausse ? Base inventée, rien ailleurs.
//   BANK_TMP=<cache> KARTE=<clés.tsv> [PROFIL=chefin] node scripts/glocken-ohne-karte-1223/karte-kommt-spaeter.mjs <dist>
//  Deux mondes neufs, la même base : « gut » (carte lue tout de suite) et « später » (chaque GET en 503 pendant PANNE_S secondes, 20 par défaut, sans rechargement ; un seul 503 ne suffit pas : le client Supabase relit lui-même). GLOCKE=kv : l'ancien magasin ; sinon « tables », la valeur de la production (bank.mjs ne pose que les clés « an »). Jugé sur les ids des cloches nées, table et magasin.
import path from "node:path";
const { bankStarten } = await import(process.cwd() + "/scripts/planspiel-abnahme-1222/bank.mjs"); const drole = process.env.PROFIL || "chefin", MS = Number(process.env.PANNE_S || 20) * 1000;
const KV = process.env.GLOCKE === "kv";
const ids = async (db) => { let kv = (await db.query("select value from public.app_state where key = 'state:notifv2'")).rows[0]; kv = kv ? kv.value : "[]"; if (typeof kv === "string") kv = JSON.parse(kv);
  return { kv: new Map((kv || []).map((x) => [x.id, x.typ])), tab: new Set((await db.query("select distinct coalesce(quelle_id, id::text) as q from public.notifications")).rows.map((r) => r.q)) }; };
const lauf = async (spaeter) => {
  const bank = await bankStarten({ karte: process.env.KARTE, an: [], dist: path.resolve(process.argv[2]), welt: KV ? null : async (db) => { await db.query(`update public.app_config set value = value || '{"notifications":"tables"}'::jsonb where key = 'read_from'`); return "Glocke: tables, wie in der Produktion"; } }), vor = await ids(bank.db), s = await bank.sitzung({ drole, breite: 1440, planspiel: false }), p = s.page; let get = 0, ab = 0, t0 = 0, karteMs = null;
  const nachAnmelden = await ids(bank.db);
  await s.ctx.route((u) => u.host === "bank.supabase.co" && /\/app_config$/.test(u.pathname), async (r) => { if (r.request().method() === "GET" && t0) { get += 1; if (spaeter && Date.now() - t0 < MS) { ab += 1; return r.fulfill({ status: 503, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: '{"message":"Störung (Probe)"}' }); } if (karteMs === null) karteMs = Date.now() - t0; } return r.fallback(); });
  t0 = Date.now(); await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForSelector("nav", { timeout: 60000 }); await s.ruhig(12000); await p.waitForTimeout(75000); await s.geh("/plan"); await s.ruhig(8000); await p.waitForTimeout(15000);
  const nach = await ids(bank.db); await s.zu(); await bank.zu(); return { kv: new Map([...nach.kv].filter(([k]) => !vor.kv.has(k))), tab: new Set([...nach.tab].filter((k) => !vor.tab.has(k))), vorher: nachAnmelden.kv.size - vor.kv.size, get, ab, karteMs };
};
const g = await lauf(false), n = await lauf(true), diff = (a, b) => [...(a.keys())].filter((k) => !b.has(k)).map((k) => String(k).split(":")[0]);
for (const [w, r] of [["Karte sofort", g], ["Karte später", n]]) console.log(`${w}: ${r.kv.size} Glocken im Magazin, ${r.tab.size} in der Tabelle (schon beim Anmelden ${r.vorher}) ; app_config ${r.get} mal gefragt, ${r.ab} mal 503, Karte nach ${r.karteMs} ms`);
const f = { "fehlen Magazin": diff(g.kv, n.kv), "zu viel Magazin": diff(n.kv, g.kv), "fehlen Tabelle": diff(g.tab, n.tab), "zu viel Tabelle": diff(n.tab, g.tab) }; for (const [k, l] of Object.entries(f)) console.log(`${k}: ${l.length} ${[...new Set(l)].join(", ")}`);
process.exit(Object.values(f).some((l) => l.length) ? 1 : 0);
