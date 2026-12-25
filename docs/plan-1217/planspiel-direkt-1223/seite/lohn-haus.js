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
  /* Der Schritt, der jetzt dran ist, hat seinen Knopf schon oben, nicht erst im Blatt */
  const loest = (v, P) => { const d = !P && v && tut(v.x) ? [...LOHND].find(q => q[1] === v.x.id) : null; return d ? LOESEN.zone('lohn', [d[0]]) : ''; };
  const jetzt = l => l.find(v => v.s === 'haengt' || v.s === 'offen') || l.find(v => v.s === 'frei') || null, nichtG = l => l.filter(v => v.s === 'nicht_gelesen');
  /* Hat jemand einen Raum angetippt, spricht die Tafel vom offenen Schritt dieses Raums, mit seinem Knopf ; ist dort nichts offen, bleibt der Schritt, der dran ist (JUMEAU-3, 25.12.2026) */
  const imRaum = l => { const m = /^(lohn|mod\.lohn|mod\.abschluss):(\d+)$/.exec(S.raumW || ''), r = m && m[1] === S.haus && HAUS[S.haus].r[+m[2]], s = r && new Set(r[3].map(d => LOHND.get(d))); return s ? l.find(v => s.has(v.x.id) && /^(haengt|offen)$/.test(v.s)) || null : null; };
  function satz() { const q = Q(); if (!q) return ''; if (q.ng) return q.ng === 'wird gelesen' ? 'Der Lohn-Monat wird gelesen' : 'Der Lohn-Monat ist nicht gelesen'; const v = jetzt(stand()), n = nichtG(stand()); return v ? `${v.x.n}: ${wort(v)}` : q.zu ? q.m + ' ist abgeschlossen' : n.length ? `${zahl(n.length, 'Schritt', 'Schritte')} nicht gelesen` : q.lf ? 'Der Lohn-Monat läuft' : 'Alles erledigt'; }
  /* ---------- Was im Lohn wirklich passiert ist: die Einträge des Verlaufs, neueste zuerst ---------- */
  const EREIG = /^(lohn|zeitbefund|monatsabschluss|monat_ab|azk|vorschuss|datev|abrechnung|klaerung)/, ereig = n => { const l = []; for (let i = FAKT.length - 1; i >= 0 && l.length < n; i--) if (!FAKT[i].leer && EREIG.test(FAKT[i].a || '')) l.push(i); return l; };
  const verlaufT = () => { if (UNGELESEN.has('verlauf')) return teil(`<h3>Zuletzt passiert</h3><p class="kleinp">Der Verlauf ${NGIST}.</p>`, 'eng'); const l = ereig(5); return teil(`<h3>Zuletzt passiert</h3>${l.length ? `<div class="liste">${l.map(i => { const q = FAKT[i]; return `<button class="zeile folge uebz qmz" data-do="lohnE:${i}"><strong>${VORAUSK.fkt(q.l)}<small>${q.tag} ${q.z} Uhr${q.wer ? ' · ' + q.wer : ''}</small></strong><span class="st">${ico('next')}</span></button>`; }).join('')}</div>` : '<p class="kleinp">In den gelesenen Tagen steht kein Eintrag zum Lohn.</p>'}`, 'eng'); };
  /* ---------- Die Tafel ---------- */
  function tafel() {
    const q = Q(), frage = '<h2>Wo steht der Lohn, und wer ist dran?</h2>', zur = S.haus ? `<div class="tun">${kn('raus', 'Ganze Stadt', 'back', 'neben')}</div>` : '';
    if (q.ng) { const w = q.ng === 'wird gelesen'; return teil(`${chip(w ? 'Wird gelesen' : 'Nicht gelesen', C.gelb)}${frage}<p class="qms">${w ? 'Der Lohn-Monat wird gerade gelesen. Gleich steht hier jeder Schritt.' : 'Der Lohn-Monat ist nicht gelesen. Ob etwas offen ist, ist deshalb nicht bekannt.'}</p>`, 't-kopf') + '<div class="fuell"></div>' + zur; }
    const l = stand(), P = probe().length, v = (!P && imRaum(l)) || jetzt(l), fertig = l.filter(x => /^(fertig|angenommen)$/.test(x.s)).length, n = nichtG(l), c = v ? TON[v.s] : n.length ? C.gelb : C.mint;
    const s = P ? (v ? `Dann ist als Nächstes dran: ${v.x.n}, ${dran(v)}.` : n.length ? `Dann bleibt offen, was nicht gelesen ist: ${und1(n.map(x => x.x.n))}.` : fertig === l.length ? 'Dann ist der ganze Monat fertig.' : q.lf ? 'Dann wartet der Rest auf das Ende des Monats.' : 'Dann wartet der Rest weiter.')
      : v ? `${v.x.n}: ${L(v.x.g).join(', ') || wort(v)}. Dran: ${dran(v)}.` : q.zu && fertig === l.length ? 'Der Monat ist abgeschlossen, alles ist erledigt.' : n.length ? `Nicht gelesen: ${und1(n.map(x => x.x.n))}.` : q.lf ? 'Bisher ist alles in Ordnung. Der Monat läuft noch.' : 'Gerade wartet nichts auf jemanden.';
    return '<div class="uebers ganz">' + teil(`${typeof HIN !== 'undefined' ? HIN.knopf() : ''}${chip(P ? 'Probe: nichts wird geändert' : q.m, P ? C.lila : c)}${frage}<p class="qms" style="--t:${c}">${s}</p>${loest(v, P)}<p class="kleinp">${fertig} von ${l.length} Schritten fertig · ${q.zu ? 'abgeschlossen' : 'Gehalt am ' + de(q.bis)} · Stand ${uhrT(q.am)}</p><div class="lohnw" role="img" aria-label="${fertig} von ${l.length} Schritten fertig">${l.map(x => `<i data-s="${x.s}" style="--t:${TON[x.s] || C.soft}"></i>`).join('')}</div>`, 't-kopf uebkopf')
      + (P ? `<div class="paar eng lohnp">${kn('lohnP:alle', 'Probe beenden', 'back', 'neben')}</div>` : '') + teil(`<div class="liste">${l.map(zeile).join('')}</div>`, 'eng uebt" id="lohnkette') + verlaufT() + `<div class="fuell"></div><div class="tun t-tun">${v ? kn('lohnS:' + v.i, 'Mit diesem Schritt anfangen', 'next') : ''}<div class="paar">${kn('lohnWeg:-1', 'Weg zeigen', 'route', 'neben')}${S.haus ? kn('raus', 'Ganze Stadt', 'back', 'neben') : ''}</div></div></div>`;
  }
  const uhrT = ms => new Date(ms).toLocaleTimeString('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' }) + ' Uhr', geld = c => (c / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  /* Der Betrag kommt nach dem Malen an seine Stelle: Die Seite verdeckt Beträge nach dem Recht auf Wirtschaftszahlen, hier gilt das Recht des Lohn-Monats, und die App hat es schon geprüft */
  const betraege = () => $('fenster').querySelectorAll('[data-ct]').forEach(e => { e.textContent = geld(+e.dataset.ct); });
  const person = p => `<li><span>${p[0] >= 0 ? `<button class="mini" data-do="haus:ma.${p[0]}">${p[1]}</button>` : p[1]}<small>${p[2]}</small></span>${p[3] == null ? '' : `<b data-ct="${p[3]}"></b>`}</li>`;
  /* ---------- Ein Schritt: Stand, warum, worauf er wartet, wer dran ist, wen es betrifft, der Knopf in die App ---------- */
  function schrittF(i, alle = 0) {
    const l = stand(), v = l[i]; if (!v) return; const x = v.x, z = (n, t) => `<div><dt>${n}</dt><dd>${t}</dd></div>`, P = probe().length, warte = P ? v.vor : L(x.bl), danach = l.filter(y => L(y.x.nach).includes(x.id)).map(y => y.x.n), g = x.ge, p = L(x.p), kannP = tut(x) || v.s === 'frei' || v.s === 'angenommen', d = [...LOHND].find(q => q[1] === x.id), zone = !P && tut(x) && d ? LOESEN.zone('lohn', [d[0]]) : '';   /* derselbe Knopf wie im Fenster der Ursache (loesen.js) */
    fenster(`${i + 1}. ${x.n}`, `<dl class="qmd">${z('Stand', `<span style="color:${TON[v.s] || C.ink}">${wort(v)}</span>`)}${L(x.g).length && v.s !== 'angenommen' ? z('Warum', `<ul class="qmb">${L(x.g).map(t => `<li>${t}</li>`).join('')}</ul>`) : ''}${v.s === 'wartet' && warte.length ? z(Q().lf ? 'Wartet' : 'Wartet auf', warte.join(', ')) : ''}${/^(fertig|laeuft)$/.test(v.s) ? '' : z('Dran', dran(v))}${danach.length ? z('Danach', und1(danach)) : ''}</dl>`
      + zone
      + (p.length ? `<h3 class="grp">Wen es betrifft: ${p.length}</h3><ul class="lohnl">${p.slice(0, alle ? p.length : 8).map(person).join('')}</ul>${!alle && p.length > 8 ? `<div class="paar eng">${kn(`lohnA:${i}`, `Alle zeigen (${p.length})`, 'next', 'neben')}</div>` : ''}` : '')
      + `<div class="paar" style="margin-top:14px">${g && g.v ? kn('lohnO:' + i, g.t, 'next') : kn('zu', 'Schließen', 'check')}${kannP ? kn('lohnP:' + x.id, v.s === 'angenommen' ? 'Annahme zurücknehmen' : 'Durchspielen: Was, wenn das erledigt ist?', 'route', 'neben') : ''}${wegDa() ? '' : kn('lohnWeg:' + i, 'Weg zeigen', 'pin', 'neben')}</div><p class="kleinp">${g && g.v ? `Öffnet in der App: ${g.vn}. ` : g && tut(x) ? `Das erledigt: ${wer(x.d)}. Das Fenster dazu ist für dein Profil nicht offen. ` : ''}${zone ? '' : 'Hier wird nichts geändert.'}</p>`);
    betraege();
  }
  /* ---------- Der Weg des Lohns in der Stadt: jeder Schritt an seinem Haus ----------
     Durchgezogen ist, was fertig ist oder jetzt dran ist ; der Rest kommt noch und bleibt gestrichelt. Der Weg läuft bis zu dem Schritt, der dran ist, und hält dort.
     WO: [woher, wohin, Figur]. Ein Schritt, den die Seite noch nicht kennt, steht bei dem, der dran ist. */
  const LB = 'prof.lohn', WO = { stunden: ['mod.ln', LB, 'blatt'], abwesenheit: ['mod.abwesenheit', LB, 'brief'], abzuege: ['mod.kraftstoff', LB, 'geld'], vorschuss: ['mod.antraege', LB, 'geld'], azk: ['mod.zeitbefund', LB, 'blatt'], pruefung: [LB, 'ass.lohn', 'lupe'], freigabe: ['ass.lohn', 'mod.lohn', 'blatt'], abschluss: ['mod.lohn', 'mod.abschluss', 'akte'], datev: ['mod.lohn', 'mod.datencenter', 'akte'], abrechnung: ['mod.datencenter', 'prof.mitarbeiter', 'brief'], auszahlung: ['mod.lohn', 'prof.mitarbeiter', 'geld'] };
  const wo = x => { const w = WO[x.id]; if (w && O[w[0]] && O[w[1]]) return w; const d = oid(x.d); return O[d] && d !== LB ? [LB, d, 'brief'] : [LB, LB, 'blatt']; }, halb = s => /^(fertig|laeuft)$/.test(s) ? 0 : /^(offen|haengt)$/.test(s) ? 1 : 2;
  const wegDa = () => { const w = S.lohnw; if (w && (S.haus || S.modus !== 0 || S.live || S.tour || S.bezug || S.einst || S.auto || !Q() || !L(Q().s)[w.k])) S.lohnw = null; return S.lohnw || null; };
  const haelt = l => { const v = jetzt(l) || nichtG(l)[0]; if (v) return v.i; const f = l.filter(x => halb(x.s) === 0); return f.length ? f[f.length - 1].i : 0; };
  const wegLos = n => { if (!Q() || !Q().s) return; const l = stand(), e = n >= 0 ? n : haelt(l), her = S.haus; zuF(); S.haus = ''; S.ding = ''; S.karte = -1; S.spielt = false; S.modus = 0; S.qmw = null; S.lohnw = { k: S.ruhig || n >= 0 ? e : 0, e, z: S.ruhig ? 99 : 0, her }; malen({ alles: true, oben: true }); };
  function wegSzene() {
    const w = wegDa(); if (!w) return null; const l = stand(), T = { 0: 'mint', 1: 'gelb', 2: 'blau' }, k = wo(l[w.k].x), f = v => (v.s === 'haengt' ? 'rot' : /^(frei|angenommen)$/.test(v.s) ? 'lila' : T[halb(v.s)]);
    return { o: halb(l[w.k].s) === 1 && k[1] === LB ? k[0] : k[1], c: TON[l[w.k].s] || C.gelb, k: '0', b: {}, org: '', hell: [...new Set(l.slice(0, w.k + 1).flatMap(v => wo(v.x).slice(0, 2)))],
      w: l.slice(0, w.k + 1).map(v => { const q = wo(v.x), h = v.i === w.k; return q[0] === q[1] ? null : { ...wegVon([q[0], q[1], q[2], f(v), 'm', [halb(v.s) === 2 ? 'probe' : 'fest', h ? wort(v) : '']]), ...(h ? { haupt: true } : { ohne: 1, matt: 1 }) }; }).filter(Boolean) };
  }
  function wegTafel() {
    const w = wegDa(), q = Q(), l = stand();
    return `<div class="uebers ganz">${teil(`${chip(probe().length ? 'Probe: nichts wird geändert' : q.m, probe().length ? C.lila : C.gelb)}<h2>Weg des Lohns</h2>`, 't-kopf uebkopf')}${teil(`<div class="liste qmws">${l.map(v => `<button class="zeile folge uebz qmz lohnz${v.i === w.k ? ' an' : ''}" data-do="lohnWegS:${v.i}" aria-current="${v.i === w.k ? 'step' : 'false'}" style="--t:${TON[v.s] || C.soft}"><span class="lohnn">${v.s === 'fertig' ? ico('check') : v.i + 1}</span><strong>${v.x.n}${ortN(v) ? `<small>${ortN(v)}</small>` : ''}</strong><span class="st">${wort(v)}</span></button>`).join('')}</div>`, 'eng uebt')}<div class="fuell"></div><div class="tun t-tun"><div class="paar">${kn('lohnS:' + w.k, 'Was zu tun ist', 'next')}${kn('lohnWegZu', 'Übersicht', 'back', 'neben')}</div></div></div>`;
  }
  const ortN = v => { const q = wo(v.x), n = ohneZahl((O[q[1] === LB ? q[0] : q[1]] || {}).name || ''); return [n === v.x.n ? '' : n, halb(v.s) === 1 ? `dran: ${dran(v)}` : ''].filter(Boolean).join(' · '); };
  /* die Zeile des Schritts bleibt in der Liste zu sehen, auch auf dem Telefon */
  const inSicht = () => { const e = document.querySelector('#tafelR .qmws .zeile.an'); if (e) e.scrollIntoView({ block: 'nearest' }); };
  TAKTE.push((dt, frei) => { const w = S.lohnw; if (!w || !wegDa() || !frei) return false; const vor = w.z; w.z += dt; stellen(); if (w.z < FAHRT + 1.1) return true; if (vor < 90 && w.k < w.e && !w.halt) { w.k++; w.z = 0; malen({ innen: false }); inSicht(); return true; } w.z = 99; return false; });
  Object.assign(ACT, {
    lohnWeg: n => wegLos(n), lohnWegS: n => { if (!wegDa()) return; S.lohnw = { ...S.lohnw, k: Math.max(0, Math.min(L(Q().s).length - 1, n)), z: S.ruhig ? 99 : 0, halt: 1 }; malen({ alles: true }); inSicht(); }, lohnWegZu: () => { const h = (S.lohnw || {}).her; S.lohnw = null; if (h) S.haus = h; malen({ alles: true, oben: true }); },
    lohnS: n => schrittF(n), lohnA: n => schrittF(n, 1), lohnO: n => { const g = (L(Q() && Q().s)[n] || {}).ge; return g && GESTEN.hin([g.v, g.vn, 0, 0, 0, 0, { seg: g.seg, anker: g.an, monat: Q().mo }]); },
    lohnP: (n, v) => { S.lohnP = v === 'alle' ? [] : probe().includes(v) ? probe().filter(x => x !== v) : [...probe(), v]; zuF(); kopf(); malen({ alles: true }); },
    lohnE: n => { const q = FAKT[n]; return q && fenster('Zuletzt passiert', `<dl class="qmd"><div><dt>Was</dt><dd>${VORAUSK.fkt(q.l)}</dd></div><div><dt>Wann</dt><dd>${q.tag} ${q.z} Uhr</dd></div>${q.wer ? `<div><dt>Wer</dt><dd>${q.wer}</dd></div>` : ''}</dl><div class="paar">${kn('zu', 'Schließen', 'check')}</div>`); },
  });
  /** Was Wily der Lohnbuchhaltung zuerst sagt: genau der Schritt, der auf ihrer Tafel dran ist, mit seinem Knopf (FONCTIONS-2, 25.12.2026) */
  const zuerst = () => { const q = Q(); if (S.profil !== 'lo' || !q || q.ng) return null; const l = stand(), v = jetzt(l), f = l.filter(x => x.s === 'fertig').length; return v ? { titel: `${v.x.n}: ${L(v.x.g).join(', ') || wort(v)}. ${v.x.me ? 'Du bist dran.' : `Dran: ${dran(v)}.`} ${f} von ${l.length} Schritten sind fertig.`, zone: loest(v, 0), tun: 'lohnS:' + v.i, wort: 'Schritt ansehen', quelle: q.m } : { titel: nichtG(l).length ? `Nicht gelesen: ${und1(nichtG(l).map(x => x.x.n))}.` : 'Im Lohn wartet gerade nichts auf jemanden.', zone: '', quelle: q.m }; };
  return { zuerst, da, tafel, satz, stand, ereig, wegDa, wegSzene, wegTafel, ortN };
})();
window.LOHNHAUS = LOHNHAUS;
TAFEL.unshift([() => LOHNHAUS.da(), () => LOHNHAUS.tafel()]); SIGX.push(() => (Array.isArray(S.lohnP) && S.lohnP.length ? 'LP' + S.lohnP.join('.') : ''));
TAFEL.unshift([() => !!LOHNHAUS.wegDa(), () => LOHNHAUS.wegTafel()]); SIGX.push(() => (S.lohnw ? 'lw' + S.lohnw.k : ''));
{ const a = szene, g = meldung, h = zeitleiste; szene = () => LOHNHAUS.wegSzene() || a(); zeitleiste = () => { h(); if (LOHNHAUS.wegDa()) $('zeit').hidden = true; };
  meldung = () => { g(); const w = LOHNHAUS.wegDa(); if (w) { const v = LOHNHAUS.stand()[w.k]; $('meldung').innerHTML = `${ico('route')}<span>${[v.x.n, LOHNHAUS.ortN(v)].filter(Boolean).join(': ')}</span>`; } }; }
/* Oben am Rand dieselben Angaben wie auf der Tafel */
{ const alt = profilWerte; profilWerte = p => { const q = REST.lohn; if (p !== 'lo' || !q || !q.s) return alt(p); const l = LOHNHAUS.stand(), o = l.filter(v => /^(offen|haengt)$/.test(v.s)), n = l.filter(v => v.s === 'fertig').length; return [['Schritte offen', o.length, o.some(v => v.s === 'haengt') ? C.rot : o.length ? C.gelb : C.mint, q.m], ['Fertig', n, C.mint, 'von ' + l.length]]; }; }
