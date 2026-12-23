/* ---------- Ja, Nein oder Einspruch zu den Vorschlägen des Zwillings (G6, L3b) ----------
   Die Seite schreibt nichts. Sie fragt die App nach den offenen Fragen und nennt ihr eine Frage und eine Antwort; die App liest alles neu, zeigt jede Zeile
   mit Namen und was passiert, und erst das Ja dort zählt. Danach schickt die App den neu gelesenen Stand.
   Eine Frage = ein Thema in einem Zustand: 94-mal „Dokument anfordern“ ist eine Frage. Namen von Personen kommen nie hierher.
   Vertrag beider Seiten: src/modules/planspielFassung/antwort/vertrag.js (josan-app). Ohne die Marke der App (Schalter aus) bleibt die Seite, wie sie war. */
const ANTWAPP = (() => {
  const KANAL = 'josan-planspiel', MARKE = 'josan-planspiel-antwort-an', ABLAGE = 'josan-planspiel-antwort-stand', FRISCH = 60000, GEDULD = 12000, RAUM = 'Vorschläge';
  let Z = null, fragt = '', um = 0, fehlt = null, L = null, uhr = 0, uhrL = 0;   /* Z = die letzte gelesene Liste · um = wann zuletzt eine Antwort (auch „nicht gelesen“) kam · fehlt = Text, wenn zuletzt nicht gelesen · L = die letzte Bitte an die App */
  try { const q = JSON.parse(sessionStorage.getItem(ABLAGE) || 'null'); if (q && Array.isArray(q.gruppen) && Date.now() - Date.parse(q.um) < FRISCH) { Z = q; um = Date.parse(q.um); } } catch (e) { /* nichts gemerkt */ }
  const rein = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), neuRuf = () => 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const da = () => { try { return window.parent !== window && window.parent.location.origin === location.origin && sessionStorage.getItem(MARKE) === '1'; } catch (e) { return false; } };
  const teileZ = iso => { const d = new Date(iso || NaN); return isNaN(d) ? null : Object.fromEntries(new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).formatToParts(d).map(p => [p.type, p.value])); };
  const tag = iso => { const t = teileZ(iso); return t ? `${t.day}.${t.month}.${t.year}` : ''; }, zeit = iso => { const t = teileZ(iso); return t ? `${tag(iso)}, ${t.hour}:${t.minute} Uhr` : ''; };
  const offenF = () => $('fenster').open && $('fenster').querySelector('[data-antw]'), malenT = () => { if (offenF()) { const y = $('fenster').scrollTop; zeigen(); $('fenster').scrollTop = y; } if (!S.einst && !S.auto && (S.haus === 'zwilling' || !S.haus && S.modus === 0)) tafelR(); };
  function lesen() {
    if (!da() || fragt) return; const r = fragt = neuRuf(); clearTimeout(uhr);
    uhr = setTimeout(() => { if (fragt === r) { fragt = ''; um = Date.now(); fehlt = 'Die App antwortet nicht.'; malenT(); } }, GEDULD);
    parent.postMessage({ kanal: KANAL, v: 1, art: 'antwort-lesen', ruf: r }, location.origin);
  }
  const frisch = () => { if (!fragt && Date.now() - um > FRISCH) setTimeout(lesen, 0); };
  function stand(d) {
    fragt = ''; clearTimeout(uhr); um = Date.now();
    if (d.gelesen === true && Array.isArray(d.gruppen)) {
      fehlt = null; Z = { um: String(d.um), lohn: +d.lohn || 0, gruppen: d.gruppen.map(g => ({ k: String(g.k), thema: String(g.thema || ''), status: String(g.status), anzahl: +g.anzahl || 0, mindestens: g.mindestens === true, seit: g.seit || null, bis: g.bis || null, wer: (Array.isArray(g.wer) ? g.wer : []).map(String), darf: (Array.isArray(g.darf) ? g.darf : []).filter(t => TUN[t]), grenze: String(g.grenze || ''), ort: g.ort && /^\/[a-z_]+$/.test(g.ort.pfad) ? { pfad: g.ort.pfad, name: String(g.ort.name) } : null })) };
      try { sessionStorage.setItem(ABLAGE, JSON.stringify(Z)); } catch (e) { /* ohne Speicher: wird neu gelesen */ }
    } else fehlt = String(d.satz || '');
    malenT();
  }
  function senden(i, tun) {
    const g = Z && Z.gruppen[i]; if (!g || !g.darf.includes(tun)) return; if (!da()) return toast('Antworten geht nur in der App.'); const m = { kanal: KANAL, v: 1, art: 'antwort', ruf: neuRuf(), gruppe: g.k, tun };
    L = { ruf: m.ruf, k: g.k, tun, stand: 'fragt' }; clearTimeout(uhrL); uhrL = setTimeout(() => { if (L && L.ruf === m.ruf && L.stand === 'fragt') { L.stand = 'still'; toast('Die App antwortet nicht. Es ist nichts geändert.'); } }, 5000);
    parent.postMessage(m, location.origin);
  }
  window.addEventListener('message', e => {
    const d = e.data; if (e.origin !== location.origin || e.source !== window.parent || !d || d.kanal !== KANAL) return;
    if (d.art === 'antwort-stand') return stand(d);
    if (d.art !== 'stand' || !L || d.ruf !== L.ruf) return;
    L.stand = String(d.stand); clearTimeout(uhrL); if (L.stand !== 'offen') toast(rein(d.satz)); if (/^(ganz|teilweise|zurueck)$/.test(L.stand)) PROT.neu({ art: L.stand === 'zurueck' ? 'zurueck' : 'ausfuehrung', titel: 'In der App: ' + rein(d.satz), wer: 'du' });
  });
  /* ---------- Was man sieht ---------- */
  const TUN = { ja: ['Ja', 'check'], nein: ['Nein', 'close'], einspruch: ['Einspruch', 'hand'] }, menge = g => (g.mindestens ? 'mindestens ' : '') + zahl(g.anzahl, 'Vorschlag', 'Vorschläge');
  const gut = () => !!Z && fehlt === null, NAME = c => (c === 'qm' ? 'Qualitätsmanagement' : PN[c]), meine = c => (gut() ? Z.gruppen.filter(g => c === 'gf' || c === 'ad' || g.wer.includes(NAME(c))) : []);
  const zeile = (g, i) => `<div class="wahl antz" data-antw="${rein(g.k)}"><div><b>${rein(g.thema)}</b><small>${menge(g)}${tag(g.seit) ? ' · seit ' + tag(g.seit) : ''}</small><small>Dran: ${g.wer.map(rein).join(', ')}</small>${g.status === 'einspruch_frist' && zeit(g.bis) ? `<small style="color:${C.gelb}">Läuft ab ${zeit(g.bis)} von allein</small>` : ''}${g.darf.includes('ja') || g.status === 'einspruch_frist' ? '' : `<small>${g.grenze ? rein(g.grenze).replace(/\.?$/, '.') : 'Das kann die App nicht selbst ausführen.'}${g.ort ? '' : ' Bitte selbst erledigen.'}</small>`}</div><div class="antk">${!g.darf.includes('ja') && g.ort ? `<button class="neben" data-do="antwOrt:${i}">${rein(g.ort.name)} öffnen</button>` : ''}${g.darf.map(t => `<button class="${t === 'nein' ? 'neben' : 'haupt'}" data-do="antw:${i}:${t}" aria-label="${TUN[t][0]}: ${rein(g.thema)}">${TUN[t][0]}${ico(TUN[t][1])}</button>`).join('')}</div></div>`;
  function inhalt() {
    frisch(); const neu = `<button class="mini" data-do="antwLesen" ${fragt ? 'disabled' : ''}>${ico('undo')}${fragt ? 'Wird gelesen …' : 'Neu lesen'}</button>`;
    if (!Z) return fragt || fehlt === null ? '<p class="hinw" role="status">Die Vorschläge werden gelesen …</p>' : `<p class="hinw" role="status">${ico('warn')}<span>Nicht gelesen. ${rein(fehlt)}</span></p>${neu}`;
    const alle = Z.gruppen, vorn = new Set(meine(S.profil)), l = alle.map((g, i) => [g, i]), mein = l.filter(q => vorn.has(q[0])), rest = l.filter(q => !vorn.has(q[0])), n = alle.reduce((a, g) => a + g.anzahl, 0), mind = alle.some(g => g.mindestens);
    return (fehlt === null ? '' : `<p class="hinw" role="status">${ico('warn')}<span>Gerade nicht gelesen. ${rein(fehlt)} Unten steht der Stand von ${zeit(Z.um)}.</span></p>`)
      + (alle.length ? `<p>${alle.length === 1 ? 'Eine Frage wartet' : alle.length + ' Fragen warten'} auf eine Antwort. ${alle.length === 1 ? 'Dahinter' : 'Dahinter stehen zusammen'} ${alle.length === 1 ? (n === 1 ? 'steht ' : 'stehen ') : ''}${mind ? 'mindestens ' : ''}${zahl(n, 'Vorschlag', 'Vorschläge')}. Die App zeigt vor deinem Ja jede Zeile mit Namen.</p>` : '<p>Keine Frage offen. Der Zwilling wartet auf nichts.</p>')
      + mein.map(q => zeile(...q)).join('') + (rest.length ? `<h4>Bei anderen</h4>${rest.map(q => zeile(...q)).join('')}` : '')
      + (Z.lohn ? `<p class="kleinp">${zahl(Z.lohn, 'Vorschlag', 'Vorschläge')} zum Lohn: Das entscheidet nur der Lohnbereich, nicht die Stadt.</p>` : '') + `<p class="kleinp">Gelesen am ${zeit(Z.um)}.</p>${neu}`;
  }
  const kopfT = 'Ja oder Nein sagen', block = () => (da() ? teil(`<h3>${kopfT}</h3>${inhalt()}`, 'eng antb') : '');
  const zeigen = () => fenster(kopfT, `<div data-antw="">${inhalt()}</div><div class="paar" style="margin-top:14px">${kn('zu', 'Schließen', 'check', 'neben')}</div>`);
  /* Auf „Jetzt“: eine Zeile, nur wenn für dieses Profil etwas wartet */
  function hinweis() { if (!da() || /^(lo|mi|sa)$/.test(S.profil)) return ''; frisch(); const l = meine(S.profil); return l.length ? teil(`<button class="zeile folge" data-do="antwAuf" style="--t:${C.lila}">${sym('chat', C.lila)}<strong>Der Zwilling fragt dich<small>${zahl(l.length, 'Frage wartet', 'Fragen warten')} auf dein Ja oder Nein</small></strong><span class="st">${ico('next')}</span></button>`, 'eng t-antw') : ''; }
  ACT.antw = (n, v, w) => senden(n, w); ACT.antwAuf = () => zeigen(); ACT.antwLesen = () => { lesen(); malenT(); };
  ACT.antwOrt = n => { const g = Z && Z.gruppen[n]; if (g && g.ort) { zuF(); GESTEN.hin([g.ort.pfad, g.ort.name, 0]); } };
  { const alt = pHaus; pHaus = () => { const h = alt(), r = S.haus === 'zwilling' && HAUS.zwilling.r[S.raum]; if (!r || r[0] !== RAUM || !da()) return h; const i = h.indexOf('<div class="teil', 1); return i < 0 ? h + block() : h.slice(0, i) + block() + h.slice(i); }; }
  { const alt = pJetzt; pJetzt = () => { const h = alt(), z = hinweis(); return z ? h.replace('<div class="fuell"></div>', () => z + '<div class="fuell"></div>') : h; }; }
  return { da, lesen, senden, block, inhalt, zeigen, hinweis, entscheidet: (t) => da() && /^In „Mein Zwilling“ entscheiden\.?$/.test(t || ''), get stand() { return Z; }, get fehlt() { return fehlt; }, get letzte() { return L; } };
})();
