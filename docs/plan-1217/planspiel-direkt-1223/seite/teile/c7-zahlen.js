/* ---------- Jede Zahl führt zu genau dem, was sie zählt (Audit 23.12., Seite 5) ----------
   Wer „Träger ohne Recht: 11“ antippte, stand in einem Gebäude mit 1.546 Sachen. Jetzt öffnet jede Zahl ihre eigene Liste:
   genauso viele Zeilen wie die Zahl, das Dringende zuerst, darunter „Alle zeigen“ mit der Zahl des ganzen Gebäudes.
   Eine Regel: Gibt es zu einer Zahl einen Fall, dann gelten seine Zahl und seine Liste überall, auf der Kachel, in den Mitteilungen und am Fall.
   Die Liste eines Falls kommt aus der App (f.f.li). Fehlt sie (ältere Daten), gilt eine andere Liste nur, wenn sie genauso lang ist wie die Zahl ; sonst steht da, dass die Einträge fehlen. */
const ZAHLEN = (() => {
  const L = x => (Array.isArray(x) ? x : []), RANG = { x: 0, w: 1, b: 2, s: 3, ok: 4 }, PAG = 60, tsd = n => n.toLocaleString('de-DE'), rund1 = v => Math.round(v * 10) / 10;
  const ausDing = d => { const o = OBJ[d]; return { t: o.n, u: o.k || o.u || '', z: o.z, d, s: o.s }; }, summeStd = l => rund1(l.reduce((n, d) => n + (OBJ[d].s || 0), 0));
  /* Sorten, deren Titel mit ihrer Zahl beginnt ; die anderen zählen ihre Liste */
  const MITZAHL = /^(zusage|ln-fehlt|ln-pruefen|planaenderung|tankbeleg|tankanfrage|aufgabe|dokument|traeger|feierabend|rechnung)$/;
  const RAUM = { tankbeleg: ['kraftstoff', /^Tankbeleg fehlt/], tankanfrage: ['kraftstoff', /^Angefragt/], 'ln-fehlt': ['berichte', /^Nachweis einholen/], zusage: ['einsatzleitung', /^Bestätigung/], nachweis: ['verwaltung', /^Klärung/] };
  /* Sorte → [ein Ding, viele Dinge, Titel des Fensters, Gebäude mit allem, Überschrift am Fall, eigener Satz] */
  const SO = {
    traeger: ['Aufgabe', 'Aufgaben', n => (n === 1 ? '1 Aufgabe, deren Träger kein Recht hat' : `${n} Aufgaben, deren Träger kein Recht hat`), 'administrator', 'Wem ein Recht fehlt', 'Der Träger ist für den Schritt zuständig, sein Konto öffnet den Bildschirm dafür aber nicht. Das Recht gibt der Administrator.'],
    aufgabe: ['Aufgabe', 'Aufgaben', n => (n === 1 ? '1 Aufgabe ist überfällig' : `${n} Aufgaben sind überfällig`), 'teamleiter', 'Was überfällig ist'],
    rechnung: ['Woche', 'Wochen', n => (n === 1 ? 'Für 1 Baustellen-Woche fehlt die Rechnung' : `Für ${n} Baustellen-Wochen fehlt die Rechnung`), 'finanzen', 'Welche Rechnung fehlt'],
    nachweis: ['Nachweis', 'Nachweise', n => (n === 1 ? '1 Nachweis ist abgelaufen oder ungültig' : `${n} Nachweise sind abgelaufen oder ungültig`), 'verwaltung', 'Welcher Nachweis nicht mehr gilt'],
    pflicht: ['Nachweis', 'Nachweise', n => (n === 1 ? '1 Nachweis fehlt vor dem Einsatz' : `${n} Nachweise fehlen vor dem Einsatz`), 'verwaltung', 'Welcher Nachweis fehlt'],
    'ln-fehlt': ['Schicht', 'Schichten', n => (n === 1 ? '1 Leistungsnachweis fehlt' : `${n} Leistungsnachweise fehlen`) + ', KW ' + KWH, 'berichte', 'Welcher Nachweis fehlt'],
    'ln-pruefen': ['Nachweis', 'Nachweise', n => (n === 1 ? '1 Leistungsnachweis wartet auf die Prüfung' : `${n} Leistungsnachweise warten auf die Prüfung`), 'berichte', 'Was zu prüfen ist'],
    tankbeleg: ['Beleg', 'Belege', n => (n === 1 ? '1 Tankbeleg fehlt' : `${n} Tankbelege fehlen`), 'kraftstoff', 'Welcher Beleg fehlt'],
    tankanfrage: ['Anfrage', 'Anfragen', n => (n === 1 ? '1 Tankanfrage wartet auf eine Entscheidung' : `${n} Tankanfragen warten auf eine Entscheidung`), 'kraftstoff', 'Welche Anfrage wartet'],
    stunden: ['Funktion', 'Funktionen', n => (n === 1 ? '1 Funktion mit Stunden, aber ohne Auftrag' : `${n} Funktionen mit Stunden, aber ohne Auftrag`), 'projekte', 'Was im Auftrag fehlt'],
    unterkunft: ['Person', 'Personen', n => (n === 1 ? '1 Person braucht ein Bett' : `${n} Personen brauchen ein Bett`) + ', KW ' + KWH, 'unterkunft', 'Wer ein Bett braucht'],
    zusage: ['Schicht', 'Schichten', n => (n === 1 ? '1 Schicht ohne Zusage' : `${n} Schichten ohne Zusage`) + ', KW ' + KWH, 'einsatzleitung', 'Welche Zusage fehlt'],
    dokument: ['Dokument', 'Dokumente', n => (n === 1 ? '1 Auffälligkeit in den Dokumenten' : `${n} Auffälligkeiten in den Dokumenten`), 'verwaltung', 'Was auffällt'],
    feierabend: ['Schicht', 'Schichten', n => (n === 1 ? '1 Schicht ohne Feierabend' : `${n} Schichten ohne Feierabend`), 'einsatzleitung', 'Wo das Ende fehlt'],
    planaenderung: ['Änderung', 'Änderungen', n => (n === 1 ? '1 Planänderung ist nicht geprüft' : `${n} Planänderungen sind nicht geprüft`) + ', KW ' + KWH, 'wochenplan', 'Was sich geändert hat'],
    antrag: ['Antrag', 'Anträge', n => (n === 1 ? '1 Abwesenheit wartet auf eine Antwort' : `${n} Abwesenheiten warten auf eine Antwort`), 'antraege', 'Was auf Antwort wartet'],
    material: ['Sache', 'Sachen', n => (n === 1 ? '1 Sache ist nicht bereit' : `${n} Sachen sind nicht bereit`), 'material', 'Was nicht bereit ist'],
  };
  const titelZahl = f => (MITZAHL.test(KLAR.sorte(f)) ? +((/\d+/.exec(f.f.ti || '') || [0])[0]) || null : null);
  /** Die Zeilen hinter einem Fall: genau so viele, wie er zählt ; null = in dieser Lesung nicht dabei */
  function ausFall(f) {
    const li = L(f.f.li); if (li.length) return li.map(q => ({ t: q[0], u: KLAR.fkt(q[1]), z: q[2], d: q[3] >= 0 && OBJ[q[3]] ? q[3] : -1 }));
    const so = KLAR.sorte(f), n = titelZahl(f) ?? (/^(unterkunft|nachweis|pflicht)$/.test(so) ? L(f.f.lt).length || null : null), ob = [...new Set(L(f.f.ob))].filter(d => OBJ[d]); if (n == null) return null; if (MITZAHL.test(so) && ob.length === n) return ob.map(ausDing);
    const lt = L(f.f.lt).filter(q => q[0]); if (lt.length === n) return lt.map(q => ({ t: q[0], u: KLAR.fkt(q[1]), z: 'w', d: -1, p: q[3] }));
    const r = RAUM[so] && HAUS[RAUM[so][0]].r.find(q => RAUM[so][1].test(q[0])); return r && r[3].length === n ? r[3].map(ausDing) : null;
  }
  const fallVon = so => FALL.find(f => KLAR.sorte(f) === so) || null, anzahl = f => { const l = ausFall(f); return l ? l.length : titelZahl(f); };
  /* ---------- Gebäude: alles darin, jede Sache einmal (stau.js). k = eine Klasse: steht, wartet, termin, meldung, hinweis ; oder ein Zustand: x, w ---------- */
  const imHaus = (h, k) => (!k ? STAU.alle(h) : STAU.KL[k] ? STAU.haus(h).kl[k] : STAU.alle(h).filter(d => OBJ[d].z === k));
  const raum = (h, rx) => { const i = HAUS[h] ? HAUS[h].r.findIndex(r => (rx instanceof RegExp ? rx.test(r[0]) : false)) : -1; return i; };
  /* ---------- Das Fenster ---------- */
  let Z = null;
  const zeileV = q => `<button class="zeile folge zz zviele" data-do="zahlD:${encodeURIComponent(q.k).replace(/'/g, '%27')}" aria-expanded="${q.auf}" style="--t:${TC[q.z] || C.soft}">${sym(q.i || 'doc', TC[q.z] || C.soft)}<strong>${q.t}${q.u ? `<small>${KLAR.kurzJahr(q.u)}</small>` : ''}</strong><span class="st"><b class="staumal">${q.viele}</b>${ico('next')}</span></button>`;
  const zeile = q => q.viele ? zeileV(q) : `<button class="zeile folge zz${q.in ? ' zin' : ''}" ${q.b != null ? `data-do="haus:bs.${q.b}"` : q.d >= 0 ? `data-do="dingX:${q.d}"` : q.p >= 0 ? `data-do="haus:ma.${q.p}"` : q.do ? `data-do="${q.do}"` : 'disabled'} style="--t:${TC[q.z] || C.soft}">${sym(q.i || (q.d >= 0 ? DI[OBJ[q.d].a] || 'doc' : q.p >= 0 ? 'user' : q.b != null ? 'site' : 'warn'), TC[q.z] || C.soft)}<strong${DOS.an ? ` title="${String(q.t).replace(/<[^>]*>/g, '').replace(/"/g, '&quot;')}"` : ''}>${q.t}${q.u ? `<small>${KLAR.kurzJahr(q.u)}</small>` : ''}</strong><span class="st">${q.r || ''}${q.b != null || q.d >= 0 || q.p >= 0 || q.do ? ico('next') : ''}</span></button>`;
  function zeigen(neu) {
    if (neu) { Z = { ...neu, s: 0 }; if (Z.l) Z.l = Z.l.map((q, i) => [q, i]).sort((a, b) => (Z.fest ? 0 : (RANG[a[0].z] ?? 5) - (RANG[b[0].z] ?? 5)) || a[1] - b[1]).map(q => q[0]); }
    const l = Z.l, n = l ? l.length : Z.zahl || 0, s = Math.min(Z.s, Math.max(0, Math.ceil(n / PAG) - 1)), teilL = l ? l.slice(s * PAG, (s + 1) * PAG) : [], kopfG = i => { const q = teilL[i], g = Z.gr && Z.gr[q.g]; if (!g || (i && teilL[i - 1].g === q.g)) return ''; const mitten = !i && s && l[s * PAG - 1].g === q.g; return `<div class="staugr" data-n="${g.n}"${mitten ? ' data-weiter="1"' : ''}><h3 class="grp">${g.name} <small>${mitten ? 'weiter' : tsd(g.n)}</small></h3>${mitten ? '' : `<p class="kleinp">${g.hilft}${g.wer ? ` <b>Dran: ${g.wer}.</b>` : ''}</p>`}</div>`; }, alle = Z.alle ? imHaus(Z.alle).length : 0, mehr = l && alle > n;
    const blatt = l && n > PAG ? `<div class="blaett mitte"><button data-do="zahlS:-1" ${s ? '' : 'disabled'} aria-label="Zurück">${ico('prev')}</button>${DOS.an ? `Seite ${s + 1} von ${Math.ceil(n / PAG)}` : `${s * PAG + 1} bis ${Math.min(n, (s + 1) * PAG)} von ${tsd(n)}`}<button data-do="zahlS:1" ${(s + 1) * PAG < n ? '' : 'disabled'} aria-label="Weiter">${ico('next')}</button></div>` : '';
    const kn2 = [Z.knopf || (Z.fall ? kn('fallId:' + Z.fall, 'Zum Fall', 'next') : ''), mehr ? kn('zahlAlle', `Alle zeigen (${tsd(alle)})`, 'city', 'neben') : Z.alle && HAUS[Z.alle] ? kn('zahlAlle', 'Gebäude ansehen', 'city', 'neben') : '', Z.zusatz || ''].filter(Boolean);
    const lt = n && l ? `<div class="liste zliste" data-n="${n}">${teilL.map((q, i) => kopfG(i) + (Z.lu ? LOESEN.zeile(Z.lu, q.d, zeile(q), Z.ll) : zeile(q))).join('')}</div>${blatt}` : '';
    if (DOS.an) return ruhig(l, n, lt, mehr || (Z.alle && HAUS[Z.alle]));
    fenster(Z.titel, `<p class="zsatz">${Z.satz || ''}</p>${Z.baum ? Z.baum(lt) : l ? (Z.vor || '') + lt : `<p class="hinw">${ico('info')}Die einzelnen Einträge sind in dieser Lesung nicht dabei. Die Zahl kommt aus der App.</p>`}<div class="paar zpaar" style="margin-top:14px">${(Z.knoepfe || kn2).join('') || kn('zu', 'Schließen', 'check')}</div>`);
  }
  /* ---------- Dasselbe Fenster in Ruhe (Chef, 25.12.2026, ULTRA-PREMIUM-1225.md ④ ; Schalter zwilling:dossier_1225) ----------
     Ein Titel in einer Zeile mit EINER Zahl, ein Satz, ein voller Knopf, dann die Zeilen. Wer dran ist, steht im Satz und nicht noch einmal an jeder Zeile. Der Stand steht oben in der Leiste. Wege aus dem Fenster sind Worte, keine Knöpfe. */
  const ruhig = (l, n, lt, haus) => {
    const satz = String(Z.satz || '').replace(/^Stand \d\d:\d\d Uhr\.? ?/, '').trim(), wege = Z.wege || [Z.fall ? kn('fallId:' + Z.fall, 'Zum Fall', 'next', 'neben') : '', Z.knopf || '', haus && S.haus !== Z.alle ? kn('zahlAlle', 'Gebäude ansehen', 'next', 'neben') : ''].filter(Boolean);
    fenster(Z.titel, `<div class="zf"${Z.kurz ? ` title="${Z.kurz}"` : ''}>${satz ? `<p class="zsatz">${satz}</p>` : ''}${Z.baum ? Z.baum(lt) : l ? (Z.vor || '') + lt : '<p class="kleinp">Die einzelnen Einträge sind in dieser Lesung nicht dabei.</p>'}</div>${wege.length ? `<div class="paar zpaar zwege">${wege.join('')}</div>` : ''}`);
  };
  /* Zeilen, die dasselbe sagen, stehen einmal da, mit ihrer Zahl ; ein Tipp zeigt sie einzeln, jede mit ihrem eigenen Knopf. Nichts verschwindet. */
  const EINZELN = new Set();
  const gleich = l => { const m = new Map(); l.forEach(q => { const k = q.t + '|' + q.u; if (!m.has(k)) m.set(k, []); m.get(k).push(q); }); return [...m].flatMap(([k, g]) => { if (g.length === 1) return g; const auf = EINZELN.has(k), kopf = { t: g[0].t, u: g[0].u, z: g[0].z, d: -1, k, auf, viele: g.length, i: g[0].i || (g[0].d >= 0 ? DI[OBJ[g[0].d].a] : '') }; return auf ? [kopf, ...g.map(q => ({ ...q, in: 1 }))] : [kopf]; }); };
  ACT.zahlD = (n, v, w, s) => { if (!Z || !Z.uh) return; const k = decodeURIComponent(s.slice(6)), f = $('fenster'), y = f.scrollTop, r = Z.ruf, z = Z.s; EINZELN[EINZELN.has(k) ? 'delete' : 'add'](k); ursachen(Z.uh, Z.uk, Z.uo); Z.ruf = r; if (z) { Z.s = z; zeigen(); } f.scrollTop = y; const e = f.querySelector(`[data-do="${s}"]`); if (e) e.focus({ preventScroll: true }); };
  const stand = () => `Stand ${UM} Uhr`;
  /* „Jetzt lösen“ an der Liste eines Falls: dieselben Knöpfe wie im Gebäude (loesen.js) */
  const loest = (f, l) => { const u = LOESEN.sorte(KLAR.sorte(f)), ll = L(l).map(q => q.d).filter(d => d >= 0); return u ? { vor: LOESEN.zone(u, ll, f), lu: u, ll } : {}; };
  /* „Das brennt“, ein Fall ist offen: dieselben Knöpfe gleich am Fall (ZWILLING-SMART-4). Es geht um seine Liste ; hat er keine, um das eine Ding, das seine Karte nennt, sonst um den Fall selbst. Kennt die App keine Ursache für die Sorte, gilt die der ersten offenen Sache */
  const loesFall = f => { const l = L(ausFall(f)).map(q => q.d).filter(d => d >= 0), k = KLAR.karte(f)[2], ob = [...new Set(L(f.f.ob))].filter(d => OBJ[d]), D = l.length ? l : k >= 0 ? [k] : ob, s = D.map(d => STAU.von(d)).find(Boolean), u = LOESEN.sorte(KLAR.sorte(f)) || (s && s.u) || ''; return u ? LOESEN.zone(u, D, f) : ''; };
  function fallListe(f) { const so = SO[KLAR.sorte(f)], l = ausFall(f), n = l ? l.length : titelZahl(f); if (!so || !n) return act('fallId:' + f.id); return zeigen({ titel: so[2](n), satz: `${stand()}. ${so[5] || KLAR.satz(f)}`, l, fall: f.id, alle: so[3], ...loest(f, l) }); }
  /* ---------- Kacheln der Profile: Name → woher Zahl und Liste kommen ---------- */
  const BR = { 'Ohne Auto oder Fahrer': ['fahrzeug', 'Schicht wartet auf Auto oder Fahrer', 'Schichten warten auf Auto oder Fahrer'], 'Ohne Material': ['material', 'Schicht wartet auf Material', 'Schichten warten auf Material'], 'Ohne geklärte Fahrt': ['fahrt', 'Schicht ohne geklärte Fahrt', 'Schichten ohne geklärte Fahrt'], 'Ohne Einweisung': ['einweisung', 'Schicht ohne eingetragene Einweisung', 'Schichten ohne eingetragene Einweisung'] };
  const VONFALL = { 'Träger ohne Recht': 'traeger', 'Aufgaben überfällig': 'aufgabe', 'Rechnung fehlt': 'rechnung', 'Ohne gültigen Nachweis': 'nachweis', 'LN fehlt': 'ln-fehlt', 'LN zu prüfen': 'ln-pruefen', 'Tankbeleg fehlt': 'tankbeleg', 'Tankanfragen offen': 'tankanfrage', 'Stunden ohne Auftrag': 'stunden', 'Bett gebraucht': 'unterkunft' };
  const VONRAUM = { 'Ohne Fahrt': ['fahrgemeinschaft', /^Ohne Fahrt/, 0, 'Schicht ohne Fahrt', 'Schichten ohne Fahrt'], 'Noch offen im Lager': ['material', 0 /* alle Räume: im Raum „Im Lager bereit“ ist nie etwas offen, dort stand darum immer 0 */, 1, 'Sache ist im Lager noch offen', 'Sachen sind im Lager noch offen'], 'Bett eingetragen, heute': ['unterkunft', /^Bewohnt/, 0, 'Person hat heute ein Bett', 'Personen haben heute ein Bett'], 'Heute vor Ort': ['sakra', /^Heute vor Ort/, 0, 'Person mit Sakra ist heute vor Ort', 'Personen mit Sakra sind heute vor Ort'], 'Nachweis fehlt': ['sakra', /^Nachweis einholen/, 0, 'Schicht ohne Nachweis', 'Schichten ohne Nachweis'], 'Ohne Sakra': ['sakra', /^Sakra bestimmen/, 0, 'Schicht ohne Sakra', 'Schichten ohne Sakra'] };
  const BAHN = { 'Geplant seit Montag': [1, 1], 'Zugesagt seit Montag': [2, 1], 'Beauftragt seit Montag': [0, 1], 'Berechnet seit Montag': [6, 1], 'Noch nicht fertig': [-1, 3], 'Noch nicht bestätigt': [2, 2] };
  const raumDinge = q => { if (!q[1]) return HAUS[q[0]] ? [...new Set(HAUS[q[0]].r.flatMap(r => r[3]))].filter(d => OBJ[d].z !== 'ok') : null; const i = raum(q[0], q[1]); return i < 0 ? null : HAUS[q[0]].r[i][3].filter(d => !q[2] || OBJ[d].z !== 'ok'); };
  /** Welche Schichten eine Brücke anhält ; ist zu keiner Schicht etwas eingetragen, sind es alle, und genau das steht da */
  /* Nur Schichten, die noch laufen oder kommen: Was vorbei ist, kann niemand mehr retten, und „Geht es auf?“ zählt es auch nicht (23.12.2026: „1 Schicht, 0 Std.“ neben „Ja, jede Schicht ist machbar“) */
  let ENDE = null; const vorbei = d => { ENDE = ENDE || new Map((e => Object.entries((ZUSATZ.kern || {}).eo || {}).map(([id, d]) => [d, (e.get(id) || {}).segment]))(new Map(((((ZUSATZ.kern || {}).welt || {}).engagements) || []).map(x => [x.engagementId, x])))); const s = ENDE.get(d), t = /(\d\d)\.(\d\d)\.(\d{4})/.exec(OBJ[d].u || ''); return s ? s.bis <= ZUSATZ.kern.jetzt : !!t && `${t[3]}-${t[2]}-${t[1]}` < ((ZUSATZ.kern || {}).heute || ''); };
  const brueckeVon = k => { const r = DATEN.bruecke[k] && DATEN.bruecke[k].r; if (!r) return null; const leer = !r[1].length && !r[2].length && r[0].length > 0, noch = l => l.filter(d => !vorbei(d)); return { l: noch(leer ? r[0] : r[1]), leer, rest: noch(r[0]).length }; };
  /** Eine Kachel [Name, Wert, Farbe, Zusatz, Befehl] bekommt die Zahl ihrer Liste und den Befehl, der sie öffnet */
  function kachel(q, p) {
    const [n, v, c, e, d] = q; if (d) return q; const name = /^Bett gebraucht/.test(n) ? 'Bett gebraucht' : n;
    if (VONFALL[name]) { const f = fallVon(VONFALL[name]), k = f && anzahl(f); if (!k) return [n, v, c, e, 'zahl:nur:' + name]; const so = SO[VONFALL[name]]; return [n, zahl(k, so[0], so[1]), c, e, 'zahl:f:' + f.id]; }
    if (VONRAUM[n]) { const l = raumDinge(VONRAUM[n]); return l ? [n, v.replace(/^[\d.]+/, tsd(l.length)).replace(/^1 (Sache|Schicht|Person|Beleg|Anfrage)e?n$/, '1 $1'), c, e, 'zahl:r:' + n] : q; }
    if (BR[n]) { const b = brueckeVon(BR[n][0]); return b ? [n, zahl(b.l.length, 'Schicht', 'Schichten'), b.l.length && !b.leer ? C.gelb : C.ink, b.leer ? 'nichts eingetragen' : b.l.length ? (summeStd(b.l) ? komma(summeStd(b.l)) + ' Std.' : 'Stunden nicht eingetragen') + ', ab jetzt in KW ' + KWH : 'ab jetzt in KW ' + KWH, 'zahl:b:' + n] : q; }
    if (BAHN[n]) return [n, v, c, e, 'zahl:w:' + n]; if (n === 'Mitarbeiter') return [n, tsd(imHaus('mitarbeiter').length), c, e, 'zahl:h:mitarbeiter'];
    return [n, v, c, e, p === 'lo' ? 'zahl:lohn' : 'zahl:nur:' + n];
  }
  /* ---------- Befehle ---------- */
  const auf = {
    f: id => { const f = FALLE(id); return f ? fallListe(f) : undefined; },
    r: n => { const q = VONRAUM[n], l = raumDinge(q) || []; return zeigen({ titel: zahl(l.length, q[3], q[4]).replace(/^\d+/, tsd(l.length)), satz: stand() + '.', l: l.map(ausDing), alle: q[0] }); },
    /* zwei Zahlen im Menü links: der Raum im Gebäude */
    m: h => { const i = { kraftstoff: 0, berichte: 3 }[h], f = fallVon({ kraftstoff: 'tankanfrage', berichte: 'ln-fehlt' }[h]); $('rahmen').classList.remove('menue'); return f && anzahl(f) === HAUS[h].r[i][3].length ? fallListe(f) : zeigen({ titel: `${HAUS[h].r[i][0]}: ${zahl(HAUS[h].r[i][3].length, 'Eintrag', 'Einträge')}`, satz: stand() + '.', l: HAUS[h].r[i][3].map(ausDing), alle: h }); },
    b: n => { const q = BR[n], b = brueckeVon(q[0]), t = BRK[q[0]] || []; return zeigen({ titel: zahl(b.l.length, q[1], q[2]) + ', ab jetzt in KW ' + KWH, satz: b.leer ? `${t[1] || ''} Für keine Schicht dieser Woche ist dazu etwas eingetragen.` : `${t[1] || ''} ${b.l.length ? summeStd(b.l) ? `Zusammen ${komma(summeStd(b.l))} Std.` : 'Ihre Stunden sind nicht eingetragen.' : 'Keine Schicht wartet darauf.'}${b.rest ? ` Bei ${zahl(b.rest, 'weiteren Schicht', 'weiteren Schichten')} ist nichts eingetragen.` : ''}`, l: b.l.map(d => ({ ...ausDing(d), u: grundVon(d, q[0]) || OBJ[d].k || OBJ[d].u, z: b.leer ? 's' : OBJ[d].z, r: OBJ[d].s ? komma(OBJ[d].s) + ' Std.' : '' })), alle: 'bed.' + q[0] }); },
    h: (h, k) => { if (!HAUS[h]) return; if (k) return ursachen(h, k); const l = imHaus(h); return zeigen({ titel: h === 'mitarbeiter' ? zahl(l.length, 'Person', 'Personen') : `${HAUS[h].n}: ${zahl(l.length, 'Eintrag', 'Einträge')}`, satz: stand() + '.', l: l.map(ausDing), alle: h }); },
    u: (h, k) => (HAUS[h] ? ursachen(h, k) : undefined),
    /* Baustellen dieser Woche, danach alle */
    bs: alle => { const l = (alle ? BS.map((b, i) => i) : AKTIV).map(i => ({ t: BS[i].n, u: BS[i].j ? `${DOS.an ? '' : `KW ${KWH}: `}${zahl(BS[i].sch, 'Schicht', 'Schichten')}, ${std(BS[i].std)}` : 'diese Woche keine Schicht', z: BS[i].j ? BS[i].z : 's', d: -1, b: i, i: 'site' })); return zeigen({ titel: alle ? `Alle ${zahl(l.length, 'Baustelle', 'Baustellen')}` : `${zahl(l.length, 'Baustelle', 'Baustellen')} ${DOS.an ? '' : 'in dieser Woche'}, KW ${KWH}`.replace(' ,', ','), satz: stand() + '.', l, knopf: alle ? kn('zahl:bs', `Nur diese Woche (${AKTIV.length})`, 'back', 'neben') : BS.length > l.length ? kn('zahl:bs:alle', `Alle zeigen (${tsd(BS.length)})`, 'site', 'neben') : '', zusatz: kn('zu', 'Schließen', 'check') }); },
    /* „Bestätigt, KW 52: 741,5 von 1.155,6 Std.“: ganz zugesagte Schichten und der Teil der anderen, der schon zugesagt ist */
    w52: () => {
      const wo = RE.sh.wo, be = wo.bestaetigt === undefined ? g3erl[2] : wo.bestaetigt, r = DATEN.bahn[2], ganz = summeStd(r[2]), rest = [...r[0], ...r[1]], mehr = be == null ? null : rund1(be - ganz); if (be == null || mehr < 0) return marke('Bestätigt', [2, 1]);
      const z = (t, u, h, i, c) => ({ t, u, z: c, d: -1, do: `zahlG:3:${i}`, i: 'check', r: komma(h) + ' Std.' });
      return zeigen({ titel: `${komma(be)} von ${komma(wo.stunden)} Std. sind zugesagt, KW ${KWH}`, fest: 1, satz: `${stand()}. Gezählt sind die Stunden jeder Person, die zugesagt hat.`, l: [z(zahl(r[2].length, 'Schicht', 'Schichten') + ': alle haben zugesagt', 'ganze Teams', ganz, 2, 'ok'), ...(rest.length ? [z(zahl(rest.length, 'Schicht', 'Schichten') + ': es fehlt noch eine Zusage', `schon zugesagt; offen sind ${komma(rund1(wo.stunden - be))} Std.`, mehr, r[1].length ? 1 : 0, 'w')] : [])], knopf: kn('zahl:bahnhoefe', 'Der Weg der Stunde', 'route'), zusatz: kn('zu', 'Schließen', 'check', 'neben') });
    },
    /* der Engpass der Woche: dieselbe Zahl im Weg der Stunde, Spalte „Fehlt“ */
    eng: () => { const g = RE.pr.eng, i = +String(g.bahnhof).slice(1) - 1; marke(`Engpass der Woche, ${(RE.sh.b[i] || g).n || g.name}`, [i, 2]); const p = $('fenster').querySelector('.gemeintT'); if (p) p.insertAdjacentHTML('beforeend', ` <button class="mini" data-do="haus:${g.bahnhof}">Bahnhof ${i + 1} ansehen${ico('next')}</button>`); },
    w: n => marke(n, BAHN[n]), bahnhoefe: () => bahnhoefe(),
    lohn: () => { const q = RE.pr.l.lo.z.find(x => /Abweichung/.test(x[0])); return fenster('Lohn: nur die Zahl', `<p>${q ? q[1].replace(/,.*$/, '') + ' Meldungen warten im Lohnbereich. ' : ''}Der Zwilling liest keine Abrechnung. Darum gibt es hier keine Liste.</p><div class="paar" style="margin-top:14px">${kn('haus:lohn', 'Gebäude ansehen', 'city', 'neben')}${kn('zu', 'Schließen', 'check')}</div>`); },
    /* die App nennt hier nur die Zahl: genau das steht da, mit dem Grund und dem Gebäude, in dem man weiterkommt */
    nur: n => { const h = NUR[n] ? NUR[n][1] : (HAUSVON[DEIN()] || ['zwilling'])[0], w = profilWerte(S.profil).find(q => q[0] === n || q[0].startsWith(n)); return zeigen({ titel: w ? `${w[0]}: ${w[1]}` : n, satz: `${stand()}.${NUR[n] ? ' ' + NUR[n][0] : ''}`, l: null, zahl: w ? +((/\d+/.exec(w[1]) || [0])[0]) : 0, alle: h }); },
  };
  const NUR = { 'Nicht einplanbar': ['Ein Nachweis fehlt, ist abgelaufen oder ist nicht geprüft.', 'verwaltung'] };
  const grundVon = (d, k) => { const i = Object.keys(BRK).indexOf(k), b = L(OBJ[d].b)[i]; return b && b[0] ? (OBJ[d].k ? OBJ[d].k.split(' · ')[0] + ': ' : '') + b[0].replace(/^[^:]+: /, '') : ''; };
  /* Stunden: der Weg der Stunde, die gemeinte Zahl ist markiert und steht oben noch einmal */
  function marke(n, [i, j]) {
    bahnhoefe(); const tr = [...$('fenster').querySelectorAll('.tab tbody tr:not(.klein)')], w = (profilWerte(S.profil).find(q => q[0] === n) || [])[1] || '', soll = String(w).replace(/ Std\..*$/, ''), zelle = (a, b) => (tr[a] ? tr[a].cells[b + 1] : null);
    let c = i >= 0 ? zelle(i, j) : null; if (!c || (soll && c.textContent.trim() !== soll)) c = tr.map((r, a) => zelle(a, j)).find(x => x && x.textContent.trim() === soll) || c; if (!c) return;
    c.classList.add('gemeint'); const h = $('fenster').querySelector('.breit'); if (h) h.insertAdjacentHTML('beforebegin', `<p class="gemeintT">${n}: <b>${c.textContent.trim()}${/\d$/.test(c.textContent.trim()) ? ' Std.' : ''}</b>, in der Tabelle umrandet.</p>`); $('fenster').querySelector('.gemeintT').scrollIntoView({ block: 'center' });
  }
  ACT.zahl = (n, v, w, s) => { const t = s.split(':'), vor = Z, o = auf[t[1]] ? auf[t[1]](t[2], t[3]) : undefined; if (Z && Z !== vor) Z.ruf = t.slice(1); return o; };
  /* Neue Daten kommen auch bei offener Liste an (A4, 25.12.2026 ; „die Zahl sinkt, sobald ein Beleg da ist“): Die alte Seite sagt, welche Liste offen war, die neue öffnet dieselbe wieder an derselben Stelle.
     Gibt es nichts mehr aufzuzählen, bleibt das Fenster zu. → der Satz dafür, sonst '' */
  const zuletzt = () => (Z && Z.ruf && $('fenster').open && $('fenster').querySelector('.zsatz,.zf .liste,.zf .staul') ? { ruf: Z.ruf, uh: Z.uh, uo: Z.uo, s: Z.s, y: $('fenster').scrollTop, t: String(Z.name || Z.titel).replace(/<[^>]*>/g, '').replace(/: [\d.]+$/, '') } : null);
  /* Der Druck hat die letzte Sache gelöst, dann kam die neue Lesung: Das Fenster geht nicht zu, solange Ergebnis und „Rückgängig“ frisch sind (SMART-4, 25.12.2026) */
  const nachher = v => { const u = v.ruf[0] === 'u' && /\./.test(v.ruf[2] || '') ? v.ruf[2].split('.')[1] : ''; if (v.ruf[0] !== 'u' && v.ruf[0] !== 'h') return ''; const l = LOESEN.frisch(u); return l.length ? LOESEN.bleibt(l.flatMap(q => q.ids), []) : ''; };
  /* Dieselbe Ursache wartet noch in einem anderen Gebäude (eine Person hat abgesagt, ihre Schicht ist noch offen): Dann stimmt „nichts mehr offen“ nicht, und ein Druck führt hin (JUMEAU-2, 25.12.2026) */
  const nochWo = v => { const u = v.ruf[0] === 'u' && /\./.test(v.ruf[2] || '') ? v.ruf[2].split('.')[1] : ''; if (!u) return null; const art = new Set(LOESEN.frisch(u).flatMap(x => x.ids).map(i => String(i).split(':')[0])), gleich = d => LOESEN.dinge(d).some(x => art.has(x.id.split(':')[0])); /* ein Ziel derselben Ursache ist keine Schicht */ for (const h of new Set([...(HAUSVON[DEIN()] || []), ...Object.keys(HAUS).filter(k => !HAUS[k].modul && !/^(bs|ma|bed)\./.test(k))])) { if (!HAUS[h] || h === v.ruf[1]) continue; let q = null; try { q = STAU.haus(h).u.find(x => x.u === u && x.l.some(gleich)); } catch (e) { /* ein Haus ohne Liste */ } if (q) return [h, q]; } return null; };
  const wiederAuf = v => { const vor = Z; act('zahl:' + v.ruf.join(':')); if (Z === vor || !Z || !$('fenster').open || (Z.l && !Z.l.length)) { zuF();
    const n = nachher(v) || (/^[uh]$/.test(v.ruf[0]) ? LOESEN.verpasst(v.ruf[0] === 'u' && /\./.test(v.ruf[2] || '') ? v.ruf[2].split('.')[1] : '') : ''); if (n) { const w = nochWo(v), q = w && w[1]; fenster(v.ruf[0] === 'u' && /\./.test(v.ruf[2] || '') ? STAU.titel(v.ruf[2].split('.')[1]) : 'Erledigt', `<div class="zf">${n}<p class="stauh" data-leerwort>${w ? `In dieser Liste ist nichts mehr offen, bei ${HAUS[w[0]].n} schon.` : 'Hier ist nichts mehr offen.'}</p><div class="paar">${w ? kn(`zahl:u:${w[0]}:${q.kl}.${q.u}`, `Noch ${tsd(q.l.length)} offen ansehen`, 'next', 'neben') : ''}${kn('zu', 'Schließen', 'check', 'neben')}</div></div>`); return ''; } return `${v.t}: Hier ist nichts mehr offen.`; }
    if (Z.uh && v.uo !== undefined && v.uo !== Z.uo) { const r = Z.ruf; ursachen(Z.uh, Z.uk, v.uo); Z.ruf = r; } if (v.s) { Z.s = v.s; zeigen(); } $('fenster').scrollTop = v.y;
    const f = $('fenster'), n = f.querySelector('.loes.fertig') ? '' : nachher(v), k = n && f.querySelector('.fkopf'); if (k) { k.insertAdjacentHTML('afterend', geh(n)); f.scrollTop = 0; } return ''; };   /* es ist noch anderes offen: was gerade getan wurde, steht trotzdem oben */
  ACT.zahlS = n => { if (!Z) return; Z.s = Math.max(0, Z.s + n); zeigen(); const e = Z.baum && $('fenster').querySelector('.staur.auf'); if (e) e.scrollIntoView({ block: 'start' }); };
  /* eine Ursache auf oder zu: Die Zeile, die du antippst, bleibt genau dort, wo dein Finger ist */
  ACT.zahlU = (n, v, w, s) => { if (!Z || !Z.uh) return; const k = s.slice(s.indexOf(':') + 1), f = $('fenster'), sel = `.staur[data-do="zahlU:${k}"]`, a = f.querySelector(sel), y = a ? a.getBoundingClientRect().top : 0, oben = f.scrollTop; { const r = Z.ruf; ursachen(Z.uh, Z.uk, Z.uo === k ? '' : k); Z.ruf = r; } const e = f.querySelector(sel); f.scrollTop = oben; if (e) { f.scrollTop += e.getBoundingClientRect().top - y; e.focus({ preventScroll: true }); } };
  ACT.zahlAlle = () => { if (!Z || !Z.alle) return; zuF(); return oeffnen(Z.alle); };
  ACT.zahlG = (n, v, w) => { zuF(); return oeffnen('g' + n, +w); };
  /* ---------- Der Fall selbst zeigt die ersten vier, die anderen auf Wunsch ---------- */
  function imFall(f) {
    const so = SO[KLAR.sorte(f)], l = so && ausFall(f); if (!l || l.length < 2) return ''; const v = l.map((q, i) => [q, i]).sort((a, b) => (RANG[a[0].z] ?? 5) - (RANG[b[0].z] ?? 5) || a[1] - b[1]).map(q => q[0]).slice(0, l.length < 6 ? 5 : 4);
    return teil(`<div class="split"><h3>${so[4]}</h3>${l.length > v.length ? `<button class="mini" data-do="zahl:f:${f.id}">Alle ${tsd(l.length)}${ico('next')}</button>` : `<small>${zahl(l.length, so[0], so[1])}</small>`}</div><div class="liste zkurz">${v.map(zeile).join('')}</div>`, 'eng t-leute');
  }
  const leute0 = leuteTeil; leuteTeil = f => leute0(f) || imFall(f);
  const profil0 = profilWerte; profilWerte = p => profil0(p).map(q => kachel(q, p));
  /* Die Leitung: „Bestätigt“ und „Baustellen“ öffnen ihre Liste ; der Administrator sieht dazu, wem ein Recht fehlt (seine eigene Zahl) */
  const werte0 = werte; werte = function () {
    werte0(); const W = $('werte'), jetzt = S.modus === 0 && !S.live;
    if (jetzt && KLAR.leitung(S.profil)) {
      const b = W.querySelector('[data-do="haus:baustelle"]'), g = W.querySelector('[data-do="bahnhoefe"]'); if (b) b.dataset.do = 'zahl:bs'; if (g && /^Bestätigt/.test(g.textContent)) g.dataset.do = 'zahl:w52'; const en = W.querySelector('[data-do^="haus:g"]'); if (en) en.dataset.do = 'zahl:eng';
      const f = S.profil === 'ad' && fallVon('traeger'), k = f && anzahl(f), Zz = $('werkzeug'); if (k && !W.querySelector('[data-t]')) { W.insertAdjacentHTML('beforeend', `<button class="wert" data-t="1" data-do="zahl:f:${f.id}" title="Antippen zeigt, was dahinter steht"><small>Träger ohne Recht</small><b>${tsd(k)}</b> <em>${k === 1 ? 'Aufgabe' : 'Aufgaben'}</em></button>`); if (W.offsetLeft + W.offsetWidth > Zz.offsetLeft - 4 || W.scrollHeight > W.clientHeight + 4) W.lastElementChild.remove(); }
    } else if (!jetzt) W.querySelectorAll('[data-do="bahnhoefe"]').forEach(x => { x.dataset.do = 'zahlT'; });   /* Verlauf, Probe, Vorschau: Die Einzelheiten stehen in der Tafel, nicht im Weg der Stunde */
  };
  ACT.zahlT = () => { const t = $('tafel'); t.scrollTo({ top: 0, behavior: S.ruhig ? 'auto' : 'smooth' }); if (t.getBoundingClientRect().top > innerHeight * .7) t.scrollIntoView({ block: 'start', behavior: S.ruhig ? 'auto' : 'smooth' }); t.classList.remove('schau'); void t.offsetWidth; t.classList.add('schau'); };
  /* Ein Tag der Woche zeigt alle seine Schichten: zuerst die in Gefahr, dann die anderen */
  const tagVon = v => { const [j, m, t] = v.split('-'), de = `${t}.${m}.${j}`, rot = new Set(KLAR.gefahr().filter(q => q.tag === v).map(q => q.d)); return { rot, l: [...new Set(Object.values(ZUSATZ.kern.eo || {}))].filter(d => OBJ[d] && OBJ[d].a === 'schicht' && String(OBJ[d].f || OBJ[d].u || '').includes(de) && !rot.has(d)) }; };
  /* Eine abgelehnte Schicht steht nicht mehr im Plan, muss aber besetzt werden: Sie zählt an ihrem Tag mit („7, davon 2 rot“ waren acht Schichten). */
  const woche0 = KLAR.woche; let WO7 = null; KLAR.woche = () => { const w = woche0(); if (!WO7 || WO7.w !== w) WO7 = { w, l: w.map(q => { const t = tagVon(q.tag); return { ...q, n: Math.max(q.n, t.rot.size + t.l.length) }; }) }; return WO7.l; };
  const gefahr0 = ACT.gefahr; ACT.gefahr = (n, v, w, s) => {
    const r = gefahr0(n, v, w, s); if (!v) return r; const { rot, l: ganz } = tagVon(v), schon = new Set(KLAR.wartet().filter(q => q.tag === v).map(q => q.d)), l = ganz.filter(d => !schon.has(d)); if (!l.length) return r;   /* „Zusage fehlt noch“ steht schon darüber: jede Schicht des Tages einmal */
    const z = d => /^\d\d:\d\d–\d\d:\d\d Uhr/.exec(L(OBJ[d].q)[0] || ''), p = $('fenster').querySelector('.paar'), h = `<h3 class="grp">${schon.size ? 'Die anderen Schichten' : rot.size ? 'Nicht in Gefahr' : 'Alle Schichten'} <small>${l.length}</small></h3><div class="liste">${l.map(d => [d, (z(d) || [''])[0]]).sort((a, b) => (a[1] < b[1] ? -1 : 1)).map(([d, u]) => zeile({ ...ausDing(d), u: [u, KLAR.fnVon(d)].filter(Boolean).join(' · ') || OBJ[d].k, r: OBJ[d].s ? komma(OBJ[d].s) + ' Std.' : '', i: 'site' })).join('')}</div>`;
    if (p) p.insertAdjacentHTML('beforebegin', h); else $('fenster').insertAdjacentHTML('beforeend', h); return r;
  };
  /* Mitteilungen: Gibt es zum Signal einen Fall, steht seine Zahl da und sie öffnet seine Liste */
  function nachGlocke() { $('fenster').querySelectorAll('.pl.zwei button[data-ziel]').forEach(b => { const i = SIO.indexOf(+b.dataset.ziel), f = i >= 0 && FALL.find(x => x.f.sig && x.f.sig === SI.l[i][0] && SO[KLAR.sorte(x)]), k = f && anzahl(f); if (!k) return; delete b.dataset.ziel; b.dataset.do = 'zahl:f:' + f.id; b.querySelector('.nrb').textContent = k; }); }
  const act0 = act; act = s => { const r = act0(s); if (s === 'glocke') nachGlocke(); return r; };
  /* ---------- Nach Ursache: Was steht, warum, bei wem (stau.js). Jede Zahl öffnet genau so viele Zeilen ---------- */
  const zeileU = h => d => { const o = OBJ[d], n = STAU.mal(h, d), g = o.g && o.g.length < 150 ? o.g : o.k || o.u || o.g; return { t: o.n, u: [g, o.u && o.u !== g ? o.u : '', STAU.dran(o), o.f && !(g || '').includes(o.f) ? 'Frist ' + o.f.replace(/^Frist: /, '') : ''].filter(Boolean).map(t => t.replace(/\.$/, '')).join(' · '), z: o.z, d, r: n > 1 ? `<b class="staumal">${tsd(n)} ×</b>` : '' }; };
  /* k = Klasse, Klasse.Ursache oder alle. Eine Ursache: ihre Zeilen. Mehrere: eine Liste der Ursachen, eine davon ist offen (keine Wand aus Knöpfen: PREMIUM.md) */
  function ursachen(h, k, offen) {
    const H = STAU.haus(h), U = STAU.U, l = H.u.filter(q => k === 'alle' || q.kl === k || q.kl + '.' + q.u === k), n = l.reduce((a, q) => a + q.l.length, 0), kl = l.length ? l[0].kl : 'steht', eins = l.length === 1 && k !== 'alle', mehr = l.reduce((a, q) => a + q.m, 0), id = q => q.kl + '.' + q.u, z = zeileU(h);
    const uo = eins ? id(l[0]) : offen === undefined ? (k !== 'alle' && l.length && l[0].l.length <= 12 ? id(l[0]) : '') : offen, da = l.find(q => id(q) === uo), hilft = q => { const w = STAU.wer(q.l, 3, true); return `<p class="kleinp stauh">${U[q.u][2]}${w ? ` <b>Dran: ${w}.</b>` : ''}</p>${LOESEN.zone(q.u, q.l)}`; };
    if (DOS.an) return ursachenR(h, k, H, l, n, kl, eins, uo, da);
    const gleiche = mehr > n ? ` Gleiche stehen in einer Zeile, die Zahl daneben sagt, wie oft: zusammen ${tsd(mehr)} Einträge.` : '';
    const titel = eins ? `${U[l[0].u][0]}: ${tsd(n)}` : k === 'alle' ? `${HAUS[h].n}: ${zahl(n, 'Sache', 'Sachen').replace(/^\d+/, tsd(n))} nach Ursache` : `${HAUS[h].n}: ${STAU.sache(n, kl)}`;
    const baum = lt => `<div class="staul" data-n="${n}">${STAU.KLR.map(c => { const g = l.filter(q => q.kl === c), W = STAU.KL[c], m = g.reduce((a, q) => a + q.l.length, 0); return !g.length ? '' : `<section style="--t:${W[2]}">${k === 'alle' ? `<h3 class="stauk"><i class="pkt"></i><b>${tsd(m)}</b><span>${STAU.klT(c, g.flatMap(q => q.l))}</span></h3>` : ''}${g.map(q => { const an = id(q) === uo; return `<button class="staur${an ? ' auf' : ''}" data-do="zahlU:${id(q)}" aria-expanded="${an}"><span>${U[q.u][0]}${dran(q)}</span><b>${tsd(q.l.length)}</b>${ico('next')}</button>${an ? `<div class="stauo">${hilft(q)}${lt}</div>` : ''}`; }).join('')}</section>`; }).join('')}</div>`;
    const knoepfe = [k !== 'alle' && H.u.length > l.length ? kn(`zahl:u:${h}:alle`, `Alle ${tsd(H.n)} nach Ursache`, 'menu', 'neben') : '', S.haus === h ? kn('zu', 'Schließen', 'check') : kn('zahlAlle', 'Gebäude ansehen', 'city', 'neben')].filter(Boolean);
    return zeigen({ titel, satz: `${eins ? HAUS[h].n + '. ' : ''}${stand()}. ${k === 'alle' ? 'Jede Sache steht einmal da, unter ihrer Ursache.' : STAU.KL[kl][3]}${gleiche}`, fest: 1, vor: eins ? hilft(l[0]) : '', baum: eins ? null : baum, l: da ? da.l.map(z) : [], alle: h, knoepfe, uh: h, uk: k, uo, ...(da ? { lu: da.u, ll: da.l } : {}) });
  }
  /* Dieselbe Rechnung, ruhig gesagt: eine Zahl (die Sachen). Wie oft die App eine Sache nennt, steht nur noch an ihrer Zeile. */
  function ursachenR(h, k, H, l, n, kl, eins, uo, da) {
    const id = q => q.kl + '.' + q.u, werS = q => { const w = STAU.wer(q.l, 3, true); return w ? ` Dran: ${w}.` : ''; }, kopf = q => LOESEN.zone(q.u, q.l), ueber = t => `<small class="zueber">${HAUS[h].n}</small>${t}`;
    const zeilen = q => { const d0 = new Set(q.l.map(d => STAU.dran(OBJ[d]))), z = zeileU(h); return gleich(q.l.map(z).map(x => { const m = /^([^\s–]+) – (.+)$/.exec(x.t), n = m ? m[2] : x.t; /* „Abwesenheit – Name“: der Name ist die Sache, die Art steht darunter */ const t = [...(m ? [m[1]] : []), ...String(x.u).split(' · ')].filter((w, j, a) => a.indexOf(w) === j && !(n.length > 3 && w.includes(n)) && !(/^Dran: /.test(w) && n.includes(w.slice(6))) /* der Titel sagt es schon */ && !(/^Frist \d/.test(w) && a.some((v, n) => n !== j && v.includes(w.slice(6, 12)))) /* der Tag steht schon da */ && !(d0.size === 1 && /^(Dran: |Niemand ist genannt)/.test(w))); const fr = t.filter(w => /^Frist /.test(w)); /* was drängt, steht vorn: am Telefon fällt es sonst weg */ return { ...x, t: n, u: [...fr, ...t.filter(w => !fr.includes(w))].join(' · ') }; })); };
    const titel = eins ? ueber(`${STAU.titel(l[0].u)} <em>${tsd(n)}</em>`) : ueber(k === 'alle' ? `${zahl(n, 'Sache', 'Sachen').replace(/^\d+/, tsd(n))} nach Ursache` : STAU.sache(n, kl));
    const baum = lt => `<div class="staul" data-n="${n}">${STAU.KLR.map(c => { const g = l.filter(q => q.kl === c), W = STAU.KL[c], m = g.reduce((a, q) => a + q.l.length, 0); return !g.length ? '' : `<section style="--t:${W[2]}">${k === 'alle' ? `<h3 class="stauk"><b>${tsd(m)}</b><span>${STAU.klT(c, g.flatMap(q => q.l))}</span></h3>` : ''}${g.map(q => { const an = id(q) === uo; return `<button class="staur${an ? ' auf' : ''}" data-do="zahlU:${id(q)}" aria-expanded="${an}" title="${STAU.U[q.u][0]}"><span>${STAU.titel(q.u)}</span><b>${tsd(q.l.length)}</b>${ico('next')}</button>${an ? `<div class="stauo"><p class="stauh">${STAU.U[q.u][2]}${werS(q)}</p>${kopf(q)}${lt}</div>` : ''}`; }).join('')}</section>`; }).join('')}</div>`;
    const wege = [k !== 'alle' && H.u.length > l.length ? kn(`zahl:u:${h}:alle`, 'Alle Ursachen', 'next', 'neben') : '', S.haus === h ? '' : kn('zahlAlle', 'Gebäude ansehen', 'next', 'neben')].filter(Boolean);
    return zeigen({ titel, name: eins ? STAU.titel(l[0].u) : HAUS[h].n, satz: eins ? STAU.U[l[0].u][2] + werS(l[0]) : k === 'alle' ? '' : STAU.KL[kl][3], fest: 1, vor: eins ? kopf(l[0]) : '', baum: eins ? null : baum, l: da ? zeilen(da) : [], alle: h, wege, uh: h, uk: k, uo, ...(da ? { lu: da.u, ll: da.l } : {}) });
  }
  /* Im Gebäude: je Klasse die Zahl und darunter ihre größten Ursachen, mit dem, der dran ist */
  const dran = q => { const w = [STAU.wer(q.l), !DOS.an && q.m > q.l.length ? `zusammen ${STAU.malT(q.m)}` : ''].filter(Boolean).join(' · '); return w ? `<small>${w}</small>` : ''; };
  const hausZeile = h => {
    if (!HAUS[h] || /^(bed\.|ort\.|g\d|netz|kat|lohn)/.test(h)) return ''; const H = STAU.haus(h); if (!H.n) return ''; const U = STAU.U, MAX = 3;
    return `<div class="stau" data-n="${H.n}">${STAU.KLR.filter(k => H.kl[k].length).map(k => { const n = H.kl[k].length, l = H.u.filter(q => q.kl === k), c = STAU.KL[k][2], zeig = l.length > MAX + 1 ? l.slice(0, MAX) : l, rest = l.length - zeig.length;
      return `<section style="--t:${c}"><button class="stauk" data-do="zahl:h:${h}:${k}"><i class="pkt"></i><b>${tsd(n)}</b><span>${STAU.klT(k, H.kl[k])}</span>${ico('next')}</button>${l.length === 1 ? `<p class="stauu ohne"><span>${STAU.titel(l[0].u)}${dran(l[0])}</span></p>` : zeig.map(q => `<button class="stauu" data-do="zahl:u:${h}:${k}.${q.u}"><span>${STAU.titel(q.u)}${dran(q)}</span><b>${tsd(q.l.length)}</b></button>`).join('') + (rest ? `<button class="stauu mehr" data-do="zahl:h:${h}:${k}"><span>${zahl(rest, 'weitere Ursache', 'weitere Ursachen')}</span></button>` : '')}</section>`; }).join('')}${H.u.length > 1 ? kn(`zahl:h:${h}:alle`, `Alle ${tsd(H.n)} nach Ursache`, 'next', 'neben') : ''}</div>`;
  };
  /* der Satz des Gebäudes ohne den gezählten Teil, der jetzt darunter steht (HAUS[h].zs) */
  const hausSatz = h => { const a = HAUS[h].a || '', z = HAUS[h].zs; return z && hausZeile(h) && a.startsWith(z) ? a.slice(z.length).trim() : a; };
  return { ausFall, loesFall, anzahl, fallVon, kachel, zeigen, hausZeile, hausSatz, imHaus, sorten: SO, zuletzt, wiederAuf, get offen() { return Z; } };
})();
window.ZAHLEN = ZAHLEN;
