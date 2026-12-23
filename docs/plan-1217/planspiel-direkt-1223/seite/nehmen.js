/* ---------- Übernehmen: Vorschlag → Prüfung direkt vor dem Ja → Anfrage wartet → Zusage oder Absage → Abfahrt → Ankunft → Stunden → Nachweis → Geld ----------
   Alles bleibt in der Probe: Es wird nichts gespeichert und es geht nichts hinaus. Sichere Stunden gibt es erst, wenn zugesagt ist UND vor der Abfahrt nichts mehr offen ist (vorAbfahrt).
   Ein Vorschlag trägt die Fassung der Annahmen, mit der er gerechnet wurde. Ändert sich bis zum Ja etwas (eine Person, ein Fahrzeug),
   wird neu gerechnet: Der alte Vorschlag wird nicht ausgeführt, sondern gesperrt, und der neue Weg oder die Sackgasse wird erklärt.
   AN.genommen[] = g : { e (für den Rechner), fall, i, o, kurz, titel, per[], stufe, ist[], merk (Stand davor, für „Zurücknehmen“), fest } */
const NEHMEN = (() => {
  let V = null; const JETZT = ZUSATZ.kern.jetzt, STUFEN = ['Abfahrt', 'Ankunft auf der Baustelle', 'Gearbeitete Stunden', 'Leistungsnachweis', 'Rechnung'];
  const zeile = (z, t, x = '', k = '') => `<div class="log oz" style="--t:${TC[z] || C.soft}"><i class="pkt" style="color:${TC[z] || C.soft}"></i><span><b>${t}</b>${x ? `<br><small>${x}</small>` : ''}${k}</span></div>`;
  const wegeVon = r => (!r || !r.gelesen ? [] : r.plaene ? KOMB() : ALT(r)), name = q => (q.p >= 0 ? NM(q.p) : PN[q.rolle] || 'Einsatzleitung');
  /* Wer antworten muss, und bis wann: spätestens zur Abfahrt (Schichtbeginn minus Fahrzeit, wenn die Entfernung bekannt ist) */
  function personen(o, rolle) {
    const m = new Map(), x = o.x;
    for (const s of x.wahl) for (const q of s.bes) { if (q.p < 0) continue; const e = m.get(q.p) || { p: q.p, ids: [], bis: Infinity, b: s.b, stand: 'wartet' }, fz = KOSTEN.fahrzeit(q.p, s.b); e.ids.push(s.id); e.bis = Math.min(e.bis, Math.max(JETZT, s.beginn - (fz || 0))); m.set(q.p, e); }
    if (m.size) return [...m.values()];
    return [{ p: -1, rolle: rolle || (x.f.length ? 'fp' : PKEY[(x.hand[0] || {}).profil] || 'el'), ids: x.wahl.map(s => s.id), bis: x.wahl.length ? Math.max(JETZT, Math.min(...x.wahl.map(s => s.beginn))) : JETZT, stand: 'wartet' }];
  }
  /* Die Prüfung direkt vor dem Handeln: Zeiten, Qualifikation, Weg, Fahrzeug und Plätze, Material, Unterkunft */
  function pruefliste(o) {
    if (o.x.statisch) return [['Handgriff der App', 'ok', 'Der Rechenkern rechnet dafür keine Stunden. Beim Ja öffnet die App den passenden Bildschirm.']];
    const x = o.x, l = [], spaet = x.wahl.filter(s => s.beginn > s.von), B = k => x.bed.find(q => q.key === k) || {}, T = { gut: 'in Ordnung', achtung: 'noch zu bestätigen', rot: 'blockiert' };
    l.push(['Zeiten', spaet.length ? 'w' : 'ok', 'Ruhezeit und Wochenstunden sind eingehalten.' + (spaet.length ? ' ' + zahl(spaet.length, 'Schicht kann', 'Schichten können') + ' erst später beginnen: ' + spaet.slice(0, 2).map(s => KERN.berlinTeile(s.beginn).uhr + ' statt ' + KERN.berlinTeile(s.von).uhr + ' Uhr').join(', ') + '.' : '')]);
    const gr = [...new Set(x.wahl.flatMap(s => s.bes.flatMap(q => q.gr)))], fn = [...new Set(x.wahl.flatMap(s => s.bes.map(q => q.fn)))];
    l.push(['Qualifikation', gr.length ? 'w' : 'ok', fn.length ? 'Gebraucht: ' + fn.join(', ') + '. ' + (gr.length ? 'Offen: ' + gr.slice(0, 3).join(', ') + '.' : 'Alle Nachweise gelten.') : 'Kein Personenwechsel.']);
    const wege = personen(o).filter(q => q.p >= 0).map(q => { const s = x.wahl.find(y => y.id === q.ids[0]), fz = KOSTEN.fahrzeit(q.p, s.b); return { p: q.p, fz, ab: fz == null ? null : s.beginn - fz, beginn: s.beginn, art: KOSTEN.strecke(q.p, s.b).art }; }), gesch = wege.filter(q => q.art === 'geschaetzt').length;
    l.push(['Weg', wege.some(q => q.fz == null) || gesch ? 'w' : 'ok', wege.length ? wege.slice(0, 3).map(q => NM(q.p) + ': ' + (q.fz == null ? 'Entfernung nicht gelesen' : (q.ab <= JETZT ? 'muss sofort los' : 'Abfahrt spätestens ' + uhrM(q.ab)) + (q.art === 'geschaetzt' ? ' (Entfernung geschätzt)' : q.art === 'annahme' ? ' (deine Entfernung)' : ''))).join(' · ') + (wege.length > 3 ? ' · und ' + (wege.length - 3) + ' weitere' : '') + `. Annahme: ${AN.kmh} km/h.` : 'Keine zusätzliche Fahrt.']);
    const fz = x.wahl.filter(s => s.fz && s.fz.art !== 'bleibt');
    l.push(['Fahrzeug und Plätze', fz.some(s => !s.fz.sicher) ? 'w' : 'ok', fz.length ? [...new Set(fz.map(s => s.fz.text || FZN(s.fz.f)))].slice(0, 2).join(' · ') : 'Kein Fahrzeug wechselt.']);
    l.push(['Material', B('material').d === 'rot' ? 'x' : B('material').d === 'achtung' ? 'w' : 'ok', B('material').d ? 'Material für diese Schichten: ' + T[B('material').d] + '.' : 'Für diese Schichten ist kein Material eingetragen.']);
    const uk = [...new Set(x.wahl.flatMap(s => s.bes.map(q => (q.uk && !/nicht/.test(q.uk.art) ? q.uk.text || q.uk.art : ''))).filter(Boolean))];
    const kn7 = KOSTEN.von(x);
    l.push(['Unterkunft', B('unterkunft').d === 'rot' ? 'x' : uk.length || kn7.naechte ? 'w' : 'ok', uk.length ? uk.slice(0, 2).join(' · ') : kn7.naechte ? 'Bett nötig für ' + zahl(kn7.naechte, 'Nacht', 'Nächte') + ' (' + KOSTEN.bettKurz() + '). In der App ist dafür kein Bett vergeben: vor der Abfahrt zu klären.' : 'Kein Bett nötig.']);
    return l;
  }
  /* Eine Zusage ist keine Abfahrt. Was für diese Schichten vor der Abfahrt noch offen ist: [Punkt, Satz]. Blockiert oder noch zu bestätigen sperrt ; eine Entfernung,
     die niemand kennt, auch. Nur ein Hinweis bleibt: ein späterer Beginn, eine geschätzte Entfernung. „Geklärt (Probe)“ löst einen Punkt, aber nie einen unbekannten Weg. */
  const mitWahl = (o, wahl) => ({ ...o, x: { ...o.x, wahl } });
  function vorAbfahrt(o, klar = []) {
    if (o.x.statisch || !o.x.wahl.length) return [];
    return pruefliste(o).filter(q => q[1] !== 'ok' && (q[0] === 'Zeiten' ? false : q[0] === 'Weg' ? o.x.wahl.some(s => s.bes.some(b => b.p >= 0 && KOSTEN.fahrzeit(b.p, s.b) == null)) : !klar.includes(q[0]))).map(q => [q[0], q[2]]);
  }
  const offenG = g => vorAbfahrt(mitWahl(g.o, bleibt(g)), g.klar);
  function klaeren(gi, punkt) {
    const g = AN.genommen[gi]; if (!g || g.verfallen || g.stufe < 1 || punkt === 'Weg' || !offenG(g).some(q => q[0] === punkt)) return;
    g.klar = [...(g.klar || []), punkt]; PROT.neu({ art: 'annahme', titel: 'Als geklärt angenommen (Probe): ' + punkt, grund: g.kurz, fall: g.fall, wer: 'du' }); AN.geaendert(); zeig(gi);
  }
  const schritteH = o => (o.x.wahl.length ? o.x.wahl.slice(0, 24).map((s, i) => `<div class="log" style="--t:${C.lila}"><time>${i + 1}.</time>${ico(s.bes.length ? 'user' : 'car')}<span><b>${s.bn}</b> · ${zeitW(s.von, s.bis)}<br><small>${[...s.bes.map(q => NM(q.p) + ' (' + q.fn + ') springt ein'), s.fz && s.fz.art !== 'bleibt' ? 'Fahrzeug ' + FZN(s.fz.f) : ''].filter(Boolean).join(' · ')} · ${stdM(s.min)}</small></span></div>`).join('') : o.s.slice(0, 12).map((q, i) => `<div class="log" style="--t:${C.lila}"><time>${i + 1}.</time>${ico('check')}<span>${q[0]}</span></div>`).join(''));
  /* ---------- 1 · Der Vorschlag im Fenster ---------- */
  function oeffnen() {
    let f, r, i, l, kurz, fall = null;
    if (S.modus === 2 && S.sim === 3) { f = { art: 'woche' }; r = R.woche(); l = KOMB(); i = Math.min(S.wert, l.length - 1); kurz = l[i] ? l[i].t : ''; }
    else if (S.modus === 2 && S.sim === 1) { const q = zielSchritte(); if (!q || !q.n.length) return toast('Für dieses Ziel ist kein Schritt gerechnet.'); f = { art: 'bau', ids: q.n.map(s => s.id).sort() }; r = R.hole(f); if (!r) { toast('Die gewählten Schritte werden für die Übernahme geprüft …'); const h = () => { R.hoerer.splice(R.hoerer.indexOf(h), 1); if (R.hole(f)) oeffnen(); }; R.hoerer.push(h); return; } l = ALT(r); i = 0; kurz = 'Ziel +' + komma(q.H) + ' Std.'; }
    else { if (!hatFall()) return; fall = S.fall; l = opts(); i = Math.min(S.opt, l.length - 1); kurz = 'Weg ' + ABC(i); if (GERECHNET(fall)) { f = { art: 'fall', id: fall }; r = RF(); } else { f = null; r = { gelesen: true }; } }
    if (!r) return toast('Die Rechnung läuft noch. Gleich geht es weiter.'); const o = l[i]; if (!o) return toast('Hier gibt es keinen Weg zum Übernehmen.');
    const da = AN.genommen.find(g => g.fp === o.x.fp && g.fall === fall && !g.verfallen); if (da) return zeig(AN.genommen.indexOf(da));
    V = { f, i, o, kurz, fall, rolle: f ? '' : F().werc, fassung: AN.nr, fp: o.x.fp, wer: 'du', alt: l.filter(x => x !== o).map((x, k) => x.n + ' (' + std(x.std) + ')') }; vFenster();
  }
  function vFenster(warte) {
    const o = V.o, per = personen(o, V.rolle), neu = AN.nr !== V.fassung && !!V.f, st = !!o.x.statisch;
    fenster('Das passiert nach deinem Ja', `<p><b>${V.kurz}: ${o.n}</b></p>${st ? (o.t ? `<p>${o.t}</p>` : '') : `<div class="kz4 drei"><div class="kz" style="--t:${C.mint}"><b>${std(o.std)}</b><small>möglich</small></div><div class="kz" style="--t:${C.gelb}"><b>${std(o.std)}</b><small>noch zu bestätigen</small></div><div class="kz" style="--t:${C.ink}"><b>0 Std.</b><small>sicher, bis jemand zusagt</small></div></div>`}<h3 class="grp">Geprüft direkt vor dem Ja</h3>${pruefliste(o).map(q => zeile(q[1], q[0], q[2])).join('')}<h3 class="grp">Das wird angefragt</h3><div class="ueb">${schritteH(o)}</div><h3 class="grp">Wer antworten muss</h3>${per.map(q => zeile('w', name(q), 'Antwort nötig bis ' + (q.bis <= JETZT ? 'sofort' : uhrM(q.bis)) + ' · ' + zahl(q.ids.length, 'Schicht', 'Schichten'))).join('')}<p class="kleinp">${KOSTEN.zeile(o.x)}</p>${st ? '' : `<div class="probe"><h3>Probe: Bis zum Ja ändert sich etwas</h3><p class="kleinp">So prüfst du, ob ein veralteter Vorschlag gesperrt wird.</p><div class="chips">${o.x.f.map(f => `<button data-do="probeWeg:fz:${f}" ${AN.fz[f] ? 'disabled' : ''}>${FZN(f)} fällt aus</button>`).join('')}${o.x.p.slice(0, 4).map(p => `<button data-do="probeWeg:ab:${p}" ${AN.ab[p] ? 'disabled' : ''}>${NM(p)} sagt vorher ab</button>`).join('')}</div></div>`}${neu ? `<p class="ro">Seit dem Rechnen hat sich etwas geändert (Fassung ${V.fassung} → ${AN.nr}). Vor dem Ja wird neu geprüft.</p>` : ''}${warte ? warteT('Vor dem Ja wird neu gerechnet …') : ''}<p class="hinw">${ico('info')}${ENTW} Es geht auch keine Nachricht hinaus.</p>${INAPP.knopf('inapp', V.fp)}<div class="paar" style="margin-top:14px">${kn('zu', 'Abbrechen', '', 'neben')}${kn('ja', INAPP.geht() ? 'Nur in der Probe' : 'Ja, übernehmen', 'check', INAPP.geht() ? 'neben' : 'haupt', warte ? 'disabled' : '')}</div>`);
  }
  /* ---------- 2 · Das Ja: erst neu prüfen, dann handeln ---------- */
  function ja() {
    if (!V) return; if (!V.f) return ausfuehren(V.i, V.o); const r = R.hole(V.f);
    if (!r) { vFenster(1); const h = () => { R.hoerer.splice(R.hoerer.indexOf(h), 1); if (V) ja(); }; R.hoerer.push(h); return; }
    const l = wegeVon(r), k = l.findIndex(o => o.x.fp === V.fp); if (k < 0) return gesperrt(r, l);
    ausfuehren(k, l[k]);
  }
  function gesperrt(r, l) {
    const g = []; V.o.x.p.forEach(p => { if (AN.ab[p]) g.push(NM(p) + ' springt nicht mehr ein.'); else if (AN.aus[p]) g.push(NM(p) + ' fällt aus.'); }); V.o.x.f.forEach(f => { if (AN.fz[f]) g.push('Fahrzeug ' + FZN(f) + ' fällt aus.'); }); if (!g.length) g.push('Mit dem heutigen Stand findet der Rechenkern diesen Weg nicht mehr.');
    PROT.neu({ art: 'blockiert', titel: 'Nicht ausgeführt: ' + V.kurz + ' ist veraltet', grund: g.join(' '), fall: V.fall, wer: V.wer });
    fenster('Nicht ausgeführt: Der Vorschlag ist veraltet', `<div class="sperre">${ico('lock')}<span><b>${V.kurz} wird nicht ausgeführt.</b><small>Gerechnet mit Fassung ${V.fassung} der Annahmen. Jetzt gilt Fassung ${AN.nr}.</small></span></div>${g.map(t => zeile('x', t)).join('')}<p><b>Es ist nichts hinausgegangen.</b> Vor jeder Anfrage rechnet der Zwilling neu.</p><h3 class="grp">Neu gerechnet</h3>${l.length ? l.slice(0, 3).map((o, i) => zeile('b', (r.plaene ? o.t : 'Weg ' + ABC(i)) + ': ' + o.n, std(o.std) + ' gerettet, davon ' + std(o.si) + ' sicher · ' + (o.x.p.length ? o.x.p.map(NM).join(', ') : 'ohne Personenwechsel') + (o.x.f.length ? ' · ' + o.x.f.map(FZN).join(', ') : ''))).join('') : zeile('x', 'Sackgasse: ' + (r.gelesen ? (r.ohne ? r.ohne.text : 'Es gibt keinen Weg mehr.') : r.grund), r.gelesen && r.ohne ? r.ohne.gruende.slice(0, 4).join(' · ') : '')}<div class="paar" style="margin-top:14px">${kn('zu', 'Schließen', '', 'neben')}${kn('neuAnsehen', l.length ? 'Neue Wege ansehen' : 'Zum Fall', 'sim')}</div>`);
  }
  function ausfuehren(k, o, still) {
    const merk = { ab: { ...AN.ab }, aus: { ...AN.aus }, fz: { ...AN.fz }, gewaehlt: { ...AN.gewaehlt }, genommen: AN.genommen.slice(), S: (({ modus, sim, opt, wert, fall, t, spielt, zi, zh, zk, haus, folgen, merk }) => ({ modus, sim, opt, wert, fall, t, spielt, zi, zh, zk, haus, folgen, merk }))(S) };
    const g = { e: V.f ? { f: V.f, an: AN.s(), rang: o.x.rang, weg: [] } : null, weg: [], fall: V.fall, i: k, o, kurz: V.kurz, titel: o.n, fp: o.x.fp, per: personen(o, V.rolle), stufe: 0, ist: [], merk, fest: { ab: [], aus: [], fz: [] }, wer: V.wer, verfallen: false,
      kurzwort() { return this.verfallen ? 'verfallen' : this.per.some(q => q.stand === 'wartet') ? 'angefragt' : this.per.some(q => q.stand === 'nein') ? 'zum Teil zugesagt' : !this.ist.length && offenG(this).length ? 'zugesagt, Abfahrt gesperrt' : 'zugesagt'; },
      wort() { return this.verfallen ? 'verfallen: Die Zusage kam nicht' : this.per.some(q => q.stand === 'wartet') ? 'angefragt, die Antwort fehlt noch' : this.per.some(q => q.stand === 'nein') ? 'zum Teil zugesagt' : this.ist.length ? 'zugesagt, ' + STUFEN[this.ist.length - 1] + ' gemeldet' : offenG(this).length ? 'zugesagt in der Probe, aber die Abfahrt bleibt gesperrt' : 'zugesagt in der Probe'; } };
    PROT.neu({ art: 'vorschlag', titel: 'Gewählt: ' + V.kurz + ' · ' + o.n + ' · ' + std(o.std), grund: (o.w || []).slice(0, 2).join(' ') || 'Erster Weg des Rechenkerns.', alt: V.alt || [], fall: V.fall, wer: V.wer, personen: o.x.p });
    PROT.neu({ art: 'pruefung', titel: 'Vor dem Ja geprüft: ' + pruefliste(o).map(q => q[0] + (q[1] === 'ok' ? ' in Ordnung' : q[1] === 'w' ? ' offen' : ' blockiert')).join(', '), fall: V.fall, wer: V.wer });
    g.per.forEach(q => PROT.neu({ art: 'anfrage', titel: 'Anfrage an ' + name(q) + ': wartet auf Antwort bis ' + (q.bis <= JETZT ? 'sofort' : uhrM(q.bis)), fall: V.fall, wer: V.wer }));
    AN.genommen.push(g); if (g.fall) AN.gewaehlt[g.fall] = k; const idx = AN.genommen.length - 1; V = null; zuF(); AN.geaendert();
    if (!still) { if (g.fall) { S.modus = 0; S.merk = null; S.haus = ''; S.folgen = 0; S.fall = g.fall; const d = F().s.findIndex(q => q.art === 'danach'); if (d >= 0) S.t = d * DAU + .02; S.spielt = false; kopf(); malen({ alles: true, oben: true }); } toast(g.kurz + ' ist übernommen. ' + zahl(g.per.length, 'Anfrage wartet', 'Anfragen warten') + ' auf Antwort. ' + ENTW, ['rueck', 'Zurücknehmen']); }
    return idx;
  }
  /* ---------- 3 · Antworten und Ausführung, in der Probe ---------- */
  const bleibt = g => g.o.x.wahl.filter(s => !g.weg.includes(s.id)), sicherIds = () => { const s = new Set(); for (const g of AN.genommen) for (const w of bleibt(g)) if (g.per.every(q => !q.ids.includes(w.id) || q.stand === 'ja') && !vorAbfahrt(mitWahl(g.o, [w]), g.klar).length) s.add(w.id); return s; };
  const minuten = g => { const b = bleibt(g), sicher = sicherIds(); return { alle: g.o.x.wahl.reduce((n, s) => n + s.min, 0), offen: b.filter(s => !sicher.has(s.id)).reduce((n, s) => n + s.min, 0), sicher: b.filter(s => sicher.has(s.id)).reduce((n, s) => n + s.min, 0), weg: g.o.x.wahl.filter(s => g.weg.includes(s.id)).reduce((n, s) => n + s.min, 0) }; };
  function antwort(gi, pi, jaWort) {
    const g = AN.genommen[gi], q = g && g.per[pi]; if (!q || q.stand !== 'wartet') return;
    if (jaWort) { q.stand = 'ja'; PROT.neu({ art: 'antwort', titel: 'Zusage (Probe): ' + name(q), fall: g.fall, wer: 'du' }); }
    else { q.stand = 'nein'; g.weg = [...new Set([...g.weg, ...q.ids])]; if (g.e) g.e = { ...g.e, weg: g.weg }; if (q.p >= 0 && !AN.ab[q.p]) { AN.ab[q.p] = 1; g.fest.ab.push(q.p); } g.verfallen = g.o.x.statisch ? true : !bleibt(g).length; PROT.neu({ art: 'absage', titel: 'Absage (Probe): ' + name(q), grund: (g.verfallen ? g.kurz + ' ist verfallen. ' : 'Der Rest von ' + g.kurz + ' bleibt. ') + 'Die betroffenen Schichten werden neu gerechnet.', fall: g.fall, wer: 'du' }); }
    if (g.per.every(x => x.stand !== 'wartet')) g.stufe = 1; AN.geaendert(); zeig(gi);
  }
  /* Abfahrt, Ankunft, Stunden, Nachweis, Rechnung: in der Probe als geschehen annehmen ; spaet = Minuten Verspätung bei der Ankunft */
  function weiter(gi, spaet) {
    const g = AN.genommen[gi]; if (!g || g.stufe < 1 || g.verfallen || g.ist.length >= STUFEN.length) return; if (!g.ist.length && offenG(g).length) return zeig(gi); const n = g.ist.length, m = minuten(g), b = bleibt(g), leute = new Set(b.flatMap(s => s.bes.map(q => q.p))).size || 1, vor = g.ist.reduce((a, x) => a + (x.spaet || 0), 0);
    const fehl = (vor + (spaet || 0)) * leute, er = KOSTEN.erloes({ wahl: b }), satz = KOSTEN.darf() ? er.satz : null, t = [
      () => 'Abgefahren' + (spaet ? ', ' + spaet + ' Min. später als nötig' : ', rechtzeitig'),
      () => 'Angekommen' + (spaet ? ', ' + spaet + ' Min. nach Schichtbeginn' : ', pünktlich zum Schichtbeginn'),
      () => 'Gearbeitet: ' + stdM(m.sicher - fehl) + ' von ' + stdM(m.sicher) + ' geplanten' + (fehl ? ' (' + stdM(fehl) + ' weniger)' : ''),
      () => 'Leistungsnachweis über ' + stdM(m.sicher - fehl) + ' ist eingegangen',
      () => (fehl ? 'Abweichung zur Probe: ' + stdM(fehl) + ' weniger' + (satz ? ', das sind ' + KOSTEN.zahlE(Math.round(fehl / 60 * satz * 100) / 100) + ' weniger Erlös (Preis der Funktion im Vertrag)' : er.satz ? '. Den Betrag sieht die Geschäftsführung' : '. Für diese Baustelle ist kein Vertrag mit Preis gelesen: Der Betrag fehlt') : 'Keine Abweichung zur Probe: Die Stunden stimmen') + '.'][n]();
    g.ist.push({ t, spaet: spaet || 0 }); PROT.neu({ art: 'ausfuehrung', titel: STUFEN[n] + ' (Probe): ' + t, fall: g.fall, wer: 'du' }); zeig(gi); malen({ alles: true });
  }
  function zurueck(gi) {
    const g = AN.genommen[gi == null ? AN.genommen.length - 1 : gi]; if (!g) return; const m = g.merk; $('toast').hidden = true; zuF();
    AN.ab = { ...m.ab }; AN.aus = { ...m.aus }; AN.fz = { ...m.fz }; AN.gewaehlt = { ...m.gewaehlt }; AN.genommen = m.genommen.slice();
    PROT.neu({ art: 'zurueck', titel: g.kurz + ' zurückgenommen. Es gilt wieder der Stand vor der Übernahme.', fall: g.fall, wer: 'du' }); AN.geaendert(); Object.assign(S, m.S); kopf(); malen({ alles: true, oben: true }); toast('Zurückgenommen. Es gilt wieder der Stand vor der Übernahme.');
  }
  const alleZurueck = () => { if (AN.genommen.length) { const m = AN.genommen[0].merk; AN.ab = { ...m.ab }; AN.aus = { ...m.aus }; AN.fz = { ...m.fz }; AN.gewaehlt = { ...m.gewaehlt }; AN.genommen = []; } };
  /* ---------- 4 · Der Stand einer Übernahme ---------- */
  const kopfG = g => { const m = minuten(g); return `<div class="kz4 drei"><div class="kz" style="--t:${C.mint}"><b>${stdM(m.sicher)}</b><small>sicher (zugesagt und geklärt)</small></div><div class="kz" style="--t:${C.gelb}"><b>${stdM(m.offen)}</b><small>noch offen</small></div><div class="kz" style="--t:${m.weg ? C.rot : C.soft}"><b>${stdM(m.weg)}</b><small>verfallen</small></div></div>`; };
  function zeig(gi) {
    const g = AN.genommen[gi]; if (!g) return zuF(); const n = g.ist.length, offen = g.stufe >= 1 && !g.verfallen && !n ? offenG(g) : [], kann = g.stufe >= 1 && !g.verfallen && n < STUFEN.length && !offen.length, rueckfall = g.fall && g.per.some(q => q.stand === 'nein');
    fenster('Stand der Übernahme', `<p><b>${g.kurz}: ${g.titel}</b> · ${g.wer === 'autopilot' ? 'vom Autopilot' : 'von dir'} übernommen. ${g.wort()[0].toUpperCase() + g.wort().slice(1)}.</p>${kopfG(g)}<h3 class="grp">Vorschlag und Prüfung</h3>${zeile('ok', 'Vorschlag gewählt', (g.o.w || []).slice(0, 1).join(' '))}${zeile('ok', 'Direkt vor dem Ja geprüft', 'Zeiten, Qualifikation, Weg, Fahrzeug, Material, Unterkunft')}<h3 class="grp">Anfragen</h3>${g.per.map((q, i) => zeile(q.stand === 'ja' ? 'ok' : q.stand === 'nein' ? 'x' : 'w', name(q), q.stand === 'ja' ? 'hat zugesagt (Probe)' : q.stand === 'nein' ? 'hat abgesagt (Probe)' : 'Anfrage wartet · Antwort nötig bis ' + (q.bis <= JETZT ? 'sofort' : uhrM(q.bis)), q.stand === 'wartet' ? `<div class="paar eng">${kn('antwort:' + gi + ':' + i + ':1', 'Zusage (Probe)', 'check', 'neben')}${kn('antwort:' + gi + ':' + i + ':0', 'Absage (Probe)', 'close', 'neben')}</div>` : '')).join('')}${rueckfall ? `<p class="ro">Nach der Absage sind die Schichten neu gerechnet. ${g.verfallen ? g.kurz + ' ist verfallen.' : 'Der Rest bleibt übernommen.'}</p>${kn('neuAnsehen', 'Rückfall ansehen', 'sim', 'neben')}` : ''}${offen.length ? `<h3 class="grp">Die Abfahrt bleibt gesperrt</h3><p class="kleinp">Eine Zusage ist noch keine Abfahrt. Das fehlt vor der Abfahrt:</p>${offen.map(([a, b]) => zeile('x', a, b, a === 'Weg' ? '' : `<div class="paar eng">${kn('nklar:' + gi + ':' + a, 'Geklärt (Probe)', 'check', 'neben')}</div>`)).join('')}` : ''}<h3 class="grp">Ausführung und Ergebnis</h3>${STUFEN.map((t, i) => (i < n ? zeile(g.ist[i].spaet ? 'w' : 'ok', t, g.ist[i].t) : zeile('b', t, i === n && kann ? 'als Nächstes' : !i && offen.length ? 'gesperrt, bis alles geklärt ist' : 'kommt noch', i === n && kann ? `<div class="paar eng">${kn('nweiter:' + gi + ':0', 'Wie geplant (Probe)', 'check', 'neben')}${i < 2 ? kn('nweiter:' + gi + ':30', '30 Min. später (Probe)', 'clock', 'neben') : ''}</div>` : ''))).join('')}${g.stufe < 1 ? '<p class="kleinp">Abfahrt, Ankunft, Stunden, Nachweis und Rechnung folgen erst nach den Antworten.</p>' : ''}<p class="hinw">${ico('info')}${ENTW} Zusage, Absage und Ausführung sind hier nur angenommen.</p>${g.verfallen ? '' : INAPP.knopf('inappG:' + gi, g.fp)}<div class="paar" style="margin-top:14px">${kn('nzurueck:' + gi, 'Zurücknehmen', 'undo', 'neben')}${kn('protokoll', 'Protokoll', 'memo', 'neben')}</div><div class="paar" style="margin-top:8px">${kn('zu', 'Schließen', 'check')}</div>`);
  }
  /* für die Tafeln: der Stand eines übernommenen Weges in einem Block */
  const block = g => { const gi = AN.genommen.indexOf(g), m = minuten(g); return `<div class="nblock" style="--t:${g.verfallen ? C.rot : g.per.some(q => q.stand === 'wartet') ? C.gelb : C.mint}"><div class="split"><b>${g.kurz} ist übernommen</b>${chip(g.verfallen ? 'verfallen' : g.per.some(q => q.stand === 'wartet') ? 'wartet auf Antwort' : !g.ist.length && offenG(g).length ? 'Abfahrt gesperrt' : 'zugesagt', g.verfallen ? C.rot : g.per.some(q => q.stand === 'wartet') || (!g.ist.length && offenG(g).length) ? C.gelb : C.mint)}</div><p>${g.titel}. Sicher: ${stdM(m.sicher)} · noch offen: ${stdM(m.offen)}${m.weg ? ' · verfallen: ' + stdM(m.weg) : ''}</p><div class="paar eng">${kn('nehmenZeig:' + gi, 'Stand ansehen', 'next', 'neben')}${kn('nzurueck:' + gi, 'Zurücknehmen', 'undo', 'neben')}</div></div>`; };
  const von = fall => AN.genommen.find(g => g.fall === fall && !g.verfallen) || AN.genommen.find(g => g.fall === fall) || null;
  /* für den Autopilot: einen Weg eines Falls übernehmen. Dieselbe Prüfung, dasselbe Protokoll. */
  function los(fallId, i, o = {}) {
    const ger = GERECHNET(fallId), fo = ger ? null : FALLE(fallId), r = ger ? R.fall(fallId) : { gelesen: true }; if (!r) return { ok: false, grund: 'Die Rechnung läuft noch.' };
    const l = ger ? ALT(r) : ((fo && fo.f && fo.f.opt) || []).map(statO), w = l[i]; if (!w) return { ok: false, grund: 'Diesen Weg gibt es mit dem heutigen Stand nicht.' };
    if (AN.genommen.some(g => g.fall === fallId && !g.verfallen)) return { ok: false, grund: 'Für diesen Fall ist schon ein Weg übernommen.' };
    V = { f: ger ? { art: 'fall', id: fallId } : null, i, o: w, kurz: 'Weg ' + ABC(i), fall: fallId, rolle: ger ? '' : (fo && fo.werc) || '', fassung: AN.nr, fp: w.x.fp, wer: o.wer || 'du', alt: l.filter(x => x !== w).map(x => x.n + ' (' + std(x.std) + ')') };
    return { ok: true, index: ausfuehren(i, w, true) };
  }
  los.statisch = true;   /* auch Fälle ohne gerechnete Stunden (Handgriffe der App) */
  ACT.nehmen = oeffnen; ACT.ja = ja; ACT.rueck = () => zurueck(); ACT.nzurueck = n => zurueck(n); ACT.nehmenZeig = n => zeig(n); ACT.antwort = (n, v, w, s) => antwort(n, +w, s.split(':')[3] === '1'); ACT.nweiter = (n, v, w) => weiter(n, +w); ACT.nklar = (n, v, w, s) => klaeren(n, s.split(':').slice(2).join(':'));
  ACT.probeWeg = (n, v, w) => { AN.setze(v, +w, 1); if (V) vFenster(); };
  ACT.neuAnsehen = () => { const f = V && V.f; V = null; zuF(); S.haus = ''; S.einst = ''; if (f && f.art === 'woche') S.sim = 3; else if (f && f.art === 'bau') S.sim = 1; else S.sim = 0; S.opt = Math.max(0, rat()); if (S.modus === 2) malen({ alles: true, oben: true }); else modus(2); };
  return { oeffnen, ja, zurueck, alleZurueck, zeig, block, von, los, sicherIds, minuten, pruefliste, vorAbfahrt, offenG, personen, antwort, weiter, STUFEN, get vorschlag() { return V; } };
})();
