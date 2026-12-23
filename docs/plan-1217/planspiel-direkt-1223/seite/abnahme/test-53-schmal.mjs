// Kein Text in einer zu schmalen Spalte (Foto vom 23.12.2026, 17:55: im „Verlauf“ stand ein Buchstabe je Zeile). Jede Ansicht, jedes Gebäude, jeder Raum, jede Karte, jedes Fenster ; mit langen Namen.
//   PS_NUR=360|390|1440 PS_DIREKT=<ordner> PS_APP_DATEN=<daten.json> node abnahme/test-53-schmal.mjs        Ausgabe: nur Art, Klassen und Ansicht, nie ein Text aus den Daten. Die ganze Liste steht in PS_BILDER/schmal-<breite>.json
//   Buchstaben : ein Wort läuft über drei oder mehr Zeilen, mit weniger als fünf Zeichen je Zeile
//   Spalte     : mehr als sechs Zeichen stehen in einem Kasten, der keine fünf Zeichen breit ist, auf drei oder mehr Zeilen
//   Hinaus     : Text steht neben dem Bildschirm, und nichts lässt sich dorthin schieben
//   Schnitt    : (Hinweis, zählt nicht als rot) Text ist abgeschnitten, ohne „…“
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { probe, direktDa } from './lib.mjs';
const aus = t => { if (t && typeof t === 'object') return t; const s = String(t).trim(); return JSON.parse(s[0] === '{' ? s : zlib.inflateRawSync(Buffer.from(s, 'base64')).toString('utf8')); };
/* lange Namen: jede Baustelle trägt ihre Stadt in Klammern, jede Person einen Doppelnamen ; überall gleich, damit die Seite sie weiter zusammenfindet */
function lang() {
  const P = JSON.parse(fs.readFileSync(process.env.PS_APP_DATEN, 'utf8')), B = Object.fromEntries(['d1', 'd2', 'd3'].map(k => [k, aus(P[k])])), D = B.d1, Z = new Map(), roh = t => JSON.stringify(t).slice(1, -1);
  (D.bs || []).forEach(b => { if (b.n && b.n.length > 3) Z.set(roh(b.n), roh(b.n.length > 44 ? b.n : `${b.n} Rheinhafen Westkopf (Karlsruhe)`)); }); (D.ma || []).forEach(m => { if (m.n && / /.test(m.n)) Z.set(roh(m.n), roh(m.n.replace(/ (\S+)$/, '-Maximiliane $1-Oberschwarzenberg'))); });
  const L = [...Z.keys()].sort((a, b) => b.length - a.length).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), rx = new RegExp('(^|[^\\wäöüÄÖÜß-])(' + L.join('|') + ')(?![\\wäöüß-])', 'g');
  return Object.fromEntries(['d1', 'd2', 'd3'].map(k => [k, JSON.stringify(B[k]).replace(rx, (m, v, n) => v + Z.get(n))]));
}
await probe('test-53-schmal', process.argv[2], async T => {
  const { js, pruefe, w } = T; await js(() => { S.spielt = false; S.ruhig = true; });
  if (direktDa) {   /* derselbe Betrieb mit langen Namen, als neuer Stand */
    const g = new Date((await js(() => Date.now())) + 6e5).toISOString(); await js(() => { window.SCHMALVOR = 1; }); await T.app({ art: 'stand', quelle: 'direkt', gelesen: g, ...lang(), nichtGelesen: [] }, 400);
    let da = false; for (let i = 0; i < 160 && !da; i++) { da = await js(() => window.SCHMALVOR !== 1 && window.FERTIG === 1).catch(() => false); if (!da) { await T.p.waitForTimeout(250); if (i === 16) await js(() => { if (document.querySelector('[data-do="dneu"]')) act('dneu'); }).catch(() => 0); } }
    pruefe('Der Betrieb mit langen Namen ist da', da && await js(() => BS.filter(b => /Karlsruhe/.test(b.n)).length > 3)); await js(() => { S.spielt = false; S.ruhig = true; });
  }
  await js(() => {
    const M = window.SCHMAL = { n: 0, l: new Map() }, name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : ''), kette = e => { const l = []; for (let x = e; x && x !== document.body && l.length < 5; x = x.parentElement) { l.unshift(name(x)); if (x.id && l.length > 1) break; } return l.join(' > '); };
    window.schmal = wo => {
      M.n++; const IW = innerWidth, g = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), R = document.createRange(), merk = new Map();
      const weg = e => { if (e === document.body || !e) return false; if (merk.has(e)) return merk.get(e); const c = getComputedStyle(e), q = e.getBoundingClientRect(), r = c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0 || (q.width <= 2 && c.overflow !== 'visible') || /inset\(50%/.test(c.clipPath) || (q.height <= 1 && c.overflowY === 'hidden') || weg(e.parentElement); merk.set(e, r); return r; };
      const plus = (art, e, mehr) => { const k = art + ' | ' + kette(e), a = M.l.get(k) || { art, stelle: kette(e), n: 0, wo, mehr }; a.n++; M.l.set(k, a); };
      for (let n = g.nextNode(); n; n = g.nextNode()) {
        const t = n.data, s = t.trim(), e = n.parentElement; if (s.length < 5 || !e || /^(SCRIPT|STYLE|TITLE|OPTION)$/.test(e.tagName) || e.closest('svg,#welt') || weg(e)) continue;
        let b = e, c = getComputedStyle(b); const f = parseFloat(c.fontSize) * 0.5; while (/^inline$|^contents$/.test(c.display) && b.parentElement) { b = b.parentElement; c = getComputedStyle(b); } const innen = b.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight);
        if (/vertical|sideways/.test(c.writingMode)) continue; const lw = Math.max(...s.split(/\s+/).map(x => x.length));
        if (s.length > 6 && innen < 5 * f) { R.selectNodeContents(n); const z = new Set([...R.getClientRects()].filter(r => r.width).map(r => Math.round(r.top))).size; if (z >= 3) plus('Spalte', e, `${Math.round(innen)} px`); }
        if (lw >= 5 && lw * f > innen) for (const m of t.matchAll(/\S{5,}/g)) { R.setStart(n, m.index); R.setEnd(n, m.index + m[0].length); const z = new Set([...R.getClientRects()].filter(r => r.width).map(r => Math.round(r.top))).size; if (z >= 3 && m[0].length / z < 5) { plus('Buchstaben', e, `${m[0].length} Zeichen auf ${z} Zeilen, Spalte ${Math.round(innen)} px`); break; } }
        R.selectNodeContents(n); const q = R.getBoundingClientRect(); if (q.width && (q.right > IW + 2 || q.left < -2)) { let zu = false; for (let x = e; x && x !== document.body; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if (o !== 'visible') { zu = true; break; } } if (!zu) plus('Hinaus', e, `${Math.round(q.left)} bis ${Math.round(q.right)} von ${IW}`); }
        if (c.overflowX === 'hidden' && c.textOverflow !== 'ellipsis' && b.scrollWidth > b.clientWidth + 3 && !(+c.webkitLineClamp)) plus('Schnitt', b, `${b.scrollWidth} in ${b.clientWidth} px`);
      }
    };
  });
  const rot = () => js(() => [...SCHMAL.l.values()].filter(a => a.art !== 'Schnitt').length), liste = async v => { const l = await js(() => [...SCHMAL.l.values()].filter(a => a.art !== 'Schnitt').map(a => `${a.art}: ${a.stelle} (${a.n}×, ${a.mehr}, zuerst in „${a.wo}“)`)); return l.slice(v).join(' | '); };
  let vor = 0; const teil = async (was, g) => { const n = await rot(); pruefe(`${was}: kein Text in einer zu schmalen Spalte, keiner neben dem Bildschirm`, g && n === vor, n > vor ? await liste(vor) : ''); vor = n; };
  /* 1 · die vier Ansichten, jede Woche und jeder Reiter im Verlauf, jeder Zeitraum der Vorschau, die Simulation in allen Formen */
  const A = await js(async () => {
    const ruh = ms => new Promise(r => setTimeout(r, ms)), N = /^(modulZu|zurApp|dneu|voll|tour|tourAb|geste|gesteHin|los|haus|raus|fallId|dk|ding|modus|zu)(:|$)/; let n = 0; const p0 = S.profil; for (const p of Object.keys(PROFIL)) { profil(p); await ruh(30); schmal('Überblick ' + p); n++; } profil(p0);
    for (const m of [0, 1, 2, 3]) { act('modus:' + m); await ruh(350); if (!m) { act('ueberblick'); await ruh(80); } schmal('Ansicht ' + m); n++; const l = [...new Set([...document.querySelectorAll('#tafelR [data-do],#zeit [data-do],#werte [data-do],#motoren [data-do]')].map(e => e.dataset.do))].filter(d => !N.test(d)), je = {}; for (const d of l) { const a = d.split(':')[0]; if ((je[a] = (je[a] || 0) + 1) > (/^(verl|woche|kal|kom|vor|sim|zr|seite)/.test(a) ? 14 : 3)) continue; try { if (S.modus !== m) { act('modus:' + m); await ruh(60); } act(d); await ruh(45); schmal(`Ansicht ${m}, ${d.replace(/:.*(?=.{12,}).*/, ':…')}`); if (document.getElementById('fenster').open) act('zu'); n++; } catch (e) { /* ein Befehl ohne seine Vorgeschichte */ } } }
    act('modus:0'); await ruh(150); return n;
  }); await teil(`Ansichten (${A} Zustände)`, A > 40);
  /* auf der Karte steht nur, was zu dieser Zeit gehört, und nur, was Menschen angeht (23.12.2026, 18:27, am Telefon gesehen) */
  { const v = await js(async () => { const ruh = ms => new Promise(r => setTimeout(r, ms)), r = { eigen: FAKT.filter(q => /saat/i.test(q.a)).length, woche: WOCHE.da(), da: 0 }; if (r.woche) { act('woche:0'); await ruh(300); r.an = WOCHE.an(); r.da = document.getElementById('meldung').getClientRects().length; act('wochZu'); await ruh(150); } return r; });
    pruefe('Vergangene Woche: Über der Stadt steht keine Meldung von heute', !v.da && (!v.woche || v.an), JSON.stringify(v)); pruefe('Verlauf: Kein Eintrag über etwas, das die App nur für sich tut', !v.eigen, v.eigen + ' Einträge'); }
  /* 2 · jedes Gebäude, jeder Raum, je Raum die erste Karte */
  const H = await js(async () => { let n = 0, k = 0; const ruh = ms => new Promise(r => setTimeout(r, ms)); for (const h of Object.keys(HAUS)) { const art = h.split('.')[0], klein = /\./.test(h); try { act('haus:' + h); schmal('Gebäude ' + art); n++; const r = HAUS[h].r || []; if (!klein || n % 6 === 0) for (let i = 0; i < Math.min(r.length, 12); i++) { try { act('raum:' + i); schmal(`Raum in ${art}`); const d = (r[i][3] || [])[0]; if (d != null) { zumDing(d); schmal(`Karte in ${art}, Art ${(OBJ[d] || {}).a}`); k++; act('haus:' + h); } } catch (e) { /* dieses Gebäude wechselt Räume anders */ } } } catch (e) { /* weiter */ } if (n % 10 === 0) await ruh(0); } act('raus'); return { n, k }; });
  await teil(`Gebäude, Räume und Karten (${H.n}, ${H.k} Karten)`, H.n > 40 && H.k > 20);
  /* 3 · je Art von Sache drei Karten, dazu „Alles dazu“ */
  const K = await js(async () => { let n = 0; const je = {}; for (let d = 0; d < OBJ.length; d++) { const o = OBJ[d]; if (!WOLIEGT.has(d) || (je[o.a] = (je[o.a] || 0) + 1) > 3) continue; try { zumDing(d); if (!S.dkauf && document.querySelector('.dkmehr')) act('dkMehr'); document.querySelectorAll('#seite details.dkg').forEach(e => { e.open = true; }); schmal('Karte ' + o.a); n++; } catch (e) { /* weiter */ } if (n % 10 === 0) await new Promise(r => setTimeout(r)); } act('raus'); return n; }); await teil(`Karten je Art (${K})`, K > 20);
  /* 4 · jeder Fall, danach jeder Befehl einmal: Fenster, Blätter, Tafeln, Suche, Hilfe, Legende */
  const F = await js(async () => {
    const ruh = ms => new Promise(r => setTimeout(r, ms)), N = /^(modulZu|zurApp|dneu|voll|tour|tourAb|geste|gesteHin|los)(:|$)/, tat = new Set(), offen = []; let f = 0, n = 0; for (const x of FALL.slice(0, 30)) { try { act('fallId:' + x.id); schmal('Fall'); f++; } catch (e) { /* weiter */ } if (f % 8 === 0) await ruh(0); }
    const art = d => d.split(':')[0] + (/^(einst|zahl|seite|verl|kal|fenster|kom|ein|e[A-Z])/.test(d) ? ':' + (d.split(':')[1] || '').replace(/\d+/g, '#') : ''), sammle = () => document.querySelectorAll('[data-do]').forEach(e => { const d = e.dataset.do, a = art(d); if (!d || tat.has(a) || N.test(d)) return; tat.add(a); offen.push([d, S.modus, S.haus]); });
    const grund = async (m, h) => { try { act('zu'); } catch (e) { /* kein Fenster offen */ } if (S.modus !== m) act('modus:' + m); if (h && S.haus !== h) act('haus:' + h); await ruh(0); };
    for (const m of [0, 1, 2, 3]) { await grund(m, ''); await ruh(200); if (!m) { act('ueberblick'); sammle(); } sammle(); } await grund(0, ''); for (const d of ['menue', 'suche', 'ebenen', 'glocke', 'legende', 'info', 'mehr', 'einstAlle:0', 'autopilot', 'haus:zwilling', 'haus:einsatzleitung', 'haus:administrator']) { try { act(d); schmal(d); sammle(); } catch (e) { /* gibt es hier nicht */ } }
    const t0 = performance.now(); let fe = 0; while (offen.length && n < 420 && performance.now() - t0 < 100000) { const [d, m, h] = offen.shift(); try { await grund(m, h); act(d); await ruh(14); schmal('Befehl ' + d.split(':')[0]); if (document.getElementById('fenster').open) fe++; sammle(); } catch (e) { /* ohne Vorgeschichte */ } n++; } await grund(0, ''); return { f, n, fe };
  }); await teil(`Fälle, Fenster und Befehle (${F.f} Fälle, ${F.n} Befehle, ${F.fe} Fenster)`, F.n > 50 && F.fe > 12);
  const alles = await js(() => ({ n: SCHMAL.n, l: [...SCHMAL.l.values()] })), datei = path.join(process.env.PS_BILDER || '.', `schmal-${w}.json`); fs.writeFileSync(datei, JSON.stringify(alles, null, 1)); console.log(`   ${w}: ${alles.n} Zustände gelesen, ${alles.l.filter(a => a.art !== 'Schnitt').length} Stellen rot, ${alles.l.filter(a => a.art === 'Schnitt').length} Hinweise „abgeschnitten ohne …“ → ${path.basename(datei)}`);
});
