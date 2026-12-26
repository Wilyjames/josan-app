/* ---------- RUHE am Telefon (Chef, 24.12.2026, 14:32: „il ne doit pas être très encombrant … trop d'informations en einmal“) ----------
   Schalter zwilling:ruhe_1224 (ruhe-grund.js setzt html.ruhe). Ohne ihn ändert diese Datei nichts.
   Oben die Stadt, unten ein Blatt mit drei Höhen: Satz · Fall · Alles (blatt.js). Im Blatt oben eine einzige Suche, die auch Josan fragt und zuhört.
   Nichts geht verloren: Was die Stadt nicht mehr verdeckt, steht im Menü „Mehr“ (Kopf) oder in „Ebenen“ (Karte). Aussehen: stil-zzc-ruhe-telefon.css. */
const RUHET = (() => {
  const Q = matchMedia('(max-width:950px)'), an = () => RUHE.an && Q.matches, rein = t => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  if (!RUHE.an) return { an };
  ART.mikro = 'M12 3A3 3 0 0 1 15 6V11A3 3 0 0 1 9 11V6A3 3 0 0 1 12 3ZM5 11A7 7 0 0 0 19 11M12 18V21'; ART.mehr = 'M5 12H5.01M12 12H12.01M19 12H19.01';
  const HOERT = STIMME.an ? STIMME.hoert : window.SpeechRecognition || window.webkitSpeechRecognition;   /* zwilling:stadt_stimme_1225 (stimme.js): gehört wird auf dem Gerät, nie beim Browser */
  /* ---------- Eine Suche: Orte, Fälle, Personen, Befehle und Josan ---------- */
  const B = document.createElement('div'); B.id = 'ruheSuche'; B.setAttribute('role', 'search');
  B.innerHTML = `<button type="button" class="rsuch" data-do="suche">${ico('search')}<span>Suchen oder Wily fragen</span></button>${HOERT ? `<button type="button" class="rmik" data-do="ruheMikro" aria-label="Sprechen">${ico('mikro')}</button>` : ''}`;
  $('seite').prepend(B);
  const FRAGE = /\?\s*$|^(wer|was|wie|wo|wohin|wann|warum|wieso|welche[rsnm]?|wieviel|hat|haben|ist|sind|kann|können|gibt|zeig|zeige|öffne|erkläre?)\b/i;
  { const alt = suchen; suchen = function (w, ...x) {
    const o = alt(w, ...x), t = $('treffer'), q = String(w || '').trim(); if (!t || !$('ruheHoert')) return o; $('ruheHoert').hidden = true;
    if (q) { const z = `<button class="rfrag" data-do="ruheFrage">${sym('chat', C.mint)}<span>Wily fragen<small>${rein(q)}</small></span>${ico('next')}</button>`, leer = !t.querySelector('button'); if (leer) { t.innerHTML = z; $('trefferN').textContent = 'Kein Ort und kein Fall mit diesem Namen.'; } else t.insertAdjacentHTML(FRAGE.test(q) ? 'afterbegin' : 'beforeend', z); }
    return o; }; }
  const oeffneSuche = () => { act('suche'); const f = $('suche'); if (f) f.placeholder = 'Name, Tag oder Frage …'; };
  /* ---------- Zuhören: Der gesprochene Satz steht im Feld. „Zeig mir den Fuhrpark“ bewegt die Stadt, eine Frage geht an Josan ---------- */
  let R = null; const stille = () => { const r = R; R = null; if (r) try { r.abort(); } catch (e) { /* schon still */ } };
  const sagt = t => { const e = $('ruheHoert'); if (e) { e.hidden = !t; e.textContent = t || ''; } };
  function fertig(t) {
    const f = $('suche'); if (!f || !t) return; f.value = t; const z = /^(?:zeige?|öffne)\s+(?:mir\s+)?(?:den|die|das|dem|der)?\s*(.+?)[.!?]*$/i.exec(t);
    if (z) { f.value = z[1]; suchen(z[1]); const e = [...document.querySelectorAll('#treffer button')].find(b => !b.matches('.rfrag')); if (e) return e.click(); f.value = t; }
    suchen(f.value); if (FRAGE.test(t) || (STIMME.an && !document.querySelector('#treffer button:not(.rfrag)'))) act('ruheFrage');   /* gesprochen und kein Ort heißt so: Es war ein Satz für Wily */
  }
  function hoeren() {
    if (STIMME.hoert) { if (!$('suche') || !$('fenster').open) oeffneSuche(); return STIMME.hoere({ suche: true, feld: () => $('suche'), sagt, fertig }); }
    if (R) return stille(); if (!$('suche') || !$('fenster').open) oeffneSuche();   /* gerade geschlossen, steht das alte Feld noch unsichtbar da */
    const r = R = new HOERT(); r.lang = 'de-DE'; r.interimResults = true; r.continuous = false; let text = ''; sagt('Ich höre zu …');
    r.onresult = e => { text = [...e.results].map(x => x[0].transcript).join(' ').trim(); const f = $('suche'); if (f) f.value = text; };
    r.onerror = e => { if (R !== r) return; R = null; sagt(/not-allowed|service/.test(e.error) ? 'Das Mikrofon ist nicht freigegeben. Du kannst es im Browser erlauben oder tippen.' : 'Ich habe nichts gehört. Tippe noch einmal auf das Mikrofon.'); };
    r.onend = () => { if (R !== r) return; R = null; if (text) { sagt(''); fertig(text); } else sagt('Ich habe nichts gehört. Tippe noch einmal auf das Mikrofon.'); };
    try { r.start(); } catch (e) { R = null; sagt('Das Mikrofon ließ sich nicht öffnen.'); }
  }
  $('fenster').addEventListener('close', () => { if (!$('fenster').open) stille(); });   /* „close“ kommt verspätet: Ist das Fenster schon wieder offen, hört Josan weiter zu */
  { const alt = fenster; fenster = function (t, h, art = '', ...x) { const such = art === 'suche' && t === 'Alles finden'; const o = alt(such ? 'Suchen oder Wily fragen' : t, h, art, ...x);
    if (such) { const f = $('suche'), z = document.createElement('div'); z.className = 'rfeld'; f.before(z); z.append(f); if (HOERT) z.insertAdjacentHTML('beforeend', `<button type="button" class="rmik" data-do="ruheMikro" aria-label="Sprechen">${ico('mikro')}</button>`); z.insertAdjacentHTML('afterend', '<p id="ruheHoert" role="status" hidden></p><p id="josanSagt" role="status"></p>'); } return o; }; }
  /* ---------- „Mehr“ ---------- */
  const GR = [['Verstehen', ['tourStadt', 'tour', 'legende', 'josan']], ['Nachsehen', ['glocke', 'motoren', 'ebenen', 'zeitAuf', 'kamFolgen', 'live', 'listeA', 'profile', 'wb']], ['Üben und prüfen', ['uebung', 'liste', 'voll']]];
  const EIG = () => ({ tourStadt: ['play', 'Rundgang', 'In 72 Sekunden: was diese Stadt ist und kann'], tour: ['city', 'Geführte Tour', 'Ein Fall oder alle Gebäude, Schritt für Schritt'], legende: ['info', 'Legende', 'So liest du die Stadt'], motoren: ['gear', 'Die neun Fragen', 'Jede mit ihrem Ergebnis von jetzt'], ebenen: ['layers', 'Ebenen', 'Was die Karte zeigt: Namen, Wege, Menschen'], zeitAuf: ['undo', 'Zeitleiste', $('rahmen').classList.contains('rzeit') ? 'Ist offen, schließen' : 'Anhalten, zurückgehen, abspielen'], voll: ['expand', 'Vollbild', 'Die Stadt füllt den Bildschirm'], ...($('folgK') && !$('folgK').hidden ? { kamFolgen: ['focus', 'Dem Weg folgen', 'Die Karte geht mit'] } : {}) });
  function mehr() {
    const e = EIG(), da = new Map([...document.querySelectorAll('#ebAn button')].map(b => [b.dataset.do, [b.querySelector('svg') ? b.querySelector('svg').outerHTML : '', b.textContent.trim(), '']])), zeile = k => { if (k === 'zeitAuf' && !RUHE.tel()) return ''; /* am Rechner steht die Zeitleiste immer da */ const q = e[k] || da.get(k); if (!q) return ''; da.delete(k); return `<button data-do="${k}">${e[k] ? ico(q[0]) : q[0]}<span>${q[1]}${q[2] ? `<small>${q[2]}</small>` : ''}</span></button>`; };
    /* Die drei Zahlen, die sonst über der Stadt stehen (teile/b2-werte.js), mit demselben Ziel */
    const zahlen = S.modus || S.live ? '' : [...(window.LEITL && LEITL.zahlen() || $('werte')).children].map(b => { const t = b.querySelector('small'), w = b.querySelector('b'), m = b.querySelector('em'); return t && w ? `<button data-do="${b.dataset.do}">${ico('chart')}<span>${t.textContent}</span><span class="st"><b style="color:${w.style.color}">${w.textContent}</b>${m && m.textContent.trim() ? ' ' + m.textContent.trim() : ''}</span></button>` : ''; }).join('');
    const teile = GR.map(([n, l]) => [n, l.map(zeile).join('')]); teile[1][1] += [...da.keys()].map(zeile).join('');   /* kommt etwas Neues dazu, steht es unter „Nachsehen“ */
    if (zahlen) teile.unshift([S.profil === 'gf' ? 'Diese Woche' : 'Deine Zahlen', zahlen]);
    fenster('Mehr', teile.map(([n, h]) => `<h4 class="grp rgr">${n}</h4><div class="pl rmehr">${h}</div>`).join(''), 'menue:ruheMehr');
  }
  const knopf = () => { const r = $('rechts'); $('rahmen').dataset.modus = S.live ? 'live' : S.modus; if (r && !$('ruheMehr')) r.querySelector('.legk').insertAdjacentHTML('afterend', `<button class="rund" id="ruheMehr" data-do="ruheMehr" title="Mehr" aria-label="Mehr: Rundgang, Legende, Zeitleiste, Listen">${ico('mehr')}</button>`); };
  ACT.ruheMehr = () => mehr(); ACT.ruheMikro = () => hoeren(); ACT.ruheFrage = () => { const f = $('suche'); JOSAN.schicken(f ? f.value : ''); };
  { const E = MEN.ebenen; ACT.ebenen = () => { zuF(); E($('ebenen').hidden); }; }
  ACT.zeitAuf = () => { zuF(); $('rahmen').classList.toggle('rzeit'); lage(); akteure(); };
  /* Der Knopf „Mehr“ steht im Kopf, wo „Tour“ und die Legende standen */
  const k0 = kopf; kopf = (...a) => { const o = k0(...a); knopf(); return o; };
  /* ---------- Die Karte: von Weitem nur dein Platz und der Ort des dringendsten Falls mit seinem Weg. Beim Heranholen kommen alle anderen ---------- */
  let ALLE_N = 0; document.addEventListener('change', e => { if (/^(namen|alle|bruecken|kette)$/.test(e.target.dataset.eb || '')) ALLE_N = e.target.checked ? 1 : 0; }, true);   /* wer in „Ebenen“ selbst Namen anhakt, bekommt sie auch von Weitem */
  const weg = (k, o) => { if (!an() || S.zoom >= 1.38 || S.live || S.tour || ALLE_N || $('rahmen').classList.contains('mitrund')) return false; return !(o.hot || o.dein || /^prof\./.test(k)); };
  RUHE.weg = weg; RUHE.oben = () => (an() && !S.modus && !S.live && !S.haus ? 12 : 62); RUHE.karte = () => (an() && S.blp && !S.haus ? 1.24 : 1);   /* ohne Zahlen und Blasen darf die Stadt größer sein: Sie füllt die Fläche, die Ränder laufen aus */
  { const alt = schilder; schilder = (...a) => { $('rahmen').classList.toggle('rnah', S.zoom > 1.01 || !!S.px || !!S.py); return alt(...a); }; }
  kopf(); lage(); akteure();
  return { an };
})();
