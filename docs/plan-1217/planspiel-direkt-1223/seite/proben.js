/* ---------- PROBEN (L1b): deine ausprobierten Einstellungen zählen im gerechneten Ausfall mit ----------
   Was du unter „Einstellen“ probierst (EINST.P, S.ein), steht hier neben dem Ausfall: vorher → nachher, mit denselben Regeln wie dort (EINST.stand, stufeDom).
   Eine Einstellung macht niemanden frei: Schichten und Ersatz bleiben dieselben, und das steht auch da. Sie ändert, was danach geschieht:
     · was der Zwilling dabei selbst tut (Stufe, Bereich, Obergrenze) · wer die Meldung bekommt (Vertretung) · bis wann (Fristen, Erinnerungen, Warnungen) · ob ein Ziel noch hält.
   Was auf diesen Ausfall nicht wirkt, wird genannt. Was nicht gelesen ist, heißt „nicht gelesen“. */
const PROBEN = (() => {
  const L = x => (Array.isArray(x) ? x : []), da = () => typeof EINST !== 'undefined' && EINST.da, rein = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;'), TAG = 1440;
  const HAUPT = { person: ['ablauf.D5.q2.abwesenheitErsatz', 'ablauf.D1.app.ersatzKette', 'ablauf.D5.plan.abgelehntOhneErsatz'], fahrzeug: ['ablauf.D5.fuhrpark.fahrzeugVorschlagUebernehmen'], nachweis: ['ablauf.D4.verwaltung.nachweisAblauf', 'ablauf.D1.app.ersatzKette'], schein: ['ablauf.fahrgemeinschaft.ablauf.fahrerAusfall', 'ablauf.D5.fuhrpark.fahrzeugVorschlagUebernehmen'], zusage: ['ablauf.D5.plan.abgelehntOhneErsatz'], neu: ['ablauf.D1.app.wochenplanAufbauen'], ln: ['ablauf.D4.phasec.lnBuero'] };
  const KURZ = { 'D5.q2.abwesenheitErsatz': 'Ersatz vorschlagen', 'D1.app.ersatzKette': 'Ersatz einplanen', 'D5.plan.abgelehntOhneErsatz': 'Absage ohne Ersatz weitergeben', 'D5.fuhrpark.fahrzeugVorschlagUebernehmen': 'Freies Fahrzeug zuordnen', 'D4.verwaltung.nachweisAblauf': 'Nachweis erneuern lassen', 'fahrgemeinschaft.ablauf.fahrerAusfall': 'Fahrer ersetzen', 'D1.app.wochenplanAufbauen': 'Neue Schicht besetzen', 'D4.phasec.lnBuero': 'Leistungsnachweis freigeben' };
  /* die Probe aus dem Haus („Einstellen“ im Gebäude) trägt nur einen Namen: Der Schlüssel kommt aus derselben Zuordnung wie beim echten Speichern */
  function ausHaeusern() {
    const w = {}, ohne = []; for (const h of Object.keys(S.ein || {})) { const e = S.ein[h] || {}, q = Object.keys(e).length && HAUS[h] ? EIN(h).l : []; for (const i of Object.keys(e)) { const y = q[i]; if (!y) continue; const id = typeof EINAPP !== 'undefined' ? EINAPP.schluessel(y[0], y[4], EINK(h)) : ''; if (id && EINST.rid(id)) w[id] = e[i]; else ohne.push(rein(y[0]).replace(/&amp;lt;/g, '&lt;')); } }
    return { w, ohne };
  }
  /* rechne f mit genau diesen Proben, danach ist alles wie zuvor */
  function mit(w, ausf, f) { const P = EINST.P, w0 = P.w, a0 = P.ausf; P.w = w; P.ausf = ausf; try { return f(); } finally { P.w = w0; P.ausf = a0; } }
  const NUM = id => { const r = EINST.rid(id), v = r ? EINST.wert(r) : null; return typeof v === 'number' ? v : null; }, TXT = id => { const r = EINST.rid(id); return r ? rein(EINST.text(r)) : 'nicht gelesen'; };
  const stufe = id => { const r = EINST.rid(id), s = r && EINST.stand(r); return !s ? null : { eff: s.eff, kl: s.kl, deckel: s.deckel, soll: s.soll, dom: s.dom, t: s.kl === 'aus' ? EINST.KL.aus[0] : s.eff === 0 ? 'Aus: meldet nichts' : EINST.KL[s.kl][0], name: KURZ[id.slice(7)] || rein(r[3]).replace(/: wie viel allein\?$/, '') }; };
  const stufeText = s => (s ? s.t : 'nicht gelesen');
  /* D = { arten: ['person', …], schichten: [{ id, von, bis, min, off }], quote: { gef, off } | null, faelle: [{ was, ab }] } */
  function rechne(D) {
    if (!da()) return null; const H = ausHaeusern(), W = { ...H.w, ...EINST.P.w }, A = { ...EINST.P.ausf }, ids = Object.keys(W).filter(id => EINST.rid(id)); if (!ids.length && !Object.keys(A).length && !H.ohne.length) return { leer: true };
    const vor = f => mit({}, {}, f), nach = f => mit(W, A, f), zeilen = [], benutzt = new Set(), jetzt = ZUSATZ.kern.jetzt, l = L(D.schichten), hat = a => D.arten.includes(a);
    const probe = id => id in W, dazu = (id, was, a, b, mehr = '') => { benutzt.add(id); zeilen.push({ id, was, a, b, gleich: a === b, mehr }); };
    /* 1 · was der Zwilling selbst tut */
    const sel = ids.filter(id => /^(selbst|ablauf)\./.test(id)), aus = Object.keys(A);
    if (sel.length || aus.length) for (const id of [...new Set(D.arten.flatMap(a => HAUPT[a] || []))]) {
      const a = vor(() => stufe(id)), b = nach(() => stufe(id)), berId = b && Object.keys(W).find(x => x.startsWith('selbst.bereich.') && vor(() => stufe(id)) && mit({ [x]: W[x] }, {}, () => stufe(id)).soll !== a.soll), treff = [probe(id) ? id : '', probe('selbst.global') && a && mit({ 'selbst.global': W['selbst.global'] }, {}, () => stufe(id)).soll !== a.soll ? 'selbst.global' : '', berId || ''].filter(Boolean), ausf = b && A[b.dom]; if (!treff.length && !ausf) continue;
      treff.forEach(x => benutzt.add(x)); if (ausf) benutzt.add('ausf:' + b.dom); zeilen.push({ id, was: b.name, a: stufeText(a), b: stufeText(b), gleich: stufeText(a) === stufeText(b), mehr: stufeText(a) === stufeText(b) && b.soll > b.deckel ? `Du erlaubst mehr, aber dieser Schritt geht höchstens bis Stufe ${b.deckel}.` : '' });
    }
    /* 2 · wer die Meldung bekommt */
    for (const [p, n, a] of [['einsatzleiter', 'die Einsatzleitung', ['person', 'nachweis', 'zusage', 'neu', 'schein', 'fahrzeug']], ['teamleiter', 'die Teamleitung', ['person', 'nachweis', 'zusage', 'neu', 'schein', 'fahrzeug']], ['fuhrpark', 'der Fuhrpark', ['fahrzeug', 'schein']], ['verwaltung', 'die Verwaltung', ['nachweis']], ['lnb', 'das LN-Management', ['ln']]]) { const id = 'vertretung.' + p; if (probe(id) && a.some(hat)) dazu(id, `Wer die Meldung bekommt, wenn ${n} fehlt`, vor(() => TXT(id)), nach(() => TXT(id))); }
    /* 3 · bis wann */
    const um1 = t => uhrM(t) + ' Uhr', F = 'frist.objektiv.';
    if (probe(F + 'abwesenheit_tag') && hat('person')) { const id = F + 'abwesenheit_tag', t = f => f(() => { const n = NUM(id); return n == null ? 'nicht gelesen' : 'bis ' + um1(jetzt + n * TAG); }); dazu(id, 'Den Ausfall einordnen', t(vor), t(nach)); }
    if (probe(F + 'plan_bestaetigt') && l.length) { const id = F + 'plan_bestaetigt', t = f => f(() => { const n = NUM(id); return n == null ? 'nicht gelesen' : `${l.filter(s => s.von - n * TAG <= jetzt).length} von ${l.length} schon zu spät`; }); dazu(id, 'Betroffene Schichten bestätigen', t(vor), t(nach), nach(() => TXT(id)) + ' vorher'); }
    if (probe('frist.vorwarnung.abfahrt') && l.length) { const id = 'frist.vorwarnung.abfahrt', t = f => f(() => { const n = NUM(id); return n == null ? 'nicht gelesen' : `${l.filter(s => s.von - n * 60 <= jetzt).length} von ${l.length} dringend`; }); dazu(id, 'Betroffene Schichten heute dringend', t(vor), t(nach)); }
    for (const [id, was, a] of [['frist.relance.netz:erinnerung', 'Keine Antwort: erste Erinnerung', 0], ['frist.relance.netz:vertretung', 'Keine Antwort: weiter an die Vertretung', 0], ['frist.relance.netz:leitung', 'Keine Antwort: weiter an die Leitung', 0], ['frist.relance.netz:gf', 'Keine Antwort: weiter an die Geschäftsführung', 0], ['frist.relance.aufgabe_eskalation', 'Aufgabe ohne Antwort weitergeben', 0], ['frist.relance.bestaetigung:1', 'Ersatz antwortet nicht: erste Erinnerung', 1], ['frist.relance.bestaetigung:2', 'Ersatz antwortet nicht: zweite Erinnerung', 1], [F + 'blockiert_2t', 'Zeit für eine blockierte Aufgabe', 0], [F + 'entscheidung_2t', 'Zeit für eine Entscheidung', 0]]) if (probe(id) && (!a || !D.arten.every(x => x === 'ln' || x === 'bsweg'))) dazu(id, was, vor(() => TXT(id)), nach(() => TXT(id)));
    if (probe(F + 'ln_3t') && hat('ln')) dazu(F + 'ln_3t', 'Wann der Leistungsnachweis raus sein soll', vor(() => TXT(F + 'ln_3t')), nach(() => TXT(F + 'ln_3t')));
    for (const [re, a, was] of [[/^frist\.vorwarnung\.fahrzeug_tuev_laeuft_ab#/, 'tuev', 'TÜV'], [/^frist\.vorwarnung\.fuehrerschein_laeuft_ab#/, 'schein', 'Führerschein'], [/^frist\.vorwarnung\.nachweis$/, 'nachweis', 'Nachweis']]) for (const id of ids.filter(x => re.test(x))) for (const q of L(D.faelle).filter(x => x.was === a)) { const t = f => f(() => { const n = NUM(id); return n == null ? 'nicht gelesen' : 'ab ' + WW.tagN(KERN.plusTage(q.ab, -n)); }); dazu(id, rein(EINST.rid(id)[3]), t(vor), t(nach)); }
    /* 4 · hält das Ziel noch? */
    if (probe('soll.glied.2') && D.quote && D.quote.gef) { const id = 'soll.glied.2', ist = Math.floor((D.quote.gef - D.quote.off) / D.quote.gef * 1000) / 10, t = f => f(() => { const n = NUM(id); return n == null ? 'kein Ziel' : `${komma(n)} %: ${ist >= n ? 'erreicht' : 'verfehlt'}`; }); dazu(id, `Ziel „Stunden geplant“ (mit diesem Ausfall ${komma(ist)} %)`, t(vor), t(nach)); }
    const nicht = [...ids.filter(id => !benutzt.has(id)).map(id => rein(EINST.rid(id)[3])), ...aus.filter(d => !benutzt.has('ausf:' + d)).map(d => 'Selbstständig handeln: ' + rein((EINST.Z.doml.find(x => x[0] === d) || [0, d])[1])), ...H.ohne];
    return { zeilen, nicht, n: ids.length + aus.length + H.ohne.length };
  }
  function tafel(D, titel = 'Mit deinen Einstellungen') {
    const E = rechne(D); if (!E) return ''; const darf = ['gf', 'ad'].includes(S.profil), mehr = darf ? `<button class="mini" data-do="einstAlle:0">${E.leer ? 'Einstellungen dazu ausprobieren' : 'Zu den Einstellungen'}${ico('next')}</button>` : '';
    if (E.leer) return mehr ? teil(`<p class="kleinp">Was du unter „Einstellen“ ausprobierst, zählt hier mit.</p>${mehr}`, 'eng prbl') : '';
    return teil(`<h3>${titel}</h3>${E.zeilen.length ? `<table class="tab prbt"><thead><tr><th>${zahl(E.n, 'Probe', 'Proben')}</th><th>Heute</th><th>Probe</th></tr></thead><tbody>${E.zeilen.map(z => `<tr data-probe="${rein(z.id)}" data-gleich="${z.gleich ? 1 : 0}"><td>${z.was}${z.mehr ? `<small>${z.mehr}</small>` : ''}</td><td>${z.a}</td><td${z.gleich ? '' : ' class="anders"'}>${z.gleich ? 'bleibt so' : z.b}</td></tr>`).join('')}</tbody></table>` : ''}${E.nicht.length ? `<p class="kleinp" data-nicht="${E.nicht.length}">Wirkt nicht auf diesen Ausfall: ${E.nicht.slice(0, 6).join(', ')}${E.nicht.length > 6 ? ' und ' + (E.nicht.length - 6) + ' weitere' : ''}.</p>` : ''}<p class="kleinp">Schichten und Ersatz bleiben gleich: Eine Einstellung macht niemanden frei. Quelle: Einstellungen der App, Stand ${AN.stand} Uhr.</p>${mehr}`, 'eng');
  }
  /* für „Was wäre wenn?“: alle Annahmen zusammen */
  const vonWenn = (l, betroffen, z) => ({ arten: [...new Set(l.map(q => ({ aus: 'person', fz: 'fahrzeug', tuev: 'fahrzeug' }[q.art] || q.art)))], schichten: betroffen.filter(x => x.wie === 'offen' || x.wie === 'neu').map(x => x.s), quote: z && z.gelesen ? { gef: z.w.lage.d.gef, off: z.w.lage.d.off } : null, faelle: l.filter(q => q.ab).map(q => ({ was: q.art, ab: q.ab })) });
  /* für „Dieser Fall“ */
  const FARTEN = { fahrzeug: 'fahrzeug', tuev: 'fahrzeug', lnfehlt: 'ln' };
  const vonFall = (f, r) => { const w = R.woche(); return { arten: [FARTEN[fallArt(f)] || 'person'], schichten: r.schichten.length ? r.schichten : [], quote: w && w.gelesen ? { gef: w.lage.d.gef, off: w.lage.d.off } : null, faelle: [] }; };
  return { rechne, tafel, vonWenn, vonFall };
})();
