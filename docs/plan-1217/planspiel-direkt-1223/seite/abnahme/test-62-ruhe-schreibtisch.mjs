// Die ruhige Seite am Schreibtisch (Schalter zwilling:ruhe_1224, ruhe.js, stil-zz9-ruhe.css). Ordre du Chef, 24.12.2026, 14:32 ; Punkte der Koordination von 14:57 und 15:08.
//   PS_NUR=1440 PS_DIREKT=… PS_APP_DATEN=… node abnahme/test-62-ruhe-schreibtisch.mjs
import { mitD3, probe } from './lib.mjs';
/* Was das Auge beim Öffnen bekommt (dieselbe Zählung wie test-61) */
const ZAEHLE = () => {
  const da = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }), farbig = q => { const s = getComputedStyle(q); return s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none'; };
  const K = [...document.querySelectorAll('button,a[href],input,select,textarea,summary,[data-do]')].filter(e => { const o = e.closest('[data-do],button'); return !o || o === e; }).filter(e => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth || !da(e)) return false;
    return [[.5, .5], [.2, .5], [.8, .5]].some(([a, b]) => { const x = r.left + r.width * a, y = r.top + r.height * b; if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false; const t = document.elementsFromPoint(x, y).find(q => q === e || e.contains(q) || q.contains(e) || farbig(q)); return !t || t === e || e.contains(t) || t.contains(e); }); });
  const W = [], SW = [], g = document.createTreeWalker(document.body, 4); while (g.nextNode()) { const n = g.currentNode, t = n.nodeValue.trim(), e = n.parentElement; if (!t || /SCRIPT|STYLE/.test(e.tagName) || !da(e) || e.closest('.mvt,.mvs,.mvz,.dlv')) continue; const c = document.createRange(); c.selectNodeContents(n); const r = c.getBoundingClientRect(); if (r.width < 3 || r.bottom <= 0 || r.top >= innerHeight - 4 || r.right <= 2 || r.left >= innerWidth - 2) continue; const l = document.elementsFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), r.top + r.height / 2), h = l.findIndex(q => q === e || e.contains(q)); if (h > 0 && l.slice(0, h).some(q => !q.contains(e) && farbig(q))) continue; W.push(t); if (e.closest('#schilder')) SW.push(t); }
  const zahl = l => l.join(' ').split(/\s+/).filter(x => /[\p{L}\d]/u.test(x)).length;
  return { sw: zahl(SW), o: K.filter(e => !e.closest('#schilder')).length, k: K.length, w: W.join(' ').split(/\s+/).filter(x => /[\p{L}\d]/u.test(x)).length };
};

