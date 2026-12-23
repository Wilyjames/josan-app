// Abnahme 26 · Der Tag im Verlauf: eine Zeile und ein Monat statt eines Knopfs je Tag (Meldung vom 23.12.2026, 13:42: eine Wand aus 55 Knöpfen).
// Erwartet: höchstens 12 Knöpfe zur Wahl des Tags, solange der Monat zu ist ; jeder Tag mit Einträgen ist im Monat wählbar, kein anderer ; Pfeile, Tastatur (Pfeile, Bild, Pos1, Ende, Enter, Esc) ;
//           nichts ragt über den Rand, kein Text ist abgeschnitten, jeder Knopf ist mit dem Finger zu treffen ; die Zeile „Fassung …“ steht im Blatt des Knopfs ⓘ und nicht mehr auf dem Schirm.
import { probe } from './lib.mjs';
const gut = await probe('test-26-tage', process.argv[2], async (T) => {
  const P = T.pruefe, taste = async (k) => { await T.p.keyboard.press(k); await T.p.waitForTimeout(120); };
  P('Unten auf dem Schirm steht keine Zeile mit der Fassung', await T.js(() => { document.documentElement.classList.remove('beweis'); const e = document.getElementById('fassung'); return !!e && !e.getClientRects().length && /V2 · /.test(e.textContent); }));
  await T.js(() => { S.ruhig = true; act('modus:1'); }); await T.p.waitForTimeout(400);
  const n = await T.js(() => ({ tage: TAGL.length, wahl: document.querySelectorAll('#tafelR .vtag button').length, alt: document.querySelectorAll('.vtage').length, text: document.querySelector('.vtn').innerText.replace(/\s+/g, ' ') }));
  P('Statt eines Knopfs je Tag steht da eine Zeile', !n.alt && n.wahl === 4, `${n.tage} Tage, ${n.wahl} Knöpfe: „${n.text}“`); P('Der gewählte Tag steht in Worten da', /^(Heute|Gestern|Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag) /.test(n.text) && /\d\d\.\d\d\.\d{4}$/.test(n.text), n.text);
  await T.bild('zeile');
  const rand = () => T.js(() => { const s = document.getElementById('seite'), R = s.getBoundingClientRect(), l = []; for (const e of s.querySelectorAll('.vtag *,.vkt2 *,.vgtun *')) { const u = e.getBoundingClientRect(); if (u.width && (u.right > R.right + 1 || u.left < R.left - 1)) l.push('Rand ' + (e.dataset.do || e.className)); } for (const e of s.querySelectorAll('.vtag button,.vkt2 button,.vgtun button,.vtn span')) { if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth) l.push('abgeschnitten ' + (e.dataset.do || e.textContent)); } const klein = innerWidth <= 950 ? [...s.querySelectorAll('.vtag button,.vkt2 button,.vgtun button')].filter(e => { const u = e.getBoundingClientRect(); return u.height < 43.5 || u.width < 41; }).map(e => 'klein ' + e.dataset.do) : []; return [...new Set([...l, ...klein])].slice(0, 6); });
  { const r = await rand(); P('Zu: nichts ragt über den Rand, nichts ist abgeschnitten', !r.length, r.join(', ')); }
  await T.tu('kal'); const m = await T.js(() => { const k = document.getElementById('vkal'); return k ? { titel: k.querySelector('.vkk b').textContent, tage: k.querySelectorAll('.vkg button').length, leer: k.querySelectorAll('.vkl').length, an: (k.querySelector('.vkg .an') || {}).textContent, wort: [...k.querySelectorAll('.vkf button')].map(b => b.textContent), soll: TAGWAHL.plan().iso.filter(t => t.startsWith((TAGWAHL.plan().iso[S.tag]).slice(0, 7))).length, heute: +TAGWAHL.plan().iso[S.tag].slice(8), mt: new Date(Date.UTC(+TAGWAHL.plan().iso[S.tag].slice(0, 4), +TAGWAHL.plan().iso[S.tag].slice(5, 7), 0)).getUTCDate() } : null; });
  P('Der Monat geht unter der Zeile auf', !!m, m ? m.titel : ''); P('Wählbar ist jeder Tag mit Einträgen, die anderen sind aus', !!m && m.tage === m.soll && m.tage + m.leer === m.mt, m ? `${m.tage} von ${m.mt} Tagen` : ''); P('Der gewählte Tag ist voll', !!m && +m.an === m.heute, m ? m.an : ''); P('Darunter stehen „Heute“ und „Letzte 24 Stunden“', !!m && /Heute|Neuester Tag/.test(m.wort[0]) && m.wort.includes('Letzte 24 Stunden'), m ? m.wort.join(' · ') : '');
  { const r = await rand(); P('Offen: nichts ragt über den Rand, nichts ist abgeschnitten', !r.length, r.join(', ')); } await T.bild('monat');
  /* jeder Tag aller Monate ist erreichbar */
  const alle = await T.js(() => { const da = new Set(), sehen = () => document.querySelectorAll('.vkg button').forEach(b => da.add(b.dataset.t)); sehen(); for (let i = 0; i < 24; i++) { const b = document.querySelector('[data-do="kalm:-1"]'); if (b.disabled) break; act('kalm:-1'); sehen(); } return { da: da.size, soll: TAGL.length }; });
  P('Über die Monate ist jeder Tag des Verlaufs erreichbar', alle.da === alle.soll, `${alle.da} von ${alle.soll}`);
  /* wählen: der Monat schließt sich, die Liste gehört zu diesem Tag */
  const w = await T.js(() => { const b = document.querySelector('.vkg button'), t = b.dataset.t; b.click(); return { t, iso: TAGWAHL.plan().iso[S.tag], zu: !document.getElementById('vkal'), text: document.querySelector('.vtn').innerText.replace(/\s+/g, ' '), verl: S.verl }; });
  P('Ein Tipp auf einen Tag wählt ihn, und der Monat schließt sich', w.t === w.iso && w.zu && !w.verl && w.text.endsWith(w.t.split('-').reverse().join('.')), w.text);
  /* die beiden Pfeile */
  const pf = await T.js(() => { act('tag:' + (TAGL.length - 1)); const zu = document.querySelector('[data-do="tagw"]').disabled, a = S.tag; act('tagz'); const b = S.tag; act('tagw'); const c = S.tag; act('tag:0'); return { zu, a, b, c, erster: document.querySelector('[data-do="tagz"]').disabled }; });
  P('Die Pfeile gehen einen Tag zurück und vor, am Ende sind sie aus', pf.zu && pf.b === Math.max(0, pf.a - 1) && pf.c === pf.a && pf.erster, JSON.stringify(pf));
  /* 24 Stunden */
  const v = await T.js(() => { act('kal'); act('verl:1'); return { t: document.querySelector('.vtn').innerText.trim(), zu: !document.getElementById('vkal'), verl: S.verl, vor: document.querySelector('[data-do="tagw"]').disabled }; });
  P('„Letzte 24 Stunden“ gilt und steht in der Zeile', v.t === 'Letzte 24 Stunden' && v.zu && v.verl === 1 && v.vor, v.t); { const r = await rand(); P('24 Stunden: nichts ist abgeschnitten', !r.length, r.join(', ')); }
  if (!T.klein) {
    /* Tastatur */
    await T.js(() => { act('tag:' + (TAGL.length - 1)); document.querySelector('.vtk').focus(); }); await taste('Enter');
    const f = () => T.js(() => { const a = document.activeElement; return { t: a && a.dataset ? a.dataset.t || a.dataset.do || '' : '', auf: !!document.getElementById('vkal'), i: a && a.dataset && a.dataset.t ? TAGWAHL.plan().iso.indexOf(a.dataset.t) : -1 }; });
    const a = await f(); P('Enter öffnet den Monat, der gewählte Tag hat den Fokus', a.auf && a.i === await T.js(() => TAGL.length - 1), a.t);
    await taste('ArrowLeft'); const b = await f(); P('Pfeil links: der Tag davor, an dem etwas steht', b.i === a.i - 1, b.t);
    await taste('ArrowUp'); const c = await f(); P('Pfeil hoch: eine Woche zurück', c.i < b.i && c.i >= 0, `${b.t} → ${c.t}`);
    await taste('ArrowDown'); await taste('ArrowRight'); const d = await f(); P('Pfeil runter und rechts gehen vor', d.i > c.i, d.t);
    await taste('Home'); const e = await f(); await taste('End'); const g = await f(); P('Pos1 und Ende: erster und letzter Tag des Monats', e.i <= g.i && e.t.slice(0, 7) === g.t.slice(0, 7), `${e.t} bis ${g.t}`);
    await taste('PageUp'); const h = await f(); P('Bild auf: ein Monat zurück', h.i <= g.i && h.auf, h.t);
    await taste('Enter'); const j = await T.js(() => ({ iso: TAGWAHL.plan().iso[S.tag], zu: !document.getElementById('vkal'), f: (document.activeElement.dataset || {}).do || '' })); P('Enter wählt den Tag, der Fokus steht wieder auf dem Kalenderknopf', j.iso === h.t && j.zu && j.f === 'kal', JSON.stringify(j));
    await taste('Enter'); await taste('Escape'); const k = await T.js(() => ({ zu: !document.getElementById('vkal'), f: (document.activeElement.dataset || {}).do || '', modus: S.modus })); P('Esc schließt nur den Monat', k.zu && k.f === 'kal' && k.modus === 1, JSON.stringify(k));
  }
  /* ein Druck auf Esc ohne Fokus, und wer den Verlauf verlässt, findet den Monat zu */
  const z = await T.js(() => { act('kal'); act('modus:0'); act('modus:1'); return !document.getElementById('vkal'); }); P('Wer weggeht und wiederkommt, findet den Monat zu', z);
  /* die Fassung steht im Blatt des Knopfs ⓘ */
  await T.tu('legende'); P('Die Fassung steht im Blatt des Knopfs ⓘ', await T.js(() => { const e = document.querySelector('#fenster .fassz'); return !!e && e.getClientRects().length > 0 && /^Fassung V2 · \d\d\.\d\d\.\d{4}.*(Stand|Kopie vom) \d\d\.\d\d\.\d{4}, \d\d:\d\d Uhr$/.test(e.textContent); }), await T.js(() => (document.querySelector('#fenster .fassz') || {}).textContent || ''));
});
process.exit(gut ? 0 : 1);
