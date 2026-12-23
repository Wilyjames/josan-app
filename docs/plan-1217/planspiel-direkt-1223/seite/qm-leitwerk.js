/* ---------- LEITWERK DES QUALITY MANAGERS (Chef, 23.12.2026, 18:59) ----------
   „Der Quality Manager soll alles haben, um dafür zu sorgen, dass alles normal läuft.“ Eine Frage steht oben: Läuft alles so, wie es soll? Darunter die Antwort in einem Satz und seine Teile, das Dringende zuerst.
   Daten: REST.qm (App: src/modules/audit/qmLeitwerk.js, dieselbe Funktion wie in der QM-Übersicht ; Form: prets/QM-FORM.md). Hier wird nichts gezählt, was dort nicht steht: Jede Zahl öffnet genau ihre Liste.
   Fehlt REST.qm (ältere App, kein Recht), bleibt der Überblick, wie er ist.
   Gesten: Der Hauptknopf öffnet den Bildschirm der App (gesten.js). „Als Abweichung festhalten“ und „Nachfassen“ gibt es erst, wenn die App ihre Marke setzt ; geschrieben wird nur dort, nach einem Ja. */
const QMLEIT = (() => {
  const Q = () => REST.qm || null, da = () => S.profil === 'qm' && !!(Q() || (BALD && !REST.pr)), L = x => (Array.isArray(x) ? x : []), tsd = n => n.toLocaleString('de-DE'), gross = t => String(t || '').replace(/^./, c => c.toUpperCase());
  const MARKE = 'josan-planspiel-qm-an', kann = () => { try { return S.profil === 'qm' && /^https?:$/.test(location.protocol) && sessionStorage.getItem(MARKE) === '1'; } catch (e) { return false; } };
  const HEUTE = () => ZUSATZ.kern.heute, tage = t => Math.round((Date.parse(HEUTE() + 'T12:00:00Z') - Date.parse(t + 'T12:00:00Z')) / 864e5), de = t => (t ? t.split('-').reverse().join('.') : ''), wer = q => PN[PKEY[q.wer]] || 'nicht eingetragen';
  const KURZ = { 1: 'Sicherheit', 2: 'Abläufe', 3: 'Mängel', 5: 'Nachweise', 0: 'Weiteres' }, WEG = ['Festgestellt', 'Bewertet', 'Maßnahme', 'Wirkung', 'Geschlossen'];
  let flach = null, zu = null; const alle = () => { if (zu !== Q()) { zu = Q(); flach = L(zu && zu.t).flatMap(t => L(t.l).map(q => ({ ...q, teil: t.t }))); } return flach; }, teilV = n => alle().map((q, i) => ({ q, i })).filter(x => x.q.teil === n);
  /* ---------- Worte eines Falls ---------- */
  const titel = q => (q.weg != null ? q.t : q.a + (q.wen ? ': ' + q.wen : q.ob ? ': ' + q.ob : '')) + (q.st > 1 ? ` (${tsd(q.st)})` : '');
  const tagT = t => { const n = -tage(t); return n === 0 ? 'heute' : n === 1 ? 'morgen' : n === -1 ? 'gestern' : `${KLAR.tagName(t)}${/\d/.test(KLAR.tagName(t)) ? '' : ', ' + de(t).slice(0, 6)}`; };
  const fristT = q => (!q.bis ? 'keine Frist eingetragen' : q.ue ? `seit ${zahl(tage(q.bis), 'Tag', 'Tagen')} über der Frist` : q.tag === q.bis ? `Schicht ${tagT(q.bis)}` : `Frist ${tagT(q.bis)}`);
  /* Eine Zeile je Sache: was, wo, wann. Warum, Folge und wer dran ist stehen im Blatt (Chef, 23.12., 19:40: nichts, was die Seite füllt). */
  const kurzT = q => (q.mal > 1 ? `<span class="qmu">${q.mal}. Mal in 30 Tagen</span>` : q.ue ? `<span class="qmu">${zahl(tage(q.bis), 'Tag', 'Tage')} zu spät</span>` : q.weg != null && !q.bis ? q.a : !q.bis ? 'ohne Frist' : fristT(q));
  const zeile = ({ q, i }) => `<button class="zeile folge uebz qmz" data-do="qmF:${i}" style="--t:${TC[q.z] || C.soft}"><i class="pkt"></i><strong>${titel(q)}<small>${kurzT(q)}${q.wo ? ' · ' + q.wo : ''}</small></strong><span class="st">${ico('next')}</span></button>`;
  /* ---------- Listen ---------- */
  const lz = ({ q, i }) => ({ t: titel(q), u: [q.wo, fristT(q), 'dran: ' + wer(q)].filter(Boolean).join(' · '), z: q.z, d: -1, i: q.teil === 3 ? 'shield' : q.teil === 5 ? 'doc' : 'warn', do: 'qmF:' + i });
  function liste(k, i) {
    const [t, r] = String(k).split('-'), l = teilV(+t).filter(x => r === 'alle' || x.q.r === r); if (!l.length) return; const name = r === 'alle' ? L(Q().t).find(x => x.t === +t).n : l[0].q.a, ue = l.filter(x => x.q.ue), rest = l.filter(x => !x.q.ue);
    const v = ue.length && rest.length ? [{ n: 'Alle', l: l.map(lz) }, { n: 'Über der Frist', l: ue.map(lz) }, { n: 'Noch in der Frist', l: rest.map(lz) }] : [{ n: 'Alle', l: l.map(lz) }];
    return UEBER.liste(`${name}: ${tsd(l.length)}`, 'qmL', k, v, i, `Stand ${UM} Uhr. Das Älteste zuerst.${l[0].q.so && r !== 'alle' ? ' Wenn niemand etwas tut: ' + l[0].q.so : ''}`);
  }
  const gruppe = (t, l) => { const m = new Map(); l.forEach(x => { if (!m.has(x.q.r)) m.set(x.q.r, []); m.get(x.q.r).push(x); }); const g = [...m].map(([r, y]) => ({ r, y, ue: y.filter(x => x.q.ue).length, rot: y.some(x => x.q.z === 'x') })).sort((a, b) => b.ue - a.ue || b.y.length - a.y.length);
    return g.slice(0, 3).map(q => (q.y.length === 1 ? zeile(q.y[0]) : `<button class="zeile folge uebz qmz" data-do="qmL:${t}-${q.r}:0" data-n="${q.y.length}" style="--t:${q.ue || q.rot ? C.rot : C.gelb}"><i class="pkt"></i><strong>${q.y[0].q.a}<small>${q.ue ? `<span class="qmu">${tsd(q.ue)} zu spät</span>, bis ${zahl(tage(q.y[0].q.bis), 'Tag', 'Tage')}` : 'alle in der Frist'}</small></strong><span class="st"><b>${tsd(q.y.length)}</b>${ico('next')}</span></button>`)).join(''); };
  /* ---------- Teil 2: wie die Schritte wirklich laufen ---------- */
  function schritteT() {
    const F = LIEGT.fristen(), l = typeof KETTEN !== 'undefined' ? KETTEN.laufend() : null, f = F && F.da ? F.l.filter(q => q.von) : [], z = (d, t, u, r, c) => `<button class="zeile folge uebz" data-do="${d}"><strong>${t}<small>${u}</small></strong><span class="st"><b style="color:${c}">${r}</b>${ico('next')}</span></button>`, spaet = l ? l.filter(x => x.tage) : [], sp = l ? l.filter(x => x.sprung.length) : [];
    return `<div class="liste">${f.length ? z('liegF', 'Rechtzeitig erledigt', `Am schwächsten: ${f[0].n}`, `${tsd(f.reduce((n, q) => n + q.ok, 0))} von ${tsd(f.reduce((n, q) => n + q.von, 0))}`, f[0].ok < f[0].von ? C.gelb : C.mint) : z('liegF', 'Rechtzeitig erledigt', 'noch nicht gemessen', '–', C.soft)}${l ? z('ketten:0', 'Laufende Abläufe', l.length ? [spaet.length ? `<span class="qmu">${tsd(spaet.length)} zu spät</span>` : 'keiner zu spät', sp.length && zahl(sp.reduce((n, x) => n + x.sprung.length, 0), 'Schritt übersprungen', 'Schritte übersprungen')].filter(Boolean).join(', ') : 'Gerade läuft keiner.', tsd(l.length), spaet.length ? C.rot : C.ink) : ''}</div>`;
  }
  /* ---------- Die Tafel ---------- */
  function abschnitt(t) {
    const l = teilV(t.t), n = l.length, kopf = `<div class="split"><h2 class="uebh">${t.n}</h2>${t.da ? `<small>${n ? `${tsd(n)} offen${t.ue ? `, <b class="qmu">${tsd(t.ue)} zu spät</b>` : ''}` : ''}</small>` : ''}</div>`;
    const einzeln = t.t === 1 || t.t === 3 || n <= 3, max = 3, inhalt = !t.da ? `<p class="kleinp">${t.n}: ${NGW}. Ob hier etwas offen ist, ist deshalb nicht bekannt.</p>` : !n ? `<p class="qmleer">${ico('check')}<span>${t.leer}</span></p>` : `<div class="liste">${einzeln ? l.slice(0, max).map(zeile).join('') : gruppe(t.t, l)}</div>${(einzeln ? n > max : n > 3) ? `<div class="paar eng">${kn(`qmL:${t.t}-alle:0`, `Alle zeigen (${tsd(n)})`, 'next', 'neben')}</div>` : ''}`;
    return teil(kopf + inhalt + (t.t === 2 ? schritteT() : '') + (t.t === 3 && kann() ? `<div class="paar eng">${kn('qmNeu', 'Abweichung festhalten', 'next', 'neben')}</div>` : ''), `eng uebt" id="ueb-q${t.t}" data-n="${t.da ? n : ''}`);
  }
  function mehrT() { const l = faelleVon('qm'); return `<details class="qmmehr"${S.qmMehr ? ' open' : ''}><summary><span>Mehr vom Betrieb</span>${ico('next')}</summary>${l.length ? teil(`<div class="liste"><button class="zeile folge uebz" data-do="qmStadt"><strong>Fälle der Stadt, die dich betreffen<small>${KLAR.fkt(KLAR.titel(UEBER.ordne(l)[0].f))}</small></strong><span class="st"><b>${l.length}</b>${ico('next')}</span></button></div>`, 'eng uebt') : ''}${UEBER.betrieb()}${LIEGT.teil()}</details>`; }
  function tafel() {
    const q = Q(), frage = '<h2>Läuft alles so, wie es soll?</h2>';
    if (!q || q.ng) return `<div class="uebers ganz">${teil(`${chip(BALD ? 'Wird gelesen' : 'Nicht gelesen', C.gelb)}${frage}<p class="qms">Deine Fälle ${BALD ? 'werden gerade gelesen. In wenigen Sekunden steht hier die Antwort.' : 'sind nicht gelesen. Ob alles läuft, ist deshalb nicht bekannt.'}</p>`, 't-kopf uebkopf')}${mehrT()}<div class="fuell"></div></div>`;
    const c = { rot: C.rot, gelb: C.gelb, ok: C.mint, ng: C.gelb }[q.lage] || C.gelb, erst = alle().length ? (teilV(1)[0] || { i: alle().findIndex(x => x.ue) >= 0 ? alle().findIndex(x => x.ue) : 0 }) : null, T = L(q.t);
    return `<div class="uebers ganz">${teil(`${chip({ rot: 'Es geht um Sicherheit', gelb: q.ue ? 'Über der Frist' : 'Es wartet Arbeit', ok: 'Alles in Ordnung', ng: 'Nicht alles gelesen' }[q.lage], c)}${frage}<p class="qms" style="--t:${c}">${q.satz}</p><p class="kleinp">${tsd(q.n)} offen, ${tsd(q.ue)} zu spät</p>`, 't-kopf uebkopf')}<div class="uebnav"><div class="bascule">${T.map(t => `<button data-do="uebHin:q${t.t}">${KURZ[t.t] || t.n} <b>${t.da ? tsd(L(t.l).length) : '–'}</b></button>`).join('')}</div></div>${T.map(abschnitt).join('')}${mehrT()}<div class="fuell"></div>${erst ? `<div class="tun t-tun">${kn('qmF:' + erst.i, 'Mit dem Dringendsten anfangen', 'next')}</div>` : ''}</div>`;
  }
  /* ---------- Ein Fall: was, wo, seit wann, bis wann, was sonst passiert, wer dran ist, woher ---------- */
  let offen = -1;
  function fall(i) {
    const q = alle()[i]; if (!q) return; offen = i; const ne = 'nicht eingetragen', z = (n, v, c = '') => `<div><dt>${n}</dt><dd${c ? ` class="${c}"` : ''}>${v}</dd></div>`, fremd = q.wer && q.wer !== 'qm';
    const weg = q.weg != null ? `<ol class="qmweg">${WEG.map((n, k) => `<li class="${k < q.weg ? 'fertig' : k === q.weg ? 'jetzt' : ''}">${n}</li>`).join('')}</ol>` : '';
    fenster(titel(q), `${weg}<dl class="qmd">${q.weg == null && KLAR.fkt(q.t) !== q.a ? z('Was', KLAR.fkt(q.t)) : ''}${q.wen ? z('Wer', q.p >= 0 ? `<button class="mini" data-do="haus:ma.${q.p}">${q.wen}</button>` : q.wen) : ''}${z('Wo', q.wo ? (q.b >= 0 ? `<button class="mini" data-do="haus:bs.${q.b}">${q.wo}</button>` : q.wo) : ne)}${q.tag && q.tag !== q.bis ? z('Schicht', gross(tagT(q.tag))) : ''}${z('Seit', q.seit ? de(q.seit) : ne)}${z('Bis', q.bis ? `${de(q.bis)}, ${fristT(q)}` : ne, q.ue ? 'qmu' : '')}${q.w && !KLAR.fkt(q.t).startsWith(KLAR.fkt(q.w)) ? z(q.mal > 1 ? 'Wiederholt' : 'Warum', KLAR.fkt(q.w), q.mal > 1 ? 'qmu' : '') : ''}${q.so ? z('Sonst', q.so) : ''}${z('Dran', q.wer === 'qm' ? 'du' : wer(q))}${z('Quelle', `${q.q}, Stand ${UM} Uhr`)}</dl>`
      + `<div class="paar" style="margin-top:14px">${q.v ? kn('qmO:' + i, q.tun, 'next') : kn('zu', 'Schließen', 'check')}${kann() && fremd ? kn('qmN:' + i, `Bei ${wer(q)} nachfassen`, 'hand', 'neben') : ''}${kann() && q.weg == null ? kn('qmA:' + i, 'Als Abweichung festhalten', 'shield', 'neben') : ''}</div><p class="kleinp">${q.v ? `Öffnet in der App: ${q.vn}.` : `Das erledigt: ${wer(q)}. Das Fenster dazu ist für dein Profil nicht offen.`}</p>`);
  }
  /* ---------- Gesten: Die Seite schreibt nichts, sie nennt der App den Fall ---------- */
  const klar = t => { const e = document.createElement('i'); e.innerHTML = String(t == null ? '' : t); return e.textContent.slice(0, 200); };
  const nk = (x, name = 'Abweichungen & Maßnahmen') => GESTEN.hin(['/abweichungen', name, 1, 0, 0, { tun: 'abweichung', titel: klar(x.titel), baustelle: klar(x.wo) || null, tag: x.tag || null, objekt: klar(x.objekt) || null, quelle: x.quelle || null }]);
  /** Eine Karte der Stadt (Schicht, Baustelle, Fahrzeug, Leistungsnachweis) als Abweichung: nur was auf der Karte steht */
  const ART_NK = /^(schicht|wagen|bau|blatt|beleg|ausweis|paket)$/;
  function karte(d) { const o = OBJ[d]; if (!kann() || !o || !ART_NK.test(o.a)) return ''; return `<div class="dinge ohne"><button data-do="qmD:${d}" style="--t:${C.lila}">${ico('shield')}<b class="gtext">Als Abweichung festhalten<small>Die App öffnet das Blatt, schon ausgefüllt</small></b></button></div>`; }
  Object.assign(ACT, {
    qmF: n => fall(n), qmL: (n, v, w) => liste(v, +w || 0), qmStadt: () => { S.qmMehr = 1; const l = UEBER.ordne(faelleVon('qm')); return ZAHLEN.zeigen({ titel: `Fälle der Stadt: ${l.length}`, satz: `Stand ${UM} Uhr. Antippen öffnet den Fall.`, l: l.map(x => ({ t: KLAR.fkt(KLAR.titel(x.f)), u: `${UEBER.zeit(x.f)} · dran: ${x.f.wer}`, z: x.f.z, d: -1, do: 'fallId:' + x.f.id })), fest: 1, zusatz: kn('zu', 'Schließen', 'check') }); },
    qmO: n => { const q = alle()[n]; return q && GESTEN.hin([q.v, q.vn, 0]); }, qmA: n => { const q = alle()[n]; return q && nk({ titel: q.a, wo: q.wo, tag: q.tag, objekt: q.ob || q.wen, quelle: q.id }); }, qmNeu: () => nk({ titel: '' }),
    qmN: n => { const q = alle()[n]; return q && GESTEN.hin(['/qmcockpit', 'QM-Übersicht', 1, 0, 0, { tun: 'nachfassen', fall: q.id, wer: q.wer, titel: klar(titel(q)) }]); },
    qmD: n => { const o = OBJ[n]; return o && nk({ titel: '', wo: (/^bs\.(\d+)$/.exec((WOLIEGT.get(n) || [''])[0]) || [])[1] != null ? BS[+(WOLIEGT.get(n)[0].slice(3))].n : o.a === 'schicht' ? o.n : '', tag: null, objekt: [o.n, o.u].filter(Boolean).join(', ') }); },
  });
  document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('qmmehr')) S.qmMehr = e.target.open ? 1 : 0; }, true);
  return { da, tafel, fall, liste, alle, karte, kann, teil: n => teilV(n) };
})();
window.QMLEIT = QMLEIT;
{ const alt = UEBER.tafel; UEBER.tafel = () => (QMLEIT.da() ? QMLEIT.tafel() : alt()); }
/* Oben am Rand dieselben Zahlen wie auf der Tafel, nicht andere */
{ const alt = profilWerte; profilWerte = p => { const q = REST.qm; if (p !== 'qm' || !q || q.ng) return alt(p); const t = n => q.t.find(x => x.t === n) || { da: 0, l: [] }, z = (n, k, c) => [k, t(n).da ? t(n).l.length : NGW, !t(n).da ? C.gelb : t(n).l.length ? c : C.mint, t(n).ue ? t(n).ue + ' über der Frist' : t(n).da ? (t(n).l.length ? 'offen' : 'nichts offen') : '', `qmL:${n}-alle:0`]; return [z(1, 'Sicherheit', C.rot), z(2, 'Vom Ablauf abgewichen', C.ink), z(5, 'Nachweise', C.ink)]; }; }
{ const alt = karteDing; karteDing = (d, wo) => alt(d, wo) + QMLEIT.karte(d); }
