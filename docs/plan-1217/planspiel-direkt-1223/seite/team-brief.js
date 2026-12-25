/* ---------- Die Briefe in der Stadt (JUMEAU-2, 25.12.2026 ; TEAM-IM-ZWILLING-1225.md, Punkte 1, 4 und 5) ----------
   Der Brief am Gebäude     antippen: von wem, seit wann, gelesen oder nicht, und „Chat öffnen“
   Danach: wartet auf Antwort     die rechte Spalte nennt, wer deine Nachricht noch nicht gelesen hat und wer auf dich wartet ; nur deine eigenen Nachrichten
   Der Brief unterwegs     von wem, zu wem, um wie viel Uhr
   Woher: ZUSATZ.kern.film.vorgaenge (App: direkt/kern/film.js, filmTeam). Darin steht nie ein Text. „faden“ steht nur bei dem, der den Chat öffnen darf. Eine Uhrzeit, die fehlt, wird nicht erfunden.
   Schalter zwilling:team_1225 wie team-stadt.js ; ohne ihn ändert diese Datei nichts. */
const BRIEFE = (() => {
  const Z = typeof ZUSATZ !== 'undefined' && ZUSATZ ? ZUSATZ : {}; const FI = typeof FILM !== 'undefined' && FILM.an ? FILM : null; if (Z.team1225 !== true) return { liste: () => [], warten: () => [] };
  const L = x => (Array.isArray(x) ? x : []), esc = x => String(x == null ? '' : x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), mz = (n, a, b) => (n === 1 ? a : `${n} ${b}`);
  const jetzt = () => (FI ? FI.jetzt() : Date.now() / 60000), uhr = t => KERN.berlinTeile(Math.floor(t)).uhr;
  const vor = (t, n) => { const m = Math.max(0, Math.floor(n - t)); return m < 1 ? 'gerade eben' : m < 60 ? `vor ${mz(m, 'einer Minute', 'Minuten')}` : m < 1440 ? `vor ${mz(Math.floor(m / 60), 'einer Stunde', 'Stunden')}` : `vor ${mz(Math.floor(m / 1440), 'einem Tag', 'Tagen')}`; };
  const name = o => { const m = /^ma\.(\d+)$/.exec(o); return m ? (MA[+m[1]] || {}).n || '' : (O[o] || {}).name || ''; };
  /* „an die Einsatzleitung“, „an den Fuhrpark“ ; ein Name, den die Liste nicht kennt, steht ohne Artikel */
  const an = o => { const n = name(o), v = o === DEIN() ? 'dich' : /(ung|schaft|kunft)$/.test(n) ? 'die ' + n : /^(Projektmanager|Teamleiter|Statistiker|Administrator|Fuhrpark)$/.test(n) ? 'den ' + n : /^(LN-Management|QM)$/.test(n) ? 'das ' + n : n; return v; };
  const WORT = { nachricht: ['Nachricht', 'Nachrichten'], anforderung: ['Anforderung', 'Anforderungen'], aufgabe: ['Aufgabe', 'Aufgaben'] };
  /** Alle Briefe zur Minute t: { id, art, von, nach, ab, stand: 'unterwegs' | 'ungelesen' | 'gelesen' | 'da', um, faden } ; um = wann gelesen, null = nicht festgehalten */
  function liste(t = jetzt()) {
    return L(((Z.kern || {}).film || {}).vorgaenge).filter(p => p && WORT[p.art] && (p.art !== 'aufgabe' || /^team:/.test(p.id))).flatMap(p => {
      const s = L(p.schritte).filter(x => x.ab <= t), w = L(p.schritte).find(x => x.weg), z = s[s.length - 1]; if (!z || !w) return [];
      return [{ id: p.id, art: p.art, von: w.weg.von, nach: w.weg.nach, ab: w.ab, stand: z.weg ? 'unterwegs' : z.zustand === 'ungelesen' ? 'ungelesen' : z.zustand === 'gelesen' ? 'gelesen' : 'da', um: z.zustand === 'gelesen' && /^(gelesen|beantwortet)$/.test(z.text) ? z.ab : null, faden: p.faden || '' }];
    });
  }
  /* Je Gegenüber eine Zeile: Was noch wartet, steht vorn ; Gelesenes nur vom letzten Tag */
  function je(l, wer, t) {
    const m = new Map(); for (const b of l) { if (b.stand !== 'ungelesen' && b.ab < t - 1440) continue; const k = b[wer] + '|' + b.art; if (!m.has(k)) m.set(k, []); m.get(k).push(b); }
    return [...m.values()].map(q => { const o = q.filter(b => b.stand === 'ungelesen').sort((a, b) => a.ab - b.ab), n = o.length ? o : q.sort((a, b) => b.ab - a.ab).slice(0, 1); return { ort: n[0][wer], art: n[0].art, l: n, offen: o.length, ab: n[0].ab, b: n[0], faden: (n.find(b => b.faden) || {}).faden || '', ma: /^ma\./.test(n[0].von) ? n[0].von : /^ma\./.test(n[0].nach) ? n[0].nach : '' }; }).sort((a, b) => !!b.offen - !!a.offen || (a.offen ? a.ab - b.ab : b.ab - a.ab));
  }
  const satz = (q, t) => { const anf = q.art === 'anforderung', nicht = anf ? 'noch nicht beantwortet' : 'noch nicht gelesen', ja = anf ? 'beantwortet' : 'gelesen'; if (q.offen > 1) return `${q.offen} ${WORT[q.art][1]}, die älteste ${vor(q.ab, t)}, ${nicht}`; const w = vor(q.ab, t); return q.offen ? `${w}, ${nicht}` : q.b.stand === 'gelesen' ? `${w}, ${ja}${q.b.um != null ? ` um ${uhr(q.b.um)}\u00a0Uhr` : ''}` : q.b.stand === 'unterwegs' ? 'wird gerade gesendet' : `${w}, in der Gruppe angekommen`; };
  /* Welcher Chat: der Faden, den die App nennt ; bei einem Mitarbeiter sein eigener. Sonst keiner */
  const ZIELE = [], ziel = q => { const n = name(q.ort); if (q.faden) return { art: 'faden', id: q.faden, name: /^g:/.test(q.faden) ? 'Gruppen-Chat' : /^anf:/.test(q.faden) ? `Anforderung: ${n}` : n }; return q.ma ? { art: 'person', name: name(q.ma) } : null; };
  const tu = (z, orte) => (z ? 'briefAuf:' + (ZIELE.push([z, orte.filter(o => O[o])]) - 1) : '');
  ACT.briefAuf = n => { const q = ZIELE[n]; if (!q) return; if (FI) FILMG.karte(null); TEAMS.senden(...q); };
  /* ---- 1 · Die kleine Karte am Gebäude ---- */
  let offen = null; const FACH = 'josanBriefKarte', merk = x => { try { parent[FACH] = x; } catch (e) { /* ohne Bühne */ } }, weg = () => { offen = null; merk(null); };   /* neue Daten bauen die Stadt neu auf ; die offene Karte kommt mit */
  function karte(o, art) {
    if (!TEAMS.da() || !FI) return false; const t = FI.t(), l = je(liste(t).filter(b => b.nach === o && b.art === art && b.stand !== 'unterwegs'), 'von', t); if (!l.length) return false; ZIELE.length = 0;
    const zeilen = l.map(q => { const d = tu(ziel(q), [q.ort]), innen = `<i class="${q.offen ? 'neu' : ''}"></i><span><b>${esc(name(q.ort) || 'Das Büro')}</b><small>${esc(satz(q, t))}</small></span>`; return d ? `<button type="button" class="bk-z" data-do="${d}">${innen}</button>` : `<div class="bk-z">${innen}</div>`; }), erst = l.find(q => q.offen && ziel(q)) || l.find(q => ziel(q));
    /* Ist kein Chat davon für dieses Profil, schreibt man dem Haus selbst: Der Knopf führt immer weiter */
    const p = (Object.entries(PKEY).find(([, v]) => oid(v) === o) || [])[0], haupt = erst ? [tu(ziel(erst), [erst.ort]), 'Chat öffnen'] : o !== DEIN() && p ? [tu({ art: 'dienst', id: p, name: name(o) }, [o]), `An ${an(o)} schreiben`] : null;
    FILMG.karte({ titel: `${WORT[art][1]} an ${an(o)}`, saetze: [], wann: '', quelle: '' }); const k = $('filmk'); k.classList.add('briefk'); k.setAttribute('aria-label', `${WORT[art][1]} an ${an(o)}`);
    k.querySelector('dl').outerHTML = `<div class="bk-l">${zeilen.join('')}</div>${haupt ? `<button type="button" class="bk-h" data-do="${haupt[0]}">${esc(haupt[1])}</button>` : ''}`; offen = { k, o }; merk({ o, art }); platz(); return true;
  }
  /* Am Gebäude, ganz im Bild ; am Telefon steht sie oben auf der Stadt, nie unter dem Blatt */
  function platz() { if (!offen) return; const { k, o } = offen; if (!k.isConnected || !k.classList.contains('briefk') || !k.querySelector('.bk-l')) return weg(); if (innerWidth <= 950) { const q = k.querySelector('.bk-l'), s = $('seite').getBoundingClientRect(), r = k.getBoundingClientRect(), frei = (s.top > r.top + 160 ? s.top : innerHeight) - r.top - 12; q.style.maxHeight = Math.max(110, frei - (k.offsetHeight - q.offsetHeight)) + 'px'; k.style.maxHeight = 'none'; return; } const q = O[o], R = $('szene'); if (!q) return; const x = q.x * S.scale + S.ox, y = q.y * S.scale + S.oy, w = k.offsetWidth, h = k.offsetHeight, H = R.clientHeight - ($('zeit').offsetHeight || 0) - 12, re = x + 70 + w < R.clientWidth - 80; k.style.left = Math.max(12, Math.min(R.clientWidth - w - 80, re ? x + 70 : x - 70 - w)) + 'px'; k.style.top = Math.max(12, Math.min(H - h, y - h * .6)) + 'px'; k.style.bottom = 'auto'; }
  { const alt = lage; lage = (...a) => { const r = alt(...a); platz(); marken(); return r; }; }
  $('szene').addEventListener('click', e => { const b = e.target.closest && e.target.closest('.fgr'); if (!b) return; const [o, art] = String(b.dataset.gr).split('|'); if (/^(nachricht|anforderung)$/.test(art) && karte(o, art)) { e.stopPropagation(); e.preventDefault(); } }, true);
  /* ---- 5 · Danach: nur die eigenen Nachrichten ---- */
  const ich = () => { const i = ((Z.profil || {}).ich || {}).k; return !i || i === S.profil ? DEIN() : ''; };
  function warten(t = jetzt()) { const d = ich(); if (!d) return []; const l = liste(t).filter(b => /^team:/.test(b.id) && b.faden && b.stand === 'ungelesen'); return [...je(l.filter(b => b.nach === d && b.von !== d), 'von', t).map(q => ({ ...q, rein: 1 })), ...je(l.filter(b => b.von === d && b.nach !== d), 'nach', t)]; }
  /* „nicht gelesen“ mit festem Leerzeichen: Die Seite macht sonst während des Lesens „wird gelesen“ daraus (baldW), und hier geht es um den Menschen, nicht um die Daten */
  function danach() {
    if (!TEAMS.da()) return ''; const t = jetzt(), l = warten(t); if (!l.length) return '';
    const z = q => { const n = name(q.ort), anf = q.art === 'anforderung', w = q.offen > 1 ? `${q.offen} ${WORT[q.art][1]}, die älteste ${vor(q.ab, t)}` : `${q.rein ? '' : 'deine '}${WORT[q.art][0]}, ${vor(q.ab, t)}`; return `<button class="zeile folge briefz" data-do="briefAuf:${ZIELE.push([ziel(q), [q.ort].filter(o => O[o])]) - 1}"><strong>${esc(n)} ${q.rein ? 'wartet auf dich' : anf ? 'hat noch nicht geantwortet' : 'hat noch nicht\u00a0gelesen'}<small>${esc(w)}</small></strong><span class="st">Chat öffnen</span></button>`; };
    return teil(`<h2 class="uebh">Danach: wartet auf Antwort</h2><div class="liste">${l.slice(0, 3).map(z).join('')}</div>${l.length > 3 ? `<details class="zuerstM"><summary class="zeile"><strong>Alle zeigen (${l.length})</strong><span class="st">${ico('next')}</span></summary><div class="liste">${l.slice(3).map(z).join('')}</div></details>` : ''}`, 'eng uebt briefe" id="ueb-b');
  }
  { const alt = ZUERST.teil; ZUERST.teil = (...a) => danach() + alt(...a); }
  /* In der Tafel von Smart steht es nach den Fällen, vor Wily ; ist sie zugeklappt, trägt es der Überblick darunter */
  { const alt = tafelR; tafelR = (...a) => { const r = alt(...a), s = document.querySelector('#tafelR .smart:not(.zu):not(.hier)>.sm-wily'); if (s && !$('ueb-b')) { const h = danach(); if (h) s.insertAdjacentHTML('beforebegin', typeof geh === 'function' ? geh(h) : h); } return r; }; }
  /* ---- 4 · Der Brief unterwegs trägt ein Schild ---- */
  let n0 = -1; function marken() { const w = $('welt2'); if (w) w.style.setProperty('--tk', (1 / S.scale).toFixed(4)); if (!FI || !FILMSZ.F || FILMSZ.F.size === n0) return; n0 = FILMSZ.F.size; FILMSZ.F.forEach(f => { if (!WORT[f.p.art] || f.el.querySelector('.bk-w')) return; const s = f.p.s.find(x => x.weg); if (!s || !name(s.weg.von) || !name(s.weg.nach)) return; const d = document.createElement('div'); d.className = 'bk-w'; d.innerHTML = `<b>${esc(name(s.weg.von))} → ${esc(name(s.weg.nach))}</b><small>${esc(f.p.name)}, ${uhr(s.de)}\u00a0Uhr</small>`; f.el.append(d); }); }
  if (FI) setInterval(() => { if (document.hidden) return; marken(); if (offen && !(offen.k.isConnected && offen.k.querySelector('.bk-l'))) weg(); }, 1000);
  if (FI && TEAMS.da()) try { const q = parent[FACH]; if (q) setTimeout(() => { if (!karte(q.o, q.art)) merk(null); }, 0); } catch (e) { /* keine Bühne */ }
  return { liste, warten, karte, satz };
})();
window.BRIEFE = BRIEFE;