const ok = await probe('test-62-ruhe-schreibtisch', null, async T => {
  if (T.klein) return;
  delete mitD3.ruhe; const { p, js, pruefe, klick } = T, pg = typeof p.page === 'function' ? p.page() : p, sicht = s => js(s => { const e = document.querySelector(s); return !!e && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().height > 1; }, s), fenster = () => js(() => { const f = document.getElementById('fenster'); return f.open ? f.querySelector('h2').textContent : ''; }), zu = () => js(() => { const f = document.getElementById('fenster'); if (f.open) f.close(); });
  await js(() => { try { localStorage.removeItem('josan-ps-kal'); } catch (e) { /* ohne Speicher */ } });
  /* ohne Schalter : die Seite von heute */
  pruefe('ohne Schalter: keine ruhige Seite', !(await js(() => document.documentElement.classList.contains('ruhe'))) && !(await js(() => !!document.querySelector('#ruheLeiste,#ruheGlocke,#ruheMehr,.ruhe-pt,.ruhe-alle,.ruhe-abc,.ruhe-zk'))));
  pruefe('ohne Schalter: Tour, Legende, Zahlen und Suche stehen, wo sie standen', (await sicht('#rechts [data-do="tour"]')) && (await sicht('#rechts .legk')) && (await sicht('#werte')) && (await sicht('#werkzeug [data-do="suche"]')));
  const alt = await js(ZAEHLE), worteAlt = await js(() => [...document.querySelectorAll('#motoren .mvn b')].map(b => b.textContent));
  mitD3.ruhe = true; await p.reload(); await p.waitForTimeout(1500);
  const neu = await js(ZAEHLE);
  /* Bis 24.12. abends galt „halb so viele“. Seither ist auch die gewohnte Seite ruhiger (248 Wörter), darum eine feste Grenze.
     Knöpfe: ohne die Schilder der Karte (o), denn die ruhige Seite gibt die Karte frei und zeigt dort mehr Orte ; alle zusammen höchstens 116 (24.12., 23 Uhr: 114, gewohnte Seite 112 statt 116, weil ihre Zeitleiste kürzer wurde) */
  pruefe('weniger Knöpfe und höchstens 135 Wörter beim Öffnen, ohne die Namen der Gebäude', neu.o < alt.o && neu.k <= 116 && neu.w - neu.sw <= 135 && neu.w - neu.sw < alt.w * .6, `${alt.o} → ${neu.o} Knöpfe, mit Karte ${alt.k} → ${neu.k}, ${alt.w} → ${neu.w - neu.sw} Wörter und ${neu.sw} in den Namen`); await T.bild('oeffnen');
  /* die neun Fragen */
  const worte = await js(() => [...document.querySelectorAll('#motoren .mvn b')].map(b => b.textContent));
  pruefe('neun Fragen, je ein Wort', worte.join(' · ') === 'Ziel · Machbar · Folgen · Bester Plan · Belastung · Was kommt · Kosten · Gelernt · Autopilot' && worteAlt.length === 9, worte.join(' · '));
  pruefe('Zahl und Satz der Frage ruhen', !(await sicht('#motoren .mvz')) && !(await sicht('#motoren .mvt')));
  await p.hover('#motoren button[data-motor="3"]'); pruefe('beim Zeigen kommen Zahl und Satz', (await sicht('#motoren button[data-motor="3"] .mvz')) && (await sicht('#motoren button[data-motor="3"] .mvt'))); await pg.mouse.move(700, 600);
  /* Kopf und stehende Gruppe */
  const wz = await js(() => [...document.querySelectorAll('#werkzeug [data-do]')].filter(e => e.checkVisibility()).map(e => e.dataset.do));
  pruefe('stehende Gruppe: kleiner, größer, ganze Stadt, Ebenen, Vollbild', ['minus', 'plus', 'mitte', 'ebenen', 'voll'].every(d => wz.includes(d)) && !wz.includes('suche') && !wz.includes('glocke'), wz.join(' '));
  pruefe('Tour und Legende stehen nicht mehr im Kopf, die Zahlen nicht mehr über der Stadt', !(await sicht('#rechts>[data-do="tour"]')) && !(await sicht('#rechts>.legk')) && !(await sicht('#werte')) && !(await sicht('#legL')) && !(await sicht('#meldung')));
  await klick('#ruheMehr'); const mehr = await js(() => [...document.querySelectorAll('#fenster [data-do]')].filter(e => e.checkVisibility()).map(b => b.dataset.do)); pruefe('„Mehr“ hat Tour, Legende, Mitteilungen, Liste, Profile, Übung, Prüfen', ['tour', 'legende', 'glocke', 'listeA', 'profile', 'wb', 'uebung', 'liste'].every(d => mehr.includes(d)), mehr.join(' ')); await zu();
  pruefe('eine Leiste „Suchen oder Wily fragen“', (await sicht('#ruheLeiste .ruhe-such')) && /Suchen oder Wily fragen/.test(await js(() => document.querySelector('#ruheLeiste').textContent)));
  await pg.keyboard.press('/'); await p.waitForTimeout(300); pruefe('die Taste / öffnet die Suche', /Suchen oder Wily fragen/.test(await fenster()) && (await js(() => document.activeElement && document.activeElement.id === 'suche'))); await zu();
  await klick('#ruheGlocke'); const g1 = await fenster(); await zu(); await klick('#ruheGlocke'); const g2 = await fenster(); await zu(); pruefe('die Glocke: erst das Neue, dann die Mitteilungen', /Mitteilungen/.test(g2) && /Mitteilungen|geändert/.test(g1), `${g1} · ${g2}`);
  await klick('#werkzeug [data-do="ebenen"]'); await p.waitForFunction(() => { const e = document.querySelector('#ebenen [data-do="legende"]'); return !!e && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); }, null, { timeout: 8000 }).catch(() => {}); pruefe('„Ebenen“: die Haken der Karte und die Legende, sonst nichts', (await sicht('#ebenen [data-eb]')) && (await sicht('#ebenen [data-do="legende"]')) && !(await sicht('#ebAn'))); await klick('#ebenen [data-do="legende"]'); pruefe('die Legende geht aus „Ebenen“ auf', /Legende/.test(await fenster())); await zu(); await js(() => { document.getElementById('ebenen').hidden = true; });
  { const f = await js(() => { const e = document.querySelector('#tafelR .ruhe-farbe'); if (!e) return null; e.click(); return e.closest('button,summary') ? 'im Knopf' : 'frei'; }); await p.waitForTimeout(300); pruefe('ein Farbpunkt öffnet die Legende', f === 'frei' && /Legende/.test(await fenster()), String(f)); await zu(); }
  { const z = await js(() => [...document.querySelectorAll('#tafelR .uebf strong')].filter(e => e.checkVisibility()).map(e => { const w = e.querySelector('.ruhe-was'); return { was: w ? w.textContent : '', roh: w ? '' : [...e.childNodes].filter(x => x.localName !== 'small').map(x => x.textContent).join('').trim() }; })); pruefe('jede Zeile sagt zuerst, was fehlt, mit großem Anfang', z.every(q => (q.was ? !/^[a-zäöü]/.test(q.was) : !/^.{12,}?: /.test(q.roh))), JSON.stringify(z).slice(0, 300)); }
  /* die Tafel : drei Fälle, dann alle */
  const f0 = await js(() => ({ alle: document.querySelectorAll('#tafelR .uebf').length, da: [...document.querySelectorAll('#tafelR .uebf')].filter(e => e.checkVisibility()).length, knopf: (document.querySelector('.ruhe-alle') || {}).textContent || '' }));
  pruefe('höchstens drei Fälle, der Rest hinter „Alle n Fälle“', f0.alle <= 3 ? f0.da === f0.alle : f0.da === 3 && new RegExp('Alle ' + f0.alle + ' Fälle').test(f0.knopf), JSON.stringify(f0));
  if (f0.alle > 3) { await p.waitForSelector('.ruhe-alle'); await klick('.ruhe-alle'); pruefe('ein Klick zeigt alle Fälle', (await js(() => [...document.querySelectorAll('#tafelR .uebf')].filter(e => e.checkVisibility()).length)) === f0.alle && (await js(() => document.body.dataset.ruhe)) === 'tiefe'); await p.waitForSelector('.ruhe-alle'); await klick('.ruhe-alle'); pruefe('und wieder drei', (await js(() => [...document.querySelectorAll('#tafelR .uebf')].filter(e => e.checkVisibility()).length)) === 3); }
  /* die Namen auf der Stadt */
  const sch = await js(() => { const l = [...document.querySelectorAll('#schilder button.s')], name = e => { const n = e.querySelector('.n'); return !!n && n.checkVisibility(); }; return { n: l.length, namen: l.filter(name).length, ich: l.filter(e => e.matches('.ich')).length, punkteMitNamen: l.filter(e => e.matches('.ruhe-pt,.neb') && name(e)).length }; });
  pruefe('auf der Stadt trägt jedes Gebäude seinen Namen (Ordre du Chef, 24.12., 23:16 ; vorher: höchstens zwölf Namen)', sch.namen >= 34 && sch.ich === 1, JSON.stringify(sch));
  const pt = await js(() => { const e = document.querySelector('#schilder button.s.neb:not([data-ort^="g"]), #schilder button.s.ruhe-pt:not([data-ort^="g"])'); return e ? e.dataset.ort : ''; });
  if (pt) { await p.hover(`#schilder button.s[data-ort="${pt}"]`, { force: true }); pruefe('beim Zeigen kommt der Name', await js(o => { const n = document.querySelector(`#schilder button.s[data-ort="${o}"] .n`); return !!n && n.checkVisibility(); }, pt)); await pg.mouse.move(700, 860); }
  /* Verlauf : der Kalender ist zu, die Blase nennt den Eintrag */
  await klick('[data-do="modus:1"]', 900); pruefe('Verlauf: der Kalender des Monats ist zu', !(await sicht('.vtag.auf'))); await klick('[data-do="kal:1"]', 400); pruefe('ein Klick öffnet ihn', await sicht('.vtag.auf')); await klick('[data-do="kal:1"]', 400); pruefe('Verlauf: die Blase nennt den Eintrag', await sicht('#meldung')); await T.bild('verlauf');
  /* Simulation, Bester Plan : Heute gegen Probe, die vier Zahlen ruhen */
  await klick('[data-do="modus:2"]', 900); await klick('#motoren button[data-motor="3"]', 1200);
  const bp = await js(() => ({ werte: document.getElementById('werte').innerText.replace(/\s+/g, ' '), kz: !!document.querySelector('#tafelR .a5st .kz4'), zk: !!document.querySelector('.ruhe-zk') }));
  if (bp.kz) { pruefe('Bester Plan: links oben „Heute“ gegen „Probe“', /^Heute .* Probe /.test(bp.werte), bp.werte); pruefe('die vier Zahlen ruhen hinter „Zahlen im Einzelnen“', bp.zk && !(await sicht('#tafelR .a5st .kz4'))); await klick('.ruhe-zk'); pruefe('ein Klick zeigt sie', await sicht('#tafelR .a5st .kz4')); await klick('.ruhe-zk'); await T.bild('bester-plan'); }
  /* Simulation, dieser Fall : A, B, C nebeneinander */
  await klick('[data-do="sim:0"]', 1200); const abc = await js(() => ({ karten: document.querySelectorAll('#tafelR button.wahl.simw[data-do^="opt:"]').length, tab: !!document.querySelector('.ruhe-abc'), sp: document.querySelectorAll('.ruhe-abc thead th').length, da: [...document.querySelectorAll('#tafelR button.wahl.simw')].filter(e => e.checkVisibility()).length }));
  if (abc.tab) { pruefe('mehrere Vorschläge stehen nebeneinander, darunter nur die Karte des gewählten', abc.sp === abc.karten && abc.da === 1, JSON.stringify(abc)); await klick('.ruhe-abc [data-do="opt:1"]', 600); pruefe('ein Klick auf B wählt B', await js(() => { const t = document.querySelector('.ruhe-abc thead th.an'); return !!t && /B/.test(t.textContent) && /Vorschlag B|\bB\b/.test(document.getElementById('werte').innerText); })); await T.bild('abc'); }
  else pruefe('ohne mehrere Vorschläge keine Tabelle', abc.karten < 2, JSON.stringify(abc));
  await klick('[data-do="modus:0"]', 600);
});
process.exit(ok ? 0 : 1);
