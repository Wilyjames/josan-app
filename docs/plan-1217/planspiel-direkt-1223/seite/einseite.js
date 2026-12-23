/* ---------- EINSEITE: alle Einstellungen eines Profils auf einer Seite, und jede Einstellung des Konzepts mit ihrem Ort (Rezept vom 22.12., Zeile R.8; C2-SPERRE) ----------
   Blatt 1, Konzept 1213, Kapitel 15 „Das Einstellen passt auf eine Seite“: Profil, wer es trägt, wer einspringt, seine Ziele, wie viel der Zwilling allein macht. Eine Zelle öffnet ihre Einstellung.
   Blatt 2, Kapitel 4, 14 und 15: Punkt für Punkt, was einstellbar sein muss, wie viele Werte es heute gibt, und wo sie stehen.
   Quellen: ZUSATZ.einst (Katalog der App) über EINST ; RE.pr.l (Namen, Ziele). Hier wird nichts verstellt: Ändern bleibt in „Alle Einstellungen“. */
const EINSEITE = (() => {
  const E = t => String(t == null ? '' : t).replace(/&amp;/g, '&').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), tsd = n => n.toLocaleString('de-DE'), NG = 'nicht gelesen';
  const st = { tab: 0, auf: '' }, Z = () => EINST.Z, da = () => EINST.da && S.profil !== 'lo', R = () => Z().r, mit = p => R().filter(r => r[0].startsWith(p)), P = c => ((RE.pr || {}).l || {})[c] || null;
  /** Je Profil eine Zeile. Der Name des Profils steht in der Frage der App („Wer ist Fuhrpark?“) */
  function zeilen() {
    return mit('traeger.').map(t => {
      const id = t[0].slice(8), n = t[3].replace(/^Wer ist /, '').replace(/\?$/, ''), c = Object.keys((RE.pr || {}).l || {}).find(k => RE.pr.l[k].n === n) || '', p = P(c), v = EINST.rid('vertretung.' + id), i = Z().prof.indexOf(n), K = i < 0 ? [] : Z().kat.filter(k => k[7].includes(i));
      return { id, c, n, traeger: t, wer: p && p.tr ? p.tr : null, vertretung: v || null, vt: v ? EINST.text(v) : NG, ohne: !!v && EINST.wert(v) === 'keine', ziele: mit(`soll.profil.${id}.`), stand: p && p.rk ? p.rk.zt : '', n0: K.length, allein: K.filter(k => k[4] >= 4).length };
    });
  }
  const zelle = (tu, kopf, t, u, z) => `<button ${tu ? `data-do="${tu}"` : 'disabled'} ${z ? `style="--t:${C[z]}"` : ''}><small>${kopf}</small><b>${t}</b>${u ? `<em>${u}</em>` : ''}</button>`;
  function seiteT() {
    const l = zeilen(); if (!l.length) return `<p>Die Einstellungen der Profile sind ${NG}.</p>`; const o = l.filter(x => x.ohne), u = l.filter(x => x.wer && !x.wer.length);
    return `<p>Drei Dinge je Profil: wer es trägt, wer einspringt, wie viel der Zwilling allein macht. Die Ziele kommen aus dem Betrieb. Tippe eine Zelle an, um sie zu ändern.</p>${o.length || u.length ? `<p class="hinw">${ico('warn')}<span>${[o.length ? `Ohne Vertretung: ${o.map(x => x.n).join(', ')}.` : '', u.length ? `Ohne eingetragenen Namen: ${u.map(x => x.n).join(', ')}.` : ''].filter(Boolean).join(' ')}</span></p>` : ''}<div class="eseite">${l.map(x => `<section><h3>${x.n}</h3>${zelle('ekz:' + x.traeger[0], 'Wer trägt es', x.wer ? (x.wer.length ? E(x.wer.join(', ')) : 'niemand eingetragen') : NG, '', x.wer && !x.wer.length ? 'gelb' : '')}${zelle(x.vertretung ? 'ekz:' + x.vertretung[0] : '', 'Wer springt ein', E(x.vt), '', x.ohne ? 'gelb' : '')}${zelle(x.ziele.length ? 'eks:ziel.' + x.id : '', 'Ziele', x.stand ? E(x.stand.replace(/ Zielen erreicht$/, ' erreicht')) : x.ziele.length ? zahl(x.ziele.length, 'Ziel', 'Ziele') : 'kein eigenes Ziel', x.stand && x.ziele.length ? `${x.ziele.length} davon einstellbar` : '')}${zelle(x.n0 && x.id !== 'lohn' ? 'eks:auf.' + x.id : '', 'Der Zwilling allein', x.id === 'lohn' ? 'geschlossen' : x.n0 ? `${tsd(x.allein)} von ${tsd(x.n0)}` : NG, x.id === 'lohn' ? 'Lohn stellst du im Lohnbereich ein' : 'Aufgaben und Meldungen')}</section>`).join('')}</div>`;
  }
  /* ---------- Blatt 2: das Konzept, Punkt für Punkt. [Schlüssel, Name, Satz, Einstellungen] ; nah = Ort ohne eigene Liste ---------- */
  const her = k => R().filter(r => (r[1] === 'soll' || r[1] === 'profilziel') && Z().hkl[r[8]] === k), kst = n => Z().kat.filter(k => k[4] === n);
  const PUNKTE = [
    ['Ziele: was erreicht werden soll', [['gz', 'Ein Gesamtziel', 'Daraus leiten sich die anderen Ziele ab.', () => mit('soll.gesamt')], ['gl', 'Ein Ziel je Bahnhof der Stunde', '', () => mit('soll.glied.')], ['be', 'Ein Ziel je Bedingung', 'Nachweis, Einweisung, Fahrzeug, Fahrt, Bett, Material, Kraftstoff, System.', () => mit('soll.bedingung.')], ['pr', 'Ziele je Profil', '', () => mit('soll.profil.')]]],
    ['Woher ein Ziel kommt, wenn es niemand eingibt', [['h1', '1. Von der Leitung eingegeben', 'Gilt immer zuerst.', () => her('leitung')], ['h2', '2. Aus dem Vertrag', '', () => her('vertrag')], ['h3', '3. Aus bekannten Fristen', '', () => her('fristen')], ['h4', '4. Aus dem Gesamtziel', '', () => her('gesamt')], ['h5', '5. Bester Wert, der lange gehalten wurde', '', () => her('historie')], ['h6', '6. Startwert', 'Solange nichts anderes da ist.', () => her('start')]]],
    ['Fristen: keine steht fest im Programm', [['f1', 'Zeit für ein Ziel', 'Zum Beispiel: eine Entscheidung in 2 Werktagen.', () => mit('frist.objektiv.')], ['f2', 'Zeit für einen Schritt im Ablauf', '', () => mit('frist.schritt.')], ['f3', 'Wann erinnert wird', '', () => mit('frist.relance.')], ['f4', 'Wie früh gewarnt wird', '', () => mit('frist.vorwarnung')], ['f5', 'Ab wann etwas zu alt ist', '', () => mit('frist.veraltet')]]],
    ['Für wen eine Frist gilt', [['g1', 'Für den ganzen Betrieb', 'So gelten alle Fristen in dieser Liste.', () => R().filter(r => r[1] === 'frist')], ['g2', 'Für ein Projekt oder ein Profil', 'Die genauere Frist gewinnt. Diese stellst du in der App ein, im Fenster „Regler“ unter „Fristen“.', null]]],
    ['Wer es macht', [['w1', 'Wer ein Profil trägt', '', () => mit('traeger.')], ['w2', 'Wer einspringt', '', () => mit('vertretung.')]]],
    ['Wie viel der Zwilling allein macht', [['s0', 'Überall und je Bereich', '', () => R().filter(r => r[1] === 'selbst')], ...[1, 2, 3, 4, 5].map(n => ['s' + n, `Stufe ${n}`, null, () => kst(n), n]), ['s6', 'Stufe je Ablauf', '', () => R().filter(r => r[1] === 'ablauf')], ['s7', 'Darf er seine Schwellen selbst anpassen', '', () => R().filter(r => r[1] === 'schwelle')], ['s8', 'Grenzen: Widerspruch, Handgriffe, Meldungen', '', () => R().filter(r => r[1] === 'netz')]]],
    ['Bevor du etwas änderst', [['v1', 'Die Wirkung, zuerst gezeigt', 'Lässt sie sich rechnen, steht sie unter der Einstellung im Haus. Eine Frist rechnet die App im Fenster „Regler“ an den letzten vier Wochen nach.', null], ['v2', 'Mit Verlauf und Rückweg', 'Jede Änderung steht mit Datum im Verlauf und lässt sich zurücknehmen.', null], ['v3', 'Was sich nicht einstellen lässt', 'Ein Datum aus einem Dokument, zum Beispiel TÜV oder Nachweis. Einstellbar ist dort, wie früh gewarnt wird.', null]]],
  ];
  const finde = k => PUNKTE.flatMap(q => q[1]).find(q => q[0] === k), istK = q => q[4] != null;
  function konzeptT() {
    return `<p>So viele Werte gibt es heute zu jedem Punkt des Konzepts. Tippe einen an: Du siehst die Einstellungen.</p>${PUNKTE.map(([n, l]) => `<h3 class="grp">${n}</h3>${l.map(q => { const x = q[3] ? q[3]() : null, u = istK(q) ? Z().stufen[q[4]] : q[2]; return `<button class="fadl eskz" ${x && x.length ? `data-do="eks:${q[0]}"` : 'disabled'} style="--t:${x ? (x.length ? C.mint : C.soft) : C.blau}"><i class="pkt"></i><span><b>${q[1]}</b>${u ? `<small>${E(u)}</small>` : ''}</span>${x ? `<strong>${x.length ? tsd(x.length) : 'heute keine'}</strong>` : ''}</button>`; }).join('')}`).join('')}<p class="kleinp">Zusammen kennt der Zwilling ${tsd(EINST.zahlen().n)} Einstellungen.</p>`;
  }
  /* ---------- Eine Liste: jede Zeile öffnet ihre Einstellung ---------- */
  function liste(k) {
    let n, l, a = false; const m = /^(ziel|auf)\.(.+)$/.exec(k);
    if (m) { const x = zeilen().find(y => y.id === m[2]); if (!x) return null; if (m[1] === 'ziel') { n = `Ziele: ${x.n}`; l = x.ziele; } else { n = `Aufgaben und Meldungen: ${x.n}`; a = true; const i = Z().prof.indexOf(x.n); l = Z().kat.filter(q => q[7].includes(i)); } } else { const q = finde(k); if (!q || !q[3]) return null; n = istK(q) ? `${q[1]}: ${Z().stufen[q[4]]}` : q[1]; l = q[3](); a = istK(q); }
    return { n, l, a };
  }
  const MAX = 40;
  function listeT() {
    const x = liste(st.auf); if (!x) return `<p>${NG}</p>`; const G = new Map(); if (x.a) x.l.forEach(k => G.set(k[4], (G.get(k[4]) || 0) + 1));
    return `<button class="mini" data-do="eks:">${ico('back')}Zurück</button><h3 class="emh">${E(x.n)}</h3><p>${zahl(x.l.length, 'Einstellung', 'Einstellungen')}${x.l.length > MAX ? `. Die ersten ${MAX} stehen hier, alle findest du über die Suche in „Alle Einstellungen“` : ''}.</p>${x.a && G.size > 1 ? `<dl class="edl">${[...G].sort((a, b) => b[0] - a[0]).map(([s, n]) => `<dt>${tsd(n)}</dt><dd>${E(Z().stufen[s])}</dd>`).join('')}</dl>` : ''}${x.l.slice(0, MAX).map(r => (x.a ? `<button class="fadl" data-do="eka:${Z().kat.indexOf(r)}" style="--t:${C.lila}"><i class="pkt"></i><span><b>${E(r[1])}</b><small>${E(Z().stufen[r[4]])}</small></span></button>` : `<button class="fadl" data-do="ekz:${r[0]}" style="--t:${EINST.text(r) === 'noch nicht festgelegt' ? C.gelb : C.mint}"><i class="pkt"></i><span><b>${E(r[3])}</b><small>${E(EINST.text(r))}</small></span></button>`)).join('')}`;
  }
  const zeig = () => { if (!da()) return fenster('Einstellungen auf einer Seite', `<p>${S.profil === 'lo' ? 'Lohn stellst du im Lohnbereich ein, nicht hier.' : 'Für dein Profil nicht sichtbar. Geschäftsführung und Administrator sehen diese Seite.'}</p><div class="paar">${kn('zu', 'Schließen', 'check')}</div>`); fenster('Einstellungen auf einer Seite', `<div class="emkopf"><div class="emtabs" role="tablist">${['Je Profil', 'Punkt für Punkt'].map((t, i) => `<button role="tab" aria-selected="${st.tab === i}" class="${st.tab === i ? 'an' : ''}" data-do="einseite:${i}">${t}</button>`).join('')}</div></div>${st.auf ? listeT() : st.tab ? konzeptT() : seiteT()}`, 'empf'); $('fenster').scrollTop = 0; };
  ACT.einseite = n => { st.tab = n === 1 ? 1 : 0; st.auf = ''; zeig(); };
  ACT.eks = (n, v, w, s) => { st.auf = s.slice(4); zeig(); };
  /** Eine Einstellung im großen Verzeichnis öffnen, allein und aufgeklappt */
  const hin = (tab, such, offen) => { zuF(); ACT.einstAlle(tab, String(tab)); Object.assign(EINST.st, { such, offen }); tafelR(true); };
  ACT.ekz = (n, v, w, s) => { const r = EINST.rid(s.slice(4)); if (r) hin(r[2] + 1, r[3].replace(/&amp;/g, '&'), 'r' + R().indexOf(r)); };
  ACT.eka = n => { const k = Z().kat[n]; if (k) hin(5, k[1], 'k' + n); };
  [['Einstellungen auf einer Seite', 'Profil, Träger, Vertretung, Ziele, Stufe', 0, 'users'], ['Einstellungen, Punkt für Punkt', 'was sich einstellen lässt, und wo', 1, 'check']].forEach(([n, u, i, ic]) => { SUCHL.push([n, u, 'einseite:' + i, ic, C.lila]); SUCHT.push((n + ' ' + u).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')); });
  /* der Weg dorthin: unten im Überblick von „Alle Einstellungen“ */
  TAFEL.unshift([() => S.einst === '*' && da() && EINST.st.tab === 0 && !EINST.st.haus, () => EINST.tafel() + teil(`<h3>Auf einer Seite</h3><div class="paar eng">${kn('einseite:0', 'Je Profil', 'users', 'neben')}${kn('einseite:1', 'Punkt für Punkt', 'check', 'neben')}</div>`, 'eng')]);
  return { zeilen, PUNKTE, liste };
})();
window.EINSEITE = EINSEITE;   // für die Probe (abnahme/test-44)
