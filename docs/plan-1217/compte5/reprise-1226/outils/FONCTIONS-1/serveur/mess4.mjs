import { demoData } from "/home/user/josan-app/src/lib/demoData.js"; import { packWeek } from "/home/user/josan-app/src/lib/woche.js";
import { rechnen, entfalten, planFenster, LOHN_SERVER_QUELLEN } from "/home/user/josan-app/supabase/functions/lohnkosten-rechnen/rechner.gen.js";
const G = +process.argv[2] || 12, D = demoData(), p2 = (n) => String(n).padStart(2, "0");
const namen = D.stammdaten.mitarbeiter.map((m) => m.name), ids = D.stammdaten.mitarbeiter.map((m) => m.id);
const kl = (o, g) => { let s = JSON.stringify(o); for (const n of namen) s = s.replaceAll(JSON.stringify(n).slice(1, -1), n + " Gr" + g); for (const i of ids) s = s.replaceAll(`"${i}"`, `"${i}g${g}"`); return JSON.parse(s); };
const sd = { ...D.stammdaten, mitarbeiter: [], loehne: {} };
for (let g = 0; g < G; g++) { for (const m of kl(D.stammdaten.mitarbeiter, g)) { sd.mitarbeiter.push(m); sd.loehne[m.id] = { std: 20 }; } }
const vorlage = D.weeks.reduce((a, b) => (b.blocks.length > a.blocks.length ? b : a)); const wochen = [];
for (let t = Date.parse("2025-10-27T12:00Z"); t < Date.parse("2027-01-10T12:00Z"); t += 7 * 864e5) { const a = new Date(t), b = new Date(t + 6 * 864e5), tag = `${p2(a.getUTCDate())}.${p2(a.getUTCMonth() + 1)}-${p2(b.getUTCDate())}.${p2(b.getUTCMonth() + 1)}.${String(b.getUTCFullYear()).slice(2)}`;
  const w = { ...vorlage, tag, monday: a.toISOString().slice(0, 10), blocks: [] }; for (let g = 0; g < G; g++) w.blocks.push(...kl(vorlage.blocks, g)); wochen.push([a.toISOString().slice(0, 10), packWeek(w)]); }
const kette = process.argv[3] === "azk"; if (kette) sd.azkAuszahlung = JSON.parse(process.env.AZK || "{}");
const werte = Object.fromEntries(LOHN_SERVER_QUELLEN.map((k) => [k, null])); Object.assign(werte, { "app:stammdaten": sd, "state:lohnsaetze": { loehne: sd.loehne } });
const monat = process.argv[4] || "2026-12", f = kette ? { von: "2025-11-01", bis: planFenster(monat).bis } : planFenster(monat); const sel = wochen.filter(([m]) => m >= f.von && m <= f.bis).map((x) => x[1]);
console.log("MA", sd.mitarbeiter.length, "Wochen", sel.length, "KB Wochen", Math.round(JSON.stringify(sel).length / 1024));
const TXT=JSON.stringify(sel); sel.length=0; wochen.length=0;
for (let i = 0; i < 2; i++) { globalThis.gc?.(); const h0 = process.memoryUsage().heapUsed, c = process.cpuUsage(); let max = 0; const r = await rechnen({ monat, werte, weeks: JSON.parse(TXT).map((w,i,l)=>{l[i]=null;return entfalten(w)}), karte: { "lohn:abwesend_sofort_1224": "an" }, heute: "2026-12-26" }); const u = process.cpuUsage(c), h = process.memoryUsage();
  console.log("CPU ms", Math.round((u.user + u.system) / 1000), "Einsätze", r.einsaetze, "heap MB", Math.round(h.heapUsed / 1e6), "rss", Math.round(h.rss / 1e6)); }
