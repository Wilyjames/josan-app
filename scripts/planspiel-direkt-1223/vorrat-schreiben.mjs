// C2-PLAN-BILD · 23.12.2026 — schreibt src/modules/planspielFassung/direkt/arbeiter/vorrat.gen.js: was der Motor bei der ersten Öffnung immer fragt, in der Reihenfolge seines Bedarfs.
// Quelle: anfragen.mjs --an planspiel:direkt_vorrat_aus_1223 --roh <datei> (jede Frage einzeln, erfundene Welt), je Rolle einmal. Fragen mit einem Zeitpunkt oder einer Kennung bleiben weg.
//   TZ=Europe/Berlin node scripts/planspiel-direkt-1223/vorrat-schreiben.mjs <roh.json> [<roh2.json> …]
import fs from "node:fs"; import { zeilenFrage, ZEILEN_MAX, KV_MAX } from "../../src/modules/planspielFassung/direkt/arbeiter/vorrat.js"; import { muster } from "../../src/modules/planspielFassung/direkt/arbeiter/vorratDatum.js"; import { berlin } from "../../src/modules/planspielFassung/direkt/kontext.js";
const GELD = /lohn/i, heute = berlin(Date.now()).tag, Z = [], KOPF = [], KV = [], R = [], da = new Set(), dazu = (l, x) => { if (!l.includes(x)) l.push(x); };
for (const d of process.argv.slice(2)) for (const [m, url, leib0, accept] of JSON.parse(fs.readFileSync(d, "utf8"))) {
  const leib = /rpc\/dokumente_koepfe_stand_seit$/.test(url) ? "{}" : leib0;   // der Stand (p_zug) gehört dem Gerät, an dem aufgenommen wurde
  if (!["GET", "POST"].includes(m)) continue;
  // Geld je Baustelle hängt an einem Recht: das fragt der Motor selbst, NACH den Rechten, nie vorab
  if (/rpc\/lohn/.test(url)) continue;
  if (/rpc\/verlauf_seite/.test(url)) continue;   // der Verlauf fragt nach Zeitstücken, die sich mit der Uhr bewegen (direkt/verlaufSpeicher.js)
  if (/rpc\/zwilling_(regler_ziel|frist_wirkung|hebel_rejeu)$/.test(url)) continue;   // die Wirkung der Einstellungen: erst, wenn jemand sie öffnet (direkt/nachfrage.js)
  const f = m === "GET" ? zeilenFrage("https://x" + url) : null; if (f) { for (const k of f.keys) if (!GELD.test(k)) dazu(f.spalten.includes("value") ? Z : f.da ? KOPF : [], muster(k, heute)); continue; }
  if (/rpc\/kv_tabellen_lesen(_versioniert)?$/.test(url)) { for (const k of JSON.parse(leib).p_keys) if (!GELD.test(k)) dazu(KV, muster(k, heute)); continue; }
  const u = muster(decodeURIComponent(url), heute), b0 = muster(leib, heute), b = b0 && b0.replace(/"p_profil":"[a-z_]+"/g, '"p_profil":"‹P›"'); if (u === null || b === null || /[0-9a-f]{8}-[0-9a-f]{4}-/.test(u + b) || /_schreiben|_melden|_anlegen/.test(u)) continue;
  const gleich = decodeURIComponent(url) === url || /^[^%]*$/.test(url) ? u : muster(url, heute), k = m + gleich + b; if (gleich === null || da.has(k)) continue; da.add(k); R.push([m, gleich, b, accept && !["application/json", "*/*"].includes(accept) ? accept : ""]);
}
const teile = (l, n) => Array.from({ length: Math.ceil(l.length / n) }, (_x, i) => l.slice(i * n, i * n + n)), q = (k) => (/^[\w:.\-/#‹›+]+$/.test(k) ? k : `"${k}"`);
const zeilen = teile(Z, ZEILEN_MAX).map((l) => ["GET", `/rest/v1/app_state?select=key,value,version,updated_at&key=in.(${l.map(q).join(",")})`, "", ""]), kv = teile(KV, KV_MAX).map((l) => ["POST", "/rest/v1/rpc/kv_tabellen_lesen", JSON.stringify({ p_keys: l }), ""]);
// wer nur nach Stand und Version fragt (die Dokumente: mehrere Megabyte), bekommt auch im Voraus nur das
const koepfe = teile(KOPF.filter((k) => k && !Z.includes(k)), ZEILEN_MAX).map((l) => ["GET", `/rest/v1/app_state?select=key,version,updated_at&value=not.is.null&key=in.(${l.map(q).join(",")})`, "", ""]);
const alle = [...koepfe, ...zeilen.slice(0, 1), ...kv.slice(0, 2), ...R.slice(0, 40), ...zeilen.slice(1), ...kv.slice(2), ...R.slice(40)];
fs.writeFileSync(new URL("../../src/modules/planspielFassung/direkt/arbeiter/vorrat.gen.js", import.meta.url), `// ERZEUGT von scripts/planspiel-direkt-1223/vorrat-schreiben.mjs — nicht von Hand ändern. [Methode, Pfad, Körper, Accept] ; ‹…› : vorratDatum.js\nexport const RUFE = Object.freeze(${JSON.stringify(alle, null, 1).replace(/\n {2,}/g, "").replace(/\n \]/g, "]")})\n`);
console.log(`${alle.length} Rufe: ${Z.length} Zeilen in ${zeilen.length}, ${KV.length} Türschlüssel in ${kv.length}, ${R.length} andere`);
