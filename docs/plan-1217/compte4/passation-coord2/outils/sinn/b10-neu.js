/* Tafel der Vorschau. Die erste Ansicht beantwortet eine Frage: Was passiert, wenn niemand handelt?
   Fünf Karten (+1 Std., heute, 7, 30, 90 Tage). Jede nennt das wichtigste Risiko mit Baustelle und Zeit, die offene Karte sagt dazu, was verloren geht,
   was hilft und was sonst noch kommt. Alles andere steht hinter „Mehr zur Vorhersage“: bestätigter Stand, Stunden je Bahnhof, Grundlage, Annahmen
   und „Vorhersage gegen Ist“ (Motor 6). Eine festgehaltene Vorhersage wird nie geändert ; was nie nachgerechnet werden konnte, heißt so, nie 0. */
function pVoraus() {
  const K = RE.m.kommt.k, t = S.vk ? 1 : 0, GER = DATUM + ', ' + RE.m.kommt.um + ' Uhr';
  const reiter = `<div class="vkt" role="tablist">${['Was kommt', 'Vorhersage gegen Ist'].map((n, i) => `<button role="tab" aria-selected="${t === i}" class="${t === i ? 'an' : ''}" data-do="vk:${i}">${n}</button>`).join('')}</div>`;
  return t ? vIst(K, reiter) : vKommt(K, reiter, GER);
}
/* ---------- VORAUSK: je Zeitraum die Risiken in klaren Sätzen ----------
   Quellen: der gerechnete Wochenplan (R.woche, mit den Annahmen der Probe), die roten Zeilen der Vorschau (RE.m.kommt.k.h[0].rot), die Fälle (FALL), die Fristen mit
   Datum (k.fr) und die festgehaltenen Abwesenheiten (ZUSATZ.kom.n3). Jede Zahl kommt aus einer dieser Quellen. Jede Sache steht in genau einem Zeitraum: dort, wo sie zuerst eintritt.
   Ein Risiko: { t: Titel, x: was ohne Handeln passiert, std, fall, haus, b, l: Schichten, art, rang } */
