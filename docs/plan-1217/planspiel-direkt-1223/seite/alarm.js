/* ---------- ALARM: Ein Arbeitsunfall steht bei der Geschäftsführung ganz oben (Rezept vom 22.12., Zeile 4.8; C2-SPERRE) ----------
   Quelle: die Einträge „Unfall – Baustelle“ im Haus QM (gelesen aus dem Verbandbuch). Offen heißt: noch nicht bearbeitet.
   Genannt werden Baustelle, Tag und wer dran ist. Nie die Person, nie die Verletzung: Beides liest die Seite gar nicht.
   Sind keine Unfälle gelesen, steht hier nichts Beruhigendes: Die Seite sagt nur, was sie weiß. „Probe“ zeigt den Alarm ohne echten Unfall. */
const ALARM = (() => {
  const SIEHT = ['gf', 'vw'], FRIST = 'Die Anzeige an die Berufsgenossenschaft hat eine Frist von 3 Tagen.'; let probe = 0;
  /** Die offenen Unfälle: { n Baustelle, tag, wer, d Nummer in OBJ } */
  const offen = () => OBJ.reduce((l, o, d) => { const m = /^Unfall(?: – (.+))?$/.exec(o.n); if (m && o.a !== 'plan' && o.a !== 'uhr' && o.z !== 'ok' && o.z !== 's') l.push({ n: m[1] || '', tag: (/Tag des Unfalls (\d\d\.\d\d\.\d{4})/.exec((o.q || []).join(' ')) || [])[1] || '', wer: o.v || 'Verwaltung', d }); return l; }, []);
  const liste = () => (probe ? [{ n: BS.length ? BS[0].n : 'eine Baustelle', tag: new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Berlin' }), wer: 'Verwaltung', d: -1 }] : SIEHT.includes(S.profil) ? offen() : []);
  const weg = () => (AB ? AB.k.findIndex(q => /BG-Unfallanzeige/.test(q[0]) && q[2].length && !q[6]) : -1);
  const kopf = l => (l.length === 1 ? `Arbeitsunfall${l[0].n ? ': ' + l[0].n : ''}` : `${l.length} Arbeitsunfälle sind offen`);
  function karte() {
    const l = liste(), w = weg(); if (!l.length) return '';
    return teil(`<div class="split">${probe ? chip('Probe', C.lila) : chip('Alarm', C.rot)}${probe ? `<button class="mini" data-do="alarmP:0">Probe beenden${ico('close')}</button>` : ''}</div><h2>${kopf(l)}</h2>${l.slice(0, 5).map(x => `<button class="fadl" ${x.d >= 0 ? `data-ziel="${x.d}"` : 'disabled'} style="--t:${probe ? C.lila : C.rot}"><i class="pkt"></i><span><b>${l.length > 1 && x.n ? x.n : 'Gemeldet, noch nicht bearbeitet'}</b><small>${[x.tag && 'Tag des Unfalls ' + x.tag, 'dran: ' + x.wer].filter(Boolean).join(' · ')}</small></span></button>`).join('')}${l.length > 5 ? `<p class="kleinp">Dazu ${l.length - 5} weitere im Haus QM.</p>` : ''}<p class="kleinp">${FRIST} Person und Verletzung stehen nur im Verbandbuch der App.</p>${w >= 0 ? `<div class="paar">${kn('alarmW', 'Was jetzt zu tun ist', 'play')}</div>` : ''}`, 'alarmk" role="alert');
  }
  /* rechts ganz oben, über jeder Ansicht von „Jetzt“ */
  const an = () => S.modus === 0 && !S.haus && !S.einst && !S.auto && !S.live && !S.tour && !S.bezug && !S.folgen && liste().length > 0;
  { const alt = pJetzt; pJetzt = (...a) => (an() ? karte() : '') + alt(...a); }
  /* und in der Stadt: ein Band, das auch auf dem Handy zuerst kommt */
  function band() {
    const s = $('szene'); if (!s) return; let b = $('alarmb'); const l = S.tour || S.haus ? [] : liste(); if (!l.length) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.id = 'alarmb'; b.dataset.do = 'alarm'; s.appendChild(b); } const h = `${ico('warn')}<span><b>${kopf(l)}</b><small>${probe ? 'Probe' : [l[0].tag, 'dran: ' + l[0].wer].filter(Boolean).join(', ')}</small></span>`; if (b._h !== h) { b.innerHTML = h; b._h = h; } b.className = probe ? 'probe' : '';
  }
  SIGX.push(() => { band(); return 'U' + probe + liste().map(x => x.d).join('.'); });
  const zeig = () => { if (S.tour) tourEnde(true); Object.assign(S, { modus: 0, live: null, folgen: 0, auto: 0, einst: '', haus: '', bezug: null, ueb: 1 }); malen({ alles: true }); const a = $('seite'); if (a) a.scrollTop = 0; const k = document.querySelector('.alarmk'); if (k && innerWidth < 951) k.scrollIntoView({ block: 'center' }); };
  ACT.alarm = () => zeig(); ACT.alarmP = n => { probe = n ? 1 : 0; zuF(); zeig(); }; ACT.alarmW = () => { const w = weg(); if (w >= 0) act('ablW:' + w); };
  SUCHL.push(['Unfall-Alarm als Probe', 'So sieht die Geschäftsführung einen Arbeitsunfall', 'alarmP:1', 'warn', C.lila]); SUCHT.push('unfall-alarm als probe so sieht die geschaeftsfuehrung einen arbeitsunfall');
  return { offen, liste, weg, band };
})();
window.ALARM = ALARM;   // für die Probe (abnahme/test-46)
