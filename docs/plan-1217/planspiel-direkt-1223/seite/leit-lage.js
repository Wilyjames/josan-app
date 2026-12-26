/* ---------- LEITSTAND, A, B und E (Schlüssel zwilling:leitstand_1226 ; JUMEAU-3, 26.12.2026): „Der Zwilling soll ein wirklicher Leitstand werden“ ----------
   Auftrag: reprise-1224/ZWILLING-LEITSTAND-1226.md, Teile A, B, E.
     A  oben auf der Karte: die Lage in einem Satz (vorher drei Zahlen ohne Zusammenhang ; sie stehen jetzt über der ganzen Liste)
     B  die Ankunft rechts: „Jetzt entscheiden“, höchstens drei Sachen. Was · Wo · Bis wann · Wirkung · Wer · ein Knopf. Der Rest ist einen Tipp entfernt: „Alle ansehen“, Betrieb, Woche, Neu
     E  die Tafel eines Falls hat eine Form: Was ist los · Warum · Ohne Entscheidung · Wer ist dran · Möglichkeiten · Ja. Alles andere steht vollständig unter „Mehr dazu“
   Gerechnet wird hier nichts: Die Sätze und die Reihenfolge kommen aus src/modules/planspielFassung/leitstand/leitstand1226.js (KERN), die Zahlen aus KLAR, ANFAHRT, KOSTEN und dem Rechenkern, dieselben wie überall.
   Ohne den Schlüssel (LEIT.an, ruhe-grund.js) bleibt die Seite genau, wie sie war.
   S.lsa = 1: die ganze Liste statt der drei · S.lsk: welche der drei Karten am Telefon offen ist · S.lsw = [Fall, Weg]: welche Möglichkeit gewählt ist */
