/* ---------- Einen Ablauf durchspielen (Zeile 28, L9) ----------
   Jeder Ablauf hat „Durchspielen“: Schritt für Schritt von Haus zu Haus, mit dem, der dran ist, und am Ende mit allem, was danach startet.
   Es ist eine Tour wie die anderen (teile/c5-tour.js): dieselben Straßen, dieselbe Kamera, dieselbe Leiste, Pause, Weiter und Beenden. Beenden gibt deine Ansicht zurück.
   Drei Sorten: ein Ablauf aus dem Katalog, ein Ablauf über mehrere Personen (mit Fristen), ein laufender Vorgang (mit dem echten Stand jedes Schritts).
   Gezeigt wird nur, was in den Daten steht. Nichts wird gestartet, gespeichert oder gesendet. Lohn wird nie gespielt. */
const ABLSPIEL = (() => {
  const FARBE = { fertig: C.mint, jetzt: C.gelb, offen: C.blau }, WORT = { fertig: 'schon erledigt', jetzt: 'jetzt dran', offen: 'kommt noch' };
  const hausVon = c => { const l = HAUSVON[oid(c)] || []; return l.find(h => HAUS[h]) || (HAUS.zwilling ? 'zwilling' : ''); }, ortVon = h => O[(HAUS[h] || {}).o] || O['zw.tuerme'];
  const mod = d => MODO.indexOf(d), lauf = d => LAUF30.indexOf(d), leute = c => (((RE.pr || {}).l || {})[c] || {}).tr || [], vertr = c => (((RE.pr || {}).l || {})[c] || {}).vt || '';
  let WAHL = -1;
  /* die Schritte in einer Form: { t Titel, c Profil, frist, ende, stufe, stand } */
  function lies(d) {
    const o = OBJ[d]; if (!o || !AB) return null; let i;
    if (o.ab != null) { const q = AB.k[o.ab]; if (!q || q[6] || !q[2].length) return null; return { n: q[0], art: 'Ablauf aus der Liste der App', s: q[2].map(([t, c, m]) => ({ t, c, m })), folgt: q[3].filter(k => AB.k[k]), vor: AB.f.filter(x => x[1] === o.ab).map(x => x[0]), i: o.ab }; }
    if ((i = mod(d)) >= 0) { const q = AB.m[i]; return q[3].length ? { n: q[0], art: 'Ablauf über mehrere Personen', s: q[3].map(([t, c, frist, ende, stufe]) => ({ t, c, frist, ende, stufe })), folgt: null } : null; }
    if ((i = lauf(d)) >= 0) { const q = AB.l[i]; return q[7].length ? { n: o.n, art: 'Läuft gerade', s: q[7].map(([t, c, stand, frist]) => ({ t, c, stand, frist })), folgt: null, dran: q[6] } : null; }
    return null;
  }
  const geht = d => !!lies(d), wer = (c, m) => PN[m] || PN[c] || 'Der Zwilling', lohn = s => s.c === 'lo';
  const signal = (a, b) => (AB.f.find(x => x[0] === a && x[1] === b) || [])[2] || '';
  const erster = k => { const s = AB.k[k][2][0]; return AB.k[k][6] ? 'lo' : s ? s[1] : 'zw'; };
  /* was an einem Halt unter dem Satz steht */
  const mehr = (A, k) => () => {
    const s = A.s[k], n = A.s[k + 1], m = s.m || s.c, p = leute(m), v = vertr(m), hz = !lohn(s) && PN[m] ? hausVon(m) : '', zu = hz === 'zwilling' ? '' : hz, kv = [['Das macht', lohn(s) ? 'Lohnbuchhaltung' : wer(s.c, s.m)], ['Frist', s.frist], ['Stand', s.stand ? WORT[s.stand] || s.stand : ''], ['Der Zwilling', s.stufe]].filter(q => q[1]);
    return `<div class="kv">${kv.map(([a, b]) => `<span><small>${a}</small><b>${b}</b></span>`).join('')}</div>${lohn(s) ? '<p>Lohn bleibt geschlossen. Dieser Schritt wird genannt, aber nicht gespielt.</p>' : p.length ? `<p class="dranz">${ico('user')}${p.length === 1 ? 'Das macht' : 'Das machen'}: <b>${p.join(', ')}</b></p>${v ? `<p class="kleinp">${v}</p>` : ''}` : ''}${A.dran && s.stand === 'jetzt' ? `<p>${A.dran}</p>` : ''}${s.ende ? `<p class="kleinp">Fertig, wenn: ${s.ende}.</p>` : ''}<p class="kleinp">${n ? 'Danach: ' + (lohn(n) ? 'ein Schritt im Lohn' : n.t + ' (' + wer(n.c, n.m) + ')') : 'Das war der letzte Schritt.'}</p>${zu ? `<button class="mini" data-do="ablZ:${zu}">${PN[m]} öffnen</button>` : ''}`;
  };
  TOUREN.ablauf = () => {
    const A = lies(WAHL); if (!A) return null; Object.assign(S, { modus: 0, live: null, folgen: 0, auto: 0, einst: '', haus: '', nah: 0, merk: null, bezug: null });
    const l = []; let z = .4, von = null; const weg = (a, b) => (a && b && a.id !== b.id ? Wege.route(a, b) : null), dauer = r => (r ? Math.max(1.1, Math.min(3.2, r.ges / 420)) : .6);
    /* er kommt vom letzten Haus des Ablaufs, der ihn auslöst, wenn es genau einen gibt */
    if (A.vor && A.vor.length === 1 && !AB.k[A.vor[0]][6]) { const s = AB.k[A.vor[0]][2].slice(-1)[0]; if (s) von = ortVon(hausVon(s[1])); }
    A.s.forEach((s, k) => {
      const h = hausVon(s.c), o = lohn(s) ? O['prof.lohn'] || ortVon(h) : ortVon(h), r = weg(von, o), d = dauer(r);
      l.push({ z: z + d, h: lohn(s) ? '' : h, t: lohn(s) ? 'Ein Schritt im Lohn' : s.t, s: `Schritt ${k + 1} von ${A.s.length} · ${lohn(s) ? 'Lohnbuchhaltung' : wer(s.c, s.m)}`, k, c: FARBE[s.stand] || C.mint, fig: s.c === 'zw' ? 'hand' : 'mensch', r, von: von ? von.id : o.id, nach: o.id, t0: z, t1: z + d, mehr: mehr(A, k) }); z += d; von = o;
    });
    const F0 = A.folgt || [], ziele = [...new Map(F0.map(k => [erster(k) === 'lo' ? 'prof.lohn' : ortVon(hausVon(erster(k))).id, k])).keys()].filter(q => O[q] && q !== von.id), d = ziele.length ? 2.8 : .6;
    l.push({ z: z + d, h: '', t: F0.length ? zahl(F0.length, 'Ablauf startet danach', 'Abläufe starten danach') : A.folgt ? 'Danach startet nichts' : 'Der Ablauf ist zu Ende', s: '', k: -1, wartet: 1, c: C.lila, nach: von.id, faecher: ziele.map(q => ({ von: von.id, nach: q, r: Wege.route(von, O[q]), fig: 'brief', c: C.lila, a: 'm', t0: z, t1: z + d })) }); z += d;
    return { n: A.n, kurz: 'Ablauf', l, z0: 0, ze: z + .5, rund: 1, A, wahl: WAHL, uz: () => TR.z, tafel,
      sz() { const x = TR.l[Math.min(TR.i, TR.l.length - 1)], w = x.faecher || (x.r ? [{ von: x.von, nach: x.nach, r: x.r, fig: x.fig, c: x.c, a: 'm', t0: x.t0, t1: x.t1 }] : []); return { o: x.nach, c: x.c, k: '0', b: {}, rund: 1, org: '', w }; },
      zeit(z2, neu) { if (neu) return true; stellen(); return false; } };
  };
  /* rechte Tafel: unterwegs und am letzten Halt */
  function tafel() {
    const T = TR, A = T.A, n = A.s.length, x = T.l[Math.min(T.i, T.l.length - 1)], ende = x.k < 0 || T.fertig, F1 = A.folgt || [];
    const folge = !ende ? '' : F1.length ? `<h3>Was danach startet</h3><div class="absp-f">${F1.map(k => { const q = AB.k[k], sg = signal(A.i, k), zu = q[6] || !q[2].length; return `<button ${zu ? 'disabled' : `data-do="ablW:${k}"`}>${ico(zu ? 'lock' : 'play')}<span>${q[0]}<small>${q[6] ? 'Lohn bleibt geschlossen' : (sg ? 'Signal: ' + sg + ' · ' : '') + zahl(q[2].length, 'Schritt', 'Schritte') + ', zuerst ' + wer(erster(k))}</small></span></button>`; }).join('')}</div>` : `<p>${A.folgt ? 'Danach startet kein weiterer Ablauf.' : 'Was danach startet, steht hier nicht in den Daten.'}</p>`;
    return teil(`<div class="split">${chip(A.art, C.lila)}<small>${ende ? 'Ende' : `Schritt ${x.k + 1} von ${n}`}</small></div><h2>${A.n}</h2><p>${ende ? 'Alle Schritte sind gezeigt.' : `${x.t}. Das macht: ${lohn(A.s[x.k]) ? 'Lohnbuchhaltung' : wer(A.s[x.k].c, A.s[x.k].m)}.`}</p><p class="kleinp">Nur gezeigt. Es wird nichts gestartet und nichts gespeichert.</p>`)
      + (folge ? teil(folge, 'eng') : '') + teil('<h3 style="margin-bottom:8px">Die Schritte</h3><div class="rundl">' + A.s.map((s, k) => `<button class="${T.i > k ? 'war' : T.i === k ? 'an' : ''}" data-do="ablH:${k}"><span class="nrb">${k + 1}</span><span>${lohn(s) ? 'Ein Schritt im Lohn' : s.t}<small>${[lohn(s) ? 'Lohnbuchhaltung' : wer(s.c, s.m), s.frist && 'Frist ' + s.frist, s.stand && (WORT[s.stand] || s.stand)].filter(Boolean).join(' · ')}</small></span>${T.i > k ? ico('check') : ''}</button>`).join('') + '</div>', 'eng')
      + `<div class="tun">${ende ? kn('tourEnde', 'Fertig', 'check') + `<div class="paar">${kn('tourZur', 'Einen Schritt zurück', 'prev', 'neben')}${kn('tourNeu', 'Noch einmal', 'undo', 'neben')}</div>` : kn('tourVor', 'Weiter zum nächsten Schritt', 'next') + `<div class="paar">${tourKnopf2()}${kn('tourEnde', 'Beenden', 'close', 'neben')}</div>`}</div>`;
  }
  /* zu einem Schritt springen: wie „Zurück“ und „Weiter“ der Tour, nur gleich an die richtige Stelle */
  function halt(k) { const T = TR; if (!T || T.art !== 'ablauf' || !T.l[k]) return; T.in = null; T.fertig = 0; T.halt = false; T.i = k; if (S.haus) { S.haus = ''; S.nah = 0; } tourSprung(); }
  const start = d => { if (!geht(d)) return toast('Dieser Ablauf hat hier keine Schritte.'); if (TR) tourEnde(true); WAHL = d; tourStart('ablauf'); };
  /* im Haus dieselbe Figur wie auf der Straße (Mensch, oder die Hand des Zwillings) ; der letzte Halt wartet, bis du gelesen und gewählt hast */
  const zustand0 = hausZustand; hausZustand = h => { const z = zustand0(h), x = TR && TR.art === 'ablauf' && TR.in && TR.in.x; return x && x.h === h ? Object.assign({}, z, { fig: x.fig, farbe: x.c }) : z; };
  const rein0 = tourRein; tourRein = x => { rein0(x); if (x.wartet && TR && TR.in) tourPause(true); };
  /* der Knopf auf jeder Karte eines Ablaufs, vor den Schritten */
  const karte0 = karteDing; karteDing = (d, wo) => { const h = karte0(d, wo); if (S.tour || !geht(d)) return h; return h.replace('<h4>Schritte</h4>', `<button class="haupt absp-k" data-do="ablS:${d}">Durchspielen${ico('play')}</button><h4>Schritte</h4>`); };
  BEW.push(() => {
    ACT.ablS = n => start(n); ACT.ablW = n => start(ABO[n]); ACT.ablH = n => halt(n); ACT.ablZ = h => { if (TR) tourEnde(true); oeffnen(h); };
    const m0 = tourMenue; tourMenue = () => { m0(); const p = document.querySelector('#fenster .pl'); if (p && AB) p.insertAdjacentHTML('beforeend', `<button data-do="ablM">${sym('route', C.blau)}<span>Ein Ablauf<small>${AB.k.filter(q => !q[6] && q[2].length).length.toLocaleString('de-DE')} zum Durchspielen: such dir einen aus</small></span></button>`); };
    ACT.ablM = () => { zuF(); if (TR) tourEnde(true); oeffnen('netz', 1); };
    /* wer einen Namen so sucht, wie er im Katalog der App steht („->“, „>“, „problem_gemeldet“, „Paie-Signal“), findet ihn auch in der Schreibweise der Seite */
    const s0 = suchen; suchen = q => s0(UMLAUT.text(String(q || '')).replace(/-+>/g, '→').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/problem_gemeldet/g, '„Problem gemeldet“'));
  });
  return { geht, lies, start, halt };
})();
