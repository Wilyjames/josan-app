/* ---------- ACHSE: ein Weg vom Unternehmen bis zum einzelnen Schritt (Rezept vom 22.12., Zeile 4.5; C2-SPERRE) ----------
   Unternehmen → Abteilung → Funktion → Ablauf → Schritt → Aufgabe und Signal. Immer dasselbe Fenster: Antippen geht hinein, der Pfad oben geht zurück.
   Quellen: RE.pr.l (Abteilungen = Profile der App), RE.pr.fu (Funktionen), RE.ab.k (Abläufe mit Schritten), RE.si.l (Signale), EMPF.da() (Aufgaben).
   Die App ordnet einen Ablauf der Abteilung zu, nicht der einzelnen Funktion: Das steht dort, wo es zählt. Lohn wird genannt, nie geöffnet. */
const ACHSE = (() => {
  const L = x => (Array.isArray(x) ? x : []), NG = 'nicht gelesen', MAX = 40, K = () => L((RE.ab || {}).k), F = () => L((RE.pr || {}).fu), P = c => ((RE.pr || {}).l || {})[c] || {}, OH = 'Keiner Abteilung zugeordnet', wer = c => (c === 'oh' ? OH : PN[c] || 'Der Zwilling'), abtF = f => (f[1] === 'zw' ? 'oh' : f[1]);   /* „zw“ heißt bei einer Funktion: Die App kennt für sie kein Profil. Menschen tragen sie, nicht der Zwilling */
  const st = { c: '', f: -1, a: -1, s: -1, n: MAX };
  const zu = q => !!q[6] || q[2].some(x => x[1] === 'lo') && q[2].every(x => x[1] === 'lo');
  let merk = null, von = null; const abl = () => { if (merk && von === K()) return merk; von = K(); const m = new Map(); K().forEach((q, i) => new Set(q[2].map(x => x[1])).forEach(c => { if (!m.has(c)) m.set(c, []); m.get(c).push(i); })); return (merk = m); };
  const abteilungen = () => { const c = [...Object.keys((RE.pr || {}).l || {}), 'oh', 'zw']; return c.map(x => ({ c: x, n: wer(x), fu: F().map((f, i) => [f, i]).filter(q => abtF(q[0]) === x), ab: (abl().get(x) || []).length })).filter(x => x.fu.length || x.ab).sort((a, b) => (a.c === 'oh') - (b.c === 'oh') || b.fu.length - a.fu.length || b.ab - a.ab); };
  /** Signale, die genau diesen Ablauf starten: über seinen Namen */
  const signale = a => { const n = (K()[a] || [])[0]; return L((RE.si || {}).l).filter(q => q[7] && q[7][1] === n); };
  /** Gibt es zu diesem Schritt eine Aufgabe mit demselben Namen? */
  const aufgabe = (n, c) => (typeof EMPF === 'undefined' ? null : EMPF.da().find(x => x.art === 2 && x.n === n && x.w.some(y => y[0] === c)) || null);
  const signalNach = a => L((RE.ab || {}).f).filter(q => q[0] === a);
  const zeile = (tu, t, u, r, z) => `<button class="fadl" ${tu ? `data-do="${tu}"` : 'disabled'} style="--t:${C[z] || C.blau}"><i class="pkt"></i><span><b>${t}</b>${u ? `<small>${u}</small>` : ''}</span>${r ? `<small class="fadr">${r}</small>` : ''}</button>`;
  const EBENE = ['Unternehmen', 'Abteilung', 'Funktion', 'Ablauf', 'Schritt'];
  const tiefe = () => (st.s >= 0 ? 4 : st.a >= 0 ? 3 : st.f >= 0 ? 2 : st.c ? 1 : 0);
  function pfad() {
    const q = K()[st.a], l = [['Unternehmen', 'achse:0']]; if (st.c) l.push([wer(st.c), 'achsZ:1']); if (st.f >= 0) l.push([F()[st.f][0], 'achsZ:2']); if (st.a >= 0) l.push([q[0], 'achsZ:3']); if (st.s >= 0) l.push([`Schritt ${st.s + 1}`, 'achsZ:4']);
    return `<div class="achsp" role="navigation" aria-label="Wo du bist">${l.map(([n, d], i) => (i === l.length - 1 ? `<b aria-current="page">${n}</b>` : `<button data-do="${d}">${n}</button>`)).join(`<i aria-hidden="true">${ico('next')}</i>`)}</div>`;
  }
  const grenze = l => (l.length > st.n ? `<button class="mini" data-do="achsM">${zahl(l.length - st.n, 'weiterer Ablauf', 'weitere Abläufe')} zeigen${ico('next')}</button>` : '');
  function ablListe(c) {
    const l = abl().get(c) || [], B = new Map(L(RE.ab.be)); if (!l.length) return `<p>${c === 'oh' ? 'Die App ordnet diesen Funktionen keinen Ablauf zu, weil sie kein eigenes Profil haben.' : 'In der App gibt es dazu keinen Ablauf.'}</p>`; const o = [...l].sort((x, y) => K()[x][1] < K()[y][1] ? -1 : K()[x][1] > K()[y][1] ? 1 : x - y); let g = '';
    return `<h3 class="grp">${zahl(l.length, 'Ablauf', 'Abläufe')}</h3>${o.slice(0, st.n).map(i => { const q = K()[i], b = q[1] !== g ? `<h4 class="achsb">${B.get(g = q[1]) || g}</h4>` : '', e = q[2].filter(x => x[1] === c).length; return b + zeile(zu(q) ? '' : 'achsA:' + i, q[0], zu(q) ? 'Lohn bleibt geschlossen' : `${zahl(q[2].length, 'Schritt', 'Schritte')}, ${e === q[2].length ? 'alle hier' : `${e} davon hier`}`, '', zu(q) ? 'soft' : 'blau'); }).join('')}${grenze(o)}`;
  }
  function innen() {
    const t = tiefe();
    if (!t) { const l = abteilungen(); return l.length ? `<p>${zahl(F().length, 'Funktion', 'Funktionen')} und ${zahl(K().length, 'Ablauf', 'Abläufe')}. Tippe eine Abteilung an und geh Stufe für Stufe hinein, bis zum einzelnen Schritt.</p>${l.map(x => zeile(x.c === 'lo' ? '' : 'achsC:' + x.c, x.n, x.fu.map(q => q[0][0]).join(', ') || (x.c === 'zw' ? 'macht diese Schritte selbst' : 'keine eigene Funktion im Vertretungsplan'), x.c === 'lo' ? 'bleibt geschlossen' : x.ab ? zahl(x.ab, 'Ablauf', 'Abläufe') : 'kein Ablauf', x.c === 'lo' || x.c === 'oh' ? 'soft' : 'mint')).join('')}` : `<p>Der Aufbau des Betriebs ist ${NG}.</p>`; }
    if (t === 1) { const x = abteilungen().find(q => q.c === st.c), tr = L(P(st.c).tr); const vl = (verlorenWo(st.c) || [])[0]; return `${vl ? `<div class="kv"><span><small>Verloren</small><b>${komma(vl[2])} Std.</b></span></div><p class="kleinp">${verlorenTeile(vl[3], 6)}</p>${HAUSVON[oid(st.c)] ? `<div class="paar">${kn('haus:' + HAUSVON[oid(st.c)][0], 'Offene Fälle lösen', 'arrow')}</div>` : ''}` : ''}${tr.length ? `<p>${tr.length === 1 ? 'Das macht' : 'Das machen'}: ${tr.join(', ')}</p>` : ''}${x.fu.length ? `<h3 class="grp">${zahl(x.fu.length, 'Funktion', 'Funktionen')}</h3>${x.fu.map(([f, i]) => zeile('achsF:' + i, f[0], f[4] === 'Träger ist da' ? 'Jemand ist da' : f[4], '', f[4] === 'Träger ist da' ? 'mint' : 'gelb')).join('')}` : ''}${ablListe(st.c)}`; }
    if (t === 2) { const f = F()[st.f], n = F().filter(q => abtF(q) === st.c).length; return `<p>${f[4] === 'Träger ist da' ? 'Jemand ist da' : f[4]}. ${zahl(f[2], 'Person trägt', 'Personen tragen')} diese Funktion, ${f[3] ? zahl(f[3], 'Person kann', 'Personen können') + ' einspringen' : 'niemand ist als Vertretung eingetragen'}.</p>${n > 1 && st.c !== 'oh' ? `<p class="kleinp">Die App ordnet Abläufe der Abteilung zu, nicht der einzelnen Funktion. Diese Liste gilt für alle ${n} Funktionen von ${wer(st.c)}.</p>` : ''}${ablListe(st.c)}`; }
    const q = K()[st.a];
    if (t === 3) { const s = signale(st.a), w = q[3].filter(i => K()[i]), nach = signalNach(st.a); return `${s.length ? `<h3 class="grp">Das startet ihn</h3>${s.map(x => zeile('', x[0], x[1], `${x[8]} offen`, x[8] ? 'gelb' : 'mint')).join('')}` : '<p>Kein Signal der App startet diesen Ablauf von selbst.</p>'}<h3 class="grp">${zahl(q[2].length, 'Schritt', 'Schritte')}</h3>${q[2].map(([n, c], i) => zeile(c === 'lo' ? '' : 'achsS:' + i, `${i + 1}. ${c === 'lo' ? 'Ein Schritt im Lohn' : n}`, c === 'lo' ? 'Lohn bleibt geschlossen' : wer(c), '', c === st.c ? 'mint' : 'blau')).join('')}${w.length ? `<h3 class="grp">Danach</h3>${w.map(i => zeile(zu(K()[i]) ? '' : 'achsA:' + i, K()[i][0], (nach.find(x => x[1] === i) || [])[2] ? 'Signal: ' + nach.find(x => x[1] === i)[2] : '', '', 'lila')).join('')}` : ''}<div class="paar">${kn('achsSp', 'Ablauf durchspielen', 'play')}</div>`; }
    const [n, c] = q[2][st.s], g = aufgabe(n, c), tr = L(P(c).tr), s = signale(st.a), nach = st.s === q[2].length - 1 ? signalNach(st.a) : [];
    return `<h3 class="emh">${n}</h3><div class="kv"><span><small>Dran</small><b>${wer(c)}</b></span>${tr.length ? `<span><small>Heute</small><b>${tr.join(', ')}</b></span>` : ''}</div><h3 class="grp">Aufgabe</h3>${zeile('', g ? g.n : n, g ? `Steht als Aufgabe im Katalog, im Fenster ${g.g}` : 'Der Schritt ist selbst die Aufgabe. Im Katalog hat er keinen eigenen Namen.', '', 'mint')}<h3 class="grp">Signal</h3>${st.s === 0 && s.length ? s.map(x => zeile('', x[0], `Startet diesen Schritt. ${x[1]}`, `${x[8]} offen`, x[8] ? 'gelb' : 'mint')).join('') : nach.length ? nach.map(x => zeile(K()[x[1]] && !zu(K()[x[1]]) ? 'achsA:' + x[1] : '', x[2], `Startet danach: ${(K()[x[1]] || [''])[0]}`, '', 'lila')).join('') : `<p>${st.s ? 'Der Schritt beginnt, wenn der davor erledigt ist.' : 'Kein Signal der App startet diesen Schritt von selbst.'}</p>`}<div class="paar">${st.s ? kn('achsS:' + (st.s - 1), 'Schritt davor', 'prev', 'neben') : ''}${st.s < q[2].length - 1 && q[2][st.s + 1][1] !== 'lo' ? kn('achsS:' + (st.s + 1), 'Nächster Schritt', 'next', 'neben') : ''}</div>`;
  }
  const zeig = (rein = 1) => { const t = tiefe(); fenster('Vom Unternehmen zum Schritt', `<div class="emkopf achsk">${pfad()}<small>Stufe ${t + 1} von 5: ${EBENE[t]}</small></div><div class="achsi ${rein ? 'rein' : 'raus'}">${innen()}</div>`, 'empf'); $('fenster').scrollTop = 0; };
  const setz = (o, r) => { Object.assign(st, { n: MAX }, o); zeig(r); };
  Object.assign(ACT, {
    achse: () => setz({ c: '', f: -1, a: -1, s: -1 }, st.c ? 0 : 1),
    achsC: (n, v) => { if (v !== 'lo' && abteilungen().some(x => x.c === v)) setz({ c: v, f: -1, a: -1, s: -1 }); },
    achsF: n => { const f = F()[n]; if (f && f[1] !== 'lo') setz({ c: abtF(f), f: n, a: -1, s: -1 }); },
    /* ein Ablauf einer anderen Abteilung: Der Pfad zeigt dann die Abteilung seines ersten Schritts */
    achsA: n => { const q = K()[n]; if (!q || zu(q)) return; const hier = q[2].some(x => x[1] === st.c), c = hier ? st.c : (q[2].find(x => x[1] !== 'lo') || ['', 'zw'])[1]; setz({ c, f: hier ? st.f : -1, a: n, s: -1 }); },
    achsS: n => { const q = K()[st.a]; if (q && q[2][n] && q[2][n][1] !== 'lo') setz({ s: n }, n > st.s); },
    achsZ: n => setz({ s: n < 4 ? -1 : st.s, a: n < 3 ? -1 : st.a, f: n < 2 ? -1 : st.f }, 0),
    achsM: () => { const f = $('fenster'), y = f.scrollTop; st.n += MAX; zeig(); f.scrollTop = y; },
    achsSp: () => { const a = st.a; zuF(); act('ablW:' + a); },
  });
  SUCHL.push(['Vom Unternehmen zum Schritt', 'Abteilung, Funktion, Ablauf, Schritt, Signal', 'achse:0', 'city', C.blau]); SUCHT.push('vom unternehmen zum schritt abteilung funktion ablauf schritt aufgabe signal aufbau organisation');
  LEGX.push(() => `<div class="dinge ohne"><button data-do="achse:0">${ico('city')}<b class="gtext">Vom Unternehmen zum Schritt</b></button></div>`);
  return { abteilungen, abl, signale, aufgabe, st, zu };
})();
window.ACHSE = ACHSE;   // für die Probe (abnahme/test-45)
