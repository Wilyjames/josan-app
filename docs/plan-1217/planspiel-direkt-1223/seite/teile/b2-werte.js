const G3 = RE.sh.b[2], g3erl = G3.wo.find(q => q[0] === 'erledigt') || ['', 0, 0];
/* Die Zahlen eines Profils: zuerst seine offenen Fälle (dieselbe Liste wie rechts), dann zwei Zahlen aus seinem Haus, mit einem Wort, das man nicht erst lernen muss. */
const PWORT = { 'Heute untergebracht': 'Bett eingetragen, heute', 'Geplant bis jetzt': 'Geplant seit Montag', 'Bestätigt bis jetzt': 'Zugesagt seit Montag', 'Beauftragt bis jetzt': 'Beauftragt seit Montag', 'Bilanz bis jetzt': 'Berechnet seit Montag', 'Offen: Fahrzeug, Fahrer': 'Ohne Auto oder Fahrer', 'Offen: Material': 'Ohne Material', 'Offen: Person in Regel': 'Ohne gültigen Nachweis', Fahrt: 'Ohne geklärte Fahrt', Eingewiesen: 'Ohne Einweisung', 'Noch unterwegs': 'Noch nicht fertig', 'Nicht planbar': 'Nicht einplanbar', 'LN-Rücklauf zu prüfen': 'LN zu prüfen', 'Rechnung zur Woche fehlt': 'Rechnung fehlt', 'Anfrage offen': 'Tankanfragen offen', 'Stunden ohne LV-Position': 'Stunden ohne Auftrag' };
/* Ein Profil ohne Fall hat trotzdem Arbeit, wenn in seinem Haus etwas wartet oder eine Maßnahme bereitliegt. „Ruhig“ steht nur da, wo wirklich nichts wartet.
   → null (nichts wartet) oder { n, k: 'steht' | 'wartet', h: Haus, t: Titel, x: Satz, kurz: Wort für die Kachel } */
function ohneFall(p) {
  const h = (HAUSVON[oid(p)] || [])[0], H = h && STAU.haus(h), n = H ? H.kl.steht.length + H.kl.wartet.length : 0, ma = (RE.pr.l[p] || {}).ma || [];
  if (n) { const k = H.kl.steht.length ? 'steht' : 'wartet', m = H.kl[k].length; return { n, k, h, t: k === 'steht' ? (m === 1 ? 'In deinem Haus steht 1 Sache still' : `In deinem Haus stehen ${m} Sachen still`) : m === 1 ? 'In deinem Haus wartet 1 Sache' : `In deinem Haus warten ${m} Sachen`, x: STAU.gross(STAU.satz(h).replace(/^[\d.]+ (verschiedene )?Sachen? [^:.,]*[:.] /, '')), kurz: n + ' im Haus' }; }
  return ma.length ? { n: ma.length, k: 'wartet', h, t: ma.length === 1 ? '1 Maßnahme wartet auf ein Ja' : ma.length + ' Maßnahmen warten auf ein Ja', x: KLAR.kurzJahr(KLAR.fkt(ma[0][2] || ma[0][1] || '')), kurz: zahl(ma.length, 'Maßnahme', 'Maßnahmen') } : null;
}
function profilWerte(p) { const l = faelleVon(p), of = l.length || UNGELESEN.has('faelle') || p === 'lo' ? null : ohneFall(p), rot = l.filter(f => f.z === 'x').length, z = RE.pr.l[p].z.filter(q => !/^(Offen in der Liste|Aktionen im Katalog)$/.test(q[0])).slice(0, p === 'lo' ? 3 : 2).map(([n, v, r, x]) => [PWORT[n] || n, v, r ? C.rot : C.ink, r ? r + ' rot' : p === 'mi' && x && /ohne/.test(x) ? x : '']); return p === 'lo' ? z : [['Deine Fälle', UNGELESEN.has('faelle') ? NGW : l.length, UNGELESEN.has('faelle') ? C.gelb : rot ? C.rot : l.length ? C.ink : of ? (of.k === 'steht' ? C.rot : C.gelb) : C.mint, UNGELESEN.has('faelle') ? '' : rot ? rot + ' dringend' : l.length ? 'offen' : of ? of.kurz : 'alles ruhig', 'faelle'], ...z]; }
/* Der Zeitraum steht neben der Zahl: ab jetzt, bis zum letzten Tag der Woche. Josan sagt dieselbe Zahl mit demselben Zeitraum (src/modules/planspielFassung/josan/gefahr.js).
   „In Gefahr“ zählt der Wochenplan UND die Fälle. Fehlen die Fälle, ist die Zahl nur ein Teil: beim Öffnen „wird gelesen“, nach einem Ausfall „mindestens“.
   Ist nichts in Gefahr, aber jemand hat noch nicht zugesagt, steht das da (gelb) und nicht „nichts“. */
