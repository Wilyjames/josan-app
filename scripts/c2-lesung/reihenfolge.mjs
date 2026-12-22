// C2-PLAN-QUELLEN 1222 — la même semaine donne-t-elle les mêmes chiffres quel que soit l’ORDRE des réponses du serveur ?
// App montée, base inventée (scripts/planspiel-abnahme-1222/bank.mjs). Chaque réponse est retardée au hasard (graine), ou une lecture choisie arrive en dernier.
//   node scripts/c2-lesung/reihenfolge.mjs --karte <tsv> --dist <dir> [--vorlauf] [--an k,…] [--ohne k,…] [--saat 1,2,3] [--spaet "state:conf"] [--ms 6000] [--breite 1440]
// Rouge (1) : deux chiffres différents pour une même gare, ou un chiffre qui change pendant que la ville est ouverte.
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : process.argv[i + 1]; }, liste = (n) => (arg(n) || "").split(",").filter(Boolean);
const b = await bankStarten({ karte: arg("karte"), dist: arg("dist"), an: liste("an"), ohne: liste("ohne"), bauen: false });
const spaet = arg("spaet") ? new RegExp(arg("spaet")) : null, ms = Number(arg("ms", 6000)), saaten = (arg("saat", "1")).split(",").map(Number);
const zufall = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
let wuerfel = () => 0, spaete = 0;
const neu0 = b.browser.newContext.bind(b.browser);
b.browser.newContext = async (o) => { const ctx = await neu0(o), route0 = ctx.route.bind(ctx), w = wuerfel;
  ctx.route = async (muster, f) => { await route0(muster, f); if (muster !== "**/*") return;
    await route0(/bank\.supabase\.co\/rest/, async (r) => { const q = r.request(), ziel = decodeURIComponent(q.url()) + (q.postData() || ""); let warte = w() * Number(arg("bis", 1500));
      if (spaet && spaet.test(ziel)) { spaete += 1; warte = ms; } await new Promise((ok) => setTimeout(ok, warte)); return r.fallback().catch(() => {}); }); };
  return ctx; };
const les = (p) => p.evaluate(() => { const g = {}; for (const e of document.querySelectorAll(".ps1215 [data-o]")) if (/^g[1-7]$/.test(e.dataset.o)) { const t = (e.textContent || "").replace(/\s+/g, " "), m = t.match(/(\d+(?:,\d+)?) (?:von \d+(?:,\d+)? )?Std/); g[e.dataset.o] = m ? m[1] : /gelesen/.test(t) ? "nicht gelesen" : "—"; } 
  const l = window.PL_APP && window.PL_APP._q && window.PL_APP._q.leitstand; return { g, wochen: l && l.weeks ? l.weeks.length : null, welt: l ? `${l.welt || "ohne"}${l.weltFehlt ? " fehlt " + l.weltFehlt : ""}` : "keine" }; }).catch(() => ({ g: {} }));
// L'App retire elle-même le « bestätigt » d'une personne krank, quelques secondes après l'ouverture (abwesenheitAbgleichen) : la base change. --vorlauf l'attend une fois, les ouvertures mesurées voient ensuite la même base.
if (process.argv.includes("--vorlauf")) { const s = await b.sitzung({ breite: 1440 }); let v = [], z = null; for (let i = 0; i < 12; i += 1) { await s.page.waitForTimeout(2500); z = (await les(s.page)).g.g3; if (z !== v[v.length - 1]) v.push(z); } console.log(`Vorlauf : g3 ${v.join(" → ")}`); await s.zu(); }
const gesehen = {}, wechsel = [];
await Promise.all(saaten.map(async (saat, i) => { await new Promise((ok) => setTimeout(ok, i * 400)); wuerfel = zufall(saat);
  const s = await b.sitzung({ breite: Number(arg("breite", 1440)) }); const reihe = [];
  for (const t of [0, 3000, 6000, 8000]) { await s.page.waitForTimeout(t ? 3000 : 0); reihe.push(await les(s.page)); }
  if (process.argv.includes("--welt")) console.log(`Saat ${saat}: ${reihe.map((r) => `${r.g.g3} [${r.welt}, ${r.wochen} Wochen]`).join("  →  ")}`);
  const zeile = reihe.map((r) => JSON.stringify(r.g)); console.log(`Saat ${saat}: ${zeile.filter((z, k) => z !== zeile[k - 1]).join("  →  ")} ${s.griff || ""} ${s.konsole.filter((x) => /pageerror/.test(x)).join("; ")}`);
  for (const r of reihe) for (const [k, v] of Object.entries(r.g)) if (/\d/.test(v)) (gesehen[k] ||= new Set()).add(v);
  if (new Set(zeile.filter((z) => /\d/.test(z))).size > 1) wechsel.push(saat); await s.zu(); }));
const rot = Object.entries(gesehen).filter(([, v]) => v.size > 1);
console.log(`verspätete Antworten: ${spaete}`); console.log(rot.length || wechsel.length ? "ROUGE : " + rot.map(([k, v]) => `${k} = ${[...v].join(" / ")}`).join(" ; ") + (wechsel.length ? ` · change en route : graine ${wechsel.join(", ")}` : "") : "OK : mêmes chiffres dans tous les ordres"); process.exit(rot.length ? 1 : 0);
