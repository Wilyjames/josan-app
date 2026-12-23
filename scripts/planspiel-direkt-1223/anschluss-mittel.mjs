// C2-ANSCHLUSS-MITTEL · 23.12.2026 — KOMMT AN, WAS DIE APP VON DEN MITTELN WEISS ? Feld für Feld wie in ANSCHLUSS-1223 : je Eintrag der App der Satz, den die Seite dafür tragen muss.
// Welt ERFUNDEN (kern-bank.mjs + die Einträge unten). Zählt außerdem die Anfragen eines ganzen Passes.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/anschluss-mittel.mjs --karte <CLES.tsv> [--drole chefin] [--roh <datei>]
import fs from "node:fs"; import { kernStarten } from "./kern-bank.mjs"; import { weltMittel, FELDER } from "./anschluss-mittel-welt.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
let W; const k = await kernStarten({ karte: arg("karte"), drole: arg("drole", "chefin"), aendern: async (db) => { W = await weltMittel(db); } });
// die gebündelte Lesung des Motors (arbeiter/vorrat.js) : dieselben Anfragen wie beim ersten Öffnen im Browser
const [{ vorratNeu }, { RUFE }] = await Promise.all([k.L("/src/modules/planspielFassung/direkt/arbeiter/vorrat.js"), k.L("/src/modules/planspielFassung/direkt/arbeiter/vorrat.gen.js")]), netz = globalThis.fetch, V = vorratNeu({ hole: netz });
const { data: { session } } = await k.supabase.auth.getSession(), kopf = { apikey: "sb_publishable_bank", authorization: `Bearer ${session.access_token}` };
globalThis.fetch = (u, i) => V.fetch(u, i); const r0 = k.info.rufe; V.vorholen({ rufe: RUFE, heute: k.K.heute, profil: arg("drole", "chefin"), schicken: (p, i) => fetch("https://bank.supabase.co" + p, { ...i, headers: { ...kopf, ...i.headers } }) }); V.beginn();
const t = performance.now(), { bericht } = await k.teile(["quellen", "bau", "einzel", "sakra", "kosten", "wochenkette", "haeuser"]), ms = Math.round(performance.now() - t);
const schlecht = bericht.filter((x) => x.zustand !== "fertig"); if (schlecht.length) console.log("nicht fertig:", schlecht.map((x) => `${x.name} ${x.zustand} ${x.grund || ""}`));
const D1 = k.K.werte.get("D1"), o = D1 ? D1.o : [], text = (d) => JSON.stringify(d);
if (arg("roh")) fs.writeFileSync(arg("roh"), JSON.stringify(D1, null, 1));
const st = V.stand(); console.log(`Anfragen: gestellt ${st.gefragt}, ans Netz ${k.info.rufe - r0} · ${ms} ms · ${o.length} Karten`); const aus = [];
for (const f of FELDER) {
  const soll = f.soll(W); let da = 0; const weg = [];
  if (f.kern) { const KW = k.K.werte.get("KOSTENWELT") || {}, l = [...(KW.km || []), ...(KW.kmMatrix || [])]; for (const [id, ort, km] of soll) { if (l.some((x) => x[0] === id && x[1].toLowerCase() === ort.toLowerCase())) da++; else weg.push(`${id} → ${ort} ${km}`); } aus.push([f.lot, f.name, soll.length, da]); console.log(`Entfernungen im Rechenkern: ${l.length}`); if (weg.length && process.argv.includes("--weg")) console.log("fehlt:", f.name, weg.slice(0, 4)); continue; }
  for (const [wen, muster] of soll) { const ok = o.some((d) => (!wen || text(d).includes(wen)) && (muster instanceof RegExp ? muster.test(text(d)) : text(d).includes(muster))); if (ok) da++; else weg.push(`${wen} → ${muster}`); }
  aus.push([f.lot, f.name, soll.length, da]); if (weg.length && process.argv.includes("--weg")) console.log("fehlt:", f.name, weg.slice(0, 4));
}
console.log("| Lot | Feld | in der App | kommt an |\n|---|---|---|---|\n" + aus.map(([a, b, n, d]) => `| ${a} | ${b} | ${n} | ${d} (${n ? Math.round((d / n) * 100) : 0} %) |`).join("\n"));
await k.zu(); process.exit(0);
