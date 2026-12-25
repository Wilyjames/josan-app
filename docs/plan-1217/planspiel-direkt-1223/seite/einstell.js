/* ---------- Alle Einstellungen: jeder Wert mit seiner Herkunft und seinem Standard · was fehlt · läuft damit alles von allein? ----------
   Quelle (ZUSATZ.einst, gebaut von kern/einst-bauen.py, nur gelesen, Kopie der echten Zeilen):
   · der Katalog der Einstellungen der App (plan1222/regler): Ziele, Vertretung, Regeln und Fristen, Selbstständigkeit
   · der Katalog der Aufgaben: je Aufgabe „wer bekommt es“ und „wie viel allein“
   · das Pult der Abläufe: Obergrenze je Schritt mit Grund, wirksame Stufe, was der Zwilling damit tut
   · die Schalter der Produktion, die Grenzen für selbstständiges Handeln, die Uhr des Zwillings, die wartenden Aufträge
   · die Betriebswerte der App (betrieb.js): Unterkunft, Kraftstoff, Pausen, Fristen, Geld, Bewertung, Rechte
   Regel der Stufen wie in der App (lesen/pupitre.js): wirksam = kleinste aus eingestellter Stufe, Obergrenze des Ablaufs und 4.
   Die Probe schreibt nichts in die App. Lohn bleibt geschlossen. */
