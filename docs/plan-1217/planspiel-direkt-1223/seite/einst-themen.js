/* ---------- EINTHEMA: „Einstellungen“ nach Themen (Chef, 25.12.2026, REGLER-100-1225.md Nr. 4 ; JUMEAU-1) ----------
   Dieselben Werte, Rechte und Knöpfe wie in einstell.js und betrieb.js, nur anders geordnet: Thema, Wert mit Einheit, Standard, was er gerade betrifft.
   Gerechnet wird die Wirkung aus dem, was diese Stadt gelesen hat. Lässt sie sich nicht zählen, steht nichts da, nie eine falsche 0.
   Schalter: zwilling:dossier_1225 (DOS.an). Ohne ihn bleibt „Alle Einstellungen“, wie es war. */
const EINTHEMA = (() => {
  if (!DOS.an || !EINST.da) return { an: false };
  const Z = EINST.Z, R = Z.r, K = Z.kat, st = EINST.st, n0 = v => Number(v || 0).toLocaleString('de-DE'), esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  /* Name, Gebäude, und woran man eine Zeile ohne Gebäude erkennt */
  const THEMA = [
    ['Planung und Schichten', 'calendar', ['einsatzleitung', 'wochenplan'], /Wochenplan|Schicht|Einsatz|Baustelle koordinieren|einplanen|Belegung der Schicht/],
    ['Personen und Nachweise', 'mitarbeiter', ['mitarbeiter', 'verwaltung'], /Mitarbeiter|Nachweis|Dokument|Altfall|Altfälle|Vertrag|Eintritt|Austritt|Schulung/],
    ['Anträge und Abwesenheit', 'antraege', ['antraege'], /Antrag|Anträge|Urlaub|Krank|Abwesenheit|Vorschuss/],
    ['Baustellen und Projekte', 'baustelle', ['baustelle', 'teamleiter', 'projektmanager', 'projekte'], /Projekt|Baustelle|\bLV\b|Nachtrag|Sicherungspl|Abweichungen Soll|Mehrleistung/],
    ['Leistungsnachweise', 'berichte', ['berichte', 'sakra'], /\bLN\b|Leistungsnachweis|Unterschrift des Kunden/],
    ['Fahrzeuge und Fahrten', 'fuhrpark', ['fuhrpark', 'fahrgemeinschaft'], /Fahrzeug|Fahrer|Fahrt|Panne|TÜV|Führerschein/],
    ['Kraftstoff', 'kraftstoff', ['kraftstoff'], /Tank|Kraftstoff|Verbrauch/],
    ['Unterkunft', 'unterkunft', ['unterkunft'], /Unterkunft|Bett|Belegung/],
    ['Material', 'material', ['material'], /Material|Inventar|QR-|Bestand|Mietmaterial/],
    ['Qualität', 'qm', ['qm'], /Nichtkonform|Unfall|Audit|Mangel|Maßnahme|Baustellencheck|Prüfung/],
    ['Geld und Bilanz', 'finanzen', ['finanzen', 'statistiker'], /Zahlung|Rechnung|Bilanz|Lexoffice|Steuer|Buchung/],
    ['Meldungen', 'kommunikation', ['kommunikation', 'signale'], /Meldung|Nachricht|Erinnerung/],
    ['Der Zwilling', 'zwilling', ['zwilling', 'administrator', 'chefin'], /./],
    ['Lohn', 'lohn', ['lohn'], null],
  ];
  /* Eine Zeile ohne Gebäude: erst die engen Themen, zuletzt Planung und Zwilling */
  const REIHE = [6, 7, 5, 4, 8, 9, 10, 2, 1, 3, 0, 11, 12], hausT = new Map(THEMA.flatMap((t, i) => t[2].map(h => [h, i]))), nachName = n => REIHE.find(i => THEMA[i][3].test(n));
  const themaR = r => (r[0] === 'soll.glied.7' ? 10 /* Stunden in der Bilanz: wie in der App (themen1225.js) */ : hausT.has(r[18]) ? hausT.get(r[18]) : nachName(r[3])), themaB = w => { const h = BETR.Z.gr[w[1]][2]; return hausT.has(h) ? hausT.get(h) : 12; }, themaK = k => (hausT.has(k[11]) ? hausT.get(k[11]) : nachName(k[1]));
  const TEILE = [['Fristen', r => r[1] === 'frist' || r[1] === 'netz'], ['Ziele', r => r[1] === 'soll' || r[1] === 'profilziel'], ['Wer macht es', r => r[1] === 'vertretung' || r[1] === 'traeger'], ['Betriebswerte', r => r[1] === 'betriebswert'], ['Wie viel der Zwilling allein macht', r => r[1] === 'selbst' || r[1] === 'ablauf' || r[1] === 'schwelle'], ['Aufgaben: wer bekommt sie']];
  /* Drei Betriebswerte lassen sich jetzt einstellen: Dann steht nur die Zeile mit dem Knopf da (gelesen, sonst bleibt die alte) */
  const ALT = { 'best.deadline': 'deadline_bestaetigung_h', 'best.intervall': 'erinnerung_stufen_intervall_h', 'best.lnAblehnungen': 'ln_eskalation_ablehnungen' }, FREI = new Set(R.filter(r => r[1] === 'betriebswert' && Z.zust[r[17]] !== 'messung').map(r => r[0].slice(13))), doppelt = w => FREI.has(ALT[w[0]]), nDoppelt = BETR.da ? BETR.Z.w.filter(doppelt).length : 0;
  let BAU = null; function bau() {
    if (BAU) return BAU; BAU = THEMA.map(() => TEILE.map(() => []));
    for (const r of R) BAU[themaR(r)][Math.max(0, TEILE.findIndex(t => t[1] && t[1](r)))].push({ a: 'r', x: r, t: r[3] + ' ' + r[7] });
    if (BETR.da) BETR.Z.w.forEach((w, i) => !doppelt(w) && BAU[themaB(w)][3].push({ a: 'b', x: w, i, t: w[2] + ' ' + w[3] }));
    K.forEach((k, i) => BAU[themaK(k)][5].push({ a: 'k', x: k, i, t: k[1] })); return BAU;
  }
  const alle = () => bau().flat(2), nT = i => bau()[i].reduce((a, l) => a + l.length, 0);

  /* ---------- Was ein Wert gerade betrifft: gezählt in dieser Lesung ---------- */
  const JETZT = () => ZUSATZ.kern.jetzt, tagMs = t => { const m = /(\d\d)\.(\d\d)\.(\d{4})/.exec(t || ''); return m ? Date.UTC(+m[3], m[2] - 1, +m[1]) : NaN; }, mz = (n, e, m) => zahl(n, e, m);
  const woche = () => { if (UNGELESEN.has('sh')) return null; const l = KLAR.woche(); return l.length ? l.reduce((a, q) => a + q.n, 0) : null; };
  const tuev = () => OBJ.filter(o => o && o.a === 'wagen' && /^TÜV:/.test((o.q || [])[2] || '')).map(o => tagMs(o.q[2])), dinge = f => OBJ.filter(o => o && f(o)).length;
  const schichtW = () => { const n = woche(); return n ? `betrifft ${mz(n, 'Schicht', 'Schichten')} diese Woche` : ''; };
  const WIRKT = [
    [/^frist\.vorwarnung\.fahrzeug_tuev/, v => { const l = tuev(), d0 = Date.parse(ZUSATZ.kern.heute), n = l.filter(t => t - d0 <= v * 864e5).length; return l.length ? `${n} von ${mz(l.length, 'Fahrzeug', 'Fahrzeugen')} ${n === 1 ? 'fällt' : 'fallen'} darunter` : ''; }],
    [/^frist\.vorwarnung\.fuehrerschein/, () => { const n = dinge(o => o.a === 'ausweis' && /^Führerschein/.test(o.n)); return n ? `betrifft ${mz(n, 'Führerschein', 'Führerscheine')}` : ''; }],
    [/^frist\.vorwarnung\.nachweis/, () => { const n = dinge(o => o.a === 'ausweis' && !/^Führerschein/.test(o.n)); return n ? `betrifft ${mz(n, 'Nachweis', 'Nachweise')}` : ''; }],
    [/^frist\.objektiv\.beleg|^kr\.tankbeleg/, () => { const n = dinge(o => o.a === 'beleg' && o.z !== 'ok' && o.z !== 's'); return n ? `betrifft ${mz(n, 'offenen Tankbeleg', 'offene Tankbelege')}` : ''; }],
    [/^frist\.vorwarnung\.abfahrt/, () => { const n = UNGELESEN.has('faelle') || UNGELESEN.has('sh') ? 0 : KLAR.woche().filter(q => !q.vorbei).reduce((a, q) => a + q.rot, 0); return n ? `betrifft ${mz(n, 'Schicht', 'Schichten')} in Gefahr` : ''; }],
    [/^frist\.(objektiv\.plan_bestaetigt|relance\.bestaetigung|relance\.signal:(absage|vortag))|^soll\.glied\.[234]$|^best\.(deadline|intervall)|^betriebswert\.(deadline_bestaetigung|vorabfahrt)|^zeit\.(pausen|ruhezeit|max_stunden)/, schichtW],
    [/^(vertretung|traeger)\./, (v, id) => { const p = PKEY[id.split('.')[1]], n = p && p !== 'lo' && !UNGELESEN.has('faelle') ? FALL.filter(f => f.p.split(' ').includes(p)).length : 0; return n ? `betrifft ${mz(n, 'offenen Fall', 'offene Fälle')}` : ''; }],
    [/^ablauf\./, (v, id) => { const q = ((Z.auf || {}).ablauf || []).find(x => x[0] === id.slice(7)); return q && q[1] ? `${mz(q[1], 'Auftrag wartet', 'Aufträge warten')}` : ''; }],
  ];
  const betrifft = (id, v) => { const w = WIRKT.find(q => q[0].test(id)); try { return w ? w[1](v, id) : ''; } catch (e) { return ''; } };

  /* ---------- Eine Zeile: Name und Wert, darunter Standard und Wirkung ---------- */
  const kurzN = r => esc(r[1] === 'ablauf' || /^selbst\.bereich/.test(r[0]) ? r[3].replace(/: wie viel allein\?$/, '') : r[1] === 'schwelle' ? r[3].replace(/: darf der Zwilling das selbst anpassen\?$/, ' selbst anpassen') : r[3].replace(/^Frist: /, ''));
  const wertK = r => { const s = r[1] === 'ablauf' ? EINST.stand(r) : null; return s ? EINST.KL[s.kl][0] : EINST.text(r); };
  function standard(r) {
    const z = Z.zust[r[17]], h = Z.hkl[r[8]], e = r[19]; if (z === 'zu') return 'nur im Lohnbereich'; if (z === 'messung') return 'nicht gelesen';
    if (z === 'fehlt') return 'in der App leer'; if (h === 'leitung') return e ? `Standard: ${esc(e[1])}` : 'von der Leitung festgelegt'; return /^(standard|start)$/.test(h) ? 'Standard' : esc((Z.hk[h] || '').replace(/^\S/, c => c.toLowerCase()));
  }
  const kopfZ = (d, auf, name, wert, unter, cl = '') => `<div class="etz ${auf ? 'auf' : ''} ${cl}"><button class="etk" data-do="${d}" aria-expanded="${!!auf}"><strong>${name}</strong><b>${wert}</b>${unter ? `<small>${unter}</small>` : ''}</button>`;
  function zeileR(r) {
    const i = EINST.nr(r), auf = st.offen === 'r' + i, p = r[0] in EINST.P.w, w = betrifft(r[0], EINST.wert(r)), heute = p && betrifft(r[0], r[6]);
    const u = [p ? `heute ${esc(r[7])}` : standard(r), w && w !== heute ? w : heute && w ? w : ''].filter(Boolean).join(' · ');
    return kopfZ('eAuf:r' + i, auf, kurzN(r), esc(wertK(r)), u, p ? 'neu' : '') + (auf ? detail(r, i, w, heute) : '') + '</div>';
  }
  function detail(r, i, w, heute) {
    const T = EINST.teile(r, i), p = r[0] in EINST.P.w;
    return `<div class="etd"><p>${esc(Z.sz[r[4]] || '')}</p>${T.steller}${p ? `${w && heute && w !== heute ? `<p class="etw">Vorher: ${heute}<br><b>Jetzt: ${w}</b></p>` : ''}${EINAPP.geht() ? EINAPP.knopf('alle') : ''}<div class="paar eng">${kn('eWeg:' + i, 'Rückgängig', 'undo', 'neben')}</div>` : r[19] && r[15] && EINST.darf() && !EINST.zuTief(r) ? `<div class="paar eng">${kn('eNorm:' + i, `Zurück zum Standard: ${esc(r[19][1])}`, 'undo', 'neben')}</div>` : ''}<details class="etm" data-dt="et${i}"><summary>Genauer${ico('next')}</summary>${T.rest}</details></div>`;
  }
  const zeileB = (w, i) => { const auf = BETR.st.offen === 'b' + i, u = [w[5] === 5 ? 'nur im Lohnbereich' : w[5] === 0 ? 'Standard' : w[4] && w[4] !== w[3] ? `Standard: ${esc(w[4])}` : w[5] === 2 ? 'dafür gibt es keinen Standard' : '', betrifft(w[0])].filter(Boolean).join(' · '); return kopfZ('bAuf:' + i, auf, esc(w[2]), esc(w[3]), u) + (auf ? BETR.detail(w, i) : '') + '</div>'; };
  const zeileK = (k, i) => { const auf = st.offen === 'k' + i; return kopfZ('eAuf:k' + i, auf, esc(k[1]), esc(EINST.KL[k[4] >= 4 ? 'allein' : k[4] === 3 ? 'ja' : k[4] === 2 ? 'vorschlag' : 'signal'][0]), `bekommt: ${esc(k[7].map(p => Z.prof[p]).join(', ') || 'niemand')}`) + (auf ? EINST.kdetail(k) : '') + '</div>'; };
  EINST.form({ r: zeileR, k: zeileK }); if (BETR.da) BETR.form(zeileB);
  const zeile = q => (q.a === 'r' ? zeileR(q.x) : q.a === 'b' ? zeileB(q.x, q.i) : zeileK(q.x, q.i));

  /* ---------- Die drei Ansichten: Themen, ein Thema, Suche ---------- */
  /* liegt bei EINST.st: Neue Daten kommen in einem neuen Rahmen an und finden dieselbe Stelle wieder */
  Object.assign(st, { thema: -1, auf: '', zeig: '' }); const E = st, VORN = 6;
  const such = wo => `<label class="etsuch">${ico('search')}<input type="search" data-esuch value="${esc(st.such)}" placeholder="Einstellung suchen" aria-label="${wo}" autocomplete="off"></label>`;
  const ZEIG = { hand: q => q.a === 'r' && Z.zust[q.x[17]] === 'hand', leer: q => (q.a === 'r' && Z.zust[q.x[17]] === 'fehlt') || (q.a === 'b' && q.x[5] === 2), neu: q => q.a === 'r' && q.x[0] in EINST.P.w };
  const liste = (l, max, mehr) => l.slice(0, max).map(zeile).join('') + (l.length > max ? `<button class="etmehr" data-do="${mehr}">${mehr === 'eMehr' ? `Weitere ${n0(Math.min(40, l.length - max))} von ${n0(l.length - max)} zeigen` : `Alle ${n0(l.length)} zeigen`}${ico('next')}</button>` : '');
  function treffer() {
    const w = st.such.trim().toLowerCase().split(/\s+/).filter(Boolean), l = alle().filter(q => (!E.zeig || ZEIG[E.zeig](q)) && w.every(x => q.t.toLowerCase().includes(x))), je = THEMA.map(() => []); const B = bau(); let rest = st.mehr;
    B.forEach((t, i) => { const s = new Set(t.flat()); je[i] = l.filter(q => s.has(q)); });
    return teil(`<h3>${mz(l.length, 'Einstellung', 'Einstellungen')}${w.length ? ` zu „${esc(st.such.trim())}“` : ''}</h3>${l.length ? '' : '<p>Dazu gibt es keine Einstellung. Versuche ein anderes Wort.</p>'}${je.map((q, i) => { if (!q.length || rest <= 0) return ''; const v = q.slice(0, rest); rest -= v.length; return `<p class="etg">${THEMA[i][0]}</p>` + v.map(zeile).join(''); }).join('')}${l.length > st.mehr ? `<button class="etmehr" data-do="eMehr">Weitere zeigen: noch ${n0(l.length - st.mehr)}${ico('next')}</button>` : ''}`, 'eng etl');
  }
  function themen() {
    const B = bau();
    return teil(`<div class="ett">${THEMA.map((t, i) => { const n = nT(i); if (!n) return ''; const l = B[i].flat(), z = k => l.filter(ZEIG[k]).length, w = [z('neu') ? `${n0(z('neu'))} geändert` : '', z('hand') ? `${n0(z('hand'))} von der Leitung` : '', z('leer') ? `${n0(z('leer'))} in der App leer` : ''].filter(Boolean).join(' · ') || 'alles wie vorgesehen'; return `<button data-do="eThema:${i}"><span><strong>${t[0]}</strong><small>${i === 13 ? 'nur ansehen' : w}</small></span><b>${n0(n)}</b>${ico('next')}</button>`; }).join('')}</div>`, 'eng etl')
      + teil(`<h3>Genauer</h3><div class="ett klein">${[[1, 'Alle Ziele'], [2, 'Wer macht es'], [3, 'Alle Regeln und Fristen'], [4, 'Selbstständigkeit'], [5, 'Alle Aufgaben'], [6, 'Alle Betriebswerte'], [7, 'Schalter und Uhr'], [8, 'Stand und Herkunft der Werte']].map(([k, t]) => `<button data-do="eTab:${k}"><span><strong>${t}</strong></span>${ico('next')}</button>`).join('')}${RECHTP.freigabe().map(q => `<button data-do="${q[0]}"><span><strong>${q[1]}</strong></span>${ico('next')}</button>`).join('')}</div>`, 'eng etl');
  }
  function einThema() {
    const B = bau()[E.thema];
    return TEILE.map((t, k) => { const l = B[k]; if (!l.length) return ''; const auf = E.auf === E.thema + '.' + k; return teil(`<h3>${t[0]} <em>${n0(l.length)}</em></h3>${liste(l, auf ? st.mehr : VORN + (l.length === VORN + 1 ? 1 : 0), auf ? 'eMehr' : `eTeil:${E.thema}:${k}`)}`, 'eng etl'); }).join('');
  }
  function tafel() {
    const z = EINST.zahlen(), leer = alle().filter(ZEIG.leer).length, hand = alle().filter(ZEIG.hand).length, np = Object.keys(EINST.P.w).length + Object.keys(EINST.P.ausf).length, T = E.thema >= 0 && !st.such.trim() && !E.zeig;
    const kopfT = teil(`<button class="mini" data-do="${T || E.zeig ? 'eThema:-1' : 'eZu'}">${ico('back')}${T || E.zeig ? 'Alle Themen' : 'Zurück'}</button><h2>${T ? THEMA[E.thema][0] : 'Einstellungen'}</h2>${T ? '' : `<p>${n0(z.n + (BETR.da ? BETR.n - nDoppelt : 0))} Werte in ${n0(alle().length)} Zeilen. Antippen zeigt, was ein Wert bewirkt.</p>`}${NURLESEN.einstellen() ? `<p class="kleinp">${NURLESEN.satz}</p>` : ''}${such('Einstellung suchen')}${T ? '' : `<div class="fkt" role="group" aria-label="Zeigen">${[['', 'Alle', 0], ['hand', 'Von der Leitung', hand], ['leer', 'In der App leer', leer], ['neu', 'Geändert', alle().filter(ZEIG.neu).length]].filter(q => !q[0] || q[2]).map(q => `<button class="${E.zeig === q[0] ? 'an' : ''}" data-do="eZeig:x:${q[0]}"><span>${q[1]}</span>${q[2] ? `<small>${n0(q[2])}</small>` : ''}</button>`).join('')}</div>`}`, 'eng');
    return `<div class="et">${kopfT}${st.such.trim() || E.zeig ? treffer() : T ? einThema() : themen()}</div>` + (np > 1 && EINST.darf() ? `<div class="tun">${kn('eJa', `${n0(np)} Änderungen übernehmen`, 'check')}${kn('eLeer', 'Alle zurücknehmen', 'undo', 'neben')}</div>` : '');
  }
  const hier = () => S.einst === '*' && !st.haus && st.tab === 0 && S.profil !== 'lo';
  TAFEL.unshift([hier, tafel]);
  const weg = () => { const f = document.activeElement; if (f && f.matches && f.matches('[data-esuch]')) f.blur(); };   /* sonst bliebe am Telefon die Tastatur offen */
  ACT.eThema = n => { weg(); E.thema = +n; E.auf = ''; E.zeig = ''; st.such = ''; st.offen = ''; BETR.st.offen = ''; st.mehr = 40; tafelR(true); };
  ACT.eNorm = n => { const r = R[n]; if (!r || !r[19] || !r[15] || !EINST.darf() || EINST.zuTief(r)) return; EINST.P.w[r[0]] = r[19][0]; EINST.neu(); };
  ACT.eTeil = (n, v, w) => { E.auf = n + '.' + w; st.mehr = 40; tafelR(); };
  ACT.eZeig = (n, v, w) => { weg(); E.zeig = w || ''; E.thema = -1; st.mehr = 40; st.offen = ''; tafelR(); };
  { const alt = ACT.einstAlle; ACT.einstAlle = (...a) => { if (a[1] === undefined || a[1] === '') st.tab = 0; E.thema = -1; E.zeig = ''; E.auf = ''; return alt(...a); }; }
  return { an: true, bau, THEMA, nDoppelt, betrifft, hier, E };
})();
window.EINTHEMA = EINTHEMA;   // für die Probe (abnahme/test-75)