/* Was dieses Profil nicht liest und eine Schicht noch aufhalten kann (REST.kz, gerechnet in der App): Dann ist jede Summe nur ein Teil, und die Seite nennt, was fehlt. */
const kopfFehlt = () => { const l = ((REST.kz || {}).luecke || {}).ng; return (Array.isArray(l) ? l : []).map(x => (typeof x === 'string' ? x : x.name)); };
function gefahrWert(g, h, ohne) {
  /* „ab jetzt“ endet nicht immer am Sonntag: Liegt eine Schicht in der nächsten Woche, steht der letzte Tag dabei (wie im Fenster). */
  const so = KERN.plusTage(ZUSATZ.kern.heute, (7 - new Date(ZUSATZ.kern.heute + 'T12:00:00Z').getUTCDay()) % 7), letzter = g.map(q => q.tag).sort().pop(), n = zahl(g.length, 'Schicht', 'Schichten') + (letzter > so ? ' bis ' + KLAR.tagKurz(letzter) : '');
  const ab = 'In Gefahr ab jetzt';
  if ((ohne && (BALD || !g.length)) || (!g.length && kopfFehlt().length)) return [ab, NGW, C.gelb, '', 'gefahr'];
  if (g.length) return [ab, (ohne || kopfFehlt().length ? 'mind. ' : '') + komma(h) + ' Std.', C.rot, n, 'gefahr'];
  const z = KLAR.wartet(); return z.length ? ['Zusage fehlt', KLAR.hs(KLAR.summe(z)) || zahl(z.length, 'Schicht', 'Schichten'), C.gelb, zahl(z.length, 'Schicht', 'Schichten'), 'gefahr'] : [ab, 'nichts', C.mint, '', 'gefahr'];
}
/* Zu eng? Am Telefon haben die Zahlen eine eigene Zeile (dann bricht sie um), sonst stoßen sie an die Werkzeuge. */
const werteEng = (W, Z) => (S.blp || (innerWidth <= 950 && !S.voll) ? W.scrollHeight > W.clientHeight + 6 : W.offsetLeft + W.offsetWidth > Z.offsetLeft - 4);
/* Der Engpass der Woche (Rezept 11.1): der Bahnhof, an dem die meisten Stunden fehlen, wie die App ihn rechnet (RE.pr.eng). Ohne Engpass stehen dort die Baustellen dieser Woche. */
const engpassWert = () => { const g = (RE.pr || {}).eng, k = g && g.bahnhof; return k && g.stunden > 0 && !UNGELESEN.has('sh') ? ['Engpass: ' + ({ g1: 'Auftrag', g2: 'Planung', g3: 'Zusagen', g4: 'Durchführung', g5: 'Nachweise', g6: 'Freigabe', g7: 'Bilanz' }[k] || g.name), komma(g.stunden) + ' Std.', C.gelb, 'fehlen', 'haus:' + k] : ['Baustellen', AKTIV.length, C.ink, 'diese Woche', 'haus:baustelle']; };
/* Schichten ohne Person und ohne Funktion: Sie stehen neben „offen“, weil niemand weiß, wie viele Stunden es sind (STUNDEN.ohneFn) */
const ohneFnW = () => { const n = STUNDEN.ohneFn().n; return n ? [['Ohne Funktion', zahl(n, 'Schicht', 'Schichten'), C.rot]] : []; };
function werte() {
  /* Im Probetag stehen oben seine Zahlen. Wer nur die Zahlen neu schreibt (neue Lesung, ein Ort leuchtet), schrieb sonst die des Falls darüber (Probe 12 ; JUMEAU-2, 26.12.) */
  if (S.bezug && typeof BEZUG !== 'undefined' && BEZUG.da) return BEZUG.zahlen();
  let m; const lv = S.live ? S.live.i : S.modus === 1 ? S.vf : -1;
  if (baldAn()) m = [[BALDT[S.modus][1], NGW, C.gelb]]; else
  if (lv >= 0 && UNGELESEN.has('verlauf')) m = [['Verlauf', NGW, C.gelb]];
  else if (lv >= 0 && typeof VERLAUFK !== 'undefined') m = VERLAUFK.kopf().werte;
  else if (lv >= 0) m = [['Bestätigt', zugesagt(lv), C.mint, '/ ' + GES + ' Schichten'], ['Einträge', NE ? lv + 1 : 0, C.blau, '/ ' + NE], ['Geändert', ZK.pl[lv], C.gelb]];
  else if (S.modus === 2) { const RW = S.sim === 0 && UNGELESEN.has('faelle') ? [['Fälle', NGW, C.gelb]] : S.sim === 0 && !hatFall() ? [['Fälle', 'keine', C.mint]] : [['Rechnung', 'läuft …', C.lila]];
    if (S.sim === 0) { const r = RF(), l = opts(), o = l[S.opt] || l[0], gW = typeof NEHMEN !== 'undefined' && NEHMEN.werte ? NEHMEN.werte(S.fall, o, l.indexOf(o)) : null;   /* ist ein Weg übernommen, zählen seine Stunden: zugesagt und gesichert getrennt */
      /* Manche Fälle haben gar keine Stunden (ein Tankbeleg fehlt): Dann steht das da, nicht „nicht gelesen“. */
      m = gW || (S.dos && (!r || !o || o.std == null) ? [['Probe', 'dein Fall', C.lila], ['Schichten', String(DOSSIER.jetzt().dinge.filter(x => x.gewaehlt !== false).length), C.ink]].slice(0, DOSSIER.plan() ? 2 : 1) : !r ? RW : o && o.std == null ? [['Vorschlag', ABC(l.indexOf(o)), C.lila], ['Stunden', 'keine betroffen', C.ink]] : o ? [['Vorschlag', ABC(l.indexOf(o)), C.lila], [o.std - o.si > .04 ? 'Zu retten' : 'Gerettet', std(o.std), o.std ? C.mint : C.rot, r.st ? 'von ' + komma(Math.max(r.st / 60, o.std)) : ''], ['Zugesagt', o.si ? std(o.si) : 'noch nichts', o.si ? C.mint : C.ink]] : [['Vorschlag', 'keiner', C.gelb]]); }
    else if (S.sim === 1) { const q = zielSchritte(), A = q ? ANFAHRT.plan({ wahl: q.n }) : null; m = !q ? RW : DOS.an && ZIELP.werte() ? ZIELP.werte() : [['Ziel', '+' + komma(q.H) + ' Std.', C.lila], A.wartet || !A.verl ? ['Möglich', (A.wartet ? 'bis zu ' : '') + std(q.r), A.wartet ? C.gelb : C.mint] : ['Machbar', stdM(A.mach), C.mint], ['Davon sicher', stdM(q.k.sicher), C.ink]]; }
    else if (S.sim === 2) { const w = R.woche(), T = w && w.gelesen && typeof NEHMEN !== 'undefined' && NEHMEN.wocheTeil ? NEHMEN.wocheTeil(w) : { ohne: 0 };   /* gedeckt ist nur, was gesichert ist: Angefragtes und Zugesagtes ohne Machbarkeit stehen getrennt */
      m = !w ? RW : !w.gelesen ? [['Woche', 'nicht gelesen', C.gelb]] : [['Gedeckt', stdM(w.lage.d.ged + STUNDEN.tat(w).min - T.ohne), C.mint, '/ ' + stdM(w.lage.d.gef)], ['Offen ab jetzt', stdM(STUNDEN.abJetzt(w)), C.gelb], ...ohneFnW(), ...(T.ohne ? [['Nicht gesichert', stdM(T.ohne), C.gelb]] : [])]; }
    else if (S.sim === 3) { const k = KOMB()[S.wert] || KOMB()[0]; m = !R.woche() ? RW : k ? [[k.std - k.si > .04 ? 'Zu retten' : 'Gerettet', std(k.std), C.mint], ['Bleibt offen', std(k.of), C.gelb], ...ohneFnW()] : ohneFnW().length ? ohneFnW() : [['Plan', 'keiner nötig', C.mint]]; }
    else if (S.sim === 4) { if (S.art4 === 2) m = KRISE.werte(); else if (S.art4) m = [['Schritt', (S.sz + 1) + ' von ' + HALT.s[S.szen][1].length, C.lila], (v => ['Verloren', v == null ? 'nicht gerechnet' : std(v), v == null ? C.soft : v ? C.rot : C.mint])((HALT.s[S.szen][1][S.sz] || [])[2])]; else { const h = R.halt(), p = h && h.gelesen ? h.p[S.schock] || h.p[0] : null; m = !h ? RW : p ? [['Ohne Eingreifen offen', KRISE.dt(p.betr), C.rot], ['Gesichert', 'noch nichts', C.ink]] : [['Hält', 'alles', C.mint]]; } }
    else if (S.sim === 6) m = WW.werte();
    else m = KOSTEN.werte(); }
  else if (S.modus === 3 && typeof VORAUSK !== 'undefined') m = VORAUSK.kopf().werte;
  else if (S.modus === 3) { const h = RE.m.kommt.k.h[S.hor]; m = [['Zeitraum', h.t, C.gelb], [h.k === '1h' ? 'Sofort nötig' : 'Fristen', h.n, C.ink], ['Überfällig', RE.m.kommt.k.ue, C.rot]]; }
  else if (!KLAR.leitung(S.profil) && RE.pr.l[S.profil]) m = profilWerte(S.profil);
  else { /* Leitung: die ganze laufende Woche. Jede Zahl mit Einheit und Zeitraum ; „In Gefahr“ ist die Summe der Liste, die sich beim Antippen öffnet (klar.js). */
    const wo = RE.sh.wo, be = wo.bestaetigt === undefined ? g3erl[2] : wo.bestaetigt, g = KLAR.gefahr(), h = KLAR.summe(g), ohne = UNGELESEN.has('sh') || UNGELESEN.has('faelle');
    m = [['Bestätigt, KW ' + KWH, UNGELESEN.has('sh') || be === null ? NGW : komma(be), UNGELESEN.has('sh') || be === null ? C.gelb : C.mint, UNGELESEN.has('sh') ? '' : 'von ' + komma(wo.stunden) + ' Std.', 'bahnhoefe'], gefahrWert(g, h, ohne), engpassWert()]; }
  const d = S.modus === 0 && !KLAR.leitung(S.profil) && !S.live ? 'haus:' + (HAUSVON[DEIN()] || ['zwilling'])[0] : 'bahnhoefe'; $('werte').innerHTML = m.map(([n, v, c, e, z]) => `<button class="wert" data-do="${z || d}" title="Antippen zeigt, was dahinter steht"><small>${n}</small><b style="color:${c || ''}">${v}</b>${e ? ` <em>${e}</em>` : ''}</button>`).join('');
  zahlenPassen();
}
/* Wird es eng, geht zuerst der kleine Text weg (er steht weiter im Hinweis), von hinten nach vorn, erst dann eine Zahl. „In Gefahr“ und die erste Zahl bleiben immer. */
/* Gemessen wird nur, wenn sich Zahlen oder Platz geändert haben: Messen kostet bei jedem Klick eine ganze Berechnung der Seite */
const ZP = new Map(), zpWo = () => [innerWidth, innerHeight, $('rahmen').className, !!S.voll && VOLL.offen(), !!S.blp, $('werkzeug').childElementCount, document.fonts.status, $('werte').innerHTML].join('|');
function zahlenPassen() {
  const wo = zpWo(), W = $('werte'); alt = ZP.get(wo); if (alt) { [...W.children].forEach((e, i) => { const k = e.querySelector('em'); e.hidden = alt[i][0]; if (k) { k.hidden = alt[i][1]; e.title = alt[i][2]; } }); return; }
  zahlenMessen(); if (!W.offsetWidth) return; if (ZP.size > 40) ZP.clear(); ZP.set(wo, [...W.children].map(e => { const k = e.querySelector('em'); return [e.hidden, !!k && k.hidden, e.title]; }));
}
function zahlenMessen() {
  const W = $('werte'), Z = $('werkzeug'), l = [...W.children]; if (!l.length || !W.offsetWidth) return;
  l.forEach(e => { e.hidden = false; const k = e.querySelector('em'); if (k) { k.hidden = false; e.title = k.textContent.trim() + '. Antippen zeigt, was dahinter steht'; } });
  const da = () => l.filter(e => !e.hidden), eng = () => { const d = da(); return werteEng(W, Z) || d.length > 1 && d[d.length - 1].offsetTop > d[0].offsetTop + 8 || W.scrollWidth > W.clientWidth + 1; };
  for (const e of [...l].reverse()) { const k = e.querySelector('em'); if (!eng()) return; if (k) k.hidden = true; }
  for (const e of l.slice(1).reverse()) { if (!eng()) break; if (e.dataset.do !== 'gefahr') e.hidden = true; }
  for (const e of da()) { const k = e.querySelector('em'); if (k && k.hidden) { k.hidden = false; if (eng()) k.hidden = true; } }   /* ist eine Zahl weg, ist vielleicht wieder Platz für den kleinen Text */
}
{ let t = 0; addEventListener('resize', () => { cancelAnimationFrame(t); t = requestAnimationFrame(zahlenPassen); }); }
const f3 = v => Math.round(v * 1000) / 1000;
