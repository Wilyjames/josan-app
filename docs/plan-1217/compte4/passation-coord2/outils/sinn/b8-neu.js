/* ---------- VERLAUFK: was an einem Tag passiert ist, in klaren Sätzen ----------
   Aus den echten Einträgen (FAKT). Gleiche Sache, gleiche Baustelle, kurz hintereinander = eine Zeile („6 Personen aus der Schicht in Kaiserlei genommen“).
   Zuerst, was eine Baustelle ändert (Absagen, Zusagen, Team, Plan, vor Ort, Bett). Aufgaben, Belege und Technik stehen gesammelt unter „Büro und App“.
   Kein Eintrag verschwindet: Eine angetippte Zeile zeigt ihre einzelnen Einträge. */
const VERLAUFK = (() => {
  const WAS = { schicht_abgelehnt: 'ab', schicht_bestaetigt: 'zu', woche_bestaetigt: 'wo', schicht_entfernt: 'ein', aus_schicht_entfernt: 'ein', schicht_zugewiesen: 'ein', schicht_empfaenger_geaendert: 'ein', aenderung_uebertragen: 'plan', plan_woche_ersetzt: 'neu', ist_gemeldet: 'ist', checkin_gebucht: 'da', praesenz_sakra_gemeldet: 'da', unterkunft_el_marke_gesetzt: 'bett', unterkunft_entscheidung_festgehalten: 'bett', schicht_pendeln: 'pendel' };
  const FARBE = { ab: 'rot', zu: 'mint', wo: 'mint', ein: 'gelb', plan: 'gelb', neu: 'gelb', ist: 'blau', da: 'blau', bett: 'blau', pendel: 'blau' }, PAUSE = 120;
  /* Büro und App: [ein, mehrere] ; steht eine Art nicht hier, bleibt der Text der App */
  const BUERO = { tankbeleg_erinnert: ['An einen Tankbeleg erinnert', n => `${n} Mal an Tankbelege erinnert`], tankbeleg_eingereicht: ['Tankbeleg eingereicht', n => `${n} Tankbelege eingereicht`], doppelbeleg_abgelehnt: ['Doppelten Tankbeleg abgewiesen', n => `${n} doppelte Tankbelege abgewiesen`], anfrage_eingereicht: ['Tankanfrage gestellt', n => `${n} Tankanfragen gestellt`], anfrage_angenommen: ['Tankanfrage angenommen', n => `${n} Tankanfragen angenommen`], anfrage_abgelehnt: ['Tankanfrage abgelehnt', n => `${n} Tankanfragen abgelehnt`], anfrage_ma_korrigiert: ['Tankanfrage korrigiert', n => `${n} Tankanfragen korrigiert`], plan_kasten: ['Im Wochenplan gearbeitet', () => 'Im Wochenplan gearbeitet'], plan_material_zugeordnet: ['Material im Plan zugeordnet', n => `${n} Mal Material im Plan zugeordnet`], aufgabe_erinnert: ['An fällige Aufgaben erinnert', () => 'An fällige Aufgaben erinnert'], antrag_eingereicht: ['Antrag eingereicht', n => `${n} Anträge eingereicht`], nachricht: ['Nachricht gesendet', n => `${n} Nachrichten gesendet`], mitarbeiter_geaendert: ['Daten einer Person geändert', n => `${n} Mal Daten von Personen geändert`], mitarbeiter_angelegt: ['Neue Person angelegt', n => `${n} neue Personen angelegt`], zugang: ['Zugang zur App geändert', n => `${n} Zugänge zur App geändert`], lohn: ['Vorgang im Lohn, der Inhalt bleibt geschlossen', n => `${n} Vorgänge im Lohn, der Inhalt bleibt geschlossen`], technik: ['Technik der App', n => `Technik der App: ${n} Einträge`] };
  const BKEY = a => (/^plan_kasten/.test(a) ? 'plan_kasten' : /nachricht_gesendet$/.test(a) ? 'nachricht' : /^(zugang_|passwort_|rollen_)/.test(a) ? 'zugang' : /^(zeitbefund|lohn)/.test(a) ? 'lohn' : /^(notification|push_|dokumentregister|client_|bilanz_|dossier_|ausstand_|ausgangsdokument|notenvorschlag|vertrag_)/.test(a) ? 'technik' : a);
  const min = q => +q.z.slice(0, 2) * 60 + +q.z.slice(3, 5), RXD = /(?:Mo|Di|Mi|Do|Fr|Sa|So) (\d\d)\.(\d\d)\.(\d{4})/, tagL = q => { const m = RXD.exec(q.l || ''); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; }, eins = l => [...new Set(l.filter(Boolean))], nam = l => (l.length > 3 ? l.slice(0, 3).join(', ') + ` und ${l.length - 3} weitere` : und(l)), ma = q => (q.m >= 0 && MA[q.m] ? MA[q.m].n : '');
  const tage = l => { const t = eins(l.map(tagL)).sort(); return t.length ? VORAUSK.tageT(t, VORAUSK.tagD) : ''; }, P = (n, name) => (n === 1 && name ? name : zahl(n, 'Person', 'Personen')), HAT = n => (n === 1 ? 'hat' : 'haben'), IST = n => (n === 1 ? 'ist' : 'sind');
  /** Eine Gruppe als Satz: [Satz, Zusatz] */
  function satz(g) {
    const l = g.l, bn = g.b >= 0 ? BS[g.b].n : '', wer = eins(l.map(q => q.wer)), p = wer.length, T = tage(l), sch = eins(l.map(q => tagL(q) + '|' + q.d + '|' + q.wer)).length, kw = (/KW (\d+)/.exec(l[0].l) || [])[1];
    if (g.k === 'ab') return [p === 1 ? `${wer[0]} hat ${sch > 1 ? sch + ' Schichten in ' + bn + ' abgesagt' : 'für ' + bn + ' abgesagt'}` : `${p} Personen haben für ${bn} abgesagt`, T + (p > 1 ? ' · ' + nam(wer) : '')];
    if (g.k === 'zu') return [p === 1 ? `${wer[0]} hat ${sch > 1 ? sch + ' Schichten in ' + bn + ' zugesagt' : 'für ' + bn + ' zugesagt'}` : `${p} Personen haben für ${bn} zugesagt`, T + (p > 1 ? ' · ' + nam(wer) : '')];
    if (g.k === 'wo') return [`${P(p, wer[0])} ${HAT(p)} die ganze Woche zugesagt`, (kw ? 'KW ' + kw : '') + (p > 1 ? ' · ' + nam(wer) : '')];
    if (g.k === 'ein') {
      const raus = l.filter(q => /entfernt/.test(q.a)), rein = l.filter(q => q.a === 'schicht_zugewiesen'), R0 = eins(raus.map(ma)), E0 = eins(rein.map(ma)), r = R0.length, e = E0.length, n = eins(l.map(q => tagL(q) + '|' + q.d)).length, S0 = eins(l.map(tagL)).length > 1 || n > 1 ? 'den Schichten' : 'der Schicht';
      if (r && !e) return [`${P(r, R0[0])} aus ${S0} in ${bn} genommen`, T + (r > 1 ? ' · ' + nam(R0) : '')]; if (e && !r) return [`${P(e, E0[0])} für ${bn} eingeteilt`, T + (e > 1 ? ' · ' + nam(E0) : '')];
      if (r && e) return [`Team in ${bn} geändert: ${zahl(r, 'Person', 'Personen')} heraus, ${e} neu`, [T, 'heraus: ' + nam(R0), 'neu: ' + nam(E0)].join(' · ')]; return [`Einteilung in ${bn} geändert`, T];
    }
    if (g.k === 'plan') { const n = (/auf (\d+) Tage?/.exec(l[l.length - 1].l) || [])[1]; return [`Plan für ${bn} geändert${n ? `, gilt für ${zahl(+n, 'Tag', 'Tage')}` : ''}`, kw ? 'KW ' + kw : '']; }
    if (g.k === 'neu') return [`Wochenplan${kw ? ' der KW ' + kw : ''} neu eingespielt`, '']; if (g.k === 'ist') return [`${P(p, wer[0])} ${HAT(p)} die Arbeitszeit in ${bn} gemeldet`, T + (p > 1 ? ' · ' + nam(wer) : '')];
    if (g.k === 'da') return [`${P(p, wer[0])} ${HAT(p)} in ${bn} eingecheckt`, T + (p > 1 ? ' · ' + nam(wer) : '')]; if (g.k === 'pendel') return [`${P(p, wer[0])} pendelt nach ${bn}, kein Bett nötig`.replace(/^(\d+ Personen) pendelt/, '$1 pendeln'), T];
    if (g.k === 'bett') return [`Unterkunft für ${bn} geklärt`, nam(eins(l.map(ma)))]; const b = BUERO[g.k]; return [b ? (l.length === 1 ? b[0] : b[1](l.length)) : VORAUSK.fkt(l[l.length - 1].l) + (l.length > 1 ? ` (${l.length} Mal)` : ''), wer.length && g.k !== 'technik' && g.k !== 'lohn' ? nam(wer) : ''];
  }
  /** Alle Gruppen einer Liste von Einträgen, der Zeit nach: { bau: [...], buero: [...], n } */
  function gruppen(l) {
    const bau = [], bu = new Map(), offen = new Map();
    for (const q of l) {
      const k = WAS[q.a]; if (!k) { const b = BKEY(q.a); if (!bu.has(b)) bu.set(b, { k: b, b: -1, l: [], c: 'soft' }); bu.get(b).l.push(q); continue; }
      const id = k + '|' + (/^(wo|neu)$/.test(k) ? '' : q.b) + '|' + q.tag; let g = offen.get(id); if (!g || min(q) - min(g.l[g.l.length - 1]) > PAUSE) { g = { k, b: q.b, l: [], c: FARBE[k] }; offen.set(id, g); bau.push(g); } g.l.push(q);
    }
    const fertig = g => { const [t, x] = satz(g), e = g.l[g.l.length - 1]; return { ...g, t, x, i: e.i, z: e.z, tag: e.tag }; }; return { bau: bau.map(fertig).sort((a, b) => a.l[0].i - b.l[0].i), buero: [...bu.values()].map(fertig).sort((a, b) => b.l.length - a.l.length), n: l.length };
  }
  /** Ein Tag in einem Satz: „2 Absagen, 14 Zusagen, 9 Personen aus Schichten genommen, 7 neu eingeteilt“ */
  function kurz(l) {
    const z = k => l.filter(q => WAS[q.a] === k), sch = x => eins(x.map(q => tagL(q) + '|' + q.b + '|' + q.d + '|' + q.wer)).length, ab = sch(z('ab')), zu = sch(z('zu')) + z('wo').length, raus = eins(l.filter(q => /entfernt$/.test(q.a)).map(ma)).length, rein = eins(l.filter(q => q.a === 'schicht_zugewiesen').map(ma)).length, da = eins(z('da').map(q => q.wer)).length;
    return { ab, zu, raus, rein, da, t: [ab ? zahl(ab, 'Absage', 'Absagen') : '', zu ? zahl(zu, 'Zusage', 'Zusagen') : '', raus ? zahl(raus, 'Person', 'Personen') + ' aus Schichten genommen' : '', rein ? `${rein} neu eingeteilt` : '', da ? `${da} vor Ort eingecheckt` : ''].filter(Boolean) };
  }
  const HEUTE = () => VORAUSK.tagD(KERN.tagVon(ZUSATZ.kern.jetzt)), GESTERN = () => VORAUSK.tagD(plusT(KERN.tagVon(ZUSATZ.kern.jetzt), -1)), tagW = t => (t === HEUTE() ? 'Heute' : t === GESTERN() ? 'Gestern' : t);
  const zeile = (g, mitTag) => { const an = g.l.some(q => q.i === S.vf), auf = an && S.vz === g.i && g.l.length > 1; return `<button class="vc${an ? ' an' : ''}" style="--t:${C[g.c]}" data-do="vgr:${g.i}"${g.l.length > 1 ? ` aria-expanded="${auf}"` : ''}><time>${g.z}</time><i class="pkt"></i><span>${g.t}${g.x || mitTag ? `<small>${[mitTag ? tagW(g.tag) : '', g.x].filter(Boolean).join(' · ')}</small>` : ''}</span>${ico('next')}</button>${auf ? `<div class="vcd">${g.l.slice(-40).map(q => `<button class="${q.i === S.vf ? 'an' : ''}" data-do="fakt:${q.i}"><time>${q.z}</time><span>${VORAUSK.fkt(q.l)}${q.wer ? `<small>${q.wer}</small>` : ''}</span></button>`).join('')}${g.l.length > 40 ? `<p class="kleinp">Die letzten 40 von ${g.l.length}.</p>` : ''}</div>` : ''}`; };
  const vonTag = i => FAKT.filter(q => q.tag === TAGL[i].t), tag24 = () => FAKT.filter(q => EVT[q.i][0] > EVT[NF - 1][0] - 86400);
  function kopf() { const e = FAKT[S.live ? S.live.i : S.vf] || FAKT[NF - 1], i = TAGL.findIndex(q => q.t === e.tag), k = NE && i >= 0 ? kurz(vonTag(i)) : { ab: 0, zu: 0, raus: 0, rein: 0 }; return { werte: [['Tag', e.tag || '', C.blau], ['Zugesagt', k.zu, C.mint], ['Abgesagt', k.ab, k.ab ? C.rot : C.ink], ['Umgeteilt', Math.max(k.raus, k.rein), C.gelb]], meldung: e.leer ? e.l : `${e.tag} ${e.z} · ${eintrag(e)}`, farbe: C[e.c] }; }
  /** ein einzelner Eintrag als Satz */
  const eintrag = q => { const k = WAS[q.a]; return satz({ k: k || BKEY(q.a), b: q.b, l: [q] })[0]; };
  return { gruppen, kurz, zeile, vonTag, tag24, kopf, eintrag, tagW };
})();
function pVerlauf() {
  const V = VERLAUFK, tabs = `<div class="vkt vkt2" role="tablist">${[[0, 'Was ist passiert?'], [2, 'Was die App gelernt hat']].map(([i, n]) => `<button role="tab" aria-selected="${(S.verl === 2) === (i === 2)}" class="${(S.verl === 2) === (i === 2) ? 'an' : ''}" data-do="verl:${i}">${n}</button>`).join('')}</div>`;
  if (S.verl === 2) return GED.tafel(tabs);   /* Gelernt: Überblick, Entscheidungen, Antworten, Vorhersage (gelernt.js) */
  if (!NE) return teil(chip('Aufgezeichnet', C.blau) + `<h2>Was ist passiert?</h2><p>${FAKT[0].l}</p>` + tabs) + `<div class="tun">${kn('modus:0', 'Zurück zu Jetzt', 'live')}</div>`;
  const wahl = `<div class="vtage" role="group" aria-label="Tag wählen">${TAGL.map((q, i) => `<button class="${!S.verl && i === S.tag ? 'an' : ''}" data-do="tag:${i}">${V.tagW(q.t)}</button>`).reverse().join('')}<button class="${S.verl === 1 ? 'an' : ''}" data-do="verl:1">Letzte 24 Std.</button><!--davor--></div>`;
  let d = S.verl === 1 ? V.tag24() : V.vonTag(S.tag), g = V.gruppen(d), wann = S.verl === 1 ? 'In den letzten 24 Stunden' : V.tagW(TAGL[S.tag].t).replace(/^(\w\w \d\d\.\d\d\.)$/, 'Am $1'), vor = '';
  /* An einem Tag, der gerade erst anfängt, steht darunter der letzte Tag, an dem sich etwas geändert hat */
  if (!g.bau.length && !S.verl) { let i = S.tag - 1; while (i >= 0 && !V.gruppen(V.vonTag(i)).bau.length) i--; if (i >= 0) { const g2 = V.gruppen(V.vonTag(i)), k2 = V.kurz(V.vonTag(i)); vor = teil(`<h3>Zuletzt: ${V.tagW(TAGL[i].t)}</h3>${k2.t.length ? `<p class="kleinp">${k2.t.join(', ')}.</p>` : ''}<div class="vchron">${g2.bau.map(q => V.zeile(q)).join('')}</div>`, 'eng'); } }
  const k = V.kurz(d), v = FAKT[S.vf], satz = g.bau.length ? `${wann}: ${k.t.length ? k.t.join(', ') : zahl(g.bau.length, 'Änderung', 'Änderungen')}.` : `${wann} hat sich ${/^Heute/.test(wann) ? `bis ${UM} Uhr ` : ''}auf den Baustellen nichts geändert.`;
  const buero = g.buero.length ? `<button class="vbuero" data-do="vbuero" aria-expanded="${!!S.vzb}"><span>Büro und App: ${zahl(g.buero.reduce((n, q) => n + q.l.length, 0), 'Eintrag', 'Einträge')}</span>${ico(S.vzb ? 'close' : 'next')}</button>${S.vzb ? `<div class="vchron">${g.buero.map(q => V.zeile(q, S.verl === 1)).join('')}</div>` : ''}` : '';
  return teil(chip('Aufgezeichnet', C.blau) + `<h2>Was ist passiert?</h2><p>${satz}</p>` + tabs + wahl + '<!--besuch-->')
    + (g.bau.length ? teil(`<h3>Auf den Baustellen</h3><p class="kleinp">Tippe eine Zeile an: Die Stadt zeigt, was da passiert ist.</p><div class="vchron">${g.bau.map(q => V.zeile(q, S.verl === 1)).join('')}</div>`, 'eng') : vor) + teil(buero, 'eng fuell')
    + `<div class="tun">${v.d >= 0 && d.includes(v) ? kn('dingX:' + v.d, 'Diese Schicht ansehen', 'arrow', 'neben') : ''}${kn('modus:0', 'Zurück zu Jetzt', 'live')}</div>`;
}
