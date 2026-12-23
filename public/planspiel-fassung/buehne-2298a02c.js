/* ---------- Direkt: der reine Teil (ohne Bildschirm). Läuft in der Bühne (buehne-direkt.js) und in der Seite (teile/e1-direkt.js). Probe: pruefen-direkt.mjs ----------
   Nachricht der App an die Bühne (postMessage, gleiche Herkunft), Fassung 1:
     { von:'josan-app', art:'stand', gelesen: ISO-Zeit der Lesung, quelle:'direkt' | 'letzte', d1, d2, d3, nichtGelesen:[{ was, grund?, stand?: ISO, ausser?: [Haus] }] }   grund 'wird nachgerechnet' = alte Zahl, die zweite Welle bringt die neue
        d1, d2, d3: Objekt, JSON-Text oder gepackt (base64) ; fehlt ein Block, gilt der vorige weiter.
     { von:'josan-app', art:'puls', verbunden: true | false, laeuft?: true, gelesen?: ISO, nichtGelesen? }   mindestens alle 30 Sekunden
     { von:'josan-app', art:'autopilot', lesung:{ gelesen: ms, fehlt:[…] }, mensch:{ name, darf } }   (K7) wird nach jedem Tausch wieder angelegt
     { von:'josan-app', art:'dran', dran: { um, f, h } }   (K5, dranSeite) wird nach jedem Tausch ohne Weg (h) wieder angelegt
     Jede andere art geht unverändert an die Seite weiter (Ereignis „ps-app“).
   Nachricht der Seite an die App: { von:'josan-planspiel', art:'bereit' | 'gezeigt' | 'fehler' | 'zurueck' | 'lesen' (bitte vollständig neu lesen), gelesen? } */
