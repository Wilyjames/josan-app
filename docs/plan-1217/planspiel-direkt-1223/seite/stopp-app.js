/* ---------- Der echte Stopp je Bereich (L3): „Unterbrochen“ hält nur die Probe an, das hier hält die App an ----------
   Die Seite schreibt nichts. Sie fragt die App nach dem Stand, und sie nennt ihr einen Bereich; die App liest Stand und Recht neu, fragt noch einmal,
   und erst das Ja der Geschäftsführung dort stoppt oder startet. Danach schickt die App den neu gelesenen Stand.
   Vertrag beider Seiten: src/modules/planspielFassung/stopp/vertrag.js (josan-app). Ohne die Marke der App (Schalter aus) steht hier nichts, und die Seite bleibt, wie sie war. */
const STOPPAPP = (() => {
  const KANAL = 'josan-planspiel', MARKE = 'josan-planspiel-stopp-an', ABLAGE = 'josan-planspiel-stopp-stand', FRISCH = 60000, GEDULD = 8000;
  let Z = null, fragt = '', um = 0, L = null, uhr = 0, uhrL = 0;   /* Z = der letzte gelesene Stand · um = wann zuletzt eine Antwort (auch „nicht gelesen“) kam · L = die letzte Bitte an die App */
  try { const q = JSON.parse(sessionStorage.getItem(ABLAGE) || 'null'); if (q && Array.isArray(q.bereiche) && Date.now() - Date.parse(q.um) < FRISCH) { Z = q; um = Date.parse(q.um); } } catch (e) { /* nichts gemerkt */ }
  let fehlt = null;   /* null = der Stand gilt ; Text = zuletzt nicht gelesen, mit Grund */
  const rein = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const da = () => { try { return window.parent !== window && window.parent.location.origin === location.origin && sessionStorage.getItem(MARKE) === '1'; } catch (e) { return false; } };
  const neuRuf = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const zeit = iso => { const d = new Date(iso || NaN); return isNaN(d) ? '' : new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(d) + ' Uhr'; };
  const malenT = () => { if (S.auto) tafelR(); };
  function lesen() {
    if (!da() || fragt) return; const r = fragt = neuRuf(); clearTimeout(uhr);
    uhr = setTimeout(() => { if (fragt === r) { fragt = ''; um = Date.now(); fehlt = 'Die App antwortet nicht.'; malenT(); } }, GEDULD);
    parent.postMessage({ kanal: KANAL, v: 1, art: 'stopp-lesen', ruf: r }, location.origin);
  }
  const von = id => (Z ? Z.bereiche.find(b => b.id === id) : null) || null, gestoppt = id => { const b = da() ? von(id) : null; return b && b.gestoppt ? b : null; };
  function stand(d) {
    fragt = ''; clearTimeout(uhr); um = Date.now(); const vorher = JSON.stringify(Z && Z.bereiche);
    if (d.gelesen === true && Array.isArray(d.bereiche)) { fehlt = null; Z = { um: String(d.um), darf: d.darf === true, bereiche: d.bereiche.map(b => ({ id: String(b.id), name: String(b.name), gestoppt: b.gestoppt === true, seit: b.seit || null, grund: String(b.grund || '') })) }; try { sessionStorage.setItem(ABLAGE, JSON.stringify(Z)); } catch (e) { /* ohne Speicher: wird neu gelesen */ } }
    else fehlt = String(d.satz || '');
    if (vorher !== JSON.stringify(Z && Z.bereiche)) AUTO.rechteNeu('Echter Stopp der Bereiche'); malenT();
  }
  function senden(id, tun) {
    if (!da()) return toast('Stoppen geht nur in der App.'); const m = { kanal: KANAL, v: 1, art: 'stopp', ruf: neuRuf(), bereich: id, tun };
    L = { ruf: m.ruf, id, stand: 'fragt' }; clearTimeout(uhrL); uhrL = setTimeout(() => { if (L && L.ruf === m.ruf && L.stand === 'fragt') { L.stand = 'still'; toast('Die App antwortet nicht. Es ist nichts geändert.'); } }, 5000);
    parent.postMessage(m, location.origin);
  }
  /* Eine einzelne Aktion, die der Server nach zwei Fehlern ausgesetzt hat: Die App liest neu, fragt nach und stellt die Stufe von davor ein (stopp/weiter.js in josan-app) */
  function weiter(aktion) {
    if (!da()) return toast('Das geht nur in der App.'); const m = { kanal: KANAL, v: 1, art: 'weiter', ruf: neuRuf(), aktion };
    L = { ruf: m.ruf, id: aktion, stand: 'fragt', weiter: true }; clearTimeout(uhrL); uhrL = setTimeout(() => { if (L && L.ruf === m.ruf && L.stand === 'fragt') { L.stand = 'still'; toast('Die App antwortet nicht. Es ist nichts geändert.'); } }, 5000);
    parent.postMessage(m, location.origin);
  }
  window.addEventListener('message', e => {
    const d = e.data; if (e.origin !== location.origin || e.source !== window.parent || !d || d.kanal !== KANAL) return;
    if (d.art === 'stopp-stand') return stand(d);
    if (d.art !== 'stand' || !L || d.ruf !== L.ruf) return;
    L.stand = String(d.stand); clearTimeout(uhrL); toast(rein(d.satz)); if (L.stand === 'ganz') { PROT.neu({ art: 'ausfuehrung', titel: 'In der App: ' + rein(d.satz), wer: 'du' }); if (L.weiter && AUTO.fragen) AUTO.fragen(); }   /* Stufen melden sich nicht von selbst: gleich neu lesen */
  });
  const zustandT = b => (b.gestoppt ? 'gestoppt' + (zeit(b.seit) ? ' · seit ' + zeit(b.seit) : '') : 'läuft');
  const lohn = '<div class="wahl stz"><div><b>Lohn</b><small>macht immer ein Mensch</small></div><small>kein Stopp nötig</small></div>';
  /* Der Block unter „Rechte“ */
  function block() {
    if (!da()) return ''; if (!fragt && Date.now() - um > FRISCH) setTimeout(lesen, 0);
    const darf = !!Z && Z.darf && S.profil === 'gf' && fehlt === null, kopf = '<h3>Echter Stopp je Bereich</h3><p>Nach einem Stopp startet und erledigt der Zwilling in diesem Bereich nichts mehr. Die Einstellungen bleiben gespeichert. Alte Abläufe mit eigener Stufe laufen weiter. „Wieder starten“ gibt genau den Stand von vorher zurück.</p>';
    const neu = `<div class="paar">${kn('stoppLesen', fragt ? 'Wird gelesen …' : 'Stand neu lesen', 'undo', 'neben', fragt ? 'disabled' : '')}</div>`;
    if (!Z) return teil(kopf + (fragt || fehlt === null ? '<p class="hinw" role="status">Der Stand wird gelesen …</p>' : `<p class="hinw" role="status">${ico('warn')}<span>Nicht gelesen. ${rein(fehlt)}</span></p>${neu}`), 'eng');
    return teil(kopf + (fehlt === null ? '' : `<p class="hinw" role="status">${ico('warn')}<span>Gerade nicht gelesen. ${rein(fehlt)} Unten steht der Stand von ${zeit(Z.um)}.</span></p>`)
      + Z.bereiche.map(b => `<div class="wahl stz${b.gestoppt ? ' aus' : ''}" data-stopp="${rein(b.id)}"><div><b>${rein(b.name)}</b><small>${zustandT(b)}</small>${b.gestoppt && b.grund ? `<small>${rein(b.grund)}</small>` : ''}</div>${darf ? kn(`stopp:${rein(b.id)}:${b.gestoppt ? 'start' : 'stopp'}`, b.gestoppt ? 'Wieder starten' : 'Stopp', '', 'neben') : ''}</div>`).join('') + lohn
      + `<p class="kleinp">${darf ? 'Die App fragt noch einmal nach. Erst dein Ja dort gilt.' : 'Stoppen darf nur die Geschäftsführung.'} Gelesen am ${zeit(Z.um)}.</p>${neu}`, 'eng');
  }
  /* Unter „Zustand“: Die Probe zu unterbrechen, hält die App nicht an. */
  function hinweis() {
    if (!da()) return ''; if (!fragt && Date.now() - um > FRISCH) setTimeout(lesen, 0); const l = Z && fehlt === null ? Z.bereiche.filter(b => b.gestoppt) : null;
    return `<p class="hinw">${ico('info')}<span>„Unterbrochen“ gilt nur für diese Probe. In der App: ${l ? (l.length ? 'gestoppt: ' + l.map(b => rein(b.name)).join(', ') : 'kein Bereich gestoppt') : fragt || fehlt === null ? 'wird gelesen …' : 'nicht gelesen'}.</span></p><div class="paar">${kn('apT:2', 'Echter Stopp je Bereich', 'next', 'neben')}</div>`;
  }
  ACT.stopp = (n, id, tun) => senden(id, tun);
  ACT.stoppLesen = () => { lesen(); malenT(); };
  return { block, hinweis, gestoppt, lesen, senden, weiter, da, seit: b => zeit(b.seit), get stand() { return Z; }, get fehlt() { return fehlt; }, get letzte() { return L; } };
})();
