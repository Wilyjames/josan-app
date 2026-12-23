// Der Weg jedes Profils durch die Planspiel-Fassung, mit seinen Rechten (Vertrag vom 23.12., Zeile 41).
//   node scripts/planspiel-direkt-1223/profile-wege.mjs <fassung.html> [ordner für bilder und ergebnis]
// Läuft mit erfundenen Daten in einer einzelnen Datei. Je Profil und Größe dieselben Schritte wie eine Person:
// ankommen · eigener Fall · alle eigenen Fälle mit jedem Schritt · Regelkreis · eigenes Haus mit jedem Raum ·
// alle Häuser · vier Ansichten · Einstellungen · Betriebswerte · Autopilot · Kosten · fremder Fall · Tour · zurück.
// Nichts ist fest eingetragen: Profile, Fälle und Häuser kommen aus der Seite.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { ichVon, SEITE_VON } from '../../src/modules/planspielFassung/direkt/ich.js'; import { fuerProfil } from '../../src/modules/planspielFassung/direkt/ohneBetraege.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const [datei, aus = 'profile-wege'] = process.argv.slice(2);
if (!datei) { console.error('Aufruf: node profile-wege.mjs <fassung.html> [ordner]'); process.exit(2); }
fs.mkdirSync(aus, { recursive: true });
const NUR = (process.env.NUR || '').split(',').filter(Boolean);

// Die Fassung, wie die App sie einem Profil gibt: Z_profil trägt „ich“. Fehlt die Liste der ersten Fälle (sie kommt vom Bauer „profil“),
// steht hier dieselbe Regel: der erste Fall, bei dem das Profil dran ist, sonst der erste seiner Liste.
const html = fs.readFileSync(datei, 'utf8'), muster = id => new RegExp('(<script type="text/plain" id="' + id + '">)([^<]*)(</script>)');
const lies = id => JSON.parse(zlib.inflateRawSync(Buffer.from(muster(id).exec(html)[2].trim(), 'base64')).toString('utf8'));
const d1 = lies('d1'), d2 = lies('d2'), d3 = lies('d3'), ALLE = 'gf pm el tl ln lo st vw qm fp fg uk ma kr ad mi sa'.split(' '), LEITUNG = ['gf', 'ad'];
const liste = d3.profil && d3.profil.liste ? d3.profil.liste : ALLE.map(k => { const l = k === 'lo' ? [] : d2.f.filter(f => f.id !== 'lohn-aussen' && f.p.includes(k)); return [k, ((l.find(f => f.wer === k) || l[0]) || { id: null }).id]; });
const BETRAEGE = {}, ICH = k => { const p = Object.keys(SEITE_VON).find(q => SEITE_VON[q] === k); return p ? ichVon(p) : { k, darf: [k], geld: false, tank: false }; };
function fassungFuer(k) { const z = { ...d3, profil: { ...(d3.profil || {}), liste, ich: process.env.OHNE_ICH ? undefined : ICH(k) } }; const ziel = path.join(aus, 'fassung-' + k + '.html');
  const P = process.env.UNGEFILTERT ? { d1, d2, d3: z } : fuerProfil({ d1, d2, d3: z }, ICH(k)), pack = x => zlib.deflateRawSync(Buffer.from(JSON.stringify(x)), { level: 6 }).toString('base64'); TANKFREI = ICH(k).tank; BETRAEGE[k] = ICH(k).geld ? [] : ['d1', 'd2', 'd3'].map(n => ({ block: n, ...betraege({ d: P[n], n }) })).filter(q => q.n);
  fs.writeFileSync(ziel, ['d1', 'd2', 'd3'].reduce((h, n) => h.replace(muster(n), (m, a, x, c) => a + pack(P[n]) + c), html)); return ziel; }

