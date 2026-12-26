/* ---------- Menüs und Fenster: wo sie aufgehen, wie man sie mit Tastatur und Finger bedient (C2-PREMIUM-MENUES) ----------
   fenster(titel, html, art): '' = Fenster in der Mitte · 'menue:<data-do>' = geht unter dem Knopf auf, der so heißt · 'suche' = oben, immer gleich hoch · 'breit' = mit Verzeichnis der Abschnitte.
   Am Telefon ist jedes davon ein Blatt von unten: Griff, Titel und Kreuz oben, der Finger zieht sie zu. Aussehen: stil-zz2-menues.css. */
const MEN = (() => {
  const klein = () => innerWidth <= 950, sichtbar = e => !!e && e.getClientRects().length > 0;
  let ART = '', EBKNOPF = null;
  /* unter dem Knopf, rechts bündig, nie über den Rand */
  function lege(f) {
    const [a, d] = ART.split(':'); f.style.cssText = ''; if (a !== 'menue' || klein()) return;
    const k = [...document.querySelectorAll(`#rechts [data-do="${d}"], #werkzeug [data-do="${d}"]`)].find(sichtbar); if (!k) return;
    const r = k.getBoundingClientRect(), b = f.offsetWidth, oben = r.bottom + 8, links = Math.max(12, Math.min(innerWidth - b - 12, r.right - b));
    f.style.cssText = `margin:0;inset:${Math.round(oben)}px auto auto ${Math.round(links)}px;max-height:${Math.round(innerHeight - oben - 16)}px;transform-origin:${Math.round(r.left + r.width / 2 - links)}px 0`;
  }
  /* Verzeichnis links (Telefon: eine Reihe, die der Finger schiebt): springt zum Abschnitt und zeigt, wo man ist */
  function verzeichnis(f) {
    const l = [...f.querySelectorAll(':scope > h3.grp')]; if (l.length < 4) return;
    const leib = document.createElement('div'), v = document.createElement('div'); leib.className = 'fleib'; v.className = 'flist';
    [...f.children].slice(1).forEach(e => leib.append(e)); l.forEach((e, i) => { e.dataset.absatz = i; });
    v.innerHTML = l.map((e, i) => `<button data-do="absatz:${i}"${i ? '' : ' class="an"'}>${e.textContent}</button>`).join('');
    v.setAttribute('role', 'group'); v.setAttribute('aria-label', 'Zum Abschnitt springen'); f.append(v, leib);
  }
  const kopfHoch = f => (f.querySelector('.fkopf') || { offsetHeight: 0 }).offsetHeight + (klein() ? 60 : 8);
  function springe(i) { const f = $('fenster'), e = f.querySelector(`[data-absatz="${i}"]`); if (e) f.scrollTo({ top: e.offsetTop - kopfHoch(f), behavior: S.ruhig ? 'auto' : 'smooth' }); }
  function wo() {
    const f = $('fenster'), v = f.querySelector('.flist'); f.classList.toggle('gerollt', f.scrollTop > 4); if (!v) return;
    const l = [...f.querySelectorAll('[data-absatz]')], y = f.scrollTop + kopfHoch(f) + 24, ende = f.scrollTop + f.clientHeight >= f.scrollHeight - 4; let n = 0; l.forEach((e, i) => { if (e.offsetTop <= y) n = i; }); if (ende) n = Math.max(n, l.length - 1);
    [...v.children].forEach((b, i) => { if (b.classList.toggle('an', i === n)) { b.setAttribute('aria-current', 'true'); if (klein()) { const x = b.offsetLeft - (v.clientWidth - b.offsetWidth) / 2; if (Math.abs(v.scrollLeft - x) > 4) v.scrollLeft = x; } else if (b.offsetTop < v.scrollTop) v.scrollTop = b.offsetTop; else if (b.offsetTop + b.offsetHeight > v.scrollTop + v.clientHeight) v.scrollTop = b.offsetTop + b.offsetHeight - v.clientHeight; } else b.removeAttribute('aria-current'); });
  }
  /* Erst die Form (Art, Verzeichnis), dann aufmachen, dann hinlegen: Ändert sich die Form nach dem Aufmachen, rechnet der Browser den ganzen Inhalt zweimal (LOTS-VILLE, 26.12.2026: am Telefon 350 ms) */
  function form(f, art) { ART = art; f.className = art.split(':')[0]; f.style.cssText = ''; if (art === 'breit') verzeichnis(f); }
  /* Ebenen: auf, zu, und der Fokus kehrt zum Knopf zurück */
  function ebenen(auf, zurueck) {
    const e = $('ebenen'), war = !e.hidden, k = document.querySelector('#werkzeug [data-do="ebenen"]'); e.hidden = !auf; e.scrollTop = 0; if (k) k.setAttribute('aria-expanded', !!auf);
    if (auf) { EBKNOPF = k; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Ebenen'); const h = e.querySelector('input,.ebk button'); if (h && !klein()) h.focus({ preventScroll: true }); } else if (war && zurueck && sichtbar(k || EBKNOPF)) (k || EBKNOPF).focus({ preventScroll: true });
  }
  /* Pfeile: durch die Zeilen eines Menüs, einer Liste oder der Treffer */
  const ZEILEN = '.pl button,.gitter button,.bahnz button,.flist button,.ebk label input,.ebk button,.wahl:not(:disabled)';
  addEventListener('keydown', e => {
    const eb = !$('ebenen').hidden, f = $('fenster');
    if (e.key === 'Escape' && eb && !f.open) { e.preventDefault(); e.stopImmediatePropagation(); return ebenen(false, true); }
    const w = f.open ? f : eb ? $('ebenen') : null; if (!w || !['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
    const z = e.target, feld = z.matches && z.matches('input:not([type=checkbox]),textarea,select'); if (feld && z.id !== 'suche') return;
    const l = [...w.querySelectorAll(ZEILEN)].filter(b => !b.disabled && sichtbar(b)); if (!l.length) return;
    if (e.key === 'Enter') { if (z.id === 'suche' && z.value.trim()) { e.preventDefault(); l[0].click(); } return; }
    if (feld && (e.key === 'Home' || e.key === 'End')) return;
    const i = l.indexOf(z); e.preventDefault(); e.stopPropagation();
    if (e.key === 'ArrowUp' && i === 0 && $('suche') && f.open) return $('suche').focus();
    const n = l[e.key === 'Home' ? 0 : e.key === 'End' ? l.length - 1 : e.key === 'ArrowDown' ? Math.min(l.length - 1, i + 1) : Math.max(0, i < 0 ? l.length - 1 : i - 1)]; n.focus(); n.scrollIntoView({ block: 'nearest' });
  }, true);
  /* Der Finger zieht das Blatt am Kopf nach unten zu */
  let Z = null; const blatt = e => e.target.closest && e.target.closest('.fkopf') && !e.target.closest('button') ? e.target.closest('#fenster,#ebenen') : null;
  addEventListener('pointerdown', e => { const b = klein() && blatt(e); if (b) { Z = { b, y: e.clientY, d: 0, t: performance.now() }; b.style.transition = 'none'; } }, true);
  addEventListener('pointermove', e => { if (Z) { Z.d = Math.max(0, e.clientY - Z.y); Z.b.style.transform = `translateY(${Z.d}px)`; } }, true);
  const los = () => { if (!Z) return; const { b, d, t } = Z, zu = d > 110 || (d > 30 && d / (performance.now() - t) > .6); Z = null; b.style.transition = ''; b.style.transform = ''; if (zu) { if (b.id === 'ebenen') ebenen(false); else zuF(); } };
  addEventListener('pointerup', los, true); addEventListener('pointercancel', los, true);
  $('fenster').addEventListener('scroll', wo, { passive: true }); $('fenster').addEventListener('close', () => { $('fenster').classList.remove('gerollt'); });
  addEventListener('resize', () => { if ($('fenster').open) lege($('fenster')); });
  BEW.push(() => { ACT.ebenenZu = () => ebenen(false, true); ACT.absatz = n => springe(n); });
  /* Alles finden: unter welcher Überschrift ein Treffer steht */
  /* Jede Funktion ist in zwei Klicks da: Lupe, dann ihre Zeile. Sie stehen zuoberst und sind mit ihrem Namen zu finden */
  const DIREKT = [['Die neun Motoren', 'Was die Seite rechnet, mit dem Ergebnis von jetzt', 'motoren', 'gear'], ['Mitteilungen', 'Was die App meldet, und wer es bekommt', 'glocke', 'bell'], ['Wiedergabe', 'Die letzten Einträge noch einmal ansehen', 'live', 'undo'], ['Organisation, 17 Profile', 'Mit den Augen eines Profils ansehen', 'profile', 'users'], ['Übung', 'Einen Tag durchspielen, nichts wird gespeichert', 'uebung', 'sim'], ['Prüfen, Bild für Bild', 'Jede Ansicht der Seite ansehen', 'liste', 'check']];
  BEW.push(() => { const um = t => t.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss'); [...DIREKT].reverse().forEach(([n, u, d, i]) => { SUCHL.unshift([n, u, d, i, C.mint]); SUCHT.unshift(um(n + ' ' + u)); }); });
  const sorte = ([, u, d]) => { const [a, h = ''] = d.split(':'); return !h ? 'Direkt öffnen' : a === 'fallId' ? 'Fälle' : a === 'ding' ? 'Schichten, Dokumente und Dinge' : /^Kette/.test(u) ? 'Ketten' : /^Wer bekommt|^alter Weg/.test(u) ? 'Verteilung' : /^Aufgabe · /.test(u) ? 'Aufgaben' : /^Prüf-Assistent/.test(u) ? 'Prüf-Assistenten' : /^Funktion/.test(u) ? 'Funktionen' : /^führt zu/.test(u) ? 'Andere Namen' : /^bs\./.test(h) ? 'Baustellen' : /^ma\./.test(h) ? 'Mitarbeiter' : HAUS[h] && HAUS[h].modul ? 'Module' : 'Gebäude'; };
  /* Der Kopf kann noch rücken (Schrift, Stand der Rechnung): Ein offenes Menü bleibt 8 unter seinem Knopf */
  if (window.ResizeObserver) { const r = new ResizeObserver(() => { const f = $('fenster'); if (f.open) lege(f); }); [document.querySelector('header'), $('rechts'), $('werkzeug')].forEach(e => { if (e) r.observe(e); }); }
  return { form, lege, ebenen, sorte };
})();
