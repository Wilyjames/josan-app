/* ---------- Die Lage eines Falls: sieben Antworten (INFO-STANDARD.md) ----------
   Was · Wen · Wann · Warum · Folge · Was tun und wer · Woher.
   Vertrag mit der App: Ein Fall darf `lage: { wen, wenZusatz, seit, bis, warum, folge, wer, woher }` mitbringen, jedes Feld ist ein fertiger deutscher Text und darf fehlen.
   Fehlt es, steht hier, was sich aus dem Fall selbst lesen lässt. Fehlt auch das, sagt die Karte es in Worten. Erfunden wird nichts. */
const LAGE = (() => {
  const J = () => ZUSATZ.kern.jetzt, sauber = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  /* Sätze trennen, ohne an „27.12.“ oder „48 Std. aus“ zu zerbrechen */
  const saetze = t => String(t || '').split(/(?<=[a-zäöüßA-ZÄÖÜ)“”]{2}[.!?]) (?=[A-ZÄÖÜ„])|(?<=[a-zäöüß)“”]{2}(?<!Std|Nr|ca)[.]) (?=\d)|(?<=\d\.) (?=(?:Ohne|Dazu|Seit) )/).map(q => q.trim()).filter(Boolean);
  const RXF = /(^Ohne |fallen .*aus\.|fällt .*aus|in Gefahr|braucht das Team ein anderes|nicht sicher|gibt es für .* keine Rechnung|warten auf Freigabe|keine Ist-Zeit|hängen? daran|bleibt er liegen|lässt es sich nicht prüfen)/;
  const FOLGE = {
    rechnung: () => 'Solange die Rechnung fehlt, stehen diese Baustellen im Minus.',
    planaenderung: () => 'Passt etwas nicht mehr, fällt es erst vor Ort auf.',
    stunden: () => 'Ohne Nachtrag fehlt für diese Stunden die Position auf der Rechnung.',
    traeger: () => 'Kommt der Schritt zu ihnen, bleibt er liegen.',
    aufgabe: f => { const n = (/^(\d+) davon sind der erste Schritt/.exec(f.f.wt || '') || [])[1]; return n ? `${n} Abläufe kommen nicht über den ersten Schritt hinaus.` : ''; },
    dokument: f => (/ersetzte Fassung/.test(f.f.x || '') ? 'Wer nachschlägt, kann die falsche Fassung erwischen.' : ''),
    nachweis: f => { const n = (/(\d+) Schicht(?:en)? betroffen/.exec(f.f.x || '') || [])[1]; return n ? `${n === '1' ? '1 geplante Schicht hängt' : n + ' geplante Schichten hängen'} daran${f.st ? `, ${KLAR.hs(f.st)}` : '.'}` : ''; },
    material: f => { const m = (f.f.fo || []).map(q => /: die Schicht läuft (ohne .+?)\.?$/.exec(q[1] || '')).find(Boolean); return m ? `Die Schicht läuft ${KLAR.fkt(m[1])}.` : ''; }
  };
  const QUELLE = { niemand: 'Wochenplan', posten: 'Wochenplan', abwesend: 'Wochenplan und Abwesenheiten', 'absage-gemeldet': 'Nachricht und Wochenplan', abgesagt: 'Antwort in der App', fahrzeug: 'Wochenplan und Fuhrpark', 'fahrzeug-bedarf': 'Wochenplan', tuev: 'Fahrzeugakte', pflicht: 'Personalakte und Wochenplan', zusage: 'Antworten auf den Wochenplan', antrag: 'Abwesenheiten', unterkunft: 'Wochenplan und Unterkunft', material: 'Wochenplan und Lager', 'ln-fehlt': 'Leistungsnachweise', 'ln-pruefen': 'Leistungsnachweise', feierabend: 'Zeiterfassung', nachweis: 'Personalakte', schaden: 'Rückgabeprotokoll', planaenderung: 'Änderungen am Wochenplan', tankbeleg: 'Tankbelege', tankanfrage: 'Tankanfragen', rechnung: 'Rechnungen der Baustellen', aufgabe: 'Aufgaben', stunden: 'Leistungsverzeichnis und Stunden', dokument: 'Dokumentenprüfung', traeger: 'Rechte der Konten', lohn: 'Lohnbereich' };
  const liste = f => (KLAR.gruppe(f) > 1 && ZAHLEN.sorten[KLAR.sorte(f)] && ZAHLEN.ausFall(f)) || [];
  function wen(f) {
    if (KLAR.offen(f).length && KLAR.gruppe(f) < 2) { const k = KLAR.karte(f); return [k[0], k[1]]; }
    /* Büro-Fälle: die ersten zwei Namen der genauen Liste, die sich hinter der Zeile öffnet */
    const li = liste(f); if (li.length > 1) { const t = [...new Set(li.map(q => q.t))]; return [t.slice(0, 2).join(', ') + (t.length > 2 ? ` und ${t.length - 2} weitere` : ''), [`${li.length} Einträge`, f.st ? KLAR.hs(f.st) : ''].filter(Boolean).join(' · ')]; }
    const m = /^(?:Für )?(\d+) ([A-ZÄÖÜ][\wäöüß-]+)/.exec(KLAR.titel(f)), l = (f.f.lt || []).filter(q => q[0]).length, o = f.f.b >= 0 ? KLAR.ort(f) : '', p = (f.f.pn || [])[0];
    const a = [m ? zahl(+m[1], m[2], m[2]) : '', l && !(m && /^Person/.test(m[2])) ? zahl(l, 'Person', 'Personen') : p && !l ? p : '', !m && o ? o : ''].filter(Boolean);
    return [a[0] || HAUS[f.haus].n, [...a.slice(1), f.st ? KLAR.hs(f.st) : '', m && !l ? 'einzeln nicht eingetragen' : ''].filter(Boolean).join(' · ')];
  }
  function seit(f) {
    const s = KLAR.offen(f)[0]; if (KLAR.gruppe(f) === 0 && s && s.von <= J()) return `läuft seit ${KLAR.tagName(s.tag)}, ${KLAR.uhr(s.von)} Uhr`;
    const g = KLAR.log(f).find(q => /gemeldet|Ablauf gestartet/i.test(q.l || '')); return g ? `gemeldet am ${g.d.replace(' um ', ', ')} Uhr` : '';
  }
  function von(f) {
    const a = f.f.lage || {}, so = KLAR.sorte(f), S = saetze(KLAR.satz(f)), fr = KLAR.frist(f), t = k => (a[k] ? sauber(a[k]) : ''), fo = S.filter(q => RXF.test(q)), rest = S.filter(q => !RXF.test(q));
    const ohneGrund = so === 'niemand' || (so === 'posten' && !/aus der Schicht genommen/.test(rest.join(' '))), w = wen(f);
    let folge = fo.join(' ').replace('Ohne ihn darf sie ', 'Ohne ihn darf die Person ').replace('Ohne ihn gibt es', 'Ohne Nachweis gibt es').replace(/^Bis dahin sind/, 'Bis zur Antwort sind'); if (!folge && FOLGE[so]) folge = FOLGE[so](f); if (!folge && f.st) folge = `${KLAR.hs(f.st)} hängen daran.`;
    return { was: KLAR.titel(f), wen: t('wen') || w[0], wenZusatz: t('wen') ? t('wenZusatz') : w[1], seit: t('seit') || seit(f), bis: t('bis') || (fr.t === 'ohne Frist' ? '' : /^läuft seit/.test(seit(f)) && fr.ue ? `überfällig, Ende um ${KLAR.uhr(KLAR.offen(f)[0].bis)} Uhr` : fr.t), ue: !a.bis && !!fr.ue, warum: t('warum') || rest.join(' '), grund: !!t('warum') || !ohneGrund, folge: t('folge') || folge, wer: t('wer') || f.wer, woher: t('woher') || QUELLE[so] || '', stand: KLAR.uhr(J()) };
  }
  /* Die Karte: eine Liste ohne Kasten. Was fehlt, steht leise und in Worten da. */
  const leer = t => `<span class="lfehlt">${t}</span>`, zl = (n, h) => `<div><dt>${n}</dt><dd>${h}</dd></div>`;
  const block = (f, ziel) => { if (liste(f).length > 1) ziel = `data-do="zahl:f:${f.id}"`; const q = von(f), wann = [q.seit, q.bis ? `<b class="${q.ue ? 'ue' : ''}">${q.bis}</b>` : leer('keine Frist eingetragen')].filter(Boolean).join('<br>');
    return `<p class="folgeS" style="--t:${KLAR.gruppe(f) > 2 ? C.soft : f.z === 'x' ? C.rot : C.gelb}">${q.folge || leer('Was daraus folgt, ist nicht eingetragen.')}</p><dl class="lage">${zl('Wen', `<button class="karte lz" ${ziel}><span><strong>${q.wen}</strong>${q.wenZusatz ? `<small>${q.wenZusatz}</small>` : ''}</span><span class="pf">${ico('next')}</span></button>`)}${zl('Wann', wann)}${zl('Warum', [q.warum, q.grund ? '' : leer('Der Grund ist nicht eingetragen.')].filter(Boolean).join(' ') || leer('Der Grund ist nicht eingetragen.'))}</dl>`; };
  const fuss = f => { const q = von(f); return `<div class="dran">${ico('user')}<span>Dran: <b>${q.wer}</b></span></div><p class="woher">${q.woher ? `Quelle: ${q.woher}, ` : 'Quelle nicht eingetragen, '}Stand ${q.stand} Uhr</p>`; };
  return { von, block, fuss, saetze };
})();
