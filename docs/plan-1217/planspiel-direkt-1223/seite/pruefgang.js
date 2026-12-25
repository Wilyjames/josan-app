/* ---------- PRUEFGANG: zwei Blätter mehr in „Einstellungen auf einer Seite“ (Konzept V2, 10.6 und 14.6; Rezept Zeile R.8; C2-SPERRE) ----------
   Blatt 3 „Ziel im Vergleich“: vier Werte zum selben Ziel. Ziel aus dem Katalog der App ; möglich aus R.woche() und Plan A ; Ausfall aus R.halt() (33 einzelne Ausfälle).
   Blatt 4 „Darf er das?“: die sechs Prüfungen vor einem Handgriff, in der Reihenfolge des Konzepts, mit dem, was gerade gilt, und mit dem, was im Weg steht.
   Quellen: ZUSATZ.einst (r, pult, key.autopilot, netz, auf) über EINST. Nichts wird hier verstellt oder ausgeführt. Was fehlt, heißt „nicht gelesen“. */
if (EINST.da) (() => {
  const E = t => String(t == null ? '' : t).replace(/&amp;/g, '&').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), NG = 'nicht gelesen', Z = () => EINST.Z, st = { dom: '', r: -1, n: 40 }, B = EINSEITE.BLATT;
  /* ---------- Blatt 3 ---------- */
  function vergleich() {
    const w = R.woche(), z = EINST.rid('soll.glied.2'), ziel = z ? EINST.wert(z) : null, hist = z && Z().hkl[z[8]] === 'historie' ? EINST.wert(z) : null; if (!w) return { rechnet: 1, ziel, hist }; if (!w.gelesen) return { ng: w.grund || NG, ziel, hist };
    const soll = w.lage.d.gef, p = m => Math.max(0, Math.min(100, m / soll * 100)), offen = w.lage.d.off, k = KOMB()[0] || null, rest = offen ? (k ? k.of * 60 : offen) : 0, moeg = p(soll - rest), h = R.halt();
    const schlimm = h && h.gelesen ? Math.max(0, ...h.p.map(x => x.verl || 0)) : null;
    return { n: w.lage.d.n, soll, ziel, hist, heute: p(w.lage.d.ged), moeg, rest, ausfall: schlimm == null ? null : p(soll - rest - schlimm), schlimm, geprueft: h && h.gelesen ? h.n : null, knapp: h && h.gelesen ? h.p.filter(x => x.knapp).length : null, haltR: !h };
  }
  const pz = v => komma(Math.floor(v * 10) / 10) + ' %';   /* abgerundet: 99,96 % ist nicht „100 %“ */
  const saeule = (n, v, t, c) => `<div class="pgv" style="--t:${C[c]};--p:${v == null ? 0 : v}%"><span><b>${n}</b><small>${t}</small></span><strong>${v == null ? '–' : pz(v)}</strong><i></i></div>`;
  let warte = 0; const nach = () => { clearTimeout(warte); warte = setTimeout(() => { if ($('fenster').open && EINSEITE.st.tab === 2 && document.querySelector('#fenster .pgw')) EINSEITE.zeig(); }, 900); };
  function zielT() {
    const x = vergleich(); if (x.ng) return `<p>Der Vergleich braucht den Wochenplan. Er ist ${NG}.</p>`; if (x.rechnet || x.haltR) nach(); const re = 'wird gerechnet …';
    return `<p>Ein Ziel, vier Werte: Wie viele der beauftragten Stunden stehen mit Person im Plan?${x.n ? ` Gerechnet für ${zahl(x.n, 'Schicht', 'Schichten')}, zusammen ${stdM(x.soll)}.` : ''}</p>${x.rechnet || x.haltR ? `<p class="kleinp pgw">Ein Teil ${re}</p>` : ''}`
      + saeule('Das Ziel', x.ziel, x.ziel == null ? 'In der App noch nicht festgelegt.' : 'So ist es in der App eingestellt.', 'soft')
      + saeule('Bester Wert, der gehalten wurde', x.hist, x.hist == null ? `Für dieses Ziel ${NG}. Er käme aus einer Auswahl guter Wochen, nicht aus jeder Woche.` : 'Aus einer Auswahl guter Wochen, nicht aus jeder Woche.', 'blau')
      + (x.heute == null ? '' : saeule('Im Plan, heute', x.heute, 'So steht es gerade im Wochenplan.', 'gelb'))
      + saeule('Möglich mit Leuten und Fahrzeugen von jetzt', x.moeg == null ? null : x.moeg, x.moeg == null ? re : x.rest ? `Die Planempfehlung, wenn alle zusagen. ${stdM(x.rest)} bleiben offen.` : 'Die Planempfehlung, wenn alle zusagen. Dann fehlt nichts.', 'mint')
      + saeule('Wenn dann noch jemand ausfällt', x.ausfall == null ? null : x.ausfall, x.ausfall == null ? re : `Der schlimmste von ${x.geprueft} geprüften Ausfällen. ${x.schlimm ? `Er kostet ${stdM(x.schlimm)}.` : `Keiner kostet Stunden${x.knapp ? `, aber ${x.knapp} gehen nur mit einer Zusage, die noch fehlt` : ''}.`}`, 'lila')
      + (x.moeg != null && x.ziel != null ? `<p class="hinw">${ico(x.moeg + 1e-6 < x.ziel ? 'warn' : 'check')}<span>${x.moeg + 1e-6 < x.ziel ? `Auch mit der Planempfehlung fehlen ${pz(x.ziel - Math.floor(x.moeg * 10) / 10 + 1e-6)} bis zum Ziel. Mit den Leuten und Fahrzeugen von jetzt findet der Zwilling keinen besseren Plan.` : 'Das Ziel ist mit den Leuten und Fahrzeugen von jetzt zu schaffen.'}</span></p>` : '')
      + `<div class="paar">${kn('pgSim:3', 'Die Planempfehlung', 'idea', 'neben')}${kn('pgSim:4', 'Ausfallsicherheit', 'shield', 'neben')}</div>`;
  }
  /* ---------- Blatt 4 ---------- */
  const abl = () => Z().r.filter(r => r[1] === 'ablauf'), dom = r => Z().doml[r[20][4]][0], NAME = { verw: 'Verwaltung', plan: 'Planung', terrain: 'Mitarbeiter und Baustelle', res: 'Ressourcen', komm: 'Kommunikation', netz: 'Netz', geld: 'Geld', ln: 'Leistungsnachweise', projekte: 'Projekte', notation: 'Bewertung', lohn: 'Lohn' };
  const EIGEN = new Set(['plan', 'terrain', 'ln', 'geld', 'res', 'verw', 'komm']), BER = { netz: 'ablaeufe', plan: 'planung', terrain: 'terrain', ln: 'leistung', res: 'ressourcen', verw: 'konformitaet', komm: 'kommunikation', geld: 'geld', projekte: 'projekte' };
  const sch = k => { const l = (Z().key || {}).autopilot; if (!Array.isArray(l)) return null; const q = l.find(x => x[0] === k); return q ? q[1] === 'an' || q[1] === 'ein' : null; };
  const kurz = r => r[3].replace(/: wie viel allein\?$/, ''), grund = i => (i >= 0 && Z().grund[i] ? Z().grund[i].replace(/: höchstens Stufe \d.*$/, '').replace(/; (.)/g, (m, a) => '. ' + a.toUpperCase()) : ''), istLex = r => /lexoffice/i.test(r[3]);
  const woher = r => { const x = r[20], b = EINST.rid('selbst.bereich.' + BER[dom(r)]); return Z().hkl[r[8]] === 'leitung' ? 'für diesen Ablauf von der Leitung festgelegt' : b && Z().hkl[b[8]] === 'leitung' ? `vom Bereich ${NAME[dom(r)]}, dort von der Leitung festgelegt` : 'wie überall im Betrieb'; };
  /** Die sechs Prüfungen: [Frage, Antwort, z] z: ok | w (steht im Weg) | s (nicht gelesen) */
  function pruefe(r) {
    const s = EINST.stand(r), d = dom(r), l = Z().pult.schritte[r[0].slice(7)] || [], g = [...new Set(l.map(q => grund(q[2])).filter(Boolean))], h = HAUS[r[18]], haupt = sch('zwilling:autopilot_1214'), eig = EIGEN.has(d) ? sch(`autopilot:${d}_1214`) : null, wt = (((Z().auf || {}).ablauf || []).find(q => q[0] === r[0].slice(7)) || [])[1] || 0;
    if (s.lohn) return { lohn: 1, s, l: [['Handgriff und Regel', 'Lohn: Der Zwilling tut hier nichts, auf keiner Stufe.', 'w']] };
    const zu = haupt === false || eig === false, st0 = zu ? 1 : s.eff;
    return { s, zu, st0, l: [
      ['Handgriff und Regel', istLex(r) ? 'Lexoffice: Vor jedem Senden sieht ein Mensch den Beleg an. Das gilt auf jeder Stufe.' : g.length ? g.map(E).join('. ') + '.' : 'Keine besondere Regel. Es gilt die Stufe.', istLex(r) || s.deckel < 3 ? 'w' : 'ok'],
      ['Wer darf es', `${h ? h.n : NG}. Die App prüft das Recht beim Ausführen noch einmal.`, h ? 'ok' : 's'],
      ['Schalter', `Hauptschalter ${haupt == null ? NG : haupt ? 'an' : 'aus'}. ${EIGEN.has(d) ? `Bereich ${NAME[d]} ${eig == null ? NG : eig ? 'an' : 'aus'}.` : d === 'netz' ? 'Das Netz hängt am Hauptschalter.' : `Bereich ${NAME[d]}: hat eine eigene Einstellung.`}`, zu ? 'w' : haupt == null || (EIGEN.has(d) && eig == null) ? 's' : 'ok'],
      ['Stufe, die wirklich gilt', `Eingestellt: ${Z().stufen[s.soll]} (${woher(r)}). Höchstens erlaubt: ${Z().stufen[s.deckel]}. Es gilt die kleinere.`, s.eff >= 3 && s.kl !== 'aus' ? 'ok' : 'w'],
      ['Ja oder Widerspruch', st0 >= 4 ? `Er wartet ${zahl(Z().netz.einspruchStd, 'Stunde', 'Stunden')}. In dieser Zeit kannst du widersprechen.` : st0 === 3 ? `Er wartet auf dein Ja.${wt ? ` Gerade ${wt === 1 ? 'wartet 1 Auftrag' : `warten ${wt} Aufträge`} aus diesem Ablauf.` : ''}` : 'Nicht nötig: Er führt hier nichts aus.', 'ok'],
      ['Antwort der App', st0 < 3 ? 'Nicht nötig: Es kommt keine.' : `Danach liest er den Stand neu. ${l.some(q => q[4]) ? `Zurücknehmen geht bei ${l.filter(q => q[4]).length} von ${zahl(l.length, 'Schritt', 'Schritten')}.` : 'Zurücknehmen geht hier nicht.'}`, 'ok'],
    ] };
  }
  const ERG = q => (q.lohn ? ['Nie', 'Lohn bleibt bei Menschen.', 'soft'] : q.zu ? ['Er meldet nur', 'Der Schalter ist aus. Er steht vor der Stufe.', 'gelb'] : EINST.KL[q.s.kl].slice(0, 1).concat([EINST.KL[q.s.kl][2], EINST.KL[q.s.kl][1]]));
  function domT() {
    const m = new Map(); abl().forEach(r => { const d = dom(r); if (!m.has(d)) m.set(d, []); m.get(d).push(r); }); const h = sch('zwilling:autopilot_1214');
    return `<p>Bevor der Zwilling etwas tut, prüft er sechs Dinge, immer in dieser Reihenfolge. Wähle einen Bereich, dann einen Ablauf.</p><p class="hinw">${ico(h ? 'check' : 'warn')}<span>Hauptschalter: ${h == null ? NG : h ? 'an' : 'aus. Der Zwilling führt nichts aus'}.</span></p>${[...m].map(([d, l]) => { const e = EIGEN.has(d) ? sch(`autopilot:${d}_1214`) : null, q = l.map(pruefe), a = q.filter(x => !x.lohn && !x.zu && x.s.kl === 'allein').length, j = q.filter(x => !x.lohn && !x.zu && x.s.kl === 'ja').length; return `<button class="fadl" ${d === 'lohn' ? 'disabled' : `data-do="pgD:${d}"`} style="--t:${C[d === 'lohn' ? 'soft' : e === false ? 'gelb' : 'mint']}"><i class="pkt"></i><span><b>${NAME[d] || d}</b><small>${d === 'lohn' ? 'Lohn bleibt geschlossen' : e === false ? 'Schalter aus: Er meldet nur' : `${a} macht er allein, ${j} nach deinem Ja, ${l.length - a - j} meldet er oder schlägt er vor`}</small></span><small class="fadr">${zahl(l.length, 'Ablauf', 'Abläufe')}</small></button>`; }).join('')}`;
  }
  function darfT() {
    const R0 = Z().r; if (st.r >= 0) { const r = R0[st.r], q = pruefe(r), e = ERG(q), F = { ok: 'mint', w: 'gelb', s: 'soft' }; return `<button class="mini" data-do="pgD:${st.dom}">${ico('back')}${NAME[st.dom]}</button><h3 class="emh">${E(kurz(r))}</h3><p class="pge" style="--t:${C[e[2]]}"><b>${e[0]}.</b> ${e[1]}</p><ol class="pgl">${q.l.map(([n, t, z]) => `<li style="--t:${C[F[z]]}"><b>${n}</b><span>${t}</span></li>`).join('')}</ol><div class="paar">${kn('ekz:' + r[0], 'Einstellung öffnen', 'gear', 'neben')}</div>`; }
    if (!st.dom) return domT(); const l = abl().filter(r => dom(r) === st.dom).map(r => [r, pruefe(r)]);
    return `<button class="mini" data-do="einseite:3">${ico('back')}Alle Bereiche</button><h3 class="emh">${NAME[st.dom]}</h3>${l.slice(0, st.n).map(([r, q]) => { const e = ERG(q); return `<button class="fadl" data-do="pgR:${R0.indexOf(r)}" style="--t:${C[e[2]]}"><i class="pkt"></i><span><b>${E(kurz(r))}</b><small>${e[0]}</small></span></button>`; }).join('')}${l.length > st.n ? `<button class="mini" data-do="pgM">${zahl(l.length - st.n, 'weiterer Ablauf', 'weitere Abläufe')} zeigen${ico('next')}</button>` : ''}`;
  }
  B.push(['Vergleich', zielT], ['Darf er das?', darfT]);
  const e0 = ACT.einseite; ACT.einseite = n => { Object.assign(st, { dom: '', r: -1, n: 40 }); e0(n); };
  ACT.pgD = (n, v) => { if (v === 'lohn' || !NAME[v]) return; Object.assign(st, { dom: v, r: -1, n: 40 }); EINSEITE.st.tab = 3; EINSEITE.st.auf = ''; EINSEITE.zeig(); };
  ACT.pgR = n => { const r = Z().r[n]; if (!r || r[1] !== 'ablauf' || dom(r) === 'lohn') return; Object.assign(st, { dom: dom(r), r: n }); EINSEITE.st.tab = 3; EINSEITE.st.auf = ''; EINSEITE.zeig(); };
  ACT.pgM = () => { const y = $('fenster').scrollTop; st.n += 40; EINSEITE.zeig(); $('fenster').scrollTop = y; };
  ACT.pgSim = n => { zuF(); Object.assign(S, { haus: '', nah: 0, einst: '', auto: 0, folgen: 0, live: null, art4: 0, sim: n }); modus(2); if (S.sim !== n) act('sim:' + n); };
  [['Ein Ziel, vier Werte', 'Ziel, früher, möglich, bei Ausfall', 2, 'flag'], ['Darf der Zwilling das?', 'sechs Prüfungen vor jedem Handgriff', 3, 'lock']].forEach(([n, u, i, ic]) => { SUCHL.push([n, u, 'einseite:' + i, ic, C.lila]); SUCHT.push((n + ' ' + u).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')); });
  window.PRUEFGANG = { vergleich, pruefe, abl, dom, sch, istLex };   // für die Probe (abnahme/test-47)
})();