// Verdeckt ist nicht gesperrt: Beträge, die im Paket eines Profils liegen, liest jeder im Browser aus. Gezählt je Datenblock, ohne Wert.
let TANKFREI = false; const betraege = o => { let n = 0; const orte = new Map(); (function geh(x, w) { if (typeof x === 'string') { const m = (TANKFREI ? x.replace(/(Vorschlag |Freigegeben: )\d[\d.]*(,\d+)?\s?€/g, '') : x).match(/\d[\d.]*(?:,\d+)?\s?€/g); if (m) { n += m.length; orte.set(w, (orte.get(w) || 0) + m.length); } } else if (Array.isArray(x)) x.forEach(y => geh(y, w)); else if (x && typeof x === 'object') for (const q in x) geh(x[q], w.split('.').length < 2 ? w + '.' + q : w); })(o.d, o.n); return { n, orte: [...orte].sort((a, b) => b[1] - a[1]).slice(0, 5).map(q => q.join(' ')) }; };

/** läuft in der Seite: ein Profil von Anfang bis Ende */
async function weg(k) {
  const texte = [], funde = [], z = { faelle: 0, schritte: 0, haeuser: 0, raeume: 0, tafeln: 0 }, warte = ms => new Promise(r => setTimeout(r, ms));
  const fund = (art, wo, was) => { const s = art + '|' + was; const a = funde.find(f => f.s === s); if (a) a.n++; else funde.push({ s, art, wo, was, n: 1 }); };
  const TECHNIK = /undefined|\bnull\b|NaN|\[object|Infinity|\b[a-z]+_[a-z_]+\b|\d{4}-\d\d-\d\d|\d{4}-W\d\d/;
  // Bezahlung einer Person: nie, für kein Profil. „Lohn bleibt außen“ ist ein Hinweis und kein Betrag ; „Besondere Fahrt (Vorschuss)“ ist die Art einer Tankanfrage, „… € brutto“ der Betrag einer Rechnung.
  const LOHN = /(Brutto|Netto|Stundenlohn|Lohnart|Gehalt|Auszahlung|(?<!\()Vorschuss|Pfändung)[^.\n]{0,40}\d[\d.]*(,\d+)?\s?€|\d[\d.]*(,\d+)?\s?€[^.\n]{0,20}(Bruttolohn|Nettolohn|Stundenlohn|Gehalt)/i;
  const stellen = ['tafelR', 'innenKopf', 'raumtabs', 'schnitt', 'werte', 'meldung', 'schilder', 'marken', 'toast', 'fenster', 'rechts', 'welt'];
  // jeder Text für sich, mit Trenner zwischen Zeichnung und Satz ; das gezeichnete Zeichen „€“ (Münze, Rechnung) ist kein Betrag
  const textVon = e => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), l = []; for (let n; (n = w.nextNode());) { const q = n.parentElement, t = n.data.replace(/\s+/g, ' '); if (q.ownerSVGElement) { if (t.trim() !== '€') l.push(' | ' + t + ' | '); } else l.push((getComputedStyle(q).display === 'inline' ? '' : ' ¦ ') + t); } return l.join('').replace(/\s+/g, ' '); };
  const gleichFall = wo => { if (S.profil !== k) { fund('rechte', wo, 'Die Seite wechselt still auf „' + (PROFIL.find(p => p[0] === S.profil) || [])[1] + '“'); profil(k); S.spielt = false; } };
  const lies = wo => {
    z.tafeln++;
    for (const id of stellen) {
      const e = document.getElementById(id); if (!e || !e.checkVisibility()) continue; const t = textVon(e); if (id === 'tafelR' || id === 'fenster') texte.push(wo + ' # ' + t);
      const titel = [...e.querySelectorAll('[title],[aria-label]')].map(x => (x.getAttribute('title') || '') + ' ' + (x.getAttribute('aria-label') || '')).join(' ');
      let m = TECHNIK.exec(t); if (m) fund('wort', wo + ' · ' + id, '„' + t.slice(Math.max(0, m.index - 25), m.index + 35) + '“');
      m = LOHN.exec(t) || LOHN.exec(titel); if (m) fund('lohn', wo + ' · ' + id, 'Bezahlung steht da');
      if (!(ZUSATZ.profil.ich ? ZUSATZ.profil.ich.geld : k === 'gf' || k === 'ad')) { const ohneTank = x => (ZUSATZ.profil.ich && ZUSATZ.profil.ich.tank ? x.replace(/(Vorschlag|Freigegeben:)\s+\d[\d.]*(,\d+)?\s?€/g, '') : x); if (ohneTank(t) !== t) z.tankgeld = (z.tankgeld || 0) + 1; m = /[^ ]* ?\d[\d.]*(?:,\d+)?\s?€/.exec(ohneTank(t)) || /[^ ]* ?\d[\d.]*(?:,\d+)?\s?€/.exec(ohneTank(titel)); if (m) fund('betrag', wo + ' · ' + id, 'Betrag sichtbar: „' + m[0].replace(/\d/g, '#') + '“'); }
    }
    gleichFall(wo);
  };
  const tu = (a, wo) => { try { act(a); } catch (e) { fund('fehler', wo, String(e && e.message || e).slice(0, 140)); } lies(wo); };
  const zuF = () => { const f = document.getElementById('fenster'); if (f.open) f.close(); };
  S.ruhig = true; profil(k); S.spielt = false; lies('Ankunft');
  const eigen = faelle(), name = (PROFIL.find(p => p[0] === k) || [])[1];
  // Ankunft: der eigene Platz und der eigene Fall
  await warte(400); const platz = !!document.querySelector('#schilder .s.ich');
  if (!platz) fund('ankunft', 'Ankunft', '„Dein Platz“ steht nicht in der Stadt');
  if (eigen.length && !eigen.some(f => f.id === S.fall)) fund('ankunft', 'Ankunft', 'Der offene Fall gehört nicht zum Profil');
  if (!eigen.length && !(document.getElementById('tafelR').innerText || '').trim()) fund('ankunft', 'Ankunft', 'Keine Fälle und keine Erklärung');
  const ankunft = { titel: ((document.querySelector('#tafelR h2') || {}).innerText || '').slice(0, 80), faelle: eigen.length, dran: eigen.filter(f => f.werc === k).length, erster: eigen.length ? FALLwer() : '' };
  function FALLwer() { const f = eigen.find(q => q.id === S.fall); return f ? (f.werc === k ? 'selbst dran' : 'dran: ' + f.wer) : ''; }
  // alle eigenen Fälle, jeder Schritt
  for (const f of eigen) { z.faelle++; f.s.forEach((s, i) => { z.schritte++; fallSetzen(f.id, i, false); malen({ alles: true }); lies('Fall ' + z.faelle + ', Schritt ' + (i + 1)); }); tu('folgen', 'Folgen ' + z.faelle); tu('folgenZu', 'Folgen zu'); }
  if (RE.pr.l[k] && RE.pr.l[k].rk) { tu('regelkreis', 'Regelkreis'); if (!document.getElementById('fenster').open) fund('ankunft', 'Regelkreis', 'öffnet nicht'); zuF(); } else if (!['mi', 'sa'].includes(k)) fund('ankunft', 'Regelkreis', 'kein Regelkreis gelesen');   // Mitarbeiter und Sakra führen keinen
  // Häuser: jeder Raum (ohne einzelne Personen und Baustellen, die haben ihre eigene Probe)
  const haeuser = Object.keys(HAUS).filter(h => !/^(ma|bs)\./.test(h));
  for (const h of haeuser) { z.haeuser++; oeffnen(h); lies('Haus ' + HAUS[h].n); HAUS[h].r.forEach((r, i) => { z.raeume++; S.raum = i; S.seite = 0; S.ding = r[3].length ? i + ':0' : ''; malen({}); lies('Haus ' + HAUS[h].n + ', Raum ' + (i + 1)); }); S.ding = ''; tu('raus', 'zurück in die Stadt'); }
  // eine Person und eine Baustelle von innen
  for (const h of Object.keys(HAUS).filter(h => /^ma\./.test(h)).slice(0, 4).concat(Object.keys(HAUS).filter(h => /^bs\./.test(h)).slice(0, 4))) { oeffnen(h); HAUS[h].r.forEach((r, i) => { S.raum = i; S.ding = r[3].length ? i + ':0' : ''; malen({}); lies((h[0] === 'm' ? 'Person' : 'Baustelle') + ', Raum ' + (i + 1)); }); tu('raus', 'zurück in die Stadt'); }
  // vier Ansichten
  for (let i = 0; i < 4; i++) { modus(i); await warte(60); lies('Ansicht ' + (i + 1)); if (i === 2 && eigen.length) for (let s = 0; s < 6; s++) tu('sim:' + s, 'Simulation ' + (s + 1)); }
  modus(0);
  // Einstellungen: ansehen darf jeder, ändern nur wer darf ; wer nicht darf, bekommt einen Satz dazu
  const einst = { schalter: 0, satz: false };
  // ohne die ganze Liste (kein Recht): kein Knopf dorthin ; die Einstellungen am Haus sagen es, und ihre Hebel sind die des Profils
  z.hebel = 0; for (const h of haeuser) { S.einst = h; tafelR(true); lies('Einstellen am Haus ' + HAUS[h].n); const e = document.getElementById('tafelR'); z.hebel += e.querySelectorAll('[data-do^="dreh:"]:not([disabled]),[data-do^="wahlE:"]:not([disabled])').length; if (/für dein Profil nicht sichtbar/.test(e.innerText)) einst.satz = true; if (!EINST.da && e.querySelector('[data-do^="einstAlle"]')) fund('rechte', 'Einstellungen', 'Knopf zur ganzen Liste ohne Wirkung'); } S.einst = ''; tafelR(true);
  if (EINST.da) for (let i = 0; i < 8; i++) { tu('einstAlle:' + i, 'Einstellungen ' + (i + 1)); const e = document.getElementById('tafelR'); if (/nicht hier|nicht sichtbar/.test(e.innerText)) einst.satz = true; [...e.querySelectorAll('.ezk')].slice(0, 6).forEach(b => { const d = b.dataset.do; tu(d, 'Einstellungen ' + (i + 1)); einst.schalter += e.querySelectorAll('[data-do^="eDreh:"]:not([disabled]),[data-do^="eWahl:"]:not([disabled]),[data-do^="eAusf:"]:not([disabled]),[data-do="eJa"]:not([disabled])').length; if (/Einstellen kann|nicht hier|nicht sichtbar/.test(e.innerText)) einst.satz = true; }); }
  if (einst.schalter && !['gf', 'ad'].includes(k)) fund('rechte', 'Einstellungen', einst.schalter + ' Schalter für ein Profil ohne Recht');
  if (!einst.schalter && !einst.satz) fund('rechte', 'Einstellungen', 'gesperrt ohne Erklärung');
  tu('eZu', 'Einstellungen zu');
  for (let i = 0; i < 6; i++) tu('mauto:' + i, 'Autopilot ' + (i + 1)); tu('autoZu', 'Autopilot zu');
  for (let i = 0; i < 4; i++) tu('mgelernt:' + i, 'Gedächtnis ' + (i + 1)); modus(0);
  tu('kostenZeig', 'Kosten'); modus(0);
  // ein Fall, der nicht zum Profil gehört: über Suche, Vorschau und Gedächtnis erreichbar
  profil(k); S.spielt = false; const fremd = FALL.find(f => f.id !== 'lohn-aussen' && !eigen.some(e => e.id === f.id));
  if (fremd) for (const [a, wo] of [['fallId', 'Suche'], ['vfall', 'Vorschau'], ['gedFall', 'Gedächtnis']]) { try { act(a + ':' + fremd.id); } catch (e) { fund('fehler', wo, String(e.message).slice(0, 140)); } lies('Fremder Fall aus ' + wo); zuF(); modus(0); }
  // Tour und zurück
  profil(k); S.spielt = false; for (const t of ['tourAlle', 'tourMot', 'tourFall']) { try { act(t); await warte(80); } catch (e) { fund('fehler', 'Tour', String(e.message).slice(0, 140)); } lies('Tour'); try { act('tourEnde'); } catch (e) { fund('fehler', 'Tour Ende', String(e.message).slice(0, 140)); } lies('Tour Ende'); }
  // kann das Profil auf ein anderes wechseln?
  zuF(); const andere = document.querySelector('[data-do="profile"]'); let wechsel = false; if (andere) { act('profile'); if (!['gf', 'ad'].includes(k) && document.querySelector('#fenster [data-do="profil:gf"]')) fund('rechte', 'Profil wechseln', 'Die Geschäftsführung ist wählbar'); wechsel = document.querySelectorAll('#fenster [data-do^="profil:"]').length > 1; zuF(); }
  profil(k); S.spielt = false; malen({ alles: true, oben: true });
  return { k, texte, name, ankunft, z, einst, wechsel, funde: funde.map(({ art, wo, was, n }) => ({ art, wo, was, n })) };
}

