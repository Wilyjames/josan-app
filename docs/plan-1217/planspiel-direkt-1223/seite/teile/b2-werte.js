const G3 = RE.sh.b[2], g3erl = G3.wo.find(q => q[0] === 'erledigt') || ['', 0, 0];
function werte() {
  let m; const lv = S.live ? S.live.i : S.modus === 1 ? S.vf : -1;
  if (lv >= 0 && UNGELESEN.has('verlauf')) m = [['Verlauf', 'nicht gelesen', C.gelb]];
  else if (lv >= 0) m = [['Bestätigt', zugesagt(lv), C.mint, '/ ' + GES + ' Schichten'], ['Einträge', NE ? lv + 1 : 0, C.blau, '/ ' + NE], ['Geändert', ZK.pl[lv], C.gelb]];
  else if (S.modus === 2) { const RW = [['Rechnung', 'läuft …', C.lila]];
    if (S.sim === 0) { const r = RF(), l = opts(), o = l[S.opt] || l[0], gW = typeof NEHMEN !== 'undefined' && NEHMEN.werte ? NEHMEN.werte(S.fall, o, l.indexOf(o)) : null;   /* ist ein Weg übernommen, zählen seine Stunden: zugesagt und gesichert getrennt */
      /* Manche Fälle haben gar keine Stunden (ein Tankbeleg fehlt): Dann steht das da, nicht „nicht gelesen“. */
      m = gW || (!r ? RW : o && o.std == null ? [['Weg', ABC(l.indexOf(o)), C.lila], ['Stunden', 'keine betroffen', C.ink]] : o ? [['Weg', ABC(l.indexOf(o)), C.lila], ['Gerettet', std(o.std), o.std ? C.mint : C.rot], ['Davon sicher', std(o.si), C.ink]] : [['Weg', 'keiner', C.gelb]]); }
    else if (S.sim === 1) { const q = zielSchritte(); m = !q ? RW : [['Ziel', '+' + komma(q.H) + ' Std.', C.lila], ['Möglich', std(q.r), C.mint], ['Davon sicher', stdM(q.k.sicher), C.ink]]; }
    else if (S.sim === 2) { const w = R.woche(), T = w && w.gelesen && typeof NEHMEN !== 'undefined' && NEHMEN.wocheTeil ? NEHMEN.wocheTeil(w) : { ohne: 0 };   /* gedeckt ist nur, was gesichert ist: Angefragtes und Zugesagtes ohne Machbarkeit stehen getrennt */
      m = !w ? RW : !w.gelesen ? [['Woche', 'nicht gelesen', C.gelb]] : [['Gedeckt', stdM(w.lage.d.ged - T.ohne), C.mint, '/ ' + stdM(w.lage.d.gef)], ['Offen', stdM(w.lage.d.off), C.gelb], ...(T.ohne ? [['Nicht gesichert', stdM(T.ohne), C.gelb]] : [])]; }
    else if (S.sim === 3) { const k = KOMB()[S.wert] || KOMB()[0]; m = !R.woche() ? RW : k ? [['Gerettet', std(k.std), C.mint], ['Bleibt offen', std(k.of), C.gelb]] : [['Plan', 'keiner nötig', C.mint]]; }
    else if (S.sim === 4) { if (S.art4) m = [['Schritt', (S.sz + 1) + ' von ' + HALT.s[S.szen][1].length, C.lila], (v => ['Verloren', v == null ? 'nicht gerechnet' : std(v), v == null ? C.soft : v ? C.rot : C.mint])((HALT.s[S.szen][1][S.sz] || [])[2])]; else { const h = R.halt(), p = h && h.gelesen ? h.p[S.schock] || h.p[0] : null; m = !h ? RW : p ? [['Verloren', stdM(p.verl), p.verl ? C.rot : C.mint], ['Betroffen', stdM(p.betr), C.ink]] : [['Hält', 'alles', C.mint]]; } }
    else m = KOSTEN.werte(); }
  else if (S.modus === 3) { const h = RE.m.kommt.k.h[S.hor]; m = [['Zeitraum', h.t, C.gelb], [h.k === '1h' ? 'Sofort nötig' : 'Fristen', h.n, C.ink], ['Überfällig', RE.m.kommt.k.ue, C.rot]]; }
  else if (S.profil !== 'gf' && RE.pr.l[S.profil]) m = RE.pr.l[S.profil].z.slice(0, 3).map(([n, v, r, x]) => [n, v, r ? C.rot : C.ink, r ? r + ' rot' : S.profil === 'mi' && x && /ohne/.test(x) ? x : '']);
  else m = [UNGELESEN.has('sh') ? ['Bestätigt', 'nicht gelesen', C.gelb] : ['Bestätigt', /* je Person, wie der Kopf des Wochenplans, sobald die Daten es sagen */ RE.sh.wo.bestaetigt === undefined ? komma(g3erl[2]) : RE.sh.wo.bestaetigt === null ? 'nicht gelesen' : komma(RE.sh.wo.bestaetigt), C.mint, '/ ' + komma(RE.sh.wo.stunden) + ' Std.'], ['Gefährdet', /* nur, was noch zu retten ist: Eine Schicht, die schon vorbei ist, zählt hier nicht mehr */ (w0 => !w0 ? 'läuft …' : !w0.gelesen || !w0.woche ? 'nicht gelesen' : stdM(w0.woche.filter(s => s.bis > ZUSATZ.kern.jetzt).reduce((n, s) => n + s.off, 0)))(R.basis({ art: 'woche' })), C.rot], ['Baustellen', AKTIV.length, C.ink, '/ ' + BS.length]];
  const d = S.modus === 0 && S.profil !== 'gf' && !S.live ? 'haus:' + (HAUSVON[DEIN()] || ['zwilling'])[0] : 'bahnhoefe'; $('werte').innerHTML = m.map(([n, v, c, e]) => `<button class="wert" data-do="${n === 'Baustellen' ? 'haus:baustelle' : n === 'Gefährdet' ? 'sim2' : d}" title="Antippen zeigt, was dahinter steht"><small>${n}</small><b style="color:${c || ''}">${v}</b>${e ? `<em>${e}</em>` : ''}</button>`).join('');
  { const W = $('werte'), Z = $('werkzeug'); while (W.children.length > 1 && W.offsetLeft + W.offsetWidth > Z.offsetLeft - 4) W.lastElementChild.remove(); }
}
const f3 = v => Math.round(v * 1000) / 1000;
