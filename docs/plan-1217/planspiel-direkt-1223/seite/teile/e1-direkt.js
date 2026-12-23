/* ---------- Direkt: die Seite lebt auf den Daten der App ----------
   Nur in der Bühne (direkt.html, buehne-direkt.js). Ohne Bühne tut diese Datei nichts: Die Seite bleibt, wie sie ist.
   Haken: zband() und werte() (Funktionen, werden hier umhüllt) · ACT.dstand, ACT.dneu, ACT.dnimm, ACT.dwas · BUEHNE (direkt-bauen.py setzt sie an den Anfang).
   Neues in S braucht nichts: sicht() nimmt alles mit, was sich als Text schreiben lässt. Wer eine STELLE in einer Liste merkt (Person, Baustelle, Ding), trägt sie in STELLEN ein. */
if (typeof BUEHNE !== 'undefined' && BUEHNE) {
  const K = DIREKTKERN, ICH = window; let M = BUEHNE.meta(ICH), VOR = null, NEUES = null, WAS = null, FEHL = null, GESUCHT = null, tasten = 0, hellBis = 0, hellZahl = [];
  /* ---------- Stellen in den Listen: über den Namen wiederfinden ---------- */
  const SL = { ma: K.schluessel(MA, m => m.n), bs: K.schluessel(BS, b => b.n), obj: K.schluessel(OBJ, o => o.a + '|' + o.n + '|' + o.u), fakt: K.schluessel(FAKT, f => f.tag + '|' + f.z + '|' + f.l) };
  const WO = {}; for (const k in SL) WO[k] = new Map(SL[k].map((q, i) => [q, i]));
  const raus = (k, i) => (SL[k][+i] == null ? null : SL[k][+i]), rein = (k, s) => (s != null && WO[k].has(s) ? WO[k].get(s) : -1);
  /* Ändert sich nur die Uhrzeit einer Schicht, bleibt sie offen: gleicher Ort, gleicher Tag, gleiche Arbeit. Die alte Seite gibt mit, welche dort schon standen; die eine neue ist sie. */
  const geschw = s => (s && s.startsWith('schicht|') ? SL.obj.filter(q => K.weich(q) === K.weich(s)) : null), reinD = (s, g) => { const i = rein('obj', s); if (i >= 0 || !g) return i; const l = SL.obj.filter(q => K.weich(q) === K.weich(s) && !g.includes(q)); return l.length === 1 ? rein('obj', l[0]) : -1; };
  const ortRaus = h => { const m = /^(bs|ma)\.(\d+)$/.exec(h || ''); return m ? m[1] + '=' + raus(m[1], m[2]) : h || ''; }, ortRein = h => { const m = /^(bs|ma)=([^]*)$/.exec(h || ''); if (!m) return h && (O[h] || HAUS[h]) ? h : ''; const i = rein(m[1], m[2]); return i < 0 ? '' : m[1] + '.' + i; };
  const kopie = x => { try { return JSON.parse(JSON.stringify(x)); } catch (e) { return undefined; } };
  /* Ohne gelesene Fälle ist die Liste leer, aber niemand hat einen Fall erledigt: Das sagt die Seite, und den gesuchten Fall gibt sie an die nächste Lesung weiter. */
  const ohneFaelle = () => (typeof UNGELESEN !== 'undefined' && UNGELESEN.has('faelle')) || M.ng.some(q => /^Fälle\b/.test(q.was));
  /* ---------- Die Ansicht mitgeben ---------- */
  const NICHT = new Set(['scale', 'ox', 'oy', 'live', 'tour', 'bezug', 'merk', 'fall', 'haus', 'ding', 'karte', 'vf', 'tag', 't', 'ein', 'opt', 'wert', 'schock', 'zi', 'zk', 'fv', 'woche', 'wo']);
  function sicht() {
    const s = {}; for (const k in S) if (!NICHT.has(k)) { const x = kopie(S[k]); if (x !== undefined) s[k] = x; }
    const f = FALLE(S.fall), d = /^(\d+):(\d+)$/.exec(S.ding || ''), rd = S.haus && HAUS[S.haus] ? HAUS[S.haus].r : null, a = document.activeElement, dk = d && rd && rd[d[1]] && rd[d[1]][3][d[2]] != null ? raus('obj', rd[d[1]][3][d[2]]) : null, kk = S.karte >= 0 ? raus('obj', S.karte) : null;
    const mb = (o, k) => Object.keys(o).map(i => raus(k, i)).filter(q => q != null);
    return { s, ...(!f && GESUCHT || { fall: S.fall, fallN: f ? f.karte[0] : '', stufe: f ? stufe() : 0, bei: f ? S.t - stufe() * DAU : 0, jetzt: !!f && stufe() === f.j }), haus: ortRaus(S.haus), ding: dk, dg: geschw(dk), karte: kk, kg: geschw(kk),
      vf: S.vf >= NF - 1 ? null : raus('fakt', S.vf), merk: kopie(S.merk), kam: { an: KAM.an, hand: KAM.hand },
      an: { ab: mb(AN.ab, 'ma'), aus: mb(AN.aus, 'ma'), fz: mb(AN.fz, 'obj'), kmh: AN.kmh === TEMPO() ? null : AN.kmh, ohnePreis: AN.ohnePreis, bett: AN.geld.bett, km: Object.entries(AN.geld.km).map(([k, v]) => { const [m, b] = k.split('|'); return [raus('ma', m), raus('bs', b), v]; }), weg: AN.genommen.length, titel: AN.genommen.map(g => g.kurz + ': ' + g.titel) }, prot: kopie(PROT.l) || [],
      einst: typeof EINST !== 'undefined' && EINST.st ? { st: kopie(EINST.st), P: kopie(EINST.P) } : null,
      woche: typeof WOCHE !== 'undefined' && WOCHE.an() ? { von: WOCHE.w().von, wo: ortRaus(S.wo) } : null,
      seite: $('seite').scrollTop, tabs: $('raumtabs').scrollLeft, y: ICH.scrollY, rahmen: $('rahmen').className.split(/\s+/).filter(c => c === 'menue'), fokus: a && a !== document.body ? (a.id ? '#' + CSS.escape(a.id) : a.dataset && a.dataset.do ? '[data-do="' + CSS.escape(a.dataset.do) + '"]' : '') : '' };
  }
  function stelle(v) {
    let hin = ''; Object.assign(S, v.s); const f = FALLE(v.fall);
    if (f && (S.profil === 'lo' || faelle().includes(f))) { S.fall = f.id; const n = v.jetzt ? f.j : Math.min(v.stufe, f.s.length - 1); S.t = n * DAU + Math.min(v.bei, DAU - .03); }
    else { const l = faelle(); S.folgen = 0; if (l.length) { S.fall = l[0].id; S.t = l[0].j * DAU + .02; } if (v.fallN && ohneFaelle()) { hin = `Die Fälle sind gerade nicht gelesen. Wie es mit „${v.fallN}“ steht, ist im Moment nicht bekannt.`; if (!l.length) GESUCHT = { fall: v.fall, fallN: v.fallN, stufe: v.stufe, bei: v.bei, jetzt: v.jetzt }; } else if (v.fallN) hin = `„${v.fallN}“ steht nicht mehr in der Liste der offenen Fälle.` + (l.length ? ' Hier ist der nächste.' : ''); }
    S.vf = v.vf == null || rein('fakt', v.vf) < 0 ? NF - 1 : rein('fakt', v.vf); { const i = TAGL.findIndex((q, k) => k === TAGL.length - 1 || TAGL[k + 1].i > S.vf); S.tag = i; }
    S.haus = ortRein(v.haus); if (v.haus && !S.haus) { S.nah = 0; hin = hin || 'Der Ort, den du offen hattest, steht nicht mehr im Plan.'; }
    if (S.haus) { const r = HAUS[S.haus].r; S.raum = Math.max(0, Math.min(S.raum, r.length - 1)); const d = v.ding == null ? -1 : reinD(v.ding, v.dg); S.ding = ''; if (d >= 0) for (let i = 0; i < r.length && !S.ding; i++) { const q = (S.raum + i) % r.length, k = r[q][3].indexOf(d); if (k >= 0) { S.raum = q; S.ding = q + ':' + k; S.seite = Math.floor(k / 60); } } if (!S.ding) S.seite = Math.min(S.seite, Math.floor(Math.max(0, r[S.raum][3].length - 1) / 60)); }
    S.karte = v.karte == null ? -1 : reinD(v.karte, v.kg); S.hor = Math.min(S.hor || 0, RE.m.kommt.k.h.length - 1); S.szen = Math.max(0, Math.min(S.szen || 0, HALT.s.length - 1)); S.sz = HALT.s[S.szen] ? Math.max(0, Math.min(S.sz || 0, HALT.s[S.szen][1].length - 1)) : 0; if (v.merk && v.merk.t != null) S.merk = v.merk; KAM.an = v.kam.an; KAM.hand = v.kam.hand;
    /* Die Annahmen bleiben und gelten für den neuen Plan. Ein übernommener Weg war mit dem alten Plan geprüft: Er wird gelöst und genannt. */
    const an = v.an, setz = (art, k, l) => l.forEach(q => { const i = rein(k, q); if (i >= 0) AN[art][i] = 1; }), war = AN.zahl() + AN.geldZahl(); PROT.l.push(...v.prot);
    setz('ab', 'ma', an.ab); setz('aus', 'ma', an.aus); setz('fz', 'obj', an.fz); if (an.kmh != null) AN.kmh = an.kmh; AN.ohnePreis = an.ohnePreis; AN.geld.bett = an.bett; an.km.forEach(([m, b, w]) => { const i = rein('ma', m), j = rein('bs', b); if (i >= 0 && j >= 0) AN.geld.km[i + '|' + j] = w; });
    if (an.weg) { PROT.neu({ art: 'zurueck', titel: 'Neue Daten der App: ' + (an.weg === 1 ? 'Der übernommene Vorschlag ist' : an.weg + ' übernommene Vorschläge sind') + ' gelöst. Bitte neu prüfen.', grund: an.titel.join(' · '), wer: 'du' }); hin = (an.weg === 1 ? 'Dein übernommener Vorschlag war' : 'Deine übernommenen Vorschläge waren') + ' mit dem alten Stand geprüft. Bitte prüfe neu.'; }
    if (v.einst && typeof EINST !== 'undefined' && EINST.st) { Object.assign(EINST.st, v.einst.st); if (v.einst.P) Object.assign(EINST.P, v.einst.P); EINST.putzen(); }
    if (AN.zahl() + AN.geldZahl() !== war) AN.geaendert(); if (S.modus === 2) S.opt = Math.max(0, rat());
    v.rahmen.forEach(c => $('rahmen').classList.add(c)); return hin;
  }
  /* ---------- Der Abdruck: woran man eine Änderung erkennt ---------- */
  const faktA = (f, i) => ({ k: f.tag + '|' + f.z + '|' + f.l, l: f.l, z: f.tag + ' ' + f.z + ' Uhr', ms: RE.t0 + EVT[i][0] * 1000, ort: ortRaus(f.b >= 0 ? 'bs.' + f.b : HORT(f.nach)) });
  /* Verglichen wird nur, was BEIDE Lesungen gelesen haben. Hatte die Lesung davor den Verlauf nicht, sind seine Einträge nicht „neu“: Daher kamen einmal „19101 Änderungen“.
     Ebenso, wenn sich nur Texte alter Einträge ändern (ein Name wird nachgelesen): Tauchen viele ältere auf einmal auf, ist nichts passiert. Neu ist, was nach dem letzten bekannten Eintrag kam (15 Minuten Luft), und einzelne Nachzügler. */
  const LUFT = 9e5, SPAET = 20, neuF = (a, b) => { const ab = a.fakt.reduce((m, f) => Math.max(m, f.ms), 0) - LUFT, kennt = new Set(a.fakt.map(f => f.k)), spaet = b.fakt.filter(f => f.ms < ab && !kennt.has(f.k)); return [...(spaet.length > SPAET ? [] : spaet), ...b.fakt.filter(f => f.ms >= ab)]; };
  const vergleich = (a, b) => K.unterschied(...(a.ohneV || b.ohneV ? [{ ...a, fakt: [] }, { ...b, fakt: [] }] : [a, { ...b, fakt: neuF(a, b) }]));
  /* Was du noch nicht angesehen hast, bleibt in der Liste, bis du sie öffnest. Derselbe Fall, dasselbe Ding steht nur einmal da: mit dem Neuesten. */
  const eins = q => (q.fall ? 'f' + q.fall : q.ding ? 'd' + q.ding : q.art + '|' + q.t + '|' + q.u), zusammen = (neu, alt) => { const da = new Set(neu.map(eins)); return [...neu, ...(alt || []).filter(q => !da.has(eins(q)))].slice(0, 400); };
  /* Beim Öffnen: was seit deinem letzten Besuch auf diesem Gerät im Verlauf dazukam. Gemerkt wird nur die Uhrzeit der letzten Lesung, die du gesehen hast. */
  const BESUCH = 'ps-zuletzt', seitBesuch = () => { let t = null; try { t = K.ms(localStorage.getItem(BESUCH)); } catch (e) { /* ohne Speicher: keine Liste */ } if (t == null || !NE) return null; const l = FAKT.map(faktA).filter(f => f.ms > t).reverse().map(f => ({ art: 'eintrag', t: f.l, u: f.z, k: f.ort })); return l.length ? { l, hell: [], zahl: [] } : null; };
  ICH.addEventListener('pagehide', () => { if (!NE || BALD) return; try { localStorage.setItem(BESUCH, new Date(K.ms(M.gelesen)).toISOString()); } catch (e) { /* ohne Speicher: nichts zu merken */ } });
  function abdruck() {
    const z = r => r.map(q => { const n = { ok: 0, w: 0, x: 0, s: 0 }; for (const d of q[3]) n[OBJ[d].z] = (n[OBJ[d].z] || 0) + 1; return n.ok + '.' + n.w + '.' + n.x + '.' + n.s; }).join('/');
    const a = { bald: BALD, ohneV: !NE, gelesen: K.ms(M.gelesen), fall: {}, haus: {}, ding: {}, fakt: NE ? FAKT.map(faktA) : [], zahl: {} };
    if (ohneFaelle()) a.fall = null; else for (const f of FALL) a.fall[f.id] = { n: f.karte[0], z: f.z, w: f.wer, s: f.j + '/' + f.s.length, ort: ortRaus(f.f.b >= 0 ? 'bs.' + f.f.b : oid(f.ort)) };
    for (const h in HAUS) { if (HAUS[h].modul) continue; const k = ortRaus(/^(bs|ma)\./.test(h) ? h : HAUS[h].o); a.haus[k] = (a.haus[k] || '') + h.replace(/\.\d+$/, '') + ':' + z(HAUS[h].r) + ';'; }
    OBJ.forEach((o, i) => { const w = WOLIEGT.get(i); a.ding[SL.obj[i]] = { n: o.n, u: o.u, z: o.z, ort: ortRaus(w ? (/^(bs|ma)\./.test(w[0]) ? w[0] : HAUS[w[0]].o) : ''), i: SL.obj[i] }; });
    document.querySelectorAll('#werte .wert').forEach(w => { a.zahl[w.querySelector('small').textContent] = w.querySelector('b').textContent; }); return a;
  }
  /* ---------- Was sich geändert hat, leuchtet einmal ---------- */
  function leuchten(u) {
    const orte = u.hell.map(ortRein).filter(k => O[k] && !/^bed\./.test(k) /* eine Schicht liegt auf allen acht Brücken: Dort leuchtet nichts */), alt = $('dglanz'); if (alt) alt.remove(); hellZahl = u.zahl; hellBis = Date.now() + 4200; werte();
    if (orte.length) { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'dglanz'; g.setAttribute('aria-hidden', 'true'); if (S.ruhig) g.setAttribute('class', 'steht');
      const k = Math.min(2.4, Math.max(1, .55 / (S.scale || 1)));   // auf dem Telefon bleibt der Ring sichtbar
      g.innerHTML = orte.slice(0, 40).map(i => { const o = O[i], r = Math.max(14, o.aa * 1.35) * k; return `<g transform="translate(${o.x} ${o.y})"><ellipse class="dg1" rx="${f3(r)}" ry="${f3(r * .5)}"/><ellipse class="dg2" rx="${f3(r)}" ry="${f3(r * .5)}"/></g>`; }).join(''); document.querySelector('#welt svg').appendChild(g); }
    clearTimeout(leuchten.t); leuchten.t = setTimeout(() => { const g = $('dglanz'); if (g) g.remove(); hellZahl = []; document.querySelectorAll('#werte .dneu').forEach(w => w.classList.remove('dneu')); }, 4200);
  }
  const werteAlt = werte; werte = function () { werteAlt(); if (hellZahl.length && Date.now() < hellBis) document.querySelectorAll('#werte .wert').forEach(w => { if (hellZahl.includes(w.querySelector('small').textContent)) w.classList.add('dneu'); });
    if (!S.live && (S.modus === 3 || S.modus === 0 && S.profil !== 'gf') && nachHier()) document.querySelectorAll('#werte .wert').forEach(w => { w.classList.add('dalt'); w.title = 'Wird nachgerechnet. Du siehst noch die Zahl von vorher.'; if (!w.querySelector('em')) w.insertAdjacentHTML('beforeend', '<em>' + K.NACH + '</em>'); }); };
  /* ---------- Ist gerade frei? '' = ja · 'hand' = gleich wieder · 'probe' = erst, wenn du es sagst ---------- */
  ['pointerdown', 'pointermove', 'wheel', 'keydown', 'input', 'touchmove', 'scroll'].forEach(n => ICH.addEventListener(n, e => { if (n !== 'pointermove' || e.buttons) tasten = performance.now(); }, { capture: true, passive: true }));
  const probe = () => S.modus === 2 || AN.zahl() + AN.geldZahl() > 0 || S.live || S.tour || S.bezug || S.auto || (typeof AUTO !== 'undefined' && AUTO.st && AUTO.st.lauf > 0) || Object.values(S.ein || {}).some(e => Object.keys(e).length) || (typeof EINST !== 'undefined' && EINST.P && (Object.keys(EINST.P.w).length || Object.keys(EINST.P.ausf).length || EINST.P.fest.length));
  function frei() { if (!BALD && probe()) return 'probe'; /* beim Öffnen (BALD) läuft keine Probe: Der zweite Teil der Lesung darf in jedem Reiter kommen */ const a = document.activeElement; return $('fenster').open || FING.size || performance.now() - tasten < 1200 || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'checkbox' && a.id !== 'zug') || $('welt').classList.contains('flug') ? 'hand' : ''; }
  /* ---------- Wird nachgerechnet (zwei Wellen): Die alte Zahl bleibt stehen, und an ihrer Stelle steht, dass sie noch kommt ---------- */
  const HAUSWORT = { zwilling: ['Motoren', 'Antworten und Entscheidungen', 'Regler'], sakra: ['Einsätze der Sakra'], unterkunft: ['Einsätze der Sakra'], finanzen: ['Kosten'], statistiker: ['Kosten'] };
  function nachHier() {
    const l = K.nach(M.ng); if (!l.length) return null; const da = w => l.find(q => w.includes(q.was)) || null;
    if (S.einst) return da(['Regler', 'Einstellungen']); if (S.auto) return da(['Motoren']); if (S.live) return null;
    if (S.haus) { const h = S.haus; if (/^bs\./.test(h)) return da(['Baustellen und Personen einzeln', 'frühere Wochen der Baustellen']); if (/^ma\./.test(h)) return da(['Baustellen und Personen einzeln']); if (/^(g\d|bed\.)/.test(h)) return null;
      const z = DATEN.def[h] ? l.find(q => q.was === 'Zahlen der Häuser' && !(q.ausser || []).includes(h)) : null; return z || da(HAUSWORT[h] || (DATEN.def[h] ? [] : ['Abläufe', 'Motoren', 'Signale'])); }
    if (S.modus === 3) return da(['Motoren']); if (S.modus === 2) return da(['Ausgangslage der Probe', 'Kosten']); if (S.modus === 1) return da(['Verlauf', 'Zeitreise']);
    return da(S.profil === 'gf' ? ['Fälle'] : ['Aufgaben der Profile', 'Fälle']);
  }
  const tafelAlt = tafelR; tafelR = function (oben) { tafelAlt(oben); const q = nachHier(); if (q) $('tafelR').insertAdjacentHTML('afterbegin', `<p class="dnach" role="status"><i></i><span><b>${q.was}: ${K.NACH}</b>${q.stand ? ' Du siehst noch den Stand von ' + K.stand(q.stand) + ' Uhr.' : ''}</span></p>`); };
  /* ---------- Das Band ---------- */
  const ZU = 'für dein Profil nicht sichtbar', fehlt = () => K.ohneNach(M.ng).filter(q => q.grund !== ZU), zuP = () => M.ng.filter(q => q.grund === ZU);   // kein Recht ist kein Ausfall: das Band warnt nur vor Ausfällen, das Fenster nennt beides
  /* Alles, was fehlt, ist schon unterwegs (erste Öffnung) */
  const wird = () => { const F = fehlt(); return F.length > 0 && F.every(q => q.grund === 'wird gelesen'); };
  const NEUMAX = 99;   // eine große Zahl sagt niemandem etwas: Dann steht dort „Neues ansehen“
  const zbandAlt = zband; zband = function () {
    const b = $('zband'); if (!b) return; if (S.live && S.live.aus) { b._h = ''; return zbandAlt(); }   // die Probe „Verbindung trennen“ behält ihr eigenes Band
    const l = K.lage(M), F = fehlt(), n = F.length, nr = K.nach(M.ng).length, da = NEUES && !BALD && probe(), w = WAS && !WAS.gesehen && WAS.l.length;
    /* EINE Zeile, oben im Kopf: „Live · Stand 09:25“. „Live“ steht nur in „Jetzt“ und nur, solange die App verbunden ist ; in den anderen Ansichten steht ihr Name. */
    const an = !ANSICHTW(), gut = l.k === 'direkt', um = K.stand(M.gelesen).replace(/(\d\d:\d\d):\d\d$/, '$1').replace(/\.\d{4}, /, '., ');   /* ohne Sekunden ; an einem anderen Tag mit Tag und Monat */
    const h = zeile({ k: gut ? 'best' : 'aus' }, gut ? 'Live' : l.n, (l.k === 'aus' ? 'Letzter Stand ' : 'Stand ') + um, gut ? 'Live' : l.k === 'aus' ? 'Getrennt' : l.n, l.s + ' Uhr. ' + l.x, an ? 'dstand' : 'zstand')
      + (!an && !gut ? `<button class="dng" data-do="dstand" title="${l.n}. ${l.x}" aria-label="${l.n}">${ico('warn')}<span>${l.n}</span></button>` : '')
      + (n && wird() ? '<button class="dnb" data-do="dstand" title="Der Rest wird gerade gelesen." aria-label="Der Rest wird gerade gelesen"><i></i><span>Der Rest wird gelesen</span></button>' /* unterwegs ist keine Störung: kein Warndreieck */
      : n ? `<button class="dng" data-do="dstand" title="${F.map(q => q.was).join(', ') + ': nicht gelesen'}">${ico('warn')}<span>${n === 1 ? F[0].was + ': nicht gelesen' : n + ' Teile nicht gelesen'}</span></button>` : '')
      + (nr ? `<button class="dnb" data-do="dstand" title="Eine Änderung ist angekommen. Ein Teil der Zahlen wird gerade nachgerechnet."><i></i><span>wird nachgerechnet</span></button>` : '')
      + (FEHL ? `<span class="dng" title="Stand ${K.stand(FEHL)} konnte nicht gezeigt werden">${ico('warn')}<span>Stand ${K.stand(FEHL)} konnte nicht gezeigt werden</span></span>` : '')
      + (da ? `<span class="dda">${ico('bell')}<b>Neue Daten sind da</b><button class="zbk" data-do="dneu">Jetzt zeigen</button></span>` : w ? `<button class="dwas" data-do="dwas">${ico('bell')}<span>${w <= NEUMAX ? zahl(w, 'Änderung', 'Änderungen') : 'Neues'} ansehen</span></button>` : '');
    if (b._h !== h) { b.innerHTML = h; b._h = h; } b.className = 'direkt d-' + l.k + (da ? ' dwartet' : '');
  };
  ACT.dstand = () => { const l = K.lage(M), z = zustand(); return fenster('Woher kommen die Daten?', `<div class="dzeile d-${l.k}"><i class="dpkt"></i><span><b>${l.n}</b><small>${M.quelle === 'direkt' || l.k === 'aus' ? 'Gelesen am ' : 'Zuletzt gelesen am '}${K.tag(M.gelesen)}, ${K.uhr(M.gelesen)} Uhr</small></span></div><p>${l.x}</p>`
    + (K.nach(M.ng).length ? `<h3 class="grp">Wird nachgerechnet</h3><p>Eine Änderung ist gerade angekommen. Diese Teile zeigen noch die Zahlen von vorher, bis sie fertig gerechnet sind:</p><p>${K.nach(M.ng).map(q => q.was).join(' · ')}</p>` : '')
    + (fehlt().length ? `<h3 class="grp">${wird() ? 'Wird gerade gelesen' : 'Nicht gelesen'}</h3>${fehlt().map(q => `<div class="dzeile d-alt"><i class="dpkt"></i><span><b>${q.was}</b><small>${q.grund === 'wird gelesen' ? 'Kommt in wenigen Sekunden.' : [q.grund && q.grund.replace(/\.?$/, '.'), q.stand ? 'Du siehst dort den Stand von ' + K.stand(q.stand) + ' Uhr.' : 'Dort steht „nicht gelesen“.'].filter(Boolean).join(' ')}</small></span></div>`).join('')}` : K.nach(M.ng).length ? '' : `<p>${zuP().length ? 'Alles, was dein Profil sehen darf, ist gelesen.' : 'Alle Teile sind gelesen.'}</p>`)
    + (zuP().length ? `<h3 class="grp">Für dein Profil nicht sichtbar</h3><p>${zuP().map(q => q.was).join(', ')}.</p>` : '')
    + `<p class="hinw">${ico('info')}<span>Hier wird nur gelesen. Eine Probe rechnet mit diesem Stand und ändert in der App nichts. Gerade siehst du: ${ZST[z.k]}, ${z.t}.</span></p><div class="paar" style="margin-top:14px">${kn('zu', 'Schließen', 'check')}</div>`); };
  ACT.dneu = () => { const l = []; if (AN.genommen.length) l.push(AN.genommen.length === 1 ? 'Dein übernommener Vorschlag wird gelöst: Er war mit dem alten Stand geprüft.' : AN.genommen.length + ' übernommene Vorschläge werden gelöst: Sie waren mit dem alten Stand geprüft.'); if (typeof AUTO !== 'undefined' && AUTO.st && AUTO.st.lauf > 0) l.push('Die Probe des Autopiloten beginnt von vorn.'); if (S.live) l.push('Die Wiedergabe endet.'); if (S.tour || S.bezug) l.push('Die Führung endet.');
    if (!l.length) return ACT.dnimm(); return fenster('Neue Daten zeigen?', `<p>Die App hat einen neueren Stand${NEUES ? ' von ' + K.stand(NEUES.gelesen) + ' Uhr' : ''}.</p>${l.map(t => `<p>${t}</p>`).join('')}${Object.keys(AN.ab).length + Object.keys(AN.aus).length + Object.keys(AN.fz).length ? '<p>Deine Annahmen bleiben und werden neu gerechnet.</p>' : ''}<div class="paar" style="margin-top:14px">${kn('zu', 'Bei meiner Probe bleiben', '', 'neben')}${kn('dnimm', 'Neue Daten zeigen', 'check')}</div>`); };
  ACT.dnimm = () => { zuF(); BUEHNE.nimm(); };
  ACT.dwas = () => { if (!WAS) return; WAS.gesehen = 1; zband(); const l = WAS.l, s = { eintrag: C.blau, fall: C.gelb, weg: C.mint, ding: C.soft }; return fenster('Was sich geändert hat', `<p>${zahl(l.length, 'Änderung', 'Änderungen')}, seit du zuletzt nachgesehen hast. Stand ${K.stand(M.gelesen)} Uhr.</p><div class="pl dliste">${l.slice(0, 40).map(q => { const k = ortRein(q.k), d = q.ding ? rein('obj', q.ding) : -1, z = q.fall ? 'data-do="fallId:' + q.fall + '"' : d >= 0 ? 'data-ziel="' + d + '"' : k ? 'data-ort="' + k + '"' : 'disabled'; return `<button ${z}>${sym(k ? icV(k) : 'live', s[q.art])}<span>${q.t}<small>${q.u}</small></span></button>`; }).join('')}</div>${l.length > 40 ? `<p class="kleinp">Die ersten 40 von ${l.length}.</p>` : ''}`); };
  /* ---------- Vollbild gehört der Bühne: Sonst endet es bei jedem Tausch ---------- */
  { const D = ICH.parent.document, w = D.documentElement; const g = w.requestFullscreen || w.webkitRequestFullscreen, z = D.exitFullscreen || D.webkitExitFullscreen, da = () => D.fullscreenElement || D.webkitFullscreenElement; Element.prototype.requestFullscreen = g ? o => g.call(w, o) : undefined; Element.prototype.webkitRequestFullscreen = undefined; document.exitFullscreen = z ? () => z.call(D) : undefined; Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => (da() ? document.documentElement : null) }); Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, get: () => D.fullscreenEnabled });
    const f = () => { if (!ICH.parent) return D.removeEventListener('fullscreenchange', f); document.dispatchEvent(new Event('fullscreenchange')); }; ['fullscreenchange', 'webkitfullscreenchange'].forEach(n => { D.addEventListener(n, f); ICH.addEventListener('pagehide', () => D.removeEventListener(n, f)); }); }
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('#zurApp'); if (a) { e.preventDefault(); BUEHNE.anApp({ art: 'zurueck' }); } }, true);
  const API = {
    /* Nach der zweiten Welle vergleicht „Was sich geändert hat“ mit dem Stand VOR der Änderung ; leuchten soll nur, was jetzt neu ist (neu). */
    alterSetzen: () => alterSetzen(), frei, sicht, abdruck: () => { const a = abdruck(), o = WAS && !WAS.gesehen ? WAS.l : []; return VOR && K.nach(M.ng).length ? { ...VOR, offen: WAS && WAS.gesehen ? [] : VOR.offen, neu: a } : { ...a, offen: o }; },
    lage: (m, neues) => { const vor = K.nach(M.ng).length; M = m; NEUES = neues; if (!window.FERTIG) return; zband(); if (vor !== K.nach(m.ng).length) { werte(); tafelR(); } },
    zeig: (v, war) => { M = BUEHNE.meta(ICH); let hin = ''; if (v) { hin = stelle(v); if (typeof VOLL !== 'undefined' && VOLL.echt()) VOLL.war = true;   /* Escape führt auch nach dem Tausch hinaus */ kopf(); malen({ alles: true });
      if (v.woche && typeof WOCHE !== 'undefined' && WOCHE.da()) { const i = ZUSATZ.woche.w.findIndex(w => w.von === v.woche.von); if (i >= 0) { S.wo = ortRein(v.woche.wo); WOCHE.geh(i); } else hin = 'Diese Woche liegt nicht mehr in den gelesenen Wochen.'; } $('seite').scrollTop = v.seite; $('raumtabs').scrollLeft = v.tabs; ICH.scrollTo(0, v.y); } if (!war || war.bald) WAS = seitBesuch(); /* was beim Öffnen nachkommt, ist keine Änderung */ else { const { neu, ...alt } = war, n = abdruck(), u = vergleich(alt, n), h = neu ? vergleich(neu, n) : u; VOR = alt; WAS = { ...u, l: zusammen(u.l, alt.offen) }; if (h.hell.length || h.zahl.length) leuchten(h); } zband(); if (hin) toast(hin, null, ohneFaelle() ? 'w' : undefined); wecken(); },
    fokus: q => { const x = q && document.querySelector(q); if (x) x.focus({ preventScroll: true }); },
    gescheitert: g => { FEHL = g; zband(); }, nachricht: d => {
      if (d.art === 'autopilot' && typeof AUTO !== 'undefined' && AUTO.lesung) { AUTO.fragen = () => { BUEHNE.anApp({ art: 'lesen' }); }; if (d.mensch) AUTO.mensch(d.mensch); if (d.lesung) AUTO.lesung(d.lesung); return; }
      if (d.art === 'dran' && typeof UEBERGABE !== 'undefined') { UEBERGABE.nimm(d.dran); return; }
      ICH.dispatchEvent(new CustomEvent('ps-app', { detail: d })); },
  };
  /* Ohne eigene Nachricht der App gilt für den Autopiloten die Uhrzeit dieser Lesung, und was nicht gelesen ist, fehlt ihm. Nie die Probe-Uhr einer Kopie. */
  const alterSetzen = () => { if (typeof AUTO !== 'undefined' && AUTO.lesung && K.ms(M.gelesen) != null) { AUTO.fragen = () => { BUEHNE.anApp({ art: 'lesen' }); }; AUTO.lesung({ gelesen: K.ms(M.gelesen), fehlt: M.ng.map(q => q.was) }); } };
  window.PSDIREKT = API; setTimeout(() => BUEHNE.bereit(ICH, API), 0);
}
