/* ---------- Korrekturen: der alte Wert bleibt stehen ----------
   Ändert jemand eine Uhrzeit, den Stand einer Schicht oder eine Meldung vor Ort, hält die App beide Werte fest, dazu wer und wann. Hier stehen sie nebeneinander.
   Daten: EVT[i][9] = [was, alt, neu, Tage nach der Schicht] (App: direkt/korrektur.js). REST.kor = 1: Diese App liefert die alten Werte. Fehlt das, sagt die Seite es und zählt keine 0. */
const KORREKTUR = (() => {
  const von = q => (q && !q.leer && EVT[q.i] && EVT[q.i][9]) || null, da = () => !!(REST.kor || EVT.some(e => e[9]));
  let L = null; const liste = () => L || (L = NE ? FAKT.filter(von) : []);
  const spaet = k => (k[3] > 0 ? `nachträglich, ${k[3] === 1 ? 'einen Tag' : k[3] + ' Tage'} nach der Schicht` : ''), wert = k => `vorher ${k[1]}, jetzt ${k[2]}`;
  /** für die Gruppen des Verlaufs: [Satz, Zusatz] */
  function satz(l, bn, T) {
    const wo = bn ? ' in ' + bn : ''; if (l.length === 1) { const k = von(l[0]); return [`${k[0]}${wo} geändert: ${wert(k)}`, [T, spaet(k), l[0].wer].filter(Boolean).join(' · ')]; }
    const n = l.filter(q => von(q)[3] > 0).length; return [`${l.length} Korrekturen${wo}`, [T, n ? n + ' davon nachträglich' : '', und([...new Set(l.map(q => q.wer).filter(Boolean))])].filter(Boolean).join(' · ')];
  }
  const zeile = q => { const k = von(q); return k ? `<small class="korw">${k[0]}: <s>${k[1]}</s> ${k[2]}${k[3] > 0 ? ' · ' + spaet(k) : ''}</small>` : ''; };
  /** eine Korrektur als Zeile: was, alt, neu, wer, wann */
  const eintrag = (q, mitOrt) => { const k = von(q); return `<button class="korz" data-do="korrZu:${q.i}"><span class="korv"><small>vorher</small>${k[1]}</span>${ico('next')}<span class="korn"><small>jetzt</small>${k[2]}</span><span class="kort">${mitOrt && q.b >= 0 ? BS[q.b].n + ' · ' : ''}${k[0]}<small>${[`${q.tag} ${q.z} Uhr`, q.wer, spaet(k)].filter(Boolean).join(' · ')}</small></span></button>`; };
  const OHNE = 'Die App liefert den Wert von vorher noch nicht. Darum steht hier keine Zahl.';
  function fensterK() {
    const l = [...liste()].reverse(), n = l.filter(q => von(q)[3] > 0).length;
    fenster('Korrekturen', !NE ? `<p>${FAKT[0].l}</p>` : !da() ? `<p>${OHNE}</p>` : !l.length ? `<p>Seit ${FAKT[0].tag} hat niemand eine Uhrzeit, den Stand einer Schicht oder eine Meldung vor Ort geändert.</p>`
      : `<p><b>${zahl(l.length, 'Korrektur', 'Korrekturen')}</b> seit ${FAKT[0].tag}${n ? `, ${n} davon nachträglich` : ''}. Der Wert von vorher geht nicht verloren.</p><div class="korl">${l.slice(0, 60).map(q => eintrag(q, true)).join('')}</div>${l.length > 60 ? `<p class="kleinp">Die letzten 60 von ${l.length}.</p>` : ''}<p class="kleinp">Lohn, Anträge und Daten einer Person stehen hier nicht.</p>`);
  }
  /** auf der Karte einer Schicht: jede Korrektur, die neueste zuerst */
  const karte = d => { const l = liste().filter(q => q.d === d).reverse(); return l.length ? `<h4>Korrigiert</h4><div class="korl">${l.map(q => eintrag(q)).join('')}</div>` : ''; };
  ACT.korrekturen = () => fensterK(); ACT.korrZu = i => { if ($('fenster').open) $('fenster').close(); act('fakt:' + i); };
  return { von, da, liste, satz, zeile, karte, eintrag };
})();
window.KORREKTUR = KORREKTUR;
