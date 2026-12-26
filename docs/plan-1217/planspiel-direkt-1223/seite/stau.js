/* ---------- STAU: Was steht still, warum, und bei wem? ----------
   Chef, 23.12.2026: „An 263 Stellen geht es nicht weiter, 1934 warten.“ Gezählt war jede Zeile jedes Raums: 1.546 Meldungen der Glocke in 442 Texten, 202 Vorschläge in 11 Texten.
   Drei Regeln, für alle Gebäude:
   1 Jede Sache zählt in einem Gebäude einmal, auch wenn sie dort mehrmals liegt. Wie oft, steht an der Sache („13 ×“): Nichts verschwindet.
   2 Keine Zahl steht allein. Daneben steht, was es ist, warum es nicht weitergeht und wer dran ist. Jede Zahl öffnet eine Liste mit genau so vielen Zeilen, nach Ursache geordnet.
   3 Eine Meldung, die niemand bestätigt hat, hält keine Arbeit auf, ein Hinweis auch nicht. Sie zählen für sich und nie als „steht still“.
   Die Ursachen: BLOCKADEN-263-1223.md (Lesung der Produktion von 12:50). Diese Datei steht vor echt.js: Aufgerufen wird sie erst, wenn OBJ und HAUS da sind. */
const STAU = (() => {
  const L = x => (Array.isArray(x) ? x : []), einmal = l => [...new Set(L(l))], tsd = n => n.toLocaleString('de-DE');
  /* ---------- Fünf Klassen, in dieser Reihenfolge: [eins, viele, Farbe, was das heißt] ---------- */
  const KL = {
    steht: ['steht still', 'stehen still', '#ff8974', 'Hier geht es erst weiter, wenn jemand etwas tut.'],
    wartet: ['wartet', 'warten', '#ffcf80', 'Hier ist jemand am Zug. Noch steht nichts still.'],
    termin: ['hat noch Zeit', 'haben noch Zeit', '#83baff', 'Die Frist kommt erst.'],
    meldung: ['Meldung ist nicht bestätigt', 'Meldungen sind nicht bestätigt', '#a0b6c8', 'Eine Meldung schließt sich erst, wenn jemand sie bestätigt, auch wenn die Sache längst erledigt ist. Sie hält keine Arbeit auf.'],
    hinweis: ['Hinweis', 'Hinweise', '#a0b6c8', 'Nur zur Kenntnis. Nichts steht deswegen still.'],
  }, KLR = Object.keys(KL);
  /* ---------- Die Ursachen: [Name, „17-mal …“, was hilft, feste Klasse] ; ohne feste Klasse gilt der Zustand: rot = steht still, gelb = wartet ---------- */
  const U = {
    lohn: ['Schritt im Lohn ist offen', 'ist ein Schritt im Lohn offen', 'Den Schritt ansehen und im Lohn-Bereich der App erledigen.'],
    niemand: ['Niemand zuständig', 'ist niemand zuständig', 'Die App nennt hier niemanden. Solange niemand zuständig ist, erledigt es auch niemand.'],
    person: ['Person fehlt', 'fehlt eine Person', 'Im Wochenplan eine Person einteilen.'],
    absage: ['Abgelehnt, Ersatz fehlt', 'hat jemand abgelehnt, der Ersatz fehlt', 'Ersatz einteilen. Der Fall dazu schlägt jemanden vor.'],
    nachweis: ['Nachweis fehlt oder ist abgelaufen', 'fehlt ein gültiger Nachweis', 'Den neuen Nachweis anfordern und in der Personalakte hinterlegen.', 'wartet'],   // Chef, 23.12., 14:00: Ein alter oder fehlender Nachweis hält allein niemanden auf. Steht deswegen eine Schicht ohne Person da, zählt die Schicht für sich.
    fahrzeug: ['Versicherung, TÜV oder Werkstatt', 'fehlt bei einem Fahrzeug Versicherung, TÜV oder ein Eintrag', 'Das neue Datum eintragen oder ein anderes Fahrzeug nehmen.'],
    uebernahme: ['Übernahme nicht unterschrieben', 'ist die Übernahme eines Fahrzeugs nicht unterschrieben', 'Das Übernahme-Protokoll aufnehmen.'],
    ablauf: ['Ablauf steht bei einem Schritt', 'steht ein Ablauf bei einem Schritt', 'Den Schritt erledigen, dann geht der Ablauf weiter.'],   // auch gelb: der Schritt ist dran, die Frist läuft noch (JUMEAU-2, 25.12.)
    todo: ['Aufgabe ist offen', 'ist eine Aufgabe offen', 'Erledigen, weitergeben oder die Frist ändern.'],
    antwort: ['Antwort fehlt, der Beginn war schon', 'fehlt die Antwort, und der Beginn war schon', 'Jetzt entscheiden: annehmen oder ablehnen.'],
    ja: ['Wartet auf ein Ja', 'fehlt ein Ja', 'Ansehen und entscheiden: Ja oder Nein.'],
    zusage: ['Zusage fehlt', 'fehlt eine Zusage', 'Bei der Person nachfragen.'],
    abwesend: ['Abwesenheit ist nicht geklärt', 'ist eine Abwesenheit nicht geklärt', 'Entscheiden, ob die Person fehlt, und wenn nötig Ersatz einteilen.'],
    bett: ['Unterkunft fehlt', 'fehlt eine Unterkunft', 'Ein Bett suchen und in der App eintragen.'],
    aufenthalt: ['Aufenthalt nicht bestätigt', 'ist offen, ob noch jemand dort wohnt', 'Nachfragen: Bleibt die Person, oder zieht sie aus?'],
    haus: ['In der Unterkunft zu klären', 'ist in einer Unterkunft etwas zu klären', 'Bett, Haus oder Vertrag klären.'],
    fahrt: ['Fahrt nicht eingetragen', 'ist eine Fahrt nicht eingetragen', 'Eine Fahrt anlegen oder die Mitfahrt eintragen.'],
    doppelt: ['Doppelt eingeteilt', 'ist jemand doppelt eingeteilt', 'Eine der beiden Schichten neu besetzen.'],
    sakra: ['Sakra fehlt', 'ist keine Sakra eingeteilt', 'Eine Person mit Sakra einteilen.'],
    plan: ['Plan noch nicht gesendet', 'ist der Plan noch nicht gesendet', 'Den Plan senden.'],
    durch: ['Durchführung nicht eingetragen', 'ist die Durchführung nicht eingetragen', 'Eintragen, ob die Schicht stattgefunden hat.'],
    uhrzeit: ['Uhrzeit fehlt', 'fehlt die Uhrzeit', 'Beginn und Ende im Wochenplan eintragen.'],
    ln: ['Leistungsnachweis fehlt', 'fehlt ein Leistungsnachweis', 'Den Leistungsnachweis anfordern.'],
    bericht: ['Tagesbericht fehlt', 'fehlt ein Tagesbericht', 'An den Tagesbericht erinnern.'],
    pruefen: ['Wartet auf eine Prüfung', 'fehlt eine Prüfung', 'Ansehen, dann annehmen oder zurückgeben.'],
    beleg: ['Tankbeleg fehlt', 'fehlt ein Tankbeleg', 'An den Tankbeleg erinnern.'],
    rechnung: ['Rechnung fehlt', 'fehlt eine Rechnung', 'Die Rechnung schreiben oder ihre Nummer eintragen.'],
    defizit: ['Im Minus', 'macht eine Baustelle oder ein Projekt Minus', 'Die Ursache prüfen: Kosten, Rechnungen, Stunden.'],
    zahlung: ['Zahlung offen', 'ist eine Rechnung noch nicht bezahlt', 'Die Rechnung im Rechnungsausgang öffnen und beim Kunden nachfassen.'],
    zuordnung: ['Kosten ohne Baustelle', 'gehören Kosten noch zu keiner Baustelle', 'Den Vorschlag annehmen oder eine Baustelle wählen.'],
    projekt: ['Auftrag oder Projekt fehlt', 'fehlt ein Auftrag oder ein Projekt', 'Die Stunden einem Projekt zuordnen oder einen Nachtrag schreiben.'],
    adresse: ['Adresse fehlt', 'fehlt eine Adresse', 'Die Adresse ergänzen. Erst dann ist klar, ob ein Bett nötig ist.'],
    konto: ['Zugang fehlt oder ist doppelt', 'fehlt ein Zugang, oder er ist doppelt', 'Die Person einladen oder den doppelten Zugang schließen.'],
    recht: ['Recht fehlt', 'fehlt ein Recht', 'Das Recht geben oder die Aufgabe jemand anderem geben.'],
    lager: ['Ausgabe aus dem Lager fehlt', 'fehlt die Ausgabe aus dem Lager', 'Die Ausgabe buchen.'],
    nachricht: ['Nachricht ohne Antwort', 'fehlt eine Antwort', 'Im Postfach lesen und antworten.'],
    abweichung: ['Abweichung ist offen', 'ist eine Abweichung offen', 'Die Abweichung bewerten und eine Maßnahme festlegen.'],
    unfall: ['Unfall ist noch offen', 'ist ein Unfall noch offen', 'Die Unfallmeldung bearbeiten und abschließen.'],
    bestand: ['Bestand ist zu klein', 'ist der Bestand zu klein', 'Nachbestellen oder den Bestand neu eintragen.'],
    material: ['Material fehlt auf der Baustelle', 'fehlt Material auf einer Baustelle', 'Aus dem Lager ausgeben oder bestellen.'],
    rueckgabe: ['Material ist noch draußen', 'ist Material noch draußen', 'Zurückholen und die Rückgabe buchen.'],
    uebergabe: ['Übergabe ist zu klären', 'ist eine Übergabe von Material zu klären', 'Klären, bei wem das Material ist.'],
    defekt: ['Defekt oder verloren', 'ist Material defekt oder verloren', 'Entscheiden: reparieren, ersetzen oder ausbuchen.'],
    bau: ['Noch nicht gebaut', 'ist etwas noch nicht gebaut', 'Dieser Teil steht im Plan und fehlt noch in der App.'],
    anders: ['Anderer Grund', 'ist es ein anderer Grund', 'Der Grund steht an jeder Zeile.'],
    termin: ['Frist kommt erst', 'kommt die Frist erst', 'Noch ist Zeit. Das Datum steht an jeder Zeile.', 'termin'],
    spaet: ['Frist vorbei, niemand hat bestätigt', 'ist die Frist vorbei', 'Ansehen, erledigen und bestätigen. Erst dann schließt sich die Meldung.', 'meldung'],
    offen: ['Noch nicht bestätigt', 'fehlt die Bestätigung', 'Ansehen und bestätigen.', 'meldung'],
    alt: ['Veraltet: seit über 30 Tagen offen', 'ist die Meldung älter als 30 Tage', 'Die Meldung schließt sich nicht von selbst, auch wenn die Sache erledigt ist. Ansehen und bestätigen.', 'meldung'],
    stunden: ['Mehr oder weniger Stunden als geplant', 'weichen die Stunden vom Plan ab', 'Ein Vergleich von Plan und Arbeit. Der Lohn prüft ihn.', 'hinweis'],
    kenntnis: ['Zur Kenntnis', 'gibt es etwas zur Kenntnis', 'Eine Meldung aus dem Betrieb.', 'hinweis'],
  }, UR = Object.keys(U);
  /* Ein Fenster je Ursache, ein Titel in einer Zeile (Chef, 25.12.2026, ULTRA-PREMIUM-1225.md ④). Was hier fehlt, ist schon kurz ; der ganze Name bleibt im Titel zum Zeigen und im Verlauf. Ohne Schalter gilt überall der ganze Name. */
  const KURZ = { lohn: 'Lohnschritt offen', ln: 'LN fehlt', absage: 'Ersatz fehlt', nachweis: 'Nachweis nicht gültig', fahrzeug: 'Fahrzeug nicht bereit', uebernahme: 'Unterschrift fehlt', ablauf: 'Ablauf steht', antwort: 'Antwort überfällig', abwesend: 'Abwesenheit offen', aufenthalt: 'Aufenthalt offen', haus: 'Unterkunft klären', fahrt: 'Fahrt fehlt', durch: 'Durchführung offen', pruefen: 'Prüfung offen', projekt: 'Auftrag fehlt', konto: 'Zugang klären', lager: 'Ausgabe fehlt', material: 'Material fehlt', rueckgabe: 'Rückgabe offen', uebergabe: 'Übergabe klären', spaet: 'Frist vorbei', alt: 'Über 30 Tage offen', stunden: 'Stunden weichen ab', plan: 'Plan nicht gesendet' };
  const titel = u => (DOS.an && KURZ[u]) || U[u][0];
  const TAGE_ALT = 30, tageVon = o => +((/(\d+) Tag/.exec(o.g || '') || [])[1] || 0), istMeldung = o => o.a === 'signal' && (L(o.b).some(b => /^(Erledigt|Gelesen)$/.test(b[0])) || /^(Offen seit|Seit \d+ Tagen? überfällig|Heute eingegangen|\d+ Meldungen? wart)/.test(o.g || ''));
  /* Die erste Regel, die passt, gilt. t: Grund, kurzer Stand und Name ; o.z: x rot, w gelb */
  const REGEL = [
    ['lohn', o => !!o.lohn],   // ein Schritt des Lohn-Monats (echt.js, LOHNRAUM): auch ein Blatt, aber kein Leistungsnachweis
    ['todo', o => /^Aufgabe: /.test(o.n || '')],   // eine Aufgabe ist auch ein Blatt ; vorher standen alle unter „Leistungsnachweis fehlt“ (JUMEAU-2, 25.12.)
    // Unterkunft und Material nennen ihre Sache selbst : vor „ln“, „doppelt“ und „ja“, sonst stand ein doppelt belegtes Bett unter „Leistungsnachweis fehlt“ (A4, 25.12.)
    ['haus', o => /doppelt belegt[ .:]|in welchem Bett, steht nirgends|Welches Bett gilt|^\d+ Personen auf \d+ Pl(atz|ätze) ab|nicht mehr nutzbar, aber|^Der Vertrag ende(t|te) am/.test(o.g || '') || /^Problem gemeldet · | · \d+ Betten für eine Person$/.test(o.n || '')],
    ['uebergabe', o => /Übergabe noch nicht bestätigt|^Das Material ist nicht angekommen|^Die Übergabe wurde abgelehnt|^Nur ein Teil wurde angenommen|^Das Stück gibt es einmal/.test(o.g || '')],
    ['defekt', o => /defekt, nicht ausgebbar/.test(o.g || '') || /^Verlust gemeldet · /.test(o.n || '')],
    ['doppelt', (o, t) => /doppelt eingeplant/.test(t)],
    ['absage', o => /^Bestätigung von /.test(o.n || '') && /Ersatz fehlt/.test(o.g || '')], ['zusage', o => /^Bestätigung von /.test(o.n || '')],
    ['antwort', (o, t) => o.a === 'brief' && o.z === 'x'],
    ['abweichung', (o, t) => /^Abweichung( –|$)/.test(o.n || '') || /(^|¦ )Nichtkonformität/.test(t)],
    ['defizit', (o, t) => /Defizit (vermutet|bestätigt)/.test(t)],   // vor „rechnung“: Das Minus hat eigene Wege (FONCTIONS-1, 25.12.)
    ['zahlung', (o, t) => /überfällig.*Zahlung|Zahlung nachfassen/.test(t)],   // vor „ln“: Eine Abweichung ist auch ein Blatt, hat aber nichts mit einem Leistungsnachweis zu tun
    ['unfall', o => /^Unfall( –|$)/.test(o.n || '')],
    ['stunden', (o, t) => /Ist-(Zeiten|Stunden)/.test(t)],
    ['kenntnis', (o, t) => /als abwesend eingetragen|^Heute nicht da/.test(t) || (o.a === 'mappe' && o.k === 'gemessen')],
    ['bau', (o, t) => /noch nicht gebaut|wartet auf die Geschäftsführung/.test(t + (o.u || ''))],
    ['termin', (o, t) => o.z !== 'x' && (/^(in \d+ Tag|morgen)/.test(o.k || '') || /^(in \d+ Tag|morgen)/.test(o.g || '') || /[Ll]äuft (in \d+|heute|morgen|bald|von allein)|läuft ab ¦|läuft bald ab/.test(t))],
    ['ja', (o, t) => /[Bb]raucht deine? (Ja|Auswahl)/.test(t)],
    ['niemand', o => /^(signal|uhr)$/.test(o.a) && !o.v],
    ['ablauf', (o, t) => o.a === 'uhr' && (o.z === 'x' || /Frist abgelaufen/.test(t))],
    ['recht', (o, t) => /ohne Recht|Recht für den Ablauf/.test(t)],
    ['ablauf', o => o.a === 'uhr'],   // vor den Wörtern: „Verlust feststellen“ ist ein Schritt, kein defektes Material
    ['beleg', (o, t) => /Tankbeleg fehlt|[Kk]ein (Tankb|B)eleg nachgereicht/.test(t)],   // vor „pruefen“: „kein Beleg nachgereicht“ wartet auf keine Prüfung, der Beleg fehlt (COORD2, 23.12.: 19 Fälle)
    ['pruefen', (o, t) => /[Nn]och nicht geprüft|Prüfung (fehlt|unklar|durch)|[Ww]arte(n|t)? auf (die )?Prüfung|Rücklauf liegt vor|Zu klären|nachgereicht|Auffälligkeit|Erhalten, Prüfung|Freigeben geht nicht|Nachweis ist eingegangen|Zahlung prüfen/.test(t)],
    ['ja', (o, t) => o.a === 'brief' || /nicht entschieden|Anfrage wartet auf|auf die Entscheidung|die Antwort fehlt/.test(t)],
    ['bett', (o, t) => /Unterkunft ist noch nicht gefunden|ohne Unterkunft|kein Haus und kein Bett dafür|ist kein Bett|[Kk]ein Bett (eingetragen|am )/.test(t)],
    ['aufenthalt', (o, t) => /Aufenthalt zu bestätigen/.test(t)],
    ['fahrt', (o, t) => /Mitfahrt ist nicht eingetragen|Personen? ohne Fahrt/.test(t)],
    ['abwesend', (o, t) => /Abwesenheit .*nicht geklärt|Abwesenheit ungeklärt/.test(t)],
    ['zahlung', o => o.a === 'blatt' && /^Rechnung\b/.test(o.n || '') && /€ offen/.test(o.g || '')],   // vor „ln“: Eine gestellte Rechnung ist auch ein Blatt ; ihr fehlt kein Leistungsnachweis, ihr fehlt das Geld (Audit A4, 24.12.)
    ['zuordnung', o => o.a === 'rechnung'],
    ['nachricht', (o, t) => /[Nn]och nicht gelesen|geschrieben, das Büro noch nicht/.test(t)],
    ['bericht', (o, t) => o.a === 'mappe' && /Offen am|Tage? offen|früheren Wochen offen/.test(t)],
    ['ln', (o, t) => (o.a === 'blatt' && !/bestätigt|Tankbeleg|nutzbar/.test(t)) || /Leistungsnachweise?( offen|: fehlt| fehlt|: \d+ von|n? nicht)|geschuldeten Tag|^LN fehlt|Nachweis(e)? offen/.test(t)],
    ['absage', (o, t) => /^(schicht|mensch|helm|bau|signal)$/.test(o.a) && /abgelehnt|Absage gemeldet|ist abwesend|(^|¦ )[Aa]bwesend/.test(t)],   // wer krank oder abwesend ist, braucht Ersatz (JUMEAU-2, 25.12.: 504 Sachen standen unter „Anderer Grund“)
    ['person', (o, t) => /[Nn]iemand (war )?eingeteilt|es fehlt \d+ ×|Person(en)? fehl|keine Person|niemand da|Schicht steht|können so nicht stattfinden/.test(t)],
    ['doppelt', (o, t) => /gleichzeitig|[Dd]oppelt eingeteilt|¦ doppelt ¦/.test(t)],
    ['sakra', (o, t) => /Sakra eingeteilt|Sakra: nicht/.test(t)],
    ['plan', (o, t) => /Planentwurf|noch nicht gesendet/.test(t)],
    ['durch', (o, t) => /Durchgeführt festgestellt|Durchführung nicht|Stand offen/.test(t)],
    ['uhrzeit', (o, t) => /^Uhrzeit|(^|: )Uhrzeit: fehlt|das Ende fehlt/.test(t)],
    ['zusage', (o, t) => /Zusage|Bestätigt: |nicht bestätigt|neu zu bestätigen|¦ (\S+ · )?noch offen/.test(t)],
    ['beleg', (o, t) => /[Bb]eleg/.test(t)],
    ['rechnung', (o, t) => /Rechnung/.test(t)],
    ['projekt', (o, t) => /Projekt|LV-Position|Auftrag/.test(t)],
    ['adresse', (o, t) => /[Aa]dresse|PLZ\/Ort/.test(t)],
    ['konto', (o, t) => /Kont(o|en)/.test(t)],
    ['bestand', (o, t) => /^Bestand niedrig/.test(o.n || '') || /Unter dem Mindestbestand|^Nur \d+ Stück frei im Lager|^Bestand \S.*mindestens|^Bestand .*nicht|^Der Bestand ist nicht eingetragen/.test(o.g || '')],
    ['defekt', (o, t) => /defekt|noch nicht entschieden|Verlust/.test(t)],
    ['rueckgabe', (o, t) => /draußen|Die Rückgabe ist|Rückgabetag|Menge ist nicht mehr bei/.test(t)],
    ['material', (o, t) => /^Es fehl(en|t) \S|fehlt das Material|Material ist nicht bereitgestellt/.test(o.g || '')],
    ['lager', (o, t) => /Lager|Baustelle ausgegeben/.test(t)],
    ['uebernahme', (o, t) => /Übernahme (ist )?nicht unterschrieben/.test(t)],   // vor „fahrzeug“: TÜV und Versicherung sind in Ordnung, nur die Unterschrift fehlt (JUMEAU-1, 24.12.)
    ['fahrzeug', (o, t) => o.a === 'wagen' || o.a === 'bus' || /TÜV|Versicherung|Werkstatt|Fahrzeug/.test(t)],
    ['nachweis', (o, t) => /Nachweis|[Aa]bgelaufen|Führerschein|Pflicht|planbar/.test(t)],
  ];
  const MEM = new Map();
  /* Eine Uhr ist nicht immer ein Ablauf: Eine Frist aus einem Haus („Tankbeleg fehlt“, „3 Personen ohne Unterkunft“) hat keinen Schritt, ihren Grund trägt sie unter dem Namen. Sie gehört zu ihrer eigenen Ursache (Probe 57 ; JUMEAU-2, 26.12.) */
  const istFrist = o => o.a === 'uhr' && o.ab == null && !/Schritt \d+ von \d+|Frist abgelaufen/.test(`${o.u || ''} ${o.k || ''} ${o.g || ''}`);
  /** Klasse und Ursache einer Sache ; null: Sie ist in Ordnung, ruht, ist eine Probe oder nur ein Eintrag im Verzeichnis */
  function von(d) {
    const o = OBJ[d]; if (!o || (o.z !== 'x' && o.z !== 'w') || o.si != null || o.prc) return null; if (MEM.has(d)) return MEM.get(d); let u;
    if (istMeldung(o)) u = o.z === 'x' ? 'spaet' : tageVon(o) > TAGE_ALT ? 'alt' : 'offen'; else { const f = istFrist(o) ? { ...o, a: 'frist', g: o.g || o.u } : o, t = `${f.g || ''} ¦ ${f.k || ''} ¦ ${f.n || ''}`; u = (REGEL.find(q => q[1](f, t)) || ['anders'])[0]; }
    /* Eine Baustelle, deren Schichten alle vorbei sind, braucht niemanden mehr: Offen ist, was an den Schichten selbst offen ist (JUMEAU-2, 25.12.2026) */
    if (o.a === 'bau' && /^(person|absage)$/.test(u)) { const s = L(o.l).filter(x => Number.isInteger(x) && x !== d && OBJ[x] && OBJ[x].a !== 'bau').map(von).filter(Boolean).map(q => q.u); if (s.length && !s.includes(u) && s.includes('durch')) u = 'durch'; }
    const q = { u, kl: U[u][3] || (o.z === 'x' ? 'steht' : 'wartet') }; MEM.set(d, q); return q;
  }
  /* ---------- Wie oft liegt eine Sache in einem Raum? Gezählt beim Aufbau, bevor sie dort nur noch einmal steht ---------- */
  const MAL = new Map(), raumMal = (h, i, l) => { const m = new Map(); L(l).forEach(d => m.set(d, (m.get(d) || 0) + 1)); m.forEach((n, d) => { if (n > 1) MAL.set(h + '|' + i + '|' + d, n); }); return einmal(l); };
  /** Wie oft in diesem Raum (i) oder, ohne Raum, im Gebäude: die größte Zahl eines Raums, denn in zwei Räumen liegt dieselbe Sache */
  const mal = (h, d, i) => (i != null ? MAL.get(h + '|' + i + '|' + d) || 1 : Math.max(1, ...(HAUS[h] ? HAUS[h].r.map((_, k) => MAL.get(h + '|' + k + '|' + d) || 1) : [1])));
  /* ---------- Ein Gebäude: jede Sache einmal, nach Klasse und Ursache ---------- */
  const alle = h => (HAUS[h] ? einmal(HAUS[h].r.flatMap(r => r[3])) : []);
  /** { n, kl: { steht: [Sachen] … }, u: [{ kl, u, l, m }] } ; l: jede Sache einmal, m: wie oft die App sie zusammen nennt ; u: die häufigste Ursache einer Klasse zuerst, „Anderer Grund“ zuletzt */
  function haus(h) {
    const kl = Object.fromEntries(KLR.map(k => [k, []])), m = new Map(); let n = 0;
    alle(h).forEach(d => { const q = von(d); if (!q) return; n++; kl[q.kl].push(d); const k = q.kl + '.' + q.u; if (!m.has(k)) m.set(k, { kl: q.kl, u: q.u, l: [], m: 0 }); m.get(k).l.push(d); m.get(k).m += mal(h, d); });
    const g = q => (q.u === 'anders' ? 1 : 0); return { n, kl, u: [...m.values()].sort((a, b) => KLR.indexOf(a.kl) - KLR.indexOf(b.kl) || g(a) - g(b) || b.m - a.m || b.l.length - a.l.length || UR.indexOf(a.u) - UR.indexOf(b.u)) };
  }
  /* ---------- Wer ist dran? Ein Profil oder eine Person, so wie die App es nennt ---------- */
  const ABT = /^(Kraftstoff|Einsatzleitung|Geschäftsführung|Teamleit(ung|er)|Statistik.*|Statistiker|Unterkunft|Administrat(ion|or)|Leistungsnachweise|LN-Management|Fuhrpark|Fahrgemeinschaft|Qualitätsmanagement|QM|Material(wirtschaft)?|Projektleitung|Projektmanager|Verwaltung|Lohnbuchhaltung|Disposition|Sakra( vor Ort)?)$/, werT = v => (v === 'wer die Meldung bekommen hat' ? 'Empfänger der Meldung' : v), werV = o => String(o.v || '').trim().replace(/, (heute niemand da|Besetzung nicht gelesen)$/, '');
  /** „Kraftstoff (37), Einsatzleitung (17) und 5 weitere Profile (9)“ ; Personen zählen zusammen: „21 Personen (30)“ */
  /* Wer sitzt im Profil? Die Namen kennt RE.pr (tr: die Hauptkonten) ; ohne Hauptkonto steht nur das Profil da */
  const leuteIm = n => { const q = Object.values(((typeof RE !== 'undefined' && RE.pr) || {}).l || {}).find(p => p.n === n); return q ? L(q.tr).filter(x => typeof x === 'string' && x.trim()) : []; };
  function wer(l, max = 2, namen) {
    const m = new Map(), P = new Set(); let du = 0, ohne = 0, p = 0; l.forEach(d => { const o = OBJ[d], v = werV(o); if (!v) return /[Bb]raucht deine? /.test(o.g || '') ? du++ : ohne++; if (v === 'Du') return du++; if (ABT.test(v) || /^(wer die|das ganze)/.test(v)) return m.set(werT(v), (m.get(werT(v)) || 0) + 1); p++; v.split(/, | und /).forEach(x => P.add(x)); });
    const t = [...m].sort((a, b) => b[1] - a[1]), eins = t.length + (P.size ? 1 : 0) + (du ? 1 : 0) + (ohne ? 1 : 0) === 1, in1 = (v, n) => { if (!eins) return `${v} (${tsd(n)})`; const w = namen ? leuteIm(v) : []; return w.length ? `${v} (${w.slice(0, 3).join(', ')}${w.length > 3 ? ` und ${w.length - 3} weitere` : ''})` : v; }, q = t.slice(0, max).map(([v, n]) => in1(v, n)); if (du) q.unshift(in1('du', du)); if (P.size) q.push(in1(P.size === 1 ? [...P][0] : P.size + ' Personen', p)); if (t.length > max) q.push(in1(zahl(t.length - max, 'weiteres Profil', 'weitere Profile'), t.slice(max).reduce((s, x) => s + x[1], 0))); if (ohne && !eins) q.push(in1('niemand genannt', ohne));
    return q.length ? q.slice(0, -1).join(', ') + (q.length > 1 ? ' und ' : '') + q[q.length - 1] : '';
  }
  /** kurz, für einen Satz: „Fuhrpark“, „vor allem Fuhrpark“, „6 Personen“ */
  function werKurz(l) {
    const m = new Map(), P = new Set(); let p = 0, du = 0; l.forEach(d => { const o = OBJ[d], v = werV(o); if (!v) { if (/[Bb]raucht deine? /.test(o.g || '')) du++; return; } if (v === 'Du') return du++; if (ABT.test(v) || /^(wer die|das ganze)/.test(v)) return m.set(werT(v), (m.get(werT(v)) || 0) + 1); p++; v.split(/, | und /).forEach(x => P.add(x)); });
    const t = [...m].sort((a, b) => b[1] - a[1])[0], arten = m.size + (p ? 1 : 0) + (du ? 1 : 0); if (!arten) return ''; const best = du && du >= p && (!t || du >= t[1]) ? 'du' : t && t[1] >= p ? t[0] : P.size === 1 ? [...P][0] : P.size + ' Personen'; return (arten > 1 ? 'vor allem ' : '') + best;
  }
  /** Die Personen, die dran sind, jede mit ihrem Namen ; ein Profil, „du“ oder niemand: keine */
  const namen = d => { const v = werV(OBJ[d] || {}); return !v || v === 'Du' || ABT.test(v) || /^(wer die|das ganze)/i.test(v) ? [] : v.split(/, | und /).filter(Boolean); };
  const malT = n => (n === 1 ? 'einmal' : tsd(n) + '\u00a0Mal'), gross = t => t.charAt(0).toUpperCase() + t.slice(1), sache = (n, k, wort = '') => `${tsd(n)} ${/^(meldung|hinweis)$/.test(k) ? KL[k][n === 1 ? 0 : 1] : (n === 1 ? 'Sache ' : `${wort}Sachen `) + KL[k][n === 1 ? 0 : 1]}`;
  /* „29 verschiedene Sachen stehen still, zusammen 57-mal: 30-mal ist ein Ablauf über der Frist (vor allem Fuhrpark), 24-mal fehlt ein gültiger Nachweis (Verwaltung) und 3-mal etwas anderes.“ */
  function grundT(H, k, max) {
    const g = H.u.filter(q => q.kl === k), n = H.kl[k].length, m = g.reduce((s, q) => s + q.m, 0), wer1 = q => { const w = werKurz(q.l); return w ? ` (${w})` : ''; }; if (g.length === 1) return `${sache(n, k, m > n ? 'verschiedene ' : '')}${m > n ? `, zusammen ${malT(m)}` : ''}. ${n === 1 ? 'Hier' : 'Überall'} ${U[g[0].u][1]}${wer1(g[0])}.`;
    const l = g.slice(0, max), rest = m - l.reduce((s, q) => s + q.m, 0); return `${sache(n, k, m > n ? 'verschiedene ' : '')}${m > n ? `, zusammen ${malT(m)}` : ''}: ${l.map(q => `${malT(q.m)} ${U[q.u][1]}${wer1(q)}`).join(', ')}${rest ? ` und ${malT(rest)} etwas anderes` : ''}.`;
  }
  /** Der Satz eines Gebäudes: was steht, warum, bei wem. '' = nichts steht und nichts wartet */
  function satz(h) {
    const H = haus(h), k = ['steht', 'wartet', 'termin'].find(q => H.kl[q].length), M = H.kl.meldung.length, sp = (H.u.find(q => q.u === 'spaet') || { l: [] }).l.length; if (!H.n) return '';
    const mt = M ? `${tsd(M)} ${M === 1 ? 'Meldung hat' : 'Meldungen hat'} niemand bestätigt${sp && sp < M ? `, bei ${tsd(sp)} ist die Frist vorbei` : sp ? `, und die Frist ist vorbei` : ''}.` : '', ruht = M === 1 ? ' Sie hält keine Arbeit auf.' : ' Sie halten keine Arbeit auf.';
    if (!k) return M ? mt + ruht : `${sache(H.kl.hinweis.length, 'hinweis')}: ${H.u.map(q => U[q.u][0]).join(', ')}. Nichts steht still.`;
    return grundT(H, k, 2) + (M ? (k === 'steht' ? ` Dazu ${M === 1 ? 'kommt 1 Meldung' : `kommen ${tsd(M)} Meldungen`}, die niemand bestätigt hat.` : ' ' + mt) : '');
  }
  /* Ein Satz der App, der nur Zahlen nennt: „An 13 Stellen geht es nicht weiter, 49 Sachen sind noch offen“ */
  const NURZAHL = /^(?:An \d+ Stellen? geht es nicht weiter(?:, (?:\d+ warten|\d+ Sachen? (?:sind|ist) noch offen|eine wartet))?|\d+ Sachen? (?:warten|wartet|sind noch offen|ist noch offen))\.?$/, nurZahl = a => NURZAHL.test(String(a || '').trim());
  /** „Dran: Fuhrpark“, „Dran: du“, „Niemand ist genannt“ */
  const dran = o => (o.v ? 'Dran: ' + (o.v === 'Du' ? 'du' : o.v) : /[Bb]raucht deine? /.test(o.g || '') ? 'Dran: du' : 'Niemand ist genannt');
  /* ---------- Was wird gezählt? „8 stehen still“ sagt nicht, wovon. Einerlei: „8 Schichten stehen still“ ; gemischt: „8 stehen still“ und klein darunter „6 Schichten, 2 Fahrzeuge“ ---------- */
  const NACHU = { lohn: 'Schritt|Schritte', todo: 'Aufgabe|Aufgaben', ln: 'Leistungsnachweis|Leistungsnachweise', bericht: 'Tagesbericht|Tagesberichte', abweichung: 'Abweichung|Abweichungen', unfall: 'Unfall|Unfälle', zuordnung: 'Kostenposten|Kostenposten', zahlung: 'Rechnung|Rechnungen', rechnung: 'Abrechnung|Abrechnungen' },
    NACHA = { schicht: 'Schicht|Schichten', mensch: 'Person|Personen', helm: 'Person|Personen', schlaf: 'Person|Personen', wagen: 'Fahrzeug|Fahrzeuge', bus: 'Fahrzeug|Fahrzeuge', bau: 'Baustelle|Baustellen', beleg: 'Tankanfrage|Tankanfragen', brief: 'Anfrage|Anfragen', mappe: 'Dokument|Dokumente', ausweis: 'Dokument|Dokumente', paket: 'Artikel|Artikel', funk: 'Funkgerät|Funkgeräte', uhr: 'Ablauf|Abläufe', signal: 'Signal|Signale', plan: 'Projekt|Projekte', bett: 'Bett|Betten' };
  const dingW = d => { const o = OBJ[d], q = von(d); return (/^Aufgabe:/.test(o.n || '') && 'Aufgabe|Aufgaben') || (/^(blatt|mappe|rechnung)$/.test(o.a) && q && NACHU[q.u]) || (/^Abwesenheit/.test(o.n || '') && 'Abwesenheit|Abwesenheiten') || (o.a === 'blatt' && /Nachweis/.test((o.q && o.q[0]) || '') && NACHU.ln) || NACHA[o.a] || 'Sache|Sachen'; };
  /** { ein: „Schichten“ oder '' (gemischt), teile: „6 Schichten, 2 Fahrzeuge“ oder '' (einerlei) } */
  function wovon(l) { const m = new Map(); l.forEach(d => { const w = dingW(d); m.set(w, (m.get(w) || 0) + 1); }); const t = [...m].sort((a, b) => b[1] - a[1]), w = (x, n) => x.split('|')[n === 1 ? 0 : 1]; return t.length === 1 ? { ein: w(t[0][0], t[0][1]), teile: '' } : { ein: '', teile: t.map(([x, n]) => `${tsd(n)} ${w(x, n)}`).join(', ') }; }
  /** Der Text neben der großen Zahl: „Schichten stehen still“ ; eine Meldung und ein Hinweis nennen sich selbst */
  const klT = (k, l) => { const t = KL[k][l.length === 1 ? 0 : 1]; if (/^(meldung|hinweis)$/.test(k)) return t; const v = wovon(l); return v.ein ? `${v.ein} ${t}` : `${t}<small>${v.teile}</small>`; };
  const wort = d => { const q = von(d), o = OBJ[d]; return !q ? '' : q.kl === 'meldung' ? (o.z === 'x' ? 'Frist vorbei' : 'nicht bestätigt') : q.kl === 'hinweis' ? 'Hinweis' : q.kl === 'termin' ? 'kommt noch' : ''; };
  return { KL, KLR, U, titel, von, istFrist, haus, alle, einmal, raumMal, mal, malT, wer, namen, dran, satz, sache, nurZahl, wovon, klT, wort, gross, tsd, name: d => (von(d) ? U[von(d).u][0] : ''), hilft: d => (von(d) ? U[von(d).u][2] : '') };
})();
window.STAU = STAU;   // für die Proben (abnahme/test-25)