const b = await chromium.launch(), alles = []; let rot = 0;
for (const k of liste.map(q => q[0]).filter(k => !NUR.length || NUR.includes(k))) {
  const seite = fassungFuer(k);
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700 }), fehler = [], netz = [];
    p.on('pageerror', e => fehler.push(String(e.stack || e).slice(0, 300))); p.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) netz.push(r.url()); });
    await p.goto('file://' + path.resolve(seite)); await p.waitForFunction(() => window.FERTIG === 1, null, { timeout: 90000 }); await p.waitForTimeout(500);
    const beginn = await p.evaluate(() => S.profil); await p.screenshot({ path: path.join(aus, `${w}-${k}.png`) });
    const t0 = Date.now(), r = await p.evaluate(weg, k); r.breite = w; r.ms = Date.now() - t0;
    if (beginn !== k) r.funde.push({ art: 'ankunft', wo: 'Ankunft', was: 'Die Seite beginnt als „' + beginn + '“', n: 1 });
    if (r.wechsel && !LEITUNG.includes(k)) r.funde.push({ art: 'rechte', wo: 'Profil wechseln', was: 'Jedes andere Profil ist wählbar', n: 1 });
    if (!r.wechsel && LEITUNG.includes(k)) r.funde.push({ art: 'rechte', wo: 'Profil wechseln', was: 'Die Leitung kann nicht wechseln', n: 1 });
    const breit = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (breit > 1) r.funde.push({ art: 'rand', wo: 'Ankunft', was: 'Seite ist zu breit', n: breit });
    if (netz.length) r.funde.push({ art: 'netz', wo: '', was: 'Zugriffe ins Netz', n: netz.length });
    for (const q of BETRAEGE[k]) r.funde.push({ art: 'daten', wo: 'Paket ' + q.block, was: 'Beträge im Browser lesbar: ' + q.orte.join(', '), n: q.n });
    if (process.env.TEXTE) fs.writeFileSync(path.join(aus, `${w}-${k}.txt`), r.texte.join('\n')); delete r.texte;
    fehler.forEach(x => r.funde.push({ art: 'seite', wo: '', was: x, n: 1 })); alles.push(r); rot += r.funde.length;
    console.log(`${w} ${r.name}: ${r.funde.length ? r.funde.length + ' Funde' : 'in Ordnung'} · ${r.z.faelle} Fälle, ${r.z.schritte} Schritte, ${r.z.haeuser} Häuser, ${r.z.raeume} Räume, ${r.z.tafeln} Tafeln${r.z.hebel ? ', ' + r.z.hebel + ' Hebel' : ''}${r.z.tankgeld ? ', ' + r.z.tankgeld + '× Tankgeld' : ''} · ${r.ankunft.erster || 'ohne Fall'} · ${r.ms} ms`);
    for (const f of r.funde.slice(0, +process.env.ZEILEN || 12)) console.log(`   ${f.art} · ${f.wo} · ${f.was}${f.n > 1 ? ' (' + f.n + '×)' : ''}`);
    await p.close();
  }
  if (!process.env.BEHALTEN) fs.unlinkSync(seite);
}
await b.close(); fs.writeFileSync(path.join(aus, 'ergebnis.json'), JSON.stringify(alles, null, 1));
console.log(rot ? rot + ' Funde' : 'Alle Profile in Ordnung'); process.exit(rot ? 1 : 0);
