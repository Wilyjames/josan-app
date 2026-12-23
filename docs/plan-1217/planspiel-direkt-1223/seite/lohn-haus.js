/* ---------- DAS HAUS LOHN (Chef, 23.12.2026, 22:43: „Du sollst alles auf die Lohnabrechnung programmieren“) ----------
   Eine Frage steht oben: Wo steht der Lohn, und wer ist dran? Darunter der Monat als Kette, eine Zeile je Schritt ; warum, wen es betrifft und der Knopf in die App stehen im Blatt.
   Daten: REST.lohn (App: direkt/teile/lohn.js, gerechnet in modules/lohn/kette1223, derselben Rechnung wie der Bildschirm Lohn-Monat). Ohne das Recht dieses Bildschirms gibt es den Block nicht, und das Haus bleibt zu wie bisher.
   Beträge je Person stehen nur im Blatt, und nur wenn die App sie mitschickt ; die Seite rechnet keinen Lohn und schreibt nichts.
   Durchspielen: S.lohnP = Schritte, die du als erledigt annimmst. Dann zeigt die Kette, was danach frei wird und was weiter wartet. */
const LOHNHAUS = (() => {
  const Q = () => REST.lohn || null, L = x => (Array.isArray(x) ? x : []), HIER = new Set(['lohn', 'mod.lohn', 'mod.abschluss']), da = () => !!Q() && !S.einst && !S.auto && !S.live && !S.tour && !S.bezug && (HIER.has(S.haus) || (S.profil === 'lo' && !S.haus && S.modus === 0));
  const TON = { fertig: C.mint, laeuft: C.mint, offen: C.gelb, haengt: C.rot, wartet: C.soft, nicht_gelesen: C.gelb, frei: C.lila, angenommen: C.lila }, de = t => (t ? t.split('-').reverse().join('.') : ''), wer = c => PN[c] || 'Der Zwilling', und1 = l => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' und ' + l[l.length - 1]);
  const probe = () => (Array.isArray(S.lohnP) ? S.lohnP : []), tut = x => /^(offen|haengt|nicht_gelesen)$/.test(x.st);
  /* Der Stand mit deinen Annahmen. Angenommen wird nur, was offen ist ; ein Schritt wird frei, wenn alles davor fertig oder angenommen ist. Läuft der Monat noch, wartet der Schluss auf sein Ende: Das hebt keine Annahme auf. */
  function stand() {
    const P = new Set(probe()), je = new Map();
    return L(Q().s).map((x, i) => {
      const vor = L(x.nach).filter(id => { const v = je.get(id); return v && !/^(fertig|angenommen)$/.test(v.s); }), zuSpaet = Q().lf && x.st === 'wartet';
      const s = P.has(x.id) ? 'angenommen' : P.size && x.st === 'wartet' && !zuSpaet && L(x.nach).length && !vor.length ? 'frei' : x.st, v = { x, i, s, vor: vor.map(id => je.get(id).x.n) }; je.set(x.id, v); return v;
    });
  }
  const WORT = { frei: 'Jetzt frei', angenommen: 'Angenommen' }, wort = v => WORT[v.s] || v.x.w, dran = v => (v.x.me ? 'du' : wer(v.x.d));
  const kurz = v => (v.s === 'angenommen' ? 'als erledigt angenommen' : v.s === 'frei' ? `dran: ${dran(v)}` : tut(v.x) ? L(v.x.g)[0] || `dran: ${dran(v)}` : v.x.st === 'wartet' ? (Q().lf ? L(v.x.bl)[0] || '' : `wartet auf: ${(probe().length ? v.vor : L(v.x.bl)).join(', ')}`) : L(v.x.g)[0] || '');
  const zeile = v => `<button class="zeile folge uebz qmz lohnz" data-do="lohnS:${v.i}" data-s="${v.s}" style="--t:${TON[v.s] || C.soft}"><span class="lohnn">${v.s === 'fertig' ? ico('check') : v.i + 1}</span><strong>${v.x.n}${kurz(v) ? `<small>${kurz(v)}</small>` : ''}</strong><span class="st"><b>${wort(v)}</b>${ico('next')}</span></button>`;
  const jetzt = l => l.find(v => v.s === 'haengt' || v.s === 'offen') || l.find(v => v.s === 'frei') || null, nichtG = l => l.filter(v => v.s === 'nicht_gelesen');
  function satz() { const q = Q(); if (!q) return ''; if (q.ng) return q.ng === 'wird gelesen' ? 'Der Lohn-Monat wird gelesen' : 'Der Lohn-Monat ist nicht gelesen'; const v = jetzt(stand()), n = nichtG(stand()); return v ? `${v.x.n}: ${wort(v)}` : q.zu ? q.m + ' ist abgeschlossen' : n.length ? `${zahl(n.length, 'Schritt', 'Schritte')} nicht gelesen` : q.lf ? 'Der Lohn-Monat läuft' : 'Alles erledigt'; }
  /* ---------- Was im Lohn wirklich passiert ist: die Einträge des Verlaufs, neueste zuerst ---------- */
  const EREIG = /^(lohn|zeitbefund|monatsabschluss|monat_ab|azk|vorschuss|datev|abrechnung|klaerung)/, ereig = n => { const l = []; for (let i = FAKT.length - 1; i >= 0 && l.length < n; i--) if (!FAKT[i].leer && EREIG.test(FAKT[i].a || '')) l.push(i); return l; };
  const verlaufT = () => { if (UNGELESEN.has('verlauf')) return teil(`<h3>Zuletzt passiert</h3><p class="kleinp">Der Verlauf ${NGIST}.</p>`, 'eng'); const l = ereig(5); return teil(`<h3>Zuletzt passiert</h3>${l.length ? `<div class="liste">${l.map(i => { const q = FAKT[i]; return `<button class="zeile folge uebz qmz" data-do="lohnE:${i}"><strong>${VORAUSK.fkt(q.l)}<small>${q.tag} ${q.z} Uhr${q.wer ? ' · ' + q.wer : ''}</small></strong><span class="st">${ico('next')}</span></button>`; }).join('')}</div>` : '<p class="kleinp">In den gelesenen Tagen steht kein Eintrag zum Lohn.</p>'}`, 'eng'); };
  /* ---------- Die Tafel ---------- */
  function tafel() {
    const q = Q(), frage = '<h2>Wo steht der Lohn, und wer ist dran?</h2>', zur = S.haus ? `<div class="tun">${kn('raus', 'Ganze Stadt', 'back', 'neben')}</div>` : '';
    if (q.ng) { const w = q.ng === 'wird gelesen'; return teil(`${chip(w ? 'Wird gelesen' : 'Nicht gelesen', C.gelb)}${frage}<p class="qms">${w ? 'Der Lohn-Monat wird gerade gelesen. Gleich steht hier jeder Schritt.' : 'Der Lohn-Monat ist nicht gelesen. Ob etwas offen ist, ist deshalb nicht bekannt.'}</p>`, 't-kopf') + '<div class="fuell"></div>' + zur; }
    const l = stand(), v = jetzt(l), P = probe().length, fertig = l.filter(x => /^(fertig|angenommen)$/.test(x.s)).length, n = nichtG(l), c = v ? TON[v.s] : n.length ? C.gelb : C.mint;
    const s = P ? (v ? `Dann ist als Nächstes dran: ${v.x.n}, ${dran(v)}.` : n.length ? `Dann bleibt offen, was nicht gelesen ist: ${und1(n.map(x => x.x.n))}.` : fertig === l.length ? 'Dann ist der ganze Monat fertig.' : q.lf ? 'Dann wartet der Rest auf das Ende des Monats.' : 'Dann wartet der Rest weiter.')
      : v ? `${v.x.n}: ${L(v.x.g).join(', ') || wort(v)}. Dran: ${dran(v)}.` : q.zu && fertig === l.length ? 'Der Monat ist abgeschlossen, alles ist erledigt.' : n.length ? `Nicht gelesen: ${und1(n.map(x => x.x.n))}.` : q.lf ? 'Bisher ist alles in Ordnung. Der Monat läuft noch.' : 'Gerade wartet nichts auf jemanden.';
    return '<div class="uebers ganz">' + teil(`${chip(P ? 'Probe: nichts wird geändert' : q.m, P ? C.lila : c)}${frage}<p class="qms" style="--t:${c}">${s}</p><p class="kleinp">${fertig} von ${l.length} Schritten fertig · ${q.zu ? 'abgeschlossen' : 'Gehalt am ' + de(q.bis)} · Stand ${uhrT(q.am)}</p><div class="lohnw" role="img" aria-label="${fertig} von ${l.length} Schritten fertig">${l.map(x => `<i data-s="${x.s}" style="--t:${TON[x.s] || C.soft}"></i>`).join('')}</div>`, 't-kopf uebkopf')
      + (P ? `<div class="paar eng lohnp">${kn('lohnP:alle', 'Probe beenden', 'back', 'neben')}</div>` : '') + teil(`<div class="liste">${l.map(zeile).join('')}</div>`, 'eng uebt" id="lohnkette') + verlaufT() + `<div class="fuell"></div><div class="tun t-tun">${v ? kn('lohnS:' + v.i, 'Mit diesem Schritt anfangen', 'next') : ''}${S.haus ? kn('raus', 'Ganze Stadt', 'back', 'neben') : ''}</div></div>`;
  }
  const uhrT = ms => new Date(ms).toLocaleTimeString('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' }) + ' Uhr', geld = c => (c / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  /* Der Betrag kommt nach dem Malen an seine Stelle: Die Seite verdeckt Beträge nach dem Recht auf Wirtschaftszahlen, hier gilt das Recht des Lohn-Monats, und die App hat es schon geprüft */
  const betraege = () => $('fenster').querySelectorAll('[data-ct]').forEach(e => { e.textContent = geld(+e.dataset.ct); });
  const person = p => `<li><span>${p[0] >= 0 ? `<button class="mini" data-do="haus:ma.${p[0]}">${p[1]}</button>` : p[1]}<small>${p[2]}</small></span>${p[3] == null ? '' : `<b data-ct="${p[3]}"></b>`}</li>`;
  /* ---------- Ein Schritt: Stand, warum, worauf er wartet, wer dran ist, wen es betrifft, der Knopf in die App ---------- */
  function schrittF(i, alle = 0) {
    const l = stand(), v = l[i]; if (!v) return; const x = v.x, z = (n, t) => `<div><dt>${n}</dt><dd>${t}</dd></div>`, P = probe().length, warte = P ? v.vor : L(x.bl), danach = l.filter(y => L(y.x.nach).includes(x.id)).map(y => y.x.n), g = x.ge, p = L(x.p), kannP = tut(x) || v.s === 'frei' || v.s === 'angenommen';
    fenster(`${i + 1}. ${x.n}`, `<dl class="qmd">${z('Stand', `<span style="color:${TON[v.s] || C.ink}">${wort(v)}</span>`)}${L(x.g).length && v.s !== 'angenommen' ? z('Warum', `<ul class="qmb">${L(x.g).map(t => `<li>${t}</li>`).join('')}</ul>`) : ''}${v.s === 'wartet' && warte.length ? z(Q().lf ? 'Wartet' : 'Wartet auf', warte.join(', ')) : ''}${/^(fertig|laeuft)$/.test(v.s) ? '' : z('Dran', dran(v))}${danach.length ? z('Danach', und1(danach)) : ''}</dl>`
      + (p.length ? `<h3 class="grp">Wen es betrifft: ${p.length}</h3><ul class="lohnl">${p.slice(0, alle ? p.length : 8).map(person).join('')}</ul>${!alle && p.length > 8 ? `<div class="paar eng">${kn(`lohnA:${i}`, `Alle zeigen (${p.length})`, 'next', 'neben')}</div>` : ''}` : '')
      + `<div class="paar" style="margin-top:14px">${g && g.v ? kn('lohnO:' + i, g.t, 'next') : kn('zu', 'Schließen', 'check')}${kannP ? kn('lohnP:' + x.id, v.s === 'angenommen' ? 'Annahme zurücknehmen' : 'Durchspielen: Was, wenn das erledigt ist?', 'route', 'neben') : ''}</div><p class="kleinp">${g && g.v ? `Öffnet in der App: ${g.vn}. ` : g && tut(x) ? `Das erledigt: ${wer(x.d)}. Das Fenster dazu ist für dein Profil nicht offen. ` : ''}Hier wird nichts geändert.</p>`);
    betraege();
  }
  Object.assign(ACT, {
    lohnS: n => schrittF(n), lohnA: n => schrittF(n, 1), lohnO: n => { const g = (L(Q() && Q().s)[n] || {}).ge; return g && GESTEN.hin([g.v, g.vn, 0, 0, 0, 0, g.seg || g.an ? { seg: g.seg, anker: g.an } : null]); },
    lohnP: (n, v) => { S.lohnP = v === 'alle' ? [] : probe().includes(v) ? probe().filter(x => x !== v) : [...probe(), v]; zuF(); kopf(); malen({ alles: true }); },
    lohnE: n => { const q = FAKT[n]; return q && fenster('Zuletzt passiert', `<dl class="qmd"><div><dt>Was</dt><dd>${VORAUSK.fkt(q.l)}</dd></div><div><dt>Wann</dt><dd>${q.tag} ${q.z} Uhr</dd></div>${q.wer ? `<div><dt>Wer</dt><dd>${q.wer}</dd></div>` : ''}</dl><div class="paar">${kn('zu', 'Schließen', 'check')}</div>`); },
  });
  return { da, tafel, satz, stand, ereig };
})();
window.LOHNHAUS = LOHNHAUS;
TAFEL.unshift([() => LOHNHAUS.da(), () => LOHNHAUS.tafel()]); SIGX.push(() => (Array.isArray(S.lohnP) && S.lohnP.length ? 'LP' + S.lohnP.join('.') : ''));
/* Oben am Rand dieselben Angaben wie auf der Tafel */
{ const alt = profilWerte; profilWerte = p => { const q = REST.lohn; if (p !== 'lo' || !q || !q.s) return alt(p); const l = LOHNHAUS.stand(), o = l.filter(v => /^(offen|haengt)$/.test(v.s)), n = l.filter(v => v.s === 'fertig').length; return [['Schritte offen', o.length, o.some(v => v.s === 'haengt') ? C.rot : o.length ? C.gelb : C.mint, q.m], ['Fertig', n, C.mint, 'von ' + l.length]]; }; }
