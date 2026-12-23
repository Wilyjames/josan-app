/* ---------- IM ALLTAG: die Handgriffe, die am häufigsten gebraucht werden, und was aus ihnen folgt (C2-SIM-FREI, 23.12.2026) ----------
   Gezählt in der App über 30 Tage bis 23.12.2026: nur Art und Anzahl, keine Namen. Was die Einträge heißen, ist im Code der App nachgelesen.
   Die Liste steht in der Probe unter „Dieser Fall“ und unter „Was wäre wenn?“ und führt in „Durchspielen“ (spielen.js) zuerst auf: Probe, Handgriff, Ergebnis.
   Darunter folgt für jeden durchgespielten Fall dieselbe Tafel: wer fehlt, Stunden, Ersatz, Fahrt, Bett, Kosten, was jetzt zu tun ist. Gerechnet mit KOSTEN, ein fehlender Betrag ist nie 0 €. */
const TAEGLICH = (() => {
  /* n = Name, z = Anzahl, k = genauer Name im Katalog, h = Gebäude im Katalog, a = Wirkung [Art, Bedingung, hilft], w = Wahl, r = Regel (raum-lage.js FOLGE), s = eigener Satz, tun = nächster Schritt */
  const NIX = ['nichts', '', 0], T = [
    { n: 'Schicht bestätigen', z: 345, k: 'Schicht bestätigen', h: 'wochenplan', a: ['zusage', '', 1], r: 'zusage', tun: 'Zusage der Personen holen, die noch fehlt.' },
    { n: 'Plan-Kasten bearbeiten', z: 265, k: 'Mitarbeiter einplanen / Name, Funktion, Zeiten in der Zelle setzen (+ Mitarbeiter)', h: 'wochenplan', a: NIX, s: 'Keine Stunde ändert sich. Solange der Kasten offen ist, sehen die anderen, dass du daran arbeitest. Schließt du ihn, ist er wieder frei.', tun: 'Kasten schließen, wenn du fertig bist.' },
    { n: 'Schicht auf „Durchgeführt“ setzen', z: 240, k: 'Schicht als „Durchgeführt“ feststellen', h: 'einsatzleitung', a: ['ln', '', 1], r: 'durch', tun: 'Danach den Leistungsnachweis holen.' },
    { n: 'Andere Person eintragen', z: 217, k: 'Mitarbeiter einplanen / Name, Funktion, Zeiten in der Zelle setzen (+ Mitarbeiter)', h: 'wochenplan', a: ['einmal', '', 0], neu: 1, r: 'absage', tun: 'Der neuen Person zusagen lassen. Die bisherige bekommt eine Nachricht.' },
    { n: 'Person einplanen', z: 187, k: 'Mitarbeiter einplanen / Name, Funktion, Zeiten in der Zelle setzen (+ Mitarbeiter)', h: 'wochenplan', a: ['einteil', '', 1], r: 'person', tun: 'Person eintragen und Zusage holen.' },
    { n: 'Person aus der Schicht nehmen', z: 177, k: 'Mitarbeiter aus Schicht entfernen / Personenzeile löschen', h: 'wochenplan', a: ['einmal', '', 0], r: 'absage', tun: 'Ersatz eintragen, bevor die Schicht beginnt.' },
    { n: 'Ist-Zeit eintragen', z: 132, k: 'Ist-Zeit erfassen (von/bis/Pause): „Speichern“', h: 'baustelle', a: ['ln', '', 1], r: 'ln', tun: 'Zeit mit dem Leistungsnachweis vergleichen.' },
    { n: 'Kraftstoff anfragen', z: 97, k: 'Anfrage senden (Schicht oder Besonderheit)', h: 'kraftstoff', a: NIX, w: 'sp', s: 'Keine Stunde ändert sich. Bis jemand entscheidet, ist das Geld für diese Fahrt offen.', tun: 'Anfrage prüfen und entscheiden.' },
    { n: 'Kraftstoff-Anfrage annehmen', z: 90, k: 'Anfrage annehmen & senden (Betrag freigeben)', h: 'kraftstoff', a: NIX, w: 'sp', s: 'Keine Stunde ändert sich. Danach ist das Geld für diese Fahrt freigegeben, und es fehlt noch der Tankbeleg.', tun: 'Tankbeleg einreichen lassen.' },
    { n: 'Anwesenheit qualifizieren', z: 80, k: 'Anwesenheit gemeldet: bitte qualifizieren', h: 'baustelle', a: NIX, w: 's', s: 'Keine Schicht fällt aus. Bis jemand entscheidet, ist die gemeldete Zeit für den Lohn ungeklärt.', tun: 'Gemeldete Zeit bestätigen oder ändern.' },
    { n: 'Änderung auf andere Tage übertragen', z: 72, k: 'Tag duplizieren / Übertragen auf andere Tage / Team vom Vortag / Rückgängig', h: 'wochenplan', a: NIX, w: 'sp', mehr: 1, s: 'Die Schicht selbst bleibt, wie sie ist. Dieselbe Änderung gilt danach auch an den Tagen, die du auswählst.', r: 'plan', tun: 'Tage auswählen, danach die Zusagen für diese Tage holen.' },
    { n: 'Tankbeleg einreichen', z: 61, k: 'Tankbeleg einreichen (Foto + Betrag, Baustellen, km-Stand)', h: 'kraftstoff', a: NIX, w: 'sp', s: 'Keine Stunde ändert sich. Danach fehlt noch die Prüfung.', r: 'beleg', tun: 'Beleg prüfen.' },
    { n: 'Tankbeleg einer Baustelle zuordnen', z: 59, k: 'Tankbeleg einer Baustelle zuordnen (Vorschlag übernehmen / manuell / ändern / aufheben)', h: 'kraftstoff', a: NIX, w: 'sp', s: 'Keine Stunde ändert sich. Erst danach stehen die Kosten bei dieser Baustelle.', r: 'zuordnung', tun: 'Baustelle wählen.' },
    { n: 'Tankbeleg prüfen', z: 55, k: 'Tankbeleg prüfen: Eingabe behalten / OCR übernehmen / Korrigieren', h: 'kraftstoff', a: NIX, w: 'sp', s: 'Keine Stunde ändert sich. Danach ist der Betrag geklärt.', r: 'pruefen', tun: 'Betrag mit dem Foto vergleichen.' },
    { n: 'An Tankbeleg erinnern', z: 51, k: 'Erinnern (Tankbeleg fehlt)', h: 'kraftstoff', a: NIX, w: 'sp', s: 'Keine Stunde ändert sich. Die Person bekommt eine Nachricht, der Beleg fehlt weiter.', r: 'beleg', tun: 'Beleg einreichen lassen.' },
  ];
  const L = x => (Array.isArray(x) ? x : []), roh = t => String(t || '').replace(/&amp;/g, '&'), esc = t => String(t == null ? '' : t).replace(/&(?!amp;)/g, '&amp;').replace(/</g, '&lt;');
  /** Die Zeilen für spielen.js, mit dem Eintrag des Katalogs: Von ihm kommen die Empfänger */
  const zeilen = g => T.map((t, i) => { const x = g.find(q => roh(q.n) === t.k && q.x.h === t.h); return x ? { k: 'kt' + i, n: t.n, x: x.x, a: t.a[0], b: t.a[1], hilft: t.a[2], such: t.n, tg: t } : null; }).filter(Boolean);
  const zeile = q => `<button class="emz" data-do="spAuf:${q.k}"><span><strong>${q.n}</strong><small>${q.tg.z} mal in 30 Tagen</small></span>${ico('next')}</button>`;
  const gruppe = l => (l.length ? `<h4 class="spg">Im Alltag am häufigsten <small>${l.length}</small></h4>${l.map(zeile).join('')}` : '');
  /** Unter „Dieser Fall“ und „Was wäre wenn?“: der kurze Weg, ein Klick bis zum Ergebnis */
  const karte = () => { if (S.modus !== 2 || !(S.sim === 0 || (S.sim === 6 && !WW.form.art)) || !WW.da() || !RECHTP.sim()) return ''; const l = SPIEL.zeilen().tag; return l.length ? teil(`<h3>Handgriffe im Alltag</h3><p class="kleinp">Einer antippen, und die Folgen stehen da: Stunden, Ersatz, Fahrt, Bett und Kosten.</p><div class="tgl">${l.map(zeile).join('')}</div>`, 'eng tgk') : ''; };
  /* ---------- Die Folgen ---------- */
  const namen = l => l.slice(0, 4).map(i => esc(NM(i))).join(', ') + (l.length > 4 ? ` und ${l.length - 4} weitere` : '');
  function fahrt(k) {
    const m = new Map(k.z.map(g => [g.p + '|' + g.b, g])); return [...m.values()].slice(0, 4).map(g => { const r = KOSTEN.reise(g.p, g.b); return `${esc(NM(g.p))}: ${g.einfach == null ? KOSTEN.wegFehltT(g.p, g.b) : `${KOSTEN.kmT(g.einfach)} hin${r.min ? ', ' + ANFAHRT.dauer(r.min) : ''}${g.art === 'geschaetzt' || r.art === 'geschaetzt' ? ', geschätzt' : ''}`}`; }).join('<br>') + (m.size > 4 ? `<br>und ${m.size - 4} weitere` : '');
  }
  function kosten(k) {
    if (!KOSTEN.darf()) return (k.km ? KOSTEN.kmT(k.km) + ' hin und zurück. ' : '') + 'Beträge sieht die Geschäftsführung.';
    const f = k.fehlt.length ? 'Es fehlt: ' + esc(k.fehlt.map(t => t.replace(/ fehlt$/, '')).join(', ')) + '.' : ''; return k.unvoll && !k.eur ? 'Betrag fehlt. ' + f : `${k.unvoll ? 'mindestens ' : k.gesch ? 'ca. ' : ''}${KOSTEN.eu(k.eur)} für ${zahl(k.fahrten, 'Fahrt', 'Fahrten')}${k.naechte ? ' und ' + zahl(k.naechte, 'Nacht', 'Nächte') : ''}. ${f}`;
  }
  const bisSo = () => (NAECHSTE.an() ? 'in der nächsten Woche' : 'bis Sonntag');
  const bett = k => (k.naechte ? zahl(k.naechte, 'Nacht', 'Nächte') + ', die Fahrt ist zu weit für einen Tag' : k.ohneKm ? 'nicht zu sagen, die Entfernung fehlt' : 'keines nötig');
  /** q = Zeile, a = Art, z = Wirkung (spielen.js), s = gewählte Schicht, p = gewählte Person, team = Personen der Schicht, woche = kommende Schichten */
  function folgen(q, a, z, s, p, team, woche) {
    const t = q.tg || {}, nurP = t.w === 'sp', verlust = ['person', 'einmal', 'nachweis', 'schein', 'fz', 'tuev', 'zusage', 'einteil'].includes(a), l = z.l || [], R1 = []; if (a === 'nichts' && !q.tg) return ''; if (!s && !l.length) return '';
    const ers = verlust && z.o ? l.map(x => z.o.wahl.find(w => w.id === x[0].id)).filter(w => w && L(w.bes).length) : [], leute = nurP ? (p === '' ? [] : [+p]) : team, wer = l.length && /^(person|einmal|nachweis|schein)$/.test(a) ? [+p] : [];
    const wahl = ers.length ? ers : verlust && a !== 'zusage' ? [] : s && leute.length ? [{ id: s.id, b: s.b, bn: s.bn, von: s.von, bis: s.bis, beginn: s.von, min: s.min, bes: leute.map(i => ({ p: i, fn: '' })), fz: null }] : [], k = wahl.length ? KOSTEN.von({ wahl }) : null, m = l.reduce((n, x) => n + x[1], 0);
    R1.push(['Wer fehlt', wer.length && z.sch ? namen(wer) + ' in ' + zahl(z.sch, 'Schicht', 'Schichten') : a === 'einteil' && z.leute ? zahl(z.leute, 'Person', 'Personen') : a === 'zusage' && team.length ? 'Ohne Zusage: ' + namen(team) : a === 'haengt' && team.length ? 'Es warten: ' + namen(team) : z.sch && /^(fz|tuev)$/.test(a) ? 'das Fahrzeug in ' + zahl(z.sch, 'Schicht', 'Schichten') : 'niemand']);
    R1.push(['Stunden', a === 'nichts' ? (s ? stdM(s.min) + ' geplant, davon ' + stdM(s.off) + ' offen' : 'keine') : a === 'ln' ? stdM(m) + ' ohne Rechnung, solange es fehlt' : a === 'weg' ? stdM(m) + ' fallen weg' : m ? stdM(m) + ' in Gefahr' + (a === 'einmal' && s && m === s.min && team.length > 1 ? '. Die ganze Schicht zählt als offen, weil ein Pflichtplatz fehlt' : '') : 'keine in Gefahr']);
    if (t.mehr && s) { const d = woche.filter(x => x.b === s.b && x.id !== s.id), o = d.reduce((n, x) => n + x.off, 0); R1.push(['Andere Tage', d.length ? `${zahl(d.length, 'weitere Schicht', 'weitere Schichten')} dieser Baustelle ${bisSo()}, ${o ? stdM(o) + ' davon offen' : 'alle besetzt'}` : 'keine weitere Schicht dieser Baustelle ' + bisSo()]); }
    if (verlust && m) R1.push([t.neu ? 'Neue Person' : 'Ersatz', ers.length ? 'Vorschlag: ' + namen([...new Set(ers.flatMap(w => w.bes.map(y => y.p)))]) + ', Zusage fehlt noch' : 'niemand gefunden']);
    const wo = ers.length ? ' des Ersatzes' : a === 'weg' ? ', die wegfällt' : '', nix = verlust && m ? 'nicht zu rechnen, solange kein Ersatz da ist' : 'keine zu rechnen, niemand ist eingeteilt';
    R1.push(['Fahrt' + wo, k ? fahrt(k) : nix]);
    R1.push(['Bett', k ? bett(k) : 'nicht zu rechnen']);
    R1.push([a === 'weg' ? 'Kosten, die wegfallen' : 'Kosten', k ? kosten(k) : 'nicht zu rechnen']);
    R1.push(['Jetzt zu tun', t.tun || (a === 'einteil' || (verlust && m) ? (ers.length ? 'Ersatz fragen und Zusage holen.' : 'Verstärkung suchen oder die Baustelle informieren.') : a === 'ln' ? 'Leistungsnachweis holen.' : a === 'weg' ? 'Freie Personen neu einplanen.' : a === 'haengt' ? 'Ursache vor dem Beginn klären.' : 'Nichts.')]);
    return `<h4>Was daraus folgt</h4><dl class="tgf" data-tg-folgen>${R1.map(([x, y]) => `<div data-tg="${x.split(/[ ,]/)[0]}"><dt>${x}</dt><dd>${y}</dd></div>`).join('')}</dl>${k && k.z.length > 1 && !ers.length ? '<p class="kleinp">Jede Person ist mit eigener Fahrt gerechnet. Fahren sie zusammen, kostet es weniger.</p>' : ''}`;
  }
  return { T, zeilen, gruppe, karte, folgen, fahrt, bett, kosten };
})();