const VORAUSK = (() => {
  const KL = () => (typeof KLAR !== 'undefined' ? KLAR : null), L = x => (Array.isArray(x) ? x : []), K = () => RE.m.kommt.k, J = () => ZUSATZ.kern.jetzt;
  const FNW = { 100: 'Sicherungsposten', 150: 'Sakra', 175: 'Sakra Weiche', 200: 'Helfer', 225: 'Arbeiter Weiche', 250: 'Bahnerder', 275: 'Monteur / Lokführer', 300: 'Schaltantragsteller', 325: 'Bahnübergangsposten', 350: 'Hilfs-Bahnübergangsposten', 375: 'Hilfsbediener', 400: 'ATWS-Bediener', 425: 'Weichenschließer / HFE' };
  const RXF = new RegExp('(^|[^\\d.,])(' + Object.keys(FNW).join('|') + ') (?:SI|SA W|SA|HELFER|ARB W|BAE|MO LF|SAS|HBÜP|BÜP|HIB|ATWS BED|WS HFE)(?![A-Za-zÄÖÜäöüß])', 'g');
  /** Codes werden Worte: „1 × 100 SI nicht besetzt“ → „1 × Sicherungsposten nicht besetzt“ */
  const fkt = t => (KL() ? KL().fkt(t) : String(t == null ? '' : t).replace(RXF, (m, v, c) => v + FNW[c]));
  /* ---------- Zeit in Worten ---------- */
  const TAGN = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'], wd = t => { const [y, m, d] = t.split('-').map(Number); return TAGN[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]; }, tagD = t => wd(t) + ' ' + deK(t), tagV = m => KERN.tagVon(m), HEUTE = () => tagV(J()), uhrZ = m => KERN.berlinTeile(m).uhr;
  const tagN = t => (t === HEUTE() ? 'heute' : t === plusT(HEUTE(), 1) ? 'morgen' : tagD(t)), folge = t => t.every((x, i) => !i || x === plusT(t[i - 1], 1));
  /** Tage kurz für den Titel („Do bis So“) und lang für den Satz („Do 24.12. bis So 27.12.“) */
  const tageT = (t, f) => (t.length > 2 && folge(t) ? f(t[0]) + ' bis ' + f(t[t.length - 1]) : und(t.map(f)));
  const ZW = ['', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'], zw = n => ZW[n] || String(n), gr = t => t.charAt(0).toUpperCase() + t.slice(1), runde = v => Math.round(v * 10) / 10;
  /* ---------- Schichten, die ohne Handeln nicht stattfinden ---------- */
  const ausDing = o => { const x = OBJ[o], z = x && /^(\d\d:\d\d)–(\d\d:\d\d) Uhr/.exec(L(x.q)[0] || ''), t = x && /^(\d\d)\.(\d\d)\.(\d{4})/.exec(x.f || ''); if (!z || !t || !KERN.berlinMinuten) return null; const tag = `${t[3]}-${t[2]}-${t[1]}`, von = KERN.berlinMinuten(tag, z[1]); let bis = KERN.berlinMinuten(tag, z[2]); if (bis <= von) bis += 1440; return { bn: x.n, b: BS.findIndex(q => q.n === x.n), von, bis }; };
  function grund(g, o) {
    const t = L(g).map(fkt), k = (OBJ[o] || {}).k || '', fe = t.map(x => /^(\d+) × (.+?) nicht besetzt/.exec(x) || /^(\d+) × (.+?) fällt aus/.exec(x)).filter(Boolean), n = fe.reduce((s, x) => s + +x[1], 0), fn = [...new Set(fe.map(x => x[2]))];
    if (n === 1) return { art: 'platz', was: fn[0] + ' fehlt', fn: fn[0], n };
    if (/Niemand/.test(k)) return { art: 'niemand', was: 'niemand eingeteilt', fn: '', n };
    if (n) return { art: 'platz', was: n + ' Personen fehlen', fn: '', n };
    if (t.some(x => /Fahrzeug/.test(x))) return /TÜV/.test(k) ? { art: 'tuev', was: 'Auto ohne TÜV' } : { art: 'fz', was: 'Fahrzeug fehlt' };
    return { art: 'sonst', was: t[0] || 'Team nicht vollständig' };
  }
  const RXS = /^(?:\d+ Schicht(?:en, zuerst)?: )?(.+?), (?:Mo|Di|Mi|Do|Fr|Sa|So) (\d\d)\.(\d\d)\.(\d{4}), (\d\d:\d\d)–(\d\d:\d\d) Uhr/, FA = { 'absage-gemeldet': 'Absage, Ersatz fehlt', abgesagt: 'Absage, Ersatz fehlt', pflicht: 'Prüfungsschein fehlt', abwesend: 'Person ist abwesend' };
  function schichten() {
    const m = new Map(), jz = J(), w = typeof R !== 'undefined' && R && typeof R.woche === 'function' ? R.woche() : undefined, da = !!(w && w.gelesen), best = new Map(da && w.opt.length ? w.opt[0].wahl.map(x => [x.o, x]) : []);
    const neu = (k, q) => { const a = m.get(k); if (!a) m.set(k, q); else for (const e in q) if (a[e] == null) a[e] = q[e]; };
    if (da) {
      for (const s of w.woche) if (s.off > 0 && s.bis > jz) neu(s.o, { o: s.o, b: s.b, bn: s.bn, von: s.von, bis: s.bis, std: s.off / 60, ...grund(s.gr, s.o) });
      for (const x of best.values()) if (x.bis > jz && !x.bes.length && x.fz && x.fz.art === 'neu') neu(x.o, { o: x.o, b: x.b, bn: x.bn, von: x.von, bis: x.bis, std: x.min / 60, art: 'fz', was: 'Fahrzeug fehlt' });
    }
    /* was die App selbst für heute rot sieht: Hier zählen nur die Stunden, die ab jetzt noch zu retten sind */
    for (const q of L(K().h[0].rot)) { const o = q[5] ? q[5][2] : null, x = o == null ? null : m.get(o) || ausDing(o); if (!x) continue; const fe = /^Es fehlt: (.+?)\.(?: |$)/.exec(q[1] || ''), fn = fe ? fkt(fe[1]) : ''; neu(o, { ...x, o, ...(/Fahrzeug/.test(q[1]) ? { art: 'fz', was: 'Fahrzeug fehlt' } : { art: 'platz', was: fn ? fn + ' fehlt' : 'Person fehlt', fn, n: 1 }) }); Object.assign(m.get(o), { std: q[4] == null ? m.get(o).std : q[4], tun: q[3] || '' }); }
    /* Fälle, die eine Schicht kosten: Absage, fehlender Schein, Abwesenheit, TÜV */
    for (const f of FALL) {
      const so = (/^(absage-gemeldet|abgesagt|pflicht|abwesend|tuev|fahrzeug|niemand|posten)-(?!bedarf)/.exec(f.id) || [])[1]; if (!so) continue; const l = [];
      for (const q of L(f.f.fo)) { const z = RXS.exec(String(q[1] || '')); if (!z || !KERN.berlinMinuten) continue; const tag = `${z[4]}-${z[3]}-${z[2]}`, von = KERN.berlinMinuten(tag, z[5]); let bis = KERN.berlinMinuten(tag, z[6]); if (bis <= von) bis += 1440; if (bis > jz) l.push({ o: q[5] >= 0 ? q[5] : -1, bn: z[1], b: f.f.b, von, bis }); }
      for (const s of l) { const k = s.o >= 0 ? s.o : s.bn + s.von, vor = m.get(k); if (vor) vor.fall = vor.fall || f.id; else if (FA[so]) neu(k, { ...s, art: so === 'pflicht' ? 'schein' : 'absage', was: FA[so], std: f.st ? f.st / l.length : null, fall: f.id }); }
      if (!l.length && f.f.b >= 0) { const z = /^(\d\d)\.(\d\d)\.(\d{4}), (\d\d:\d\d)/.exec(f.f.bis || f.bis || ''); if (z && KERN.berlinMinuten) { const von = KERN.berlinMinuten(`${z[3]}-${z[2]}-${z[1]}`, z[4]); for (const s of m.values()) if (s.b === f.f.b && s.von === von) s.fall = s.fall || f.id; } }
    }
    for (const s of m.values()) { if (!s.fall && s.o >= 0 && typeof kfall === 'function') s.fall = kfall(s.o) || ''; s.weg = best.get(s.o) || null; s.tag = tagV(s.von); s.zr = s.von <= jz + 60 ? 0 : s.tag === HEUTE() ? 1 : 2; }
    return { l: [...m.values()].sort((a, b) => a.von - b.von), rechnet: w === null, da };
  }
  const HAUSF = { fz: 'fuhrpark', tuev: 'fuhrpark', schein: 'verwaltung' }, stdW = h => (h == null ? '' : std(runde(h)));
  /* gleiche Baustelle, gleicher Grund, gleicher Zeitraum: eine Sache */
  function ausSchichten(l, zr) {
    const g = new Map(); for (const s of l.filter(q => q.zr === zr)) { const k = s.bn + '|' + s.was; if (!g.has(k)) g.set(k, []); g.get(k).push(s); }
    return [...g.values()].map(q => {
      const s = q[0], n = q.length, tage = [...new Set(q.map(x => x.tag))].sort(), uhren = [...new Set(q.map(x => uhrZ(x.von)))], h = q.every(x => x.std != null) ? runde(q.reduce((a, x) => a + x.std, 0)) : null, laeuft = s.von <= J();
      const wann = zr === 0 ? (laeuft ? 'jetzt' : 'um ' + uhrZ(s.von)) : (zr === 1 ? 'heute' : tageT(tage, tage.length > 1 ? wd : tagN)) + (uhren.length === 1 ? ' ' + uhren[0] : zr === 1 ? ' ' + und(uhren) : '');
      const fall = (q.find(x => x.fall && FALLE(x.fall)) || {}).fall || '', f = fall ? FALLE(fall) : null, lang = n > 1 ? `${zw(n)} Schichten (${zr === 1 ? 'heute ' + und(uhren) + ' Uhr' : tageT(tage, tagD)})` : laeuft ? 'die Schicht' : `die Schicht ${zr < 2 ? 'heute' : /^morgen$/.test(tagN(s.tag)) ? 'morgen' : 'am ' + tagD(s.tag)} um ${uhrZ(s.von)} Uhr`, wer = f && L(f.f.pn)[0];
      const x = s.art === 'platz' && s.fn ? (laeuft && n === 1 ? `Die Schicht läuft seit ${uhrZ(s.von)} Uhr, ein ${s.fn} fehlt.` : `Für ${lang} ist kein ${s.fn} eingeteilt.`)
        : s.art === 'platz' || s.art === 'niemand' ? (s.art === 'niemand' ? `Für ${lang} ist niemand eingeteilt.` : `Für ${lang} fehlen Personen.`)
          : s.art === 'fz' ? (n > 1 ? `Für ${lang} ist noch kein Fahrzeug da, mit dem das Team fahren darf.` : `Für ${lang} gibt es im Team kein Auto, das fahren darf, oder niemanden, der es fahren darf.`)
            : s.art === 'tuev' ? `Das Auto für ${lang} hat keinen gültigen TÜV und darf nicht fahren.`
              : s.art === 'schein' ? `${wer || 'Eine eingeteilte Person'} hat ${(w => (w ? `keinen gültigen Prüfungsschein „${w}“` : 'keinen gültigen Prüfungsschein'))(((/Prüfungsschein (.+?) fehlt/.exec(fkt(f && f.f.ti)) || [])[1] || '').trim())} und darf ${n > 1 ? `in ${lang.replace('Schichten', 'Schichten')}` : 'so'} nicht arbeiten.`
                : s.art === 'absage' ? (/abwesend/.test(s.was) ? `Für ${lang} fehlt eine Person: Sie ist abwesend.` : `${wer || 'Die eingeteilte Person'} hat für ${n > 1 ? tageT(tage, tagD) : tagD(s.tag)} abgesagt, ein Ersatz fehlt.`) : `${gr(lang)}: ${s.was}.`;
      return { t: `${s.bn} ${wann}: ${s.was}`, x, folge: h ? `Wenn niemand handelt, ${zr === 0 && laeuft ? 'gehen ab jetzt' : 'fallen'} ${stdW(h)} ${zr === 0 && laeuft ? 'verloren' : 'aus'}.` : '', std: h, n, l: q, art: s.art, was: s.was, fn: s.fn || '', fehl: s.n || 1, fall, haus: HAUSF[s.art] || 'einsatzleitung', b: s.b, bn: s.bn, von: s.von, rang: s.art === 'fz' ? 1 : 0 };
    });
  }
  /* ---------- Fristen mit Datum: gleiche Sorte zusammen, mit Worten ---------- */
  const tagF = q => { const m = /^(\d\d)\.(\d\d)\.(\d{4})/.exec(q[3] || ''); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };
  const SORTEN = { schein: ['Prüfungsschein', 'Prüfungsscheine'], nachweis: ['Nachweis', 'Nachweise'], tuev: ['TÜV', 'TÜV'], vers: ['Versicherung', 'Versicherungen'], zusage: ['Zusage', 'Zusagen'], ln: ['Leistungsnachweis', 'Leistungsnachweise'], beleg: ['Tankbeleg', 'Tankbelege'], tank: ['Tankanfrage', 'Tankanfragen'], material: ['Material-Ausgabe', 'Material-Ausgaben'], antrag: ['Antrag', 'Anträge'], bett: ['Unterkunft', 'Unterkünfte'], projekt: ['Projekt', 'Projekte'], rechnung: ['Rechnung', 'Rechnungen'], aufgabe: ['Aufgabe', 'Aufgaben'], wagen: ['Fahrzeug', 'Fahrzeuge'], sonst: ['anderer Punkt', 'andere Punkte'] };
  function sorteF(q) {
    const o = q[5] ? OBJ[q[5][2]] : null, a = o ? o.a : '', t = q[1] + ' ' + q[2], h = HVON[q[0]] || q[0];
    return /^Prüfungsschein/.test(q[1]) ? 'schein' : /TÜV/.test(t) ? 'tuev' : /Versicherung/.test(t) ? 'vers' : /Leistungsnachweis|\bLN\b/.test(t) || h === 'berichte' ? 'ln' : a === 'schicht' ? 'zusage' : /Tankbeleg/.test(t) ? 'beleg' : h === 'kraftstoff' ? 'tank' : h === 'verwaltung' ? 'nachweis' : h === 'material' ? 'material' : /Abwesenheit|Urlaub|Antrag/.test(q[1]) ? 'antrag' : h === 'unterkunft' ? 'bett' : /Rechnung/.test(t) || h === 'finanzen' ? 'rechnung' : h === 'fuhrpark' ? 'wagen' : /^BS |Schichten: /.test(t) || h === 'projektmanager' || h === 'projekte' ? 'projekt' : a === 'aufgabe' || /Aufgabe/.test(t) ? 'aufgabe' : 'sonst';
  }
  const sortenW = l => { const m = new Map(); l.forEach(q => { const s = sorteF(q); m.set(s, (m.get(s) || 0) + 1); }); return [...m].sort((a, b) => b[1] - a[1]).map(([s, n]) => (s === 'tuev' ? `${n} × TÜV` : `${n} ${SORTEN[s][n === 1 ? 0 : 1]}`)); };
  const nachName = q => { const i = q[1].lastIndexOf(' – '); return i > 0 ? q[1].slice(i + 3) : ''; }, zaehl = (l, f) => { const m = new Map(); l.forEach(q => { const k = f(q); if (k) m.set(k, (m.get(k) || 0) + 1); }); return [...m].sort((a, b) => b[1] - a[1]); };
  const scheinFn = q => { const t = /^Prüfungsschein\s*(.*?) – /.exec(q[1]), c = t && /^(\d{3})\b/.exec(t[1]); return !t ? '' : c && FNW[c[1]] ? FNW[c[1]] : fkt(t[1]).trim(); }, ding = (q, f) => (q[5] ? { o: q[5][2] } : {});
  function ausFristen(zr, sch) {
    const T = HEUTE(), bis = [null, T, plusT(T, 7), plusT(T, 30), plusT(T, 90)][zr], ab = [null, T, plusT(T, 1), plusT(T, 8), plusT(T, 31)][zr]; if (!bis) return [];
    const weg = new Set(sch.map(s => s.o)), l = L(K().fr).filter(q => { const t = tagF(q); return t && t >= ab && t <= bis && !(q[5] && weg.has(q[5][2])); }), g = new Map(), out = [], fallV = id => (FALL.find(f => f.id.startsWith(id)) || {}).id || '';
    for (const q of l) { const s = sorteF(q), k = /^(schein|nachweis|tuev|vers|antrag)$/.test(s) ? s + tagF(q) : s; if (!g.has(k)) g.set(k, { s, l: [] }); g.get(k).l.push(q); }
    for (const { s, l: q } of g.values()) {
      const n = q.length, t0 = tagF(q[0]), T0 = tagN(t0), haus = HAUS[HVON[q[0][0]]] ? HVON[q[0][0]] : 'einsatzleitung', wo = zaehl(q, x => (OBJ[(x[5] || [])[2]] || {}).a === 'schicht' ? x[1] : ''), woT = wo.slice(0, 4).map(([a, b]) => a + (b > 1 ? ` (${b})` : '')).join(', ') + (wo.length > 4 ? ' und andere' : ''), basis = { haus, b: -1, n, l: [], art: s, von: 0, std: null, ...ding(q[0]) };
      if (s === 'schein') { const pe = new Set(q.map(nachName).filter(Boolean)).size, fn = zaehl(q, scheinFn), fnT = fn.slice(0, 4).map(([a, b]) => `${b} × ${a}`).join(', ') + (fn.length > 4 ? ' und weitere' : ''), nach = plusT(t0, 1); out.push({ ...basis, rang: 2, gew: n, fehl: n, pers: pe, t: n === 1 ? `${T0}: Prüfungsschein${fn[0] ? ' ' + fn[0][0] : ''} läuft ab` : `${T0}: ${n} Prüfungsscheine laufen ab`, x: n === 1 ? `${nachName(q[0]) || 'Eine Person'} braucht einen neuen Schein${fn[0] ? ` als ${fn[0][0]}` : ''}.` : `Betroffen ${pe === 1 ? 'ist 1 Person' : `sind ${pe} Personen`}: ${fnT}.`, folge: `Ohne neuen Schein ${pe === 1 ? 'darf sie' : 'dürfen sie'} ab ${tagD(nach)} nicht mehr in dieser Funktion arbeiten.`, hilfe: `${n === 1 ? 'den neuen Schein' : 'die neuen Scheine'} jetzt anfordern und in der Personalakte ablegen` }); }
      else if (s === 'nachweis') out.push({ ...basis, rang: 2, gew: n, t: n === 1 ? `${T0}: ${fkt(q[0][1].split(' – ')[0])} läuft ab` : `${T0}: ${n} Nachweise laufen ab`, x: `Betroffen: ${[...new Set(q.map(x => fkt(x[1])))].slice(0, 3).join(', ')}.`, folge: '', hilfe: 'den neuen Nachweis anfordern' });
      else if (s === 'tuev') out.push({ ...basis, rang: 2, gew: n, t: `${T0}: TÜV läuft ab, ${n === 1 ? q[0][1] : n + ' Fahrzeuge'}`, x: n === 1 ? '' : `Betroffen: ${q.map(x => x[1]).slice(0, 4).join(', ')}.`, folge: `Danach ${n === 1 ? 'darf das Auto' : 'dürfen diese Autos'} nicht mehr fahren.`, hilfe: `jetzt einen Termin beim TÜV machen` });
      else if (s === 'vers') out.push({ ...basis, rang: 3, gew: n, t: `${T0}: Versicherung läuft ab, ${n === 1 ? q[0][1] : n + ' Fahrzeuge'}`, x: n === 1 ? '' : `Betroffen: ${q.map(x => x[1]).slice(0, 4).join(', ')}.`, folge: 'So steht es in der App. Eine neue Versicherung ist nicht eingetragen.', hilfe: 'die neue Versicherung eintragen' });
      else if (s === 'zusage') { const h = runde(q.reduce((a, x) => a + (x[4] || 0), 0)); out.push({ ...basis, rang: 3, gew: n, std: null, offen: h, fall: fallV('zusage-fehlt'), haus: 'einsatzleitung', t: `${zr === 1 ? 'Heute' : 'Bis ' + tagD(q.map(tagF).sort().pop())}: Zusage fehlt in ${zahl(n, 'Schicht', 'Schichten')}`, x: `Eingeteilte Personen haben noch nicht geantwortet: ${woT}.`, folge: `Sagt jemand ab, fehlt der Ersatz. Daran hängen ${stdW(h)}`, hilfe: 'die Personen jetzt an die Antwort erinnern' }); }
      else if (s === 'beleg') out.push({ ...basis, rang: 5, gew: n, fall: fallV('tankbeleg-fehlt'), t: n === 1 ? 'Ein Tankbeleg fehlt' : `${n} Tankbelege fehlen`, x: 'Das Tankgeld ist gezahlt, der Beleg fehlt noch.', folge: '', hilfe: 'an die Belege erinnern' });
      else if (s === 'tank') out.push({ ...basis, rang: 4, gew: n, fall: fallV('tankanfrage-offen'), t: n === 1 ? 'Eine Tankanfrage wartet auf Antwort' : `${n} Tankanfragen warten auf Antwort`, x: 'Ohne Entscheidung fährt das Team ohne Tankgeld.', folge: '', hilfe: 'die Anfrage entscheiden' });
      else if (s === 'material') out.push({ ...basis, rang: 4, gew: n, t: n === 1 ? `Material: ${q[0][1]} liegt noch im Lager` : `Material liegt noch im Lager: ${q.map(x => x[1]).slice(0, 2).join(', ')}${n > 2 ? ` und ${n - 2} weitere` : ''}`, x: fkt(q[0][2]), folge: '', hilfe: 'das Material ausgeben' });
      else if (s === 'antrag') out.push({ ...basis, rang: 3, gew: n, fall: fallV('antrag-offen'), t: n === 1 ? `Abwesenheit ab ${T0}: Antwort fehlt` : `${n} Abwesenheiten ab ${T0}: Antwort fehlt`, x: 'Der Antrag ist gestellt, entschieden hat noch niemand.', folge: 'Bis dahin ist nicht klar, ob ein Ersatz nötig ist.', hilfe: 'den Antrag entscheiden' });
      else if (s === 'bett') out.push({ ...basis, rang: 4, gew: n, t: n === 1 ? fkt(q[0][1]) : `Unterkunft offen: ${q.map(x => x[1].split(':')[0]).slice(0, 3).join(', ')}${n > 3 ? ' und andere' : ''}`, x: fkt(q[0][2]), folge: '', hilfe: 'klären, wer ein Bett braucht' });
      else if (s === 'projekt' && zr <= 2 && sch.length) continue;   /* „7 von 48 Schichten können so nicht stattfinden“ zählt dieselben Schichten, die oben einzeln stehen */
      else out.push({ ...basis, rang: 5, gew: n, t: n === 1 ? fkt(q[0][1]) + ', bis ' + T0 : `${n} ${SORTEN[s][1]} bis ${tagD(q.map(tagF).sort().pop())}`, x: n === 1 ? fkt(q[0][2]) : `Zuerst: ${fkt(q[0][1])}. ${fkt(q[0][2])}`, folge: '', hilfe: '' });
    }
    /* Wer fehlt in den nächsten Wochen? Aus den Aufnahmen, die die App festhält */
    const N = KOM && KOM.n3; if (N && zr >= 2 && zr <= 3) for (const [montag, kw, art, , r] of L(N.reihen)) { const z = L(r)[L(r).length - 1]; if (art !== 'abwesenheit' || !z || montag < ab || montag > bis || !(z[1] || z[3])) continue; out.push({ haus: 'antraege', b: -1, n: 1, l: [], art: 'abwesend', rang: 4, gew: z[1] || 0, std: null, von: 0, t: `Woche ab ${tagD(montag)}: ${z[1] ? zahl(z[1], 'Person', 'Personen') + ' abwesend' : ''}${z[1] && z[3] ? ', ' : ''}${z[3] ? z[3] + (z[1] ? ' weitere' : '') + (z[3] === 1 ? ' hat' : ' haben') + ' gefragt' : ''}`, x: `Für die KW ${kw} ist noch kein Plan da. Diese Personen fehlen dann.`, folge: '', hilfe: z[3] ? 'die offenen Anträge entscheiden, bevor der Plan entsteht' : 'die Woche ohne sie planen' }); }
    return out;
  }
  /* ---------- Alle Risiken je Zeitraum, das wichtigste zuerst ---------- */
  const nach = (a, b) => a.rang - b.rang || (b.std || 0) - (a.std || 0) || (b.gew || 0) - (a.gew || 0) || a.von - b.von; let M = null;
  function alle() {
    const w = typeof R !== 'undefined' && R && typeof R.woche === 'function' ? R.woche() : undefined; if (M && M.w === w && M.k === K() && performance.now() - M.t < 150) return M.r;
    const s = schichten(), r = [0, 1, 2, 3, 4].map(zr => [...ausSchichten(s.l, zr), ...ausFristen(zr, s.l)].sort(nach)); r.rechnet = s.rechnet; r.da = s.da; M = { t: performance.now(), w, k: K(), r }; return r;
  }
  const liste = i => alle()[i] || [], wahl = i => { const l = liste(i); return l[i === S.hor ? Math.min(S.vr || 0, l.length - 1) : 0] || null; };
  /** der Titel der Karte: das wichtigste Risiko, sonst ein ganzer Satz */
  const LEER = ['In der nächsten Stunde fehlt nichts', 'Heute fehlt sonst nichts', 'In den nächsten 7 Tagen fehlt nichts', 'Bis in 30 Tagen läuft nichts ab', 'Bis in 90 Tagen läuft sonst nichts ab'];
  function titel(i) { const r = liste(i)[0]; if (r) return r.t; if (UNGELESEN.has('motor kommt')) return 'Nicht gelesen'; return alle().rechnet && i < 3 ? 'Wird gerechnet …' : LEER[i]; }
  /* ---------- Was hilft: aus dem gerechneten Plan der Woche, sonst aus dem Fall, sonst der Handgriff der App ---------- */
  function hilfe(r) {
    if (!r) return ''; if (r.hilfe) return gr(r.hilfe) + '.'; if (!r.l.length) return ''; const w = r.l.filter(s => s.weg), n = r.l.length, nur = k => (k < n ? ` (${k} von ${n} Schichten)` : '');
    const pe = w.filter(s => s.weg.bes.length), p = [...new Set(pe.flatMap(s => s.weg.bes.map(q => q.p)))].filter(q => q >= 0), fz = w.filter(s => s.weg.fz && s.weg.fz.art !== 'bleibt' && s.weg.fz.f >= 0), f = [...new Set(fz.map(s => s.weg.fz.f))], nam = (l, g) => (l.length > 2 ? l.slice(0, 2).map(g).join(', ') + ` und ${l.length - 2} weitere` : und(l.map(g)));
    if (r.art !== 'fz' && r.art !== 'tuev' && p.length) { const offen = pe.some(s => s.weg.bes.some(q => !q.sicher)), sp = pe.find(s => s.weg.beginn > s.weg.von); return `${nam(p, NM)} ${p.length === 1 ? 'kann' : 'können'} einspringen${nur(pe.length)}${offen ? (p.length === 1 ? ', die Zusage fehlt noch' : ', die Zusagen fehlen noch') : ''}.${sp ? ` Beginn dann erst ab ${uhrZ(sp.weg.beginn)} Uhr.` : ''}`; }
    if (f.length) return `${nam(f, FZN)} ${f.length === 1 ? 'ist' : 'sind'} frei${nur(fz.length)}. ${fz.some(s => /Führerschein/.test(s.weg.fz.text)) ? 'Wer im Team fahren darf, ist noch zu prüfen.' : ''}`.trim();
    if (r.fall && GERECHNET(r.fall)) { const q = R.fall(r.fall); if (!q) return 'Wird gerechnet …'; if (q.gelesen && q.opt.length) { const o = altO(q.opt[Math.max(0, ratVon(r.fall))] || q.opt[0]), q2 = o.p.length ? `${nam(o.p, x => x)} ${o.p.length === 1 ? 'kann' : 'können'} einspringen` : o.f.length ? `${nam(o.f, x => x)} ${o.f.length === 1 ? 'ist' : 'sind'} frei` : ''; if (q2) return `${q2}: ${std(o.std)} gerettet${o.std - o.si > .04 ? ', noch zu bestätigen' : ''}.`; } }
    const tun = (r.l.find(s => s.tun) || {}).tun; if (tun) return gr(fkt(tun).replace(/ \(Fahrzeit nicht gelesen\)/, '').replace(/^Ersatz einteilen \((.+?)\)/, 'einen Ersatz einteilen: $1').replace('Führerschein im Team nicht geprüft', 'Wer fahren darf, ist nicht geprüft')) + '.';
    return alle().rechnet ? 'Wird gerechnet …' : r.haus === 'fuhrpark' ? 'Ein anderes Fahrzeug zuordnen.' : 'Einen Ersatz einteilen.';
  }
  /* ---------- Knopf: der Fall in der Simulation, sonst das richtige Haus ---------- */
  const ZUM = { fuhrpark: 'Zum Fuhrpark', einsatzleitung: 'Zur Einsatzleitung', verwaltung: 'Zur Verwaltung', kraftstoff: 'Zum Kraftstoff', material: 'Zum Lager', unterkunft: 'Zur Unterkunft', antraege: 'Zu den Anträgen', teamleiter: 'Zum Teamleiter', projektmanager: 'Zum Projektmanager', projekte: 'Zu den Projekten', berichte: 'Zu den Leistungsnachweisen', finanzen: 'Zu den Finanzen', statistiker: 'Zum Statistiker', wochenplan: 'Zum Wochenplan' };
  const loesbar = r => { if (!r || !r.fall || !FALLE(r.fall)) return false; if (!GERECHNET(r.fall)) return (FALLE(r.fall).f.opt || []).length > 0; const q = R.fall(r.fall); return !q || (q.gelesen && q.opt.length > 0); };
  const knopf = r => (loesbar(r) ? kn('vfall:' + r.fall, 'Das jetzt lösen', 'arrow') : kn('haus:' + (r && HAUS[r.haus] ? r.haus : 'einsatzleitung'), ZUM[r ? r.haus : 'einsatzleitung'] || 'Öffnen: ' + HAUS[r.haus].n, 'arrow'));
  /* ---------- Karten ---------- */
  function karten() {
    return `<div class="vhz">${HKURZ.map((n, i) => { const an = i === S.hor, l = liste(i), r = wahl(i), rest = l.filter(q => q !== r), viel = S.vra ? rest : rest.slice(0, 4), hf = an ? hilfe(r) : '';
      return `<section class="vhk${an ? ' an' : ''}${r ? '' : ' ruhig'}" data-h="${i}"><button class="vhk-k" data-do="hor:${i}" aria-expanded="${an}"><b>${an && r ? r.t : titel(i)}</b><em>${n}</em></button>${!an ? '' : `<div class="vhk-i">${!r ? `<p>${leerText(i)}</p>` : `<p>${[r.x, r.folge ? `<strong>${r.folge}</strong>` : ''].filter(Boolean).join(' ')}</p>${hf ? `<p class="vhilf">${ico(/Wird gerechnet/.test(hf) ? 'clock' : 'check')}<span><b>Das hilft:</b> ${hf}</span></p>` : ''}`}${rest.length ? `<h4>${['Außerdem in dieser Stunde', 'Außerdem heute', 'Außerdem in diesen 7 Tagen', 'Außerdem in diesen 30 Tagen', 'Außerdem in diesen 90 Tagen'][i]}</h4>${viel.map(q => `<button class="vz" data-do="vri:${l.indexOf(q)}"><span>${q.t}</span>${q.std ? `<small>${stdW(q.std)}</small>` : ''}${ico('next')}</button>`).join('')}${rest.length > viel.length ? `<button class="mini" data-do="vralle">${rest.length - viel.length} weitere zeigen${ico('next')}</button>` : ''}` : ''}${planEnde(i)}</div>`}</section>`; }).join('')}</div>`;
  }
  const leerText = i => (UNGELESEN.has('motor kommt') ? 'Die Vorschau ist nicht gelesen.' : alle().rechnet && i < 3 ? 'Der Wochenplan wird gerade durchgerechnet.' : ['Jede Schicht dieser Stunde ist besetzt.', 'Jede Schicht, die heute noch kommt, ist besetzt.', 'Jede geplante Schicht ist besetzt, und es läuft nichts ab.', 'Kein Schein, kein TÜV und keine andere Frist, die in der App steht, endet in dieser Zeit.', 'Nichts, was in der App steht, endet in dieser Zeit.'][i]);
  const planEnde = i => (i < 2 || !KOM ? '' : `<p class="kleinp">Der Wochenplan reicht bis ${tagD(plusT(KOM.montagHeute, 6))} Für die Zeit danach zählen nur Fristen, die schon in der App stehen.</p>`);
  /* ---------- Trifft die Vorhersage? Die Antwort zuerst ---------- */
  function treffer() {
    const Jh = jeHeute(); if (!Jh) return 'Ob die Vorhersage stimmt, ist nicht gelesen.'; const g = Jh.gares.map(x => L(x.horizonte)[0]).filter(h => h && h.geprueft), n = Math.max(0, ...g.map(h => h.geprueft)), max = Math.max(0, ...g.map(h => Math.abs(h.fehler || 0)));
    return !n ? 'Ob sie stimmt, weiß noch niemand: Es gibt noch keinen Vergleich mit dem, was danach passiert ist.' : n < 4 ? `Noch nicht verlässlich: Die Stunden der Folgewoche wurden erst ${n === 1 ? 'einmal' : n + ' Mal'} mit der Wirklichkeit verglichen und lagen bis zu ${std(max)} daneben.` : `Die Stunden der Folgewoche wurden ${n} Mal mit der Wirklichkeit verglichen und lagen im Mittel bis zu ${std(max)} daneben.`;
  }
  /* ---------- Für den Kopf der Karte (Zahlen und Meldung) und für die Szene ---------- */
  function kopf() {
    const r = wahl(S.hor), l = liste(S.hor), z = ['Zeitraum', HKURZ[S.hor], C.gelb]; if (!r) return { werte: [z, ['Es fehlt', alle().rechnet && S.hor < 3 ? 'wird gerechnet' : 'nichts', C.mint]], meldung: titel(S.hor), farbe: C.mint };
    const was = r.art === 'fz' ? ['Es fehlt', r.n === 1 ? '1 Fahrzeug' : 'Fahrzeuge', C.gelb, r.n > 1 ? `in ${r.n} Schichten` : ''] : r.art === 'tuev' && r.l.length ? ['Es fehlt', 'Auto mit TÜV', C.gelb] : r.art === 'schein' && r.l.length ? ['Es fehlt', '1 Prüfungsschein', C.gelb] : r.art === 'schein' ? ['Läuft ab', zahl(r.fehl, 'Schein', 'Scheine'), C.gelb] : r.art === 'tuev' ? ['Läuft ab', 'TÜV', C.gelb] : r.art === 'zusage' ? ['Es fehlt', zahl(r.n, 'Zusage', 'Zusagen'), C.gelb] : r.l.length ? ['Es fehlt', r.fn ? `${r.fehl} ${r.fn}` : zahl(r.fehl, 'Person', 'Personen'), C.gelb, r.n > 1 ? `in ${r.n} Schichten` : ''] : ['Es fehlt', SORTEN[r.art] ? zahl(r.n, SORTEN[r.art][0], SORTEN[r.art][1]) : 'eine Antwort', C.gelb];
    const h = runde(l.reduce((a, q) => a + (q.std || 0), 0));
    return { werte: [z, was, ...(r.pers ? [['Betroffen', zahl(r.pers, 'Person', 'Personen'), C.rot]] : r.std ? [['In Gefahr', stdW(r.std), C.rot]] : h ? [['In Gefahr', stdW(h), C.rot]] : [])], meldung: r.t, farbe: C.gelb };
  }
  /** Die Karte zeigt dasselbe Risiko: vom Haus, das handeln muss, zur Baustelle. null = kein eigener Weg, dann bleibt die alte Szene. */
  function szene() { const r = wahl(S.hor); if (!r || !(r.b >= 0) || !O['bs.' + r.b]) return null; const von = HORT(r.haus), z = 'bs.' + r.b; if (!O[von]) return null; return { o: von, c: C.gelb, w: [wegVon([von, z, r.haus === 'fuhrpark' ? 'wagen' : 'mensch', S.hor ? 'gelb' : 'rot', 'v'])], k: '2', b: {}, ziel: z, plus: z, org: 'org.voraus' }; }
  const offenText = t => { const m = /^(\d+) Störungen da, (\d+) in Bearbeitung, (\d+) in Sicht(?: \(nächste (.+?)\))?/.exec(t || ''); return m ? `In der ganzen App sind ${m[1]} Punkte offen, an ${m[2]} arbeitet jemand. ${m[3]} kommen bald dazu${m[4] ? `, der nächste ${m[4]}` : ''}.` : t || ''; };
  return { alle, liste, wahl, titel, hilfe, knopf, karten, kopf, szene, treffer, sortenW, offenText, fkt, tagD, tagN };
})();
/* ---------- Erste Ansicht: Was kommt ---------- */
function vKommt(K, reiter, GER) {
  const r = VORAUSK.wahl(S.hor), n = AN.zahl(), band = n && typeof anBand === 'function' ? anBand('neu', '<p>Die Karten unten rechnen mit deinen Annahmen. Fristen ändern sich dadurch nicht.</p>') : '';
  return band + teil(`<div class="split">${zchip('vor')}<small>${VORAUSK.tagD(KOM ? KOM.heute : KERN.tagVon(ZUSATZ.kern.jetzt))} · KW ${KOM ? kwNr(KOM.heute) : ''}</small></div><h2>Was auf uns zukommt</h2><p>Gerechnet aus dem Wochenplan und den Fristen, Stand ${UM} Uhr: Das passiert, wenn niemand handelt.</p><h3 class="vwahl">Zeitraum wählen</h3>${VORAUSK.karten()}`)
    + `<div class="teil eng vmehrT"><button class="mini vmehr${S.vm ? ' an' : ''}" data-do="vmehr" aria-expanded="${!!S.vm}">Mehr zur Vorhersage${ico(S.vm ? 'close' : 'next')}</button>${S.vm ? '' : `<p class="kleinp">Trifft sie zu? ${VORAUSK.treffer()}</p>`}</div>` + (S.vm ? vEinzeln(K, reiter, GER) : '<div class="teil eng fuell"></div>')
    + `<div class="tun">${VORAUSK.knopf(r)}${kn('modus:0', 'Zurück zu Jetzt', 'live', 'neben')}</div>`;
}
