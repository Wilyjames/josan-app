/* ---------- Josan fragen (Zeile 28, L7) ----------
   Eine Frage zum Ort oder zum Ding, das gerade offen ist, oder eine eigene. Die Seite schickt nur den Satz an die App (postMessage, gleiche Adresse);
   die App öffnet ihren Assistenten, der Satz steht im Feld, ein Mensch liest ihn und schickt ihn ab. Hier wird nichts beantwortet und nichts erfunden.
   Gegenstück: src/modules/planspielFassung/josan/anschluss.js. Ohne App (Datei allein geöffnet) sagt die Seite das. */
const JOSAN = (() => {
  const B = {
    1: ['Welche Projekte laufen gerade?', 'Welche Baustellen sind aktiv?'], 2: ['Welche Schichten sind diese Woche unbesetzt?', 'Warum ist Besetzt rot?'], 3: ['Welche Schichten sind noch nicht bestätigt?', 'Warum ist Bestätigt rot?'],
    4: ['Welche Schichten sind noch nicht als durchgeführt bestätigt?', 'Welche Ist-Zeiten sind offen?'], 5: ['Wie viele Leistungsnachweise fehlen?', 'Warum ist Nachgewiesen rot?'], 7: ['Welche Baustellen haben noch keine Rechnung?'],
    person_regel: ['Welche Scheine sind abgelaufen?', 'Welche Dokumente laufen bald ab?'], einweisung: ['Was ist im QM offen?'], fahrzeug: ['Wer fährt welches Fahrzeug?', 'Welche Fahrer haben keinen gültigen Führerschein?'],
    fahrt: ['Wo ist der Treffpunkt der Fahrgemeinschaft morgen?'], unterkunft: ['Wer hat für den Plan noch keine Unterkunft?', 'Wie viele Betten sind heute frei?'], material: ['Wie viel Material ist im Lager?', 'Was muss nachbestellt werden?'],
    kraftstoff: ['Wie viele Kraftstoff-Anfragen sind offen?'], system: ['Wie aktuell ist der Zwilling?'] };
  const ALLG = ['Was ist der Engpass?', 'Welche Bedingungen blockieren Stunden?', 'Was droht?'];
  /* Haus → die Fragen der Bahnhöfe und Brücken, die dort zählen */
  const H = { einsatzleitung: [2, 3, 4], wochenplan: [2, 3], baustelle: [1, 2], mitarbeiter: [3, 'person_regel'], sakra: [5, 4], berichte: [5], projektmanager: [1, 7], projekte: [1, 7], teamleiter: [3, 2], antraege: [3], fuhrpark: ['fahrzeug'], fahrgemeinschaft: ['fahrt', 'fahrzeug'],
    kraftstoff: ['kraftstoff'], unterkunft: ['unterkunft'], material: ['material'], verwaltung: ['person_regel'], qm: ['einweisung', 'person_regel'], finanzen: [7], statistiker: [7, 5], administrator: ['system'], zwilling: ['system'] };
  const zu = k => k === 'lohn' || k === 'g6' || k === 'mod.lohn' || k === 'mod.abschluss';
  /* Eine Schicht: wer an dem Tag arbeitet. Tag aus dem Text des Dings; ohne Tag keine Frage dazu. */
  const vomDing = o => { const t = o && o.a === 'schicht' && /(\d\d\.\d\d\.\d{4})/.exec((o.u || '') + ' ' + (o.f || '')); return t ? [`Wer arbeitet am ${t[1]}?`] : []; };
  function fragen(haus, ding) {
    if (zu(haus)) return [];
    const l = /^g\d$/.test(haus) ? [+haus[1]] : /^bed\./.test(haus) ? [haus.slice(4)] : /^bs\./.test(haus) ? [1, 2] : /^ma\./.test(haus) ? [3, 'person_regel'] : H[haus] || [];
    return [...new Set([...vomDing(ding), ...l.map(k => (B[k] || [])[0]), ...l.map(k => (B[k] || [])[1]), ...ALLG].filter(Boolean))].slice(0, 3);
  }
  const offenesDing = () => { if (S.karte >= 0) return OBJ[S.karte]; if (!S.haus || !S.ding) return null; const [r, i] = S.ding.split(':').map(Number), q = HAUS[S.haus] && HAUS[S.haus].r[r]; return q && q[3][i] != null ? OBJ[q[3][i]] : null; };
  let LISTE = [], NR = 0, WART = null;
  const teil = () => {
    if (zu(S.haus)) return `<h3 class="grp">Wily fragen</h3><p>Zum Lohn beantwortet Wily hier keine Fragen.</p>`;
    LISTE = fragen(S.haus, offenesDing());
    return `<h3 class="grp">Wily fragen${S.haus && HAUS[S.haus] ? ': ' + HAUS[S.haus].n : ''}</h3><div class="pl">${LISTE.map((f, i) => `<button data-do="josanFrage:${i}">${sym('chat', C.mint)}<span>${f}</span>${ico('next')}</button>`).join('')}</div><div class="josan-feld"><input id="josanText" type="text" maxlength="300" placeholder="Eigene Frage …" aria-label="Eigene Frage an Wily" autocomplete="off"><button class="neben" data-do="josanFrage:eigen">Fragen</button></div><p class="hinw">${ico('info')}${typeof JOSANHIER !== 'undefined' && JOSANHIER.da() ? 'Wily antwortet hier, mit Quelle und Uhrzeit. Was die Stadt nicht weiß, öffnet er in der App.' : 'Die App öffnet Wily, deine Frage steht schon im Feld. Du liest sie und schickst sie ab.'}</p><p id="josanSagt" role="status"></p>`;
  };
  const sagt = t => { const l = [...document.querySelectorAll('#josanSagt')], e = l.find(x => x.closest('dialog[open]')) || l.find(x => x.getClientRects().length) || l[0]; if (e) e.textContent = t; else toast(t); };
  /* Zuerst antwortet die Stadt selbst (josan-antwort.js), im selben Fenster. Nur was hier keiner weiß, geht in den Assistenten. */
  function schicken(text) {
    const t = String(text || '').replace(/\s+/g, ' ').trim(); if (!t) return sagt('Schreib zuerst eine Frage.');
    if (typeof JOSANHIER !== 'undefined' && JOSANHIER.nimm(t, offenerFall(), inApp)) return; inApp(t);
  }
  function inApp(t) {
    if (parent === window) return sagt('Wily antwortet in der App. Diese Seite ist ohne die App geöffnet.');
    clearTimeout(WART); const nr = ++NR; sagt('Wily wird geöffnet …');
    WART = setTimeout(() => { if (nr === NR) sagt('Die App hat nicht geantwortet. Deine Frage wurde nicht gestellt.'); }, 3000);
    parent.postMessage({ art: 'josan-frage', nr, text: t, ...(typeof STIMME !== 'undefined' && STIMME.dran() ? { gesprochen: true } : {}), ...offenerFall() }, location.origin);
  }
  /* Der offene Fall reist mit der Frage: Josans Antwort spricht dann auch über ihn. */
  const offenerFall = () => (hatFall() && FALLE(S.fall) && (S.modus === 0 || S.modus === 2) ? { fall: { id: S.fall, titel: String(F().f.ti || '').slice(0, 200) } } : {});
  /* Josan öffnet genau einen Fall, einen Ausfall in der Simulation oder ein Haus: { fall } | { ausfall: { wie, name } } | { haus, raum? }. Gleich quittiert, damit die App es nicht noch einmal schickt. */
  let SUCHT = null;
  function ziel(z) {
    clearInterval(SUCHT); zuF();
    if (z.dossier && typeof DOSSIER !== 'undefined') return DOSSIER.auf(z.dossier, z.spaet);   /* ein Dossier aus Smart oder von Wily (dossier.js) */
    if (z.fall) return act('fallId:' + z.fall);
    /* « Simulation » auf der Startseite von Wily (24.12.2026): derselbe Weg wie der Finger auf « Simulation » */
    if (z.modus === 'simulation') { S.haus = ''; return S.modus === 2 ? malen({ alles: true, oben: true }) : modus(2); }
    /* „Öffne die Fristenvorschau“ (Wily, josan:motor_namen_1225): derselbe Weg wie der Finger auf das Schild des Motors */
    if (Number.isInteger(z.motor) && MOTOR[z.motor]) { S.haus = ''; return act('motor:' + z.motor); }
    if (z.haus) { if (!HAUS[z.haus]) return toast('Dieses Haus gibt es hier nicht.', null, 'w'); const r = z.raum ? HAUS[z.haus].r.findIndex(x => x[0] === z.raum) : -1; return oeffnen(z.haus, r < 0 ? null : r); }
    if (!z.ausfall) return;
    S.haus = ''; modus(2); S.sim = 4; S.art4 = 0; S.ph = 0; malen({ alles: true, oben: true });
    const { wie, name } = z.ausfall, n = x => (x.art === 'fahrzeug' ? FZN(x.i) : NM(x.i)); let mal = 0;
    const suche = () => { const h = R.halt(); if (!h && ++mal < 240) return; clearInterval(SUCHT); if (!h || S.modus !== 2 || S.sim !== 4) return; const i = h.gelesen ? h.p.findIndex(x => x.art === wie && n(x) === name) : -1; if (i < 0) return toast(h.gelesen ? `${name}: Dieser Ausfall öffnet keine weitere Schicht. Schichten ${wie === 'fahrzeug' ? 'mit diesem Fahrzeug' : 'dieser Person'} können schon jetzt offen sein.` : h.grund, null, 'w'); S.schock = i; malen({ alles: true }); };
    SUCHT = setInterval(suche, 250); suche();
  }
  addEventListener('ps-app', e => { const d = e.detail; if (!d || d.art !== 'josan-ziel' || !d.ziel) return; parent.postMessage({ art: 'josan-ziel-da', dossier: typeof DOSSIER !== 'undefined' }, location.origin);   /* dossier: Diese Fassung kennt den Fall ; ohne das Wort sagt es die App selbst */
    if (window.FERTIG) ziel(d.ziel); else setTimeout(() => ziel(d.ziel), 400); });
  addEventListener('message', e => { if (parent === window || e.source !== parent || e.origin !== location.origin || !e.data || e.data.art !== 'josan-antwort' || e.data.nr !== NR) return; clearTimeout(WART); if (e.data.ok) { sagt(''); zuF(); } else sagt('Wily ließ sich nicht öffnen. Deine Frage wurde nicht gestellt.'); });
  BEW.push(() => {
    /* „J“ gibt es nur auf dem großen Schirm: Auf dem Telefon steht Josan im Menü der Karte. */
    const kopf0 = kopf; kopf = () => { kopf0(); $('ebAn').insertAdjacentHTML('beforeend', `<button data-do="josan">${ico('chat')}Wily fragen</button>`); }; kopf();
    window.JOSAN = JOSAN;   /* für die Prüfung von außen */
    /* Das Fenster von „J“ bleibt, wie es ist; die Fragen kommen darunter. */
    ACT.josan = (n, v, w, s) => { const f = ACT.josan; delete ACT.josan; try { act(s); } finally { ACT.josan = f; } $('fenster').insertAdjacentHTML('beforeend', geh(teil())); };
    ACT.josanFrage = (n, v) => schicken(v === 'eigen' ? ($('josanText') || {}).value : LISTE[n]);
    document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'josanText' && !e.isComposing) { e.preventDefault(); schicken(e.target.value); } });
  });
  return { fragen, schicken, ziel, app: inApp, alle: [...new Set([...Object.values(B).flat(), ...ALLG])] };
})();