const LEITL = (() => {
  const an = LEIT.an && typeof KERN.lageSatz === 'function', L = x => (Array.isArray(x) ? x : []), J = () => ZUSATZ.kern.jetzt, gross = t => t.charAt(0).toUpperCase() + t.slice(1);
  const leitet = () => KLAR.leitung(S.profil) || S.profil === 'el', ohneF = () => UNGELESEN.has('faelle'), schicht = s => ({ von: s.von, bis: s.bis, min: Math.round((s.std || 0) * 60) });
  /* rat() und der Vorschlag fragen nach dem offenen Fall ; hier gilt für einen Augenblick dieser */
  const mitFall = (id, fn) => { const alt = S.fall; if (alt === id) return fn(); S.fall = id; try { return fn(); } finally { S.fall = alt; } };
  /* ---------- Bis wann ---------- */
  const minVon = t => { const m = /^(\d{4}-\d\d-\d\d)(?:[T ](\d\d:\d\d))?/.exec(String(t || '')); return m ? KERN.berlinMinuten(m[1], m[2] || '23:59') : null; }, fristVon = f => { const m = /^(\d\d)\.(\d\d)\.(\d{4})(?:, (\d\d:\d\d))?/.exec(f.bis || ''); return minVon((f.f.lage || {}).bisUm) ?? (m ? KERN.berlinMinuten(`${m[3]}-${m[2]}-${m[1]}`, m[4] || '23:59') : null); };
  /* Mit einem Vorschlag: die späteste Abfahrt, die noch wirkt. Sonst der Beginn der nächsten Schicht, die noch zu halten ist, sonst die Frist des Falls */
  function frist(f, o) {
    const j = J(), l = KLAR.offen(f), s = l[0], q = fristVon(f), ein = KLAR.gruppe(f) < 2;
    if (o && o.anf && L(o.anf.l).length) { const t = Math.min(...o.anf.l.filter(x => x.mach !== 0).map(x => ANFAHRT.bis(x.s))); if (Number.isFinite(t)) return { um: Math.max(j, t), von: null, bis: null }; }
    if (KLAR.gruppe(f) > 0 && q != null) return q > j ? { um: q } : { ueber: q };
    const n = l.find(x => x.von > j); if (ein && s) return s.von <= j && !n ? { um: null, von: s.von, bis: s.bis } : { um: s.von > j ? s.von : n.von, von: s.von, bis: s.bis };
    return q == null ? {} : q > j ? { um: q } : { ueber: q };
  }
  /* ---------- Was es netto bringt ---------- */
  function rettung(f, i) {   /* → undefined: hier gibt es nichts zu rechnen · null: läuft noch · { … } */
    if (!GERECHNET(f.id) || KLAR.gruppe(f) > 1) return undefined; return mitFall(f.id, () => {
      const r = RF(); if (!r) return null; if (!r.gelesen) return undefined; const l = opts(), k = i == null ? Math.max(0, rat()) : i, o = l[k]; if (!o || !o.x || o.x.statisch) return { min: 0, schichten: 0, o: null, i: -1 };
      const A = o.anf || {}, G = R.gegen(f.id), g = G && G.gelesen ? G.l.find(y => y.rang === o.x.rang) : null, K = KOSTEN.darf() ? KOSTEN.von(o.x) : null, n = L(A.l).length || L(o.x.wahl).length;
      return { o, i: k, min: Math.round(o.std * 60), schichten: Math.max(0, n - (A.nWeg || 0)), wartet: !!A.wartet, weg: A.nWeg || 0, verliert: g && g.rest != null ? Math.max(0, g.rest - G.frei) : 0, ...(K ? { eur: K.eur, eurTeil: !!K.unvoll } : {}) };
    });
  }
  /* „3 Personen ohne Bett“ neben „2 Personen brauchen ein Bett“: Es gilt die Zahl, die die App im Grund nennt */
  const folgeT = f => { const t = gross(UEBER.folge(f)), m = /(\d+) Personen?/.exec(LAGE.von(f).warum || ''); return m && KLAR.gruppe(f) > 0 ? t.replace(/\d+ Personen?/, zahl(+m[1], 'Person', 'Personen')) : t; };
  const wer = f => (f.werc === S.profil ? 'du' : (f.f.lage || {}).wer || f.wer), was = f => { const t = KLAR.fkt(KLAR.titel(f)), o = KLAR.ort(f); return gross(o && t.startsWith(o + ': ') ? t.slice(o.length + 2) : t); };
  const wo = f => { const k = KLAR.gruppe(f) < 2 && KLAR.offen(f).length ? KLAR.karte(f)[0] : LAGE.von(f).wen; return k || KLAR.ort(f) || HAUS[f.haus].n; }, spiel = f => { const l = KLAR.offen(f), w = KLAR.wann(f); return KLAR.gruppe(f) === 0 && l.length ? { schichten: l.length, min: Math.round((w.std || 0) * 60) } : null; };
  /* „Wo“ nur, wenn dort ein Ort steht ; „13 Baustellen-Wochen ohne Rechnung“ oder ein Name ist das Was */
  const woW = f => { const t = String(wo(f)), o = KLAR.ort(f); return (o && t.startsWith(o)) || BS.some(b => b && b.n && t.startsWith(b.n)) || t === (HAUS[f.haus] || {}).n ? 'Wo' : 'Was'; };
  const autoF = f => /^(fahrzeug|tuev|fahrzeug-bedarf)$/.test(KLAR.sorte(f));
  /* „Fuhrpark (heute vertreten durch: …)“: Auch wer heute vertreten wird, sieht seine Sachen als seine */
  const vertreten = f => /\(heute vertreten/.test((f.f.lage || {}).wer || '') && 'prof.' + f.haus === DEIN();
  /* Eine Sache mit allem, was die Karte sagt. Dieselben Quellen wie die Tafel des Falls */
  function sache(f) {
    const st = UEBER.stufe(f), rt = st < 2 ? rettung(f) : undefined, fr = frist(f, rt && rt.o), of = spiel(f), F = KERN.fristWort({ ...fr, jetzt: J() }), g = KLAR.griff(f) || LAGE.griff(f);
    return { id: f.id, f, stufe: st, art: UEBER.art(f), heute: UEBER.tag(f) === 0, frist: fr.um ?? fr.bis ?? fr.ueber ?? null, F, offen: of, rettet: rt || null, rechnet: rt === null, kann: rt && rt.min ? 2 : g ? 1 : 0, mein: f.werc === S.profil || vertreten(f), entschieden: !!NEHMEN.von(f.id), g };
  }
  let MERK = null; const liste = () => { const l = faelleVon(S.profil).filter(f => f.id !== 'lohn-aussen'), wg = typeof LOESEN !== 'undefined' && window.ZAHLEN ? LOESEN.getan() : null, k = [S.profil, l.length, J(), AN.nr, UEBER.art.length, wg ? wg.size : 0].join('|'); if (MERK && MERK.k === k && MERK.voll && l.every((f, i) => MERK.l[i] === f && MERK.lage[i] === f.f.lage)) return MERK.e; const s = (wg && wg.size ? l.filter(f => !LOESEN.geregelt(ZAHLEN.loesFall(f), wg)) : l).map(sache), e = KERN.entscheiden(s, { leitet: KLAR.leitung(S.profil), jetzt: J() }); MERK = { k, l, lage: l.map(f => f.f.lage), e, voll: !s.some(x => x.rechnet) }; return e; };
  /* ---------- A · Der Satz ---------- */
  function satz() {
    const kern = UNGELESEN.has('kern') || UNGELESEN.has('sh'), g = kern ? [] : KLAR.gefahr(), teilw = ohneF() || kopfFehlt().length > 0 || (typeof LEITI !== 'undefined' && LEITI.an && !LEITI.lageGelesen()) /* bis der Rechner seine offenen Schichten nennt, heißt es „mindestens“ */; let eigene, naechster = null, ueberfaellig = null; const E = ohneF() ? null : liste();
    if (!leitet()) { const m = E ? E.alle.filter(x => x.mein) : [], x = m[0]; eigene = { n: m.length, liste: !!E && (!E.jetzt.length || (S.profil === 'qm' && typeof QMLEIT !== 'undefined')), was: x ? was(x.f) : '', frist: x ? x.F.wort.replace(/, noch .*$/, '') : '' }; }
    else if (!g.length && E && E.alle[0]) { const sp = E.alle.filter(x => /^überfällig/.test(x.F.wort)); ueberfaellig = sp.length ? { n: sp.length, was: was(sp[0].f) } : null; naechster = { was: was(E.alle[0].f), um: E.alle[0].frist }; }
    return KERN.lageSatz({ gelesen: !kern, teil: teilw, gefahr: g.map(schicht), wartet: kern ? [] : KLAR.wartet().map(schicht), eigene, betrieb: !['mi', 'sa'].includes(S.profil), naechster, ueberfaellig, jetzt: J() });
  }
  const TON = { rot: C.rot, gelb: C.gelb, gut: C.mint, frage: C.gelb }; let ALTW = '';
  const satzT = () => { const q = satz(), zu = q.n || leitet() ? 'gefahr' : 'lsAlle'; return `<button class="wert ls-s${S.ueb ? '' : ' imfall'}" data-do="${zu}" data-ton="${q.ton}" title="Antippen zeigt, welche es sind"><b><i class="pkt" style="color:${TON[q.ton]}"></i>${q.kopf}</b><span>${q.folge.replace(/(, in \d[^,]*)$/, '<i class="ls-lang">$1</i><i class="ls-kurz">.</i>')}</span></button>`; };
  /* Am Schreibtisch bleiben die drei Zahlen der Tafel zu sehen, eine leise Zeile unter dem Satz (Entscheidung COORD, 26.12., 14:03) ; am Telefon stehen sie über „Alle“. Dieselbe Liste wie der Satz: UEBER.lage() */
  /* Woraus die Zahl „in Gefahr“ besteht: was die App als Fall oder rot im Plan führt, und dazu, wem laut Rechner noch ein Fahrzeug oder eine Person fehlt (KERN.eineLage). Vorher standen diese Schichten unter „sicher“ oder „ohne Zusage“ */
  const woher = () => { const a = KLAR.gefahrApp(), da = new Set(a.map(s => s.d)), n = KLAR.gefahr().filter(s => !da.has(s.d)), t = [[/^Fahrzeug/, 'ein Fahrzeug'], [/^Person/, 'eine Person'], [/Funktion/, 'die Funktion']].map(([r, w]) => [n.filter(s => r.test(s.gr)).length, w]).filter(x => x[0]); return t.length ? ` ${zahl(a.length, 'Schicht nennen', 'Schichten nennen')} Plan und Fälle, dazu fehlt ${t.map(([k, w]) => `bei ${k} ${w}`).join(' und ')}.` : ''; };
  const dreiT = () => { const A = ['mi', 'sa'].includes(S.profil) || UNGELESEN.has('kern') || UNGELESEN.has('sh') ? null /* nicht gelesen: keine Zahl, sonst stünde „0 in Gefahr“ unter „nicht gelesen“ */ : UEBER.lage(); return A && A.n ? `<div class="ls-drei">${[['ok', A.ok.length, 'sicher'], ['gelb', A.gelb.length, 'ohne Zusage'], ['rot', A.rot.length, 'in Gefahr']].map(([k, n, w]) => `<button data-do="uebL:${k}" data-z="${k}"${k === 'rot' && woher() ? ` title="${woher().trim()}"` : ''}><b>${n.toLocaleString('de-DE')}</b> ${w}</button>`).join('')}</div>` : ''; };
  const hier = () => an && S.modus === 0 && !S.live && !S.bezug && !baldAn() && S.profil !== 'lo';
  /* .ls-da steht am Kasten, solange der Satz darin steht (statt :has(>.ls-s)). Beim Messen der drei Zahlen ist es weg, sonst fände die dritte keinen Platz. */
  const daSatz = () => { const W = $('werte'); W.classList.toggle('ls-da', !!W.querySelector(':scope > .ls-s')); }; new MutationObserver(daSatz).observe($('werte'), { childList: true });
  { const w0 = werte; werte = () => { $('werte').classList.remove('ls-da'); const r = w0(); if (!hier()) return r; ALTW = $('werte').innerHTML; $('werte').innerHTML = geh(satzT() + dreiT()); daSatz(); zahlenPassen(); { const z = document.querySelector('#werte .ls-drei'); if (z) z.hidden = false; } unten(); return r; }; }
  /* „Jetzt | Danach“ steht unter dem Satz, nie darauf: Die Unterkante des Satzes misst sich selbst (Zeilenzahl, Schriftgröße, Breite) */
  function unten() { const R = document.getElementById('rahmen'), w = $('werte'), s = w.querySelector('.ls-s'), b = hier() && s && s.offsetHeight ? w.offsetTop + w.offsetHeight + 8 : 0; if (b) R.style.setProperty('--lsu', b + 'px'); if (R.hasAttribute('data-lsu') !== !!b) R.toggleAttribute('data-lsu', !!b); }
  if (window.ResizeObserver) new ResizeObserver(unten).observe($('werte'));
  /* ---------- B · Jetzt entscheiden ---------- */
  const zl = (n, h, k = '') => `<div${k ? ` class="${k}"` : ''}><dt>${n}</dt><dd>${h}</dd></div>`, wirk = x => KERN.wirkungWort({ offen: x.offen, rettet: x.rettet, rechnet: x.rechnet, sonst: folgeT(x.f) }), wirkT = (w, k) => `<span class="ls-w" data-st="${w.stand}">${w.wort}</span>${(k ? w.dazu.slice(0, k) : w.dazu).map(t => `<small>${t}</small>`).join('')}`;
  /* Der Knopf der App, wenn sie einen hat (loesen.js: er schreibt wirklich und lässt sich zurücknehmen) ; sonst der Weg der Seite, mit den Wörtern, die es schon gibt */
  function knopf(x, i) {
    const f = x.f, art = i ? 'neben' : 'haupt', L0 = window.ZAHLEN ? ZAHLEN.loesFall(f) : '', eig = x.rettet && x.rettet.min ? kn('lsPruef:' + f.id, autoF(f) ? 'Lösung prüfen' : 'Ersatz prüfen', 'next', art) : x.g ? kn(x.g[0] === 'lageGriff' ? 'lsGriff:' + f.id : x.g[0], x.g[2], 'next', art) : kn('fallId:' + f.id, x.rechnet ? 'Fall ansehen' : HAUS[f.haus] ? 'Fall ansehen' : 'Ansehen', 'next', art);
    return `<div class="ls-tun">${L0}<div class="ls-alt">${eig}</div></div>`;
  }
  function karte(x, i) {
    const f = x.f, w = wirk(x), t = x.stufe === 0 || f.z === 'x' ? C.rot : C.gelb;
    const auf = i === Math.min(S.lsk || 0, liste().jetzt.length - 1);
    return `<article class="ls-k${auf ? '' : ' zu'}" data-id="${f.id}" style="--t:${t}"><button class="ls-was" data-do="lsKarte:${i}"><i class="pkt"></i><strong>${was(f)}<small class="ls-kz"><span${x.F.eilt ? ' class="ls-rot"' : ''}>${gross(x.F.wort)}</span> · ${wo(f)}</small></strong>${ico('next')}</button><dl>${zl(woW(f), wo(f))}${zl('Bis wann', x.F.wort, x.F.eilt ? 'eilt' : '')}${zl('Wirkung', wirkT(w, i ? 1 : 2))}${zl('Wer', wer(f) === 'du' ? '<b>du</b>' : wer(f))}</dl>${knopf(x, i)}</article>`;
  }
  /* Was nicht unter den dreien steht, ist einen Tipp entfernt. Ist davon noch etwas heute fällig, steht das am Knopf: Eine Gefahr liegt nie still im Rest */
  /* Smart und Wily: eine Zeile mit ihrem Stand, direkt über „Jetzt entscheiden“ ; ein Tipp öffnet sie ganz */
  const smartZ = () => { const sm = typeof SMARTTAFEL !== 'undefined' && SMARTTAFEL.zeile && S.ueb ? SMARTTAFEL.zeile() : null; return `${sm ? `<button class="ls-smart" data-do="smartZu" aria-expanded="false"><span><b>Smart und Wily</b><small>${String(sm.t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;')}</small></span>${ico('next')}</button>` : ''}`; };
  const wege = e => { const n = UNGELESEN.has('verlauf') ? 0 : UEBER.neues().l.length; return `<div class="tun t-tun ls-fuss">${e.davonHeute ? `<button class="ls-noch" data-do="lsAlle">${e.davonHeute === 1 ? '1 weitere Sache ist' : e.davonHeute + ' weitere Sachen sind'} heute fällig${ico('next')}</button>` : ''}<div class="ls-nav">${[['lsAlle', `Alle <b>${e.alle.length.toLocaleString('de-DE')}</b>`], ['lsHin:b', 'Betrieb'], ['lsHin:w', 'Woche'], ['lsHin:n', `Neu${n ? ` <b>${n.toLocaleString('de-DE')}</b>` : ''}`]].map(([k, w]) => `<button data-do="${k}"${k === 'lsAlle' ? ` aria-label="Alle ${e.alle.length} ansehen"` : ''}>${w}</button>`).join('')}</div></div>`; };
  /* EINE Sache des Augenblicks: Die erste Karte rechts, der Weg auf der Karte und die Meldung darunter meinen denselben Fall. Erst wenn nichts mehr gerechnet wird, damit die Karte nicht springt */
  const gleich = () => { if (!zeigt() || !hier() || !S.ueb || S.haus || S.tour || S.folgen || S.einst || S.auto || S.ding) return; const e = liste(), x = e.jetzt[0]; if (!MERK.voll || !x || x.id === S.fall || !FALLE(x.id)) return; S.fall = x.id; S.t = x.f.j * DAU + .02; malen({ alles: true }); };
  function start() {
    setTimeout(gleich, 0); const e = liste(), karten = e.jetzt.map(karte).join(''), war = typeof LOESEN !== 'undefined' ? LOESEN.vorher(karten) : '';
    return `<div class="uebers ls">${war ? teil(war, 'eng loes-war') : ''}${teil(`${smartZ()}<div class="split"><h2>Jetzt entscheiden</h2>${e.weitere ? `<small>${e.jetzt.length} von ${e.alle.length}</small>` : ''}</div>${karten}`, 't-kopf ls-t')}<div class="fuell"></div>${wege(e)}</div>`;
  }
  const tafel0 = UEBER.tafel, zeigt = () => an && !S.lsa && S.profil !== 'lo' && !ohneF() && liste().jetzt.length > 0;
  /* Die ganze Liste, wie sie war: darüber der Weg zurück und die drei Zahlen, die vorher auf der Karte standen */
  UEBER.tafel = () => { if (!an || S.profil === 'lo') return tafel0(); if (zeigt()) return start(); const h = tafel0(), z = S.lsa ? `<div class="uebzur"><button class="mini" data-do="lsZurueck">${ico('prev')}Jetzt entscheiden</button></div>` : ''; return h.replace(/^(<div class="uebers[^>]*>)/, (m, a) => a + z + (ALTW ? `<div class="ls-zahlen">${ALTW}</div>` : '')); };
  const oben = () => { UEBER.oeffne(); tafelR(true); const b = document.querySelector('#tafelR .ls-was, #tafelR .uebzur button'); if (b) b.focus({ preventScroll: true }); };
  /* Am Telefon stehen alle drei Überschriften ohne Rollen da: Eine Karte ist offen, ein Tipp öffnet die andere ; ein Tipp auf die offene führt in den Fall. Am Schreibtisch sind alle drei offen */
  const EINE = matchMedia('(max-width:950px)');
  ACT.lsKarte = n => { const x = liste().jetzt[n]; if (!x) return; if (!EINE.matches || n === (S.lsk || 0)) return act('fallId:' + x.id); S.lsk = n; tafelR(); const b = document.querySelector(`#tafelR [data-do="lsKarte:${n}"]`); if (b) b.focus({ preventScroll: true }); };
  Object.assign(ACT, { lsAlle: () => { zuF(); S.lsa = 1; S.ueb = 1; oben(); BLATT.setze('gross'); }, lsZurueck: () => { S.lsa = 0; oben(); BLATT.setze('halb'); }, lsHin: (n, v) => { S.lsa = 1; UEBER.oeffne(); tafelR(true); BLATT.setze('gross'); return UEBER.hin(v); }, lsGriff: (n, v, w, s) => { const f = FALL.find(q => q.id === s.slice(8)); return f && LAGE.oeffnen(f); },
    /* „Ersatz prüfen“: der Fall geht auf und darüber das Fenster „Das passiert nach deinem Ja“, mit allen Prüfungen. Zwei Tipps bis zum Ja */
    lsPruef: (n, v, w, s) => { act('fallId:' + s.slice(8)); return act('lsJa'); },
    lsWeg: n => { S.lsw = [S.fall, n]; tafelR(); }, lsJa: () => { const i = gewaehlt(); if (i < 0) return; S.opt = i; return act('nehmen'); } });
  { const ac = act; act = s => { if (an && s === 'modus:0' && S.modus === 0 && S.ueb && S.lsa && !S.haus) S.lsa = 0; if (/^uebHin:/.test(s) && zeigt()) S.lsa = 1; return ac(s); }; }
  /* ---------- E · Eine Form für die Tafel ---------- */
  const gewaehlt = () => { const l = opts(); if (S.lsw && S.lsw[0] === S.fall && l[S.lsw[1]]) return S.lsw[1]; return l.length ? Math.max(0, rat()) : -1; };
  const abschnitt = (k, t, h, z = '') => (h ? `<section class="ls-a" data-teil="${k}"><h3>${t}</h3>${z}${h}</section>` : '');
  function wegeT(f) {
    const v = KLAR.vorschlag(f), g = KLAR.griff(f) || LAGE.griff(f), of = spiel(f), hand = g ? `<button class="ls-weg hand" data-do="${g[0]}"><span><strong>${g[1]}</strong><small>Selbst in der App erledigen</small></span>${ico('next')}</button>` : '';
    if (v.stand === 'rechnet') return `<p class="ls-r" role="status">Der beste Ersatz wird gesucht: Plan, Nachweise, Fahrt und Ruhezeit.</p>${hand}`;
    if (v.stand === 'da') {
      const l = opts(), best = Math.max(0, rat()), an1 = gewaehlt(), folge = [best, ...l.map((o, i) => i).filter(i => i !== best)];
      return folge.map((i, n) => { const o = l[i], w = KERN.wirkungWort({ offen: of, rettet: rettung(f, i) }), da = i === an1, risiko = da ? (i === best ? v.zeilen : ANFAHRT.kartenZeilen(o, L(o.x.wahl).length, L((RF() || {}).ids).length)).filter(z => !/ zu retten| gerettet|nicht mehr zu erreichen/.test(z[0]) && !(/^(erste )?Ankunft/.test(z[0]) && o.anf && o.anf.erst && !o.anf.erst.mach)) : [], zusage = da && i !== best && o.std - o.si > .04 ? [['Zusage fehlt noch', 'w']] : [];
        return `<button class="ls-weg${da ? ' an' : ''}" data-do="lsWeg:${i}" aria-pressed="${da}"><span><em>${VORS(i)}${n ? '' : ' · am besten'}</em><strong>${i === best ? v.titel : simName(o)}</strong>${wirkT(da ? w : { ...w, dazu: w.dazu.filter(t => /^dafür/.test(t)) })}${[...risiko, ...zusage].slice(0, 4).map(([t, z]) => `<small class="vzl" style="--t:${ZF[z]}">${t}</small>`).join('')}</span><i class="ls-ring" aria-hidden="true"></i></button>`; }).join('') + '<p class="ls-noch0">Im Plan ist noch nichts geändert.</p>' + hand;
    }
    const s = KLAR.schritt(f), tun = LAGE.von(f).tun, was1 = v.stand === 'handgriff' ? [v.titel, ...v.zeilen.map(z => z[0])] : tun ? [tun] : s ? [s.t] : [], kein = KLAR.gruppe(f) === 0 && v.stand === 'keiner' ? `<p class="ls-r"><b>${v.titel || 'Kein Ersatz gefunden'}.</b> ${v.grund || ''}</p>` : '';
    return kein + (was1.length ? `<p class="ls-r">${was1.filter(Boolean).map(t => t.replace(/([^.!?])$/, '$1.')).join(' ')}</p>` : '') + hand;
  }
  /* „1 von 24“ ist die erste Karte: Pfeile, Zahl und „Als Nächstes“ gehen in derselben Ordnung */
  const reihe = () => { const a = faelle(), n = new Map(liste().alle.map((x, i) => [x.f, i])); return a.slice().sort((x, y) => (n.get(x) ?? 1e6) - (n.get(y) ?? 1e6)); };
  ACT.lsFall = n => { const l = reihe(), i = l.indexOf(F()); return act('fallId:' + l[(i + n + l.length) % l.length].id); };
  function fall(f) {
    const l = reihe(), i = Math.max(0, l.indexOf(f)), q = LAGE.von(f), v = KLAR.vorschlag(f), k = KLAR.karte(f), s = KLAR.offen(f)[0], of = spiel(f), pr = RE.pr.l[S.profil], h = HAUS[f.haus], ziel = k[2] >= 0 ? `dingX:${k[2]}` : `haus:${f.haus}`, rt = rettung(f, v.stand === 'da' ? gewaehlt() : null), F = KERN.fristWort({ ...frist(f, rt && rt.o), jetzt: J() });
    const selbst = { fahrzeug: 'Fahrzeug', tuev: 'Fahrzeug', 'fahrzeug-bedarf': 'Fahrzeug', unterkunft: 'Unterkunft', material: 'Material', nachweis: 'Nachweis', pflicht: 'Nachweis' }[KLAR.sorte(f)], rote = L(KLAR.mittel(f)).filter(m => m[2] === 'x' && m[0] !== 'Personal' && m[0] !== selbst).map(m => `Dazu ${m[0]}: ${m[1]}.`).join(' '), grund = q.grund ? '' : ' Der Grund ist nicht eingetragen.';
    const T = KERN.panelTeile({ los: KLAR.titel(f), warum: (q.warum || '') + (/nicht eingetragen/.test(q.warum || '') ? '' : grund) + (q.versucht ? ' ' + q.versucht : ''), ohne: KERN.ohneWort({ offen: of, von: s && s.von, bis: s && s.bis, sonst: KLAR.gruppe(f) === 0 ? q.folge : [folgeT(f).replace(/([^.])$/, '$1.'), q.folge].filter(Boolean).join(' '), jetzt: J() }) || 'Was daraus folgt, ist nicht eingetragen.', wer: '' });
    const loesH = window.ZAHLEN ? ZAHLEN.loesFall(f) : '', war = typeof LOESEN !== 'undefined' ? LOESEN.vorher(loesH) : '', du = wer(f) === 'du', sch = KLAR.schild(f);
    const blatt = `<span class="blaett"><button data-do="lsFall:-1" aria-label="Voriger Fall">${ico('prev')}</button><button class="bl" data-do="faelle" title="Alle offenen Fälle als Liste">${i + 1} von ${l.length}</button><button data-do="lsFall:1" aria-label="Nächster Fall">${ico('next')}</button></span>`;
    const ja = v.stand === 'da' && !NURLESEN.uebernehmen() ? kn('lsJa', VORS(gewaehlt()) + ' übernehmen', 'check') : '', probe = v.stand === 'da' || v.stand === 'handgriff' ? kn('modus:2', autoF(f) || v.stand === 'handgriff' ? 'Lösung prüfen' : 'Ersatz prüfen', 'sim', ja ? 'neben' : 'haupt') : '', hk = kn('haus:' + f.haus, ja || probe ? h.n : h.n + ' öffnen', 'arrow', ja || probe ? 'neben' : 'haupt');
    const g = KLAR.griff(f) || LAGE.griff(f), fuss = ja ? `${ja}<div class="paar">${probe}${hk}</div>` : g ? `${kn(g[0], g[1], 'hand')}${probe ? `<div class="paar">${probe}${hk}</div>` : hk}` : probe ? `${probe}${hk}` : hk;
    const m = KLAR.mittel(f), log = KLAR.log(f), next = l.length > 1 ? [...l.slice(i + 1), ...l.slice(0, i)].slice(0, 3) : [];
    const mehr = teil(LAGE.block(f, k[2] >= 0 ? `data-do="dingX:${k[2]}"` : `data-ort="${oid(f.ort)}"`).replace(/^<p class="folgeS"[\s\S]*?<\/p>/, '') + `<p class="woher">Quelle: ${q.woher || 'nicht eingetragen'}</p>`, 'eng')
      + (m ? teil(`<div class="split"><h3>Zustand der Mittel</h3>${mini('folgen', 'Alle Folgen')}</div><div class="liste mit">${m.map(x => `<button class="zeile" data-ort="${oid(x[3])}" style="--t:${ZF[x[2]]}">${sym(icV(oid(x[3])), ZF[x[2]])}<strong>${x[0]}</strong><span class="st">${x[1]}${ico('next')}</span></button>`).join('')}</div>`, 'eng t-mittel') : '') + leuteTeil(f)
      + (next.length ? teil(`<div class="split"><h3>Als Nächstes</h3>${mini('faelle', 'Alle ' + l.length)}</div><div class="liste">${next.map(fallZeile).join('')}</div>`, 'eng t-next') : '')
      + (log.length ? teil(`<div class="split"><h3>Verlauf</h3>${mini('modus:1', 'Alles sehen')}</div>` + log.slice(-3).reverse().map((x, n) => `<div class="log" style="--t:${n ? C.soft : C[x.c]}"><time>${x.z}</time><i class="pkt" style="color:${n ? C.soft : C[x.c]}"></i><span>${KLAR.logT(x)}</span></div>`).join(''), 'eng t-log') : '') + wocheTeil();
    return anBand('echt') + (war ? teil(war, 'eng loes-war') : '')
      + teil(`<div class="split"><button class="mini uebz" data-do="ueberblick">${ico('prev')}Überblick</button>${chip(sch[0], C[sch[1]])}${blatt}</div><section class="ls-a los" data-teil="los"><h2>${KLAR.titel(f)}</h2>${s || KLAR.gruppe(f) < 2 ? `<button class="ls-wo" data-do="${ziel}">${wo(f)}<small>${k[1]}</small>${ico('next')}</button>` : `<button class="ls-wo" data-do="${ziel}">${wo(f)}${ico('next')}</button>`}</section>`
        + abschnitt('warum', 'Warum', `<p>${T.warum}</p>${rote ? `<p class="ls-rot">${rote}</p>` : ''}`) + abschnitt('ohne', 'Ohne Entscheidung', `<p class="ls-rot">${T.ohne}</p>`)
        + abschnitt('wer', 'Wer ist dran', `<p><b>${du ? 'Du' : wer(f)}</b>, ${F.eilt ? `<span class="ls-rot">${F.wort}</span>` : F.wort}</p>`) + abschnitt('wege', 'Möglichkeiten', wegeT(f), loesH), 't-kopf ls-e')
      + `<div class="fuell"></div>` + (S.mehr ? mehr : '') + mehrTeil(f, pr) + `<div class="tun t-tun">${fuss}</div>`;
  }
  /* Eine Schicht, ein Fahrzeug, ein Nachweis: dieselbe Form. Was dort niemand eingetragen hat, bleibt ein leiser Weg zum Ergänzen */
  if (an) { const t0 = SIEBEN.teile, ohneP = t => String(t || '').trim().replace(/[.,;]+$/, ''); SIEBEN.teile = (ref, d, k) => {
    const r = t0(ref, d, k), A = SIEBEN.von(d, k); if (A.ruhig || d == null) return r; const feld = (q, x) => (x.fehlt ? `<button class="dkl dkfehl" data-do="dkFehlt:${ref}:${q}">nicht eingetragen</button>` : x.t), T = KERN.panelTeile({ los: `${ohneP(k.jetzt)}. ${ohneP(A.was.t)}.`, warum: A.warum.fehlt ? '' : ohneP(A.warum.t) + '.', ohne: A.folge.fehlt ? '' : ohneP(A.folge.t) + '.', wer: '' }), gesagt = String(k.jetzt || '').toLowerCase().includes(ohneP(A.was.t).toLowerCase());
    const kt = A.g ? ohneP(A.g.t) : '', w = A.tun.wer.replace(/^Dran bist /, '').replace(/^Dran: /, ''), such = /niemand eingetragen/.test(w);
    return { ...r, was: `${gesagt ? '' : `<p class="dkwas" style="--t:${TC[OBJ[d].z]}"><strong>${feld('was', A.was)}</strong></p>`}${abschnitt('warum', 'Warum', `<p>${T.warum || (A.warum.fehlt ? feld('warum', A.warum) : gross(ohneP(A.was.t)) + '.')}</p>`)}${abschnitt('ohne', 'Ohne Entscheidung', `<p class="${A.folge.fehlt ? '' : 'ls-rot'}">${T.ohne || feld('folge', A.folge)}</p>`)}${abschnitt('wer', 'Wer ist dran', `<p>${such ? 'Niemand eingetragen' : `<b>${gross(w)}</b>`}${A.wann.t ? `, ${A.wann.t.charAt(0).toLowerCase() + A.wann.t.slice(1)}` : ''}</p>`)}`,
      knopf: abschnitt('wege', 'Möglichkeiten', (A.g && ohneP(A.g.t) === ohneP(A.tun.t) ? '' : `<p class="ls-r">${feld('tun', A.tun)}${A.tun.fehlt ? '' : '.'}</p>`.replace(/\.\.<\/p>$/, '.</p>')) + r.knopf), alle: r.alle.replace(/<div data-q="(warum|folge|tun)">[\s\S]*?<\/dd><\/div>/g, ''), titel: 'Wen es trifft und Quelle', wert: '' }; }; }
  /* Ein Gebäude: seine größte offene Ursache in derselben Form ; alle Ursachen mit ihren Zahlen stehen darunter wie bisher */
  if (an) { const z0 = ZAHLEN.hausZeile; ZAHLEN.hausZeile = h => {
    const alt = z0(h); if (!alt) return alt; const H = STAU.haus(h), q = H.u.find(x => /^(steht|wartet)$/.test(x.kl)); if (!q) return alt; const n = q.l.length, w = STAU.wer(q.l, 3, true), t = RAUML.traeger(h).filter(x => x !== HAUS[h].n), F = RAUML.FOLGE[q.u];
    const erst = q.l.map(d => SIEBEN.fall(d)).find(f => f && f.lage && f.lage.warum), warum = erst && n === 1 ? KLAR.fkt(erst.lage.warum) : STAU.U[q.u][0] === STAU.titel(q.u) ? '' : `${STAU.U[q.u][0]}.`;
    return `<div class="ls-haus">${abschnitt('los', 'Was ist los', `<p><b>${n.toLocaleString('de-DE')} ${STAU.klT(q.kl, q.l)}: ${STAU.titel(q.u)}</b></p>`)}${abschnitt('warum', 'Warum', warum && `<p>${warum}</p>`)}${F ? abschnitt('ohne', 'Ohne Entscheidung', `<p class="ls-rot">${F.replace(/([^.])$/, '$1.')}</p>`) : ''}${abschnitt('wer', 'Wer ist dran', `<p><b>${w || HAUS[h].n}</b>${t.length && !t.every(x => String(w).includes(x)) ? `, verantwortlich: ${t.join(', ')}` : ''}</p>`)}${abschnitt('wege', 'Möglichkeiten', `<p class="ls-r">${STAU.U[q.u][2]}</p><button class="ls-weg hand" data-do="zahl:u:${h}:${q.kl}.${q.u}"><span><strong>${n === 1 ? 'Die Sache ansehen' : `Alle ${n.toLocaleString('de-DE')} ansehen`}</strong></span>${ico('next')}</button>`)}</div>${H.u.length > 1 ? alt : ''}`; }; }
  /* Das Dossier aus Smart: dieselben Überschriften. Seine Teile bleiben, wo dossier.js sie nachzieht ; dazu kommen nur Grund, Folge und wer dran ist */
  function dossierForm() {
    const e = $('dossier'); if (!e || e.querySelector('.ls-a')) return; const d = DOSSIER.jetzt(), l = L(d && d.dinge).filter(x => x.gewaehlt !== false), nr = [...e.querySelectorAll('[data-do^="dosDing:"]')].map(b => +b.dataset.do.split(':')[1]).filter(n => OBJ[n]), u = nr.map(n => STAU.von(n)).find(Boolean), vor = e.querySelector('[data-re="mach"]'); if (!vor || !l.length || e.querySelector('.do-gut')) return;
    const f = nr.map(n => SIEBEN.fall(n)).find(x => x && x.lage), warum = (f && f.lage.warum) || (u ? `${gross(STAU.U[u.u][1])}.` : ''), folge = (f && f.lage.folge) || (u && RAUML.FOLGE[u.u]) || '', w = nr.length ? STAU.wer(nr, 3, true) : '';
    vor.insertAdjacentHTML('beforebegin', geh(abschnitt('warum', 'Warum', warum && `<p>${KLAR.fkt(warum)}</p>`) + abschnitt('ohne', 'Ohne Entscheidung', folge && `<p class="ls-rot">${KLAR.fkt(folge).replace(/([^.])$/, '$1.')}</p>`) + abschnitt('wer', 'Wer ist dran', w && `<p><b>${w}</b></p>`))); const z = e.querySelector('.do-loes'); if (z && !/^\s*$/.test(z.textContent)) z.insertAdjacentHTML('afterbegin', '<h3 class="ls-h3">Möglichkeiten</h3>');
  }
  if (an) { const t0 = tafelR; tafelR = (...a) => { const r = t0(...a); dossierForm(); return r; }; }
  { const p0 = pJetzt; pJetzt = () => { const h = S.ueb ? null : an && S.modus === 0 && S.profil !== 'lo' && !ohneF() && hatFall() && schritt().art === 'jetzt' ? F() : null; return h ? fall(h) : p0(); }; }
  /* „Mehr“ in der ruhigen Stadt nennt die drei Zahlen der Leiste weiter */
  const zahlen = () => { if (!hier() || !ALTW) return null; const e = document.createElement('div'); e.innerHTML = ALTW; return e; };
  return { an, woher, satz, zahlen, liste, jetzt: () => liste().jetzt.map(x => x.f), sache, fall, zeigt, gewaehlt, wo, was };
})();
window.LEITL = LEITL;