const DIREKTKERN = (() => {
  const STUMM = 90000, BLOECKE = ['d1', 'd2', 'd3'];
  const FU = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }), FT = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric' });
  const ms = t => { const n = typeof t === 'number' ? t : typeof t === 'string' ? Date.parse(t) : NaN; return Number.isFinite(n) ? n : null; };
  const uhr = t => (ms(t) == null ? '' : FU.format(ms(t))), tag = t => (ms(t) == null ? '' : FT.format(ms(t)));
  /* heute nur die Uhrzeit ; an einem anderen Tag immer mit Datum */
  const stand = (t, jetzt = Date.now()) => (ms(t) == null ? 'nicht gelesen' : (tag(t) === tag(jetzt) ? '' : tag(t) + ', ') + uhr(t));
  const text = b => (b == null ? null : typeof b === 'string' ? (b.trim() || null) : JSON.stringify(b));
  const liste = l => (Array.isArray(l) ? l.filter(q => q && q.was).map(q => ({ was: String(q.was).slice(0, 80), grund: q.grund ? String(q.grund).slice(0, 200) : '', stand: ms(q.stand) == null ? null : q.stand, ...(Array.isArray(q.ausser) ? { ausser: q.ausser.filter(k => typeof k === 'string').slice(0, 60) } : {}) })) : null);
  /* Zwei Wellen (C2-VITESSE): Was die Änderung vielleicht berührt und noch die alte Zahl trägt, heißt „wird nachgerechnet“. Das ist nicht „nicht gelesen“. ausser: Häuser, die schon neu sind. */
  const NACH = 'wird nachgerechnet', nach = l => (l || []).filter(q => q.grund === NACH), ohneNach = l => (l || []).filter(q => q.grund !== NACH);
  function nachricht(d) {
    if (!d || typeof d !== 'object' || d.von !== 'josan-app' || typeof d.art !== 'string') return null;
    if (d.art === 'puls') return { art: 'puls', verbunden: d.verbunden !== false, laeuft: !!d.laeuft, gelesen: ms(d.gelesen) == null ? null : d.gelesen, ng: liste(d.nichtGelesen) };
    if (d.art !== 'stand') return { art: 'andere', d };
    if (ms(d.gelesen) == null) return null;                     // ohne Uhrzeit der Lesung wird nichts gezeigt
    const b = {}; for (const k of BLOECKE) { const t = text(d[k]); if (t) b[k] = t; }
    return { art: 'stand', gelesen: d.gelesen, quelle: d.quelle === 'letzte' ? 'letzte' : 'direkt', b, ng: liste(d.nichtGelesen) || [] };
  }
  /* Zwei Lesungen, in denen nur die Uhr weiterlief, sind dieselbe: Dann wechselt nur die Uhrzeit im Band. */
  const ohneUhr = t => (t || '').replace(/"(stand|jetzt|um|gelesen|ms)":("(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?)/g, '"$1":0');
  const gleich = (a, b) => BLOECKE.every(k => a[k] === b[k] || ohneUhr(a[k]) === ohneUhr(b[k]));
  /* Was das Band sagt. m = { gelesen, quelle, verbunden, laeuft, puls (ms der letzten Nachricht) } */
  function lage(m, jetzt = Date.now()) {
    const s = 'Stand ' + stand(m.gelesen, jetzt);
    if (m.verbunden === false) return { k: 'aus', n: 'Verbindung unterbrochen', s: 'Letzter ' + s, x: 'Neueres kann fehlen. Sobald die Verbindung wieder da ist, liest die App alles neu.' };
    if (m.puls != null && jetzt - m.puls > STUMM) return { k: 'aus', n: 'Keine Nachricht von der App', s: 'Letzter ' + s, x: 'Seit ' + Math.floor((jetzt - m.puls) / 60000) + ' Min. ist nichts angekommen. Neueres kann fehlen.' };
    if (m.quelle === 'letzte') return { k: 'alt', n: 'Letzte Lesung', s: s + (m.laeuft ? ' · liest gerade neu' : ''), x: m.laeuft ? 'Die App liest gerade neu.' : 'Die neue Lesung ist noch nicht da.' };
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
  const SCH = /^schicht\|/, UHRZ = /, \d\d:\d\d(–\d\d:\d\d)?/, weich = k => String(k).replace(/#\d+$/, '').replace(UHRZ, '');
  function schluessel(l, f) { const n = new Map(); return l.map(q => { const k = f(q), i = n.get(k) || 0; n.set(k, i + 1); return k + (i ? '#' + i : ''); }); }
  return { NACH, nach, ohneNach, BLOECKE, STUMM, ms, uhr, tag, stand, nachricht, gleich, lage, unterschied, schluessel, weich };
})();
/* ---------- Die Bühne: tauscht die Daten, ohne dass die Ansicht springt ----------
   Die Seite rechnet beim Start alles aus ihren Daten. Darum steht jede Lesung in einem eigenen Rahmen: Der neue baut sich unsichtbar auf,
   übernimmt die Ansicht des alten (Fall, Kamera, Haus, Annahmen) und tritt an seine Stelle. Bis dahin bleibt der alte stehen und bedienbar.
   Getauscht wird nie unter dem Finger und nie in einer Probe: teile/e1-direkt.js sagt, ob gerade frei ist. */
(() => {
  const K = DIREKTKERN, SEITE = 'stadt.html', PAUSE = 4000, GEDULD = 30000, SAUM = 260;
  const herkunft = location.origin, app = window.parent !== window ? window.parent : null, text = document.getElementById('buehneText');
  let bl = null, meta = { gelesen: null, quelle: 'letzte', verbunden: true, laeuft: false, ng: [], puls: null }, jetzt = null, neu = null, offen = null, zuletzt = 0, zwang = 0, uhr = 0, auto = null, dran = null;
  const anApp = m => { if (app) app.postMessage({ von: 'josan-planspiel', ...m }, herkunft); };
  const sag = t => { if (text) { text.textContent = t; text.hidden = !t; } };
  const melde = () => { if (jetzt && jetzt.api) jetzt.api.lage({ ...jetzt.meta, verbunden: meta.verbunden, laeuft: meta.laeuft, puls: meta.puls }, offen ? { gelesen: offen.meta.gelesen } : null); };
  function weg(r) { clearTimeout(r.frist); r.el.remove(); }
  function lade(p) {
    const el = document.createElement('iframe'); el.title = 'JOSAN Planspiel'; el.setAttribute('allow', 'fullscreen; clipboard-write'); el.className = 'kommt'; el.setAttribute('aria-hidden', 'true'); el.tabIndex = -1;
    neu = { el, p, meta: p.meta, api: null, ab: performance.now(), frist: setTimeout(() => kaputt(el, 'Die Seite hat nicht geantwortet'), GEDULD) };
    el.src = SEITE; document.body.appendChild(el);
  }
  function kaputt(el, grund) {
    if (!neu || neu.el !== el) return; const r = neu; neu = null; weg(r); console.error('Planspiel, direkte Daten: ' + grund); if (offen === r.p) offen = null; zwang = 0;
    if (jetzt) { jetzt.api.gescheitert(r.meta.gelesen); melde(); } else sag('Die Daten konnten nicht angezeigt werden. Bitte lade das Planspiel noch einmal.'); anApp({ art: 'fehler', gelesen: r.meta.gelesen, grund: String(grund).slice(0, 200) });
  }
  /* Das Alter für den Autopiloten nennt die App selbst (die älteste Lesung der ganzen Kette). Nur wenn sie dazu schweigt, gilt die Uhrzeit dieser Lesung: nie vorschnell jünger. */
  let schweigt = 0; const ersatz = r => { if (auto) return; if (schweigt === 2) return r.api.alterSetzen(); if (!schweigt) { schweigt = 1; setTimeout(() => { schweigt = 2; if (!auto && jetzt) jetzt.api.alterSetzen(); }, 5000); } };
  function tausche() {
    const a = jetzt, n = neu; let sicht = null, war = null;
    if (a) { try { sicht = a.api.sicht(); war = a.api.abdruck(); } catch (e) { console.error('Planspiel: Ansicht nicht übernommen', e); } }
    neu = null; jetzt = n; clearTimeout(n.frist); const fokus = a && document.activeElement === a.el;
    /* Eine Kopie, im neuen Rahmen gemacht: Ein Gegenstand aus dem alten hielte den ganzen alten Rahmen im Speicher, und der seinen Vorgänger. */
    const drueben = x => (x == null ? x : n.el.contentWindow.JSON.parse(JSON.stringify(x)));
    try { n.api.zeig(drueben(sicht), drueben(war)); } catch (e) { console.error('Planspiel: Ansicht nicht übernommen', e); }
    n.el.className = ''; n.el.removeAttribute('aria-hidden'); n.el.removeAttribute('tabindex'); if (offen === n.p) offen = null; zuletzt = Date.now(); zwang = 0; sag('');
    if (fokus || !a) n.el.contentWindow.focus(); if (fokus && sicht) n.api.fokus(sicht.fokus);
    if (a) { a.el.className = 'geht'; setTimeout(() => weg(a), SAUM); }
    if (dran) n.api.nachricht({ ...dran, h: [], dran: { ...dran.dran, h: [] } }); if (auto) n.api.nachricht(auto); else ersatz(n);
    melde(); anApp({ art: 'gezeigt', gelesen: n.meta.gelesen, ms: Math.round(performance.now() - n.ab) }); schau();
  }
  /* Eine Runde: Was ist zu tun? */
  function schau() {
    clearTimeout(uhr); if (!offen && !neu) return;
    if (!jetzt) { if (!neu) lade(offen); return; }                               // der erste Aufbau läuft immer zu Ende
    if (neu && neu.p !== offen) { const r = neu; neu = null; weg(r); }           // unterwegs ist Neueres gekommen
    const f = zwang ? '' : jetzt.api.frei();
    if (neu && neu.api) { if (!f) return tausche(); }
    else if (!neu && offen && !f && (zwang || Date.now() - zuletzt >= PAUSE)) lade(offen);
    uhr = setTimeout(schau, 250);
  }
  let nr = 0;
  addEventListener('message', e => {
    if (e.origin !== herkunft) return;
    if (jetzt && e.source === jetzt.el.contentWindow) { if (app) app.postMessage(e.data, herkunft); return; }   // was die Seite ihrem parent sagt, meint die App: unverändert weiter
    if (!app || e.source !== app) return; const m = K.nachricht(e.data); if (!m) { if (jetzt && e.data && !(e.data.von === 'josan-app' && /^(stand|puls)$/.test(e.data.art))) jetzt.el.contentWindow.postMessage(e.data, herkunft); return; }
    meta.puls = Date.now();
    if (m.art === 'puls') { meta.verbunden = m.verbunden; meta.laeuft = m.laeuft; if (jetzt && !offen && m.gelesen && K.ms(m.gelesen) >= K.ms(jetzt.meta.gelesen)) { jetzt.meta.gelesen = m.gelesen; if (m.ng) jetzt.meta.ng = m.ng; } return melde(); }
    if (m.art === 'andere') { if (m.d.art === 'dran') { if (!m.d.dran) return; dran = m.d; } if (m.d.art === 'autopilot') { auto = m.d; if (offen) return; }   /* die Zeit einer Lesung gilt erst, wenn sie zu sehen ist */ if (jetzt) { jetzt.api.nachricht(m.d); jetzt.el.contentWindow.postMessage(m.d, herkunft); } return; }
    const vor = offen || jetzt && jetzt.p; if (vor && K.ms(m.gelesen) < K.ms(vor.meta.gelesen)) return;       // eine ältere Lesung überholt nie eine neuere
    const b = { ...(bl || {}), ...m.b }; if (!K.BLOECKE.every(k => b[k])) { if (!jetzt) sag('Es fehlt noch ein Teil der Daten …'); return; }
    bl = b; meta.verbunden = true; meta.laeuft = false; const p = { nr: ++nr, b, meta: { gelesen: m.gelesen, quelle: m.quelle, ng: m.ng } };
    if (jetzt && K.gleich(jetzt.p.b, b)) { offen = null; jetzt.p.b = b; jetzt.p.meta = p.meta; jetzt.meta = p.meta; melde(); if (auto) jetzt.api.nachricht(auto); else ersatz(jetzt); anApp({ art: 'gezeigt', gelesen: m.gelesen, ms: 0 }); return schau(); }
    offen = p; melde(); schau();
  });
  const von = w => [neu, jetzt].find(r => r && r.el.contentWindow === w);
  window.PSBUEHNE = {
    block: (w, k) => von(w).p.b[k], meta: w => von(w).meta,
    bereit: (w, api) => { const r = von(w); if (!r) return; r.api = api; if (r === neu) { if (!jetzt || zwang) tausche(); else schau(); } },
    kaputt: (w, g) => { const r = von(w); if (r && r === neu) kaputt(r.el, g && g.message ? g.message : g); },
    nimm: () => { zwang = 1; schau(); }, anApp, get offen() { return offen; },
  };
  setInterval(melde, 5000);
  if (!app) return sag('Bitte öffne das Planspiel in der App.');
  anApp({ art: 'bereit' });
})();
