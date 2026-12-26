/* ---------- Direkt: der reine Teil (ohne Bildschirm). Läuft in der Bühne (buehne-direkt.js) und in der Seite (teile/e1-direkt.js). Probe: pruefen-direkt.mjs ----------
   Nachricht der App an die Bühne (postMessage, gleiche Herkunft), Fassung 1:
     { von:'josan-app', art:'stand', gelesen: ISO-Zeit der Lesung, quelle:'direkt' | 'letzte', d1, d2, d3, nichtGelesen:[{ was, grund?, stand?: ISO, ausser?: [Haus] }] }   grund 'wird nachgerechnet' = alte Zahl, die zweite Welle bringt die neue
        d1, d2, d3: Objekt, JSON-Text oder gepackt (base64) ; fehlt ein Block, gilt der vorige weiter.
     { von:'josan-app', art:'puls', verbunden: true | false, laeuft?: true, netz?: 'live' | 'minute' | 'weg', gelesen?: ISO, nichtGelesen? }   mindestens alle 30 Sekunden ; netz 'minute' = der schnelle Kanal ist zu, die App liest jede Minute alles
     { von:'josan-app', art:'autopilot', lesung:{ gelesen: ms, fehlt:[…], da:{ Quelle: ms }, um: ms, ganz }, mensch:{ name, darf } }   (K7) wird nach jedem Tausch wieder angelegt
     { von:'josan-app', art:'dran', dran: { um, f, h } }   (K5, dranSeite) wird nach jedem Tausch ohne Weg (h) wieder angelegt
     Jede andere art geht unverändert an die Seite weiter (Ereignis „ps-app“).
   Nachricht der Seite an die App: { von:'josan-planspiel', art:'bereit' | 'gezeigt' | 'fehler' | 'zurueck' | 'lesen' (bitte vollständig neu lesen), gelesen? } */
