/* ---------- Übernehmen: Vorschlag → Prüfung direkt vor dem Ja → Anfrage wartet → Zusage oder Absage → Machbarkeit → Abfahrt → Ankunft → Stunden → Nachweis → Geld ----------
   Alles bleibt in der Probe: Es wird nichts gespeichert und es geht nichts hinaus.
   Zwei Dinge bleiben getrennt: die ZUSAGE (die Person sagt Ja) und die MACHBARKEIT (alles ist geregelt, was der Einsatz braucht:
   Zeiten, Qualifikation, Weg, Fahrzeug und Plätze, Material, Unterkunft). Gesichert ist eine Stunde erst, wenn sie zugesagt UND machbar ist.
   Solange eine Bedingung offen ist, fehlt oder scheitert, ist die Abfahrt gesperrt: auf dem Bildschirm und im Code (weiter()).
   Lösen kann das nur die Lage selbst oder eine ausdrückliche Annahme „… (Probe)“, die im Protokoll steht.
   Ein Vorschlag trägt die Fassung der Annahmen, mit der er gerechnet wurde. Ändert sich bis zum Ja etwas (eine Person, ein Fahrzeug),
   wird neu gerechnet: Der alte Vorschlag wird nicht ausgeführt, sondern gesperrt, und der neue Weg oder die Sackgasse wird erklärt.
   Dasselbe gilt nach der Zusage: Ändert sich eine Bedingung (Entfernung, Bett, Fahrzeug, Person), ist die Abfahrt wieder gesperrt.
   AN.genommen[] = g : { e (für den Rechner), fall, i, o, kurz, titel, per[], stufe, ist[], merk (Stand davor, für „Zurücknehmen“), fest,
                         hyp { Schlüssel der Bedingung → { sig, n } : deine Annahme }, raus[] (gescheiterte Bedingungen), snap (Zustände bei der letzten Prüfung),
                         vorJa (Prüfung vor dem Ja), vorAb (Prüfung direkt vor der Abfahrt), erg (Stunden nach der Schicht), grund { 'ab:3' → warum die Person nicht mehr einspringt } } */
