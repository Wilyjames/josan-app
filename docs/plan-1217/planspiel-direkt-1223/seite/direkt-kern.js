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
    return { art: 'stand', gelesen: d.gelesen, quelle: d.quelle === 'letzte' ? 'letzte' : 'direkt', b, ng: liste(d.nichtGelesen) || OHNELISTE(), ...(typeof d.da === 'string' ? { da: d.da } : {}) };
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
