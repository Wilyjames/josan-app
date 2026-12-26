/* ---------- Der eine geteilte Stand der Probe ----------
   AN   : die Annahmen. Sie gelten in ALLEN Ansichten zugleich (Fall, Woche, bester Plan, Ziel, Halt, Kosten, Vorschau).
   PROT : das Protokoll der Probe (was vorgeschlagen, gewählt, geprüft, angefragt, beantwortet, ausgeführt, zurückgenommen wurde, mit Grund).
   R    : die Rechnung. Jede Ansicht fragt R ; R rechnet mit dem Rechenkern der App und den Annahmen, nie mit alten Zahlen.
          R.x() gibt das Ergebnis oder null, solange gerechnet wird ; kommt das Ergebnis, wird neu gezeichnet. */
/* Erweiterungspunkte, früh erklärt, damit jedes Modul sich beim Laden anmelden kann */
const ACT = {}, TAFEL = [], SIGX = [], LEGX = [], MSATZ = {};   // MSATZ.<motor> = () => Satz von jetzt für das Fenster „Die neun Motoren“
/* Das Tempo der App (fahrgemeinschaft/fahrzeit.js), mit den Daten gelesen (Z_bew.fahrtRegel). null: nicht gelesen, dann rechnet die Seite keine Fahrzeit. */
const TEMPO = () => { const r = ZUSATZ.bew && ZUSATZ.bew.fahrtRegel; return r ? r.kmh : null; }, FPUFFER = () => { const r = ZUSATZ.bew && ZUSATZ.bew.fahrtRegel; return r ? r.puffer : 0; };
const AN = {
  nr: 0,                       // Fassung der Annahmen: steigt bei jeder Änderung
  stand: DATUM + ', ' + UM,  // Stand der Kopie des Wochenplans
  ab: {},                      // MA-Index → 1 : springt in dieser Woche nicht ein (sagt als Ersatz ab), bleibt in eigenen Schichten
  aus: {},                     // MA-Index → 1 : fällt bis Sonntag aus
  fz: {},                      // Fahrzeug (OBJ-Index) → 1 : fällt bis Sonntag aus
  wenn: [],                    // freie Annahmen aus „Was wäre wenn?“ (wenn-welt.js, was-waere.js): Baustelle weg, neue Baustelle, Nachweis, Führerschein, TÜV, Zusage, Leistungsnachweis
  gewaehlt: {},                // Fall-Id → Index des gewählten Weges
  genommen: [],                // übernommene Vorschläge, in der Reihenfolge der Übernahme (nehmen.js) ; jeder trägt e = { f, an, rang, weg }
  kmh: TEMPO(),                // Tempo der Fahrzeit: die Regel der App ; ein anderes ist deine Annahme
  ohnePreis: 0,                // Probe: der Kraftstoffpreis fehlt
  geld: { bett: null, km: {}, wechsel: null, min: {} }, // Annahmen zum Geld und zur Fahrt: Bettpreis je Nacht, eigene Entfernung „MA-Index|BS-Index“ → km einfach, Preis eines Fahrzeugwechsels (die App kennt keinen), eigene Fahrzeit „MA-Index|BS-Index“ → Minuten (0 = schon vor Ort)
  hoerer: [],                  // f() : wird nach jeder Änderung gerufen
  gruende: {},                 // 'ab:3' → warum die Person nicht einspringt, wenn es keine Absage war (z. B. „kein Bett zu bekommen“)
  geaendert() { for (const k in this.gruende) { const [a, i] = k.split(':'); if (!this[a] || !this[a][i]) delete this.gruende[k]; } this.nr++; this.hoerer.forEach(f => f()); },
  zahl() { return Object.keys(this.ab).length + Object.keys(this.aus).length + Object.keys(this.fz).length + this.wenn.length + this.genommen.length; },
  /* Annahmen, die nur das Geld betreffen: Sie ändern keinen Plan, also rechnet der Rechenkern dafür nicht neu */
  geldZahl() { return (this.geld.bett != null ? 1 : 0) + (this.geld.wechsel != null ? 1 : 0) + Object.keys(this.geld.min).length + Object.keys(this.geld.km).length + (this.ohnePreis ? 1 : 0) + (this.kmh !== TEMPO() ? 1 : 0); },
  geldLeeren() { this.geld = { bett: null, km: {}, wechsel: null, min: {} }; this.ohnePreis = 0; this.kmh = TEMPO(); },
  /* die Annahmen in der Form, die der Rechner versteht */
  s() { const z = o => Object.keys(o).map(Number).sort((a, b) => a - b); return { ab: z(this.ab), aus: z(this.aus), fz: z(this.fz), ...(this.wenn.length ? { wenn: this.wenn } : {}), gen: this.genommen.filter(g => g.e).map(g => g.e) }; },
  /* Warum eine Person nicht mehr einspringt, wenn es keine Absage war: Eine Bedingung des Einsatzes ist gescheitert (nehmen.js, g.grund). */
  grundVon(art, i) { for (const g of this.genommen) if (g.grund && g.grund[art + ':' + i]) return g.grund[art + ':' + i]; return this.gruende[art + ':' + i] || ''; },
  text(art, i) { const gr = art === 'ab' ? this.grundVon(art, i) : ''; if (gr) return (MA[i] ? MA[i].n : 'Person') + ': ' + gr; return art === 'fz' ? (OBJ[i] ? OBJ[i].n : 'Fahrzeug') + ' fällt aus' : (MA[i] ? MA[i].n : 'Person') + (art === 'ab' ? ' springt nicht ein' : ' fällt bis Sonntag aus'); },
  /* eine Annahme setzen oder lösen ; fest = sie gehört zu einem übernommenen Weg und bleibt, bis er zurückgenommen ist */
  setze(art, i, an, wer) { if (!!this[art][i] === !!an) return; if (!an && this.fest(art, i)) return toast('Diese Annahme gehört zu einem übernommenen Vorschlag. Nimm zuerst den Vorschlag zurück.'); if (an) this[art][i] = 1; else delete this[art][i]; PROT.neu({ art: 'annahme', titel: (an ? 'Annahme gesetzt: ' : 'Annahme gelöst: ') + this.text(art, i), wer: wer || 'du' }); this.geaendert(); },
  fest(art, i) { return this.genommen.some(g => (g.e && (g.e.an[art] || []).includes(+i)) || (g.fest && g.fest[art] && g.fest[art].includes(+i))); },
  leeren() { if (!this.zahl() && !this.geldZahl()) return; this.geldLeeren(); this.ab = {}; this.aus = {}; this.fz = {}; this.wenn = []; this.genommen = []; this.gewaehlt = {}; PROT.neu({ art: 'annahme', titel: 'Alle Annahmen gelöst. Es gilt wieder der Wochenplan der App.', wer: 'du' }); this.geaendert(); },
};
const PROT = {
  l: [], hoerer: [],
  /* e = { art, titel, grund?, fall?, opt?, alt?: [Titel der anderen Wege], personen?: [MA-Index], wer?: 'du' | 'autopilot', daten? } */
  neu(e) { const d = new Date(); this.l.push(Object.assign({ nr: this.l.length + 1, fassung: AN.nr, um: [d.getHours(), d.getMinutes(), d.getSeconds()].map(x => String(x).padStart(2, '0')).join(':') }, e)); this.hoerer.forEach(f => f(e)); return e; },
};
const R = (() => {
  const cache = new Map(), wartet = new Map(), fort = new Map(), hoerer = []; let VOR = (typeof ZUSATZ !== 'undefined' && ZUSATZ.vorab) || {}, stand = 0;
  const DAT = { kern: ZUSATZ.kern, ma: MA.map(m => m.n), bs: BS.map(b => b.n) }; let W = null, raf = 0;
  /* Die Welt des Rechenkerns ist nicht gelesen (ungelesen.js): Jede Frage bekommt diese Antwort, es wird nichts gerechnet und nichts geraten. */
  const OHNEW = { gelesen: false, grund: 'Der Wochenplan ist nicht gelesen, deshalb rechnet die App hier nichts.', opt: [], schichten: [], ng: ['Wochenplan'] }, ohne = () => !!(DAT.kern && DAT.kern.ohne);
  if (!ohne()) RECHNER.los(DAT);
  /* Gerechnetes erscheint gesammelt: höchstens alle 400 ms, das letzte sofort, und sofort auch dann, wenn die offene Ansicht noch auf ihre erste Antwort wartet. Und nie, solange jemand drückt: Sonst wird der Knopf zwischen Drücken und Loslassen ersetzt, und der Klick geht verloren. */
  const ZUERST = new Set([{ art: 'woche' }, { art: 'ziel', zid: 'woche' }].map(f => RECHNER.schluessel(f, RECHNER.AN0))); let gezeigt = 0, druck = 0; const los = ms => () => { const d = druck; if (d) setTimeout(() => { if (druck === d) druck = 0; }, ms); };
  addEventListener('pointerdown', () => { druck = performance.now(); }, true); [['pointerup', 350], ['pointercancel', 0], ['click', 0]].forEach(([n, ms]) => addEventListener(n, los(ms), true));
  const zeig = () => { if (druck && performance.now() - druck < 4000) { raf = setTimeout(zeig, 80); return; } raf = 0; gezeigt = performance.now(); [...hoerer].forEach(f => f()); };
  const zeige = k => { const gleich = typeof k === 'string' && ZUERST.has(k) && !!document.querySelector('#tafelR .mk[data-wartet], #tafelR [data-wartet4]'); if (raf && wartet.size && !gleich) return; clearTimeout(raf); raf = setTimeout(zeig, wartet.size && !gleich ? Math.max(16, 400 + gezeigt - performance.now()) : 16); };
  const da = d => { if (d.bereit || d.vorabFertig || (d.s != null && d.s !== stand)) return; if (d.vor && !wartet.has(d.k)) { fort.delete(d.k); cache.set(d.k, d.r); return; } if (d.fort) { fort.set(d.k, d.fort); if (wartet.has(d.k)) zeige(); return; } if (!wartet.has(d.k)) return; wartet.delete(d.k); fort.delete(d.k); if (!d.weg) cache.set(d.k, d.r); zeige(d.k); };
  const vornRechnen = k => { const s = stand; setTimeout(() => { const q = s === stand ? wartet.get(k) : null; if (q) da({ k, s, r: (() => { try { return RECHNER.frage(q.f, q.an, (a, b, c) => fort.set(k, [a, b, c])); } catch (x) { return { gelesen: false, grund: 'Die Rechnung ist abgebrochen: ' + String((x && x.message) || x).slice(0, 160) }; } })() }); }, 30); };
  /* Zwei Rechner: Die Absicherung prüft jeden Ausfall einzeln und hat ihren eigenen, damit sie nicht hinter der Woche und den Vergleichen wartet. Hat direkt-bauen.py die Daten schon beim Eintreffen geschickt (frueh), kommen sie nicht noch einmal: Was bis hierher gerechnet ist, liegt im puffer. Hat das Gerät nur zwei Kerne oder startet der zweite nicht, rechnet der erste alles. */
  let W2 = null; const fuer = f => (W2 && (f.art === 'halt' || f.art === 'punkt') ? W2 : W), losW = vorab => [[W, W2 ? 'rest' : 'alles'], [W2, 'halt']].forEach(([w, teil]) => { if (!w) return; if (w.frueh) { w.frueh = 0; w.puffer.splice(0).forEach(da); return; } w.postMessage({ los: DAT, s: stand, vorab: vorab && teil }); });
  const neuerW = () => new Worker(URL.createObjectURL(new Blob([document.getElementById('kq').textContent], { type: 'text/javascript' })));
  const schicke = k => { const q = wartet.get(k); const w = fuer(q.f); if (w) w.postMessage({ k, f: q.f, an: q.an, nr: AN.nr, halten: q.halten, s: stand }); else vornRechnen(k); };
  try { W = typeof KERNW !== 'undefined' && KERNW && !KERNW.tot ? KERNW : neuerW();   /* KERNW (direkt-bauen.py): schon gestartet, während die Seite auf ihre Daten gewartet hat */
    W.onmessage = e => da(e.data); W.onerror = e => { if (e && e.preventDefault) e.preventDefault(); W = null; [...wartet.keys()].filter(k => !fuer(wartet.get(k).f)).forEach(vornRechnen); }; } catch (x) { W = null; }
  if (W && (navigator.hardwareConcurrency || 2) > 2) try { W2 = typeof KERNW2 !== 'undefined' && KERNW2 && !KERNW2.tot ? KERNW2 : neuerW(); W2.onmessage = e => da(e.data); W2.onerror = e => { if (e && e.preventDefault) e.preventDefault(); const l = [...wartet.keys()].filter(k => fuer(wartet.get(k).f) === W2); W2 = null; l.forEach(schicke); }; } catch (x) { W2 = null; }
  if (!ohne()) losW(!Object.keys(VOR).some(k => k !== '#'));
  /* Neue Daten aus der App. Gibt zurück, ob neu gerechnet wird: Ging nur die Uhr weiter, bleibt alles Gerechnete stehen (false). Offene Fragen werden mit den neuen Daten noch einmal gestellt.
     Annahmen und übernommene Wege rührt das nicht an: Wer das ruft, fragt vorher, ob gerade eine Probe läuft. */
  function neu(kern, ma, bs) {
    kern = kern || { ohne: 1 }; if (ohne() ? kern.ohne : !kern.ohne && RECHNER.gleicheLage(DAT.kern, kern) && String(ma) === String(DAT.ma) && String(bs) === String(DAT.bs)) return false;
    DAT.kern = kern; DAT.ma = ma; DAT.bs = bs; stand++; VOR = {}; cache.clear(); fort.clear(); if (ohne()) { wartet.clear(); zeige(); return true; } RECHNER.los(DAT); losW(true); for (const k of wartet.keys()) schicke(k); zeige(); return true;
  }
  function hole(f, an, halten) { if (ohne()) return OHNEW; an = an || AN.s(); const k = RECHNER.schluessel(f, an); if (cache.has(k)) return cache.get(k); if (k in VOR) { cache.set(k, VOR[k]); return VOR[k]; } if (!wartet.has(k)) { wartet.set(k, { f, an, halten: halten ? 1 : 0 }); schicke(k); } return null; }
  return {
    hole, neu, hoerer, melde: zeige, AN0: RECHNER.AN0,
    fall: id => hole({ art: 'fall', id }), woche: () => hole({ art: 'woche' }), einzeln: () => hole({ art: 'einzeln' }), gegen: id => hole({ art: 'gegen', id }), ziel: zid => hole({ art: 'ziel', zid: zid || 'woche' }), halt: () => hole({ art: 'halt' }), punkt: (wie, i, hid) => hole(hid ? { art: 'punkt', wie, i, hid } : { art: 'punkt', wie, i }),
    /* die offene Ansicht wartet auf diese Antwort: Sie kommt vor den anderen Fragen dran */
    eil: f => { const r = hole(f), k = RECHNER.schluessel(f, AN.s()); if (!r && W && !ohne()) { ZUERST.add(k); fuer(f).postMessage({ eil: k }); } return r; },
    /* der Ausgangsplan, ohne Annahmen (zum Vergleichen) */
    basis: f => hole(f, RECHNER.AN0, 1),
    /* für die Vorschau: die Kette der sieben Bahnhöfe mit den Annahmen */
    kette: () => { const w = hole({ art: 'woche' }); return w && w.gelesen ? { kette: w.kette, lage: w.lage, bed: w.bed, annahmen: AN.zahl() } : null; },
    fortschritt: f => fort.get(RECHNER.schluessel(f, AN.s())) || null,
    get datenStand() { return stand; }, get laeuft() { return wartet.size; }, get imHintergrund() { return !!W; },
  };
})();
AN.hoerer.push(() => { if (!window.FERTIG) return; S.opt = 0; S.wert = 0; S.zi = 0; S.zh = null; S.zk = 0; S.schock = 0; fallGleich(); const r = rat(); if (r > 0) S.opt = r; malen({ alles: true }); });
{ /* Beim allerersten Öffnen kommt die Antwort des Rechners genau dann, wenn die Stadt fertig ist: Erst steht sie da, dann wird sie mit dem Ergebnis neu gezeichnet (25.12., langsames Telefon: 0,3 s früher zu sehen) */
  const neu = () => { if (!window.FERTIG) return; if (typeof BUEHNE !== 'undefined' && BUEHNE && BUEHNE.erste && BUEHNE.erste(window)) return window.setTimeout(neu, 40); fallGleich(); malen({ alles: true }); };
  R.hoerer.push(neu); }
