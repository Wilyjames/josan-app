/* ---------- Die Lage eines Falls: sieben Antworten (INFO-STANDARD.md) ----------
   Was · Wen · Wann · Warum · Folge · Was tun und wer · Woher.
   Der Text der App hat Vorrang: `lage` je Fall, Felder in CONTRAT-DIRECT-1223.md (schon maskiert, nicht noch einmal).
   Ohne `lage` (ältere Fassung, Rechnung gefallen) steht hier, was sich aus dem Fall selbst lesen lässt. Fehlt auch das, sagt die Karte es in Worten. Erfunden wird nichts. */
const LAGE = (() => {
  const J = () => ZUSATZ.kern.jetzt;
  /* Sätze trennen, ohne an „27.12.“ oder „48 Std. aus“ zu zerbrechen */
  const trennt = (v, n) => (/[a-zäöüßA-ZÄÖÜ)“”]{2}[.!?]$/.test(v) && /^[A-ZÄÖÜ„]/.test(n)) || (/[a-zäöüß)“”]{2}\.$/.test(v) && !/(?:Std|Nr|ca)\.$/.test(v) && /^\d/.test(n)) || (/\d\.$/.test(v) && /^(?:Ohne|Dazu|Seit) /.test(n));   /* ohne Rückblick im Muster: Den kennt ein iPhone erst ab iOS 16.4 */
  const saetze = t => { const s = String(t || ''), aus = []; let ab = 0; for (let i = s.indexOf(' '); i >= 0; i = s.indexOf(' ', i + 1)) if (trennt(s.slice(Math.max(0, i - 4), i), s.slice(i + 1, i + 6))) { aus.push(s.slice(ab, i)); ab = i + 1; } aus.push(s.slice(ab)); return aus.map(q => q.trim()).filter(Boolean); };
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
  /* Sagt die App schon, wie viele es trifft, bleibt darunter nur, was Titel und „Wen“ nicht nennen: Funktion und Zeit */
  const kurzOrt = (f, w) => { const o = KLAR.ort(f), t = o && KLAR.titel(f).includes(o) ? w[0].replace(o, '').replace(/^ · /, '') : w[0]; return KLAR.gruppe(f) > 1 ? [t].filter(q => q && !(f.f.lage.wen || '').includes(q)) : [t, String(w[1]).replace(/ · dazu .*$/, '')].filter(Boolean); };
  function von(f) {
    const a = f.f.lage || {}, so = KLAR.sorte(f), S = saetze(KLAR.satz(f)), fr = KLAR.frist(f), fo = S.filter(q => RXF.test(q)), rest = S.filter(q => !RXF.test(q)), s = KLAR.offen(f)[0], sT = seit(f);
    const ohneGrund = so === 'niemand' || (so === 'posten' && !/aus der Schicht genommen/.test(rest.join(' '))), w = wen(f), F = new Set((a.fehlt || []).map(q => q.frage)), k = t => (t ? KLAR.fkt(t) : '');
    let folge = fo.join(' ').replace('Ohne ihn darf sie ', 'Ohne ihn darf die Person ').replace('Ohne ihn gibt es', 'Ohne Nachweis gibt es').replace(/^Bis dahin sind/, 'Bis zur Antwort sind'); if (!folge && FOLGE[so]) folge = FOLGE[so](f); if (!folge && f.st) folge = `${KLAR.hs(f.st)} hängen daran.`;
    const v = a.vorort || {}, h = typeof UEBER !== 'undefined' && UEBER.haelt ? UEBER.haelt(f)[0] : null;   /* h: Diese Schicht steht seinetwegen still. Ihr Beginn ist die Frist, wie im Überblick. */
    return { was: KLAR.titel(f), wen: k(a.wen) || w[0], dazu: [...(a.wen ? kurzOrt(f, w) : [w[1]]), v.treffpunkt ? 'Treffpunkt: ' + v.treffpunkt : '', v.kontakt ? 'Vor Ort: ' + v.kontakt : ''].filter(Boolean),
      seit: k(a.seit) || sT, seitDa: !F.has('seit') && !!(a.seit || sT), bis: k(a.bis) || (h && h.von > J() ? `bis ${KLAR.tagName(h.tag)}, ${KLAR.uhr(h.von)} Uhr, dann beginnt die Schicht` : fr.t === 'ohne Frist' ? '' : /^läuft seit/.test(sT) && fr.ue ? `überfällig, Ende um ${KLAR.uhr(s.bis)} Uhr` : fr.t), bisDa: !F.has('bis'), ue: !!fr.ue,
      warum: k(a.warum) || rest.join(' '), grund: a.warum ? !F.has('warum') : !ohneGrund, versucht: k(a.versucht), folge: k(a.folge) || folge, tun: k(a.tun), wer: a.wer || f.wer, woher: k(a.quelle) || (QUELLE[so] ? `${QUELLE[so]}, Stand ${KLAR.uhr(J())} Uhr` : '') };
  }
  /* Die Karte: eine Liste ohne Kasten. Was fehlt, steht leise und in Worten da. */
  const leer = t => `<span class="lfehlt">${t}</span>`, zl = (n, h) => `<div><dt>${n}</dt><dd>${h}</dd></div>`;
  function block(f, ziel, loesen = '') {   /* loesen: „Jetzt lösen“ steht gleich unter dem, was daraus folgt ; so ist der Knopf auch am Telefon ohne Blättern zu sehen */
    if (liste(f).length > 1) ziel = `data-do="zahl:f:${f.id}"`; const q = von(f), eigen = !!(f.f.lage && f.f.lage.warum);
    const wann = [q.seit ? (q.seitDa ? q.seit : leer(q.seit)) : '', q.bis ? (q.bisDa ? `<b class="${q.ue ? 'ue' : ''}">${q.bis}</b>` : leer(q.bis)) : leer('keine Frist eingetragen')].filter(Boolean).join('<br>');
    const warum = eigen ? (q.grund ? q.warum : leer(q.warum)) : [q.warum, q.grund && q.warum ? '' : leer('Der Grund ist nicht eingetragen.')].filter(Boolean).join(' ');
    return `<p class="folgeS" style="--t:${KLAR.gruppe(f) > 2 ? C.soft : f.z === 'x' ? C.rot : C.gelb}">${q.folge || leer('Was daraus folgt, ist nicht eingetragen.')}</p>${loesen}<dl class="lage">${zl('Wen', `<button class="karte lz" ${ziel}><span><strong>${q.wen}</strong>${q.dazu.map(t => `<small>${t}</small>`).join('')}</span><span class="pf">${ico('next')}</span></button>`)}${zl('Wann', wann)}${zl('Warum', warum + (q.versucht ? `<small>${q.versucht}</small>` : ''))}</dl>`;
  }
  const tun = f => { const t = von(f).tun; return t ? `<p class="lagetun"><b>Was tun:</b> ${t}</p>` : ''; };
  const fuss = f => { const q = von(f); return `<div class="dran">${ico('user')}<span>Dran: <b>${q.wer}</b></span></div><p class="woher">Quelle: ${q.woher || 'nicht eingetragen'}</p>`; };
  /* Der Handgriff, den die App selbst nennt (`lage.geste`, `lage.ziel` = „/?ort=…“). Die App prüft das Recht noch einmal ; ist das Fenster für dieses Profil bekannt zu, gibt es keinen Knopf. → [Befehl, voller Name, kurzes Wort] wie KLAR.griff */
  const ort = f => { const m = /^\/\?ort=([^&#]+)$/.exec(String((f.f.lage || {}).ziel || '')); try { const p = m && decodeURIComponent(m[1]); return p && /^\/(?!\/)/.test(p) ? p : ''; } catch (e) { return ''; } };
  function griff(f) { const g = (f.f.lage || {}).geste, p = ort(f); if (!g || !p || typeof GESTEN === 'undefined') return null; const z = ((ZUSATZ.gesten || {}).z || []).find(q => q[0] === p); return z && z[4] ? null : ['lageGriff', g, g]; }
  const oeffnen = f => (griff(f) ? GESTEN.hin([ort(f), KLAR.fkt(f.f.lage.geste)]) : undefined);
  /* Kostet der Fall keine Schicht, steht der Schritt der App vorn und der Ersatz als leise Zeile darunter */
  const vorn = f => (f.f.lage && f.f.lage.tun && KLAR.gruppe(f) > 0 ? von(f).tun : '');
  /* Der Rechner der Seite rechnet nur bis Sonntag dieser Woche (rechner.js, BIS). Liegt die nächste Schicht dahinter, hat er nichts geprüft */
  const spaeter = f => { const h = ZUSATZ.kern.heute, [y, m, d] = h.split('-').map(Number), so = KERN.plusTage(h, (7 - new Date(Date.UTC(y, m - 1, d)).getUTCDay()) % 7), s = KLAR.offen(f)[0], t = s ? s.tag : String((f.f.lage || {}).bisUm || '').slice(0, 10); return !!t && t > so; };
  return { von, block, tun, fuss, saetze, griff, oeffnen, vorn, spaeter };
})();
