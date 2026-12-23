const G3 = RE.sh.b[2], g3erl = G3.wo.find(q => q[0] === 'erledigt') || ['', 0, 0];
function werte() {
  let m; const lv = S.live ? S.live.i : S.modus === 1 ? S.vf : -1;
  if (lv >= 0) m = [['Bestätigt', zugesagt(lv) ?? 'nicht gelesen', C.mint, zugesagt(lv) == null ? '' : '/ ' + GES + ' Schichten'], ['Einträge', lv + 1, C.blau, '/ ' + NF], ['Geändert', ZK.pl[lv], C.gelb]];
  else if (S.modus === 2) { const RW = [['Rechnung', 'läuft …', C.lila]];
    if (S.sim === 0) { const r = RF(), l = opts(), o = l[S.opt] || l[0]; m = !r ? RW : o ? [['Weg', ABC(l.indexOf(o)), C.lila], ['Gerettet', std(o.std), o.std ? C.mint : C.rot], ['Davon sicher', std(o.si), C.ink]] : [['Weg', 'keiner', C.gelb]]; }
    else if (S.sim === 1) { const q = zielSchritte(); m = !q ? RW : [['Ziel', '+' + komma(q.H) + ' Std.', C.lila], ['Möglich', std(q.r), C.mint], ['Davon sicher', stdM(q.k.sicher), C.ink]]; }
    else if (S.sim === 2) { const w = R.woche(); m = !w ? RW : !w.gelesen ? [['Woche', 'nicht gelesen', C.gelb]] : [['Gedeckt', stdM(w.lage.d.ged), C.mint, '/ ' + stdM(w.lage.d.gef)], ['Offen', stdM(w.lage.d.off), C.gelb]]; }
    else if (S.sim === 3) { const k = KOMB()[S.wert] || KOMB()[0]; m = !R.woche() ? RW : k ? [['Gerettet', std(k.std), C.mint], ['Bleibt offen', std(k.of), C.gelb]] : [['Plan', 'keiner nötig', C.mint]]; }
    else if (S.sim === 4) { if (S.art4) m = [['Schritt', (S.sz + 1) + ' von ' + HALT.s[S.szen][1].length, C.lila], ['Verloren', std((HALT.s[S.szen][1][S.sz] || [])[2]).replace('nicht gelesen', '0 Std.'), C.rot]]; else { const h = R.halt(), p = h && h.gelesen ? h.p[S.schock] || h.p[0] : null; m = !h ? RW : p ? [['Verloren', stdM(p.verl), p.verl ? C.rot : C.mint], ['Betroffen', stdM(p.betr), C.ink]] : [['Hält', 'alles', C.mint]]; } }
    else m = KOSTEN.werte(); }
  else if (S.modus === 3) { const h = RE.m.kommt.k.h[S.hor]; m = [['Zeitraum', h.t, C.gelb], [h.k === '1h' ? 'Sofort nötig' : 'Fristen', h.n, C.ink], ['Überfällig', RE.m.kommt.k.ue, C.rot]]; }
  else if (S.profil !== 'gf' && RE.pr.l[S.profil]) m = RE.pr.l[S.profil].z.slice(0, 3).map(([n, v, r, x]) => [n, v, r ? C.rot : C.ink, r ? r + ' rot' : S.profil === 'mi' && x && /ohne/.test(x) ? x : '']);
  else m = [['Bestätigt', g3erl[2] == null ? 'nicht gelesen' : komma(g3erl[2]), C.mint, RE.sh.wo.stunden == null ? '' : '/ ' + komma(RE.sh.wo.stunden) + ' Std.'], ['Gefährdet', (w0 => w0 && w0.gelesen ? stdM(w0.lage.v.off) : RE.m.geht.g.st.offen)(R.basis({ art: 'woche' })), C.rot], ['Baustellen', AKTIV.length, C.ink, '/ ' + BS.length]];
  const d = S.modus === 0 && S.profil !== 'gf' && !S.live ? 'haus:' + (HAUSVON[DEIN()] || ['zwilling'])[0] : 'bahnhoefe'; m = m.map(([n, v, c, e]) => (v == null || v === 'nicht gelesen' ? [n, 'nicht gelesen', C.soft, ''] : [n, v, c, e])); $('werte').innerHTML = m.map(([n, v, c, e]) => `<button class="wert" data-do="${n === 'Baustellen' ? 'haus:baustelle' : n === 'Gefährdet' ? 'sim2' : d}" title="Antippen zeigt, was dahinter steht"><small>${n}</small><b style="color:${c || ''}">${v}</b>${e ? `<em>${e}</em>` : ''}</button>`).join('');
  { const W = $('werte'), Z = $('werkzeug'); while (W.children.length > 1 && W.offsetLeft + W.offsetWidth > Z.offsetLeft - 4) W.lastElementChild.remove(); }
}
const f3 = v => Math.round(v * 1000) / 1000;
