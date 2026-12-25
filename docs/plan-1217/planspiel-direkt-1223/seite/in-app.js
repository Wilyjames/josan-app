/* ---------- In der App übernehmen: von der Probe zum wahren Schritt ----------
   Die Seite schreibt nichts. Sie sagt der App nur, WELCHER Weg gewählt ist (Schicht, Person, Funktion, Fahrzeug, Grund); die App liest alles neu,
   öffnet ihre Liste „Übernehmen“, und ein Mensch sagt dort Ja. Das Ergebnis zeigt die Stadt mit dem nächsten Durchgang der echten Daten.
   Vertrag beider Seiten: src/modules/planspielFassung/geste/vertrag.js (josan-app). Ohne die Marke der App (Schalter aus) gibt es den Knopf nicht. */
const INAPP = (() => {
  const KANAL = 'josan-planspiel', MARKE = 'josan-planspiel-geste-an', ABLAGE = 'josan-planspiel-geste', ROLLE = Object.fromEntries(Object.entries(PKEY).map(([k, v]) => [v, k])), ZU = ['lohn', 'master', 'mitarbeiter', 'sakra'];
  let L = null, uhr = 0;   /* L = die letzte Frage an die App: { ruf, fp, stand, satz } */
  const imRahmen = () => { try { return window.parent !== window && window.parent.location.origin === location.origin; } catch (e) { return false; } };
  const rein = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const geht = () => { try { return !AN.wenn.length /* ein Plan auf einer erfundenen Woche geht nie in die App */ && /^https?:$/.test(location.protocol) && sessionStorage.getItem(MARKE) === '1'; } catch (e) { return false; } };
  /* Was der gewählte Weg sagt, Schicht für Schicht. g = schon in der Probe übernommen: abgesagte Schichten bleiben weg. */
  /* Das „Warum“ für die App: derselbe Satz wie im Fenster „Das passiert nach deinem Ja“, mit den Zahlen der Stadt. Die Sätze des Rechenkerns (o.w) trugen Funktionsnummern, Namen aus anderen Schichten und eine andere Summe, und die App schnitt sie ab. */
  const grundVon = (o, nS) => String(o.x.statisch ? o.t || (o.w || [])[0] || '' : o.n + (nS ? ', ' + zahl(nS, 'Schicht', 'Schichten') : '') + '. ' + (o.anf && o.anf.wartet ? 'Bis zu ' : '') + std(o.std) + ' lassen sich retten.' + (o.anf && (o.anf.verl || o.anf.wartet) ? ' ' + ANFAHRT.satz(o) : '')).replace(/<[^>]+>/g, '').trim();
  function botschaft(o, kurz, fall, rolle, weg = [], g = null) {
    const K = ZUSATZ.kern, x = o.x, w = x.wahl.filter(s => !weg.includes(s.id)), iso = d => /^\d{4}-\d\d-\d\d$/.test(d || ''), sonntag = (() => { const d = new Date(K.heute + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + (7 - d.getUTCDay()) % 7); return d.toISOString().slice(0, 10); })();
    const aus = ((K.faelle[fall] || {}).ev || []).filter(e => e.art === 'ausfall' && iso(e.von) && iso(e.bis)).map(e => ({ i: K.p[+e.personId.slice(1)], von: e.von, bis: e.bis })).concat(Object.keys(AN.aus).filter(i => AN.aus[i]).map(i => ({ i: +i, von: K.heute, bis: sonntag })));
    /* Alles, was vor der Abfahrt noch offen ist, aus einer Quelle (NEHMEN): z = w zu bestätigen · f fehlt · x unmöglich. Eine Annahme der Probe („Geklärt“) ist in der App nicht geklärt: Es zählt der Zustand davor (roh). */
    const B = x.statisch ? [] : (g ? NEHMEN.lage(g).B : NEHMEN.bedingungen(o, null)).filter(c => (c.probe ? c.roh : c.z) !== 'ok' && !c.nurAntwort), klar = t => String(t || '').replace(/<[^>]+>/g, '').trim();
    const WER = { Unterkunft: 'unterkunft', Weg: 'fahrgemeinschaft', Qualifikation: 'verwaltung', Material: 'material' }, ZT = { w: 'noch zu bestätigen', f: 'fehlt', x: 'geht so nicht' };
    const titelVon = (c, z) => { const wer = c.wer ? ' (' + c.wer + ')' : '';
      if (c.name === 'Unterkunft') return (z === 'f' ? 'Bett fehlt: ' + (c.kurz || zahl(c.naechte || 0, 'Nacht', 'Nächte')) : c.naechte ? 'Bett noch zu vergeben: ' + zahl(c.naechte, 'Nacht', 'Nächte') : 'Bett: Bedarf nicht geprüft') + wer;
      if (c.name === 'Weg') return (z === 'x' ? 'Schicht nicht zu erreichen' : c.sig === 'fehlt' ? KOSTEN.fzWort() : 'Fahrzeit nur geschätzt') + wer;
      return c.name + ' ' + ZT[z] + (c.kurz ? ': ' + c.kurz : '') + wer; };
    const offen = B.map(c => { const z = c.probe ? c.roh : c.z; return { profil: c.name === 'Fahrzeug und Plätze' ? (String(c.key).startsWith('fz') ? 'fuhrpark' : 'fahrgemeinschaft') : WER[c.name] || 'einsatzleiter', name: c.name, z, titel: klar(titelVon(c, z)), text: klar(c.text), ids: c.ids }; });
    /* der wahre Beginn: Der Wochenplan behält seine Uhrzeit, das soll vor dem Ja dastehen */
    for (const s of w) if (s.beginn > s.von) { const t = KERN.berlinTeile(s.beginn).uhr + ' statt ' + KERN.berlinTeile(s.von).uhr + ' Uhr'; offen.push({ profil: 'einsatzleiter', name: 'Zeiten', z: 'w', titel: 'Späterer Beginn: ' + t + ' (' + s.bn + ')', text: 'Die Schicht kann erst später beginnen. Der Wochenplan behält seine Uhrzeit.', ids: [s.id] }); }
    /* was die App gleich selbst einträgt oder oben schon steht, kommt nicht doppelt */
    const bett = B.some(c => c.name === 'Unterkunft'); for (const h of x.hand || []) if (!/^Im Wochenplan (eintragen|austauschen):/.test(h.text) && !(bett && /^Unterkunft suchen/.test(h.text))) offen.push({ profil: h.profil, text: h.text });
    for (const s of w) for (const q of s.bes) if (q.p >= 0 && q.fahrt && q.fahrt.art === 'fahrgemeinschaft') { const t = 'Mitfahrt für ' + NM(q.p) + ' (' + s.bn + ')' + (q.fahrt.text ? ': ' + q.fahrt.text : ''); if (!offen.some(y => y.text === t)) offen.push({ profil: 'fahrgemeinschaft', text: t }); }
    if (x.statisch) { const p = ROLLE[rolle] || rolle; if (p) offen.push({ profil: p, text: o.n + (o.t ? '. ' + o.t : '') }); }
    /* fall und weg: Die App hält je Fall eine einzige Entscheidung fest. weg ist nur der Titel des Vorschlags, nie der des Falls (er kann ein Papier nennen). */
    const wegT = (x.p || []).length === 1 && !(x.f || []).length ? NM(x.p[0]) + ' springt ein' : o.n;
    return { kanal: KANAL, v: 1, art: 'uebernehmen', ruf: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), titel: kurz + ': ' + wegT + (new Set(w.map(s => s.bn)).size === 1 && w[0].bn ? ' (' + w[0].bn + ')' : ''), ...(fall ? { fall: String(fall).slice(0, 200), weg: klar(wegT).slice(0, 160) } : null), grund: grundVon(o, w.length), stand: new Date(K.jetzt * 60000).toISOString(),
      schichten: w.map(s => ({ id: s.id, bau: s.bn, von: s.beginn, personen: s.bes.filter(q => q.p >= 0).map(q => ({ name: NM(q.p), funktion: q.fn })), fahrzeug: s.fz && s.fz.art !== 'bleibt' && s.fz.f >= 0 && s.fz.fahrer >= 0 ? { name: FZN(s.fz.f), fahrer: NM(s.fz.fahrer) } : null })).filter(s => s.personen.length || s.fahrzeug),
      faelltAus: aus.filter(a => a.i >= 0 && MA[a.i]).map(a => ({ name: NM(a.i), von: a.von, bis: a.bis })), offen: offen.filter(q => q.profil && q.text && !ZU.includes(q.profil)) };
  }
  function senden(m, fp, hoert = null) {   /* hoert(d): eine Ansicht nimmt die Antwort selbst (ziel-plan.js) ; ohne sie wie bisher */
    if (!m.schichten.length && !m.offen.length && !m.nurSenden) return toast('Dieser Vorschlag hat keinen Schritt, den die App machen kann.');
    if (!imRahmen()) { try { sessionStorage.setItem(ABLAGE, JSON.stringify({ am: Date.now(), geste: m })); } catch (e) { return toast('Der Vorschlag konnte nicht an die App gegeben werden.'); } location.href = '/?ort=%2Fmein_zwilling'; return; }
    L = { ruf: m.ruf, fp, stand: 'fragt', satz: 'Die App wird gefragt …', hoert }; clearTimeout(uhr); uhr = setTimeout(() => { if (L && L.ruf === m.ruf && L.stand === 'fragt') { L.stand = 'still'; L.satz = 'Die App antwortet nicht. Es ist nichts passiert.'; if (L.hoert) return L.hoert({ stand: 'still', satz: L.satz, schritte: [] }); zeigen(); } }, 5000);
    parent.postMessage(m, location.origin); if (!hoert) zeigen(true);
  }
  function zeigen(leise) { const e = document.querySelector('[data-inapp]'); if (e) e.innerHTML = satz(); if (!leise && L) toast(rein(L.satz)); }
  const satz = () => (L ? ico('info') + rein(L.satz) : '');
  window.addEventListener('message', e => {
    const d = e.data; if (e.origin !== location.origin || e.source !== window.parent || !d || d.kanal !== KANAL || d.art !== 'stand' || !L || d.ruf !== L.ruf) return;
    L.stand = String(d.stand); L.satz = String(d.satz || ''); clearTimeout(uhr);
    if (L.hoert) { if (['ganz', 'teilweise', 'zurueck'].includes(L.stand)) PROT.neu({ art: L.stand === 'zurueck' ? 'zurueck' : 'ausfuehrung', titel: 'In der App: ' + rein(L.satz), wer: 'du' }); return L.hoert({ stand: L.stand, satz: L.satz, ruf: L.ruf, schritte: Array.isArray(d.schritte) ? d.schritte : [] }); }
    zeigen();
    if (L.stand === 'entschieden') return heim();   /* jemand anderes war schneller: nichts mehr zu übernehmen, die Stadt zeigt den Stand von jetzt */
    if (['ganz', 'teilweise', 'zurueck'].includes(L.stand)) { PROT.neu({ art: L.stand === 'zurueck' ? 'zurueck' : 'ausfuehrung', titel: 'In der App: ' + rein(L.satz), wer: 'du' }); heim(); }
  });
  /* Die App hat wirklich etwas geändert: Die Probe dieses Weges ist vorbei. Fenster zu und zurück auf „Jetzt“, sonst wartet der neue Stand, bis jemand von Hand „Jetzt zeigen“ drückt,
     und die Stadt zeigt den Fall weiter, den die App schon gelöst hat (im Staging gesehen am 23.12.2026: 168 Sekunden lang). Eigene Annahmen bleiben; dann steht oben „Neue Daten sind da“. */
  function heim() {
    zuF(); if (S.modus === 2) modus(0); const wartet = AN.zahl() + AN.geldZahl() > 0;
    toast('In der App: ' + rein(L.satz) + (wartet ? ' Du hast noch eigene Annahmen. Mit „Jetzt zeigen“ siehst du den neuen Stand.' : ' Die Stadt zeigt es, sobald der neue Stand gelesen ist.'));
  }
  /* Der Knopf für die beiden Fenster; ruf = der Befehl dahinter */
  const HAUSP = ['einsatzleitung', 'wochenplan', 'fuhrpark', 'fahrgemeinschaft', 'unterkunft', 'material'], planS = (o, fall) => !!(o && o.x && o.x.statisch && HAUSP.includes((FALLE(fall || S.fall) || {}).haus)) /* ein Handgriff ohne gerechnete Schichten ist Planung, wenn es um Personen, Fahrzeuge, Betten oder Material geht (Chef, 25.12.2026, 13:18) ; Tankbeleg oder Nachweis bleiben bei ihrem Dienst */,
    planG = o => !!(o && o.x && !o.x.statisch && (o.x.wahl || []).length) || planS(o), anEL = o => NURLESEN.planen() && planG(o), DASEL = 'Das entscheidet: Einsatzleitung.';
  /* Wer nicht plant, gibt den Vorschlag als EINE Aufgabe an die Einsatzleitung: wer, wo, wann. m = die Botschaft, die sonst den Plan geändert hätte */
  function auftrag(m, wahl, titel = '', o = null) {
    if (!wahl.length && o) { const f = FALLE(m.fall || S.fall) || {}, t = String(o.n || '').replace(/<[^>]+>/g, ''); return { ...m, kurz: true, frist: ZUSATZ.kern.jetzt + 1440, titel: 'Aufgabe an Einsatzleitung', grund: DASEL, schichten: [], faelltAus: [], fall: undefined, weg: undefined, offen: [{ profil: 'einsatzleiter', name: 'Planung', z: 'f', titel: `Bitte planen: ${t}`, text: `Vorschlag des Zwillings${f.n ? ` zu „${String(f.n).replace(/<[^>]+>/g, '')}“` : ''}. ${t}.${o.t ? ' ' + String(o.t).replace(/<[^>]+>/g, '') : ''}`, ids: [] }] }; }
    const l = m.schichten.map(s => `${s.personen.map(p => p.name).join(' und ') || 'Fahrzeug ' + s.fahrzeug.name}: ${s.bau || 'Baustelle'}, ${uhrM(s.von)} Uhr${s.personen.length && s.fahrzeug ? ', mit Fahrzeug ' + s.fahrzeug.name : ''}`), t = []; let n = 0; for (const z of l) { if (n + z.length > 400) break; t.push(z); n += z.length + 3; }
    const wo = m.schichten[0], von = Math.min(...wahl.map(s => s.von)), jz = ZUSATZ.kern.jetzt;
    return { ...m, kurz: true, frist: von > jz ? von : Math.min(...wahl.map(s => s.bis)), titel: 'Aufgabe an Einsatzleitung', grund: DASEL, schichten: [], faelltAus: [], fall: undefined, weg: undefined, offen: [{ profil: 'einsatzleiter', name: 'Planung', z: 'f', titel: titel || `Bitte planen: ${wo ? wo.bau || 'Schicht' : 'Schicht'}${l.length > 1 ? ` und ${zahl(l.length - 1, 'weitere Schicht', 'weitere Schichten')}` : ''}`, text: 'Vorschlag des Zwillings. ' + t.join(' · ') + (l.length > t.length ? ` · und ${l.length - t.length} weitere` : ''), ids: m.schichten.map(s => s.id) }] };
  }
  const elKnopf = ruf => `<div class="paar" style="margin-top:14px">${kn(ruf, 'Aufgabe an Einsatzleitung', 'next')}</div><p class="kleinp" data-inapp role="status">${DASEL} Sie bekommt diesen Vorschlag als Aufgabe.</p>`;
  const knopf = (ruf, fp) => (geht() && anEL(ruf === 'inapp' ? (NEHMEN.vorschlag || {}).o : (AN.genommen[+ruf.split(':')[1]] || {}).o) ? elKnopf(ruf) : geht() ? `<div class="paar" style="margin-top:14px">${kn(ruf, 'In der App übernehmen', 'next')}</div><p class="kleinp" data-inapp role="status">${L && L.fp === fp ? satz() : 'Die App öffnet ihre Liste mit diesem Vorschlag. Erst dein Ja dort ändert etwas.'}</p>` : '');
  ACT.inapp = () => { const V = NEHMEN.vorschlag; if (V) senden(fuerMich(V.o, botschaft(V.o, V.kurz, V.fall, V.rolle)), V.fp); };
  const fuerMich = (o, m) => (anEL(o) ? auftrag(m, o.x.wahl, '', o) : m);
  ACT.inappG = n => { const g = AN.genommen[n]; if (g) senden(fuerMich(g.o, botschaft(g.o, g.kurz, g.fall, (g.per[0] || {}).rolle, g.weg, g)), g.fp); };
  ACT.planAuf = () => NEHMEN.mit(V => INAPP.senden(auftrag(botschaft(V.o, V.kurz, V.fall, V.rolle), V.o.x.wahl, '', V.o), V.fp));
  /* In jedem Motor: Der volle Knopf, der den Plan ändern würde, wird für die anderen zur Aufgabe ; ausprobieren bleibt daneben möglich */
  { const alt = pSim; pSim = (...a) => { const h = alt(...a); if (!NURLESEN.planen() || !INAPP.geht() || S.modus !== 2) return h; const o = S.sim === 0 ? opts()[S.opt] || opts()[0] : S.sim === 3 ? KOMB()[S.wert] || KOMB()[0] : S.sim === 1 ? (q => (q && q.n.length ? { x: { wahl: q.n } } : null))(zielSchritte()) : null;
    return !planG(o) ? h : h.replace(/<button class="[^"]*" data-do="nehmen" ([^>]*)>[\s\S]*?<\/button>/, (m, r) => kn('planAuf', 'Aufgabe an Einsatzleitung', 'next', 'haupt', r) + kn('nehmen', 'In der Probe ausprobieren', '', 'neben', r)).replace('Danach fragt dich die App. Erst dein Ja dort gilt.', DASEL); }; }
  /* Zurück in der App, Schritt für Schritt: derselbe Rückweg wie „Rückgängig“ in ihrer Liste (geste/GesteEmpfang.jsx) */
  const zurueck = (ruf, nur, hoert) => { if (!imRahmen()) return false; L = { ruf, fp: '', stand: 'zurueckfragt', satz: '', hoert }; parent.postMessage({ kanal: KANAL, v: 1, art: 'uebernehmen-zurueck', ruf, ...(nur ? { nur: [nur] } : {}) }, location.origin); return true; };
  return { geht, knopf, botschaft, auftrag, DASEL, senden, zurueck, imRahmen, rein, get letzte() { return L; } };
})();
