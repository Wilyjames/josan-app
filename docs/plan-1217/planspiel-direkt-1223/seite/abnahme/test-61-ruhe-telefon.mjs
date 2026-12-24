// Die ruhige Seite am Telefon (Schalter zwilling:ruhe_1224, ruhe-telefon.js, blatt.js). Ordre du Chef, 24.12.2026, 14:32.
//   PS_NUR=390|360 PS_DIREKT=… PS_APP_DATEN=… node abnahme/test-61-ruhe-telefon.mjs
import { direktDa, mitD3, probe } from './lib.mjs';
if (!direktDa) { console.log('test-61-ruhe-telefon: nur mit PS_DIREKT'); process.exit(2); }
/* Was das Auge beim Öffnen bekommt: Knöpfe und Wörter, die wirklich zu sehen sind (nicht verdeckt, nicht nur für die Stimme) */
const ZAEHLE = () => {
  const da = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }), farbig = q => { const s = getComputedStyle(q); return s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none'; };
  const K = [...document.querySelectorAll('button,a[href],input,select,textarea,summary,[data-do]')].filter(e => { const o = e.closest('[data-do],button'); return !o || o === e; }).filter(e => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth || !da(e)) return false;
    return [[.5, .5], [.2, .5], [.8, .5]].some(([a, b]) => { const x = r.left + r.width * a, y = r.top + r.height * b; if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false; const t = document.elementsFromPoint(x, y).find(q => q === e || e.contains(q) || q.contains(e) || farbig(q)); return !t || t === e || e.contains(t) || t.contains(e); }); });
  const W = [], g = document.createTreeWalker(document.body, 4); while (g.nextNode()) { const n = g.currentNode, t = n.nodeValue.trim(), e = n.parentElement; if (!t || /SCRIPT|STYLE/.test(e.tagName) || !da(e) || e.closest('.mvt,.mvs,.mvz,.dlv,#schilder')) continue; const c = document.createRange(); c.selectNodeContents(n); const r = c.getBoundingClientRect(); if (r.width < 3 || r.bottom <= 0 || r.top >= innerHeight - 4 || r.right <= 2 || r.left >= innerWidth - 2) continue; const l = document.elementsFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), r.top + r.height / 2), h = l.findIndex(q => q === e || e.contains(q)); if (h > 0 && l.slice(0, h).some(q => !q.contains(e) && farbig(q))) continue; W.push(t); }
  const s = document.getElementById('seite').getBoundingClientRect(), o = document.getElementById('motoren').getBoundingClientRect().bottom;
  return { k: K.filter(e => !e.closest('#schilder')).length,   /* ohne die Namen der Häuser: Sie stehen immer da (Ordre du Chef, 24.12., 23:16) */ w: W.join(' ').split(/\s+/).filter(x => /[\p{L}\d]/u.test(x)).length, stadt: (s.top - o) / innerHeight, klein: K.filter(e => e.id !== 'griff' && !e.matches('.s')).map(e => [e.id || e.dataset.do, Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]).filter(x => x[1] < 44 || x[2] < 44) };
};
const ok = await probe('test-61-ruhe-telefon', null, async T => {
  if (!T.klein) return;
  delete mitD3.ruhe; const { p, js, pruefe, klick } = T, sicht = s => js(s => { const e = document.querySelector(s); return !!e && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().height > 1; }, s), hoehe = () => js(() => document.getElementById('rahmen').dataset.blatt);
  pruefe('ohne Schalter: keine ruhige Seite', !(await js(() => document.documentElement.classList.contains('ruhe'))) && !(await sicht('#ruheSuche')) && !(await js(() => !!document.getElementById('ruheMehr'))));
  const alt = await js(ZAEHLE), menue = await js(() => [...document.querySelectorAll('#ebAn button')].map(b => b.dataset.do));
  /* ein Mikrofon, das sagt, was in window.top.SAGE steht */
  await p.addInitScript(() => { window.webkitSpeechRecognition = window.SpeechRecognition = class { start() { setTimeout(() => { const t = window.top.SAGE; if (t) this.onresult({ results: [[{ transcript: t }]] }); this.onend(); }, 60); } abort() {} }; });
  mitD3.ruhe = true; await p.reload(); await p.waitForTimeout(1500);
  const neu = await js(ZAEHLE);
  pruefe('höchstens 20 Knöpfe beim Öffnen', neu.k <= 20, `${alt.k} → ${neu.k}`); pruefe('höchstens 50 Wörter beim Öffnen', neu.w <= 50, `${alt.w} → ${neu.w}`); pruefe('die Stadt hat mindestens 45 % des Bildschirms', neu.stadt >= .449, neu.stadt.toFixed(3)); pruefe('jeder Knopf misst mindestens 44 mal 44', !neu.klein.length, JSON.stringify(neu.klein));
  pruefe('keine Blase und keine Zahl auf der Stadt', !(await sicht('#meldung')) && !(await sicht('#rgEin')) && !(await sicht('#folgK')) && !(await sicht('#werte')) && !(await sicht('#zeit')));
  await T.bild('oeffnen');
  /* drei Höhen */
  const taste = k => js(k => document.getElementById('griff').dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })), k);
  await taste('ArrowDown'); await p.waitForTimeout(350); pruefe('Höhe Satz: der Satz steht da, der Knopf nicht', (await hoehe()) === 'zeile' && (await sicht('#tafelR h2')) && !(await sicht('#tafelR .tun .haupt')) && (await sicht('#ruheSuche')));
  await klick('#tafelR h2', 400); pruefe('ein Tipp auf den Satz öffnet den Fall', (await hoehe()) === 'halb' && (await sicht('#tafelR .tun .haupt')) && (await sicht('#tafelR .uebeins')));
  await taste('ArrowUp'); await p.waitForTimeout(350); pruefe('Höhe Alles: die drei Zahlen und die Liste', (await hoehe()) === 'gross' && (await sicht('#tafelR .uebd3')) && (await sicht('#tafelR .uebf'))); await T.bild('alles'); await taste('ArrowDown'); await p.waitForTimeout(350);
  /* „Mehr“ hat alles, was im alten Menü stand, offen und mit einem Tipp */
  await klick('#ruheMehr'); const mehr = await js(() => [...document.querySelectorAll('#fenster [data-do]')].filter(e => e.checkVisibility()).map(b => b.dataset.do)), soll = [...menue, 'tour', 'legende', 'tourStadt', 'motoren', 'ebenen', 'voll', 'gefahr'], fehlt = soll.filter(d => !mehr.includes(d)); pruefe('„Mehr“ hat alles aus dem alten Menü, zwei Tipps entfernt', !fehlt.length, fehlt.join(' ')); await T.bild('mehr');
  await klick('#fenster [data-do="zeitAuf"]', 500); pruefe('die Zeitleiste kommt auf Wunsch', (await sicht('#zeit')) && !(await js(() => document.getElementById('fenster').open))); await klick('#ruheMehr'); await klick('#fenster [data-do="zeitAuf"]', 500); pruefe('und geht wieder', !(await sicht('#zeit')));
  await klick('#ruheMehr'); await klick('#fenster [data-do="ebenen"]', 900); pruefe('„Ebenen“ geht aus „Mehr“ auf', await sicht('#ebenen [data-eb]')); await js(() => { document.getElementById('ebenen').hidden = true; });
  /* eine Suche */
  const tippe = t => js(t => { const f = document.getElementById('suche'); f.value = t; f.dispatchEvent(new Event('input', { bubbles: true })); }, t), erste = () => js(() => { const b = [...document.querySelectorAll('#treffer button')]; return { erst: !!b[0] && b[0].matches('.rfrag'), letzt: b.length > 1 && b[b.length - 1].matches('.rfrag'), n: b.length }; });
  await klick('.rsuch'); await tippe('Fuhrpark'); await p.waitForTimeout(150); let e = await erste(); pruefe('ein Name: zuerst die Orte, Josan am Ende', !e.erst && e.letzt, JSON.stringify(e)); await tippe('Was brennt?'); await p.waitForTimeout(150); e = await erste(); pruefe('eine Frage: Josan zuerst', e.erst, JSON.stringify(e)); await T.bild('suche');
  await tippe('<b>x</b>?'); await p.waitForTimeout(150); pruefe('was jemand tippt, bleibt Text', !(await js(() => !!document.querySelector('.rfrag small b')))); await js(() => document.getElementById('fenster').close());
  /* das Mikrofon */
  const sag = async t => { await js(t => { window.top.SAGE = t; }, t); await klick('#ruheSuche .rmik', 300); }, bis = (f, ms = 12000) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);   /* auf das Ergebnis warten, nicht auf die Uhr */
  await sag('Zeig mir den Fuhrpark'); pruefe('„Zeig mir den Fuhrpark“ öffnet den Fuhrpark', await bis(() => /Fuhrpark/.test(document.getElementById('tafelR').innerText) && !document.getElementById('fenster').open));
  await sag('Was brennt?'); await p.waitForTimeout(600); pruefe('eine gesprochene Frage geht an Josan', !T.gefragt || (await T.gefragt('josan-frage')) + (await T.gefragt('josan-hier')) > 0 || (await bis(() => !!document.querySelector('#fenster [data-jo]')))); await js(() => { const f = document.getElementById('fenster'); if (f.open) f.close(); });
  await sag(''); pruefe('nichts gehört: Die Seite sagt es', await bis(() => /nichts gehört/.test((document.getElementById('ruheHoert') || {}).textContent || '')));
});
process.exit(ok ? 0 : 1);
