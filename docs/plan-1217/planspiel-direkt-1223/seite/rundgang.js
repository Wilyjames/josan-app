/* ---------- RUNDGANG: die Stadt in gut einer Minute (Chef, 23.12.2026: „On ne sait même pas de quoi il s'agit“) ----------
   Acht Stationen, je ein kurzer Satz mit der Zahl von jetzt. Er liegt über den vier Touren von teile/c5-tour.js und nutzt ihr Feld S.tour (TR): merken und zurückgeben, Pause, Tasten und „beendet sich beim Wechsel der Ansicht“ gelten also genauso.
   · Die Karte zeigt den Ort, alles andere wird dunkler (#rgLicht, fängt keinen Klick ab). Der Text (#rgKarte) steht nie auf dem, was er erklärt.
   · Jede Zahl kommt aus derselben Quelle wie die Anzeige daneben. Ist etwas nicht gelesen, steht das da.
   · Ohne Bewegung: kein Flug, kein Weiterlaufen von selbst, nur „Weiter“ und „Zurück“.
   · Die Einladung kommt beim ersten Besuch, einmal je Profil und Gerät (localStorage). */
const RUND = (() => {
  const R0 = $('rahmen'), N = 8, FRAGE = ['Was braucht die Woche?', 'Reichen Leute, Autos und Betten?', 'Was hängt an einem Ausfall?', 'Wie retten wir am meisten?', 'Hält er noch einen Ausfall aus?', 'Welche Frist kommt als Nächstes?', 'Was kostet der Plan mehr?', 'Was wissen wir aus alten Wochen?', 'Was erledigt der Zwilling selbst?'];
  const BHF7 = ['Beauftragt', 'Geplant', 'Bestätigt', 'Durchgeführt', 'Nachgewiesen', 'Freigegeben', 'Bilanz'];   /* wie auf der Karte */
  const licht = document.createElement('div'), karte = document.createElement('section'); licht.id = 'rgLicht'; licht.hidden = true; licht.setAttribute('aria-hidden', 'true'); karte.id = 'rgKarte'; karte.hidden = true; karte.setAttribute('aria-label', 'Rundgang'); R0.append(licht, karte);
  const an = () => !!(TR && TR.art === 'stadt'), el = s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length), hs = v => komma(v) + ' Std.', ngl = was => `${was} ${BALD ? 'werden gerade' : 'sind nicht'} gelesen.`;
  const ansicht = (m, x = {}) => { Object.assign(S, { live: null, folgen: 0, auto: 0, einst: '', haus: '', nah: 0, ding: '', karte: -1, bezug: null, licht: null }, x); modus(m); };
  /* ---------- die acht Stationen: Titel, Satz, Ansicht, was hell bleibt, wohin die Karte geht, Sekunden ---------- */
  const STATIONEN = [
    { t: 'Diese Stadt ist dein Betrieb', d: 8, an: () => ansicht(0), hell: () => el('#stadt'), kam: () => [[DEIN()], 1.45],
      s: () => { const d = UEBER.dienst(); return (d ? (d.l.length ? `Jetzt arbeiten laut Plan <b>${zahl(d.l.length, 'Person', 'Personen')}</b> auf ${zahl(d.orte, 'Baustelle', 'Baustellen')}.` : 'Gerade läuft laut Plan <b>keine Schicht</b>.') : ngl('Die Schichten')) + ` Jedes Haus ist ein Bereich. Du stehst hier: ${PN[S.profil]}.`; } },
    { t: 'Der Weg der Stunde, 1 bis 7', d: 9, mild: 1, an: () => ansicht(0), hell: () => [1, 2, 3, 4, 5, 6, 7].flatMap(n => el(`#schilder [data-ort="g${n}"]`)), kam: () => [['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7'], 0],
      s: () => { const g = (RE.pr || {}).eng, k = g && g.bahnhof, da = !UNGELESEN.has('sh') && k && g.stunden > 0 && HAUS[k]; return 'Jede Arbeitsstunde geht diesen Weg: vom Auftrag bis zur Bilanz.' + (UNGELESEN.has('sh') ? ' ' + ngl('Die Stunden') : da ? ` Am meisten fehlt gerade bei ${k[1]} ${BHF7[k[1] - 1]}: <b>${hs(g.stunden)}</b>` : ' Gerade fehlt nirgends eine Stunde.'); } },
    { t: 'Das brennt', d: 9, an: () => ansicht(0, { ueb: 1, uebw: '' }), oben: '#ueb-f', obenK: '#ueb-f .uebf', hell: () => { const f = el('#ueb-f')[0]; return f ? [[f.querySelector('.split'), f.querySelector('.uebf') || f]] : [el('#tafelR>.teil')[0]]; },
      s: () => { const A = UEBER.lage(), n = A && A.rot.length; return (!A || (UNGELESEN.has('faelle') && !n) ? ngl('Die Fälle') : n ? `<b>${zahl(n, 'Schicht ist', 'Schichten sind')} in Gefahr</b>, ${hs(KLAR.summe(A.rot))}` : 'Gerade ist <b>keine Schicht</b> in Gefahr.') + (el('#ueb-f')[0] ? ' Jede Zeile sagt, was fehlt, warum, wer dran ist und bis wann.' : ' Bei dir steht nur, was deinen Bereich angeht.'); } },
    { t: 'Neun Motoren rechnen mit', d: 12, an: () => ansicht(0), hell: () => el('#motoren'), motoren: 1,
      s: () => { const n = MOTV.stand.filter(q => q && q.s === 'ruft').length; return `${n ? `Bei <b>${n} von 9</b> bist du dran.` : 'Gerade bist du bei <b>keinem</b> dran.'} Jeder beantwortet eine Frage:`; } },
    { t: 'Simulation: erst probieren', d: 9, an: () => ansicht(2, { sim: 3, wert: 0 }), hell: () => [el('#tafelR .mvk')[0] || el('#tafelR>.teil')[0], el('#tafelR>.tun')[0]],
      s: () => { const w = R.woche(), k = w && w.gelesen && KOMB()[0]; return (!w ? 'Die Planempfehlung wird gerade gerechnet.' : !w.gelesen ? 'Der Wochenplan ist nicht gelesen.' : k ? `Dieser Plan rettet ${k.anf && k.anf.wartet ? 'bis zu ' : ''}<b>${std(k.std)}</b>` : 'Gerade ist <b>kein Plan</b> nötig.') + ' Probieren ändert nichts. ' + (NURLESEN.uebernehmen() ? 'Übernehmen kann der Administrator und jeder, dem er es freigibt.' : 'Erst „Übernehmen“ und dein Ja machen ernst.'); } },
    { t: 'Verlauf: was war', d: 8, an: () => ansicht(1, { verl: 0, kal: 1, kalM: '', kalJ: 0 }), oben: '.vtag', obenK: '.vkg', untenK: '.vkg button:not(:disabled)', hell: () => [el('#tafelR .vtag')[0] || el('#tafelR>.teil')[0]],
      s: () => (UNGELESEN.has('verlauf') || !NE ? 'Der Verlauf ist nicht gelesen.' : `An <b>${zahl(TAGL.length, 'Tag', 'Tagen')}</b> steht hier etwas.`) + ' Tippe im Kalender auf einen Tag und sieh, was sich geändert hat.' },
    { t: 'Vorschau: was kommt', d: 8, an: () => ansicht(3, { hor: 2, vk: 0 }), hell: () => [el('#tafelR>.teil')[0]],
      s: () => { const n = UNGELESEN.has('kommt') ? null : VORAUSK.liste(2).length; return (n == null ? ngl('Die Fristen') : n ? `In den nächsten 7 Tagen: <b>${zahl(n, 'Punkt', 'Punkte')}</b>.` : 'In den nächsten 7 Tagen: <b>nichts</b>.') + ' So siehst du eine Frist, bevor sie brennt.'; } },
    { t: 'Dein Platz', d: 9, mild: 1, luft: 44, an: () => ansicht(0, { ueb: 1 }), hell: () => el(`#schilder [data-ort="${DEIN()}"]`), kam: () => [[DEIN()], 1.9],
      s: () => { const p = S.profil, l = UNGELESEN.has('faelle') ? null : faelleVon(p), n = l && l.filter(f => f.werc === p).length, sim = !NURLESEN.uebernehmen(), ein = !NURLESEN.einstellen(); return `${PN[p]}: ${l == null ? ngl('Deine Fälle') : n ? `Bei <b>${zahl(n, 'Fall', 'Fällen')}</b> bist du dran.` : l.length ? `<b>${zahl(l.length, 'Fall ist', 'Fälle sind')} offen</b>, keiner wartet auf dich.` : 'Gerade wartet <b>kein Fall</b> auf dich.'} ${sim || ein ? 'Du darfst hier ' + und(['ansehen', ...(sim ? ['simulieren', 'übernehmen'] : []), ...(ein ? ['einstellen'] : [])]) + '.' : 'Du kannst alles ansehen. Mehr gibt der Administrator frei.'}`; } },
  ];
  const DAUER = STATIONEN.reduce((n, x) => n + x.d, 0);
  TOUREN.stadt = () => ({ n: 'Rundgang', kurz: 'Rundgang', l: STATIONEN, z0: 0, ze: DAUER, zeit: () => false });

  /* ---------- hell und dunkel ---------- */
  const vereint = l => { const r = l.filter(Boolean).map(e => e.getBoundingClientRect()); return { l: Math.min(...r.map(q => q.left)), t: Math.min(...r.map(q => q.top)), r: Math.max(...r.map(q => q.right)), b: Math.max(...r.map(q => q.bottom)), e: l.find(Boolean) }; };
  /* Was hell bleibt, als Rechtecke, beschnitten auf das, was man wirklich sieht (die Tafel rollt, ihr Fuß liegt darüber) */
  function felder() {
    const x = TR.l[TR.i], lu = x.luft || 0, se = $('seite'), sr = se.getBoundingClientRect(), kopfL = haft(), fuss = el('#tafelR>.tun>button,#tafelR>.tun>.paar').map(e => e.closest('.tun'))[0], ft = fussAb(); let l = []; try { l = x.hell().filter(Boolean); } catch (e) { l = []; }
    return l.map(e => vereint(Array.isArray(e) ? e : [e])).map(q => { const p = q.e && se.contains(q.e), f = fuss && fuss.contains(q.e); return { l: Math.max(q.l, p ? sr.left : 0) - (p ? 0 : 5 + lu), r: Math.min(q.r, p ? sr.right : innerWidth) + (p ? 0 : 5 + lu), t: Math.max(q.t, p ? (f ? sr.top : kopfL) : 0) - (p ? 0 : 4 + lu), b: Math.min(q.b, p ? sr.bottom : innerHeight, p && !f ? ft : innerHeight) + (p ? 0 : 4 + lu) }; }).filter(q => q.r - q.l > 8 && q.b - q.t > 8);
  }
  /* oberer Rand der Knöpfe, die unten in der Tafel stehen bleiben */
  const fussAb = () => { const klebt = el('#tafelR .tun,#tafelR .tun>*').filter(e => getComputedStyle(e).position === 'sticky'), fuss = el('#tafelR>.tun>button,#tafelR>.tun>.paar').map(e => e.closest('.tun'))[0]; return klebt.length ? vereint(klebt).t - 8 : fuss ? vereint([...fuss.children].filter(e => e.getClientRects().length)).t - 8 : innerHeight; };
  /* unterer Rand dessen, was oben in der Tafel haften bleibt, wenn sie rollt */
  const haft = () => { const se = $('seite'), t = se.getBoundingClientRect().top; return se.scrollTop < 2 ? t : Math.max(t, ...[...document.querySelectorAll('#griff,#tafelR>*,#tafelR .uebnav')].filter(e => getComputedStyle(e).position === 'sticky' && !e.matches('.tun')).map(e => e.getBoundingClientRect()).filter(q => q.height && q.top < t + 40).map(q => q.bottom)); };
  let zuletzt = '';
  const ueber = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));
  function stelle() {
    if (!an()) return; const x = TR.l[TR.i], F = S.haus ? [] : felder(), W = innerWidth, H = innerHeight, st = $('stadt').getBoundingClientRect(), klein = W <= 950, M = lageMass(), nav = klein ? $('modi').getBoundingClientRect() : null, unten = (nav && nav.top > H / 2 ? nav.top : Math.min(H, st.bottom)) - (klein ? 8 : 16), mo = $('motoren'), oben = (mo && mo.offsetHeight ? mo.getBoundingClientRect().bottom : KOPFZ.getBoundingClientRect().bottom) + (klein ? 8 : 16);
    const breit = klein ? W - 16 : Math.min(x.motoren ? 860 : 620, M.w - 32); karte.style.width = breit + 'px'; const h = karte.offsetHeight, li = klein ? 8 : st.left + (M.w - breit) / 2;
    /* unten auf der Karte ; liegt dort, was erklärt wird, oben ; sonst wo am wenigsten verdeckt wird. Die ganze Karte als Feld (Station 1) zählt nicht als verdeckt. */
    const ganz = q => q.r - q.l > st.width * .9 && q.b - q.t > st.height * .9, orte = [unten - h, oben].map(t => ({ t, v: F.filter(q => !ganz(q)).reduce((n, q) => n + ueber({ l: li, r: li + breit, t, b: t + h }, q), 0) })), o = orte[0].v <= orte[1].v ? orte[0] : orte[1];
    karte.style.left = Math.round(li) + 'px'; karte.style.top = Math.round(Math.max(4, o.t)) + 'px'; karte.dataset.verdeckt = Math.round(o.v);
    const rd = q => { const a = Math.min(12, (q.r - q.l) / 2, (q.b - q.t) / 2), z = v => v.toFixed(1); return `M${z(q.l + a)} ${z(q.t)}H${z(q.r - a)}A${a} ${a} 0 0 1 ${z(q.r)} ${z(q.t + a)}V${z(q.b - a)}A${a} ${a} 0 0 1 ${z(q.r - a)} ${z(q.b)}H${z(q.l + a)}A${a} ${a} 0 0 1 ${z(q.l)} ${z(q.b - a)}V${z(q.t + a)}A${a} ${a} 0 0 1 ${z(q.l + a)} ${z(q.t)}Z`; }, loch = F.map(rd).join(''), sig = [W, H, loch, S.haus].join('|');
    if (sig === zuletzt) return; zuletzt = sig; licht.hidden = !!S.haus || !F.length; licht.className = x.mild ? 'mild' : ''; licht.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path fill-rule="evenodd" d="M0 0H${W}V${H}H0Z${loch}"/>${F.filter(q => !ganz(q)).map(q => `<path class="rand" d="${rd(q)}"/>`).join('')}</svg>`;
  }
  /* Die Karte fliegt so, dass die Orte in der freien Fläche über dem Text liegen */
  function flieg(weich) {
    const k = TR.l[TR.i].kam; if (S.haus) return; let [l, z] = k ? k() : [[], 1]; l = l.map(q => O[q]).filter(Boolean); const M = lageMass(); KAM.an = 0; KAM.hand = 0; if (!l.length) { S.zoom = 1; S.px = S.py = 0; } else {
      const kb = karte.getBoundingClientRect(), sz = $('szene').getBoundingClientRect(), ob = M.my - Math.max(60, (M.my - M.ob) * .82), un = Math.min(M.h - (M.blatt || 0), Math.max(ob + 120, kb.top - sz.top)) - 34, xs = l.map(o => o.x), ys = l.flatMap(o => [o.y, o.y - (o.hh || 0) / 2]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys);
      S.zoom = z || Math.max(zoomKlein(), Math.min(1.6, (M.w - (M.kl ? 70 : 220)) / ((b - a || 1) * M.k), (un - ob - 40) / ((d - c || 1) * M.k))); S.scale = M.k * S.zoom; S.px = -((a + b) / 2 - KARTE.x) * S.scale; S.py = (ob + un) / 2 - M.my - ((c + d) / 2 - KARTE.y) * S.scale; }
    if (weich && !S.ruhig) { $('welt').classList.add('flug'); $('schilder').classList.add('weg'); clearTimeout(flieg.t); flieg.t = setTimeout(() => { $('welt').classList.remove('flug'); $('schilder').classList.remove('weg'); akteure(); stelle(); }, 580); }
    lage(); akteure();
  }
  /* ---------- die Karte mit dem Text ---------- */
  function zeichne() {
    const T = TR, x = T.l[T.i], letzte = T.i === N - 1, wartet = !!S.haus, steht = T.halt || wartet; let s; try { s = x.s(); } catch (e) { s = 'Das ist gerade nicht gelesen.'; }
    karte.className = (steht ? 'steht ' : '') + (x.motoren ? 'mot' : ''); $('tourBar').hidden = true;
    karte.innerHTML = `<div class="rgo"><small>${wartet ? 'Der Rundgang wartet' : `${T.i + 1} von ${N}`}</small><button data-do="tourEnde" class="rgz" aria-label="Rundgang beenden" title="Beenden (Esc). Du bekommst deine Ansicht von vorher zurück.">${ico('close')}</button></div><div role="status"><h2>${x.t}</h2><p>${s}</p></div>`
      + (x.motoren ? `<ol class="rgm">${FRAGE.map((q, i) => `<li data-i="${i}"><b>${MOTV.kurz[i]}</b><span>${q}</span></li>`).join('')}</ol>` : '')
      + `<div class="rgu"><div class="rgp" aria-hidden="true">${T.l.map((q, i) => `<i class="${i < T.i ? 'war' : i === T.i ? 'jetzt' : ''}"><b></b></i>`).join('')}</div><button data-do="tourZur" aria-label="Eine Station zurück" title="Zurück (Pfeil links)"${T.i ? '' : ' disabled'}>${ico('prev')}</button>`
      + (S.ruhig || (letzte && T.aus2) ? (letzte ? `<button data-do="tourNeu" aria-label="Noch einmal von vorn" title="Noch einmal von vorn">${ico('undo')}</button>` : '') : `<button data-do="tourHalt" aria-label="${steht ? 'Weiter abspielen' : 'Pause'}" title="${steht ? 'Weiter abspielen' : 'Pause'} (Leertaste)">${ico(steht ? 'play' : 'pause')}</button>`)
      + `<button data-do="tourVor" class="rgw">${wartet ? 'Zurück zum Rundgang' : letzte ? 'Fertig' : 'Weiter'}${ico(letzte && !wartet ? 'check' : 'next')}</button></div>`;
    linie();
  }
  let MI = -1;
  function linie() {
    const T = TR, b = karte.querySelector('.jetzt b'); if (!b) return; const x = T.l[T.i]; b.style.width = (S.ruhig ? 100 : Math.min(1, T.t / x.d) * 100).toFixed(1) + '%';
    if (x.motoren) { const i = S.ruhig ? -1 : Math.min(8, Math.floor(T.t / x.d * 9.01)); if (i === MI && karte.querySelector('.rgm .an')) return; MI = i; karte.querySelectorAll('.rgm li').forEach((e, k) => e.classList.toggle('an', k === i)); const m = document.querySelectorAll('#motoren button')[i], q = $('motoren'); if (m && q.scrollWidth > q.clientWidth + 4) q.scrollTo({ left: m.offsetLeft - 16, behavior: 'smooth' }); }
  }
  /* ---------- gehen ---------- */
  function geh(i, weich = true) {
    const T = TR; T.i = i; T.t = 0; T.aus2 = 0; MI = -1; zuletzt = ''; FEST++; try { T.l[i].an(); } finally { FEST--; } S.spielt = false; takt(); if (typeof BLATT !== 'undefined' && BLATT.an()) BLATT.setze('halb');
    const war = karte.contains(document.activeElement) && document.activeElement.dataset.do; zeichne(); if (war) { const b = karte.querySelector(`[data-do="${war}"]:not(:disabled)`) || karte.querySelector('.rgw'); b.focus({ preventScroll: true }); }
    $('seite').scrollTop = 0; if (T.l[i].oben) { const e = (innerWidth <= 950 && T.l[i].obenK && el('#tafelR ' + T.l[i].obenK)[0]) || el('#tafelR ' + T.l[i].oben)[0];   /* am Telefon ist wenig Platz: die erste Zeile selbst, im Kalender die Tage */ if (e) $('seite').scrollTop += e.getBoundingClientRect().top - $('seite').getBoundingClientRect().top - (innerWidth <= 950 ? 28 : 12); if (e) { const u = haft() - e.getBoundingClientRect().top; if (u > 0) $('seite').scrollTop -= u; const g = innerWidth <= 950 && T.l[i].untenK && el('#tafelR ' + T.l[i].untenK).pop(), v = g ? g.getBoundingClientRect().bottom + 6 - fussAb() : 0; if (v > 0) $('seite').scrollTop += v; } }
    stelle(); flieg(weich); stelle(); wecken();
  }
  let uhr = 0; const nachsehen = () => { if (an()) stelle(); };
  function auf() { karte.hidden = false; R0.classList.add('mitrund'); clearInterval(uhr); uhr = setInterval(nachsehen, 250); addEventListener('resize', nachsehen); }
  function ab() { karte.hidden = licht.hidden = true; karte.innerHTML = licht.innerHTML = ''; R0.classList.remove('mitrund'); clearInterval(uhr); removeEventListener('resize', nachsehen); clearTimeout(flieg.t); $('welt').classList.remove('flug'); $('schilder').classList.remove('weg'); }
  const EXTRA = ['ueb', 'uebw', 'kal', 'kalM', 'kalJ', 'vk', 'licht', 'bl'];
  function start() {
    merke(); zuF(); if (TR) tourEnde(true); if (S.bezug) BEZUG.aus(true); const vor = tourMerken(), x = {}; EXTRA.forEach(k => { x[k] = S[k]; });
    TR = Object.assign(TOUREN.stadt(), { art: 'stadt', i: 0, z: 0, t: 0, halt: false, in: null, fertig: 0, vor, prof: S.profil, dauer: DAUER, aus: () => { ab(); EXTRA.forEach(k => { S[k] = x[k]; }); if (typeof BLATT !== 'undefined') BLATT.setze(x.bl); } });
    kamNeu(); auf(); kopf(); geh(0); const b = karte.querySelector('.rgw'); if (b) b.focus({ preventScroll: true });
  }
  const zuHaus = () => { S.haus = ''; S.nah = 0; S.ding = ''; S.karte = -1; S.einst = ''; };
  /* ---------- die Griffe der Touren: Beim Rundgang gelten diese, sonst die von c5-tour.js ---------- */
  const eigen = (alt, neu) => (...a) => (an() ? neu(...a) : alt(...a));
  tourTakt = eigen(tourTakt, dt => {
    const T = TR; if (S.modus && !S.haus && S.ph < FAHRT) { S.ph += dt; stellen(); } if (T.halt || S.haus || S.ruhig || T.aus2) return S.modus > 0 && !S.haus && S.ph < FAHRT;
    T.t += dt * S.tempo; if (T.t >= T.l[T.i].d) { if (T.i < N - 1) { geh(T.i + 1); return true; } T.t = T.l[T.i].d; T.aus2 = 1; zeichne(); stelle(); return false; } linie(); return true; });
  tourWeiter = eigen(tourWeiter, () => { const T = TR; if (S.haus) { zuHaus(); T.halt = false; malen({ oben: true, alles: true }); return geh(T.i, false); } T.halt = false; if (T.i >= N - 1) return tourEnde(); geh(T.i + 1); });
  tourZur = eigen(tourZur, () => { if (S.haus) zuHaus(); TR.halt = false; geh(Math.max(0, TR.i - 1)); });
  tourPause = eigen(tourPause, v => { const T = TR; if (S.haus && v == null) return tourWeiter(); if (T.aus2) return; T.halt = v == null ? !T.halt : !!v; const f = karte.contains(document.activeElement); zeichne(); if (f) karte.querySelector('[data-do="tourHalt"]').focus({ preventScroll: true }); stelle(); wecken(); });
  tourKopf = eigen(tourKopf, () => { $('tourBar').hidden = true; R0.classList.add('mittour'); R0.classList.remove('imhalt'); if (karte.innerHTML) { const f = karte.contains(document.activeElement) && document.activeElement.dataset.do; zeichne(); if (f) { const b = karte.querySelector(`[data-do="${f}"]:not(:disabled)`); if (b) b.focus({ preventScroll: true }); } stelle(); } });
  tourLinie = eigen(tourLinie, linie); tourSprung = eigen(tourSprung, () => { zeichne(); stelle(); }); tourRaus = eigen(tourRaus, () => {}); tourSpielt = eigen(tourSpielt, () => { S.spielt = false; takt(); }); tourStart = (alt => a => (a === 'stadt' ? start() : alt(a)))(tourStart);
  tourKnopf2 = eigen(tourKnopf2, () => kn('tourZur', 'Eine Station zurück', 'prev', 'neben', TR.i ? '' : 'disabled'));
  ACT.tourStadt = () => start();
  karte.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); act(e.key === 'ArrowRight' ? 'tourVor' : 'tourZur'); } });
  { let x0 = null, y0 = 0; karte.addEventListener('pointerdown', e => { x0 = e.pointerType === 'mouse' ? null : e.clientX; y0 = e.clientY; }); karte.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) < 48 || Math.abs(dx) < 1.5 * Math.abs(dy)) return; if (dx < 0 && TR && TR.i >= N - 1) return; act(dx < 0 ? 'tourVor' : 'tourZur'); }); karte.addEventListener('pointercancel', () => { x0 = null; }); }

  /* ---------- im Fenster „Geführte Tour“ steht er zuoberst ---------- */
  tourMenue = (alt => () => { alt(); const p = document.querySelector('#fenster .pl'); if (p) { const vor = document.querySelector('#fenster p'); p.insertAdjacentHTML('beforebegin', `<button class="haupt rgstart" data-do="tourStadt">${ico('play')}Rundgang starten</button><p class="kleinp rgsatz">Acht Stationen, ${DAUER} Sekunden: was diese Stadt ist und was du hier tun kannst, mit den Zahlen von jetzt.</p><h3 class="rgmehr">Mehr Touren</h3>`); if (vor && !vor.matches('.rgsatz')) p.before(vor); } })(tourMenue);

  /* ---------- die Einladung: eine Zeile, einmal ---------- */
  const SCHL = 'josan-planspiel-rundgang-' + (((ZUSATZ.profil || {}).ich || {}).k || 'entwurf'); let zeile = null;
  const gesehen = () => { try { return !!localStorage.getItem(SCHL); } catch (e) { return true; } }, weg = () => { if (zeile) { zeile.remove(); zeile = null; if (window.FERTIG) lage(); } };
  function merke() { try { localStorage.setItem(SCHL, '1'); } catch (e) { /* ohne Speicher: keine Einladung */ } weg(); }
  function laden() {
    if (zeile || gesehen() || BALD || S.tour || S.bezug || S.live || S.haus || S.modus || $('fenster').open) return; try { localStorage.setItem(SCHL, '1'); } catch (e) { return; }
    zeile = document.createElement('div'); zeile.id = 'rgEin'; zeile.innerHTML = `<button data-do="tourStadt">${ico('play')}<span>Neu hier? Rundgang, ${DAUER} Sekunden</span></button><button data-do="rgWeg" aria-label="Einladung schließen">${ico('close')}</button>`; $('stadt').append(zeile); lage(); setTimeout(weg, 40000);
  }
  ACT.rgWeg = () => weg(); { const m = modus; modus = (...a) => { weg(); return m(...a); }; const h = innen; innen = (...a) => { if (S.haus) weg(); return h(...a); }; }
  const warte = () => (window.FERTIG ? setTimeout(laden, 1600) : setTimeout(warte, 300)); warte();
  return { an, start, STATIONEN, FRAGE, DAUER, felder, laden, schluessel: SCHL, namen: PN };
})();
window.RUND = RUND;
