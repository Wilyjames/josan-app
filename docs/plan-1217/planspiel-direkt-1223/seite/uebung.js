/* ---------- Übung (Zeile 28, L10) ----------
   Teil 1: ein echter Fall aus der Woche, so wie sie beim Start gelesen war. Drei Fragen; die richtige Antwort ist immer das Ergebnis des Rechenkerns
   (Motor 5, Ausgangsplan ohne Annahmen), nie ein geschriebener Satz. Der Fall bleibt stehen, auch wenn neue Daten kommen.
   Teil 2: vier Pannen beim Ausführen; richtig ist die Regel der App (v2/ansicht/ausfuehrung). Nichts wird gespeichert, keine Note. Lohn kommt nicht vor. */
const UEBUNG = (() => {
  const REIF = [['ja', 'Ja, sicher'], ['best', 'Ja, aber noch zu bestätigen'], ['nein', 'Nein, Stunden gehen verloren']];
  const PANNEN = [
    ['Das Fahrzeug fällt vorher weg', 'Du hast entschieden. Kurz bevor es losgeht, ist das Fahrzeug nicht mehr da. Was macht der Zwilling?', ['Er stoppt nur, was am Fahrzeug hängt, und rechnet neu', 'Er stoppt alles und fängt von vorn an', 'Er macht weiter wie entschieden'], 'Vor jedem Schritt wird neu gelesen. Auf einen alten Stand wird nichts reserviert.'],
    ['Zwei wollen dasselbe Fahrzeug', 'Zwei Verantwortliche entscheiden gleichzeitig, beide für dasselbe Fahrzeug. Was passiert?', ['Die zweite Entscheidung wird abgewiesen und erfährt den Grund', 'Die letzte Entscheidung gilt', 'Beide bekommen das Fahrzeug'], 'Ein Fahrzeug gehört immer nur zu einer Entscheidung.'],
    ['Das Fahrzeug klappt, das Bett nicht', 'Das Fahrzeug ist zugeteilt. Dann sagt die Unterkunft ab. Was wird aus dem Fahrzeug?', ['Es bleibt zugeteilt, nur was am Bett hängt, wartet', 'Es wird zurückgegeben', 'Es wird noch einmal angefragt'], 'Was geklappt hat, bleibt. Nur was am Bett hängt, wartet.'],
    ['Die Verbindung bricht ab', 'Die Zuteilung ist angekommen, aber die Antwort geht verloren. Was zuerst?', ['Nachsehen, ob sie angekommen ist', 'Sofort noch einmal senden', 'Als abgelehnt eintragen'], 'Fehlt eine Antwort, wird erst nachgesehen und nie blind noch einmal gesendet.']];
  let U = null, WARTET = 0;
  const mische = (l, n) => l.map((x, i) => [x, (i * 7 + n * 5 + 3) % 11]).sort((a, b) => a[1] - b[1]).map(x => x[0]);   /* fest je Fall: dieselbe Übung sieht immer gleich aus */
  const name = x => (x.art === 'fahrzeug' ? FZN(x.i) : NM(x.i)), reif = x => (x.verl > 0 ? 'nein' : x.bed > 0 ? 'best' : 'ja');
  /* Fälle aus Motor 5: nur wo es genug echte Gegenwerte gibt ; ungelesen → der Grund steht da */
  function faelleAus(h) {
    if (!h.gelesen) return { grund: h.grund, l: [] }; const p = h.p.filter(x => x.betr > 0 && x.bn.length), orte = [...new Set(p.flatMap(x => x.bn))], std4 = [...new Set(p.map(x => x.betr))];
    const l = p.map((x, k) => {
      const falschO = orte.filter(o => !x.bn.includes(o)), falschS = std4.filter(s => s !== x.betr).sort((a, b) => Math.abs(a - x.betr) - Math.abs(b - x.betr)), F = [];
      if (falschO.length) F.push({ f: 'Welche Baustelle trifft es' + (x.bn.length > 1 ? ' (eine davon)' : '') + '?', w: mische([[x.bn[k % x.bn.length], 1], ...mische(falschO, k).slice(0, 2).map(o => [o, 0])], k), r: 'Getroffen: ' + x.bn.join(', ') + ' · ' + zahl(x.n, 'Schicht', 'Schichten') });
      if (falschS.length) F.push({ f: 'Wie viele Stunden hängen daran?', w: [[x.betr, 1], ...falschS.slice(0, 2).map(s => [s, 0])].sort((a, b) => a[0] - b[0]).map(([s, r]) => [stdM(s), r]), r: stdM(x.betr) + ' in ' + zahl(x.n, 'Schicht', 'Schichten') });
      F.push({ f: 'Gibt es Ersatz?', w: REIF.map(([c, t]) => [t, c === reif(x) ? 1 : 0]), r: x.text + (x.grund ? ' ' + x.grund : ''), ers: 1 });
      return { titel: name(x) + ' fällt aus', art: x.art, i: x.i, F };
    });
    return { grund: l.length ? '' : 'In dieser Woche trifft kein einzelner Ausfall mehr eine Schicht.', l };
  }
  const pannen = () => PANNEN.map(([t, f, w, r], k) => ({ titel: t, F: [{ f, w: mische(w.map((x, i) => [x, i ? 0 : 1]), k), r }] }));
  function start(teil) {
    if (teil === 2) { U = { teil, stand: '', l: pannen(), k: 0, a: {}, g: 0, von: 0, ri: 0 }; return zeig(); }
    const h = R.basis({ art: 'halt' }); if (!h) { U = null; WARTET = 1; return fenster('Übung', warteT('Der Fall wird vorbereitet …')); }
    const q = faelleAus(h); WARTET = 0; U = { teil: 1, stand: AN.stand, l: q.l, grund: q.grund, k: 0, a: {}, g: 0, von: 0, ri: 0 }; zeig();
  }
  const ersatz = x => { const D = R.basis({ art: 'punkt', wie: x.art, i: x.i }); if (!D || !D.gelesen) return ''; const o = D.opt[0]; return !o ? '' : (o.p.length ? ' Der Rechner nimmt: ' + o.p.map(NM).join(', ') + '.' : '') + (o.f.length ? ' Fahrzeug: ' + o.f.map(FZN).join(', ') + '.' : ''); };
  function zeig() {
    const x = U.l[U.k], fertig = !x;
    if (x && x.art && U.g && !x.ers) x.ers = ersatz(x);
    const kopf = `<p class="kleinp">${U.teil === 1 ? 'Echte Woche, Stand ' + U.stand + ' Uhr. Neue Daten ändern diesen Fall nicht.' : 'Regeln der App für die Ausführung.'} Nichts wird gespeichert.</p>`;
    if (fertig) return fenster('Übung', kopf + (U.l.length ? `<p><b>${U.ri} von ${U.von} Antworten waren richtig.</b></p><p>Alle ${U.l.length} Fälle sind durch.</p>` : `<p>${U.grund}</p>`) + `<div class="paar" style="margin-top:14px">${kn('uebung', 'Zur Auswahl', 'undo', 'neben')}${kn('zu', 'Schließen', 'check')}</div>`);
    const voll = x.F.every((_, i) => U.a[i] != null);
    fenster('Übung', kopf + `<h3 class="grp">Fall ${U.k + 1} von ${U.l.length}</h3><p><b>${x.titel}</b></p>` + x.F.map((q, i) => `<fieldset class="ueb-f"><legend>${q.f}</legend>${q.w.map(([t, r], j) => { const w = U.a[i] === j; return `<button class="wahl ${w ? 'an' : ''}${U.g ? (r ? ' ueb-r' : w ? ' ueb-x' : '') : ''}" aria-pressed="${w}" data-do="uebA:${i}:${j}"${U.g ? ' disabled' : ''}>${t}${U.g && r ? ' · richtig' : U.g && w ? ' · deine Antwort' : ''}</button>`; }).join('')}${U.g ? `<p>${q.r}${q.ers && x.ers ? x.ers : ''}</p>` : ''}</fieldset>`).join('')
      + (U.g ? `<p role="status"><b>${x.F.filter((q, i) => q.w[U.a[i]][1]).length} von ${x.F.length} richtig.</b></p>` : '') + `<div class="paar" style="margin-top:14px">${kn('uebung', 'Übung beenden', 'close', 'neben')}${U.g ? kn('uebW', U.k + 1 < U.l.length ? 'Nächster Fall' : 'Ergebnis', 'next') : `<button class="haupt" data-do="uebG"${voll ? '' : ' disabled'}>Vergleichen</button>`}</div>`);
  }
  const wahl = () => { U = null; WARTET = 0; fenster('Übung', `<p>Du antwortest zuerst, dann siehst du die Antwort des Rechners. Keine Note, nichts wird gespeichert.</p><div class="pl"><button data-do="uebS:1">${sym('sim', C.lila)}<span>Ein echter Fall dieser Woche<small>Eine Person oder ein Fahrzeug fällt aus</small></span>${ico('next')}</button><button data-do="uebS:2">${sym('warn', C.gelb)}<span>Beim Ausführen geht etwas schief<small>vier Pannen, was gilt dann?</small></span>${ico('next')}</button></div>`); };
  BEW.push(() => {
    ACT.uebung = wahl; ACT.uebS = n => start(n); ACT.uebA = (n, v, w) => { if (!U || U.g) return; const o = $('fenster').scrollTop; U.a[n] = +w; zeig(); $('fenster').scrollTop = o; const b = document.querySelector(`[data-do="uebA:${n}:${w}"]`); if (b) b.focus({ preventScroll: true }); };
    ACT.uebG = () => { const x = U && U.l[U.k]; if (!x || U.g || !x.F.every((_, i) => U.a[i] != null)) return; U.g = 1; U.von += x.F.length; U.ri += x.F.filter((q, i) => q.w[U.a[i]][1]).length; zeig(); };
    ACT.uebW = () => { if (!U || !U.g) return; U.k++; U.a = {}; U.g = 0; zeig(); };
    /* Wird noch gerechnet, geht es von allein weiter, solange das Fenster offen ist. */
    R.hoerer.push(() => { if (WARTET && !$('fenster').open) WARTET = 0; if (WARTET && R.basis({ art: 'halt' })) return start(1); const x = U && U.g && $('fenster').open && document.querySelector('.ueb-f') && U.l[U.k]; if (x && x.art && !x.ers && ersatz(x)) { const o = $('fenster').scrollTop; zeig(); $('fenster').scrollTop = o; } });
    const kopf1 = kopf; kopf = () => { kopf1(); $('ebenen').insertAdjacentHTML('beforeend', `<button data-do="uebung">${ico('sim')}Übung</button>`); }; kopf();
    window.UEBUNG = UEBUNG;   /* für die Prüfung von außen */
  });
  return { faelleAus, reif, get jetzt() { return U; } };
})();