/* ---------- Das Band der Annahmen: steht in jeder Ansicht, sobald eine Annahme gilt ----------
   art : 'neu' = diese Ansicht ist mit den Annahmen neu gerechnet · 'ausgang' = zeigt den Ausgangsplan · 'echt' = zeigt, was wirklich ist */
const AN_TEXT = { neu: 'Diese Ansicht ist mit deinen Annahmen neu gerechnet.', ausgang: 'Diese Ansicht zeigt noch den Wochenplan der App, ohne deine Annahmen.', echt: 'Diese Ansicht zeigt den echten Stand. Deine Annahmen ändern ihn nicht.' };
function anBand(art = 'neu', mehr = '') {
  const n = AN.zahl() + AN.geldZahl(); if (!n) return '';
  const l = [...['ab', 'aus', 'fz'].flatMap(a => Object.keys(AN[a]).map(i => `<button class="anx" data-do="anweg:${a}:${i}" title="Annahme lösen"${AN.fest(a, i) ? ' disabled' : ''}>${AN.text(a, +i)}${AN.fest(a, i) ? '' : ico('close')}</button>`)), ...AN.wenn.map(q => `<button class="anx" data-do="wwWeg:${q.id}" title="Annahme lösen"${WW.fest(q.id) ? ' disabled' : ''}>${WW.text(q).replace(/</g, '&lt;')}${WW.fest(q.id) ? '' : ico('close')}</button>`), ...AN.genommen.map((g, i) => `<button class="anx gen" data-do="nehmenZeig:${i}" title="Stand der Übernahme ansehen">${g.kurz} übernommen${ico('next')}</button>`),
    ...[AN.geld.bett != null ? ['bett', 'Bettpreis ' + AN.geld.bett.toLocaleString('de-DE') + ' € je Nacht'] : null, AN.geld.wechsel != null ? ['wechsel', 'Fahrzeugwechsel ' + AN.geld.wechsel.toLocaleString('de-DE') + ' €'] : null, Object.keys(AN.geld.km).length ? ['km', zahl(Object.keys(AN.geld.km).length, 'eigene Entfernung', 'eigene Entfernungen')] : null, Object.keys(AN.geld.min).length ? ['min', zahl(Object.keys(AN.geld.min).length, 'eigene Fahrzeit', 'eigene Fahrzeiten')] : null, AN.ohnePreis ? ['preis', 'Kraftstoffpreis fehlt'] : null, AN.kmh !== TEMPO() ? ['kmh', 'Fahrzeit mit ' + AN.kmh + ' km/h'] : null].filter(Boolean).map(q => `<button class="anx geld" data-do="geldWeg:${q[0]}" title="Annahme zum Geld lösen">${q[1]}${ico('close')}</button>`)];
  return `<div class="anband ${art}" role="status"><div class="split"><span class="row">${ico('sim')}<b>Probe mit ${zahl(n, 'Annahme', 'Annahmen')}</b></span><button class="mini" data-do="anleer">Zurücksetzen${ico('undo')}</button></div><div class="anl">${l.join('')}</div><p>${AN_TEXT[art]} Plan-Stand: ${AN.stand} Uhr · Probe Nr. ${AN.nr} · ${(typeof PN !== 'undefined' && PN[S.profil]) || 'Profil'}.${R.laeuft ? ' <b>Es wird noch gerechnet …</b>' : ''}</p>${mehr}</div>`;
}
/* Solange gerechnet wird: nie eine alte Zahl zeigen */
const warteT = (t = 'Wird neu gerechnet …', f) => { const p = f ? R.fortschritt(f) : null; return `<div class="warte" role="status"><i></i><span>${t}${p ? ` ${p[0]} von ${p[1]} geprüft.` : ''}<small>Die App rechnet die Woche mit deinen Annahmen durch.</small></span></div>`; };
ACT.anweg = (n, v, w) => AN.setze(v, +w, 0);
ACT.geldWeg = (n, v) => { if (v === 'bett') AN.geld.bett = null; else if (v === 'km') AN.geld.km = {}; else if (v === 'wechsel') AN.geld.wechsel = null; else if (v === 'min') AN.geld.min = {}; else if (v === 'preis') AN.ohnePreis = 0; else AN.kmh = TEMPO(); PROT.neu({ art: 'annahme', titel: 'Annahme zum Geld gelöst: ' + { bett: 'Bettpreis', km: 'eigene Entfernungen', wechsel: 'Preis eines Fahrzeugwechsels', min: 'eigene Fahrzeiten', preis: 'Kraftstoffpreis fehlt', kmh: 'Fahrzeit' }[v], wer: 'du' }); malen({ alles: true }); };
ACT.anleer = () => { const n = AN.genommen.length, war = AN.zahl() + AN.geldZahl(); if (!war) return; if (typeof NEHMEN !== 'undefined') NEHMEN.alleZurueck(); if (n) PROT.neu({ art: 'zurueck', titel: (n === 1 ? 'Der übernommene Vorschlag ist' : n + ' übernommene Vorschläge sind') + ' zurückgenommen (Zurücksetzen).', wer: 'du' }); if (AN.zahl() || AN.geldZahl()) AN.leeren(); else { PROT.neu({ art: 'annahme', titel: 'Alle Annahmen gelöst. Es gilt wieder der Wochenplan der App.', wer: 'du' }); AN.geaendert(); } toast('Alle Annahmen gelöst. Es gilt wieder der Wochenplan der App.'); };
ACT.protokoll = () => fenster('Protokoll der Probe', (PROT.l.length ? `<p>Alles, was in dieser Probe gewählt, geprüft, angefragt und zurückgenommen wurde. Nichts davon ist gespeichert oder verschickt.</p>` + PROT.l.slice().reverse().map(e => `<div class="log prot" style="--t:${{ annahme: C.lila, vorschlag: C.lila, pruefung: C.gelb, blockiert: C.rot, anfrage: C.gelb, antwort: C.mint, absage: C.rot, ausfuehrung: C.mint, zurueck: C.soft, autopilot: C.blau, bedingung: e.ok ? (/\(Probe\)/.test(e.titel) ? C.lila : C.mint) : C.rot }[e.art] || C.soft}"><time>${e.um}</time><i class="pkt"></i><span>${e.titel}${e.grund ? `<br><small>Grund: ${e.grund}</small>` : ''}${e.alt && e.alt.length ? `<br><small>Andere Vorschläge: ${e.alt.join(' · ')}</small>` : ''}<br><small>${e.wer === 'autopilot' ? 'Autopilot' : 'Du'} · Probe Nr. ${e.fassung}</small></span></div>`).join('') : '<p>In dieser Probe ist noch nichts passiert.</p>') + `<div class="paar" style="margin-top:14px">${kn('zu', 'Schließen', 'check')}</div>`);
document.addEventListener('change', e => { const x = e.target, a = x.dataset && x.dataset.an; if (!a) return; const [art, i] = a.split(':'); AN.setze(art, +i, x.checked ? 1 : 0); });
