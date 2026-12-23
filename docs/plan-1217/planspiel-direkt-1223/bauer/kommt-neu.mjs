// „Die nächste Stunde“ neu einsetzen: mit dem berichtigten Rechner auf der Kopie gerechnet, zur Uhr der Kopie (nicht zur Wanduhr der Ausfuhr).
// Quelle: echt/app/kommt-1h-neu.json (aus dem lokalen Rechendienst, enthält echte Namen: bleibt hier). Ziel: echt/bau/rest.json → m.kommt.k.h
// node kern/kommt-neu.mjs            zeigt nur die Unterschiede (maskiert)        ·  node kern/kommt-neu.mjs --schreiben
import fs from 'node:fs'; import { s } from '../echt/bau/daten.mjs';
const W = new URL('../', import.meta.url).pathname, P = W + 'echt/bau/rest.json', WK = '21.12-27.12.26';
const KENN = JSON.parse(fs.readFileSync(W + 'echt/bau/kennung.json', 'utf8'));
const bauId = (eid) => { const m = /\|(\d+)\|(\d+)$/.exec(eid || ''); return m && String(eid).startsWith(WK) ? `schicht:${m[1]}-${m[2]}` : null; };
const F = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const teile = (min) => Object.fromEntries(F.formatToParts(new Date(min * 60000)).map((p) => [p.type, p.value]));
const wann = (von, bis) => { const a = teile(von), b = teile(bis); return `${a.weekday.replace('.', '')} ${a.day}.${a.month}.${a.year}, ${a.hour}:${a.minute}–${b.hour}:${b.minute} Uhr`; };
const packRot = (l, obj) => l.map((y) => { const o = obj(y); return [s(y.titel), s(y.text), s(y.ab), s(y.geste), y.stunden ?? null, o && KENN[o] ? KENN[o][0] : null]; });
const R = JSON.parse(fs.readFileSync(P, 'utf8')), H = R.m.kommt.k.h, h1 = H.find((x) => x.k === '1h'), hh = H.find((x) => x.k === 'heute'), h7 = H.find((x) => x.k === '7');
const N = JSON.parse(fs.readFileSync(W + 'echt/app/kommt-1h-neu.json', 'utf8'));
// Gegenprobe des Packers: die alte Ausfuhr gibt genau den heutigen Stand
let packOk = null; try { const M = JSON.parse(fs.readFileSync(W + 'echt/app/motoren.json', 'utf8')); const q = M.motoren.find((x) => x.id === 'kommt').ergebnis.horizonte.find((x) => x.key === '1h');
  packOk = JSON.stringify(packRot(q.rot, (y) => y.objekt)) === JSON.stringify(h1.rot) && JSON.stringify((q.beginnt || []).map((y) => s(y.text))) === JSON.stringify(h1.be) && JSON.stringify([q.schichten.anzahl, q.schichten.personen]) === JSON.stringify(h1.sch); } catch (e) { packOk = 'nicht prüfbar: ' + String(e.message).slice(0, 80); }
const neu = { rot: packRot(N.rot, (y) => bauId(y.eid)), be: N.beginnt.map((b) => s(`${b[1]}, ${wann(b[2], b[3])}`)), sch: N.sch1 };
const T = JSON.parse(fs.readFileSync(W + 'anonym/tabelle.json', 'utf8')); const begr = []; for (const a of ['person', 'bau', 'projekt', 'kennz', 'kunde']) for (const k of Object.keys(T[a] || {})) { if (k.length >= 3) begr.push(k); if (a === 'person') for (const t of k.split(/[ ,]+/)) if (t.length >= 4) begr.push(t); }
begr.sort((a, b) => b.length - a.length); const maske = (t) => { let x = String(t); for (const b of begr) x = x.split(b).join('‹›'); return x; };
console.log(`Packer gibt den heutigen Stand wieder: ${packOk} · Uhr der Rechnung: ${teile(N.jetzt).hour}:${teile(N.jetzt).minute} · rot ${h1.rot.length} → ${neu.rot.length} · Schichten ${JSON.stringify(h1.sch)} → ${JSON.stringify(neu.sch)} · heute ${JSON.stringify(hh.sch)} → ${JSON.stringify(N.schHeute)} · 7 Tage ${JSON.stringify(h7.sch)} → ${JSON.stringify(N.sch7)} · beginnt gleich: ${JSON.stringify(h1.be) === JSON.stringify(neu.be)}`);
if (!process.argv.includes('--still')) { console.log('ALT'); for (const r of h1.rot) console.log('  ', maske(JSON.stringify(r)).slice(0, 420)); console.log('NEU'); for (const r of neu.rot) console.log('  ', maske(JSON.stringify(r)).slice(0, 420)); }
if (process.argv.includes('--schreiben')) { if (!fs.existsSync(P.replace('rest.json', 'rest.vor-kommt.json'))) fs.copyFileSync(P, P.replace('rest.json', 'rest.vor-kommt.json'));
  h1.rot = neu.rot; h1.n = neu.rot.length; h1.be = neu.be; h1.sch = neu.sch; hh.sch = N.schHeute; h7.sch = N.sch7; R.m.kommt.k.hUhr = N.jetzt; fs.writeFileSync(P, JSON.stringify(R)); console.log('geschrieben: m.kommt.k.h (1h, heute, 7)'); }
