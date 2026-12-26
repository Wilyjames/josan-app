/* ---------- KURZ: Am Telefon steht oben, was einen Handgriff braucht. Was nur informiert, liegt geschlossen darunter ----------
   Chef, 23.12.2026, 19:40: „Tout ça ne doit pas encombrer la page. Les trucs informatifs doivent être en bas.“ Für die Karten einer Sache macht es dingkarte.js (Los 19), hier die Tafeln und Fenster.
   1 Nichts geht verloren: Jeder Teil wandert mit seiner Überschrift in eine Gruppe (klapp, .simd), genau so, wie er war. Ein Tipp öffnet sie ; was offen ist, bleibt offen (S.dt).
   2 Ein Punkt an der geschlossenen Gruppe sagt, dass darin etwas Rotes oder Gelbes liegt. Rechts steht, wie viel.
   3 Ein Feld, ein Regler oder der volle Knopf wird nie geschlossen.
   4 Springt die Seite selbst an eine Stelle in einer Gruppe, geht die Gruppe zuerst auf. */
const KURZ = (() => {
  const Q = matchMedia('(max-width:700px)'), st = { aus: 0 }, an = () => Q.matches && !st.aus, T = () => $('tafelR'), F = () => $('fenster'), HOCH = 170, offen = k => !!window.KURZ_OFFEN || String(S.dt || '').split(',').includes(k), auf = k => { if (!offen(k)) S.dt = [...String(S.dt || '').split(',').filter(Boolean), k].join(','); };
  const key = t => 'kz-' + t.toLowerCase().replace(/[^a-zäöüß]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  /* Liegt darin etwas Rotes oder Gelbes? Die Farbe steht an der Zeile selbst ; Zeichen einer Erklärung zählen nicht */
  const farbe = l => { const da = c => l.some(e => e.matches && [e, ...e.querySelectorAll('[style]')].some(x => (x.getAttribute('style') || '').includes(c))); return da(C.rot) ? C.rot : da(C.gelb) ? C.gelb : ''; };
  /* Wie hoch wird das? Geschätzt aus Text, Knöpfen und Aufbau, nie gemessen: Messen zwingt den Browser, die neue Tafel ganz zu setzen, und nach dem Falten noch einmal (am langsamen Telefon 55 bis 75 ms bei jedem Tipp).
     Es geht nur um „höher als HOCH oder nicht“. Nachgemessen an vier Profilen, allen Ansichten und Häusern bei 390: 43 von 43 Entscheidungen wie gemessen (JUMEAU-1, 26.12.2026). */
  const FL = /^(SPAN|B|SMALL|I|EM|STRONG|A|NB-T|NB-Z|U|LABEL|INPUT)$/, hoehe = e => { if (e.hidden || e.tagName === 'svg') return 0; const n = e.textContent.trim().length, z = Math.ceil(n * 7 / Math.max(260, innerWidth - 70)) * 20, c = [...e.children].filter(k => k.tagName !== 'svg'); if (e.tagName === 'DETAILS' && !e.open) return 53; if (e.tagName === 'BUTTON') return Math.max(44, z + 16); if (c.every(k => FL.test(k.tagName))) return z + (/^(P|H3|H4|SMALL)$/.test(e.tagName) ? 0 : 8); const h = c.map(hoehe); return Math.max(z, e.matches('.split') ? Math.max(...h) : h.reduce((a, b) => a + b, 0)); };
  const hoch = l => l.reduce((n, e) => n + hoehe(e), 0), KN = 'button:not(.mini),summary', leer = e => !e.textContent.trim() && !e.querySelector('svg,button');
  /* Womit man etwas einstellt oder tut, wird nie geschlossen: ein Feld, ein Regler, der volle Knopf */
  const tun = e => e.matches('input,select,textarea,.haupt') || !!e.querySelector('input,select,textarea,.haupt');
  /** Die Elemente l (Geschwister) kommen mit ihrer Überschrift in eine geschlossene Gruppe, an ihrer Stelle. titel: Text oder das Element der Überschrift */
  function falte(l, titel, { wert = '', punkt = true, k, vor, drin } = {}) {
    l = l.filter(e => e && !leer(e)); if (!l.length || (!drin && l.some(tun))) return null; const e0 = typeof titel === 'string' ? null : titel, name = e0 ? e0.textContent.trim() : titel, d = document.createElement('details'), id = k || key(name), c = punkt ? farbe(l) : '';
    d.className = 'simd kuz'; d.dataset.dt = id; if (offen(id)) d.open = true; d.innerHTML = `<summary><b></b><span>${c ? `<i class="pkt" style="--t:${c}"></i>` : ''}${wert}</span>${ico('next')}</summary><div></div>`;
    (vor || l[0]).before(d); if (e0) { d.querySelector('b').replaceWith(e0); } else d.querySelector('b').textContent = name; d.lastElementChild.append(...l); return d;
  }
  const zahlV = l => { const n = l.reduce((s, e) => s + (e.matches(KN) ? 1 : e.querySelectorAll(KN).length), 0); return n > 1 ? String(n) : ''; };
  /** Ein Behälter mit mehreren Überschriften: Jede nimmt mit, was bis zur nächsten darunter steht. laesst: so viele bleiben offen */
  function nachTitel(box, sel, laesst, o = {}) {
    const kinder = [...box.children], T0 = kinder.filter(e => e.matches(sel) && !e.querySelector('button')); let n = 0;
    T0.forEach((h, i) => { const l = []; for (let e = h.nextElementSibling; e && !T0.includes(e) && !e.matches('.tun,.fuell,.neben,details.kuz'); e = e.nextElementSibling) l.push(e); if (i < laesst || (hoch(l) < (o.ab || HOCH))) return; falte(l, h, { wert: zahlV(l), vor: h, ...o }); n++; }); return n;
  }
  const rest = (box, sel, n, wort) => { const l = [...box.children].filter(e => e.matches(sel)); if (l.length < n + 3) return; const r = l.slice(n); falte(r, `${r.length} weitere`, { wert: wort || '', k: key((S.haus || '').split('.')[0] + ' weitere ' + sel) }); };
  /* ---------- Ein Haus ---------- */
  function haus(teile, unterKarte) {
    /* Unter einer offenen Karte steht noch einmal das ganze Haus: eine Zeile */
    if (unterKarte) { const h = teile.map(t => t.querySelector('h2')).find(Boolean), H = HAUS[S.haus] && STAU.haus(S.haus), n = H ? H.kl.steht.length : 0, w = H ? H.kl.wartet.length : 0; if (hoch(teile) < HOCH) return; const zur = teile[0].querySelector(':scope>button[data-do="raus"]');
      const d = falte(teile, `Das Gebäude${h ? ': ' + h.textContent : ''}`, { k: 'kz-gebaeude', punkt: false, drin: true, wert: n ? `<i class="pkt" style="--t:${C.rot}"></i>${tsd1(n)} ${n === 1 ? 'steht' : 'stehen'} still` : w ? `<i class="pkt" style="--t:${C.gelb}"></i>${tsd1(w)} ${w === 1 ? 'wartet' : 'warten'}` : '' }); if (d) { d.classList.add('teil', 'eng', 'kuzh'); if (zur) d.before(Object.assign(document.createElement('div'), { className: 'teil eng kuzz' })), d.previousElementSibling.append(zur); } return; }
    for (const s of T().querySelectorAll('.stau section')) { const l = [...s.querySelectorAll(':scope>.stauu:not(.ohne)')]; if (l.length < 2 || (s.previousElementSibling === null && s.querySelector(`[data-do$=":steht"]`))) continue; falte(l, 'Warum und bei wem', { wert: String(l.length), punkt: false, k: 'kz-warum-' + (s.querySelector('.stauk').dataset.do || '').split(':').pop() }); }
    /* Im Raum: Die erste Ursache steht da, mit dem Handgriff ; die anderen eine Zeile tiefer */
    const rl = T().querySelector('.rlage'), u = rl ? [...rl.querySelectorAll(':scope>.rlz')] : []; if (u.length > 2) falte(u.slice(1), `${u.length - 1} weitere Ursachen`, { k: 'kz-ursachen' });
    const st = T().querySelector('.stuecke'); if (st) rest(st, 'button,.loes-r', 6);
    for (const t of teile) { const h = t.querySelector(':scope>h3'); if (!h) { if (!t.querySelector('h2,button.haupt,.dk') && hoehe(t) + 28 /* der Rand des Teils */ > 130) falte([...t.children], 'Weitere Angaben zum Gebäude', { k: 'kz-angaben' }); continue; } if (/^Der Weg durch/.test(h.textContent)) continue; einzeln(t); }
  }
  const tsd1 = n => n.toLocaleString('de-DE');
  /* Ein Teil mit einer Überschrift */
  function einzeln(t, o = {}) { const h = [...t.children].find(e => e.matches('h3,h2.uebh,.split')); if (!h || t.querySelector(':scope>details.kuz')) return; const kopf = h.matches('.split') ? h.querySelector('h2,h3') : h; if (!kopf || h.querySelector('button')) return; const l = [...t.children].slice([...t.children].indexOf(h) + 1).filter(e => !e.matches('.tun')); if (hoch(l) < HOCH) return; const neben = h.matches('.split') && h.querySelector('small') ? h.querySelector('small').innerHTML : ''; const d = falte(l, kopf, { wert: neben || zahlV(l), vor: h, ...o }); if (d && h !== kopf) h.remove(); }
  /* ---------- Die Tafel ---------- */
  function tafel() {
    const t = T(); if (!an() || !t || !window.FERTIG || t.querySelector('details.kuz') || t.querySelector('#lohnkette') /* die Kette des Lohns ist die Antwort selbst und hat schon eine Zeile je Schritt */) return; const box = t.querySelector(':scope>.uebers') || t, teile = [...box.children].filter(e => e.matches('.teil')), k = teile.findIndex(e => e.matches('.dkarte'));
    if (k >= 0) return haus(teile.slice(k + 1).filter(e => !e.querySelector(':scope>.tun')), true);
    if (box !== t) { for (const u of box.querySelectorAll('section.uebs')) { const l = [...u.children].slice(1); if (u.matches('section.uebs:first-of-type') || hoch(l) < HOCH) continue; const h = u.firstElementChild, n = h.querySelector('small'); falte(l, h, { wert: n ? n.textContent : '', vor: h, k: 'kz-uebs-' + u.dataset.stufe }); if (n) n.remove(); } teile.forEach(e => { if (!e.matches('.t-kopf,.t-woche') && !/^Zuerst bei dir/.test(e.textContent.trim()) && !e.querySelector('section.uebs')) einzeln(e); }); return; }
    if (S.haus && !S.einst && !S.auto) return haus(teile, false);
    /* Vorschau „Im Einzelnen“: Was als Erstes hilft, steht da ; die anderen Fälle und woran man die Vorhersage misst, darunter */
    if (S.modus === 3) for (const e of teile) { const v = e.querySelector(':scope>h3.vwahl'); if (v && S.vm) { nachTitel(e, 'h3', 0); continue; }   /* den Zeitraum wählt man auch oben */
      const z = [...e.querySelectorAll(':scope>.zapp')]; if (z.length > 2) falte(z.slice(1), `${z.length - 1} weitere in dieser Zeit`, { k: 'kz-zapp' }); const b = e.querySelector(':scope>.vtreff'); if (b) falte([...e.children].slice([...e.children].indexOf(b)), 'Trifft die Vorhersage zu?', { k: 'kz-trifft' }); }
    /* Einstellungen, Simulation, Vorschau, Verlauf: Der erste Teil mit einer Überschrift bleibt, darunter eine Zeile je Thema */
    const mitH = teile.filter(e => [...e.children].some(x => x.matches('h3'))); teile.forEach(e => { const n = [...e.children].filter(x => x.matches('h3')).length; if (n > 1) nachTitel(e, 'h3', e === mitH[0] ? 1 : 0); else if (n && e !== mitH[0]) einzeln(e); }); t.querySelectorAll('.anft').forEach(e => nachTitel(e, 'h4', 0));
  }
  /* ---------- Ein Fenster ---------- */
  function fensterT(vorher) {
    const f = F(); if (!an() || (!f.open && !vorher) || f.querySelector('details.kuz')) return; const box = f.querySelector('.fleib,.gitter') || f; if ([...box.children].filter(e => e.matches('h3.grp')).length > 3) nachTitel(box, 'h3.grp', 1, { ab: 100, punkt: !/^Legende/.test((f.querySelector('h2') || {}).textContent || '') });
    const tb = f.querySelector('.zregtab tbody'); if (tb && tb.rows.length > 14) { const r = [...tb.rows].slice(8), k = 'kz-tabelle', b = document.createElement('button'), mal = () => { r.forEach(z => { z.hidden = !offen(k); }); b.textContent = offen(k) ? 'Weniger Zeilen zeigen' : `${r.length} weitere Zeilen zeigen`; b.setAttribute('aria-expanded', offen(k)); }; b.className = 'neben kuzt'; b.onclick = () => { if (offen(k)) S.dt = String(S.dt).split(',').filter(x => x !== k).join(','); else auf(k); mal(); }; tb.closest('.breit').after(b); mal(); }
  }
  /* ---------- Wer an eine Stelle springt, sieht sie auch ---------- */
  const zeig = e => { for (let d = e.closest && e.closest('details.kuz'); d; d = d.parentElement && d.parentElement.closest('details.kuz')) { d.open = true; auf(d.dataset.dt); } }, hin0 = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function (...x) { zeig(this); return hin0.apply(this, x); };
  { const alt = tafelR; tafelR = function (...x) { const o = alt(...x); try { tafel(); } catch (e) { console.warn('kurz', e); } return o; }; }
  /* Zuerst falten, dann aufmachen (menues.js, form): Offen gefaltet setzte der Browser den ganzen Inhalt zweimal ; die Legende hat 25 Abschnitte */
  { const alt = MEN.form; MEN.form = (f, art) => { alt(f, art); try { fensterT(1); } catch (e) { console.warn('kurz', e); } }; }
  { const alt = fenster; fenster = function (...x) { const o = alt(...x); try { fensterT(); } catch (e) { console.warn('kurz', e); } return o; }; }
  /* „Alles finden“ ohne ein Wort: Direkt öffnen steht da, Gebäude, Baustellen und Personen je eine Zeile. Wer schreibt, sieht alle Treffer */
  { const alt = suchen; suchen = function (w, ...x) { const o = alt(w, ...x), t = $('treffer'); if (t && an() && !String(w || '').trim()) nachTitel(t, 'h3.grp', 1, { ab: 100 }); return o; }; }
  { const alt = ACT.uebHin; if (alt) ACT.uebHin = (n, v, ...r) => { const e = $('ueb-' + (v || n)); if (e) { zeig(e); e.querySelectorAll(':scope>details.kuz').forEach(zeig); } return alt(n, v, ...r); }; }
  Q.addEventListener('change', () => { if (window.FERTIG) tafelR(); });
  return { an, st, zeig, neu: () => tafelR(), rot: C.rot };   // st.aus: für die Probe (abnahme/test-58), alles offen wie vorher
})();
window.KURZ = KURZ;
