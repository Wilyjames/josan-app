// C2-PROFILE13 · 23.12.2026 — CE QUE LA VILLE LIT CHEZ LA GESCHÄFTSFÜHRUNG, REJOUÉ SOUS CHAQUE PROFIL (droits de la prod, base inventée).
// La direction ouvre la ville ; chaque lecture partie vers le serveur est gardée telle quelle, puis redemandée avec le compte de chaque profil.
//   gleich · weniger (moins de lignes ou une part) · verweigert (401/403/42501) · fehler
//   node scripts/planspiel-direkt-1223/lese-unterschied.mjs --karte <CLES-PROD.tsv> --dist <app bâtie, la page dedans> [--profile …] [--aus <fichier.json>]
import fs from "node:fs"; import { bankStarten, KONTEN } from "../planspiel-abnahme-1222/bank.mjs"; import { rechtePosen } from "./rechte-matrix.mjs"; import { BUERO } from "../../src/modules/planspielFassung/direkt/rechte.js";
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : process.argv[i + 1]; };
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), an: ["planspiel:fassung_1223", "planspiel:plan_konzept_1222", "planspiel:innen_modell_1222", "planspiel:fassung_alle_profile_1223", ...(arg("an") ? arg("an").split(",") : [])] }); await rechtePosen(bank.db);
if (arg("sql")) for (const f of arg("sql").split(",")) await bank.db.exec(fs.readFileSync(f, "utf8"));
const LESEN = new Set(JSON.parse(/freeze\((\[.*\])\)/s.exec(fs.readFileSync("src/modules/planspielFassung/direkt/arbeiter/leseRufe.gen.js", "utf8"))[1]));
const kopfVon = async (drole) => { const s = await bank.sitzung({ drole, planspiel: false }); return s; };
const chef = await kopfVon("chefin"), ruf = new Map(); let an = false;
const echt = chef.rest.behandeln.bind(chef.rest); let token = null;
chef.rest.behandeln = async (r) => { const a = await echt(r), u = new URL(r.url), rpc = /\/rpc\/(.+)$/.exec(u.pathname); if (an && !/\/auth\//.test(u.pathname) && (r.method === "GET" || (rpc && LESEN.has(rpc[1])))) { const k = r.method + " " + u.pathname + u.search + " " + (r.body || ""); if (!ruf.has(k)) ruf.set(k, { r: { method: r.method, url: r.url, body: r.body, headers: { ...r.headers } }, a: { status: a.status, body: String(a.body || "") } }); } return a; };
await chef.geh("/mein_zwilling"); await chef.ruhig(8000); an = true; await chef.page.click('[data-geste="planspiel-reiter-planspiel"]'); await chef.page.waitForSelector('.pfh[data-phase="seite"]', { timeout: 60000 }); await chef.ruhig(40000, 5000); an = false;
console.log(`Geschäftsführung: ${ruf.size} verschiedene Lesungen`);
const zeilen = (b) => { try { const x = JSON.parse(b); return Array.isArray(x) ? x.length : null; } catch { return null; } }, gross = (b) => b.length;
const name = (k, r) => { const u = new URL(r.url), t = u.pathname.split("/").at(-1); return t + (t === "app_state" || t === "kv_tabellen_lesen" || t === "kv_zeilen_lesen" ? " " + (/state:[a-z_0-9]+|app:[a-z]+|plan:[a-z]+/g[Symbol.match](decodeURIComponent(u.search) + (r.body || "")) || []).slice(0, 4).join(",") : ""); };
const aus = {};
for (const drole of arg("profile", BUERO.join(",")).split(",")) {
  const s = await kopfVon(drole); let kopf = null; const e2 = s.rest.behandeln.bind(s.rest); s.rest.behandeln = async (r) => { if (r.headers && r.headers.authorization) kopf = r.headers.authorization; return e2(r); };
  await s.geh("/mein_zwilling"); await s.ruhig(5000); if (!kopf) throw new Error("kein Ausweis für " + drole);
  aus[drole] = [];
  for (const [k, { r, a }] of ruf) { if (a.status >= 400) continue; let b; try { b = await e2({ ...r, headers: { ...r.headers, authorization: kopf } }); } catch (e) { b = { status: 500, body: String(e.message) }; }
    const text = String(b.body || ""), za = zeilen(a.body), zb = zeilen(text); let art = "gleich";
    if (b.status === 401 || b.status === 403 || /42501/.test(text.slice(0, 300))) art = "verweigert"; else if (b.status >= 400) art = "fehler"; else if (za != null && zb != null ? zb < za : gross(text) < gross(a.body) * 0.9) art = "weniger"; else if (za != null && gross(text) < gross(a.body) * 0.9) art = "weniger";
    if (art !== "gleich") aus[drole].push({ art, name: name(k, r), wie: za != null ? `${zb}/${za} Zeilen, ${gross(text)}/${gross(a.body)}` : `${gross(text)}/${gross(a.body)} Zeichen`, grund: b.status >= 400 ? text.slice(0, 160) : "" }); }
  await s.zu(); console.log(`${drole}: ${["verweigert", "weniger", "fehler"].map((x) => x + " " + aus[drole].filter((y) => y.art === x).length).join(", ")}`);
}
const je = new Map(); for (const [p, l] of Object.entries(aus)) for (const x of l) { const k = x.art + " " + x.name; if (!je.has(k)) je.set(k, { p: [], x }); if (!je.get(k).p.includes(p)) je.get(k).p.push(p); }
for (const [k, { p, x }] of [...je].sort((a, b) => b[1].p.length - a[1].p.length)) console.log(`${String(p.length).padStart(2)} ${k} · ${x.wie} ${x.grund} · ${p.length > 11 ? "" : p.join(" ")}`);
if (arg("aus")) fs.writeFileSync(arg("aus"), JSON.stringify(aus, null, 1)); await bank.zu(); process.exit(0);