const EINST_HALT = () => (typeof R !== 'undefined' ? R.basis({ art: 'halt' }) : null);   /* hier draußen ist R der Rechner; in EINST ist R die Liste der Einstellungen */
const EINST = (() => {
  const Z = (typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.einst) || null;
  if (!Z) return { da: false, tafel: () => teil('<h2>Alle Einstellungen</h2><p>' + (RECHTP.ein() ? 'nicht gelesen' : 'Für dein Profil nicht sichtbar. Die Einstellungen deiner Häuser findest du in den Häusern.') + '</p>'), zahlen: () => null, bild: () => null, stufeGlobal: () => null };
  const R = Z.r, K = Z.kat, ZU = Z.zust, HKL = Z.hkl, n0 = v => Number(v || 0).toLocaleString('de-DE'), esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const idx = new Map(R.map((r, i) => [r[0], i])), rid = id => R[idx.get(id)];
  const st = { tab: 0, fil: 'alle', such: '', mehr: innerWidth < 701 ? 12 : 40, offen: '', haus: '', ber: -1, kl: '', von: '', fam: -1, mitStd: true };   /* mitStd: Was in der App leer ist, füllt der Entwurf mit dem Standard */
  const P = { w: {}, ausf: {}, fest: [] };   /* die Probe: neue Werte je Einstellung · Ausführer eines Bereichs an · übernommene Fassungen */
  const darf = () => RECHTP.ein(), zuTief = r => !!r && RECHTP.tiefId(r[0]) && !RECHTP.tief(), frei = r => darf() && !zuTief(r), lohnProfil = () => S.profil === 'lo';
  const HAUSN = { einsatzleitung: 'Einsatzleitung', wochenplan: 'Wochenplan', baustelle: 'Baustellen', mitarbeiter: 'Mitarbeiter', sakra: 'Sakra', berichte: 'Berichte und Leistungsnachweise', projektmanager: 'Projektmanager', projekte: 'Projekte', teamleiter: 'Teamleiter', antraege: 'Anträge', fuhrpark: 'Fuhrpark', fahrgemeinschaft: 'Fahrgemeinschaft', kraftstoff: 'Kraftstoff', unterkunft: 'Unterkunft', material: 'Material', verwaltung: 'Verwaltung', qm: 'Qualitätsmanagement', kommunikation: 'Kommunikation', finanzen: 'Finanzen', statistiker: 'Statistiker', chefin: 'Geschäftsführung', signale: 'Signale', administrator: 'Administrator', zwilling: 'Zwilling', lohn: 'Lohn' };
  const NG = 'Das ist gerade nicht gelesen.', ng = v => (v == null || v === '' ? 'nicht gelesen' : v), um = v => (v ? v + ' Uhr' : 'nicht gelesen'),
    /* Uhrzeiten hintereinander: Was gelesen ist, steht mit Zeit da ; was fehlt, wird einmal genannt, nie „an seit nicht gelesen“ */
    zeiten = l => { const da = l.filter(q => q[1]), n = l.filter(q => !q[1]).map(q => q[2]); return [...da.map(q => `${q[0]} ${q[1]} Uhr`), ...(n.length ? [`${n.length > 1 ? n.slice(0, -1).join(', ') + ' und ' + n[n.length - 1] : n[0]} ${n.length > 1 ? 'sind' : 'ist'} nicht gelesen`] : [])].join(' · '); };
  const TABS = [DOS.an ? 'Themen' : 'Überblick', 'Ziele', 'Wer macht es', 'Regeln und Fristen', 'Selbstständigkeit', 'Aufgaben', 'Betriebswerte', 'Schalter und Uhr'];
  const BW = () => (typeof BETR !== 'undefined' && BETR.da ? BETR : null);
  const DOMN = { verw: 'Verwaltung', plan: 'Planung', terrain: 'Mitarbeiter & Baustelle', res: 'Ressourcen', komm: 'Kommunikation', netz: 'Abläufe', geld: 'Geld', ln: 'Leistungsnachweise', projekte: 'Projekte', notation: 'Bewertung', lohn: 'Lohn' };
  const BER = { netz: 'ablaeufe', plan: 'planung', terrain: 'terrain', ln: 'leistung', res: 'ressourcen', verw: 'konformitaet', komm: 'kommunikation', geld: 'geld', projekte: 'projekte' };
  const EINZ = { Tage: 'Tag', Werktage: 'Werktag', Stunden: 'Stunde', Wochen: 'Woche', 'offene Fälle': 'offener Fall', Handgriffe: 'Handgriff', Meldungen: 'Meldung' };
  const hk = r => HKL[r[8]] || '', hkT = r => Z.hk[hk(r)] || 'nicht gelesen', einheit = r => Z.ein[r[10]] || '';
  const wertText = (r, v) => { if (v == null) return r[7] || 'kein Wert'; const o = r[14] >= 0 ? Z.opt[r[14]].find(x => x[0] === v) : null; if (o) return o[1]; if (r[5] === 'stufe') return typeof v === 'number' ? Z.stufen[v] || 'Stufe ' + v : String(v); const e = einheit(r); return komma(v) + (e ? ' ' + (v === 1 && EINZ[e] ? EINZ[e] : e) : ''); };
  const vorschlag = r => Z.fehlt.find(f => f[0] === r[0]) || null;
  const inP = r => r[0] in P.w, inStd = r => st.mitStd && !inP(r) && ZU[r[17]] === 'fehlt' && !!vorschlag(r);
  const wert = r => (inP(r) ? P.w[r[0]] : inStd(r) ? vorschlag(r)[2] : r[6]), text = r => (inP(r) ? wertText(r, P.w[r[0]]) : inStd(r) ? vorschlag(r)[3] : r[7]), zust = r => (inP(r) ? 'probe' : inStd(r) ? 'std' : ZU[r[17]]);

  /* ----- die Stufen: was gilt, was geht höchstens, was der Zwilling damit tut (dieselbe Regel wie das Pult der App) ----- */
  const glob = () => { const v = wert(rid('selbst.global')); return typeof v === 'number' ? v : 4; };
  const berSt = b => { const r = rid('selbst.bereich.' + b); if (!r) return glob(); const v = wert(r); return typeof v === 'number' ? v : glob(); };
  const berNeu = b => 'selbst.global' in P.w || ('selbst.bereich.' + b) in P.w;
  function stand(r) {
    const x = r[20]; if (!x) return null; const dom = Z.doml[x[4]][0], lohn = ZU[r[17]] === 'zu';
    const soll = lohn ? 0 : inP(r) ? P.w[r[0]] : x[7] === 0 && berNeu(BER[dom]) ? berSt(BER[dom]) : x[1], eff = Math.max(0, Math.min(soll, x[0], 4));
    const aus = !lohn && Z.pult.wirkung && Z.pult.wirkung[dom] === false && !P.ausf[dom];
    return { dom, lohn, soll, deckel: x[0], eff, kl: lohn ? 'lohn' : aus ? 'aus' : eff >= 4 ? 'allein' : eff === 3 ? 'ja' : eff === 2 ? 'vorschlag' : 'signal' };
  }
  const KL = { allein: ['Macht er allein', 'mint', 'Er handelt allein. Du kannst 24 Std. widersprechen und es zurücknehmen.'], ja: ['Nach deinem Ja', 'blau', 'Er bereitet alles vor und wartet auf dein Ja.'], vorschlag: ['Schlägt vor', 'lila', 'Er bereitet einen Vorschlag vor. Ein Mensch entscheidet.'], signal: ['Meldet nur', 'gelb', 'Er meldet es. Ein Mensch handelt.'], aus: ['Meldet nur, ausgeschaltet', 'soft', 'In diesem Bereich ist das selbstständige Handeln ausgeschaltet: Er meldet nur.'], lohn: ['Lohn: geschlossen', 'soft', 'Lohn stellst du im Lohnbereich ein. Der Zwilling führt dort nichts aus.'] };
  const KLL = ['allein', 'ja', 'vorschlag', 'signal', 'aus', 'lohn'];
  const leerK = () => ({ allein: 0, ja: 0, vorschlag: 0, signal: 0, aus: 0, lohn: 0 });
  const bild = () => { const z = leerK(), d = {}; for (const r of R) { if (r[1] !== 'ablauf') continue; const s = stand(r); if (!s) continue; z[s.kl]++; (d[s.dom] || (d[s.dom] = leerK()))[s.kl]++; } return { z, d, n: KLL.reduce((a, k) => a + z[k], 0) }; };
  let B0 = null; const bild0 = () => { if (B0) return B0; const w = P.w, a = P.ausf; P.w = {}; P.ausf = {}; B0 = bild(); P.w = w; P.ausf = a; return B0; };

  /* ----- Zahlen über alles ----- */
  function zahlen() {
    let hand = 0, fehlt = 0, probe = 0, zu = 0, mess = 0, stdN = 0; for (const r of R) { const z = zust(r); if (z === 'probe') probe++; if (z === 'std') stdN++; if (ZU[r[17]] === 'fehlt' && !inP(r) && !inStd(r)) fehlt++; else if (hk(r) === 'leitung' && ZU[r[17]] !== 'fehlt') hand++; if (ZU[r[17]] === 'zu') zu++; if (ZU[r[17]] === 'messung') mess++; }
    const gefuellt = R.filter(r => ZU[r[17]] === 'fehlt' && (inP(r) || inStd(r))).length, kHand = K.filter(k => HKL[k[6]] === 'leitung').length + K.filter(k => HKL[k[8]] === 'leitung').length;
    const n = R.length + 2 * K.length, fehlt0 = Z.fehlt.length, handA = hand + kHand, auto = n - handA - fehlt0;
    return { n, regler: R.length, kat: K.length, fehlt, fehlt0, gefuellt, stdN, hand: handA, auto, probe, zu, mess, mitWert: n - fehlt };
  }
  const jeHk = () => { const m = {}; for (const r of R) if (ZU[r[17]] !== 'fehlt') m[hk(r)] = (m[hk(r)] || 0) + 1; for (const k of K) { m[HKL[k[6]]] = (m[HKL[k[6]]] || 0) + 1; m[HKL[k[8]]] = (m[HKL[k[8]]] || 0) + 1; } return Object.entries(m).sort((a, b) => b[1] - a[1]); };

  /* ----- kleine Bausteine ----- */
  const balken = (t, v, max, farbe, mehr = '') => `<div class="balken hoch ebal" style="--p:${Math.max(v ? 2 : 0, Math.round(v / (max || 1) * 100))}%;--t:${C[farbe] || farbe}"><span>${t}</span><i></i><span>${n0(v)}${mehr}</span></div>`;
  const ZF = { auto: ['mint', 'Standard'], hand: ['blau', 'Leitung'], fehlt: ['rot', 'kein Wert'], zu: ['soft', 'Lohn'], messung: ['gelb', 'nicht gemessen'], probe: ['lila', 'Probe'], std: ['mint', 'Standard · in der App noch leer'] };
  const marke = r => { const z = zust(r), f = ZF[z]; return `<span class="emk" style="--t:${C[f[0]]}">${z === 'auto' ? hkT(r) : z === 'hand' ? hkT(r) : f[1]}</span>`; };
  let FORM = null;   /* einst-themen.js: dieselbe Zeile in jeder Ansicht */
  const zeile = r => {
    if (FORM) return FORM.r(r);
    const i = idx.get(r[0]), auf = st.offen === 'r' + i, s = r[1] === 'ablauf' ? stand(r) : null, z = zust(r);
    return `<div class="ez ${auf ? 'auf' : ''} ez-${z}" style="--t:${C[ZF[z][0]]}"><button class="ezk" data-do="eAuf:r${i}" aria-expanded="${auf}"><strong>${esc(r[3])}${r[15] && zuTief(r) ? `<i class="schl" title="${RECHTP.TIEFSATZ}">${ico('lock')}</i>` : ''}</strong>${marke(r)}<span class="ew">${esc(text(r))}${s ? ` · <em style="color:${C[KL[s.kl][1]]}">${KL[s.kl][0]}</em>` : ''}</span></button>${auf ? detail(r, i) : ''}</div>`;
  };
  const optionen = (r, i) => { const o = Z.opt[r[14]] || [], w = wert(r), max = r[12]; return `<div class="chips">${o.map((y, k) => `<button class="${y[0] === w ? 'an' : ''}" ${y[2] || (typeof y[0] === 'number' && max != null && y[0] > max) ? 'disabled' : ''} data-do="eWahl:${i}:${k}">${esc(y[1])}</button>`).join('')}</div>`; };
  const dreher = (r, i) => { const w = wert(r), s = r[13] || 1; return `<div class="split edreh"><button class="neben" data-do="eDreh:${i}:-1" aria-label="weniger" ${w == null || (r[11] != null && w - s < r[11]) ? 'disabled' : ''}>${ico('minus')}</button><b>${esc(text(r))}</b><button class="neben" data-do="eDreh:${i}:1" aria-label="mehr" ${r[12] != null && (w == null ? r[11] || 0 : w) + s > r[12] ? 'disabled' : ''}>${ico('plus')}</button></div>`; };
  function detail(r, i) { const t = teile(r, i); return `<div class="ezd">${t.vor}${t.steller}${t.haus}</div>`; }
  /* Die Stücke einer offenen Zeile: vor (Satz, Werte, Schritte), steller (was man hier dreht), haus (der Weg zum Gebäude). einst-themen.js stellt den Steller nach vorn. */
  function teile(r, i) {
    const z = ZU[r[17]], v = vorschlag(r), s = r[1] === 'ablauf' ? stand(r) : null, e = r[19], l = [];
    l.push(`<p>${esc(Z.sz[r[4]] || '')}</p>`);
    l.push(`<dl class="edl"><dt>${z === 'fehlt' ? 'In der App' : 'Gilt heute'}</dt><dd><b>${esc(r[7])}</b>${z === 'fehlt' ? '' : ' · ' + hkT(r)}${r[9] ? ' · seit ' + r[9] : ''}</dd>`
      + (inStd(r) ? `<dt>Im Entwurf</dt><dd><b>${esc(v[3])}</b> · ${v[5]}. ${esc(v[4])}</dd>` : '')
      + `<dt>Standard</dt><dd>${z === 'fehlt' ? (v && !inStd(r) ? `In der App steht kein Wert. ${v[5]}: <b>${esc(v[3])}</b>. ${esc(v[4])}` : 'In der App steht kein Wert.') : z === 'zu' ? 'Lohn stellst du im Lohnbereich ein, nicht hier.' : hk(r) === 'leitung' ? `Von der Leitung festgelegt. ${esc(Z.sz[r[21]] || '')}` : `Dieser Wert gilt von allein (${hkT(r)}), bis ihn jemand ändert.`}</dd>`
      + (r[5] === 'zahl' && (r[11] != null || r[12] != null) ? `<dt>Erlaubt</dt><dd>${r[11] != null ? komma(r[11]) : '…'} bis ${r[12] != null ? komma(r[12]) : '…'} ${esc(einheit(r))}${r[13] && r[13] !== 1 ? ', in Schritten von ' + komma(r[13]) : ''}</dd>` : '')
      + (e ? `<dt>Empfehlung der App</dt><dd><b>${esc(e[1])}</b>. ${esc(e[2])}</dd>` : '')
      + (s ? `<dt>Obergrenze</dt><dd>Stufe ${s.deckel}: ${Z.stufen[s.deckel]}</dd><dt>Damit</dt><dd style="color:${C[KL[s.kl][1]]}">${KL[s.kl][2]}</dd>` : '')
      + (inP(r) ? `<dt>In der Probe</dt><dd><b>${esc(text(r))}</b> statt ${esc(r[7])} <button class="mini" data-do="eWeg:${i}">zurück${ico('undo')}</button></dd>` : '') + '</dl>');
    if (s) { const sch = (Z.pult.schritte[r[0].slice(7)] || []); if (sch.length) l.push(`<p class="kleinp">Die Schritte dieses Ablaufs und ihre Obergrenze:</p>` + sch.map(q => `<div class="log oz" style="--t:${C[q[1] >= 4 ? 'mint' : q[1] === 3 ? 'blau' : q[1] === 2 ? 'lila' : 'gelb']}"><i class="pkt"></i><span><b>${esc(q[0] || 'Schritt ohne Handgriff')}</b> · höchstens Stufe ${q[1]}${q[2] >= 0 ? `<br>${esc(Z.grund[q[2]].replace(/: höchstens Stufe \d\s*$/, ''))}` : q[1] === 1 ? '<br>Diesen Schritt führt ein Mensch aus. Der Zwilling meldet ihn.' : ''}${q[4] ? ' · lässt sich zurücknehmen' : ''}</span></div>`).join('')); }
    const vor = l.join(''); l.length = 0;
    if (!r[15]) l.push(`<p class="kleinp">Hier nicht einstellbar: ${esc(Z.sz[r[16]] || 'nur sichtbar')}</p>`);
    else if (zuTief(r)) l.push(RECHTP.schloss());
    else if (!darf()) { /* der eine Satz steht oben */ }
    else if (z === 'fehlt' && !inP(r) && !inStd(r) && v) l.push(`<div class="paar eng">${kn('eStd:' + i, 'Standard einsetzen (Probe)', 'check', 'neben')}</div>`);
    else if (r[5] === 'zahl') l.push(dreher(r, i));
    else if ((r[5] === 'stufe' || r[5] === 'wahl') && r[14] >= 0) l.push(optionen(r, i));
    const haus = r[18] && typeof HAUS !== 'undefined' && HAUS[r[18]] ? `<button class="mini" data-do="haus:${r[18]}">Zum Gebäude ${esc(HAUS[r[18]].n)}${ico('next')}</button>` : '';
    return { vor, steller: l.join(''), haus, rest: vor.replace(/^<p>[^<]*<\/p>/, '') + haus };
  }
  const kdetail = k => { const max = k[5]; return `<div class="ezd"><dl class="edl"><dt>Auslöser</dt><dd>${esc(Z.ausl[k[10]] || 'nicht gelesen')}</dd><dt>Wie viel allein</dt><dd><b>${Z.stufen[k[4]] || 'nicht gelesen'}</b> · ${Z.hk[HKL[k[6]]] || ''}${max != null ? ` · höchstens Stufe ${max}` : ''}</dd><dt>Wer es bekommt</dt><dd>${esc(k[7].map(p => Z.prof[p]).join(', '))} · ${Z.hk[HKL[k[8]]] || ''}</dd><dt>Bereich</dt><dd>${(Z.ber[k[2]] || [0, ''])[1]}</dd></dl>${k[9] ? '' : '<p class="kleinp">Hier nicht einstellbar: Lohn stellst du im Lohnbereich ein.</p>'}${k[11] && typeof HAUS !== 'undefined' && HAUS[k[11]] ? `<button class="mini" data-do="haus:${k[11]}">Zum Gebäude ${esc(HAUS[k[11]].n)}${ico('next')}</button>` : ''}</div>`; };
  const kzeile = (k, i) => { if (FORM) return FORM.k(k, i); const auf = st.offen === 'k' + i; return `<div class="ez ez-k ${auf ? 'auf' : ''}" style="--t:${C[k[4] >= 4 ? 'mint' : k[4] === 3 ? 'blau' : k[4] === 2 ? 'lila' : 'gelb']}"><button class="ezk" data-do="eAuf:k${i}" aria-expanded="${auf}"><strong>${esc(k[1])}</strong><span class="emk" style="--t:${C.soft}">${['Entscheidung', 'Aktion', 'Meldung'][k[3]] || ''}</span><span class="ew">${Z.stufen[k[4]] || 'nicht gelesen'} · bekommt: ${esc(k[7].map(p => Z.prof[p]).join(', ') || 'niemand')}</span></button>${auf ? kdetail(k) : ''}</div>`; };

  /* ----- warum ein Schritt nicht von allein läuft: die Gründe der App, in vier Familien ----- */
  const sauber = t => String(t || '').replace(/: höchstens Stufe \d\s*(\(nach Ja\))?\s*$/, '').replace(/\s*\([^)]*(\.jsx|\.js|set[A-Z]|update[A-Z]|Notification|PhaseC|Plansperre|FgVorschlaege|GeoLauf|PlanEdit|startStatus)[^)]*\)/g, '').replace(/\bPorte\b/g, 'Tür');
  const FAMF = { selbst: 'blau', schutz: 'gelb', technik: 'rot', mensch: 'soft' };
  function warum() {
    const Pt = Z.pult, og = Object.values(Pt.ohneGrund).reduce((a, b) => a + b, 0), max = Math.max(og, Pt.frei, ...Pt.fam.map(f => f[3]));
    return `<h3>Warum nicht mehr von allein läuft</h3><p>Jeder der ${n0(Pt.schritteN)} Schritte hat in der App eine Obergrenze. Die App nennt den Grund. Tippe eine Gruppe an.</p>`
      + balken('Kann allein laufen', Pt.frei, max, 'mint')
      + Pt.fam.map((f, i) => `<button class="efam" data-do="eFam:${i}" aria-expanded="${st.fam === i}">${balken(f[1], f[3], max, FAMF[f[0]])}</button>${st.fam === i ? `<div class="ezd efd"><p>${f[2]}</p>${f[4].map(q => `<div class="log oz" style="--t:${C[FAMF[f[0]]]}"><i class="pkt"></i><span><b>${n0(q[1])} Schritte</b> · ${esc(sauber(Z.grund[q[0]]))}</span></div>`).join('')}</div>` : ''}`).join('')
      + balken('Meldung an einen Menschen', og, max, 'soft')
      + `<p class="kleinp">Nur eine Gruppe lässt sich öffnen, ohne eine Entscheidung zu ändern: „${Pt.fam[2][1]}“. Das sind ${n0(Pt.fam[2][3])} Schritte, davon ${n0(Pt.technikPlan)} rund um den Wochenplan. Dafür braucht es Arbeit an der App, keine Einstellung.</p>`;
  }

  /* ----- Listen mit Filter und Suche ----- */
  const passt = (t) => { const w = st.such.trim().toLowerCase(); return !w || t.toLowerCase().includes(w); };
  const filR = r => { const z = zust(r); if (st.fil === 'alle') return true; if (st.fil === 'fehlt') return ZU[r[17]] === 'fehlt' && !inP(r) && !inStd(r); if (st.fil === 'std') return z === 'std'; if (st.fil === 'hand') return z === 'hand'; if (st.fil === 'auto') return z === 'auto' || z === 'messung'; if (st.fil === 'zu') return z === 'zu'; if (st.fil === 'probe') return z === 'probe'; if (KL[st.fil]) { const s = r[1] === 'ablauf' ? stand(r) : null; return !!s && s.kl === st.fil; } return true; };
  const rListe = (l) => { const f = l.filter(r => filR(r) && passt(r[3] + ' ' + r[7])); return f.length ? f.slice(0, st.mehr).map(zeile).join('') + (f.length > st.mehr ? `<div class="paar eng">${kn('eMehr', `Weitere ${Math.min(40, f.length - st.mehr)} zeigen (${n0(f.length - st.mehr)} übrig)`, 'next', 'neben')}</div>` : '') : '<p class="kleinp">Dazu gibt es hier keine Einstellung.</p>'; };
  const filter = (l, mehr = []) => { const z = k => l.filter(r => { const a = st.fil; st.fil = k; const j = filR(r); st.fil = a; return j; }).length; const F = [['alle', 'Alle'], ['fehlt', 'Ohne Wert'], ['std', 'In der App noch leer'], ['auto', 'Standard'], ['hand', 'Von der Leitung'], ['zu', 'Lohn'], ['probe', 'In der Probe'], ...mehr]; return `${auswahl('Zeigen', F.map(([k, t]) => [k, t, z(k)]).filter(q => q[2] || q[0] === 'alle').map(([k, t, n]) => ['eFil:' + k, t + ' · ' + n0(n), st.fil === k]), 'wEFil')}<label class="feld esu">Suchen<input type="search" data-esuch value="${esc(st.such).replace(/"/g, '&quot;')}" placeholder="Wort eingeben" aria-label="Einstellung suchen"></label>`; };
  const gruppe = g => R.filter(r => r[2] === g);

  /* ----- Tafeln ----- */
  function ueberblick() {
    const z = zahlen(), b = bild(), b0 = bild0(), A = Z.auf, N = Z.netz, hkl = jeHk(), max = Math.max(z.auto, z.hand, 1), anders = KLL.some(k => b.z[k] !== b0.z[k]);
    const ohneLohn = b.n - b.z.lohn;
    let h = teil(`${chip('Echte Werte · Stand ' + Z.stand + ' Uhr', C.mint)}<h2>Alle Einstellungen</h2><p><b>${n0(z.n)} Einstellungen</b> kennt der Zwilling. ${z.fehlt ? `<b>${n0(z.mitWert)}</b> haben einen Wert, <b style="color:${C.rot}">${n0(z.fehlt)} fehlen</b> in der App.` : z.gefuellt ? `<b>Alle haben einen Wert.</b> ${n0(z.gefuellt)} davon füllt der Entwurf mit dem Standard: In der App sind sie noch leer.` : '<b>Alle haben einen Wert.</b>'}${BW() ? ` Dazu kommen <b>${n0(BW().n)} Betriebswerte</b> der App.` : ''}</p>`
      + balken('Gilt von allein', z.auto, max, 'mint') + balken('Von der Leitung festgelegt', z.hand, max, 'blau') + (z.gefuellt ? balken('Standard, in der App noch leer', z.gefuellt, max, 'mint') : '') + balken('Ohne Wert', z.fehlt, max, 'rot')
      + `<p class="kleinp">Standard zuerst: Jede Einstellung arbeitet mit dem Wert, der von allein gilt, bis jemand sie ändert. Wer ändert, sieht vorher die Wirkung und nennt einen Grund. „Zurück“ heißt: Der Standard gilt wieder. ${n0(z.zu)} Einstellungen gehören zum Lohn und werden nur dort eingestellt.</p>`
      + `<p class="kleinp">Woher die Werte kommen: ${hkl.map(([k, n]) => `${Z.hk[k] || k} ${n0(n)}`).join(' · ')}.</p>`);
    /* was fehlt */
    const F = R.filter(r => ZU[r[17]] === 'fehlt');
    h += teil(`<h3>${z.fehlt ? `Diese ${n0(z.fehlt)} Werte fehlen in der App` : `${n0(F.length)} Werte: mit dem Standard gefüllt`}</h3><p>${z.fehlt ? 'Ohne Frist erinnert der Zwilling niemanden an diesen Schritt, und ohne Gesamtziel leitet er keine Ziele für die Stufen ab. Für jeden gibt es einen Vorschlag.' : `Standard zuerst: In der App sind diese ${n0(F.length)} Werte noch leer. Ohne Frist erinnert der Zwilling niemanden, ohne Gesamtziel leitet er keine Ziele ab. Der Entwurf setzt deshalb den Standard ein. So hat jede der ${n0(z.n)} Einstellungen einen Wert.`}</p>`
      + F.map(zeile).join('')
      + (darf() ? `<div class="paar eng">${z.fehlt ? kn('eStdAlle', `Alle ${n0(z.fehlt)} mit Standard füllen`, 'check', 'neben') : st.mitStd ? kn('eStdAus', `Stand der App zeigen (${n0(F.length)} leer)`, 'undo', 'neben') : ''}${z.probe ? kn('eLeer', 'Probe leeren', 'undo', 'neben') : ''}</div><p class="kleinp">Soll, Abläufe und Motoren stellt nur der Administrator ein. Jede Änderung steht im Verlauf und lässt sich zurücknehmen. Im Entwurf wird nichts gespeichert.</p>` : ''), 'eng');
    if (BW()) h += BW().kurz();
    /* läuft damit alles von allein? */
    h += teil(`<h3>Läuft damit alles von allein?</h3><p>Die Stufe steht fast überall auf dem Höchsten: <b>${n0(Z.pult.summe.amMaximum)} von ${n0(Z.pult.summe.ablaeufe)}</b> Abläufen (ohne Lohn). Was der Zwilling damit tut, bestimmt die Obergrenze jedes Schritts${anders ? ' · <b style="color:' + C.lila + '">mit deiner Probe gerechnet</b>' : ''}:</p>`
      + KLL.map(k => balken(KL[k][0], b.z[k], b.n, KL[k][1], anders && b.z[k] !== b0.z[k] ? ` (heute ${n0(b0.z[k])})` : '')).join('')
      + `<p class="kleinp">${n0(b.z.allein)} von ${n0(ohneLohn)} Abläufen erledigt er allein, bei ${n0(b.z.ja)} genügt dein Ja, bei ${n0(b.z.vorschlag)} macht er einen Vorschlag. Bei ${n0(b.z.signal)} meldet er nur: Dort führt ein Mensch den Schritt aus (${n0(Z.pult.schritteDeckel['1'])} von ${n0(Z.pult.schritteN)} Schritten). Das ist keine Einstellung, sondern die Grenze des Schritts.</p><p class="kleinp">Von den ${n0(Z.pult.schritteN)} Schritten kann der Zwilling ${n0(Z.pult.frei)} allein ausführen. ${n0(Z.pult.fam[0][3])} erledigt die App schon selbst. ${n0(Z.pult.fam[1][3])} sind bewusst geschützt. ${n0(Z.pult.fam[3][3])} kann nur ein Mensch. Für ${n0(Z.pult.fam[2][3])} hat die App noch keinen Schreibweg: Das ist Arbeit an der App.</p>`
      + (b.z.aus || P.ausf.projekte ? `<div class="vgl"><b>Projekte</b><p>${Z.selbst ? esc((Z.selbst.find(q => q[0] === 'projekte') || [])[2] || 'Kein eigener Grund eingetragen') : 'Grund nicht gelesen'}. ${P.ausf.projekte ? 'In der Probe handelt er hier selbst.' : `Für ${n0(b.z.aus)} Abläufe ist das selbstständige Handeln ausgeschaltet: Der Zwilling meldet dort nur.`}</p>${RECHTP.tief() ? `<label class="haken"><input type="checkbox" data-do-check="eAusf:projekte" ${P.ausf.projekte ? 'checked' : ''}>Probe: Was wäre, wenn auch Projekte von allein liefen?</label>` : ''}${P.ausf.projekte ? `<p>Dann: ${n0(b.d.projekte.allein)} allein, ${n0(b.d.projekte.ja)} nach Ja, ${n0(b.d.projekte.vorschlag)} mit Vorschlag, ${n0(b.d.projekte.signal)} nur Meldung. Mehr lässt die Obergrenze der Schritte nicht zu.</p>` : ''}</div>` : '')
      + `<div class="paar eng">${kn('eTab:4', 'Stufen ansehen', 'next', 'neben')}${kn('mauto:0', 'Autopilot ansehen', 'next', 'neben')}</div>`, 'eng');
    /* was gerade wartet */
    const stT = { vorschlag: 'Vorschläge: ein Mensch entscheidet', wartet_ja: 'warten auf ein Ja', einspruch_frist: 'läuft von allein, wenn niemand widerspricht' };
    h += !A || !A.n ? teil(`<h3>Was gerade wartet</h3><p>${A ? 'Im Moment wartet nichts.' : NG}</p>`, 'eng') : teil(`<h3>Was gerade wartet</h3><p><b>${n0(A.n)} Aufträge</b> hat der Zwilling vorbereitet, alle zwischen ${A.von} und ${A.bis.slice(0, 10) === A.von.slice(0, 10) ? A.bis.slice(12) : A.bis} Uhr. Entschieden: ${n0(A.entschieden)}. Ausgeführt: ${n0(A.ausgefuehrt)}.</p>`
      + A.status.map(q => balken(stT[q[0]] || q[0], q[1], A.n, q[0] === 'vorschlag' ? 'lila' : q[0] === 'wartet_ja' ? 'blau' : 'mint')).join('')
      + A.jeAblauf.map(q => `<div class="log oz" style="--t:${C[q[1] === 'vorschlag' ? 'lila' : q[1] === 'wartet_ja' ? 'blau' : 'mint']}"><i class="pkt"></i><span><b>${n0(q[3])} × ${esc(q[0])}</b><br>Stufe ${q[2]}: ${Z.stufen[q[2]]}${q[1] === 'einspruch_frist' ? ` · Einspruch möglich bis ${A.einspruchBis} Uhr` : ''}</span></div>`).join('')
      + `<p class="kleinp">Sie warten nicht, weil etwas falsch eingestellt ist: Diese Schritte dürfen höchstens vorgeschlagen oder nach einem Ja ausgeführt werden.</p>`, 'eng');
    /* was der App fehlt, damit alles gerechnet wird */
    h += teil(`<h3>Was der App noch fehlt, damit alles gerechnet wird</h3>` + LUECKEN().map(q => `<div class="log oz" style="--t:${C[q[2]]}"><i class="pkt"></i><span><b>${q[0]}</b><br>${q[1]}</span></div>`).join('') + `<p class="kleinp">Der Zwilling rechnet trotzdem weiter und sagt, was fehlt. Ein fehlender Betrag wird nie zu 0 €.</p>`, 'eng');
    return h;
  }
  const LUECKEN = () => { const l = [], G = typeof AN !== 'undefined' && AN.geld ? AN.geld : {}; const hl = EINST_HALT(), uk = (hl && hl.uk) || null;
    l.push(['Preis für eine Nacht in der Unterkunft', G.bett != null ? `In der Probe angenommen: ${komma(G.bett)} € je Nacht. In der App steht kein Preis.` : 'In der App steht kein Preis. Kosten mit Übernachtung bleiben deshalb „unvollständig“. In der Simulation „Geld“ kannst du einen Wert annehmen.', G.bett != null ? 'lila' : 'gelb']);
    l.push(['Fahrzeit', 'Eine Fahrzeit ist nie gemessen. Der Zwilling schätzt sie aus den gelesenen Kilometern (' + KOSTEN.tempoT() + ').', 'gelb']);
    l.push(['Entfernung zur Baustelle', 'Nur für einen Teil der Paare aus Person und Baustelle ist eine eigene Entfernung hinterlegt. Sonst gilt die Schätzung nach den Fahrten der Kollegen, als „geschätzt“ gekennzeichnet.', 'gelb']);
    l.push(['Unterkünfte', uk && uk.gelesen ? `${n0(uk.n)} Unterkünfte mit Belegung gelesen.${uk.n ? '' : ' Ob ein Bett frei ist, lässt sich deshalb nicht prüfen.'}` : hl ? 'nicht gelesen' : 'wird gerade gelesen …', uk && uk.n ? 'mint' : 'gelb']);
    l.push(['Arbeitskosten', 'Lohn ist geschlossen: Der Zwilling liest keinen einzelnen Lohn. Mehrkosten zeigt er deshalb „ohne Lohn“.', 'soft']);
    return l; };
  const kopfListe = (titel, satz, l, mehr) => teil(`<h3>${titel} · ${n0(l.length)}</h3><p>${satz}</p>${filter(l, mehr)}`, 'eng') + `<div class="teil eng" id="eliste">${rListe(l)}</div>`;
  function selbst() {
    const b = bild(), b0 = bild0(), anders = KLL.some(k => b.z[k] !== b0.z[k]), S0 = R.filter(r => r[1] === 'selbst'), A = R.filter(r => r[1] === 'ablauf'), G = R.filter(r => r[1] === 'netz' || r[1] === 'schwelle');
    const klF = KLL.map(k => [k, KL[k][0]]);
    return teil(`<h3>Überall und je Bereich</h3><p>Eine Stufe gilt überall. Jeder Bereich kann eine eigene haben. Lohn bleibt außen.</p>${S0.map(zeile).join('')}`, 'eng')
      + teil(`<h3>Was der Zwilling damit tut${anders ? ' · Probe' : ''}</h3>` + KLL.map(k => balken(KL[k][0], b.z[k], b.n, KL[k][1], anders && b.z[k] !== b0.z[k] ? ` (heute ${n0(b0.z[k])})` : '')).join('')
        + `<div class="etab"><div class="eth"><span>Bereich</span>${KLL.slice(0, 4).map(k => `<span style="color:${C[KL[k][1]]}">${KL[k][0]}</span>`).join('')}</div>${Z.doml.filter(d => d[0] !== 'lohn').map(d => { const q = b.d[d[0]] || leerK(); return `<div class="etr"><span>${DOMN[d[0]] || d[1]}${q.aus ? ' · handelt nicht selbst' : ''}</span>${KLL.slice(0, 4).map(k => `<span>${n0(k === 'signal' ? q.signal + q.aus : q[k])}</span>`).join('')}</div>`; }).join('')}</div><p class="kleinp">Lohn: ${n0(b.z.lohn)} Abläufe, geschlossen.</p>`, 'eng')
      + teil(warum(), 'eng')
      + kopfListe('Abläufe', 'Jeder Ablauf mit seiner Stufe, seiner Obergrenze und dem Grund dafür.', A, klF)
      + teil(`<h3>Grenzen für selbstständiges Handeln · ${n0(G.length)}</h3>${G.map(zeile).join('')}`, 'eng');
  }
  function aufgaben() {
    const w = st.such.trim().toLowerCase(), l = K.map((k, i) => [k, i]).filter(([k]) => (st.ber < 0 || k[2] === st.ber) && (!st.kl || String(k[4]) === st.kl) && (!w || k[1].toLowerCase().includes(w)));
    const jeSt = [4, 3, 2, 1, 5].map(s => [s, K.filter(k => k[4] === s && (st.ber < 0 || k[2] === st.ber)).length]).filter(q => q[1]);
    return teil(`<h3>Aufgaben · ${n0(K.length)}</h3><p>Jede Entscheidung, jeder Handgriff und jede Meldung der App: wer sie bekommt und wie viel der Zwilling dabei allein macht. Das sind zwei Einstellungen je Aufgabe, zusammen ${n0(2 * K.length)}.</p><div class="wahlf2">${auswahl('Bereich', [['eBer:-1', 'Alle · ' + n0(K.length), st.ber < 0], ...Z.ber.map((b, i) => ['eBer:' + i, b[1], st.ber === i, 0, K.filter(k => k[2] === i).length]).filter(q => q[4]).map(q => [q[0], q[1] + ' · ' + n0(q[4]), q[2]])], 'wEBer')}${auswahl('Stufe', [['eKl:', 'Alle', !st.kl], ...jeSt.map(q => ['eKl:' + q[0], Z.stufen[q[0]] + ' · ' + n0(q[1]), st.kl === String(q[0])])], 'wEKl')}</div><label class="feld esu">Suchen<input type="search" data-esuch value="${esc(st.such).replace(/"/g, '&quot;')}" placeholder="Wort eingeben" aria-label="Aufgabe suchen"></label>`, 'eng')
      + `<div class="teil eng" id="eliste">${l.length ? l.slice(0, st.mehr).map(([k, i]) => kzeile(k, i)).join('') + (l.length > st.mehr ? `<div class="paar eng">${kn('eMehr', `Weitere ${Math.min(40, l.length - st.mehr)} zeigen (${n0(l.length - st.mehr)} übrig)`, 'next', 'neben')}</div>` : '') : '<p class="kleinp">Dazu gibt es hier keine Aufgabe.</p>'}</div>`;
  }
  function schalter() {
    const N = Z.netz, U = Z.uhr, Ky = Z.key, G = ['starten', 'erinnern', 'schliessen', 'weitergeben'], GT = { starten: 'Starten', erinnern: 'Erinnern', schliessen: 'Schließen', weitergeben: 'Weitergeben' }, NS = ['Aus', 'Schlägt vor', 'Macht es, wenn niemand widerspricht', 'Macht es sofort'];
    const AP = { 'autopilot:plan_1214': 'Planung', 'autopilot:komm_1214': 'Kommunikation', 'autopilot:res_1214': 'Ressourcen', 'autopilot:terrain_1214': 'Mitarbeiter & Baustelle', 'autopilot:verw_1214': 'Verwaltung', 'autopilot:ln_1214': 'Leistungsnachweise', 'autopilot:geld_1214': 'Geld', 'zwilling:autopilot_1214': 'Autopilot des Zwillings', 'netz:motor_1201': 'Selbstständiges Handeln', 'netz:stufen_1201': 'Stufen für selbstständiges Handeln', 'netz:stufe3_vorschlag_1204': 'Stufe 3 als Vorschlag', 'vernetzung:ausfuehrer_1217': 'Handgriffe ausführen', 'concept:v2_ein_ausfuehrer_1219': 'Jeder Handgriff nur einmal' };
    return teil(`<h3>Die Uhr</h3><dl class="edl"><dt>Autopilot des Zwillings</dt><dd>${U ? zeiten([['an seit', U.anSeit, 'Beginn'], ['letzter Durchgang', U.letzterLauf, 'letzter Durchgang']]) : NG}</dd><dt>Selbstständiges Handeln</dt><dd>${N ? zeiten([['an seit', N.uhr.anSeit, 'Beginn'], ['handelt wirklich seit', N.uhr.echtSeit, 'erstes echtes Handeln'], ['letzter Durchgang', N.uhr.letzterLauf, 'letzter Durchgang']]) : NG}</dd><dt>Im Entwurf</dt><dd>Die Uhr des Entwurfs steht: Er ist nicht verbunden und zeigt die Kopie von ${Z.stand} Uhr.</dd></dl>`, 'eng')
      + (!N ? teil(`<h3>Wie viel er selbst darf</h3><p>${NG}</p>`, 'eng') : teil(`<h3>Wie viel er selbst darf</h3><p>${N.stufeMax == null || N.stufeMax === '' ? 'Für jeden der vier Handgriffe gilt eine eigene Stufe. Die höchste erlaubte ist nicht gelesen.' : `Für jeden der vier Handgriffe gilt eine Stufe von 0 bis ${N.stufeMax}.`} Eigene Stufen je Ablauf, Schritt oder Signal: ${N.eigeneZeilen == null ? 'nicht gelesen' : n0(N.eigeneZeilen)}.${N.eigeneZeilen === 0 ? ' Es gilt also überall der Standard.' : ''}</p><dl class="edl">${G.map(g => { const v = (N.stufenStandard || {})[g]; return `<dt>${GT[g]}</dt><dd>${v == null ? 'nicht gelesen' : `Stufe ${v}: ${NS[v] || ''}`}</dd>`; }).join('')}<dt>Einspruch</dt><dd>${N.einspruchStd == null ? 'nicht gelesen' : n0(N.einspruchStd) + ' Stunden'}</dd><dt>Je Durchgang</dt><dd>${(l => (l.length ? l.join(' · ') : 'Grenzen nicht gelesen'))([[N.maxAktionen, x => `höchstens ${x} Handgriffe`], [N.maxGlocken, x => `höchstens ${x} Meldungen`], [N.maxGlockenTag, x => `je Person höchstens ${x} Meldungen am Tag`]].filter(q => q[0] != null && q[0] !== '').map(q => q[1](q[0])))}</dd><dt>Zuletzt geändert</dt><dd>${N.fassung || N.geaendert ? [N.fassung ? esc(N.fassung) : '', N.geaendert ? 'vom ' + um(N.geaendert) : '', esc(N.grund || '')].filter(Boolean).join(' · ') : 'nicht gelesen'}</dd></dl><p class="kleinp">Geschützte Schritte bleiben gedeckelt, auch bei Stufe 3: Lohn 0, Geld, Person, Unterschrift, Kunde und alles, was sich nicht zurücknehmen lässt, höchstens 1.</p>`, 'eng'))
      + (!Ky ? teil(`<h3>Schalter</h3><p>${NG}</p>`, 'eng') : teil(`<h3>Schalter · ${n0(Ky.n)}</h3>` + balken('An', Ky.an, Ky.n, 'mint') + balken('Aus', Ky.aus, Ky.n, 'gelb') + balken('Andere Werte', Ky.andere, Ky.n, 'soft')
        + `<p>Diese Schalter gehören zum selbstständigen Arbeiten:</p>` + Ky.autopilot.map(q => `<div class="log oz" style="--t:${C[q[1] === 'an' ? 'mint' : 'gelb']}"><i class="pkt"></i><span><b>${AP[q[0]] || q[0]}</b> · ${q[1] === 'an' ? 'an' : 'aus'}${q[0] === 'autopilot:geld_1214' ? ' · so entschieden: Geld läuft nicht von allein' : ''}</span></div>`).join('')
        + `<p class="kleinp">${n0(Ky.aus)} Schalter sind bewusst aus. Sie bleiben aus, bis die Geschäftsführung es anders entscheidet.</p>`, 'eng'))
      + teil(`<h3>Register der Stellgrößen · ${n0(Z.stell.n)}</h3><p>Alles, was sich in der App stellen lässt, auch Handgriffe und Sperren. Werte: einstellbar mit Zahl, Wahl, Schalter oder Stufe.</p><div class="etab e5"><div class="eth"><span>Teil</span><span>Alle</span><span>Werte</span><span>mit Standard</span><span>Sperren</span></div>${Z.stell.teile.map(t => `<div class="etr"><span>${esc(t[0])}</span><span>${n0(t[1])}</span><span>${n0(t[2])}</span><span>${n0(t[3])}</span><span>${n0(t[6])}</span></div>`).join('')}</div><p class="kleinp">Ein Wert ohne Standard im Register ist kein leerer Wert: Dort wählt der Mensch in einem Formular, oder der Wert kommt aus dem Bereich. Welche Werte wirklich leer sind, steht im Überblick.</p>`, 'eng');
  }
  function hausTab() {
    const h = st.haus, l = R.filter(r => r[18] === h), k = K.map((x, i) => [x, i]).filter(([x]) => x[11] === h), w = st.such.trim().toLowerCase(), kf = k.filter(([x]) => !w || x[1].toLowerCase().includes(w));
    return kopfListe('Einstellungen', `Alles, was zu ${esc(HAUSN[h] || h)} gehört.`, l) + (BW() ? BW().haus(h) : '') + (k.length ? `<div class="teil eng"><h3>Aufgaben · ${n0(k.length)}</h3>${kf.slice(0, st.mehr).map(([x, i]) => kzeile(x, i)).join('')}${kf.length > st.mehr ? `<div class="paar eng">${kn('eMehr', 'Weitere zeigen', 'next', 'neben')}</div>` : ''}</div>` : '');
  }
  function tafel() {
    if (lohnProfil()) return teil(`<button class="mini" data-do="eZu">${ico('back')}Zurück</button><h2>Alle Einstellungen</h2><p>Lohn stellst du im Lohnbereich ein, nicht hier. Der Zwilling führt im Lohn nichts aus.</p>`);
    const z = zahlen(), np = Object.keys(P.w).length + Object.keys(P.ausf).length, hn = st.haus ? HAUSN[st.haus] || '' : '';
    const kopf = teil(`<button class="mini" data-do="eZu">${ico('back')}Zurück</button>${hn ? `<h2>Einstellen: ${esc(hn)}</h2>` : ''}${funktionen('Alle Einstellungen', [...(hn ? [['eTab:99', esc(hn), 1]] : []), ...TABS.map((t, i) => ['eTab:' + i, t, !hn && (st.tab === i || (st.tab === 8 && !i)), '', '', i && i < 5 ? n0(R.filter(r => r[2] === i - 1).length) : i === 5 ? n0(2 * K.length) : i === 6 && BW() ? n0(BW().n) : '']), ...RECHTP.freigabe()])}`, 'eng');
    const koerper = hn ? hausTab() : st.tab === 0 ? ueberblick() : st.tab === 1 ? kopfListe('Ziele', 'Was erreicht werden soll: je Stufe der Kette, je Bedingung, je Profil.', gruppe(0)) : st.tab === 2 ? kopfListe('Wer macht es, wer springt ein', 'Wer ein Profil trägt und wer einspringt, wenn die Person fehlt.', gruppe(1)) : st.tab === 3 ? kopfListe('Regeln und Fristen', 'Wie lange ein Schritt dauern darf, wann erinnert und wann weitergegeben wird.', gruppe(2)) : st.tab === 4 ? selbst() : st.tab === 5 ? aufgaben() : st.tab === 6 ? (BW() ? BW().tab() : teil('<h3>Betriebswerte</h3><p>nicht gelesen</p>', 'eng')) : st.tab === 8 ? ueberblick() : schalter();
    const fuss = np && darf() ? `<div class="tun">${kn('eJa', `${zahl(np, 'Änderung', 'Änderungen')} der Probe übernehmen`, 'check')}${kn('eLeer', 'Probe leeren', 'undo', 'neben')}</div>` : P.fest.length ? `<div class="tun"><p class="kleinp">In dieser Probe übernommen: ${zahl(P.fest.reduce((a, f) => a + f.n, 0), 'Einstellung', 'Einstellungen')}. ${ENTW}</p>${kn('eRueck', 'Übernahme zurücknehmen', 'undo', 'neben')}</div>` : '';
    return kopf + koerper + fuss;
  }

  /* ----- Befehle ----- */
  const neu = () => { tafelR(); if (typeof AUTO !== 'undefined' && AUTO.neuRechnen) try { if (AUTO.rechteNeu) AUTO.rechteNeu(); AUTO.neuRechnen(); } catch (x) { /* der Autopilot rechnet beim nächsten Öffnen */ } };
  const grundwert = r => (st.mitStd && ZU[r[17]] === 'fehlt' && vorschlag(r) ? vorschlag(r)[2] : r[6]), setze = (r, v) => { if (v === grundwert(r)) delete P.w[r[0]]; else P.w[r[0]] = v; };
  ACT.einstAlle = (n, v) => { st.von = S.einst && S.einst !== '*' ? S.einst : ''; st.haus = v && HAUSN[v] ? v : ''; if (!st.haus && v !== undefined && v !== '' && !isNaN(n)) st.tab = n; st.fil = 'alle'; st.such = ''; st.mehr = innerWidth < 701 ? 12 : 40; st.offen = ''; S.auto = 0; S.einst = '*'; tafelR(true); };
  ACT.eZu = () => { S.einst = st.von || ''; st.von = ''; st.haus = ''; tafelR(true); };
  ACT.eTab = n => { st.haus = ''; st.tab = n > (DOS.an ? 8 : 7) ? 0 : n; st.fil = 'alle'; st.such = ''; st.mehr = innerWidth < 701 ? 12 : 40; st.offen = ''; st.ber = -1; st.kl = ''; tafelR(true); };
  ACT.eFil = (n, v) => { st.fil = v || 'alle'; st.mehr = innerWidth < 701 ? 12 : 40; st.offen = ''; tafelR(); };
  ACT.eBer = n => { st.ber = n; st.mehr = innerWidth < 701 ? 12 : 40; st.offen = ''; tafelR(); };
  ACT.eKl = (n, v) => { st.kl = v || ''; st.mehr = innerWidth < 701 ? 12 : 40; st.offen = ''; tafelR(); };
  ACT.eAuf = (n, v) => { st.offen = st.offen === v ? '' : v; tafelR(); };
  ACT.eMehr = () => { st.mehr += 40; tafelR(); };
  ACT.eFam = n => { st.fam = st.fam === n ? -1 : n; tafelR(); };
  ACT.eStd = n => { const r = R[n], v = vorschlag(r); if (!r || !v || !frei(r)) return; P.w[r[0]] = v[2]; PROT.neu({ art: 'annahme', titel: `Einstellung in der Probe: ${r[3]} = ${v[3]} (${v[5]})`, wer: 'du' }); neu(); };
  ACT.eStdAlle = () => { if (!darf() || st.mitStd) return; st.mitStd = true; const n = R.filter(inStd).length; PROT.neu({ art: 'annahme', titel: `${zahl(n, 'fehlender Wert', 'fehlende Werte')} mit dem Standard gefüllt`, wer: 'du' }); toast(`${zahl(n, 'Wert', 'Werte')} mit dem Standard gefüllt. Nichts ist gespeichert.`); neu(); };
  ACT.eStdAus = () => { if (!darf() || !st.mitStd) return; st.mitStd = false; PROT.neu({ art: 'annahme', titel: `Stand der App gezeigt: ${zahl(Z.fehlt.length, 'Wert ist', 'Werte sind')} in der App leer`, wer: 'du' }); toast('Du siehst jetzt den Stand der App. Nichts ist gespeichert.'); neu(); };
  ACT.eDreh = (n, v, w) => { const r = R[n]; if (!r || !frei(r) || !r[15]) return; const s = r[13] || 1, a = wert(r), b = a == null ? (r[11] != null ? r[11] : 0) : a + (+w) * s; if ((r[11] != null && b < r[11]) || (r[12] != null && b > r[12])) return; setze(r, b); neu(); };
  ACT.eWahl = (n, v, w) => { const r = R[n], o = (Z.opt[r[14]] || [])[+w]; if (!r || !o || !frei(r) || !r[15] || o[2]) return; setze(r, o[0]); neu(); };
  ACT.eWeg = n => { const r = R[n]; if (r) delete P.w[r[0]]; neu(); };
  ACT.eAusf = (n, v) => { if (!RECHTP.tief()) return; if (P.ausf[v]) delete P.ausf[v]; else P.ausf[v] = 1; neu(); };
  ACT.eLeer = () => { P.w = {}; P.ausf = {}; if (BW()) BW().leer(); toast(st.mitStd ? 'Die Probe der Einstellungen ist leer. Es gilt wieder der Entwurf: die Werte der App, was leer ist mit dem Standard.' : 'Die Probe der Einstellungen ist leer. Es gelten wieder die Werte der App.'); neu(); };
  ACT.eJa = () => { const l = Object.keys(P.w).map(id => rid(id)).filter(Boolean), a = Object.keys(P.ausf); if (!l.length && !a.length) return; const b = bild(), b0 = bild0(), anders = KLL.filter(k => b.z[k] !== b0.z[k]);
    fenster('Diese Einstellungen übernehmen?', `<p>Du siehst zuerst, was sich ändert. ${EINAPP.geht() ? 'Die Probe selbst speichert nichts.' : 'Im Entwurf wird nichts in die App geschrieben.'}</p>` + l.slice(0, 14).map(r => `<div class="log oz" style="--t:${C.lila}"><i class="pkt"></i><span><b>${esc(r[3])}</b><br>${esc(r[7])} → ${esc(text(r))}</span></div>`).join('') + (l.length > 14 ? `<p class="kleinp">und ${n0(l.length - 14)} weitere</p>` : '') + a.map(d => `<div class="log oz" style="--t:${C.lila}"><i class="pkt"></i><span><b>Selbstständig handeln: ${DOMN[d] || d}</b><br>aus → an</span></div>`).join('')
      + (anders.length ? `<p><b>Wirkung auf die Abläufe:</b> ${anders.map(k => `${KL[k][0]}: ${n0(b0.z[k])} → ${n0(b.z[k])}`).join(' · ')}.</p>` : '<p>An dem, was der Zwilling allein tut, ändert das nichts.</p>')
      + `<p class="kleinp">${EINAPP.geht() ? '' : 'In der App nennst du dazu einen Grund (3 bis 300 Zeichen). '}Jede Änderung steht im Verlauf und lässt sich zurücknehmen. Geld und Lohn: nur mit Ja der Geschäftsführung.</p>${a.length && EINAPP.geht() ? '<p class="kleinp">Ob ein Bereich selbst handelt, kannst du hier nur in der Probe umschalten.</p>' : ''}${EINAPP.knopf('alle')}<div class="paar">${kn('eFertig', 'Übernehmen (Probe)', 'check', EINAPP.geht() ? 'neben' : '')}${kn('zu', 'Nichts ändern', 'back', 'neben')}</div>`); };
  ACT.eFertig = () => { const n = Object.keys(P.w).length + Object.keys(P.ausf).length; P.fest.push({ n, w: { ...P.w }, ausf: { ...P.ausf }, um: new Date() }); PROT.neu({ art: 'annahme', titel: `${zahl(n, 'Einstellung', 'Einstellungen')} in der Probe übernommen`, wer: 'du' }); zuF(); tafelR(true); toast(`Im Entwurf übernommen. ${ENTW}`, ['eRueck', 'Zurücknehmen']); };
  ACT.eRueck = () => { if (!P.fest.length) return; P.fest.pop(); P.w = {}; P.ausf = {}; $('toast').hidden = true; PROT.neu({ art: 'zurueck', titel: 'Übernahme der Einstellungen zurückgenommen. Es gelten wieder die Werte der App.', wer: 'du' }); toast('Zurückgenommen. Es gelten wieder die Werte der App.'); neu(); };
  document.addEventListener('input', e => { const x = e.target; if (!x.dataset || !('esuch' in x.dataset)) return; st.such = x.value; st.mehr = innerWidth < 701 ? 12 : 40; st.offen = ''; clearTimeout(EINST_T); EINST_T = setTimeout(() => { tafelR(); const f = document.querySelector('[data-esuch]'); if (f) { f.focus(); try { f.setSelectionRange(f.value.length, f.value.length); } catch (y) { /* Suchfeld ohne Auswahl */ } } }, 220); });
  TAFEL.push([() => S.einst === '*', tafel]);
  /* Was in der App inzwischen gilt oder dort nicht mehr steht, ist keine Probe mehr */
  const putzen = () => { for (const id of Object.keys(P.w)) { const r = rid(id); if (!r || P.w[id] === r[6]) delete P.w[id]; } };
  /* für die anderen Tafeln */
  const jeHaus = h => R.filter(r => r[18] === h).length + 2 * K.filter(k => k[11] === h).length + (BW() ? BW().jeHaus(h) : 0);
  const stufeGlobal = () => glob(), stufeBereich = b => berSt(b), stufeDom = d => berSt(BER[d] || d), ausfuehrer = d => !(Z.pult.wirkung && Z.pult.wirkung[d] === false) || !!P.ausf[d];
  return { da: true, nr: r => idx.get(r[0]), teile, kdetail, darf, neu, form: f => { FORM = f; }, Z, st, P, putzen, wertText, tafel, zahlen, bild, bild0, stand, rid, wert, text, jeHaus, stufeGlobal, stufeBereich, stufeDom, ausfuehrer, KL, KLL, zuTief };
})();
let EINST_T = 0;