const DIREKTKERN = (() => {
  const STUMM = 90000, ARBEIT = 300000, BLOECKE = ['d1', 'd2', 'd3'];
  const FU = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }), FT = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric' });
  const ms = t => { const n = typeof t === 'number' ? t : typeof t === 'string' ? Date.parse(t) : NaN; return Number.isFinite(n) ? n : null; };
  const uhr = t => (ms(t) == null ? '' : FU.format(ms(t))), tag = t => (ms(t) == null ? '' : FT.format(ms(t)));
  /* heute nur die Uhrzeit ; an einem anderen Tag immer mit Datum */
  const stand = (t, jetzt = Date.now()) => (ms(t) == null ? 'nicht gelesen' : (tag(t) === tag(jetzt) ? '' : tag(t) + ', ') + uhr(t));
  const text = b => (b == null ? null : typeof b === 'string' ? (b.trim() || null) : JSON.stringify(b));
  const liste = l => (Array.isArray(l) ? l.filter(q => q && q.was).map(q => ({ was: String(q.was).slice(0, 80), grund: q.grund ? String(q.grund).slice(0, 200) : '', stand: ms(q.stand) == null ? null : q.stand, ...(Array.isArray(q.ausser) ? { ausser: q.ausser.filter(k => typeof k === 'string').slice(0, 60) } : {}) })) : null);
  /* Eine Liste, die nicht da ist, ist nie eine leere Liste: Ohne sie weiß niemand, was gelesen ist, und das steht dann im Band (Durchsicht 05, Seite 10). */
  const OHNELISTE = () => [{ was: 'Liste der Quellen', grund: 'Die App hat nicht mitgeschickt, was gelesen ist', stand: null }];
  /* Zwei Wellen (C2-VITESSE): Was die Änderung vielleicht berührt und noch die alte Zahl trägt, heißt „wird nachgerechnet“. Das ist nicht „nicht gelesen“. ausser: Häuser, die schon neu sind. */
  const NACH = 'wird nachgerechnet', nach = l => (l || []).filter(q => q.grund === NACH), ohneNach = l => (l || []).filter(q => q.grund !== NACH);
  function nachricht(d) {
    if (!d || typeof d !== 'object' || d.von !== 'josan-app' || typeof d.art !== 'string') return null;
    if (d.art === 'puls') return { art: 'puls', verbunden: d.verbunden !== false, laeuft: !!d.laeuft, takt: d.netz === 'minute' ? 'minute' : '', gelesen: ms(d.gelesen) == null ? null : d.gelesen, ng: liste(d.nichtGelesen) };
    if (d.art !== 'stand') return { art: 'andere', d };
    if (ms(d.gelesen) == null) return null;                     // ohne Uhrzeit der Lesung wird nichts gezeigt
    const b = {}; for (const k of BLOECKE) { const t = text(d[k]); if (t) b[k] = t; }
    return { art: 'stand', gelesen: d.gelesen, quelle: d.quelle === 'letzte' ? 'letzte' : 'direkt', b, ng: liste(d.nichtGelesen) || OHNELISTE() };
  }
  /* Zwei Lesungen, in denen nur die Uhr weiterlief, sind dieselbe: Dann wechselt nur die Uhrzeit im Band. */
  const ohneUhr = t => (t || '').replace(/"(stand|jetzt|um|gelesen|ms|sUhr|hUhr)":("(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?)/g, '"$1":0')
    .replace(/("mo":"\d{4}-\d\d","am":)\d{13}/g, '$10')   // wann der Lohn gelesen wurde (App: direkt/form/lohn.js)
    .replace(/"stand":\["(\d{4}-\d\d-\d\d)","\d\d:\d\d"\]/g, '"stand":["$1"]')   // Tag und Uhrzeit getrennt (Kennzahlen): Der Tag zählt, die Uhr nicht
    .replace(/"k":"1h"[^{}]*/g, s => s.replace(/"(von|bis)":"\d{4}-\d\d-\d\dT[^"]*"/g, '"$1":0'));   // „die nächste Stunde“ wandert mit der Uhr ; was darin beginnt oder endet, zählt weiter
  /* Dieselbe Uhr steht auch in fertigen Sätzen: „noch 6 Min.“, „gerechnet um 05:54 Uhr“. Deshalb baute sich bis 26.12.2026 jede Minute die ganze Stadt neu auf, sobald eine Schicht nah war.
     uhrtext sagt: Sonst ist alles gleich. Dann bleibt die Stadt stehen, und die Seite schreibt nur diese Sätze um (uhrsaetze). Wird aus „noch 1 Min.“ ein anderes Wort, ist es kein Uhrtext mehr. */
  const satzOhne = t => t.replace(/\bnoch \d+ (?=(?:Min|Std)\b)/g, 'noch 0 ').replace(/\bgerechnet um \d\d:\d\d(?= Uhr)/g, 'gerechnet um 0');
  /* '' = etwas ist anders · 'uhr' = nur die Uhr lief weiter · 'satz' = dazu Sätze mit der Uhr ; jeder Text wird nur einmal durchgesehen (1,7 MB: am Telefon 30 ms statt 60) */
  function gang(a, b) { let g = 'uhr'; for (const k of BLOECKE) { if (a[k] === b[k]) continue; const x = ohneUhr(a[k]), y = ohneUhr(b[k]); if (x === y) continue; if (k === 'd1' || satzOhne(x) !== satzOhne(y)) return ''; g = 'satz'; } return g; }
  const gleich = (a, b) => gang(a, b) === 'uhr', uhrtext = (a, b) => gang(a, b) !== '';
  /* alt, neu: dieselbe Lesung vorher und nachher ; hier: die Gegenstände, mit denen die Seite lebt. Umgeschrieben wird ein Satz (oder eine Uhrzeit für sich) nur, wo die Seite ihn noch so stehen hat, wie er kam. Antwort: wie viele. */
  function uhrsaetze(alt, neu, hier) {
    let n = 0; const geh = (a, b, h) => { if (!a || !b || !h || typeof a !== 'object' || typeof b !== 'object' || typeof h !== 'object') return; for (const k in b) { const x = a[k], y = b[k]; if (y && typeof y === 'object') geh(x, y, h[k]); else if (x !== y && typeof y === 'string' && typeof x === 'string' && h[k] === x && (satzOhne(x) === satzOhne(y) || (/^\d\d:\d\d$/.test(x) && /^\d\d:\d\d$/.test(y)))) { h[k] = y; n++; } } };
    geh(alt, neu, hier); if (neu && neu.lohn && neu.lohn.am && hier.lohn) hier.lohn.am = neu.lohn.am; return n;
  }
  /* Was das Band sagt. m = { gelesen, quelle, verbunden, laeuft, takt, puls (ms der letzten Nachricht) }
     Verbindung und Lesen sind zwei Dinge. „Verbindung unterbrochen“ steht nur da, wenn niemand antwortet: Die App sagt es selbst (kein Netz, der Server schweigt), oder sie schweigt, obwohl sie nichts zu tun hatte.
     Hat sie zuletzt gesagt „ich lese“, darf sie länger still sein (ARBEIT): Auf einem langsamen Gerät rechnet sie am Stück und kommt nicht zum Reden. */
  function lage(m, jetzt = Date.now()) {
    const s = 'Stand ' + stand(m.gelesen, jetzt);
    if (m.verbunden === false) return { k: 'aus', n: 'Verbindung unterbrochen', s: 'Letzter ' + s, x: 'Neueres kann fehlen. Sobald die Verbindung wieder da ist, liest die App alles neu.' };
    if (m.puls != null && jetzt - m.puls > (m.laeuft ? ARBEIT : STUMM)) return { k: 'aus', n: 'Verbindung unterbrochen', s: 'Letzter ' + s, x: 'Seit ' + Math.floor((jetzt - m.puls) / 60000) + ' Min. kommt von der App keine Antwort. Neueres kann fehlen.' };
    if (m.quelle === 'letzte') return { k: 'alt', n: 'Letzte Lesung', s, x: m.laeuft ? 'Die App liest gerade neu. Bis dahin siehst du die letzte Lesung.' : 'Die neue Lesung ist noch nicht da.' };
    if (m.takt === 'minute') return { k: 'direkt', n: 'Direkt', s, takt: 'minute', x: 'Die schnelle Meldung bei jeder Änderung steht gerade nicht bereit. Darum liest die App jede Minute alles neu: Neues steht spätestens nach einer Minute hier.' };
    return { k: 'direkt', n: 'Direkt', s, x: 'Jede Änderung in der App erscheint hier von selbst.' };
  }
  /* fall: null heißt „nicht gelesen“: Dann ist kein Fall neu oder weg.
     Was hat sich geändert? a, b = Abdruck { fall:{ id:{ n, z, w } }, haus:{ k: Zeichen }, ding:{ k:{ n, z, u } }, fakt:[{ k, l, ort }], zahl:{ name: Wert } } */
  function unterschied(a, b) {
    const l = [], hell = new Set(), ZW = { ok: 'in Ordnung', w: 'wartet', x: 'blockiert', s: 'ruht' };
    const alt = new Map(); for (const f of a.fakt) alt.set(f.k, (alt.get(f.k) || 0) + 1);
    for (const f of b.fakt) { const n = alt.get(f.k) || 0; if (n) { alt.set(f.k, n - 1); continue; } l.push({ art: 'eintrag', t: f.l, u: f.z, k: f.ort }); if (f.ort) hell.add(f.ort); }
    if (l.length > 1) l.reverse();
    if (a.fall && b.fall) for (const id in b.fall) { const n = b.fall[id], v = a.fall[id]; if (!v) l.push({ art: 'fall', t: n.n, u: 'Neuer Fall', k: n.ort, fall: id }); else if (v.z !== n.z || v.w !== n.w || v.s !== n.s) l.push({ art: 'fall', t: n.n, u: v.w !== n.w ? 'Jetzt dran: ' + n.w : v.z !== n.z ? 'Vorher ' + (ZW[v.z] || 'offen') + ', jetzt ' + (ZW[n.z] || 'offen') : 'Der Fall ist weitergegangen', k: n.ort, fall: id }); else continue; if (n.ort) hell.add(n.ort); }
    if (a.fall && b.fall) for (const id in a.fall) if (!b.fall[id]) { l.push({ art: 'weg', t: a.fall[id].n, u: 'Steht nicht mehr in der Liste der offenen Fälle', k: a.fall[id].ort }); if (a.fall[id].ort) hell.add(a.fall[id].ort); }
    for (const k in b.ding) { const n = b.ding[k], v = a.ding[k]; if (v && v.z !== n.z) l.push({ art: 'ding', t: n.n, u: (n.u ? n.u + ' · ' : '') + 'vorher ' + (ZW[v.z] || '–') + ', jetzt ' + (ZW[n.z] || '–'), k: n.ort, ding: n.i }); }
    /* Eine Schicht mit neuer Uhrzeit hat einen neuen Schlüssel. Gleicher Ort, gleicher Tag, gleiche Arbeit, genau eine weg und genau eine neu: Dann ist es dieselbe, und die Liste nennt beide Zeiten. */
    const weg = {}, neu = {}, zeit = u => (UHRZ.exec(u || '') || [''])[0].slice(2); for (const k in a.ding) if (!(k in b.ding) && SCH.test(k)) (weg[weich(k)] = weg[weich(k)] || []).push(k); for (const k in b.ding) if (!(k in a.ding) && SCH.test(k)) (neu[weich(k)] = neu[weich(k)] || []).push(k);
    for (const w in weg) if (weg[w].length === 1 && neu[w] && neu[w].length === 1) { const v = a.ding[weg[w][0]], n = b.ding[neu[w][0]], z = zeit(v.u); if (!z || !zeit(n.u) || z === zeit(n.u)) continue; l.push({ art: 'ding', t: n.n, u: n.u + ' · vorher ' + z + ' Uhr', k: n.ort, ding: n.i }); if (n.ort) hell.add(n.ort); }
    for (const k in b.haus) if (a.haus[k] !== b.haus[k]) hell.add(k);
    return { l, hell: [...hell], zahl: Object.keys(b.zahl).filter(k => k in a.zahl && a.zahl[k] !== b.zahl[k]) };
  }
  /* Den gleichen Platz in der neuen Lesung finden: Personen, Baustellen und Dinge haben nur eine Stelle in der Liste, und die kann sich verschieben. */
  const SCH = /^schicht\|/, UHRZ = /, \d\d:\d\d(–\d\d:\d\d)?/, weich = k => String(k).replace(/#\d+$/, '').replace(UHRZ, '').replace(/(, | · )(Früh|Tag|Spät|Nacht)(schicht)?$/, '');   // aus der Früh- wird mit der Uhrzeit die Spätschicht: noch dieselbe
  function schluessel(l, f) { const n = new Map(); return l.map(q => { const k = f(q), i = n.get(k) || 0; n.set(k, i + 1); return k + (i ? '#' + i : ''); }); }
  return { NACH, nach, ohneNach, BLOECKE, STUMM, ARBEIT, ms, uhr, tag, stand, nachricht, ohneUhr, satzOhne, gleich, uhrtext, uhrsaetze, lage, unterschied, schluessel, weich };
})();
/* ---------- Die Bühne: tauscht die Daten, ohne dass die Ansicht springt ----------
   Die Seite rechnet beim Start alles aus ihren Daten. Darum steht jede Lesung in einem eigenen Rahmen: Der neue baut sich unsichtbar auf,
   übernimmt die Ansicht des alten (Fall, Kamera, Haus, Annahmen) und tritt an seine Stelle. Bis dahin bleibt der alte stehen und bedienbar.
   Getauscht wird nie unter dem Finger und nie in einer Probe: teile/e1-direkt.js sagt, ob gerade frei ist. */
(() => {
  const K = DIREKTKERN, SEITE = 'stadt.html', PAUSE = 4000, UHRALT = 900000, GEDULD = 30000, SAUM = 260;
  /* Klingelt es ohne Ende, baut sich die Stadt nicht alle vier Sekunden neu auf (26.12.2026: jeder Aufbau hält zwei Städte zugleich im Speicher, das trägt ein Telefon nicht lange).
     Die ersten SCHNELL Wechsel kommen wie immer sofort, danach einer je LANGSAM ms, immer mit dem neuesten Stand ; nach drei ruhigen Minuten geht es wieder von vorn los. Hat gerade jemand etwas getan (EBEN), gilt wieder PAUSE: Das eigene Ergebnis wartet nicht. */
  const SCHNELL = 5, LANGSAM = 30000, EBEN = 10000; let wechsel = [];
  const pause = () => { const n = Date.now(); wechsel = wechsel.filter(t => n - t < 180000); return wechsel.length < SCHNELL || n - (window.PSBUEHNE.beruehrt || 0) < EBEN ? PAUSE : LANGSAM; };
  const herkunft = location.origin, app = window.parent !== window ? window.parent : null, text = document.getElementById('buehneText');
  let bl = null, meta = { gelesen: null, quelle: 'letzte', verbunden: true, laeuft: false, takt: '', ng: [], puls: null }, jetzt = null, neu = null, offen = null, zuletzt = 0, zwang = 0, uhr = 0, auto = null, dran = null, recht = null, vorab = null;   // vorab { p, fertig }: eine Lesung, die schon aufgebaut wird, damit „Was ist neu?“ (neuer-stand.js) sie prüfen kann ; getauscht wird sie erst mit einem Ja
  const anApp = m => { if (app) app.postMessage({ von: 'josan-planspiel', ...m }, herkunft); };
  const sag = t => { if (text) { text.textContent = t; text.hidden = !t; text.className = /…$/.test(t) ? 'baut' : ''; } };
  const melde = () => { if (jetzt && jetzt.api) jetzt.api.lage({ ...jetzt.meta, verbunden: meta.verbunden, laeuft: meta.laeuft, takt: meta.takt, puls: meta.puls }, offen ? { gelesen: offen.meta.gelesen } : null); };
  function weg(r) { clearTimeout(r.frist); r.el.remove(); }
  /* Der erste Rahmen kommt vor den Daten: Dateien, Stile und Programm liegen dann schon bereit, wenn die erste Lesung eintrifft. Das Programm wartet an der Stelle, an der es seine Daten liest (PSBUEHNE.daten). */
  let leer = null;
  function lade(p) {
    const l = leer; leer = null; if (!l) return nimmRahmen(rahmen(), p); nimmRahmen(l.el, p); l.da();
  }
  function rahmen() {
    const el = document.createElement('iframe'); el.title = 'JOSAN Digitaler Zwilling'; el.setAttribute('allow', 'fullscreen; clipboard-write'); el.className = 'kommt'; el.setAttribute('aria-hidden', 'true'); el.tabIndex = -1;
    el.src = SEITE; document.body.appendChild(el); return el;
  }
  function nimmRahmen(el, p) {
    neu = { el, p, meta: p.meta, api: null, ab: performance.now(), frist: setTimeout(() => kaputt(el, 'Die Seite hat nicht geantwortet'), GEDULD) };
  }
  function kaputt(el, grund) {
    if (leer && leer.el === el) { leer = null; el.remove(); return console.error('Digitaler Zwilling, leerer Rahmen: ' + grund); }   // dann kommt der Rahmen wie bisher mit den Daten
    if (!neu || neu.el !== el) return; const r = neu; neu = null; weg(r); console.error('Digitaler Zwilling, direkte Daten: ' + grund); if (offen === r.p) offen = null; zwang = 0; { const v = vorab; if (v && v.p === r.p) { vorab = null; v.fertig(null); } }
    if (jetzt) { jetzt.api.gescheitert(r.meta.gelesen); melde(); } else sag('Die Daten konnten nicht angezeigt werden. Bitte lade den Digitalen Zwilling noch einmal.'); anApp({ art: 'fehler', gelesen: r.meta.gelesen, grund: String(grund).slice(0, 200) });
  }
  /* Das Alter für den Autopiloten nennt die App selbst (die älteste Lesung der ganzen Kette). Nur wenn sie dazu schweigt, gilt die Uhrzeit dieser Lesung: nie vorschnell jünger. */
  let schweigt = 0; const ersatz = r => { if (auto) return; if (schweigt === 2) return r.api.alterSetzen(); if (!schweigt) { schweigt = 1; setTimeout(() => { schweigt = 2; if (!auto && jetzt) jetzt.api.alterSetzen(); }, 5000); } };
  /* Der Tausch in kurzen Schritten: Ansicht holen, neu hinstellen (jedes Stück der Seite für sich: MAL.teile in teile/c2-malen.js), vergleichen, umschalten. Dazwischen ist der Faden frei.
     Fasst jemand die alte Seite währenddessen an, gilt die geholte Ansicht nicht mehr: Dann beginnt der Tausch später von vorn, und nichts geht verloren. */
  /* erst ein Bild der sichtbaren Stadt, dann der nächste Schritt ; malt der Browser gerade nicht (Fenster verdeckt), geht es trotzdem weiter */
  const nachBild = f => { let n = 0; const g = () => { if (!n++) setTimeout(f, 0); }; requestAnimationFrame(g); setTimeout(g, 60); };
  let tauscht = 0;
  function tausche() {
    if (tauscht) return; const a = jetzt, n = neu; let sicht = null, war = null, rest = null, sicht2 = null, war2 = null;
    /* Eine Kopie, im neuen Rahmen gemacht: Ein Gegenstand aus dem alten hielte den ganzen alten Rahmen im Speicher, und der seinen Vorgänger. */
    const drueben = x => (x == null ? x : n.el.contentWindow.JSON.parse(JSON.stringify(x))), fehl = e => console.error('Digitaler Zwilling: Ansicht nicht übernommen', e);
    const holen = () => { try { sicht = a.api.sicht(); war = a.api.abdruck(); } catch (e) { fehl(e); } }, hin = () => { try { rest = n.api.zeig(sicht2, war2, 1); l.unshift(...((rest && rest.teile) || []).map(f => () => { try { f(); } catch (e) { fehl(e); } })); } catch (e) { fehl(e); } }, neues = () => { try { const d = rest && rest(); if (Array.isArray(d)) l.unshift(...d.map(f => () => { try { f(); } catch (e) { fehl(e); } })); } catch (e) { fehl(e); } };
    const l = [holen, () => { try { sicht2 = drueben(sicht); war2 = drueben(war); } catch (e) { fehl(e); } }, hin, neues, () => um(a, n, sicht)];
    if (!a) { l.length = 0; hin(); l.splice(0).forEach(f => f()); neues(); l.splice(0).forEach(f => f()); return um(a, n, sicht); }
    const marke = window.PSBUEHNE.beruehrt, gilt = () => neu === n && jetzt === a && window.PSBUEHNE.beruehrt === marke && (zwang || !a.api.frei());
    const geh = () => { if (!gilt()) { tauscht = 0; return schau(); } const f = l.shift(); if (!l.length) tauscht = 0; f(); if (l.length) nachBild(geh); };
    tauscht = 1; geh();
  }
  function um(a, n, sicht) {
    neu = null; jetzt = n; vorab = null; clearTimeout(n.frist); const fokus = a && document.activeElement === a.el;
    n.el.className = ''; n.el.dataset.ab = performance.timeOrigin + performance.now(); n.el.removeAttribute('aria-hidden'); n.el.removeAttribute('tabindex'); if (offen === n.p) offen = null; zuletzt = Date.now(); wechsel.push(zuletzt); zwang = 0; sag('');
    if (fokus || !a) n.el.contentWindow.focus(); if (fokus && sicht) n.api.fokus(sicht.fokus);
    if (a) { a.el.className = 'geht'; setTimeout(() => weg(a), SAUM); }
    if (recht) n.el.contentWindow.postMessage(recht, herkunft); if (dran) n.api.nachricht({ ...dran, h: [], dran: { ...dran.dran, h: [] } }); if (auto) n.api.nachricht(auto); else ersatz(n);
    if (n.fragen && app) n.fragen.splice(0).forEach(d => app.postMessage(d, herkunft));
    melde(); anApp({ art: 'gezeigt', fragt: 1, gelesen: n.meta.gelesen, ms: Math.round(performance.now() - n.ab) }); schau();
  }
  /* Lief nur die Uhr weiter? Dann bleibt die Stadt stehen: Verglichen, gelesen, umgeschrieben und gezeichnet wird in kurzen Schritten, dazwischen malt der Browser ein Bild (in einem Zug stand das langsame Telefon bis zu 0,34 s).
     Kommt währenddessen eine neuere Lesung, gilt nur noch sie ; tauscht die Bühne die Stadt, beginnt der Vergleich mit der neuen von vorn. ohne: der Text eines Blocks ohne Uhr, je Lesung einmal gerechnet. */
  let prueft = null; const ohne = (p, k) => { const n = p.n || (p.n = {}); return n[k] === undefined ? (n[k] = K.ohneUhr(p.b[k])) : n[k]; };
  function anders(p) { prueft = null; offen = p; melde(); schau(); }
  function nurUhr(p) { prueft = null; offen = null; vorab = null; jetzt.p.b = p.b; jetzt.p.n = p.n; jetzt.p.meta = p.meta; jetzt.meta = p.meta; melde(); if (auto) jetzt.api.nachricht(auto); else ersatz(jetzt); anApp({ art: 'gezeigt', fragt: 1, gelesen: p.meta.gelesen, ms: 0 }); schau(); }
  function vergleiche(p) {
    const a = jetzt, alt = a.p, von = K.BLOECKE.filter(k => alt.b[k] !== p.b[k]), marke = prueft = { p }; if (!von.length) return nurUhr(p); if (Date.now() - zuletzt >= UHRALT) return anders(p);
    let satz = false, ok = true, r = null; const l = []; for (const k of von) l.push(() => { ohne(alt, k); }, () => { ohne(p, k); }, () => { if (ohne(alt, k) === ohne(p, k)) return; satz = true; ok = k !== 'd1' && K.satzOhne(ohne(alt, k)) === K.satzOhne(ohne(p, k)); });
    l.push(() => { if (!satz) return; r = a.api.saetze ? a.api.saetze(alt.b, p.b) : null; if (r) l.push(...r.teile); else ok = false; });
    const geh = () => { if (prueft !== marke) return; if (jetzt !== a || a.p !== alt) return vergleiche(p); try { l.shift()(); } catch (e) { console.warn('Digitaler Zwilling: Sätze nicht umgeschrieben', e); ok = false; } if (!ok) return anders(p); if (l.length) return nachBild(geh); nurUhr(p); };
    nachBild(geh);
  }
  /* Eine Runde: Was ist zu tun? */
  function schau() {
    clearTimeout(uhr); if (tauscht) { uhr = setTimeout(schau, 250); return; } if (!offen && !neu) return;
    if (!jetzt) { if (!neu) lade(offen); return; }                               // der erste Aufbau läuft immer zu Ende
    if (neu && neu.p !== offen && !(vorab && vorab.p === neu.p)) { const r = neu; neu = null; weg(r); }   // unterwegs ist Neueres gekommen ; was gerade zur Entscheidung vorliegt, bleibt
    const f = zwang ? '' : jetzt.api.frei();
    if (neu && neu.api) { if (!f) return tausche(); }
    else if (!neu && offen && ((vorab && vorab.p === offen) || (!f && (zwang || Date.now() - zuletzt >= pause())))) lade(offen);
    uhr = setTimeout(schau, 250);
  }
  let nr = 0;
  addEventListener('message', e => {
    if (e.origin !== herkunft) return;
    if (jetzt && e.source === jetzt.el.contentWindow) { if (app) app.postMessage(e.data, herkunft); return; }   // was die Seite ihrem parent sagt, meint die App: unverändert weiter
    if (neu && e.source === neu.el.contentWindow) { (neu.fragen = neu.fragen || []).push(e.data); return; }   // sie fragt schon, bevor sie zu sehen ist (der Stand des Stopps): Die Frage geht nach dem Umschalten hinaus, nicht verloren
    if (!app || e.source !== app) return; const m = K.nachricht(e.data); if (!m) { if (jetzt && e.data && !(e.data.von === 'josan-app' && /^(stand|puls)$/.test(e.data.art))) jetzt.el.contentWindow.postMessage(e.data, herkunft); return; }
    meta.puls = Date.now();
    if (m.art === 'puls') { meta.verbunden = m.verbunden; meta.laeuft = m.laeuft; meta.takt = m.takt; if (jetzt && !offen && !prueft && m.gelesen && K.ms(m.gelesen) >= K.ms(jetzt.meta.gelesen)) { jetzt.meta.gelesen = m.gelesen; if (m.ng) jetzt.meta.ng = m.ng; } return melde(); }
    if (m.art === 'andere') { if (m.d.art === 'dran') { if (!m.d.dran) return; dran = m.d; } if (m.d.art === 'rechte') recht = m.d; if (m.d.art === 'autopilot') { auto = m.d; if (offen || prueft) return; }   /* die Zeit einer Lesung gilt erst, wenn sie zu sehen ist */ if (jetzt) { jetzt.api.nachricht(m.d); jetzt.el.contentWindow.postMessage(m.d, herkunft); } return; }
    const vor = prueft && prueft.p || offen || jetzt && jetzt.p; if (vor && K.ms(m.gelesen) < K.ms(vor.meta.gelesen)) return;       // eine ältere Lesung überholt nie eine neuere
    const b = { ...(bl || {}), ...m.b }; if (!K.BLOECKE.every(k => b[k])) { if (!jetzt) sag('Es fehlt noch ein Teil der Daten …'); return; }
    bl = b; meta.verbunden = true; meta.laeuft = false; const p = { nr: ++nr, b, meta: { gelesen: m.gelesen, quelle: m.quelle, ng: m.ng } };
    /* nur die Uhr lief weiter: kein zweiter Rahmen ; nach einer Viertelstunde doch, damit auch „die nächste Stunde“ wieder stimmt */
    if (jetzt) return vergleiche(p);
    offen = p; melde(); schau();
  });
  const von = w => [neu, jetzt].find(r => r && r.el.contentWindow === w);
  window.PSBUEHNE = {
    erste: w => !jetzt && !!neu && neu.el.contentWindow === w,   // der erste Aufbau, noch nicht zu sehen
    daten: w => (leer && leer.el.contentWindow === w ? leer.wenn : null),
    block: (w, k) => von(w).p.b[k], meta: w => von(w).meta,
    bereit: (w, api) => { const r = von(w); if (!r) return; r.api = api; clearTimeout(r.frist);   /* sie hat geantwortet: Ab jetzt darf sie warten, solange der Mensch überlegt oder ein Fenster offen ist */
       if (r === neu) { if (!jetzt || zwang) return tausche(); if (vorab && vorab.p === r.p) vorab.fertig(api, r.meta); schau(); } },
    kaputt: (w, g) => { const r = leer && leer.el.contentWindow === w ? leer : von(w); if (r && r === leer) return kaputt(r.el, g && g.message ? g.message : g); if (r && r === neu) kaputt(r.el, g && g.message ? g.message : g); },
    nimm: () => { zwang = 1; schau(); }, anApp,
    beruehrt: 0, arbeitet: () => (jetzt && jetzt.api && jetzt.api.arbeitet ? jetzt.api.arbeitet() : ''),   // die App fragt vor einem Neuladen für eine neue Fassung (teile/e1-direkt.js)
    /* den wartenden Stand unsichtbar aufbauen, ohne zu tauschen: fertig(api, meta), oder fertig(null), wenn er nicht aufzubauen ist ; lassen() räumt ihn wieder weg */
    vorbereiten: fertig => { if (!offen) return fertig(null); vorab = { p: offen, fertig }; if (neu && neu.p === offen && neu.api) return fertig(neu.api, neu.meta); schau(); },
    lassen: () => { const v = vorab; vorab = null; if (v && neu && neu.p === v.p) { const r = neu; neu = null; weg(r); } schau(); }, get offen() { return offen; },
  };
  /* Stand der ganze Browser still (langsames Gerät, zugeklappter Rechner), konnte die App nichts sagen: Diese Zeit zählt nicht als ihr Schweigen. */
  let takt = Date.now(); setInterval(() => { const n = Date.now(), zu = n - takt - 5000; takt = n; if (zu > 2500 && meta.puls != null) meta.puls = Math.min(n, meta.puls + zu); melde(); }, 5000);
  if (!app) return sag('Bitte öffne den Digitalen Zwilling in der App.');
  anApp({ art: 'bereit' });
  if (!neu && !jetzt) { let da; const wenn = new Promise(r => { da = r; }); leer = { el: rahmen(), wenn, da }; }
})();
