// Die 16 „Ganzen Ereignisse“ neu einsetzen: mit dem berichtigten Rechner auf der Kopie nachgespielt, zur Uhr der Kopie.
// Quelle: echt/app/szenarien-neu.json (aus dem lokalen Rechendienst, enthält echte Namen: bleibt hier). Ziel: echt/bau/rest.json → m.halt.h.s
// node kern/szen-neu.mjs            zeigt nur die Unterschiede (maskiert)        ·  node kern/szen-neu.mjs --schreiben
import fs from 'node:fs'; import { s } from '../echt/bau/daten.mjs';
const W = new URL('../', import.meta.url).pathname, P = W + 'echt/bau/rest.json';
const ORT = { einsatzleitung: 'el', wochenplan: 'el', mitarbeiter: 'mi', sakra: 'sa', berichte: 'ln', projektmanager: 'pm', projekte: 'pm', teamleiter: 'tl', antraege: 'tl', fuhrpark: 'fp', fahrgemeinschaft: 'fg', kraftstoff: 'kr', unterkunft: 'uk', material: 'ma', verwaltung: 'vw', qm: 'qm', kommunikation: 'ko', finanzen: 'st', statistiker: 'st', chefin: 'gf', signale: 'rs', administrator: 'ad', lohn: 'lo', zwilling: 'zw' };
const ort = (o, bs) => o === 'baustelle' ? (bs >= 0 ? 'bs.' + bs : 'bs') : /^g[1-7]$/.test(o || '') ? o : ORT[o] || 'zw';
const pack = (l) => l.map((q) => [s(q.titel), q.schritte.map((y) => [s(y.t), s(y.satz), y.verloren, y.offen, (y.orte || []).map((o) => ort(o, -1)), y.bester ? s(y.bester.titel) + ': ' + s(y.bester.satz) : '', s(y.ohne)])]);
const R = JSON.parse(fs.readFileSync(P, 'utf8')), alt = R.m.halt.h.s;
const N = JSON.parse(fs.readFileSync(W + 'echt/app/szenarien-neu.json', 'utf8')), neu = pack(N.szenarien);
// Gegenprobe des Packers: die alte Ausfuhr gibt genau den heutigen Stand
let packOk = null; try { const M = JSON.parse(fs.readFileSync(W + 'echt/app/motoren.json', 'utf8')); const h = M.motoren.find((q) => q.id === 'halt').ergebnis; const vor = fs.existsSync(P.replace('rest.json', 'rest.vor-szen.json')) ? JSON.parse(fs.readFileSync(P.replace('rest.json', 'rest.vor-szen.json'), 'utf8')).m.halt.h.s : alt; packOk = JSON.stringify(pack(h.szenarien)) === JSON.stringify(vor); } catch (e) { packOk = 'nicht prüfbar: ' + String(e.message).slice(0, 80); }
const T = JSON.parse(fs.readFileSync(W + 'anonym/tabelle.json', 'utf8')); const begr = []; for (const a of ['person', 'bau', 'projekt', 'kennz', 'kunde']) for (const k of Object.keys(T[a] || {})) { if (k.length >= 3) begr.push(k); if (a === 'person') for (const t of k.split(/[ ,]+/)) if (t.length >= 4) begr.push(t); }
begr.sort((a, b) => b.length - a.length); const maske = (t) => { let x = String(t); for (const b of begr) x = x.split(b).join('‹›'); return x; };
let anders = 0, gleich = 0; const zeilen = [];
neu.forEach((q, i) => { const a = alt[i]; if (!a || a[0] !== q[0] || a[1].length !== q[1].length) { anders++; zeilen.push(`${i} ${maske(q[0])}: Aufbau anders (${a ? a[1].length : '-'} → ${q[1].length} Schritte)`); return; }
  q[1].forEach((y, k) => { const b = a[1][k]; for (const f of [0, 1, 2, 3, 4, 5, 6]) { if (JSON.stringify(y[f]) !== JSON.stringify(b[f])) { anders++; zeilen.push(`${i}.${k} Feld ${f}\n   alt: ${maske(JSON.stringify(b[f])).slice(0, 330)}\n   neu: ${maske(JSON.stringify(y[f])).slice(0, 330)}`); } else gleich++; } }); });
console.log(`Packer gibt die Aufzeichnung der App wieder (Stand vor dem Nachspielen): ${packOk} · Uhr der Rechnung: ${new Date(N.jetzt * 60000).toISOString().slice(11, 16)} UTC · gleich ${gleich} Felder · anders ${anders}`);
if (!process.argv.includes('--still')) console.log(zeilen.join('\n'));
if (process.argv.includes('--schreiben')) { if (!fs.existsSync(P.replace('rest.json', 'rest.vor-szen.json'))) fs.copyFileSync(P, P.replace('rest.json', 'rest.vor-szen.json')); R.m.halt.h.s = neu; R.m.halt.h.sUhr = N.jetzt; fs.writeFileSync(P, JSON.stringify(R)); console.log('geschrieben: m.halt.h.s (' + neu.length + ' Ereignisse)'); }
