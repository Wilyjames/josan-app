// C2-ANSCHLUSS-MITTEL · 23.12.2026 — KOMMT AN, WAS DIE APP VON DEN MITTELN WEISS ? Feld für Feld wie in ANSCHLUSS-1223 : je Eintrag der App der Satz, den die Seite dafür tragen muss.
// Welt ERFUNDEN (kern-bank.mjs + die Einträge unten). Zählt außerdem die Anfragen eines ganzen Passes.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/anschluss-mittel.mjs --karte <CLES.tsv> [--drole chefin] [--alles | --echt] [--roh <datei>]
import fs from "node:fs"; import { kernStarten } from "./kern-bank.mjs"; import { weltMittel, FELDER } from "./anschluss-mittel-welt.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
// --alles : « alles lesen » an, mit den Rechten der Produktion ; der Motor liest dann wie direkt/arbeiter/motor.js (K.profil / K.wer) und weist sich beim Server aus
const wer = arg("drole", "chefin"), alles = process.argv.includes("--alles"), echt = alles || process.argv.includes("--echt");
let W; const k = await kernStarten({ karte: arg("karte"), drole: wer, an: alles ? ["planspiel:alles_lesen_1223", "planspiel:rechte_1223"] : [], ohne: alles ? [] : ["planspiel:alles_lesen_1223"], aendern: async (db) => { W = await weltMittel(db);
  if (echt) { await (await import("./rechte-matrix.mjs")).rechtePosen(db); await db.exec("delete from public.rechte_katalog where recht like 'planspiel.%'"); /* das Leserecht wird nur beim ersten Lauf gesät */ await db.exec(fs.readFileSync(new URL("../../supabase/migrations/20261223661000_planspiel_rechte_1223.sql", import.meta.url), "utf8")); } } });
const [{ lesesicht, leseAkteur }, VL, { WER_FRAGT }] = await Promise.all([k.L("/src/modules/planspielFassung/direkt/lesesicht.js"), k.L("/src/lib/verlauf.js"), k.L("/src/modules/planspielFassung/direkt/arbeiter/klient.js")]);
const profil = lesesicht(wer), K = k.kontext({ profil, wer }); if (alles) { const { KONTEN } = await import("../r33/boot-bank/welt.mjs"); VL.setVerlaufAkteur(leseAkteur({ id: KONTEN.find((x) => x.drole === wer).id, name: "Bank", rolle: "disposition", drole: wer, droles: [wer] }, wer)); }
// die gebündelte Lesung des Motors (arbeiter/vorrat.js) : dieselben Anfragen wie beim ersten Öffnen im Browser
const [{ vorratNeu }, { RUFE }] = await Promise.all([k.L("/src/modules/planspielFassung/direkt/arbeiter/vorrat.js"), k.L("/src/modules/planspielFassung/direkt/arbeiter/vorrat.gen.js")]), bankNetz = globalThis.fetch, netz = (u, i = {}) => { const h = new Headers(i.headers || {}); h.set("x-client-info", WER_FRAGT); return bankNetz(u, { ...i, headers: h }); }, V = vorratNeu({ hole: netz });
const { data: { session } } = await k.supabase.auth.getSession(), kopf = { apikey: "sb_publishable_bank", authorization: `Bearer ${session.access_token}` };
globalThis.fetch = (u, i) => V.fetch(u, i); const r0 = k.info.rufe; V.vorholen({ rufe: RUFE, heute: K.heute, profil, schicken: (p, i) => fetch("https://bank.supabase.co" + p, { ...i, headers: { ...kopf, ...i.headers } }) }); V.beginn();
const t = performance.now(), { bericht } = await k.teile(["rechte", "quellen", "bau", "einzel", "sakra", "kosten", "wochenkette", "haeuser"], K), ms = Math.round(performance.now() - t);
const schlecht = bericht.filter((x) => x.zustand !== "fertig"); if (schlecht.length) console.log("nicht fertig:", schlecht.map((x) => `${x.name} ${x.zustand} ${x.grund || ""}`));
const D1 = K.werte.get("D1"), o = D1 ? D1.o : [], text = (d) => JSON.stringify(d);
if (arg("probe")) await (await import(arg("probe"))).default({ k, K, W, wer, alles });
if (process.argv.includes("--sicht")) console.log("SICHT " + JSON.stringify(K.werte.get("RECHTE") || null));
if (arg("roh")) fs.writeFileSync(arg("roh"), JSON.stringify(D1, null, 1));
const st = V.stand(); console.log(`Anfragen: gestellt ${st.gefragt}, ans Netz ${k.info.rufe - r0} · ${ms} ms · ${o.length} Karten`); const aus = [];
for (const f of FELDER) {
  const soll = f.soll(W); let da = 0; const weg = [];
  if (f.kern) { const KW = K.werte.get("KOSTENWELT") || {}, l = [...(KW.km || []), ...(KW.kmMatrix || [])]; for (const [id, ort, km] of soll) { if (l.some((x) => x[0] === id && x[1].toLowerCase() === ort.toLowerCase())) da++; else weg.push(`${id} → ${ort} ${km}`); } aus.push([f.lot, f.name, soll.length, da]); console.log(`Entfernungen im Rechenkern: ${l.length}`); if (weg.length && process.argv.includes("--weg")) console.log("fehlt:", f.name, weg.slice(0, 4)); continue; }
  for (const [wen, muster] of soll) { const ok = o.some((d) => (!wen || text(d).includes(wen)) && (muster instanceof RegExp ? muster.test(text(d)) : text(d).includes(muster))); if (ok) da++; else weg.push(`${wen} → ${muster}`); }
  aus.push([f.lot, f.name, soll.length, da]); if (weg.length && process.argv.includes("--weg")) console.log("fehlt:", f.name, weg.slice(0, 4));
}
console.log("| Lot | Feld | in der App | kommt an |\n|---|---|---|---|\n" + aus.map(([a, b, n, d]) => `| ${a} | ${b} | ${n} | ${d} (${n ? Math.round((d / n) * 100) : 0} %) |`).join("\n"));
await k.zu(); process.exit(0);
