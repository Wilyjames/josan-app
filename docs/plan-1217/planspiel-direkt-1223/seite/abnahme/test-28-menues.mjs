// Menüs und Fenster (C2-PREMIUM-MENUES): gehen beim Knopf auf, haben Titel und Kreuz, schließen mit Kreuz, Esc und Klick daneben, laufen mit den Pfeilen, nichts läuft über den Rand.
//   node abnahme/test-28-menues.mjs [datei.html]
import { probe } from './lib.mjs';
await probe('test-28-menues', '', async T => {
  const { p, js, klein, pruefe } = T, offen = () => js(() => document.getElementById('fenster').open), eb = () => js(() => !document.getElementById('ebenen').hidden), ruhe = (ms = 350) => p.waitForTimeout(ms);
  await js(() => { S.spielt = false; });
  const rand = wo => js(() => { const f = document.getElementById('fenster').open ? document.getElementById('fenster') : document.getElementById('ebenen'), r = f.getBoundingClientRect(); return { l: r.left, o: r.top, r: innerWidth - r.right, u: innerHeight - r.bottom, quer: f.scrollWidth - f.clientWidth, kreuz: Math.min(...['width', 'height'].map(k => f.querySelector('.fkopf .rund').getBoundingClientRect()[k])), titel: f.querySelector('.fkopf h2').innerText }; });
  for (const [befehl, titel, knopf] of [['profile', 'Mit wessen Augen?', '#rechts [data-do="profile"]'], ['tour', 'Geführte Tour', '#rechts [data-do="tour"]'], ['josan', 'Wily', klein ? '' : '#rechts [data-do="josan"]'], ['suche', 'Alles finden', '#werkzeug [data-do="suche"]'], ['legende', 'Legende', '#rechts [data-do="legende"]'], ['motoren', 'Die neun Motoren'], ['regelkreis', ''], ['bahnhoefe', 'Der Weg der Stunde'], ['liste', 'Prüfen, Bild für Bild'], ['glocke', 'Mitteilungen'], ['uebung', 'Übung']]) {
    if (knopf) await p.click(knopf); else await T.tu(befehl); await ruhe(); await js(() => Promise.race([Promise.all(document.getElementById('fenster').getAnimations().map(a => a.finished.catch(() => 0))).then(() => 1), new Promise(r => setTimeout(r, 2000))])); const m = await rand();   /* gemessen wird, wenn das Fenster steht */
    pruefe(befehl + ': Titel', titel ? m.titel === titel : m.titel.length > 3, m.titel); pruefe(befehl + ': im Bild, nichts quer', m.l >= 0 && m.o >= 0 && m.r >= -1 && m.u >= -1 && m.quer <= 1, JSON.stringify(m)); pruefe(befehl + ': Kreuz groß genug', m.kreuz >= 40, m.kreuz);
    if (klein) pruefe(befehl + ': Blatt von unten', Math.abs(m.u) <= 1 && m.l === 0 && m.o >= T.h * .11, JSON.stringify(m));
    else if (['profile', 'tour', 'josan'].includes(befehl)) { const k = await js(s => document.querySelector(s).getBoundingClientRect().bottom, knopf); pruefe(befehl + ': 8 unter seinem Knopf', Math.abs(m.o - k - 8) <= 1, m.o + ' / ' + k); }
    if (befehl === 'profile') { await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); pruefe('Pfeile laufen durch die Profile', await js(() => document.activeElement === document.querySelectorAll('#fenster .gitter button')[1])); await p.mouse.click(6, klein ? 20 : T.h - 6); await ruhe(); pruefe('Klick daneben schließt', !(await offen())); }
    else if (befehl === 'tour') { await p.click('#fenster .fkopf .rund'); await ruhe(); pruefe('Kreuz schließt', !(await offen())); }
    else { await p.keyboard.press('Escape'); await ruhe(); pruefe(befehl + ': Esc schließt', !(await offen())); }
  }
  /* Suche: tippen, Pfeil, zurück ins Feld, Eingabe öffnet den ersten Treffer */
  await p.click('#werkzeug [data-do="suche"]'); await ruhe(); const h0 = (await rand()).o; await p.keyboard.type('fuhrpark'); await ruhe(200);
  pruefe('Suche: gleich hoch beim Tippen', Math.abs((await rand()).o - h0) <= 1); pruefe('Suche: Überschrift der Gruppe', await js(() => !!document.querySelector('#treffer .grp')));
  await p.keyboard.press('ArrowDown'); pruefe('Suche: Pfeil in die Treffer', await js(() => document.activeElement === document.querySelector('#treffer button'))); await p.keyboard.press('ArrowUp'); pruefe('Suche: zurück ins Feld', await js(() => document.activeElement.id === 'suche'));
  await p.keyboard.press('Enter'); await ruhe(700); pruefe('Suche: Eingabe öffnet den ersten Treffer', !(await offen()) && await js(() => S.haus === 'fuhrpark'), await js(() => S.haus));
  /* Haus: ein Weg mit Stationen, jede trägt Zahl und Namen */
  const R = await js(() => { const l = [...document.querySelectorAll('#raumtabs button')], z = l.map(b => b.getBoundingClientRect()); return { n: l.length, r: HAUS.fuhrpark.r.length, eine: new Set(z.map(q => Math.round(q.top))).size, links: z[0].left, rechts: innerWidth - z[z.length - 1].right, name: l.every(b => /^Raum \d+: /.test(b.getAttribute('aria-label'))), an: l.filter(b => b.getAttribute('aria-current')).length }; });
  pruefe('Räume in einer Reihe, alle da, im Bild', R.n === R.r && R.eine === 1 && R.links >= 0 && R.rechts >= 0 && R.name && R.an === 1, JSON.stringify(R)); await T.tu('raus');
  /* Jeder Raum sagt, was in ihm passiert: Zahl = Liste, seit wann, wer, was sonst, ein Handgriff ; ein Raum ohne Sorgen sagt es in einem Satz */
  const G = await js(async () => {
    const f = [], w = ms => new Promise(r => setTimeout(r, ms)); let u = 0, still = 0, leer = 0;
    for (const h of ['einsatzleitung', 'wochenplan', 'fuhrpark', 'antraege', 'kraftstoff', 'unterkunft', 'signale', 'mitarbeiter', 'berichte', 'finanzen'].filter(x => HAUS[x])) { for (let i = 0; i < HAUS[h].r.length; i++) {
      S.ru = ''; oeffnen(h, i); const n = HAUS[h].r[i][3].length, wo = h + ' ' + i; if (!n) { leer++; const e = document.querySelector('.leerz'); if (!e || e.innerText.trim().length < 8) f.push(wo + ' leer ohne Satz'); continue; }
      const z = [...document.querySelectorAll('.rlz[aria-pressed]')]; if (!z.length) { still++; if (!document.querySelector('.rlgut')) f.push(wo + ' sagt nichts'); continue; }
      if (document.querySelectorAll('.rltu').length !== 1) f.push(wo + ' Handgriff');
      for (const id of z.map(b => b.dataset.do)) { u++; const b = document.querySelector(`.rlz[data-do="${id}"]`), t = b.innerText, k = RAUML.von(h, i).find(q => 'raumU:' + q.id === id); if (!/Dran: \S/.test(t) || !/(seit|heute|am|Frist|vorbei)\b/i.test(t) || /undefined|NaN|\.\./.test(t)) f.push(wo + ' ' + t); b.click(); await w(0); const g = document.querySelectorAll('.stuecke button').length; if (g !== Math.min(60, k.l.length) || +b.querySelector('b').innerText.replace('.', '') !== k.l.length) f.push(wo + ' Zahl ' + b.querySelector('b').innerText + ' Liste ' + g); act(id); }
    } } act('raus'); return { f, u, still, leer };
  });
  pruefe(`Jeder Raum sagt seine Lage (${G.u} Ursachen, ${G.still} ohne Sorgen, ${G.leer} leer)`, G.u > 10 && !G.f.length, G.f.slice(0, 4).join(' | '));
  if (!klein) { await T.tu('haus:wochenplan'); await p.click('#raumtabs button:nth-of-type(3)'); await ruhe(700); const s = await js(() => [document.querySelector('.rlage').getBoundingClientRect().top, document.querySelector('#seite').getBoundingClientRect().bottom]); pruefe('Raum gewählt: seine Lage steht oben in der Tafel', s[0] > 0 && s[0] < 300, s.join(' / ')); await T.tu('raus'); }
  /* Jede Funktion in zwei Klicks */
  await p.click('#werkzeug [data-do="suche"]'); await ruhe(); pruefe('Alles finden beginnt mit den Funktionen', await js(() => { const l = [...document.querySelectorAll('#treffer button')].map(b => b.dataset.do); return ['motoren', 'glocke', 'live', 'profile', 'uebung', 'liste'].every((d, i) => l[i] === d); })); await p.keyboard.press('Escape'); await ruhe();
  /* Ebenen */
  const auf = '#werkzeug [data-do="ebenen"]'; await p.click(auf); await ruhe(); pruefe('Ebenen offen', await eb()); { const m = await rand(); pruefe('Ebenen: im Bild, nichts quer', m.l >= 0 && m.o >= 0 && m.r >= 0 && m.u >= -1 && m.quer <= 1, JSON.stringify(m)); }
  await js(() => { const e = document.querySelector('#ebenen [data-eb="module"]'); e.click(); }); await ruhe(200); pruefe('Ebenen: Schalter wirkt, Menü bleibt offen', await eb() && await js(() => S.eb.module === 1)); await js(() => document.querySelector('#ebenen [data-eb="module"]').click());
  await p.keyboard.press('Escape'); await ruhe(); pruefe('Ebenen: Esc schließt nur das Menü', !(await eb()) && await js(() => S.haus === '')); pruefe('Ebenen: Fokus kehrt zum Knopf zurück', await js(() => (document.activeElement.dataset || {}).do === 'ebenen'));
  await p.click(auf); await ruhe(); await p.mouse.click(klein ? 100 : 300, klein ? 30 : 600); await ruhe(); pruefe('Ebenen: Klick daneben schließt', !(await eb()));
  /* Finger zieht das Blatt zu */
  if (klein) { await T.tu('motoren'); const k = await js(() => { const r = document.querySelector('#fenster .fkopf h2').getBoundingClientRect(); return [r.left + 10, r.top + 8]; }); await p.mouse.move(...k); await p.mouse.down(); await p.mouse.move(k[0], k[1] + 160, { steps: 6 }); await p.mouse.up(); await ruhe(); pruefe('Finger zieht das Blatt zu', !(await offen())); }
  else { await T.tu('menue', 400); const s = await js(() => { const r = document.getElementById('stadt').getBoundingClientRect(); return [r.width, r.height]; }); pruefe('Menü der App auf: Die Stadt bleibt stehen', s[0] > 700 && s[1] > 700, s.join('×')); }
});