const NEHMEN = (() => {
  let V = null; const JETZT = ZUSATZ.kern.jetzt, STUFEN = ['Abfahrt', 'Ankunft auf der Baustelle', 'Gearbeitete Stunden', 'Leistungsnachweis', 'Rechnung'];
  const zeile = (z, t, x = '', k = '') => `<div class="log oz" style="--t:${TC[z] || C.soft}"><i class="pkt" style="color:${TC[z] || C.soft}"></i><span><b>${t}</b>${x ? `<br><small>${x}</small>` : ''}${k}</span></div>`;
  const wegeVon = (r, f) => (!r || !r.gelesen ? [] : r.plaene ? KOMB() : f && f.art === 'bau' ? ALT(r).map(altZiel) : ALT(r)), name = q => (q.p >= 0 ? NM(q.p) : PN[q.rolle] || 'Einsatzleitung');
  /* Wer antworten muss, und bis wann: spätestens zur Abfahrt (Schichtbeginn minus Fahrzeit, wenn die Entfernung bekannt ist) */
  function personen(o, rolle) {
    const m = new Map(), x = o.x;
    for (const s of x.wahl) for (const q of s.bes) { if (q.p < 0) continue; const e = m.get(q.p) || { p: q.p, ids: [], bis: Infinity, b: s.b, stand: 'wartet' }, fz = KOSTEN.fahrzeit(q.p, s.b, q.fahrt ? q.fahrt.min : null); e.ids.push(s.id); e.bis = Math.min(e.bis, Math.max(JETZT, s.beginn - (fz || 0))); m.set(q.p, e); }
    if (m.size) return [...m.values()];
    return [{ p: -1, rolle: rolle || (x.f.length ? 'fp' : PKEY[(x.hand[0] || {}).profil] || 'el'), ids: x.wahl.map(s => s.id), bis: x.wahl.length ? Math.max(JETZT, Math.min(...x.wahl.map(s => s.beginn))) : JETZT, stand: 'wartet' }];
  }
  /* ---------- Die Bedingungen eines Einsatzes: Eine Zusage ist noch keine Machbarkeit ----------
     Zustand z : 'ok' erfüllt · 'w' offen (unbekannt oder zu bestätigen) · 'f' fehlt (nötig und nicht vergeben) · 'x' gescheitert.
     Jede Bedingung trägt die Schichten, die an ihr hängen (ids), und wird bei jeder Anzeige mit den Werten von jetzt neu gerechnet:
     Entfernung, Tempo, Bett-Regel, Fahrzeug und Person können sich auch nach der Zusage ändern.
     g.hyp[key] = { sig, n } ist deine ausdrückliche Annahme dazu („… (Probe)“). Sie gilt nur, solange die Lage dieselbe ist (sig).
     Was eine Rechnung scheitern lässt (eine Schicht ist nicht mehr zu erreichen, eine Person fällt aus), hebt keine Annahme auf. */
  const ZW = { ok: 'erfüllt', w: 'offen', f: 'fehlt', x: 'gescheitert' }, ZF = { ok: C.mint, w: C.gelb, f: C.rot, x: C.rot }, RANG = { ok: 0, w: 1, f: 2, x: 3 };
  const SECHS = ['Zeiten', 'Qualifikation', 'Weg', 'Fahrzeug und Plätze', 'Material', 'Unterkunft'], FOLGE = ['Zeiten', 'Person', ...SECHS.slice(1)];
  const dauerT = m => (m < 60 ? m + ' Min.' : Math.floor(m / 60) + ' Std.' + (m % 60 ? ' ' + (m % 60) + ' Min.' : '')), uhrK = t => KERN.berlinTeile(t).uhr, wannT = t => (KERN.tagVon(t) === KERN.tagVon(JETZT) ? 'heute ' + uhrK(t) : uhrM(t)), kmT = w => Math.round(w.km).toLocaleString('de-DE') + ' km';
  function bedingungen(o, g) {
    const x = (o && o.x) || o; if (!x || x.statisch || !x.wahl) return Object.assign([], { reise: [] });
    const raus = g ? g.weg : [], W = x.wahl.filter(s => !raus.includes(s.id)), alle = W.map(s => s.id), B = k => (x.bed || []).find(q => q.key === k) || {}, hyp = (g && g.hyp) || {}, l = [], reise = [];
    const an0 = g && g.e ? g.e.an : null, spaeter = (art, i) => !!AN[art][i] && !!an0 && !(an0[art] || []).includes(+i) && !((g.fest && g.fest[art]) || []).includes(+i);
    const antwortVon = p => { const q = g && g.per.find(y => y.p === p); return q ? q.stand : 'vor'; }, idsVon = f => W.filter(f).map(s => s.id);
    /* eine Bedingung aufnehmen: Eine gültige Annahme hebt „offen“ und „fehlt“ auf. Passt sie nicht mehr zur Lage, gilt sie nicht mehr (alt). */
    const dazu = c => { const h = hyp[c.key]; c.roh = c.z; c.probe = false; c.alt = false; if (h && (c.z === 'w' || c.z === 'f')) { if (c.gilt ? c.gilt(h) : h.sig === c.sig) { c.z = 'ok'; c.probe = true; if (c.probeText) c.text = c.probeText; } else c.alt = true; } c.titel = c.name + (c.wer ? ' · ' + c.wer : ''); l.push(c); return c; };
    /* 1 · Zeiten: Ruhezeit und Wochenstunden prüft der Rechenkern, bevor er einen Weg zeigt. Ein späterer Beginn ist eine Tatsache und schon abgezogen. */
    const sp = W.filter(s => s.beginn > s.von), lang = Math.max(0, ...W.flatMap(s => s.bes.map(q => (q.p >= 0 ? KOSTEN.fahrzeit(q.p, s.b, q.fahrt ? q.fahrt.min : null) || 0 : 0))));
    dazu({ key: 'zeit', name: 'Zeiten', wer: '', z: 'ok', ids: alle, sig: '', text: 'Ruhezeit und Wochenstunden sind eingehalten.' + (lang ? ' Die Fahrt zur Schicht zählt dabei nicht mit (längste: ' + dauerT(lang) + ').' : '') + (sp.length ? ' ' + zahl(sp.length, 'Schicht kann', 'Schichten können') + ' erst später beginnen: ' + sp.slice(0, 2).map(s => uhrK(s.beginn) + ' statt ' + uhrK(s.von) + ' Uhr').join(', ') + '. Diese Zeit ist in den Stunden schon abgezogen.' : '') });
    /* 2 · Person: Fällt sie nach der Übernahme aus, rechnet der übernommene Weg noch mit ihr. Das sperrt. */
    const pers = [...new Set(W.flatMap(s => s.bes.map(q => q.p)).filter(p => p >= 0))];
    for (const p of pers) if (spaeter('aus', p) || spaeter('ab', p)) { const was = AN.aus[p] ? 'fällt bis Sonntag aus' : 'springt nicht mehr ein';
      dazu({ key: 'person:' + p, name: 'Person', wer: NM(p), p, z: 'x', ids: idsVon(s => s.bes.some(q => q.p === p)), sig: '', nein: 'Schichten freigeben (Probe)', kurz: was, grund: was, text: NM(p) + ' ' + was + ': Diese Annahme kam nach der Übernahme. Der übernommene Vorschlag rechnet noch mit dieser Person.' }); }
    /* 3 · Qualifikation je Person: Die Verfügbarkeit klärt die Antwort der Person. Ein Nachweis, der nicht geprüft ist, bleibt auch nach der Zusage offen.
       Sagt die App „nicht gesperrt“ (keine Sperre eingeschaltet), ist es eine Erinnerung: Sie steht im Text und hält nichts auf (Chef, 23.12.). */
    for (const p of pers) {
      const bes = W.flatMap(s => s.bes.filter(q => q.p === p)), fn = [...new Set(bes.map(q => q.fn).filter(Boolean))];
      const gruende = [...new Set(bes.filter(q => !q.sicher).flatMap(q => (q.gr && q.gr.length ? q.gr : ['noch zu bestätigen']).flatMap(t => String(String(t).split(/noch zu bestätigen:\s*/)[1] || t).split(/;\s*/))).map(t => t.trim()).filter(Boolean))];
      const verf = gruende.filter(t => /Verfügbarkeit/.test(t)), merk = gruende.filter(t => /laut App nicht gesperrt/.test(t)), rest = gruende.filter(t => !/Verfügbarkeit|laut App nicht gesperrt/.test(t)), wartet = verf.length > 0 && antwortVon(p) !== 'ja', nachweis = /Nachweis/.test(rest.join(' '));
      const c = dazu({ key: 'quali:' + p, name: 'Qualifikation', wer: NM(p), p, z: rest.length ? 'w' : 'ok', ids: idsVon(s => s.bes.some(q => q.p === p)), sig: rest.join('|'), hebel: ['ab', p], grund: nachweis ? 'Nachweis fehlt' : 'Qualifikation nicht bestätigt',
        ja: nachweis ? 'Nachweis geprüft (Probe)' : 'Geklärt (Probe)', nein: nachweis ? 'Nachweis fehlt (Probe)' : 'Scheitert (Probe)', los: 'Annahme lösen', kurz: rest.join('; ') });
      c.text = (fn.length ? 'Gebraucht: ' + fn.join(', ') + '. ' : '') + (rest.length ? (c.probe ? 'Angenommen (Probe): ' + rest.join('; ') + ' ist geklärt.' : 'Offen: ' + rest.join('; ') + '.') : merk.length ? '' : 'Alle Nachweise gelten.') + (merk.length ? ' Erinnerung: ' + [...new Set(merk.map(t => t.replace(/\s*[–-]\s*laut App nicht gesperrt.*$/, '')))].join('; ') + '. Die Verwaltung kümmert sich, kein Sperrgrund.' : '') + (verf.length ? (wartet ? ' Verfügbarkeit: Sie klärt sich mit der Antwort der Person.' : ' Verfügbarkeit: mit der Zusage erklärt.') : '');
      if (wartet) { c.wartet = true; if (c.z === 'ok') { c.z = 'w'; c.roh = 'w'; c.nurAntwort = true; c.kurz = 'Antwort fehlt'; } }
    }
    /* 4 · je Person und Baustelle: der Weg (Anreise), der Platz für die Fahrt und das Bett */
    const grp = new Map(); for (const s of W) for (const q of s.bes) { if (q.p < 0) continue; const k = q.p + '|' + s.b, e = grp.get(k) || { k, p: q.p, b: s.b, bn: s.bn || 'Baustelle', S: [], fahrt: [], uk: [] }; e.S.push(s); e.fahrt.push(q.fahrt); e.uk.push(q.uk); grp.set(k, e); }
    for (const e of grp.values()) {
      e.S.sort((a, c) => a.beginn - c.beginn); const gel = (e.fahrt.find(q => q && q.min != null) || {}).min, re = KOSTEN.reise(e.p, e.b, gel == null ? null : gel), w = re.w, bekannt = re.art === 'angabe' || re.art === 'gelesen', wer = NM(e.p) + ' → ' + e.bn, ids = e.S.map(s => s.id), fz = re.min, hW = hyp['weg:' + e.k], n = e.S.length;
      const sigW = bekannt ? 'fest' : w.art === 'fehlt' ? 'fehlt' : w.art === 'geschaetzt' ? 'g:' + w.km : 'fest', angen = !!hW && hW.sig === sigW && !bekannt && w.art === 'geschaetzt', rechnet = fz != null && (bekannt || w.art !== 'geschaetzt' || angen);
      /* Abfahrt spätestens = Schichtbeginn minus Fahrzeit und Puffer (Regel der App), aber nie vor jetzt. Ankunft = Abfahrt plus Fahrzeit. Wer nach dem Schichtende ankäme, erreicht die Schicht nicht mehr. */
      /* Was die Verspätung kostet, rechnet die Pausenregel des Kerns (RECHNER.arbeitAb) ; ein Team beginnt erst, wenn alle da sind: Darum zählt sie für alle Plätze der Schicht. */
      const lauf = fz == null ? [] : e.S.map(s => { const { ab, an } = ANFAHRT.zeit(s.von, s.bis, JETZT, fz, FPUFFER()), spaet = Math.max(0, an - s.von), ganz = RECHNER.arbeitAb(s.von, s.bis, s.beginn), pl = ganz ? s.min / ganz : 1; return { s, ab, an, spaet, zu: an >= s.bis, verlust: an > s.beginn ? Math.min(s.min, Math.max(0, s.min - Math.round(pl * RECHNER.arbeitAb(s.von, s.bis, an)))) : 0 }; });
      const gut = lauf.filter(q => !q.zu), zu = lauf.filter(q => q.zu), erst = gut[0] || null, grundW = { hebel: ['ab', e.p], grund: 'Fahrt nicht möglich', p: e.p, b: e.b, name: 'Weg', wer };
      const quelle = fz == null ? '' : re.art === 'angabe' ? (fz ? dauerT(fz) + ' Fahrt, deine Angabe' : 'Schon vor Ort, deine Angabe') : re.art === 'gelesen' ? dauerT(fz) + ' Fahrt, von der App gelesen' : kmT(w) + (w.art === 'annahme' ? ' (deine Entfernung)' : w.art === 'eigen' ? ' (aus eigener Tankanfrage)' : ' (geschätzt' + (w.n ? ' nach ' + zahl(w.n, 'Fahrt', 'Fahrten') + ' der Kollegen' : '') + ')') + ', ' + dauerT(fz) + ' Fahrt, geschätzt mit ' + KOSTEN.tempoT();
      const fahrplan = q => (q.ab <= JETZT ? 'Abfahrt sofort (' + uhrK(JETZT) + ' Uhr)' : 'Abfahrt spätestens ' + wannT(q.ab) + ' Uhr') + ', Ankunft ' + (KERN.tagVon(q.an) === KERN.tagVon(q.ab) ? uhrK(q.an) : wannT(q.an)) + ' Uhr: ' + (q.spaet ? dauerT(q.spaet) + ' nach Schichtbeginn' : 'pünktlich');
      if (fz == null) dazu({ ...grundW, key: 'weg:' + e.k, z: 'w', ids, sig: 'fehlt', ja: 'Kommt pünktlich an (Probe)', nein: 'Fahrt scheitert (Probe)', los: 'Annahme lösen', kurz: w.km == null ? KOSTEN.wegFehlt(e.p, e.b).kurz : 'Fahrzeit nicht gelesen',
        text: w.km != null ? 'Fahrzeit nicht gelesen: Die Regel der App (Tempo und Puffer) fehlt in den Daten. Abfahrt und Ankunft sind nicht zu rechnen.' : KOSTEN.wegFehltT(e.p, e.b) + ' Abfahrt und Ankunft sind nicht zu rechnen. Trage die Fahrzeit oder die Entfernung ein, dann wird gerechnet.', probeText: (w.km == null ? KOSTEN.wegFehlt(e.p, e.b).kurz : 'Fahrzeit nicht gelesen') + '. Angenommen (Probe): Die Person kommt pünktlich an.' });
      else if (!rechnet) dazu({ ...grundW, key: 'weg:' + e.k, z: 'w', ids, sig: sigW, ja: 'Mit der Schätzung rechnen (Probe)', nein: 'Fahrt scheitert (Probe)', kurz: 'Entfernung geschätzt',
        text: 'Entfernung nur geschätzt: ' + quelle + '. Träfe das zu: ' + (erst ? fahrplan(erst) : 'keine Schicht mehr zu erreichen') + (zu.length && erst ? '; ' + zahl(zu.length, 'Schicht wäre', 'Schichten wären') + ' nicht mehr zu erreichen' : '') + '. Zu bestätigen.' });
      else {
        if (gut.length) { const ver = gut.reduce((a, q) => a + q.verlust, 0), c = dazu({ ...grundW, key: 'weg:' + e.k, z: 'ok', ids: gut.map(q => q.s.id), sig: sigW, spaet: new Map(gut.filter(q => q.verlust).map(q => [q.s.id, q.verlust])), verlust: ver, los: angen ? 'Schätzung nicht mehr annehmen' : '', kurz: ver ? dauerT(erst.spaet) + ' Verspätung' : '',
            text: quelle + '. ' + fahrplan(erst) + '.' + (ver ? ' Das kostet ' + dauerT(ver) + ' Arbeit.' : '') + (gut.length > 1 ? (gut.slice(1).some(q => q.spaet) ? ' Die späteren Schichten sind einzeln gerechnet.' : ' Die ' + zahl(gut.length - 1, 'spätere Schicht', 'späteren Schichten') + ' erreicht die Person pünktlich.') : '') });
          if (angen) { c.probe = true; c.roh = 'w'; } reise.push({ p: e.p, wer, ab: erst.ab, an: erst.an, spaet: erst.spaet, verlust: ver, quelle }); }
        if (zu.length) dazu({ ...grundW, key: 'zuspaet:' + e.k, z: 'x', ids: zu.map(q => q.s.id), sig: '', grund: 'Schicht nicht zu erreichen', gerechnet: true, min: zu.reduce((a, q) => a + q.s.min, 0), nein: zahl(zu.length, 'Schicht', 'Schichten') + ' freigeben (Probe)', kurz: zahl(zu.length, 'Schicht', 'Schichten') + ' nicht zu erreichen',
          text: zahl(zu.length, 'Schicht ist', 'Schichten sind') + ' nicht mehr zu erreichen (' + stdM(zu.reduce((a, q) => a + q.s.min, 0)) + '): Die Fahrt dauert ' + dauerT(fz) + ', früheste Ankunft ' + wannT(JETZT + fz) + ' Uhr. ' + (zu.length === 1 ? 'Die Schicht endet ' : 'Die erste endet ') + wannT(zu[0].s.bis) + ' Uhr.' });
      }
      /* der Platz: Womit fährt die Person? Der Rechenkern nennt Teamfahrzeug, Fahrgemeinschaft oder eigene Anreise. Liest er nichts davon, ist das offen. */
      const fa = e.fahrt.map(q => (q ? q.art : 'nicht_gelesen')), ft = [...new Set(e.fahrt.map(q => (q && q.art !== 'nicht_gelesen' && q.text) || '').filter(Boolean))], ohne = fa.includes('nicht_gelesen');
      dazu({ key: 'platz:' + e.k, name: 'Fahrzeug und Plätze', wer, p: e.p, b: e.b, z: ohne ? 'w' : 'ok', ids, sig: 'ng', hebel: ['ab', e.p], grund: 'kein Platz, keine Fahrt', ja: 'Fahrt ist geregelt (Probe)', nein: 'Kein Platz, keine Fahrt (Probe)', los: 'Annahme lösen', kurz: ohne ? 'Fahrt nicht gelesen' : '',
        text: ohne ? 'Womit die Person fährt, ist nicht gelesen: kein Teamfahrzeug in der Schicht, kein Platz in einer Fahrgemeinschaft, keine eigene Anreise.' : ft.join(' · ') || 'Die Fahrt ist geregelt.', probeText: 'Fahrt nicht gelesen. Angenommen (Probe): Die Fahrt ist geregelt.' });
      /* das Bett: Die App vergibt es (belegt), kennt ein freies (noch zu belegen) oder keines (suchen). Liest sie keinen Bedarf, gilt die Regel der Betriebswerte (Entfernung oder Fahrzeit). */
      const nachRegel = KOSTEN.bettNoetig(w.km, fz), kurzWeg = !nachRegel && (w.km != null || fz != null);
      /* Der Rechenkern kennt die Strecke oft nicht und verlangt dann vorsorglich ein Bett. Ist sie hier bekannt und kurz, gilt dieselbe Regel wie bei den Kosten: kein Bett. Ein schon vergebenes bleibt stehen. */
      const ua = e.uk.map(u => (u && !(kurzWeg && u.art !== 'belegt') ? u.art : 'nicht_noetig')), kern = ['suchen', 'nicht_gelesen', 'frei', 'belegt'].find(a => ua.includes(a)) || 'nicht_noetig', ut = (e.uk.find(u => u && u.art === kern) || {}).text || '';
      const noetig = kern !== 'nicht_noetig' || nachRegel, unklar = kern === 'nicht_noetig' && w.km == null && fz == null;
      dazu({ key: 'uk:' + e.k, name: 'Unterkunft', wer, p: e.p, b: e.b, z: kern === 'belegt' ? 'ok' : kern === 'frei' || kern === 'nicht_gelesen' ? 'w' : kern === 'suchen' || nachRegel ? 'f' : unklar ? 'w' : 'ok', ids, sig: 'bett', naechte: noetig ? n : 0, gilt: h => (h.n || 0) >= (noetig ? n : 0), hebel: ['ab', e.p], grund: 'kein Bett',
        ja: unklar ? 'Kein Bett nötig (Probe)' : 'Bett ist vergeben (Probe)', nein: 'Kein Bett zu bekommen (Probe)', los: unklar ? 'Annahme lösen' : 'Bett fällt weg (Probe)', kurz: noetig ? zahl(n, 'Nacht', 'Nächte') : unklar ? 'Bedarf unbekannt' : '',
        text: kern !== 'nicht_noetig' ? (ut || 'Bett nötig') + ' · ' + zahl(n, 'Nacht', 'Nächte') + '.' : nachRegel ? 'Bett nötig für ' + zahl(n, 'Nacht', 'Nächte') + ' (' + KOSTEN.bettKurz() + (w.art === 'geschaetzt' ? '; die Entfernung ist geschätzt' : '') + '). In der App ist dafür kein Bett vergeben.'
          : unklar ? 'Ob ein Bett nötig ist, lässt sich nicht prüfen: ' + KOSTEN.kmSatz().replace(/^d/, 'D') + ' (Regel: ' + KOSTEN.bettKurz() + ').' : 'Kein Bett nötig: ' + (w.km == null ? '' : kmT(w) + ' und ') + dauerT(fz || 0) + ' Fahrt liegen unter der Grenze (' + KOSTEN.bettKurz() + ').',
        probeText: unklar ? 'Entfernung nicht gelesen. Angenommen (Probe): Es ist kein Bett nötig.' : 'Bett nötig für ' + zahl(n, 'Nacht', 'Nächte') + '. Angenommen (Probe): Das Bett ist vergeben.' });
    }
    /* 5 · Fahrzeuge, die wechseln: Übergabe oder neues Fahrzeug. Fällt eines nach der Übernahme aus, sperrt das. */
    const wagen = new Map(); for (const s of W) if (s.fz) { const e = wagen.get(s.fz.f) || { f: s.fz.f, S: [], art: new Set(), unsicher: 0, text: new Set() }; e.S.push(s); e.art.add(s.fz.art); if (s.fz.art !== 'bleibt' && !s.fz.sicher) e.unsicher++; if (s.fz.art !== 'bleibt' && s.fz.text) e.text.add(s.fz.text); wagen.set(s.fz.f, e); }
    let fzN = 0;
    for (const e of wagen.values()) { const aus = e.f >= 0 && spaeter('fz', e.f), wechselt = [...e.art].some(a => a !== 'bleibt'), st = (e.f >= 0 && RECHNER.fzStand(e.f)) || {}, tot = st.status === 'stillgelegt' ? 'stillgelegt' : st.sperre ? 'gesperrt' : '', werk = st.status === 'werkstatt'; if (!aus && !wechselt && !tot && !werk) continue; fzN++;
      /* Der Stand im Fuhrpark, auch wenn das Fahrzeug beim Team bleibt: stillgelegt oder gesperrt fährt nicht, das hebt keine Annahme auf. In der Werkstatt darf es zugeordnet sein, die Abfahrt wartet aber, bis es zurück ist. */
      if (!aus && (tot || werk)) { dazu({ key: 'fz:' + e.f, name: 'Fahrzeug und Plätze', wer: 'Fahrzeug ' + FZN(e.f), f: e.f, z: tot ? 'x' : 'w', ids: e.S.map(s => s.id), sig: 'stand:' + (tot || 'werkstatt'), hebel: ['fz', e.f], grund: tot ? 'Fahrzeug ' + tot : 'Fahrzeug in der Werkstatt', ja: 'Fahrzeug ist zurück (Probe)', nein: tot ? 'Schichten freigeben (Probe)' : 'Fahrzeug fällt aus (Probe)', los: 'Annahme lösen', kurz: tot || 'in der Werkstatt',
        text: (tot === 'stillgelegt' ? 'Das Fahrzeug ist stillgelegt. Damit fährt niemand.' : tot ? 'Das Fahrzeug ist gesperrt: ' + st.sperre + '.' : 'Das Fahrzeug ist in der Werkstatt. Offen, bis es zurück ist.') + ' · ' + zahl(e.S.length, 'Schicht', 'Schichten'), probeText: 'In der Werkstatt. Angenommen (Probe): Das Fahrzeug ist zurück und fahrbereit.' }); continue; }
      const ueb = e.art.has('uebergabe');
      dazu({ key: 'fz:' + e.f, name: 'Fahrzeug und Plätze', wer: e.f >= 0 ? 'Fahrzeug ' + FZN(e.f) : 'Fahrzeug nicht gelesen', f: e.f, z: aus ? 'x' : e.unsicher ? 'w' : 'ok', ids: e.S.map(s => s.id), sig: [...e.art].sort().join(',') + ':' + e.unsicher, hebel: e.f >= 0 ? ['fz', e.f] : null, grund: 'Fahrzeug fällt aus',
        ja: ueb ? 'Übergabe bestätigt (Probe)' : 'Fahrzeug bestätigt (Probe)', nein: aus ? 'Schichten freigeben (Probe)' : 'Fahrzeug fällt aus (Probe)', los: 'Annahme lösen', kurz: aus ? 'fällt aus' : e.unsicher ? (ueb ? 'Übergabe offen' : 'noch zu bestätigen') : '',
        text: aus ? 'Das Fahrzeug fällt aus: Diese Annahme kam nach der Übernahme. Der übernommene Vorschlag rechnet noch mit ihm.' : ([...e.text].slice(0, 2).join(' · ') || (e.unsicher ? 'Noch zu bestätigen.' : 'Das Fahrzeug steht bereit.')) + ' · ' + zahl(e.S.length, 'Schicht', 'Schichten'),
        probeText: ueb ? 'Angenommen (Probe): Die Übergabe ist bestätigt.' : 'Angenommen (Probe): Das Fahrzeug ist bestätigt.' }); }
    if (!fzN && !grp.size) dazu({ key: 'fz', name: 'Fahrzeug und Plätze', wer: '', z: 'ok', ids: [], sig: '', text: 'Kein Fahrzeug wechselt.' });
    /* 6 · Material */
    /* Es zählt nur das Material DIESER Schichten (s.mat aus dem Rechner). B('material').d ist der schlechteste Stand der ganzen Woche und null, wenn nichts gelesen ist. */
    const mw = B('material').d, mk = s => (mw == null ? null : s.mat === undefined ? (mw === 'gut' ? 'gut' : 'woche') : s.mat), MR = ['rot', 'woche', 'achtung', 'gut'], mat = W.map(s => [s.id, mk(s)]), ng = mw == null || mat.some(q => q[1] === null), md = MR.find(k => mat.some(q => q[1] === k)) || 'ohne', MT = { gut: 'in Ordnung', achtung: 'noch zu bestätigen', rot: 'blockiert' };
    dazu({ key: 'material', name: 'Material', wer: '', z: md === 'rot' ? 'f' : ng || md === 'woche' || md === 'achtung' ? 'w' : 'ok', ids: alle, sig: ng && md !== 'rot' ? 'ng' : md, grund: 'Material fehlt', ja: 'Material ist da (Probe)', nein: 'Material fehlt (Probe)', los: 'Annahme lösen', kurz: md === 'rot' ? 'blockiert' : ng || md === 'woche' ? 'nicht gelesen' : md === 'achtung' ? 'zu bestätigen' : '',
      text: md === 'rot' ? 'Material für diese Schichten: ' + MT.rot + '.' : ng ? 'Material nicht gelesen: Ob für diese Schichten alles da ist, lässt sich nicht prüfen.' : md === 'woche' ? 'Material für diese Schichten nicht einzeln gelesen. In der Woche fehlt etwas oder ist noch zu bestätigen.' : MT[md] ? 'Material für diese Schichten: ' + MT[md] + '.' : 'Für diese Schichten ist kein Material eingetragen.', probeText: (ng ? 'Material nicht gelesen. ' : '') + 'Angenommen (Probe): Das Material ist da.' });
    l.sort((a, c) => FOLGE.indexOf(a.name) - FOLGE.indexOf(c.name));
    return Object.assign(l, { reise });
  }
  /* Die Prüfung direkt vor dem Handeln: dieselben Bedingungen, zu sechs Zeilen gefasst. Zustand: 'ok' erfüllt · 'w' offen · 'f' fehlt · 'x' gescheitert */
  function pruefliste(o) {
    if (o.x.statisch) return [['Handgriff der App', 'ok', 'Die App rechnet dafür keine Stunden. Beim Ja öffnet die App den passenden Bildschirm.']];
    const B = bedingungen(o, null), LEER = { Qualifikation: 'Kein Personenwechsel.', Weg: 'Keine zusätzliche Fahrt.', Unterkunft: 'Kein Bett nötig.' };
    return SECHS.map(n => { const l = B.filter(c => c.name === n), bad = l.filter(c => c.z !== 'ok').sort((a, c) => RANG[c.z] - RANG[a.z]), zeig = bad.length ? bad : l;
      return [n, bad.length ? bad[0].z : 'ok', l.length ? zeig.slice(0, 3).map(c => (c.wer && (zeig.length > 1 || n !== 'Qualifikation') ? c.wer + ': ' : '') + c.text).join(' ') + (zeig.length > 3 ? ' Und ' + (zeig.length - 3) + ' weitere.' : '') : LEER[n] || '']; });
  }
  const schritteH = o => (o.x.wahl.length ? o.x.wahl.slice(0, 24).map((s, i) => `<div class="log" style="--t:${C.lila}"><time>${i + 1}.</time>${ico(s.bes.length ? 'user' : 'car')}<span><b>${s.bn}</b> · ${zeitW(s.von, s.bis)}<br><small>${[...s.bes.map(q => NM(q.p) + ' (' + klarF(q.fn) + ') könnte einspringen'), s.fz && s.fz.art !== 'bleibt' ? 'Fahrzeug ' + FZN(s.fz.f) : ''].filter(Boolean).join(' · ')} · ${ANFAHRT.std1(s)}</small></span></div>`).join('') : o.s.slice(0, 12).map((q, i) => `<div class="log" style="--t:${C.lila}"><time>${i + 1}.</time>${ico('check')}<span>${klarF(q[0])}</span></div>`).join(''));
  /* ---------- 1 · Der Vorschlag im Fenster ---------- */
  function oeffnen() {
    let f, r, i, l, kurz, fall = null;
    if (S.modus === 2 && S.sim === 3) { f = { art: 'woche' }; r = R.woche(); l = KOMB(); i = Math.min(S.wert, l.length - 1); kurz = l[i] ? l[i].t : ''; }
    else if (S.modus === 2 && S.sim === 1) { const q = zielSchritte(); if (!q || !q.n.length) return toast('Für dieses Ziel ist kein Schritt gerechnet.'); f = { art: 'bau', zid: q.z.zid, ids: q.n.map(s => s.id).sort() }; r = R.hole(f); if (!r) { toast('Die gewählten Schritte werden für die Übernahme geprüft …'); const h = () => { R.hoerer.splice(R.hoerer.indexOf(h), 1); if (R.hole(f)) oeffnen(); }; R.hoerer.push(h); return; } l = wegeVon(r, f); i = 0; kurz = 'Ziel +' + komma(q.H) + ' Std.'; }
    else { if (!hatFall()) return; fall = S.fall; l = opts(); i = Math.min(S.opt, l.length - 1); kurz = VORS(i); if (GERECHNET(fall)) { f = { art: 'fall', id: fall }; r = RF(); } else { f = null; r = { gelesen: true }; } }
    if (!r) return toast('Die Rechnung läuft noch. Gleich geht es weiter.'); const o = l[i]; if (!o) return toast('Hier gibt es keinen Vorschlag zum Übernehmen.'); if (o.x.umsonst) return toast('Niemand käme noch vor dem Ende an. Ist jemand schon näher, trage die Fahrzeit ein.');
    const da = AN.genommen.find(g => g.fp === o.x.fp && g.fall === fall && !g.verfallen); if (da) return zeig(AN.genommen.indexOf(da));
    V = { f, i, o, kurz, fall, rolle: f ? '' : F().werc, fassung: AN.nr, fp: o.x.fp, wer: 'du', alt: l.filter(x => x !== o).map((x, k) => x.n + (x.std == null ? '' : ' (' + std(x.std) + ')')) }; vFenster();
  }
  const pzeile = q => zeile(q[1] === 'f' ? 'x' : q[1], q[0] + ' · ' + ZW[q[1]], klarF(q[2]));
  /* Was das Ja hier wirklich tut. Solange die App den letzten Schritt nicht freigegeben hat, steht es zuerst da, mit dem Weg zum Bildschirm, auf dem es wirklich geschieht. */
  function wirkung(o, fall) {
    if (INAPP.geht()) return ''; const fo = fall ? FALLE(fall) : null, z = appZiel(fo ? fo.f || fo : { id: 'niemand', ob: o.x.wahl.map(s => s.o).filter(i => i >= 0) }), wo = z == null ? '' : ZUSATZ.gesten.z[z][1];
    return `<div class="simapp" data-appaus>${ico('info')}<div><b>Die App ändert sich dadurch nicht.</b><p>Dein Ja spielt den Vorschlag nur hier durch: Niemand wird eingeteilt, niemand bekommt eine Nachricht.${wo ? ' Wirklich erledigt wird es in der App.' : ''}</p>${wo ? kn('simapp:' + z, wo + ' öffnen', 'arrow', 'neben') : ''}</div></div>`;
  }
  function vFenster(warte) {
    const o = V.o, per = personen(o, V.rolle), neu = AN.nr !== V.fassung && !!V.f, st = !!o.x.statisch, pr = pruefliste(o), nicht = st ? [] : pr.filter(q => q[1] !== 'ok'), zuWeit = st ? 0 : bedingungen(o, null).reduce((a, c) => a + (c.gerechnet ? c.min || 0 : 0), 0);
    const offenP = pr.filter(q => q[1] !== 'ok'), gutP = pr.filter(q => q[1] === 'ok'), nS = o.x.wahl.length;
    fenster('Das passiert nach deinem Ja', `${NOCHV}<p><b>${V.kurz}: ${simName(o)}</b>${st ? '' : `<br>${o.n}${nS ? ', ' + zahl(nS, 'Schicht', 'Schichten') : ''}. <b>${o.anf && o.anf.wartet ? 'Bis zu ' : ''}${std(o.std)}</b> ließen sich retten.${o.anf && (o.anf.verl || o.anf.wartet) ? ` <span data-anfsatz>${ANFAHRT.satz(o)}</span>` : ''}`}</p>${st || !ANFAHRT.knapp(o.anf) ? '' : ANFAHRT.tafel(ANFAHRT.alle(o.x), { max: 3 })}${st && o.t ? `<p>${klarF(o.t)}</p>` : ''}${wirkung(o, V.fall)}<h3 class="grp">Wer antworten muss</h3>${per.map(q => zeile('w', name(q), (q.bis <= JETZT ? 'Antwort sofort nötig' : 'Antwort nötig bis ' + uhrM(q.bis)) + ' · ' + zahl(q.ids.length, 'Schicht', 'Schichten'))).join('') || '<p class="kleinp">Niemand: Dafür braucht es keine Antwort.</p>'}<h3 class="grp">${st ? 'Das ist zu tun' : 'Was sich im Plan ändert'}</h3><div class="ueb">${schritteH(o)}</div><h3 class="grp">${offenP.length ? 'Was noch zu klären ist' : 'Geprüft'}</h3>${st ? pr.map(q => zeile(q[1], q[0], klarF(q[2]))).join('') : `<p class="kleinp" data-vorja>Noch ist keine Stunde gesichert, erst mit Zusage und Machbarkeit. Eine Zusage allein sichert keine Stunde: Der Einsatz muss auch zu machen sein.${zuWeit ? ' Nach der Rechnung von jetzt sind ' + stdM(zuWeit) + ' davon nicht mehr zu erreichen.' : ''}</p>${offenP.map(pzeile).join('')}${gutP.length ? zeile('ok', gutP.length === pr.length ? 'Alle sechs Prüfungen sind erfüllt' : 'Schon in Ordnung', gutP.map(q => q[0]).join(', ')) : ''}`}<p class="kleinp">${KOSTEN.zeile(o.x)}</p>${st ? '' : klapp('probe', 'Probe: Bis zum Ja ändert sich etwas', 'ausprobieren', `<p class="kleinp">So prüfst du, ob ein veralteter Vorschlag gesperrt wird.</p><div class="chips">${o.x.f.map(f => `<button data-do="probeWeg:fz:${f}" ${AN.fz[f] ? 'disabled' : ''}>${FZN(f)} fällt aus</button>`).join('')}${o.x.p.slice(0, 4).map(p => `<button data-do="probeWeg:ab:${p}" ${AN.ab[p] ? 'disabled' : ''}>${NM(p)} sagt vorher ab</button>`).join('')}</div>`)}${neu ? `<p class="ro">Seit dem Rechnen hat sich etwas geändert. Vor dem Ja wird neu geprüft.</p>` : ''}${warte ? warteT('Vor dem Ja wird neu gerechnet …') : ''}<p class="hinw">${ico('info')}Sagt jemand ab, wird sofort neu gerechnet. Zurücknehmen geht jederzeit. ${ENTW} Es geht auch keine Nachricht hinaus.</p>${INAPP.knopf('inapp', V.fp)}<div class="paar" style="margin-top:14px">${kn('zu', 'Abbrechen', '', 'neben')}${kn('ja', INAPP.geht() ? 'Nur in der Probe' : 'Ja, in der Probe', 'check', INAPP.geht() ? 'neben' : 'haupt', warte ? 'disabled' : '')}</div>`);
  }
  /* ---------- 2 · Das Ja: erst neu prüfen, dann handeln ---------- */
  function ja() {
    if (!V) return; if (!V.f) return ausfuehren(V.i, V.o); const r = R.hole(V.f);
    if (!r) { vFenster(1); const h = () => { R.hoerer.splice(R.hoerer.indexOf(h), 1); if (V) ja(); }; R.hoerer.push(h); return; }
    const l = wegeVon(r, V.f), k = l.findIndex(o => o.x.fp === V.fp); if (k < 0) return gesperrt(r, l);
    ausfuehren(k, l[k]);
  }
  function gesperrt(r, l) {
    const g = []; V.o.x.p.forEach(p => { if (AN.ab[p]) g.push(NM(p) + ' springt nicht mehr ein.'); else if (AN.aus[p]) g.push(NM(p) + ' fällt aus.'); }); V.o.x.f.forEach(f => { if (AN.fz[f]) g.push('Fahrzeug ' + FZN(f) + ' fällt aus.'); }); if (!g.length) g.push('Mit dem heutigen Stand geht dieser Vorschlag nicht mehr.');
    PROT.neu({ art: 'blockiert', titel: 'Nicht ausgeführt: ' + V.kurz + ' ist veraltet', grund: g.join(' '), fall: V.fall, wer: V.wer });
    fenster('Nicht ausgeführt: Der Vorschlag ist veraltet', `<div class="sperre">${ico('lock')}<span><b>${V.kurz} wird nicht ausgeführt.</b><small>Seit der Rechnung haben sich die Annahmen geändert.</small></span></div>${g.map(t => zeile('x', t)).join('')}<p><b>Es ist nichts hinausgegangen.</b> Vor jeder Anfrage rechnet der Zwilling neu.</p><h3 class="grp">Neu gerechnet</h3>${l.length ? l.slice(0, 3).map((o, i) => zeile('b', (r.plaene ? o.t : VORS(i)) + ': ' + o.n, std(o.std) + ' zu retten' + (o.si > .04 ? ', davon ' + std(o.si) + ' sicher' : ', Zusage fehlt noch') + ' · ' + (o.x.p.length ? o.x.p.map(NM).join(', ') : 'ohne Personenwechsel') + (o.x.f.length ? ' · ' + o.x.f.map(FZN).join(', ') : ''))).join('') : zeile('x', r.gelesen ? (r.ohne ? r.ohne.text : 'Es gibt keinen Vorschlag mehr.') : r.grund, r.gelesen && r.ohne ? r.ohne.gruende.slice(0, 4).join(' · ') : '')}<div class="paar" style="margin-top:14px">${kn('zu', 'Schließen', '', 'neben')}${kn('neuAnsehen', l.length ? 'Neue Vorschläge ansehen' : 'Zum Fall', 'sim')}</div>`);
  }
  function ausfuehren(k, o, still) {
    const merk = { ab: { ...AN.ab }, aus: { ...AN.aus }, fz: { ...AN.fz }, wenn: AN.wenn.slice(), gewaehlt: { ...AN.gewaehlt }, genommen: AN.genommen.slice(), S: (({ modus, sim, opt, wert, fall, t, spielt, zi, zh, zk, haus, folgen, merk }) => ({ modus, sim, opt, wert, fall, t, spielt, zi, zh, zk, haus, folgen, merk }))(S) };
    const zuSpaet = ANFAHRT.alle(o.x).filter(s => !o.x.wahl.includes(s)).map(s => s.id);   // nicht gefragt, weil nicht mehr zu erreichen: Für den Rechner bleiben sie offen, „verfallen“ sind sie nicht
    const g = { e: V.f ? { f: V.f, an: AN.s(), rang: o.x.rang, weg: zuSpaet } : null, zuSpaet, weg: [], fall: V.fall, i: k, o, kurz: V.kurz, titel: o.n, fp: o.x.fp, per: personen(o, V.rolle), stufe: 0, ist: [], merk, fest: { ab: [], aus: [], fz: [] }, wer: V.wer, verfallen: false, hyp: {}, raus: [], snap: null, snapOk: false, neu: {}, grund: {}, vorJa: null, vorAb: null, erg: null,
      kurzwort() { return this.verfallen ? 'verfallen' : this.per.some(q => q.stand === 'wartet') ? 'angefragt' : (this.per.some(q => q.stand === 'nein') ? 'zum Teil zugesagt' : 'zugesagt') + (machbar(this) || this.ist.length >= 3 ? '' : ', noch nicht machbar'); },
      wort() { const teil = this.per.some(q => q.stand === 'nein') ? 'zum Teil zugesagt' : 'zugesagt';
        return this.verfallen ? (this.raus.length && !this.per.some(q => q.stand === 'nein') ? 'verfallen: Der Einsatz war nicht machbar' : 'verfallen: Die Zusage kam nicht') : this.per.some(q => q.stand === 'wartet') ? 'angefragt, die Antwort fehlt noch' : this.ist.length ? teil + ', ' + ['Abfahrt gemeldet', 'Ankunft gemeldet', 'Stunden gemeldet', 'Leistungsnachweis eingegangen', 'Rechnung gestellt'][this.ist.length - 1] + ' (Probe)' : machbar(this) ? teil + ' und machbar' : teil + ', noch nicht machbar: ' + sperrKurz(lage(this)); } };
    PROT.neu({ art: 'vorschlag', titel: 'Gewählt: ' + V.kurz + ' · ' + o.n + ' · ' + (o.std == null ? 'keine Stunden betroffen' : std(o.std)), grund: (o.w || []).slice(0, 2).join(' ') || 'Erster Vorschlag der Rechnung.', alt: V.alt || [], fall: V.fall, wer: V.wer, personen: o.x.p });
    PROT.neu({ art: 'pruefung', titel: 'Vor dem Ja geprüft: ' + (g.vorJa = pruefliste(o).map(q => [q[0], q[1]])).map(q => q[0] + ' ' + (ZW[q[1]] || 'erfüllt')).join(', '), fall: V.fall, wer: V.wer });
    g.per.forEach(q => PROT.neu({ art: 'anfrage', titel: 'Anfrage an ' + name(q) + ': wartet auf Antwort bis ' + (q.bis <= JETZT ? 'sofort' : uhrM(q.bis)), fall: V.fall, wer: V.wer }));
    AN.genommen.push(g); g.snap = snapVon(g); if (g.fall) AN.gewaehlt[g.fall] = k; const idx = AN.genommen.length - 1; V = null; zuF(); AN.geaendert();
    if (!still) { if (g.fall) { S.modus = 0; S.merk = null; S.haus = ''; S.folgen = 0; S.fall = g.fall; const d = F().s.findIndex(q => q.art === 'danach'); if (d >= 0) S.t = d * DAU + .02; S.spielt = false; kopf(); malen({ alles: true, oben: true }); } toast(g.kurz + ' ist übernommen, nur in der Probe. ' + zahl(g.per.length, 'Anfrage wartet', 'Anfragen warten') + ' auf Antwort. ' + ENTW, ['rueck', 'Zurücknehmen']); }
    return idx;
  }
  /* ---------- 3 · Antworten, Machbarkeit und Ausführung, in der Probe ---------- */
  const bleibt = g => g.o.x.wahl.filter(s => !g.weg.includes(s.id));
  /* Die Lage eines übernommenen Weges: Bedingungen, was offen ist, welche Schichten zugesagt und welche gesichert (zugesagt UND machbar) sind.
     Gemerkt wird sie nur, solange sich nichts geändert hat, wovon sie abhängt (Annahmen, Entfernungen, Tempo, Bett-Regel, Antworten, deine Annahmen zu Bedingungen). */
  const MEMO = new WeakMap(), stempel = g => [R.datenStand, Object.keys(AN.ab), Object.keys(AN.aus), Object.keys(AN.fz), JSON.stringify(AN.wenn), AN.kmh, JSON.stringify(AN.geld.km), JSON.stringify(AN.geld.min), JSON.stringify(KOSTEN.bettRegel()), g.weg.length, JSON.stringify(g.hyp), g.per.map(q => q.stand).join(), g.verfallen].join('§');
  function lage(g) {
    const k = stempel(g), m = MEMO.get(g); if (m && m.k === k) return m.L;
    const B = g.verfallen ? Object.assign([], { reise: [] }) : bedingungen(g.o, g), offen = B.filter(c => c.z !== 'ok').sort((a, c) => RANG[c.z] - RANG[a.z]), sperr = new Set(offen.flatMap(c => c.ids)), spaet = new Map();
    for (const c of B) if (c.z === 'ok' && c.spaet) for (const [id, v] of c.spaet) spaet.set(id, Math.max(spaet.get(id) || 0, v));   // das Team wartet auf die letzte Person: Verspätungen zählen nicht zusammen
    const zu = new Set(bleibt(g).filter(w => g.per.every(q => !q.ids.includes(w.id) || q.stand === 'ja')).map(w => w.id)), sicher = new Set([...zu].filter(id => !sperr.has(id)));
    const L = { B, offen, zu, sicher, spaet, reise: B.reise || [], machbar: !offen.length, probe: B.filter(c => c.probe).length };
    MEMO.set(g, { k, L }); return L;
  }
  const machbar = g => !!g && !g.verfallen && lage(g).machbar;
  /* in einem Satz: was die Abfahrt sperrt */
  const sperrKurz = L => (L.offen.length ? L.offen.slice(0, 2).map(c => c.name + ' ' + ZW[c.z] + (c.kurz ? ' (' + c.kurz + ')' : '')).join(', ') + (L.offen.length > 2 ? ' und ' + zahl(L.offen.length - 2, 'weitere Bedingung', 'weitere Bedingungen') : '') : 'nichts');
  /* gesichert = zugesagt UND machbar ; zugesagt = die Person hat Ja gesagt, mehr nicht */
  const sicherIds = () => { const s = new Set(); for (const g of AN.genommen) for (const id of lage(g).sicher) s.add(id); return s; };
  const zugesagtIds = () => { const s = new Set(); for (const g of AN.genommen) for (const id of lage(g).zu) s.add(id); return s; };
  /* Minuten, die eine gerechnete Verspätung kostet, je gesicherter Schicht */
  const verlust = () => { const m = new Map(); for (const g of AN.genommen) { const L = lage(g); for (const [id, v] of L.spaet) if (L.sicher.has(id)) m.set(id, (m.get(id) || 0) + v); } return m; };
  /* Die Stunden eines übernommenen Weges, ohne Überschneidung: alle = offen (angefragt) + zugesagt (noch nicht machbar) + sicher (gesichert, netto) + spaet (gerechnete Verspätung) + weg (verfallen).
     zu = alles, wozu Ja gesagt ist. geleistet gibt es erst nach der Schicht (g.erg), fehl = was eine angenommene Verspätung (Probe) dabei gekostet hat. */
  function minuten(g) {
    const L = lage(g), b = bleibt(g), sum = l => l.reduce((n, s) => n + s.min, 0), brutto = sum(b.filter(s => L.sicher.has(s.id))), spaet = b.filter(s => L.sicher.has(s.id)).reduce((n, s) => n + Math.min(s.min, L.spaet.get(s.id) || 0), 0), anf = l => l.reduce((n, s) => n + ANFAHRT.schicht(s).verl, 0), nurZu = b.filter(s => L.zu.has(s.id) && !L.sicher.has(s.id)), nochOffen = b.filter(s => !L.zu.has(s.id)), zugesagt = sum(nurZu) - anf(nurZu), vorlauf = anf(nurZu) + anf(nochOffen);
    const fertig = g.ist.length >= 3 && g.erg ? g.erg : null;
    return { alle: sum(g.o.x.wahl), offen: sum(nochOffen) - anf(nochOffen), zugesagt, sicher: brutto - spaet, spaet: spaet + vorlauf, spaetS: spaet, weg: sum(g.o.x.wahl.filter(s => g.weg.includes(s.id))), zu: zugesagt + brutto, fehl: fertig ? fertig.fehl : 0, geleistet: fertig ? Math.max(0, fertig.plan - fertig.spaet - fertig.fehl) : null };
  }
  /* für die Woche (w.gen = [Schicht, gedeckte Minuten, …]): was davon nur angefragt ist, was zugesagt, aber noch nicht machbar ist, was gesichert ist und was eine gerechnete Verspätung kostet */
  function wocheTeil(w) { const zu = zugesagtIds(), si = sicherIds(), v = verlust(); let ang = 0, nm = 0, ges = 0, ver = 0; for (const q of (w && w.gen) || []) { if (!zu.has(q[0])) ang += q[1]; else if (!si.has(q[0])) nm += q[1]; else { const x = Math.min(q[1], v.get(q[0]) || 0); ver += x; ges += q[1] - x; } } return { ang, nm, ges, ver, ohne: ang + nm + ver }; }
  /* Die acht Bedingungen der Woche, wie sie wirklich stehen: Der Rechenkern prüft den Wochenplan; was ein übernommener Weg zusätzlich braucht (Bett, Fahrt, Fahrzeug, Material, Nachweis), kommt hier dazu.
     Eine Bedingung wird dadurch nie besser, nur schlechter: fehlt oder scheitert etwas, ist sie rot; ist etwas offen, ist sie gelb. mehr = die Sätze dazu. */
  const BKEY = { Person: 'person_regel', Zeiten: 'person_regel', Qualifikation: 'einweisung', Weg: 'fahrt', 'Fahrzeug und Plätze': 'fahrzeug', Material: 'material', Unterkunft: 'unterkunft' }, BR = { gut: 0, achtung: 1, rot: 2 };
  function bedMit(bed) {
    const je = new Map();
    for (const g of AN.genommen) { if (g.verfallen || g.ist.length >= 3) continue; const L = lage(g); for (const c of L.offen) { const k = BKEY[c.name]; if (!k) continue; const e = je.get(k) || { d: 'achtung', mehr: [], ids: new Set() }; if (c.z !== 'w') e.d = 'rot'; e.mehr.push(g.kurz + ' (' + c.titel + '): ' + ZW[c.z] + (c.kurz ? ', ' + c.kurz : '')); c.ids.forEach(id => e.ids.add(id)); je.set(k, e); } }
    return (bed || []).map(q => { const e = je.get(q.key); if (!e) return q; const eigen = q.d && BR[q.d] > 0 && q.saetze && q.saetze[0] ? [q.saetze[0]] : []; return { ...q, d: q.d == null || BR[e.d] > BR[q.d] ? e.d : q.d, kern: q.d, mehr: [...eigen, ...e.mehr], nWeg: e.ids.size }; });
  }
  /* für andere Tafeln: der Stand einer übernommenen Schicht in einem Wort */
  function standVon(id) { for (const g of AN.genommen) { if (g.verfallen || !bleibt(g).some(s => s.id === id)) continue; const L = lage(g); return L.sicher.has(id) ? { z: 'gesichert', wort: 'gesichert: zugesagt und machbar', farbe: C.mint, g } : L.zu.has(id) ? { z: 'zugesagt', wort: 'zugesagt, noch nicht machbar', farbe: C.gelb, g, grund: sperrKurz({ offen: L.offen.filter(c => c.ids.includes(id)) }) } : { z: 'angefragt', wort: 'angefragt: Die Antwort fehlt noch', farbe: C.gelb, g }; } return null; }
  const snapVon = g => { const m = {}; for (const c of lage(g).B) m[c.key] = c.z; return m; };
  const nachher = (g, gi, still) => { g.snap = snapVon(g); g.snapOk = machbar(g); AN.geaendert(); if (!still) zeig(gi, 1); };
  function antwort(gi, pi, jaWort) {
    const g = AN.genommen[gi], q = g && g.per[pi]; if (!q || q.stand !== 'wartet') return;
    if (jaWort) { q.stand = 'ja'; const L = lage(g), alleDa = g.per.every(x => x.stand !== 'wartet'); PROT.neu({ art: 'antwort', titel: 'Zusage (Probe): ' + name(q), grund: g.o.x.statisch ? '' : !alleDa ? 'Die Zusage ist da. Weitere Antworten fehlen noch.' : L.machbar ? 'Die Zusage ist da und der Einsatz ist machbar: Alle Bedingungen sind erfüllt.' : 'Die Zusage ist da. Machbar ist der Einsatz noch nicht: ' + sperrKurz(L) + '. Die Abfahrt ist gesperrt.', fall: g.fall, wer: 'du' }); }
    else { q.stand = 'nein'; g.weg = [...new Set([...g.weg, ...q.ids])]; if (g.e) g.e = { ...g.e, weg: [...(g.zuSpaet || []), ...g.weg] }; if (q.p >= 0 && !AN.ab[q.p]) { AN.ab[q.p] = 1; g.fest.ab.push(q.p); } g.verfallen = g.o.x.statisch ? true : !bleibt(g).length; PROT.neu({ art: 'absage', titel: 'Absage (Probe): ' + name(q), grund: (g.verfallen ? g.kurz + ' ist verfallen. ' : 'Der Rest von ' + g.kurz + ' bleibt. ') + 'Die betroffenen Schichten werden neu gerechnet.', fall: g.fall, wer: 'du' }); }
    if (g.per.every(x => x.stand !== 'wartet')) g.stufe = 1; nachher(g, gi);
  }
  /* ---------- Eine ausdrückliche Annahme zu einer Bedingung: geklärt · gescheitert · Annahme lösen. Jede steht im Protokoll. ---------- */
  function setze(g, c) { g.hyp[c.key] = { sig: c.sig, n: c.naechte || 0 }; if (g.neu) delete g.neu[c.key]; PROT.neu({ art: 'bedingung', key: c.key, ok: true, titel: 'Bedingung geklärt (Probe): ' + c.titel + ': ' + c.ja.replace(' (Probe)', ''), grund: 'Vorher: ' + ZW[c.roh] + (c.kurz ? ' (' + c.kurz + ')' : '') + '. Das ist eine Annahme, keine Buchung.', fall: g.fall, wer: 'du' }); }
  /* Scheitert eine Bedingung, fallen ihre Schichten zurück und werden neu gerechnet. Die Person (oder das Fahrzeug) wird für diesen Ersatz nicht noch einmal vorgeschlagen. */
  function scheitern(g, c) {
    const ids = c.ids.filter(id => !g.weg.includes(id)), min = g.o.x.wahl.filter(s => ids.includes(s.id)).reduce((n, s) => n + s.min, 0), was = c.gerechnet || c.roh === 'x' ? c.grund : c.nein.replace(' (Probe)', '');
    g.weg = [...new Set([...g.weg, ...ids])]; if (g.e) g.e = { ...g.e, weg: [...(g.zuSpaet || []), ...g.weg] };
    if (c.hebel) { const [art, i] = c.hebel; if (!AN[art][i]) { AN[art][i] = 1; g.fest[art].push(i); } (g.grund = g.grund || {})[art + ':' + i] = 'Einsatz nicht machbar: ' + c.grund; }
    delete g.hyp[c.key]; if (g.neu) delete g.neu[c.key]; g.verfallen = !bleibt(g).length; g.raus.push({ key: c.key, titel: c.titel, was, n: ids.length, min, probe: !c.gerechnet && c.roh !== 'x' });
    PROT.neu({ art: 'bedingung', key: c.key, ok: false, titel: 'Bedingung gescheitert' + (c.gerechnet || c.roh === 'x' ? '' : ' (Probe)') + ': ' + c.titel + ': ' + was, grund: zahl(ids.length, 'Schicht', 'Schichten') + ' (' + stdM(min) + ') ' + (ids.length === 1 ? 'fällt zurück und wird' : 'fallen zurück und werden') + ' neu gerechnet. ' + (g.verfallen ? g.kurz + ' ist verfallen.' : 'Der Rest von ' + g.kurz + ' bleibt.'), fall: g.fall, wer: 'du' });
  }
  function klaeren(gi, key, wie, still) {
    const g = AN.genommen[gi]; if (!g || g.verfallen) return false; const c = lage(g).B.find(q => q.key === key); if (!c) return false;
    if (wie === 'los') { if (!g.hyp[key]) return false; delete g.hyp[key]; PROT.neu({ art: 'bedingung', key, ok: false, titel: 'Annahme gelöst (Probe): ' + c.titel + ' ist wieder ' + ZW[c.roh === 'ok' ? 'w' : c.roh], grund: g.stufe >= 1 ? 'Die Abfahrt ist gesperrt, bis das geklärt ist.' : 'Das ist vor der Abfahrt zu klären.', fall: g.fall, wer: 'du' }); }
    else if (wie === 'ok') { if (!c.ja || c.z === 'ok' || c.z === 'x' || c.nurAntwort) return false; setze(g, c); }
    else { if (!c.nein || c.z === 'ok') return false; scheitern(g, c); }
    nachher(g, gi, still); return true;
  }
  /* Alle offenen Bedingungen auf einmal als geklärt annehmen: jede einzeln im Protokoll. frei: Was eine Rechnung scheitern lässt, wird freigegeben. */
  function alleKlaeren(gi, o = {}) {
    const g = AN.genommen[gi]; if (!g || g.verfallen) return 0; let n = 0;
    for (let runde = 0; runde < 4 && !g.verfallen; runde++) { const l = lage(g).offen.filter(c => (c.z === 'x' ? o.frei && c.nein : c.ja && !c.nurAntwort)); if (!l.length) break; for (const c of l) { if (g.verfallen) break; if (c.z === 'x') scheitern(g, c); else setze(g, c); n++; } }
    if (n) nachher(g, gi, o.still); return n;
  }
  /* Nach jeder Änderung der Lage: Was sich an den Bedingungen geändert hat, steht im Protokoll. Wird ein machbarer Einsatz wieder unmachbar, ist die Abfahrt gesperrt. */
  function abgleich(g) {
    if (!g || g.verfallen || !g.snap || g.o.x.statisch) return; const L = lage(g), alt = g.snap, neu = {}; g.neu = g.neu || {};
    for (const c of L.B) { neu[c.key] = c.z; const war = alt[c.key];
      if (c.z !== 'ok' && (war === 'ok' || war === undefined)) { g.neu[c.key] = c.alt ? 'Deine Annahme dazu gilt nicht mehr: Die Lage hat sich seitdem geändert.' : 'Neu seit der letzten Prüfung.'; PROT.neu({ art: 'bedingung', key: c.key, ok: false, titel: 'Neu geprüft: ' + c.titel + ' ist jetzt ' + ZW[c.z] + (c.kurz ? ' (' + c.kurz + ')' : ''), grund: (c.alt ? 'Deine Annahme dazu gilt nicht mehr: Die Lage hat sich geändert. ' : '') + (g.stufe >= 1 ? 'Die Abfahrt ist gesperrt, bis das geklärt ist.' : 'Das ist vor der Abfahrt zu klären.'), fall: g.fall, wer: 'du' }); }
      else if (c.z === 'ok' && war && war !== 'ok') { delete g.neu[c.key]; PROT.neu({ art: 'bedingung', key: c.key, ok: true, titel: 'Neu geprüft: ' + c.titel + ' ist jetzt erfüllt', grund: 'Mit den Werten von jetzt gerechnet.', fall: g.fall, wer: 'du' }); } }
    const war = g.snapOk; g.snap = neu; g.snapOk = L.machbar;
    if (war && !L.machbar && g.stufe >= 1 && g.ist.length < 3 && !$('fenster').open) toast(g.kurz + ': Abfahrt wieder gesperrt. ' + sperrKurz(L) + '.', ['nehmenZeig:' + AN.genommen.indexOf(g), 'Stand ansehen']);
  }
  /* Jede Annahme (Entfernung, Tempo, Ausfall, Betriebswert) kann eine Bedingung kippen: sofort neu prüfen, und der Schritt „Danach“ jedes Falls erzählt den neuen Stand. */
  PROT.hoerer.push(e => { if (!e || e.art !== 'annahme') return; AN.genommen.forEach(g => abgleich(g)); if (window.FERTIG && typeof fallGleich === 'function') fallGleich(); });
  /* Abfahrt, Ankunft, Stunden, Nachweis, Rechnung: in der Probe als geschehen annehmen. „Wie gerechnet“ nimmt Abfahrt und Ankunft aus Entfernung und Tempo ;
     spaet = Minuten, die in der Probe dazukommen. Vor Abfahrt, Ankunft und Arbeit wird alles noch einmal geprüft: Ist der Einsatz nicht machbar, geschieht nichts. */
  function weiter(gi, spaet) {
    const g = AN.genommen[gi]; if (!g || g.stufe < 1 || g.verfallen || g.ist.length >= STUFEN.length) return false; abgleich(g);
    const n = g.ist.length, L = lage(g), m = minuten(g), b = bleibt(g);
    if (n < 3 && !L.machbar) { PROT.neu({ art: 'bedingung', key: 'sperre', ok: false, titel: STUFEN[n] + ' gesperrt: ' + sperrKurz(L), grund: 'Die Zusage ist da, aber der Einsatz ist noch nicht machbar. Nichts wird als geschehen angenommen.', fall: g.fall, wer: 'du' }); if ($('fenster').open) zeig(gi, 1); toast(STUFEN[n] + ' gesperrt: ' + sperrKurz(L) + '.'); return false; }
    if (n === 0 && !g.o.x.statisch) { const pr = SECHS.map(x => x + (L.B.some(c => c.name === x && c.probe) ? ' erfüllt (Probe)' : ' erfüllt')).join(', '); g.vorAb = { text: pr + '. Gerechnet mit den Werten von jetzt' + (L.probe ? ', davon ' + zahl(L.probe, 'Annahme', 'Annahmen') + ' (Probe)' : '') + '.' };
      PROT.neu({ art: 'bedingung', key: 'vorAbfahrt', ok: true, titel: 'Direkt vor der Abfahrt geprüft: ' + pr, grund: L.probe ? zahl(L.probe, 'Bedingung gilt', 'Bedingungen gelten') + ' nur als Annahme (Probe).' : 'Alle Bedingungen sind mit den Werten von jetzt erfüllt.', fall: g.fall, wer: 'du' }); }
    const leute = new Set(b.flatMap(s => s.bes.map(q => q.p))).size || 1, vor = g.ist.reduce((a, x) => a + (x.spaet || 0), 0), erst = L.reise.slice().sort((a, c) => a.ab - c.ab)[0] || null, dazu = vor + (spaet || 0);
    const E = n >= 3 && g.erg ? g.erg : { plan: m.sicher + m.spaetS, spaet: m.spaetS, fehl: Math.min(m.sicher, dazu * leute) }; if (n === 2) g.erg = E;
    const ver = E.spaet + E.fehl, er = KOSTEN.erloes({ wahl: b }), satz = KOSTEN.darf() ? er.satz : null, t = [
      () => (erst ? 'Abgefahren ' + (erst.ab <= JETZT ? 'sofort (' + uhrK(JETZT) + ' Uhr)' : wannT(erst.ab) + ' Uhr') + (erst.spaet ? ': ' + dauerT(erst.spaet) + ' zu spät für den Schichtbeginn' : ', rechtzeitig') + (spaet ? ', dazu ' + spaet + ' Min. später als nötig' : '') : 'Abgefahren' + (spaet ? ', ' + spaet + ' Min. später als nötig' : ', rechtzeitig')),
      () => (erst ? 'Angekommen ' + wannT(erst.an + dazu) + ' Uhr: ' + (erst.spaet + dazu ? dauerT(erst.spaet + dazu) + ' nach Schichtbeginn' : 'pünktlich zum Schichtbeginn') + ' (' + erst.quelle + ')' : 'Angekommen' + (dazu ? ', ' + dazu + ' Min. nach Schichtbeginn' : ', pünktlich zum Schichtbeginn')),
      () => 'Gearbeitet: ' + stdM(E.plan - ver) + ' von ' + stdM(E.plan) + ' geplanten' + (ver ? ' (' + stdM(ver) + ' weniger' + (E.spaet ? ', davon ' + dauerT(E.spaet) + ' durch die gerechnete Anreise' : '') + ')' : ''),
      () => 'Leistungsnachweis über ' + stdM(E.plan - ver) + ' ist eingegangen',
      () => (ver ? 'Abweichung zur Probe: ' + stdM(ver) + ' weniger als zugesagt' + (satz ? ', das sind ' + KOSTEN.zahlE(Math.round(ver / 60 * satz * 100) / 100) + ' weniger Erlös (Preis der Funktion im Vertrag)' : er.satz ? '. Den Betrag sieht die Geschäftsführung' : '. Für diese Baustelle ist kein Vertrag mit Preis gelesen: Der Betrag fehlt') : 'Keine Abweichung zur Probe: Die Stunden stimmen') + '.'][n]();
    g.ist.push({ t, spaet: spaet || 0, ver: n >= 2 || (erst && erst.spaet) ? ver : 0 }); PROT.neu({ art: 'ausfuehrung', titel: STUFEN[n] + ' (Probe): ' + t, fall: g.fall, wer: 'du' }); if (typeof fallGleich === 'function') fallGleich(); zeig(gi, 1); malen({ alles: true }); return true;
  }
  function zurueck(gi) {
    const g = AN.genommen[gi == null ? AN.genommen.length - 1 : gi]; if (!g) return; const m = g.merk; $('toast').hidden = true; zuF();
    AN.ab = { ...m.ab }; AN.aus = { ...m.aus }; AN.fz = { ...m.fz }; AN.wenn = m.wenn.slice(); AN.gewaehlt = { ...m.gewaehlt }; AN.genommen = m.genommen.slice();
    PROT.neu({ art: 'zurueck', titel: g.kurz + ' zurückgenommen. Es gilt wieder der Stand vor der Übernahme.', fall: g.fall, wer: 'du' }); AN.geaendert(); Object.assign(S, m.S); kopf(); malen({ alles: true, oben: true }); toast('Zurückgenommen. Es gilt wieder der Stand vor der Übernahme.');
  }
  const alleZurueck = () => { if (AN.genommen.length) { const m = AN.genommen[0].merk; AN.ab = { ...m.ab }; AN.aus = { ...m.aus }; AN.fz = { ...m.fz }; AN.wenn = m.wenn.slice(); AN.gewaehlt = { ...m.gewaehlt }; AN.genommen = []; } };
  /* ---------- 4 · Der Stand einer Übernahme: Zusage, Machbarkeit und Stunden stehen getrennt ---------- */
  const kz = (t, b, s, was, min) => `<div class="kz" style="--t:${t}" data-h="${was}" data-min="${min}"><b>${b}</b><small>${s}</small></div>`;
  /* die Stunden: zugesagt · gesichert · geleistet · verfallen (und angefragt, solange eine Antwort fehlt) */
  const kopfG = g => { const m = minuten(g), wartet = g.per.some(q => q.stand === 'wartet'), raus = m.weg + m.spaet + m.fehl;
    return `<div class="kz4 vier" data-stunden>${wartet ? kz(C.gelb, stdM(m.offen), 'angefragt, wartet', 'angefragt', m.offen) : ''}${kz(C.ink, stdM(m.zu), 'zugesagt', 'zugesagt', m.zu)}${kz(m.sicher ? C.mint : C.soft, stdM(m.sicher), 'gesichert: zugesagt und machbar', 'gesichert', m.sicher)}${wartet ? '' : kz(m.geleistet ? C.mint : C.soft, m.geleistet == null ? '0 Std.' : stdM(m.geleistet), m.geleistet == null ? 'geleistet: erst nach der Schicht' : 'geleistet', 'geleistet', m.geleistet || 0)}${kz(raus ? C.rot : C.soft, stdM(raus), 'verfallen' + (m.spaet + m.fehl ? ', davon ' + dauerT(m.spaet + m.fehl) + ' durch Verspätung' : ''), 'verfallen', raus)}</div>`; };
  /* die drei Zustände nebeneinander: Zusage der Person · Machbarkeit (was noch fehlt, zuerst das Bett) · Abfahrt */
  function drei(g, L) {
    const P = g.per, ja = P.filter(q => q.stand === 'ja').length, nein = P.filter(q => q.stand === 'nein').length, wartet = P.length - ja - nein, n = g.ist.length, uk = L.offen.filter(c => c.name === 'Unterkunft'), nae = uk.reduce((a, c) => a + (c.naechte || 0), 0), rest = L.offen.length - uk.length, naeP = L.B.filter(c => c.name === 'Unterkunft' && c.probe).reduce((a, c) => a + (c.naechte || 0), 0);
    const A = g.verfallen ? (ja ? [nein ? 'zum Teil erhalten' : 'erhalten', nein ? C.gelb : C.mint, (P.length === 1 ? name(P[0]) + ' hat' : (nein ? ja + ' von ' : 'alle ') + P.length + ' haben') + ' zugesagt (Probe).' + ((g.raus || []).length ? ' Daran lag es nicht.' : '')] : ['entfällt', C.rot, 'Der Vorschlag ist verfallen.']) : wartet ? [ja ? ja + ' von ' + P.length + ' erhalten' : 'wartet', C.gelb, zahl(wartet, 'Antwort fehlt', 'Antworten fehlen') + ' noch'] : nein ? ['zum Teil erhalten', C.gelb, zahl(ja, 'Zusage', 'Zusagen') + ', ' + zahl(nein, 'Absage', 'Absagen') + ' (Probe)'] : ['erhalten', C.mint, (P.length === 1 ? name(P[0]) + ' hat' : 'alle ' + P.length + ' haben') + ' zugesagt (Probe)'];
    const M = g.verfallen ? ((g.raus || []).length ? ['Machbarkeit', 'gescheitert', C.rot, g.raus[g.raus.length - 1].titel + ': ' + g.raus[g.raus.length - 1].was] : ['Machbarkeit', 'entfällt', C.soft, 'Es gibt keine Schicht mehr in diesem Vorschlag.'])
      : uk.length ? ['Unterkunft', (nae ? zahl(nae, 'Nacht', 'Nächte') : 'Bedarf') + ' offen', C.rot, (uk.some(c => c.z === 'f') ? 'kein Bett vergeben' : 'noch zu bestätigen') + (rest ? ' · dazu ' + zahl(rest, 'weitere Bedingung', 'weitere Bedingungen') + ' offen' : '')]
      : L.offen.length ? ['Machbarkeit', L.offen.length + ' offen', L.offen.some(c => c.z !== 'w') ? C.rot : C.gelb, [...new Set(L.offen.map(c => c.name + ' ' + ZW[c.z]))].slice(0, 3).join(', ')]
      : naeP ? ['Unterkunft', zahl(naeP, 'Nacht', 'Nächte') + ' vergeben (Probe)', C.lila, 'alle anderen Bedingungen sind erfüllt']
      : ['Machbarkeit', 'alles erfüllt', L.probe ? C.lila : C.mint, L.probe ? 'davon ' + zahl(L.probe, 'Annahme', 'Annahmen') + ' (Probe)' : 'mit den Werten von jetzt gerechnet'];
    const erst = L.reise.slice().sort((a, c) => a.ab - c.ab)[0];
    const D = g.verfallen ? ['entfällt', C.soft, 'Es gibt nichts mehr abzufahren.'] : n >= 3 ? ['erledigt', C.mint, STUFEN[n - 1] + ' gemeldet (Probe)'] : wartet ? ['wartet', C.gelb, 'erst nach den Antworten'] : !L.machbar ? ['gesperrt', C.rot, (n ? 'unterwegs geändert: ' : 'bis geklärt ist: ') + L.offen[0].name + (L.offen[0].kurz ? ' (' + L.offen[0].kurz + ')' : '') + (L.offen.length > 1 ? ' und ' + zahl(L.offen.length - 1, 'weitere Bedingung', 'weitere Bedingungen') : '')] : n ? [n === 1 ? 'abgefahren' : 'angekommen', C.mint, 'in der Probe gemeldet'] : ['möglich', C.mint, erst ? (erst.ab <= JETZT ? 'sofort' : 'spätestens ' + wannT(erst.ab) + ' Uhr') + (erst.spaet ? ', ' + dauerT(erst.spaet) + ' zu spät' : '') : 'alle Bedingungen sind erfüllt'];
    const k = (titel, q, was) => `<div class="mz" style="--t:${q[1]}" data-mz="${was}"><small>${titel}</small><b>${q[0]}</b><span>${q[2]}</span></div>`;
    return `<div class="mz3" data-drei>${k('Zusage der Person', A, 'zusage')}${k(M[0], M.slice(1), 'machbar')}${k('Abfahrt', D, 'abfahrt')}</div>`;
  }
  /* der Block „Machbarkeit des Einsatzes“: eine Zeile je Bedingung mit Zustand, Text und, solange sie nicht erfüllt ist, den ausdrücklichen Annahmen */
  function machbarH(g, gi, L) {
    const knopf = c => { const k = []; if (c.z !== 'ok' && c.z !== 'x' && c.ja && !c.nurAntwort) k.push(kn('nbed:' + gi + ':ok:' + c.key, c.ja, 'check', 'neben')); if (c.z !== 'ok' && c.nein) k.push(kn('nbed:' + gi + ':x:' + c.key, c.nein, 'close', 'neben')); if (c.probe && c.los) k.push(kn('nbed:' + gi + ':los:' + c.key, c.los, 'undo', 'neben')); return k.length ? `<div class="paar eng${k.length === 1 ? ' eins' : ''}">${k.join('')}</div>` : ''; };
    const zl = c => { const f = c.probe ? C.lila : ZF[c.z]; return `<div class="log oz mbz" style="--t:${f}" data-bed="${c.key}" data-z="${c.z}"${c.probe ? ' data-probe="1"' : ''}><i class="pkt" style="color:${f}"></i><span><b>${c.titel}</b> <em class="mbs" style="--t:${f}">${ZW[c.z]}${c.probe ? ' (Probe)' : c.gerechnet ? ', gerechnet' : ''}</em>${c.verlust ? `<em class="mbs" style="--t:${C.gelb}">${dauerT(c.verlust)} weniger</em>` : ''}<br><small>${klarF(c.text)}${g.neu && g.neu[c.key] && c.z !== 'ok' ? ' <b>' + g.neu[c.key] + '</b>' : c.alt ? ' <b>Deine Annahme dazu gilt nicht mehr: Die Lage hat sich seitdem geändert.</b>' : ''}</small>${knopf(c)}</span></div>`; };
    const viele = L.B.length > 12, einzeln = viele ? L.B.filter(c => c.z !== 'ok' || c.probe) : L.B, gruppen = viele ? FOLGE.map(n => [n, L.B.filter(c => c.name === n && c.z === 'ok' && !c.probe).length]).filter(q => q[1]) : [];
    const auf = L.offen.filter(c => c.z !== 'x' && c.ja && !c.nurAntwort).length, raus = g.raus || [];
    return `<h3 class="grp">Machbarkeit des Einsatzes</h3><p class="kleinp">Die Zusage sagt nur: Die Person kommt. Machbar ist der Einsatz erst, wenn alles geregelt ist, was er braucht. Jede Zeile ist mit den Werten von jetzt gerechnet.</p>${einzeln.map(zl).join('')}${gruppen.map(q => zeile('ok', q[0], zahl(q[1], 'Bedingung', 'Bedingungen') + ' erfüllt')).join('')}${raus.map(r => `<div class="log oz mbz" style="--t:${C.rot}" data-raus="${r.key}"><i class="pkt" style="color:${C.rot}"></i><span><b>${r.titel}</b> <em class="mbs" style="--t:${C.rot}">gescheitert${r.probe ? ' (Probe)' : ''}</em><br><small>${r.was}. ${zahl(r.n, 'Schicht', 'Schichten')} (${stdM(r.min)}) ${r.n === 1 ? 'ist zurückgefallen und wird' : 'sind zurückgefallen und werden'} neu gerechnet.</small></span></div>`).join('')}${auf >= 2 && !g.verfallen ? `<div class="paar eng eins">${kn('nklar:' + gi, 'Alle ' + auf + ' offenen als geklärt annehmen (Probe)', 'check', 'neben')}</div>` : ''}`;
  }
  function zeig(gi, halten) {
    const g = AN.genommen[gi]; if (!g) return zuF(); abgleich(g);
    const n = g.ist.length, L = lage(g), st = !!g.o.x.statisch, alleDa = g.stufe >= 1, sperre = alleDa && !g.verfallen && !L.machbar && n < 3, kann = alleDa && !g.verfallen && !sperre && n < STUFEN.length, rueckfall = g.fall && (g.per.some(q => q.stand === 'nein') || (g.raus || []).length > 0), F0 = $('fenster'), oben = halten && F0.open ? F0.scrollTop : 0;
    const vj = g.vorJa || [], vjz = vj.reduce((a, q) => (RANG[q[1]] > RANG[a] ? q[1] : a), 'ok');
    fenster('Stand der Übernahme', `<p><b>${g.kurz}: ${g.titel}</b> · ${g.wer === 'autopilot' ? 'vom Autopilot' : 'von dir'} übernommen. ${g.wort()[0].toUpperCase() + g.wort().slice(1)}.</p>${st ? '' : drei(g, L)}${kopfG(g)}<h3 class="grp">Vorschlag und Prüfung</h3>${zeile('ok', 'Vorschlag gewählt', (g.o.w || []).slice(0, 1).join(' '))}${st || !vj.length ? zeile('ok', 'Direkt vor dem Ja geprüft', 'Zeiten, Qualifikation, Weg, Fahrzeug, Material, Unterkunft') : zeile(vjz === 'f' ? 'x' : vjz, 'Direkt vor dem Ja geprüft', vj.map(q => q[0] + ' ' + ZW[q[1]]).join(' · '))}<h3 class="grp">Anfragen</h3>${g.per.map((q, i) => zeile(q.stand === 'ja' ? 'ok' : q.stand === 'nein' ? 'x' : 'w', name(q), q.stand === 'ja' ? 'hat zugesagt (Probe)' : q.stand === 'nein' ? 'hat abgesagt (Probe)' : 'Anfrage wartet · ' + (q.bis <= JETZT ? 'Antwort sofort nötig' : 'Antwort nötig bis ' + uhrM(q.bis)), q.stand === 'wartet' ? `<div class="paar eng">${kn('antwort:' + gi + ':' + i + ':1', 'Zusage (Probe)', 'check', 'neben')}${kn('antwort:' + gi + ':' + i + ':0', 'Absage (Probe)', 'close', 'neben')}</div>` : '')).join('')}${rueckfall ? `<p class="ro">${g.per.some(q => q.stand === 'nein') ? 'Nach der Absage' : 'Weil der Einsatz so nicht machbar ist,'} sind die Schichten neu gerechnet. ${g.verfallen ? g.kurz + ' ist verfallen.' : 'Der Rest bleibt übernommen.'}</p>${kn('neuAnsehen', 'Rückfall ansehen', 'sim', 'neben')}` : ''}${st ? '' : machbarH(g, gi, L)}<h3 class="grp">Ausführung und Ergebnis</h3>${sperre ? `<div class="sperre" data-abfahrt="gesperrt">${ico('lock')}<span><b>${STUFEN[n]} gesperrt</b><small>Die Zusage ist da. Der Einsatz ist noch nicht machbar: ${L.offen.slice(0, 4).map(c => c.titel + ' (' + ZW[c.z] + (c.kurz ? ': ' + c.kurz : '') + ')').join(' · ')}${L.offen.length > 4 ? ' · und ' + (L.offen.length - 4) + ' weitere' : ''}. Kläre das oben unter „Machbarkeit des Einsatzes“.</small></span></div>` : ''}${kann && n === 0 && !st ? `<div class="sperre frei" data-abfahrt="moeglich">${ico('check')}<span><b>Abfahrt möglich</b><small>Zugesagt und machbar. Beim nächsten Schritt wird alles noch einmal mit den Werten von jetzt geprüft.</small></span></div>` : ''}${g.vorAb ? zeile(g.vorAb.text.includes('(Probe)') ? 'v' : 'ok', 'Geprüft direkt vor der Abfahrt', g.vorAb.text) : ''}${STUFEN.map((t, i) => (i < n ? zeile(g.ist[i].spaet || g.ist[i].ver ? 'w' : 'ok', t, g.ist[i].t) : zeile('b', t, sperre ? 'gesperrt, bis der Einsatz machbar ist' : i === n && kann ? 'als Nächstes' : 'kommt noch', i === n && kann ? `<div class="paar eng">${kn('nweiter:' + gi + ':0', 'Wie gerechnet (Probe)', 'check', 'neben')}${i < 2 ? kn('nweiter:' + gi + ':30', '30 Min. später (Probe)', 'clock', 'neben') : ''}</div>` : ''))).join('')}${g.stufe < 1 ? '<p class="kleinp">Abfahrt, Ankunft, Stunden, Nachweis und Rechnung folgen erst nach den Antworten.</p>' : ''}<p class="hinw">${ico('info')}${ENTW} Zusage, Absage, Annahmen zur Machbarkeit und Ausführung sind hier nur angenommen.</p>${g.verfallen ? '' : INAPP.knopf('inappG:' + gi, g.fp)}<div class="paar" style="margin-top:14px">${kn('nzurueck:' + gi, 'Zurücknehmen', 'undo', 'neben')}${kn('protokoll', 'Protokoll', 'memo', 'neben')}</div><div class="paar" style="margin-top:8px">${kn('zu', 'Schließen', 'check')}</div>`);
    if (oben) $('fenster').scrollTop = oben;
  }
  /* der Stand in zwei Worten, mit Farbe: für den Block, den Schritt „Danach“ und die Tafeln */
  const kurzVon = g => { if (g.verfallen) return ['verfallen', C.rot]; if (g.per.some(q => q.stand === 'wartet')) return ['wartet auf Antwort', C.gelb]; if (g.ist.length >= 3) return ['geleistet', C.mint]; const L = lage(g); return L.machbar ? [g.ist.length ? 'unterwegs' : 'gesichert', C.mint] : ['noch nicht machbar', L.offen.some(c => c.z !== 'w') ? C.rot : C.gelb]; };
  /* die Werte oben links in „Dieser Fall“. Solange ein Weg übernommen ist: angefragt, zugesagt, gesichert und geleistet stehen getrennt.
     Ohne Übernahme: Ein gerechneter Weg, dem etwas fehlt oder der scheitert, hat noch nichts gerettet („Zu retten“). null = es gelten die Werte des gewählten Weges */
  function werteVon(id, o, i) {
    const g = von(id);
    if (!g || g.verfallen || g.o.x.statisch) { const M = o && o.x && !o.x.statisch ? kartenStand(o, null) : null; return M && M.wartet ? [['Vorschlag', ABC(i), C.lila], ['Zu retten', std(o.std), C.gelb], o.si > .04 ? ['Davon sicher', std(o.si), C.ink] : ['Zusage', 'fehlt noch', C.gelb]] : null; }
    const m = minuten(g), k = kurzVon(g), w = ['Vorschlag', (g.kurz || '').replace(/^(Weg|Vorschlag) /, '') || 'A', C.lila];
    if (g.per.some(q => q.stand === 'wartet')) return [w, ['Angefragt', stdM(m.offen), C.gelb], ['Gesichert', stdM(m.sicher), C.ink]];
    if (g.ist.length >= 3 && m.geleistet != null) return [w, ['Gesichert', stdM(g.erg.plan - g.erg.spaet), C.ink], ['Geleistet', stdM(m.geleistet), m.geleistet < g.erg.plan ? C.gelb : C.mint]];
    return [w, ['Zugesagt', stdM(m.zu), C.ink], ['Gesichert', stdM(m.sicher), m.sicher && m.sicher >= m.zu - m.spaet ? C.mint : k[1]]];
  }
  /* die Stunden im Text des Schritts „Danach“, je nach Stand: zu retten · zugesagt · gesichert · geleistet · verfallen. '' = der Satz des gerechneten Weges gilt (Plan und Anfrage) */
  function stundenSatz(o, g) {
    if (!o || !o.x || o.x.statisch) return '';
    if (!g) { const B = bedingungen(o, null); if (!B.some(c => c.z === 'f' || c.z === 'x')) return ''; const alle = o.x.wahl.reduce((a, s) => a + s.min, 0), nie = new Set(B.filter(c => c.z === 'x' && c.gerechnet).flatMap(c => c.ids)), fehl = o.x.wahl.filter(s => nie.has(s.id)).reduce((a, s) => a + s.min, 0);
      return 'Zu retten wären ' + stdM(alle) + (fehl ? ', zu erreichen sind davon höchstens ' + stdM(alle - fehl) : '') + ' Gesichert ist davon nichts.'; }
    if (g.per.some(q => q.stand === 'wartet')) return ''; const m = minuten(g);
    if (g.verfallen) return 'Verfallen: ' + stdM(m.weg) + ' Gesichert ist nichts.';
    if (g.ist.length >= 3 && m.geleistet != null) return 'Geleistet: ' + stdM(m.geleistet) + ' von ' + stdM(g.erg.plan) + ' geplanten' + (g.erg.spaet + g.erg.fehl ? ' (' + stdM(g.erg.spaet + g.erg.fehl) + ' weniger)' : '') + '.';
    return 'Zugesagt: ' + stdM(m.zu) + ' Gesichert: ' + stdM(m.sicher) + (m.weg ? ' Verfallen: ' + stdM(m.weg) : '') + (m.spaet ? ' Davon fallen ' + dauerT(m.spaet) + ' durch die gerechnete Verspätung weg.' : '');
  }
  /* für die Karte und den Schritt „Danach“: Was darf die Geschichte erzählen? Nur ein zugesagter UND machbarer Weg zeigt eine Abfahrt.
     Antwort: { t: Titel des Schritts, c: Farbe, wartet: der Weg bleibt gestrichelt am Start, wort: der Grund an der Linie, satz } · null = wie gerechnet */
  function kartenStand(o, g) {
    if (!o || !o.x || o.x.statisch) return null; const erst = l => l.find(c => c.z === 'f') || l.find(c => c.z === 'x') || l[0];
    if (!g) { const B = bedingungen(o, null), bad = B.filter(c => c.z === 'f' || c.z === 'x'), off = B.filter(c => c.z === 'w'), kurzL = l => [...new Set(l.map(q => q.name + ' ' + ZW[q.z] + (q.kurz ? ' (' + q.kurz + ')' : '')))].join(', ');
      if (bad.length) { const c = erst(bad); return { t: 'So ist dieser Vorschlag noch nicht machbar', c: 'rot', wartet: true, machbar: false, wort: 'wartet: ' + c.name + ' ' + ZW[c.z], satz: 'Noch nicht machbar: ' + kurzL(bad) + '.' }; }
      return off.length ? { t: 'So kann es ausgehen, wenn alles geklärt ist', c: 'gelb', wartet: false, machbar: false, wort: '', satz: 'Noch offen: ' + [...new Set(off.map(q => q.name))].join(', ') + '.' } : null; }
    if (g.verfallen) return { t: 'Dieser Vorschlag ist verfallen', c: 'rot', wartet: true, machbar: false, wort: 'verfallen', satz: '' };
    if (g.per.some(q => q.stand === 'wartet')) return { t: 'Angefragt: Die Antwort fehlt noch', c: 'gelb', wartet: true, machbar: false, wort: 'wartet auf Antwort', satz: '' };
    const L = lage(g), n = g.ist.length;
    if (!L.machbar && n < 3) { const c = erst(L.offen); return { t: 'Zugesagt, aber noch nicht machbar', c: L.offen.some(q => q.z !== 'w') ? 'rot' : 'gelb', wartet: true, machbar: false, wort: 'wartet: ' + c.name + ' ' + ZW[c.z], satz: '' }; }
    const spaet = L.reise.some(r => r.spaet) || g.ist.some(x => x.spaet);
    return { t: n >= 3 ? 'So ist es in der Probe ausgegangen' : n ? STUFEN[n - 1] + ' gemeldet (Probe)' : 'Zugesagt und machbar: Die Abfahrt ist möglich', c: spaet ? 'gelb' : 'mint', wartet: false, machbar: true, wort: '', satz: '' };
  }
  /* für die sieben Bahnhöfe eines übernommenen Weges (min = Stunden, die der Weg an diesem Bahnhof bringt): Bahnhof 3 ist die Zusage.
     Ab Bahnhof 4 zählt nur, was auch machbar ist, und eine Verspätung fehlt bis zur Rechnung. null = keine Änderung an der gerechneten Zeile */
  function bahnhof(g, nr, min) {
    if (!g || nr < 3 || !(min > 0) || g.o.x.statisch) return null; const wartet = g.per.some(q => q.stand === 'wartet'), T = typeof FLUSST !== 'undefined' ? FLUSST[nr - 1] : '', plus = '+' + stdM(min);
    if (g.verfallen) return { a: 'x', e: 'verfallen', t: stdM(min) + (nr === 3 ? ' sind nicht zugesagt: Der Vorschlag ist verfallen' : ' entfallen: Der Vorschlag ist verfallen') };
    if (nr === 3) return wartet ? { a: 'w', e: plus, t: stdM(min) + ' warten auf die Zusage' } : { a: 'ok', e: plus, t: stdM(min) + ' sind zugesagt (Probe)' };
    if (wartet) return { a: 'w', e: 'wartet', t: stdM(min) + ' ' + T + ', sobald zugesagt ist und der Einsatz machbar ist' };
    const L = lage(g), m = minuten(g), fertig = g.ist.length >= 3;
    if (!L.machbar && !fertig) return { a: 'w', e: 'gesperrt', t: stdM(min) + ' ' + T + ', sobald der Einsatz machbar ist. Jetzt gesperrt: ' + sperrKurz(L) };
    const ver = Math.min(min, m.spaet + m.fehl); if (!ver) return null;
    return { a: 'w', e: '+' + stdM(min - ver), t: stdM(min - ver) + ' ' + T + ' (' + dauerT(ver) + ' weniger durch Verspätung)' };
  }
  /* ---------- EINE Regel für jede Ampel: Machbarkeit, Logistik und Krise (Audit 05, Seite 8) ----------
     rot  : Eine Bedingung, die der Einsatz braucht, fehlt (f) oder ist nicht zu schaffen (x).
     gelb : Nichts ist unmöglich, aber eine Angabe ist noch zu bestätigen (w).
     grün : Alles ist erfüllt.
     Dazu immer der ERSTE Grund, in der Reihenfolge eines Einsatzes (FOLGE), und wer ihn löst. Zusammenfassung und Einzelheiten fragen beide hier: Sie können sich nicht widersprechen. */
  const LOEST = { Qualifikation: 'vw', Weg: 'fg', Material: 'ma', Unterkunft: 'uk' };
  const loeser = c => { if (!c) return null; if (c.nurAntwort && c.p >= 0) return { k: 'mi', t: NM(c.p) + ' selbst' }; const k = c.name === 'Fahrzeug und Plätze' ? (String(c.key).startsWith('fz') ? 'fp' : 'fg') : LOEST[c.name] || 'el', l = (((RE.pr || {}).l || {})[k] || {}).tr || []; return { k, t: PN[k] + (l.length ? ' (' + l.slice(0, 2).join(', ') + ')' : '') }; };
  function ampel(B) {
    const rot = B.filter(c => c.z === 'f' || c.z === 'x'), gelb = B.filter(c => c.z === 'w'), erst = rot[0] || gelb[0] || null;
    return { farbe: rot.length ? 'rot' : gelb.length ? 'gelb' : 'gruen', urteil: rot.length ? 'nein' : gelb.length ? 'vorbehalt' : 'geht', rot, gelb, erst, wer: loeser(erst) };
  }
  /* Die Annahme „Es ist kein Bett zu bekommen“ (Krise): Ein nötiges Bett, das noch nicht vergeben ist, lässt sich dann nicht mehr vergeben. Aus „offen“ und „fehlt“ wird „nicht zu schaffen“. */
  const ohneBetten = B => Object.assign(B.map(c => (c.name === 'Unterkunft' && c.naechte > 0 && c.z !== 'ok' ? { ...c, z: 'x', kurz: 'kein Bett zu bekommen, ' + zahl(c.naechte, 'Nacht', 'Nächte'), text: 'Ein Bett ist nötig (' + zahl(c.naechte, 'Nacht', 'Nächte') + ') und in dieser Annahme nicht zu bekommen.' } : c)), { reise: B.reise || [] });
  /* die Logistik eines Weges oder Plans in Zahlen, für „Geht es auf?“, den besten Plan und die Krise: Betten, Fahrten, Ankunft, Fahrzeuge, Material, und das Urteil nach der Regel oben.
     urteil : 'geht' (alles erfüllt) · 'vorbehalt' (etwas ist zu bestätigen) · 'nein' (etwas fehlt oder ist nicht zu schaffen) ; keinBett = mit der Annahme „kein Bett zu bekommen“ */
  function logistik(o, g, keinBett) {
    const B0 = g ? lage(g).B : bedingungen(o, null), B = keinBett ? ohneBetten(B0) : B0, A = ampel(B), n = f => B.filter(f), sum = (l, k) => l.reduce((a, c) => a + (c[k] || 0), 0), uk = n(c => c.name === 'Unterkunft' && c.naechte), offen = A.gelb, fehlt = A.rot, weg = n(c => c.key.startsWith('weg:'));
    return { n: B.length, offen: offen.length, fehlt: fehlt.length, probe: n(c => c.probe).length, naechte: sum(uk, 'naechte'), naechteDa: sum(uk.filter(c => c.z === 'ok'), 'naechte'), fahrten: weg.length + n(c => c.key.startsWith('zuspaet:') && !weg.some(q => q.key === 'weg:' + c.key.slice(8))).length,
      ohneKm: weg.filter(c => c.sig === 'fehlt' && c.z !== 'ok').length, geschaetzt: weg.filter(c => c.kurz === 'Entfernung geschätzt').length, spaetMin: sum(weg.filter(c => c.z === 'ok'), 'verlust'), zuSpaet: n(c => c.key.startsWith('zuspaet:')).reduce((a, c) => a + c.ids.length, 0),
      fahrt: n(c => c.key.startsWith('platz:') && c.z !== 'ok').length, fz: n(c => c.key.startsWith('fz:') && c.z !== 'ok').length, material: (B.find(c => c.key === 'material') || { z: 'ok' }).z, reise: B.reise || [],
      urteil: A.urteil, farbe: A.farbe, erst: A.erst, wer: A.wer, wort: fehlt.length ? 'nein: ' + zahl(fehlt.length, 'Bedingung fehlt', 'Bedingungen fehlen') : offen.length ? 'nur unter Vorbehalt: ' + offen.length + ' offen' : 'geht auf', liste: [...fehlt, ...offen] };
  }
  /* für die Tafeln: der Stand eines übernommenen Weges in einem Block. Zugesagt heißt noch nicht gesichert. */
  const block = g => { const gi = AN.genommen.indexOf(g), m = minuten(g), L = lage(g), wartet = g.per.some(q => q.stand === 'wartet'), fertig = g.ist.length >= 3, q = kurzVon(g);
    return `<div class="nblock" style="--t:${q[1]}" data-nblock="${q[0]}"><div class="split"><b>${g.kurz} ist übernommen</b>${chip(q[0], q[1])}</div><p>${INAPP.geht() ? '' : 'Nur in der Probe: Die App ist unverändert. '}${g.titel}. Gesichert: ${stdM(m.sicher)}${m.zugesagt ? ' · zugesagt, noch nicht machbar: ' + stdM(m.zugesagt) : ''} · angefragt: ${stdM(m.offen)}${m.geleistet != null ? ' · geleistet: ' + stdM(m.geleistet) : ''}${m.weg + m.spaet + m.fehl ? ' · verfallen: ' + stdM(m.weg + m.spaet + m.fehl) : ''}</p>${!g.verfallen && !wartet && !L.machbar && !fertig ? `<p class="ro" data-sperre>Abfahrt gesperrt: ${sperrKurz(L)}.</p>` : ''}<div class="paar eng">${kn('nehmenZeig:' + gi, 'Stand ansehen', 'next', 'neben')}${kn('nzurueck:' + gi, 'Zurücknehmen', 'undo', 'neben')}</div></div>`; };
  /* Legende: Zusage, Machbarkeit und Stunden bedeuten überall dasselbe */
  LEGX.push(({ pk, li }) => `<h3 class="grp">Zusage und Machbarkeit</h3><div class="lg">${pk(C.gelb, 'Zugesagt, noch nicht machbar', 'Die Person hat Ja gesagt, aber etwas ist noch zu bestätigen. Fehlt etwas Nötiges (ein Bett, eine Fahrt, ein Nachweis), ist die Marke rot. In beiden Fällen ist die Abfahrt gesperrt.')}${pk(C.mint, 'Gesichert', 'Zugesagt und machbar: Alles ist erfüllt, was der Einsatz braucht. Erst jetzt zählen die Stunden als gedeckt.')}${pk(C.mint, 'Geleistet', 'Nach der Schicht gemeldet. Eine Verspätung ist abgezogen: bei den Stunden, im Leistungsnachweis und auf der Rechnung.')}${pk(C.rot, 'Fehlt oder gescheitert', 'Eine Bedingung ist nötig und nicht vergeben, oder sie ist nach der Rechnung nicht zu schaffen. Scheitert sie, fallen die Schichten zurück und werden neu gerechnet.')}${pk(C.lila, '… (Probe)', 'Deine ausdrückliche Annahme zu einer Bedingung, zum Beispiel „Bett ist vergeben (Probe)“. Sie steht im Protokoll und gilt nur, solange die Lage dieselbe bleibt.')}${li(C.gelb, 'stroke-dasharray="4 15"', 'wartet', 'Auf der Karte bleibt der Weg gestrichelt am Start, bis zugesagt ist und der Einsatz machbar ist. Der Grund steht an der Linie.')}</div>`);
  const von = fall => AN.genommen.find(g => g.fall === fall && !g.verfallen) || AN.genommen.find(g => g.fall === fall) || null;
  /* für den Autopilot: einen Weg eines Falls übernehmen. Dieselbe Prüfung, dasselbe Protokoll. */
  function los(fallId, i, o = {}) {
    const ger = GERECHNET(fallId), fo = ger ? null : FALLE(fallId), r = ger ? R.fall(fallId) : { gelesen: true }; if (!r) return { ok: false, grund: 'Die Rechnung läuft noch.' };
    const l = ger ? ALT(r) : ((fo && fo.f && fo.f.opt) || []).map(statO), w = l[i]; if (!w) return { ok: false, grund: 'Diesen Vorschlag gibt es mit dem heutigen Stand nicht.' };
    if (AN.genommen.some(g => g.fall === fallId && !g.verfallen)) return { ok: false, grund: 'Für diesen Fall ist schon ein Vorschlag übernommen.' };
    V = { f: ger ? { art: 'fall', id: fallId } : null, i, o: w, kurz: VORS(i), fall: fallId, rolle: ger ? '' : (fo && fo.werc) || '', fassung: AN.nr, fp: w.x.fp, wer: o.wer || 'du', alt: l.filter(x => x !== w).map(x => x.n + (x.std == null ? '' : ' (' + std(x.std) + ')')) };
    return { ok: true, index: ausfuehren(i, w, true) };
  }
  los.statisch = true;   /* auch Fälle ohne gerechnete Stunden (Handgriffe der App) */
  ACT.nehmen = oeffnen; ACT.ja = ja; ACT.rueck = () => zurueck(); ACT.nzurueck = n => zurueck(n); ACT.nehmenZeig = n => zeig(n); ACT.antwort = (n, v, w, s) => antwort(n, +w, s.split(':')[3] === '1'); ACT.nweiter = (n, v, w) => weiter(n, +w);
  /* nbed:<Übernahme>:<ok|x|los>:<Schlüssel der Bedingung> · nklar:<Übernahme> */
  ACT.nbed = (n, v, w, s) => klaeren(n, s.split(':').slice(3).join(':'), w); ACT.nklar = n => alleKlaeren(n);
  ACT.probeWeg = (n, v, w) => { AN.setze(v, +w, 1); if (V) vFenster(); };
  ACT.neuAnsehen = () => { const f = V && V.f; V = null; zuF(); S.haus = ''; S.einst = ''; if (f && f.art === 'woche') S.sim = 3; else if (f && f.art === 'bau') S.sim = 1; else S.sim = 0; S.opt = Math.max(0, rat()); if (S.modus === 2) malen({ alles: true, oben: true }); else modus(2); };
  return { oeffnen, ja, zurueck, alleZurueck, zeig, block, von, los, sicherIds, zugesagtIds, minuten, pruefliste, personen, antwort, weiter, STUFEN, bedingungen, lage, machbar, klaeren, alleKlaeren, standVon, wocheTeil, bedMit, verlust, sperrKurz, kurzVon, kartenStand, stundenSatz, werte: werteVon, bahnhof, logistik, ampel, loeser, dauerT, ZW, ZF, SECHS, get vorschlag() { return V; } };
})();
