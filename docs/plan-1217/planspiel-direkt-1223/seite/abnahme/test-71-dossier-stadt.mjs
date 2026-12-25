// Das Dossier in der Stadt (zwilling:dossier_1225 ; DOSSIER-SMART-1225.md): die neun Motoren in drei Gruppen, der Satz zum geöffneten Fall, „Jetzt | Danach“.
//   PS_NUR=1440 PS_DIREKT=… PS_APP_DATEN=… node abnahme/test-71-dossier-stadt.mjs
import { mitD3, probe } from './lib.mjs';
if (!process.env.PS_DIREKT) { console.log('Diese Probe läuft an der direkten Seite: PS_DIREKT und PS_APP_DATEN setzen (die Musterseite kennt das Band der Motoren nicht)'); process.exit(2); }

const ok = await probe('test-71-dossier-stadt', null, async T => {
  const { p, js, pruefe } = T, w = ms => p.waitForTimeout(ms), wandel = () => js(() => { const e = document.getElementById('wandel'); return !e || e.hidden ? '' : e.querySelector('p').textContent; });
  mitD3.ruhe = true; delete mitD3.dossier1225; await p.reload(); await w(1500);
  const h0 = await js(() => document.getElementById('motoren').offsetHeight);
  pruefe('ohne Schalter: keine Gruppe, keine Taste, die neun in der gewohnten Folge', await js(() => !document.querySelector('.mvgr,#wandel,.mvfall') && [...document.querySelectorAll('#motoren>button')].map(b => b.dataset.motor).join('') === '012345678'));
  mitD3.dossier1225 = true; await p.reload(); await w(2500);
  const G = await js(() => [...document.querySelectorAll('#motoren .mvgr')].map(g => [g.getAttribute('aria-label'), [...g.querySelectorAll('[data-motor]')].map(b => b.dataset.motor).join('')]));
  pruefe('drei Gruppen, jeder Motor genau einmal', JSON.stringify(G) === '[["Verstehen","521"],["Entscheiden","034"],["Kontrollieren","687"]]', JSON.stringify(G));
  pruefe('die Höhe des Bandes bleibt', (await js(() => document.getElementById('motoren').offsetHeight)) === h0);
  if (!T.klein) pruefe('nichts läuft unter die Suche', await js(() => { const s = document.querySelector('.ruhe-such').getBoundingClientRect().left; return [...document.querySelectorAll('#motoren button')].filter(b => b.offsetWidth).every(b => b.getBoundingClientRect().right <= s); }));
  const N = await js(() => [...document.querySelectorAll('#motoren button')].filter(b => b.offsetWidth || b.offsetHeight).map(b => b.querySelector('.mvn b') ? b.querySelector('.mvn b').textContent : 'GRUPPE').join(' ')); pruefe('neun kurze Wörter, kein Wort der Gruppe', N === 'Fristen Wirkung Machbarkeit Woche Empfehlung Absicherung Mehrkosten Autopilot Erfahrung', N);
  pruefe('ein Punkt nur, wo jemand handeln muss', await js(() => [...document.querySelectorAll('#motoren [data-motor]')].every(b => (b.querySelector('.pkt').offsetWidth > 0) === (b.dataset.z === 'ruft'))));
  pruefe('der ganze Name wird vorgelesen', await js(() => /^Planempfehlung: ./.test(document.querySelector('#motoren [data-motor="3"]').getAttribute('aria-label'))));
  await js(() => document.querySelector('#motoren [data-motor="2"]').dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }))); await w(650);
  { const l = await js(() => { const k = document.querySelector('#motoren [data-motor="2"]'), e = document.getElementById('mvblase'), r = e.getBoundingClientRect(); k.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'touch', bubbles: true })); k.click(); return [!e.hidden, /^Auswirkungen/.test(e.innerText), r.left >= 0 && r.right <= innerWidth && r.top >= k.getBoundingClientRect().bottom && r.width < 300 && !/rgba\(.*, 0\)|transparent/.test(getComputedStyle(e).backgroundColor), !S.folgen && S.modus === 0]; }); pruefe('ein langer Druck zeigt Namen und Satz, ohne den Motor zu öffnen', l.every(Boolean), l.join()); await js(() => document.body.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }))); pruefe('der nächste Tipp schließt es', await js(() => document.getElementById('mvblase').hidden)); }
  /* Ohne die ruhige Stadt sind die Motoren Kacheln: Auch dann liegt kein Name auf einem anderen */
  if (!T.klein) { const l = await js(async () => { const r = document.documentElement.classList; r.remove('ruhe'); dispatchEvent(new Event('resize')); await new Promise(q => setTimeout(q, 300)); const k = [...document.querySelectorAll('#motoren button')].filter(b => b.offsetWidth).map(b => { const e = b.classList.contains('mvgk') ? b.querySelector('span') : b.querySelector('.mvn b'), g = document.createRange(); g.selectNodeContents(e); const c = g.getBoundingClientRect(); return [e.textContent, c.left, c.right, c.top, c.bottom]; }); r.add('ruhe'); dispatchEvent(new Event('resize')); return k.flatMap((x, i) => k.slice(i + 1).filter(y => x[1] < y[2] - 1 && y[1] < x[2] - 1 && x[3] < y[4] - 2 && y[3] < x[4] - 2).map(y => x[0] + ' auf ' + y[0])); }); pruefe('ohne die ruhige Stadt liegt kein Name auf einem anderen', !l.length, l.join(', ')); }
  const sicht = i => js(i => document.querySelector(`#motoren [data-motor="${i}"]`).offsetWidth > 0, i);
  await js(() => document.querySelector('#motoren [data-do="mvgr:0"]').click()); pruefe('ein Klick klappt die Gruppe zu', !(await sicht(5)) && (await sicht(0)) && (await js(() => document.querySelector('#motoren [data-do="mvgr:0"]').getAttribute('aria-expanded') === 'false')));
  await js(() => act('motor:1')); await w(800); pruefe('öffnet sich eine Ansicht daraus, geht die Gruppe auf', await sicht(1)); await js(() => act('modus:0')); await w(800);
  if (!(await sicht(5))) await js(() => document.querySelector('#motoren [data-do="mvgr:0"]').click()); pruefe('und mit einem Klick wieder auf', await sicht(5));
  /* ohne geöffneten Fall */
  pruefe('ohne geöffneten Fall: keine Taste in „Jetzt“', (await wandel()) === ''); await js(() => act('motor:3')); await w(1200); pruefe('und kein Satz zu einem Fall', !(await js(() => !!document.querySelector('.mvfall')))); await js(() => act('modus:0')); await w(500);
  /* mit Fall */
  const id = await js(async () => { for (const f of faelleVon('gf')) { if (!GERECHNET(f.id)) continue; act('fallId:' + f.id); await new Promise(r => setTimeout(r, 700)); if (DANACH.weg()) return f.id; } return ''; });
  pruefe('ein Fall mit gerechnetem Vorschlag ist da', !!id, id && 'gefunden'); if (!id) return;
  const lies = () => js(() => { const z = szene(); return { t: document.querySelector('#wandel p').textContent, an: document.querySelector('#wandel [aria-pressed=true]').textContent, zoom: [S.zoom, S.px, S.py].join(), tafel: document.getElementById('tafelR').innerText, w: z.wandel, c: z.wc, orte: (z.hell || []).filter(k => /^bs\./.test(k)), w0: z.w.length }; });
  const a = await lies(); pruefe('„Jetzt“ steht zuerst da', a.an === 'Jetzt' && a.w === 'jetzt' && a.t.length > 0, a.t);
  await js(() => document.querySelector('#wandel [data-do="wandel:1"]').click()); await w(900); const d = await lies();
  pruefe('„Danach“: dieselben Orte in neuer Farbe, ein anderer Satz', d.an === 'Danach' && d.w === 'danach' && d.c !== a.c && d.t !== a.t && d.orte.join() === a.orte.join() && d.orte.length > 0, d.t);
  pruefe('Ausschnitt und Tafel bleiben stehen', d.zoom === a.zoom && d.tafel === a.tafel);
  pruefe('Grün gibt es nur, wenn keine Zusage fehlt', /Zusage fehlt noch/.test(d.t) === (d.c !== await js(() => szene().wandel && '#61ebc5')), d.c);
  pruefe('die Orte tragen ihren Namen', await js(k => k.every(x => { const b = document.querySelector(`#schilder [data-ort="${x}"]`); return b && b.classList.contains('h'); }), d.orte));
  /* Das Dossier entscheidet mit: ein abgewählter Tag zählt nicht mehr */
  if (await js(() => typeof DOSSIER === 'undefined')) { const x = await js(() => { const o = DANACH.weg(), t = KERN.tagVon(o.x.wahl[0].von), D = an => { window.DOSSIER = { jetzt: () => ({ variante: null, dinge: [{ id: 'a', tag: t, gewaehlt: an }, { id: 'b', tag: '2001-01-01', gewaehlt: !an }] }) }; const w = DANACH.weg(); return w ? w.x.wahl.length : 0; }; const r = [o.x.wahl.length, D(true), D(false)]; delete window.DOSSIER; return r; }); pruefe('ein Tag, der im Dossier abgewählt ist, fällt weg', x[1] > 0 && x[1] <= x[0] && x[2] === 0, x.join(' ')); }
  else {
    /* Das echte Dossier der App: Es hat keinen Fall der Seite, es nennt seine Schichten. Eine mit Vorschlag, eine ohne. */
    const W = await js(() => { const w = R.woche(), j = ZUSATZ.kern.jetzt; return w.woche.filter(x => x.off && x.bis > j).map(x => ({ id: 'schicht:' + x.id.split('|').slice(1).join('-'), tag: KERN.tagVon(x.von), k: x.id })); });
    const wb = async f => { for (let i = 0; i < 40; i++) { const x = await js(f); if (x) return x; await w(250); } return null; }, taste = () => js(() => { const e = document.getElementById('wandel'); return !!e && !e.hidden && e.offsetWidth > 0; });
    let mit = null; for (const x of W) { await js(x => { act('fallId:' + S.fall); DOSSIER.auf({ id: 'p', art: 'person', titel: 'Probe', ort: '', modus: 'jetzt', dinge: [{ id: x.id, tag: x.tag, gewaehlt: true }] }); }, x); let da = false; for (let i = 0; i < 12 && !da; i++) { await w(250); da = await js(() => !!DANACH.weg()); } if (da) { mit = x; break; } }
    pruefe('ein Dossier der App zeigt „Jetzt | Danach“ von selbst', !!mit, `${W.length} offene Schichten`);
    if (mit) {
      const andere = W.find(x => x.k !== mit.k && x.tag !== mit.tag) || W.find(x => x.k !== mit.k); await js(l => DOSSIER.auf({ id: 'q', art: 'person', titel: 'Probe', ort: '', modus: 'jetzt', dinge: l.map(x => ({ id: x.id, tag: x.tag, gewaehlt: true })) }), [mit, andere].filter(Boolean)); await wb(() => !!DANACH.weg());
      if (!T.klein) pruefe('die Taste steht auch im Raum, vor dem Bild', !!(await wb(() => { const b = document.querySelector('#wandel [data-do="wandel:1"]'), r = b.getBoundingClientRect(); return b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); })));
      await js(() => act('wandel:1')); await w(900); const x = await js(() => ({ haus: S.haus, tafel: !!document.getElementById('dossier'), z: szene().wandel, t: document.querySelector('#wandel p').textContent, p: DANACH.weg().p })); pruefe('„Danach“ geht auf die Karte hinaus, das Dossier bleibt offen', !x.haus && x.tafel && x.z === 'danach', JSON.stringify([x.haus, x.tafel, x.z]));
      const an = await js(async k => { const i = S.dos.dinge.findIndex(d => k === d.id); act('dosWahl:' + i); await new Promise(r => setTimeout(r, 1200)); const o = DANACH.weg(), n = o ? o.x.wahl.map(q => q.id) : []; act('dosWahl:' + i); return n; }, mit.id); pruefe('was abgewählt ist, fällt aus „Danach“ heraus', !an.includes(mit.k), an.join(' '));
      const alt = await js(() => { const d = S.dos; d.dinge = d.dinge.map(q => ({ ...q, id: q.id.replace('schicht:', 'schicht:2001-01-01:') })); const o = DANACH.weg(); return !!o; }); pruefe('eine Schicht aus einer anderen Woche wird nicht mit dieser verwechselt', !alt);
    }
    /* Nach dem Druck heißt die Sache anders: Ergebnis, Beweis und „Rückgängig“ bleiben im Dossier (JUMEAU-1) */
    const B = await js(() => { const m = 'josan-planspiel-loesen-an', war = sessionStorage.getItem(m), q0 = ZUSATZ.loesen; sessionStorage.setItem(m, '1'); act('modus:0'); if (!ZUSATZ.loesen) ZUSATZ.loesen = { i: {}, p: {}, a: {}, t: {}, s: {} };
      const f = { nr: 'probe1', ok: true, getan: ['schicht:1-4'], nicht: [], namen: [], text: 'Eingesetzt, 06:28', um: Date.now(), zurueck: true, beweis: { stand: 'geloest', satz: 'Gelöst um 06:28 · geprüft', schritte: [], offen: [] } }, r = { da: LOESEN.da() };
      LOESEN.nimm([{ u: 'absage', ids: ['schicht:1-4'], fertig: f }]); r.neu = LOESEN.bleibt(['schicht:1-4'], ['zusage']); r.selbe = LOESEN.bleibt(['schicht:1-4'], ['absage']); r.andere = LOESEN.bleibt(['schicht:9-9'], []); r.raus = LOESEN.raus().some(x => x.fertig.nr === 'probe1'); f.um -= 130000; r.alt = LOESEN.bleibt(['schicht:1-4'], ['zusage']);
      for (const [k, z] of LOESEN.zonen) if (z.fertig === f) LOESEN.zonen.delete(k); LOESEN.nimm([]); if (war == null) sessionStorage.removeItem(m); if (!q0) delete ZUSATZ.loesen; return r; });
    if (B.da) pruefe('nach dem Druck bleiben Ergebnis, Beweis und „Rückgängig“ stehen, auch wenn die Sache jetzt anders heißt', /Eingesetzt/.test(B.neu) && /geprüft/.test(B.neu) && /loesungZurueck:probe1/.test(B.neu) && !B.selbe && !B.andere && B.raus && !B.alt, JSON.stringify(B).slice(0, 500));
    else console.log('  (Knöpfe der App hier nicht da: der Teil „nach dem Druck“ ist nicht gelaufen)');
    await js(() => act('dosZu')); await w(500); await js(id => act('fallId:' + id), id); await w(700);
  }
  await js(() => act('motor:8')); await w(1200); { const m = await js(() => { const e = document.querySelector('.mvfall'); return e ? e.innerText : ''; }); pruefe('Autopilot sagt, was er mit diesem Fall macht', /:|darf der Autopilot/.test(m.split('\n').pop()) && m.length > 0, m.split('\n').pop()); } await js(() => act('modus:0')); await w(500);
  if (await js(() => KOMB().length > 0)) { await js(() => act('motor:3')); await w(1500); const m = await js(() => { const e = document.querySelector('.mvfall'); return e ? e.innerText : ''; }); pruefe('Planempfehlung sagt, was sie für diesen Fall tut', /Planempfehlung löst/.test(m), m.split('\n').pop()); }
  await js(() => act('modus:3')); await w(800); pruefe('in der Vorschau ändert sich nichts: keine Taste', (await wandel()) === '');
  delete mitD3.ruhe; delete mitD3.dossier1225;
});
process.exit(ok ? 0 : 1);
