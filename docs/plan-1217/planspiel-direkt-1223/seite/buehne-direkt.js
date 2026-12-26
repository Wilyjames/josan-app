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
    const el = document.createElement('iframe'); el.title = 'JOSAN Planspiel'; el.setAttribute('allow', 'fullscreen; clipboard-write'); el.className = 'kommt'; el.setAttribute('aria-hidden', 'true'); el.tabIndex = -1;
    el.src = SEITE; document.body.appendChild(el); return el;
  }
  function nimmRahmen(el, p) {
    neu = { el, p, meta: p.meta, api: null, ab: performance.now(), frist: setTimeout(() => kaputt(el, 'Die Seite hat nicht geantwortet'), GEDULD) };
  }
  function kaputt(el, grund) {
    if (leer && leer.el === el) { leer = null; el.remove(); return console.error('Planspiel, leerer Rahmen: ' + grund); }   // dann kommt der Rahmen wie bisher mit den Daten
    if (!neu || neu.el !== el) return; const r = neu; neu = null; weg(r); console.error('Planspiel, direkte Daten: ' + grund); if (offen === r.p) offen = null; zwang = 0; { const v = vorab; if (v && v.p === r.p) { vorab = null; v.fertig(null); } }
    if (jetzt) { jetzt.api.gescheitert(r.meta.gelesen); melde(); } else sag('Die Daten konnten nicht angezeigt werden. Bitte lade das Planspiel noch einmal.'); anApp({ art: 'fehler', gelesen: r.meta.gelesen, grund: String(grund).slice(0, 200) });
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
    const drueben = x => (x == null ? x : n.el.contentWindow.JSON.parse(JSON.stringify(x))), fehl = e => console.error('Planspiel: Ansicht nicht übernommen', e);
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
    const geh = () => { if (prueft !== marke) return; if (jetzt !== a || a.p !== alt) return vergleiche(p); try { l.shift()(); } catch (e) { console.warn('Planspiel: Sätze nicht umgeschrieben', e); ok = false; } if (!ok) return anders(p); if (l.length) return nachBild(geh); nurUhr(p); };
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
  if (!app) return sag('Bitte öffne das Planspiel in der App.');
  anApp({ art: 'bereit' });
  if (!neu && !jetzt) { let da; const wenn = new Promise(r => { da = r; }); leer = { el: rahmen(), wenn, da }; }
})();
