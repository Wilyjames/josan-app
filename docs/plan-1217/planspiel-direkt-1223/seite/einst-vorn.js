/* ---------- EINVORN: Einstellen beginnt beim Ziel, zeigt höchstens drei Stellen, und jede Sache führt zu ihren Einstellungen (Rezept vom 22.12., Zeilen R.1, R.4, R.6; C2-SPERRE) ----------
   Werte, Wirkung, Rechte und Knöpfe kommen unverändert aus teile/b11-einst.js: Hier wird nur geordnet. Nichts fällt weg, der Rest steht hinter „Mehr“. */
const EINVORN = (() => {
  const L = x => (Array.isArray(x) ? x : []), GRENZE = 3;
  /* Wozu eine Stelle da ist, in einem Satz. Die erste passende Zeile gilt */
  const ZWECK = [
    [/Gesamtziel/, 'Der Betrieb erreicht sein Ziel'], [/Unfall|Mangel/, 'Unfälle und Mängel sind schnell geklärt'], [/TÜV|Führerschein|Fahrzeug|Fuhrpark/, 'Fahrzeuge und Fahrer sind bereit'], [/^Vertretung|an die Vertretung/, 'Fehlt jemand, übernimmt sofort ein anderer'],
    [/allein\?|selbst anpassen|Handgriffe auf einmal|Widersprechen/, 'Der Zwilling nimmt dir Arbeit ab, und du behältst das letzte Wort'], [/bestätigt sein|Schichten bestätigt|Erinnerung an die Mitarbeiter|^Einsatzplan/, 'Jede Schicht ist rechtzeitig bestätigt'], [/geplant sein|Stunden geplant|offene Schicht|weit voraus/, 'Keine Schicht bleibt ohne Person'],
    [/durchgeführt|Abwesenheit|Krank/, 'Jede geplante Schicht findet statt'], [/Tankbeleg|Tanken|Kraftstoff/, 'Jeder Tankbeleg ist geprüft'], [/Material|Verlust|Defekt/, 'Das Material liegt rechtzeitig bereit'], [/Unterkunft|Fahrt/, 'Jede Person hat Bett und Fahrt'],
    [/Leistungsnachweis|\bLN\b|Rücklauf|nachgewiesen|Sakra/, 'Jede Stunde ist belegt'], [/Bilanz|Nachtrag|\bLV\b|LV-|Wirtschaftlichkeit|echnung|Projekte/, 'Jede Stunde kommt auf die Rechnung'], [/Nachweis|eingewiesen/, 'Jede Person darf arbeiten'], [/\bAntrag|\bAnträge|[a-z]santrag|Betra-/, 'Jeder Antrag bekommt schnell eine Antwort'],
    [/Zugänge|Konto|Zahl alt/, 'Daten und Zugänge stimmen'], [/Meldungen/, 'Du bekommst nur die Meldungen, die du brauchst'], [/Baustelle/, 'Die Baustelle ist sauber abgeschlossen'], [/Entscheidung|Schritt|Aufgabe|Leitung|Geschäftsführung|Zeit/, 'Nichts bleibt liegen'],
  ];
  const roh = t => String(t || '').replace(/&amp;/g, '&'), zweck = n => (ZWECK.find(q => q[0].test(roh(n))) || [0, 'Der Tag läuft ohne Lücke'])[1];
  /** Reihenfolge: was zur offenen Sache passt, was eine gerechnete Wirkung hat, Ziele, dann wie bisher */
  function ordnung(l, f) { const r = (q, i) => [f && f.test(roh(q[0])) ? 0 : 1, L(q[16]).length ? 0 : 1, q[2] === 'Ziele' ? 0 : 1, i]; return l.map((q, i) => [i, r(q, i)]).sort((a, b) => { for (let k = 0; k < 4; k++) if (a[1][k] !== b[1][k]) return a[1][k] - b[1][k]; return 0; }).map(x => x[0]); }
  function vorn(h) {
    const l = EIN(S.einst).l; if (!l.length) return h; const t = document.createElement('template'); t.innerHTML = h; const w = [...t.content.querySelectorAll('.wahl')]; if (w.length !== l.length) return h;
    const box = w[0].parentNode, anker = document.createElement('div'), auf = S.einstM === S.einst, e = S.ein[S.einst] || {}, ord = ordnung(l, S.einstF && S.einstF[0] === S.einst ? S.einstF[1] : null), nah = ord.slice(0, GRENZE), fern = ord.slice(GRENZE), offen = auf || fern.some(i => i in e);
    [...box.querySelectorAll(':scope > h3')].forEach(x => x.remove()); box.insertBefore(anker, w[0]);
    const setze = (z, ids) => { const m = new Map(); ids.forEach(i => { const n = zweck(l[i][0]); if (!m.has(n)) m.set(n, []); m.get(n).push(i); }); m.forEach((x, n) => { const g = document.createElement('section'); g.className = 'ezw'; g.innerHTML = `<h3><small>Das soll gelten</small>${n}</h3>`; x.forEach(i => g.append(w[i])); z.append(g); }); };
    setze(anker, nah); if (fern.length) { const r = document.createElement('div'); r.className = 'ezrest'; r.hidden = !offen; setze(r, fern); anker.after(r); r.insertAdjacentHTML('beforebegin', `<button class="dkmehr" data-do="ezMehr" aria-expanded="${offen}">${offen ? 'Weniger' : `Mehr: ${zahl(fern.length, 'weitere Stelle', 'weitere Stellen')}`}${ico('next')}</button>`); }
    const p = t.content.querySelector('h2 + p'); if (p) p.innerHTML = p.innerHTML.replace(/ Hier stehen die \d+ wichtigsten, mit ihrer gerechneten Wirkung\./, ` Zuerst das Ziel, darunter ${nah.length === 1 ? 'die Stelle, an der' : `die ${nah.length === 2 ? 'zwei' : 'drei'} Stellen, an denen`} du es am ehesten erreichst.`) + (RE.ei && RE.ei.o ? ' <b role="status">Die Wirkung wird gerade gerechnet.</b> Danach kann sich die Reihenfolge ändern.' : '');
    return t.innerHTML;
  }
  { const alt = pEinst; pEinst = () => { const h = alt(); try { return vorn(h); } catch (x) { return h; } }; }
  ACT.ezMehr = () => { S.einstM = S.einstM === S.einst ? '' : S.einst; tafelR(); const b = document.querySelector('[data-do="ezMehr"]'); if (b) b.focus({ preventScroll: true }); };
  /* ---------- Von jeder Sache zu ihren Einstellungen: das Haus, das sie regelt, und welche Stellen dort zu ihr gehören ---------- */
  const ZU = { schicht: ['einsatzleitung', /bestätigt|geplant|Erinnerung|durchgeführt/], wagen: ['fuhrpark', /TÜV|Fahrzeug|Führerschein/], ausweis: ['verwaltung', /Nachweis/], mappe: ['verwaltung', /Nachweis/], schlaf: ['unterkunft', /Unterkunft/], beleg: ['kraftstoff', /Tankbeleg/], funk: ['material', /Material/], paket: ['material', /Material/],
    werkzeug: ['material', /Material/], rechnung: ['finanzen', /Bilanz|echnung|Nachtrag/], brief: ['antraege', /\bAntr|Abwesenheit/], plan: ['projekte', /LV|Nachtrag|Bilanz/], uhr: ['teamleiter', /Schritt|Aufgabe/], signal: ['kommunikation', /Meldung|Erinnerung/] };
  function zu(ref) {
    if (typeof ref === 'string') return HAUS[ref] ? [ref, null] : null; const o = OBJ[ref]; if (!o || /Lohn/i.test(`${o.n} ${o.g || ''}`)) return null; const liegt = () => { const h = (WOLIEGT.get(ref) || [])[0]; return h && h !== 'lohn' && HAUS[h] ? [h, null] : null; };
    if (o.a === 'blatt') return /Leistungsnachweis|LN/.test(`${o.n} ${o.u || ''}`) ? ['berichte', /Leistungsnachweis|nachgewiesen|Rücklauf/] : liegt();
    const m = DK.idx().maL(o), b = DK.idx().bsL(o); if (/^(mensch|helm)$/.test(o.a)) return m.length === 1 && HAUS['ma.' + m[0]] ? ['ma.' + m[0], null] : ['mitarbeiter', null]; if (o.a === 'bau') return b.length === 1 && HAUS['bs.' + b[0]] ? ['bs.' + b[0], null] : ['baustelle', null]; return ZU[o.a] && HAUS[ZU[o.a][0]] ? ZU[o.a] : liegt();
  }
  ACT.ezZu = (n, v, w, s) => { const r = s.slice(5), z = zu(/^\d+$/.test(r) ? +r : r); if (!z) return; S.einstF = z[1] ? [z[0], z[1]] : null; S.einstM = ''; act('einst:' + z[0]); };
  const zeile = ref => { const z = zu(ref), E = z && RE.ei.g[EINK(z[0])]; return E && E.l.length ? `<button data-do="ezZu:${ref}"><span><small>${NURLESEN.einstellen() ? 'Einstellungen dazu' : 'Einstellen'}</small><b>Ziel: ${zweck(E.l[ordnung(E.l, z[1])[0]][0])}</b></span>${ico('next')}</button>` : ''; };
  FADEN.zusatz = zeile;   /* eine Zeile mehr unter jeder Karte (faden.js) ; im Haus einer Person oder Baustelle steht „Einstellen“ schon unten */
  return { zweck, ordnung, zu, zeile, GRENZE };
})();
window.EINVORN = EINVORN;   // für die Probe (abnahme/test-42)
