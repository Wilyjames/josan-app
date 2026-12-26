/* ---------- Wily hört und spricht in der Stadt (FONCTIONS-2, 25.12.2026) ----------
   Schalter zwilling:stadt_stimme_1225: Die App setzt die Marke, bevor die Seite lädt (app: planspielFassung/stadtStimme/). Ohne sie ist hier nichts anders als vorher.
   Das Mikrofon öffnet die App, mit demselben Motor wie Wily: kein Ton verlässt das Gerät, die Erkennung des Browsers (Google, Microsoft) wird nicht mehr benutzt.
   Das Gehörte steht sofort im Feld, dann wird es gefragt, als wäre es getippt. Wer gefragt hat, indem er sprach, hört die Antwort; ein Knopf liest jede Antwort vor und hält sie an.
   Jedes Feld von Wily (.josan-feld) bekommt sein Mikrofon von selbst, auch ein neues: `MIKRO()` nach dem Zeichnen genügt, in Fenstern geschieht es hier. Aussehen: stil-zze-stimme.css. */
const STIMME = (() => {
  const marke = () => { try { return parent !== window && parent.location.origin === location.origin ? sessionStorage.getItem('josan-stadt-stimme') || '' : ''; } catch (e) { return ''; } };
  const ART0 = marke(), an = !!ART0, hoert = ART0 === '1', rein = t => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  if (!an) return { an, hoert, still: () => {}, mikro: () => {}, sag: () => {}, schweig: () => {}, antwortet: () => {}, dran: () => false };
  ART.mikro = 'M12 3A3 3 0 0 1 15 6V11A3 3 0 0 1 9 11V6A3 3 0 0 1 12 3ZM5 11A7 7 0 0 0 19 11M12 18V21'; ART.laut = 'M4 10V14H7L12 18V6L7 10ZM15.5 9A4 4 0 0 1 15.5 15M18 6.5A8 8 0 0 1 18 17.5'; ART.ruhig = 'M7 7H17V17H7Z';
  const post = x => parent.postMessage(x, location.origin);
  const GRUND = { stumm: 'Ich habe nichts gehört. Tippe noch einmal auf das Mikrofon.', gesperrt: 'Das Mikrofon ist nicht freigegeben. Du kannst es im Browser erlauben oder tippen.', kein_mikrofon: 'Dieses Gerät hat kein Mikrofon frei. Du kannst tippen.', geraet: 'Ich kann gerade nicht zuhören. Bitte Netz und freien Speicher prüfen, oder tippen.' };
  /* ---------- Hören: { feld(), sagt(Text), fertig(Text) } ---------- */
  let NR = 0, L = null, uhr = 0;
  const zeichen = () => { for (const b of document.querySelectorAll('[data-do="ruheMikro"].rmik,.wmik')) { const j = !!L && b.matches('.rmik') === !!L.suche; /* nur das Feld, in das gerade gesprochen wird */ b.classList.toggle('hoert', j); b.setAttribute('aria-pressed', j ? 'true' : 'false'); b.setAttribute('aria-label', j ? 'Fertig gesprochen' : 'Sprechen'); } };
  const weg = () => { clearTimeout(uhr); L = null; zeichen(); };
  function hoere(o) {
    if (L) { post({ art: 'stadt-ohr', nr: L.nr, tun: 'fertig' }); return; }   /* der zweite Tipp: fertig gesprochen */
    schweig(); L = { nr: ++NR, text: '', ...o }; const nr = NR; o.sagt('Einen Moment …'); zeichen(); post({ art: 'stadt-ohr', nr, tun: 'hoeren' });
    uhr = setTimeout(() => { if (L && L.nr === nr) { const l = L; weg(); l.sagt(GRUND.geraet); } }, 4000);   /* die App antwortet sofort oder gar nicht */
  }
  const still = () => { if (!L) return; post({ art: 'stadt-ohr', nr: L.nr, tun: 'still' }); weg(); };
  const insFeld = t => { const f = L && L.feld(); if (f) f.value = t; };
  function hoerStand(d) {
    if (!L || d.nr !== L.nr) return; clearTimeout(uhr); const l = L;
    if (d.stand === 'laedt') return l.sagt(d.anteil > 0 ? `Wily lernt hören, einmal auf diesem Gerät: ${Math.round(d.anteil * 100)} %` : 'Einen Moment …');
    if (d.stand === 'hoert') return l.sagt('Ich höre zu …');
    if (d.stand === 'denkt') { if (d.text) insFeld(d.text); return l.sagt(d.hinweis || 'Ich prüfe, was ich gehört habe …'); /* hinweis: Das Kontingent des Servers ist leer, die App hört auf dem Gerät */ }
    if (d.stand === 'teil') { l.text = d.text; return insFeld(d.text); }
    if (d.stand === 'text') { l.text = d.text; insFeld(d.text); l.ganz = true; l.wahl = d.wahl; return; }
    if (d.stand !== 'ende') return; weg();
    if (d.grund || !l.ganz) return l.sagt(GRUND[d.grund] || GRUND.stumm);
    if (l.wahl) return waehle(l); l.sagt(''); S.gefragt = Date.now(); l.fertig(l.text);
  }
  /* Zwei Lesarten: Wily rät nicht, ein Tipp entscheidet */
  let WAHL = null;
  function waehle(l) {
    WAHL = l; l.sagt('Ich bin nicht sicher. Meinst du …?'); const f = l.feld(), o = f && (f.closest('.josan-feld,.rfeld') || f), n = o && o.nextElementSibling, ziel = n && /^(josanSagt|ruheHoert)$/.test(n.id) ? n : o; if (!ziel) return; wahlWeg();
    ziel.insertAdjacentHTML('afterend', `<div class="pl wwahl">${l.wahl.map((t, i) => `<button type="button" data-do="wilyWahl:${i}">${ico('chat')}<span>${rein(t)}</span>${ico('next')}</button>`).join('')}</div>`);
  }
  const wahlWeg = () => document.querySelectorAll('.wwahl').forEach(e => e.remove());
  ACT.wilyWahl = n => { const l = WAHL, t = l && l.wahl[n]; WAHL = null; wahlWeg(); if (!t) return; const f = l.feld(); if (f) f.value = t; l.sagt(''); S.gefragt = Date.now(); l.fertig(t); };
  /* ---------- Das Mikrofon in jedem Feld von Wily ---------- */
  const sagtJ = t => { const e = $('josanSagt'); if (e) e.textContent = t || ''; else if (t) toast(t); };
  ACT.wilyMikro = () => { wahlWeg(); if (!$('josanText')) return; hoere({ feld: () => $('josanText'), sagt: sagtJ, fertig: t => JOSAN.schicken(t) }); };
  function mikro(wo = document) {
    const f0 = wo.querySelector && wo.querySelector('.josan-feld'), z = $('josanSagt'); if (hoert && f0 && z && f0.nextElementSibling !== z && f0.parentNode === z.parentNode) f0.after(z);   /* was Wily gerade tut, steht gleich unter dem Feld */
    if (hoert) for (const f of wo.querySelectorAll('.josan-feld')) if (!f.querySelector('.wmik')) f.querySelector('input').insertAdjacentHTML('afterend', `<button type="button" class="wmik" data-do="wilyMikro" aria-label="Sprechen" aria-pressed="false">${ico('mikro')}</button>`);
  }
  /* „Zeig mir den Fuhrpark“ im Feld von Wily, getippt oder gesprochen: Heißt ein Haus so, geht die Stadt hin, statt den Assistenten der App zu öffnen */
  if (typeof JOSANHIER !== 'undefined') { const nimm0 = JOSANHIER.nimm; JOSANHIER.nimm = (text, ...x) => {
    const m = /^(?:zeige?|öffne|geh(?:e)? (?:zu|zum|zur|in))\s+(?:mir\s+|uns\s+)?(?:den\s+|die\s+|das\s+|dem\s+|der\s+)?(.+?)[.!?]*$/i.exec(String(text || '').trim()), w = m && JOSANHIER.flach(m[1]), h = w && Object.keys(HAUS).find(k => JOSANHIER.flach(HAUS[k].n) === w);
    if (h) { S.gefragt = 0; zuF(); oeffnen(h); return true; } return nimm0(text, ...x);
  }; }
  /* ---------- Sprechen: was im Fenster steht, in derselben Reihenfolge; nie Quelle, Knöpfe oder die Frage selbst ---------- */
  let MN = 0, SP = 0, GELESEN = null;   /* S.gefragt: wann zuletzt gesprochen gefragt wurde. In S, damit es einen Tausch der Seite mitten in der Antwort übersteht: Sonst steht die Antwort da, und Wily schweigt (26.12.2026) */
  const satz = t => { const s = String(t || '').replace(/\s*·\s*/g, ', ').replace(/\s+/g, ' ').trim(); return !s ? '' : /[.!?…:]$/.test(s) ? s : s + '.'; };
  const zeile = e => [...e.childNodes].map(n => n.textContent.trim()).filter(Boolean).join(', ');
  function worte(F = $('fenster')) {
    const k = F.querySelector('.sprich span'); if (!k) return ''; const W = k.closest('[data-jo],.dtWily') || F, aus = [satz(k.textContent)];
    for (const e of W.querySelectorAll('p,.zeile strong,.joka .split')) { if (e.matches('.jofr,.joq,#josanSagt,.hinw') || e.closest('.pl,.josan-feld,.wwahl,details:not([open])') || (e.closest('.zeile') && !e.matches('strong'))) continue; aus.push(satz(zeile(e))); }
    const g = W.querySelector('.hinw span'); if (g) aus.push(satz(g.textContent));   /* der erste Vorbehalt gehört zur Antwort */
    return aus.filter(Boolean).join(' ');
  }
  const lautZ = () => { for (const b of document.querySelectorAll('.wlaut')) lautB(b); }, lautB = b => { b.innerHTML = SP ? ico('ruhig') : ico('laut'); b.setAttribute('aria-pressed', SP ? 'true' : 'false'); b.setAttribute('aria-label', SP ? 'Vorlesen stoppen' : 'Antwort vorlesen'); b.title = b.getAttribute('aria-label'); };
  const schweig = () => { if (!SP) return; post({ art: 'stadt-mund', nr: SP, tun: 'still' }); SP = 0; lautZ(); };
  const lies = (was) => { const t = typeof was === 'string' ? was.trim() : worte(was && was.querySelector ? was : undefined); if (!t) return; schweig(); SP = ++MN; GELESEN = t; post({ art: 'stadt-mund', nr: SP, tun: 'lesen', text: t }); lautZ(); };
  let WO = null; ACT.wilyLaut = () => (SP ? schweig() : lies($('fenster').open ? $('fenster') : WO && WO.isConnected ? WO : $('smartAntwort')));   /* über der Tafel ein Fenster: dessen Antwort */
  const mitKnopf = W => { const s = W.querySelector('.sprich'); if (s && s.querySelector('span') && !s.querySelector('.wlaut')) s.insertAdjacentHTML('beforeend', '<button type="button" class="wlaut" data-do="wilyLaut"></button>'); lautZ(); };
  /** Für ein Feld, dessen Antwort nicht im Fenster steht (Smart und Wily in der Tafel, smart-tafel.js): `W` ihr Platz, `z` ihr Stand (JOSANHIER.stand). Vorgelesen nur, wenn gerade gesprochen gefragt wurde, und erst die fertige Antwort */
  const antwortet = (W, z) => { if (!W || !W.querySelector) return; WO = W; if (!z || z.stand !== 'da' || (z.a && z.a.wartet)) { schweig(); return; } mitKnopf(W); if (S.gefragt) { S.gefragt = 0; lies(W); } };
  /** Gerade gesprochen gefragt: Die Antwort darauf wird vorgelesen, einmal, sobald sie ganz da steht. */
  function antwort() {
    const F = $('fenster'), s = F.querySelector('.sprich'); if (!s || !s.querySelector('span')) return; const st = typeof JOSANHIER !== 'undefined' ? JOSANHIER.stand : null;
    if (F.querySelector('[data-jo="liest"]') || (F.querySelector('[data-jo="da"]') && st && st.a && st.a.wartet)) return;   /* „wird gerade gelesen“ ist noch keine Antwort */
    mitKnopf(F);
    if (S.gefragt && F.querySelector('[data-jo="da"],.dtWily .sprich')) { S.gefragt = 0; lies(); }
  }
  { const alt = fenster; fenster = function (...x) { still(); schweig(); const o = alt(...x); mikro($('fenster')); setTimeout(() => { mikro($('fenster')); antwort(); }, 0); /* josan.js hängt sein Feld erst danach an */ return o; }; }
  $('fenster').addEventListener('close', () => { if (!$('fenster').open) { still(); schweig(); S.gefragt = 0; } });
  { const alt = tafelR; tafelR = function (...x) { const o = alt(...x); mikro($('tafelR')); return o; }; }
  addEventListener('message', e => {
    const d = e.data; if (e.source !== parent || e.origin !== location.origin || !d || d.von !== 'josan-app') return;
    if (d.art === 'stadt-ohr-stand') hoerStand(d); else if (d.art === 'stadt-mund-stand' && d.nr === SP && d.stand === 'ende') { SP = 0; lautZ(); }
  });
  addEventListener('pagehide', () => { still(); schweig(); });
  return { an, hoert, hoere, still, mikro, worte, sag: lies, schweig, antwortet,
    /** Eine gesprochene Frage geht jetzt in die App: Dort wird auch die Antwort gesprochen, hier nicht mehr */ dran: () => { const g = !!S.gefragt; S.gefragt = 0; return g; }, get laeuft() { return !!L; }, get liest() { return SP; }, get gelesen() { return GELESEN; } };
})();
window.STIMME = STIMME;   /* für die Prüfung von außen */
