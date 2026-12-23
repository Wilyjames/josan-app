/* ---------- Die neun Motoren, vorn ----------
   Ein Band unter dem Kopf, immer zu sehen: neun Schilder, jedes mit seinem Namen, EINEM Ergebnis von jetzt und seinem Zustand. Ein Klick öffnet die Ansicht des Motors.
   In der Ansicht stehen gleich unter dem Titel alle Funktionen dieses Motors, jede einen Klick entfernt. Dazu kommt nur etwas: Keine Ansicht verliert etwas.
   Jede Zahl kommt aus derselben Rechnung wie die Ansicht (zielSchritte, STUNDEN, KOMB, R.halt, VORAUSK, KOSTEN, GED, AUTO). Nichts wird hier selbst gerechnet.
   Das Band rechnet in den Pausen des Browsers, ein Schild nach dem anderen, und nur, wenn sich etwas geändert hat. Es gibt keine Schleife. */
const MOTV = (() => {
  const FARBE = { ruft: C.gelb, rechnet: C.lila, ruhig: C.mint, fehlt: C.soft }, WORT = { ruft: 'ruft dich', rechnet: 'rechnet', ruhig: 'ruhig' };
  const da = (s, z, t) => ({ s, z, t }), RECH = t => da('rechnet', '', t || 'Wird gerade gerechnet.'), fehlt = (t, w) => ({ s: 'fehlt', z: '', t, w: w || 'nicht gelesen' });
  const ohneWoche = r => fehlt(r && /Wochenplan/.test(r.grund || '') ? 'Der Wochenplan ist nicht gelesen.' : 'Die Rechnung ist abgebrochen.', r && /Wochenplan/.test(r.grund || '') ? 'nicht gelesen' : 'nicht gerechnet');
  const ngl = id => UNGELESEN.has('motor ' + id), mal = (n, a, b) => [n.toLocaleString('de-DE'), n === 1 ? a : b];
  /* ---- die neun Ergebnisse. z = die Zahl, t = was sie heißt ---- */
  const ERG = [
    () => { const q = zielSchritte(); if (!q) { const z = ZIEL(); return z && !z.gelesen ? ohneWoche(z) : RECH(); } if (q.z.haelt) return da('ruhig', '0', 'Schritte nötig: Dein Ziel hält schon.'); const n = q.k.i.length; if (!n) return da('ruft', '0', 'Schritte möglich. Mit eigenen Leuten geht es nicht.');
      const A = ANFAHRT.plan({ wahl: [...q.n, ...q.weg] }), [z, t] = mal(n, 'Schritt rettet', 'Schritte retten'); return da(Math.min(...q.n.map(ANFAHRT.bis)) <= q.z.jetzt ? 'ruft' : 'ruhig', z, `${t} ${A.wartet ? 'bis zu ' + stdM(q.k.min) : stdM(A.mach)}`); },
    () => { const w = R.woche(), z = R.ziel('woche'); if (!w || (w.gelesen && !z)) return RECH(); if (!w.gelesen || !z.gelesen) return ohneWoche(w.gelesen ? z : w); const T = STUNDEN.rechne(z, KOMB()[0] ? ANFAHRT.alle(KOMB()[0].x) : []); if (!T.n) return da('ruhig', '0', 'Schichten offen: Die Woche geht auf.');
      const p = T.l.filter(q => q.art === 'person').length, [n, t] = mal(T.n, 'Schicht offen', 'Schichten offen'); return da('ruft', n, `${t}, ${p ? p + ' ohne Person' : 'nur das Fahrzeug fehlt'}`); },
    () => { if (ngl('folgen')) return fehlt('Die Folgen sind nicht gelesen.'); const e = RE.m.folgen.e, n = Array.isArray(e.n) ? e.n.length : +e.n; if (!(n >= 0)) return fehlt('Die Folgen sind nicht gelesen.'); const [z, t] = mal(n, 'Ereignis trifft', 'Ereignisse treffen'); return da('ruhig', z, n ? `${t} ${e.v} Vorgänge` : 'Ereignisse mit Folgen'); },
    () => { const w = R.woche(); if (!w) return RECH(); if (!w.gelesen) return ohneWoche(w); if (!w.lage.d.off) return da('ruhig', '0 Std.', 'offen: Die Woche braucht keinen Plan.'); const k = KOMB()[0]; if (!k) return da('ruft', '0 Std.', 'zu retten: Kein Plan hilft.'); return da(k.std - k.si > .04 ? 'ruft' : 'ruhig', std(k.std), k.of > .04 ? `zu retten, ${std(k.of)} bleiben offen` : 'zu retten, nichts bleibt offen'); },
    /* 33 Ausfälle einzeln zu prüfen hält den Rechner einige Sekunden fest. Darum nach dem Öffnen einmal in Ruhe ; mit Annahmen erst, wenn du die Ansicht öffnest: Sonst müsste deine nächste Frage warten. */
    () => { if (offen() === 4) haltNr = AN.nr; if (AN.zahl() && haltNr !== AN.nr) return da('ruhig', '', 'Mit deinen Annahmen noch nicht geprüft. Tippe hier.'); const h = ruhe ? R.halt() : null; if (!h) { const p = ruhe && R.fortschritt({ art: 'halt' }); return RECH(p ? `${p[0]} von ${p[1]} Ausfällen geprüft.` : ''); } if (!h.gelesen) return ohneWoche(h); const n = h.p.length; if (!n) return da('ruhig', '0', `von ${h.n} Ausfällen reißen eine Schicht auf`); const [z, t] = mal(n, 'Ausfall trifft Schichten', 'Ausfälle treffen Schichten'); return da(h.p.some(x => x.verl) ? 'ruft' : 'ruhig', z, `${t}, bis ${KRISE.dt(Math.max(0, ...h.p.map(x => x.betr)))}`); },
    () => { if (ngl('kommt')) return fehlt('Die Vorschau ist nicht gelesen.'); const l = [0, 1, 2].map(i => VORAUSK.liste(i).length), n = l[0] + l[1] + l[2]; if (VORAUSK.alle().rechnet && !n) return RECH(); if (!n) return da('ruhig', '0', 'Risiken in den nächsten 7 Tagen'); const [z, t] = mal(n, 'Risiko in 7 Tagen', 'Risiken in 7 Tagen'); return da(l[0] || l[1] ? 'ruft' : 'ruhig', z, `${t}, ${l[0] ? l[0] + ' in dieser Stunde' : l[1] ? l[1] + ' heute' : 'heute noch keine'}`); },
    () => { if (!KOSTEN.darf()) return fehlt('Beträge sieht nur, wer sie sehen darf.', 'dein Profil'); if (!hatFall()) return da('ruhig', '', 'Kein offener Fall, also keine Mehrkosten.'); const r = RF(); if (!r) return RECH(); const l = opts(), i = l[S.opt] ? S.opt : 0, o = l[i]; if (!o || o.x.statisch || !o.x.wahl.length) return da('ruhig', '', 'Dieser Fall braucht kein Geld.');
      const k = KOSTEN.von(o.x), b = Math.round(k.eur * 100) / 100, B = b.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'; if (k.unvoll && !k.eur) return fehlt(`${VORS(i)}: ${und(k.fehlt)} ohne Preis`, 'Preis fehlt'); return da('ruhig', (k.unvoll ? 'ab ' : '') + B, `für ${VORS(i)}`); },
    () => { if (typeof GED === 'undefined' || !ZUSATZ.ged) return fehlt('Die Antworten sind nicht gelesen.'); let n = 0; for (let i = 0; i < MA.length; i++) if ((GED.erfahrung(i) || {}).abzug > 0) n++; return n ? da('ruhig', ...mal(n, 'Person sagt oft ab oder spät zu', 'Personen sagen oft ab oder spät zu')) : da('ruhig', '0', 'Personen mit vielen Absagen'); },
    () => { if (typeof AUTO === 'undefined') return fehlt('Der Autopilot ist nicht gelesen.'); const s = AUTO.stand(), n = s.zahl.vorgeschlagen; if (s.z === 2) return da('ruft', '', 'Unterbrochen: Ein Mensch muss ihn freigeben.'); return da(n ? 'ruft' : 'ruhig', String(n), `vorgeschlagen, ${s.zahl.blockiert} blockiert`); },
  ];
  const kurz = ['Vom Ziel her', 'Geht es auf?', 'Was folgt?', 'Der beste Plan', 'Was hält es aus?', 'Was kommt?', 'Was kostet es?', 'Gelernt', 'Autopilot'];
  /* ---- alle Funktionen je Motor: [Zeichen, Name, Befehl] oder [Zeichen, Name, '', Überschrift in der Ansicht, Befehl davor] ---- */
  const FKT = [
    [['flag', 'Ziel wählen', '', 'Welches Ziel?'], ['clock', 'Stunden festlegen', '', 'So viele Stunden willst du retten'], ['cal', 'Schicht für Schicht', '', 'Schicht für Schicht'], ['route', 'Fahrzeit ändern', '', 'Fahrzeit je Baustelle'], ['money', 'Kostengrenze setzen', '', 'Was darf es kosten?'], ['check', 'Schritte ansehen', '', 'Die Schritte dorthin'], ['warn', 'Ausfall proben', '', 'Probe: Ein Fahrer oder ein Fahrzeug fällt aus'], ['shield', 'Was fest bleibt', '', 'Was dabei nie angetastet wird']],
    [['cal', 'Schicht für Schicht', '', 'Schicht für Schicht'], ['route', 'Fahrzeit ändern', '', 'Fahrzeit je Baustelle'], ['check', 'Acht Bedingungen', '', 'Die acht Bedingungen für jede Schicht'], ['car', 'Bett, Fahrt, Material', '', 'Logistik: Ist das auch machbar?'], ['users', 'Wer bekommt wen?', '', 'Einzeln möglich, zusammen auch?'], ['site', 'Jede Baustelle', '', 'Jede Baustelle der Woche'], ['future', 'Wochen danach', '', 'Die Wochen danach'], ['doc', 'Nachweis erstellen', 'dispoNachweis']],
    [['route', 'Der Reihe nach', '', 'Der Reihe nach'], ['warn', 'Was offen bleibt', '', 'Was ohne Handeln offen bleibt'], ['check', 'Was geregelt ist', '', 'Was dieser Vorschlag wirklich regelt'], ['city', 'Ganzer Betrieb', '', 'Heute im ganzen Betrieb'], ['sim', 'Vorschläge prüfen', 'modus:2'], ['menu', 'Anderer Fall', 'faelle']],
    [['idea', 'Pläne vergleichen', 'wert:0'], ['cal', 'Schicht für Schicht', '', 'Schicht für Schicht'], ['route', 'Fahrzeit ändern', '', 'Fahrzeit je Baustelle'], ['memo', 'So ist er gesucht', '', 'So ist der Plan gesucht'], ['check', 'Schritte ansehen', '', 'So sieht das aus'], ['car', 'Ist er machbar?', '', 'Ist dieser Plan auch machbar?'], ['flag', 'Was daraus folgt', '', 'Was aus diesem Plan folgt'], ['clock', 'Engste Nacht', '', 'Die engste Nacht']],
    [['user', 'Einer fällt aus', 'art4:0'], ['users', 'Mehrere zugleich', 'art4:2'], ['warn', 'Ganzes Ereignis', 'art4:1'], ['shield', 'Alle Ausfälle', '', 'Jeder Ausfall für sich', 'art4:0'], ['sim', 'Was wäre wenn?', 'wasWaere'], ['play', 'Ernstfall üben', 'uebung']],
    [['clock', 'Nächste Stunde', 'mvHor:0'], ['live', 'Heute', 'mvHor:1'], ['cal', '7 Tage', 'mvHor:2'], ['cal', '30 Tage', 'mvHor:3'], ['future', '90 Tage', 'mvHor:4'], ['check', 'Trifft sie zu?', 'vk:1'], ['money', 'Kosten vergleichen', 'vkost'], ['doc', 'Je Bahnhof', 'mvMehr']],
    [['money', 'Vorschläge vergleichen', '', 'Die Vorschläge im Vergleich'], ['memo', 'Entscheidungskarte', 'ekarte'], ['route', 'Fahrt rechnen', '', 'So rechnet die App die Fahrt'], ['gear', 'Preise ändern', '', 'Annahmen der Probe zum Geld'], ['flag', 'Projekt dahinter', '', 'Das Projekt dahinter'], ['idea', 'Bester Plan', '', 'Der beste Plan der Woche'], ['site', 'Je Baustelle', '', 'Was die Baustellen bisher gebracht haben'], ['chart', 'Geschätzt und bezahlt', 'vkost']],
    [['memo', 'Überblick', 'mgelernt:0'], ['check', 'Entscheidungen', 'mgelernt:1'], ['chat', 'Antworten', 'mgelernt:2'], ['future', 'Vorhersage', 'mgelernt:3'], ['clock', 'Auf Dauer', 'mgelernt:4'], ['undo', 'Was ist passiert?', 'verl:0']],
    [['gear', 'Steuern', 'mauto:0'], ['hand', 'Aktionen', 'mauto:1'], ['lock', 'Rechte', 'mauto:2'], ['doc', 'Protokoll', 'mauto:3'], ['play', 'Nächster Durchgang', 'apLauf'], ['user', 'Selbst übernehmen', 'apHand'], ['undo', 'Neu lesen', 'apLesen']],
  ];
  /* ---- welcher Motor ist gerade offen? -1: keiner ---- */
  const offen = () => (S.haus || S.einst || S.live || S.bezug || TR ? -1 : S.auto ? 8 : S.modus === 2 ? { 1: 0, 2: 1, 3: 3, 4: 4, 5: 6 }[S.sim] ?? -1 : S.modus === 3 ? 5 : S.modus === 1 ? (S.verl === 2 ? 7 : -1) : S.folgen && hatFall() ? 2 : -1);
  /* ---- das Band ---- */
  const E = document.createElement('div'); E.id = 'motoren'; E.setAttribute('role', 'navigation'); E.setAttribute('aria-label', 'Die neun Motoren'); $('flaeche').before(E);
  const stand = MOTOR.map(() => RECH()), alt = [];
  const schild = i => { const q = stand[i]; return `<span class="mvn"><i class="pkt"></i><b>${kurz[i]}</b></span><span class="mvz">${q.z ? `<b>${q.z}</b> ` : ''}<span class="mvt">${q.t}</span></span><span class="mvs">${q.s === 'fehlt' ? 'fehlt: ' + q.w : WORT[q.s]}</span>`; };
  E.innerHTML = MOTOR.map((m, i) => `<button type="button" data-do="motor:${i}" data-motor="${i}"></button>`).join('');
  const K = [...E.children];
  const zeige = i => { const h = geh(schild(i)); if (alt[i] === h) return; alt[i] = h; K[i].innerHTML = h; K[i].dataset.z = stand[i].s; K[i].style.setProperty('--t', FARBE[stand[i].s]); };
  K.forEach((_, i) => zeige(i));
  let haltNr = -1, ruhe = false, sig = '', akt = -2, reihe = [], lauf = 0;
  const pause = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 250 }) : f => setTimeout(f, 60);
  const merk = () => [AN.nr, R.laeuft, R.datenStand, S.fall, S.opt, S.zi, S.zh, S.zk, S.profil, AN.kmh, AN.ohnePreis, JSON.stringify(AN.geld), offen() === 4, typeof AUTO === 'undefined' ? '' : AUTO.st.z + '.' + AUTO.st.log.length + '.' + AUTO.st.lauf].join('|');
  const rechne = i => { let q; try { q = ERG[i](); } catch (e) { q = fehlt('Dieser Motor hat gerade kein Ergebnis.', 'nicht gerechnet'); } stand[i] = q; zeige(i); };
  /* so viele Schilder, wie in eine Pause passen: höchstens 12 ms am Stück */
  const eins = () => { lauf = 0; const t = performance.now(); if (!window.FERTIG) return los(); while (reihe.length && performance.now() - t < 12) rechne(reihe.shift()); if (reihe.length) return los(); if (!ruhe && !R.laeuft) { ruhe = true; reihe = [4]; los(); } };
  const los = () => { if (!lauf) { lauf = 1; pause(eins); } };
  const puls = () => {
    const a = offen(); if (a !== akt) { akt = a; K.forEach((k, i) => { if (i === a) k.setAttribute('aria-current', 'true'); else k.removeAttribute('aria-current'); }); if (a >= 0 && E.scrollWidth > E.clientWidth) { const k = K[a]; E.scrollTo({ left: k.offsetLeft - (E.clientWidth - k.offsetWidth) / 2, behavior: S.ruhig ? 'auto' : 'smooth' }); } }
    const s = merk(); if (s !== sig) { sig = s; reihe = MOTOR.map((_, i) => i); los(); }
  };
  /* Pfeile gehen von Schild zu Schild, Pos1 und Ende an den Rand */
  E.addEventListener('keydown', e => { const i = K.indexOf(document.activeElement), z = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: 8 }[e.key]; if (i < 0 || z == null) return; e.preventDefault(); e.stopPropagation(); K[(z + 9) % 9].focus(); });
  /* ---- die Funktionen in der Ansicht: gleich unter dem Titel. Steht dort schon ein Feld der Ansicht selbst (.fkt), bleibt es bei dem. ---- */
  const nach = h => { let t = 0; const r = /<(\/?)div\b/g; for (let m; (m = r.exec(h));) { t += m[1] ? -1 : 1; if (!t) return h.indexOf('>', m.index) + 1; } return -1; };
  const zahlVon = (i, k) => (i === 5 && k < 5 && !ngl('kommt') ? VORAUSK.liste(k).length : i === 8 && k === 1 && typeof AUTO !== 'undefined' ? AUTO.stand().aktionen.length : null);
  const angew = (i, b) => (i === 4 ? b === 'art4:' + (S.art4 || 0) : i === 5 ? b === 'mvHor:' + S.hor && !S.vk || (b === 'vk:1' && !!S.vk) : i === 7 ? b === 'mgelernt:' + (S.gv || 0) && (S.gv || S.gm) : i === 8 ? b === 'mauto:' + AUTO.st.tab : false);
  const feld = (i, h) => `<div role="navigation" class="teil eng mvf" data-mvf="${i}" aria-label="Funktionen: ${kurz[i]}">${FKT[i].map((f, k) => { if (!f[2] && !f[4] && !h.includes(f[3])) return ''; if (f[2] === 'apHand' && !h.includes('data-do="apHand"')) return ''; const z = zahlVon(i, k), an = angew(i, f[2]); return `<button type="button" data-do="${f[2] || `mvz:${i}:${k}`}" class="${an ? 'an' : ''}"${an ? ' aria-current="true"' : ''}>${ico(f[0])}<span>${f[1]}</span>${z == null ? '' : `<em>${z}</em>`}</button>`; }).join('')}</div>`;
  const mit = h => { const i = offen(); if (i < 0 || /class="[^"]*\bfkt\b/.test(h)) return h; const p = nach(h); return p < 0 ? h : h.slice(0, p) + feld(i, h) + h.slice(p); };
  const huelle = f => (...a) => { const h = f(...a); try { return mit(h); } catch (e) { return h; } };
  pSim = huelle(pSim); pFolgen = huelle(pFolgen); pVoraus = huelle(pVoraus); pVerlauf = huelle(pVerlauf); pAuto = huelle(pAuto);
  { const t0 = tafelR; tafelR = oben => { t0(oben); puls(); }; }
  /* jede Antwort des Rechners kann ein Schild ändern, auch wenn sonst alles gleich blieb */
  R.hoerer.push(() => { sig = ''; puls(); });
  /* zu einer Stelle der Ansicht gehen: aufklappen, hinrollen, kurz zeigen */
  const finde = t => [...$('tafelR').querySelectorAll('h3,h4,summary b')].find(e => e.textContent.replace(/\u00a0/g, ' ').includes(t));
  ACT.mvz = (n, v, w) => { const f = FKT[n][+w]; if (f[4]) act(f[4]); const e = finde(f[3]); if (!e) return toast('Das gibt es in diesem Stand gerade nicht.'); const d = e.closest('details'); if (d) d.open = true; const z = d ? d.querySelector('summary') : e; if (!d) z.tabIndex = -1; z.scrollIntoView({ block: 'start', behavior: S.ruhig ? 'auto' : 'smooth' }); z.focus({ preventScroll: true }); z.classList.add('mvda'); setTimeout(() => z.classList.remove('mvda'), 1400); };
  ACT.mvHor = n => { S.vk = 0; act('hor:' + n); };
  ACT.mvMehr = () => { S.vk = 0; if (!S.vm) act('vmehr'); else tafelR(); const e = finde('Worauf das beruht'); if (e) e.scrollIntoView({ block: 'start' }); };
  /* Reihenfolge beim Öffnen: zuerst der Fall, der offen vor dir liegt, dann die Woche (davon leben vier Schilder), dann alle anderen Fälle */
  { const f = faelleVon('gf')[0]; if (f && GERECHNET(f.id)) R.fall(f.id); R.woche(); R.ziel('woche'); }
  return { stand, FKT, kurz, offen, puls, get fertig() { return ruhe && !reihe.length && !lauf && !R.laeuft; } };
})();
window.MOTV = MOTV;
