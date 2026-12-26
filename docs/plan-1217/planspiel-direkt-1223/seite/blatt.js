/* ---------- Die Tafel am Telefon: ein Blatt mit drei Höhen ----------
   zeile = Titel und Knopf · halb · gross. Der Finger zieht am Griff oder, solange das Blatt nicht groß ist, überall auf dem Blatt ; groß rollt der Inhalt, und ganz oben zieht der Finger es wieder herunter.
   S.bl = die Höhe (bleibt beim Tausch der Daten), S.blp = so viel verdeckt das Blatt unten auf der Karte (lageMass in teile/a3-karte.js). Stil: stil-zz4-telefon.css. */
const BLATT = (() => {
  const Q = matchMedia('(max-width:950px) and (min-height:521px)'), KL = matchMedia('(max-width:950px)'), s = $('seite'), r = $('rahmen'), NAV = () => $('modi').offsetHeight, HOCH = ['zeile', 'halb', 'gross'], SATZ = { zeile: 'Tafel öffnen', halb: 'Tafel ganz öffnen', gross: 'Tafel verkleinern' };
  s.insertAdjacentHTML('afterbegin', '<button id="griff" type="button"><span></span></button>'); const g = $('griff');
  const an = () => Q.matches, da = () => !S.voll || VOLL.offen(), platzN = () => ($('flaeche').clientHeight || innerHeight) - (S.voll ? NAV() + $('rahmen').querySelector('header').offsetHeight + ($('motoren') || { offsetHeight: 0 }).offsetHeight : 0);
  /* Der Platz hängt nur am Fenster, an der Leiste und am Kopf, nicht am Inhalt der Tafel. Gemerkt, bis sich davon etwas in der Größe ändert: Sonst setzt der Browser bei jedem Griff die ganze Seite einmal mehr */
  let P = {}; const platz = () => { const k = S.voll ? 1 : 0; return P[k] || (P[k] = platzN()); }, vergiss = () => { P = {}; RM = null; };
  const waechter = new ResizeObserver(() => { const k = S.voll ? 1 : 0, war = P[k]; P = {}; RM = null; if (war && war !== platz()) setze(); }); [$('flaeche'), $('modi'), $('rahmen').querySelector('header'), $('motoren')].forEach(e => e && waechter.observe(e));
  /* RUHE (ruhe-telefon.js): Satz · Fall · Alles. Der Stadt gehören mindestens 45 % des Bildschirms ; „Satz“ endet unter dem ersten Satz der Tafel, „Fall“ nach dem vollen Knopf, wenn er früher kommt. Gemessen wird nur bei neuem Inhalt oder neuem Fenster */
  let RM = null; const ruhig = () => { if (RM) return RM; const p = platz(), t = $('tafelR'), b0 = s.getBoundingClientRect().top - s.scrollTop, unter = e => (e && e.offsetHeight ? Math.round(e.getBoundingClientRect().bottom - b0) : 0), h = unter(t.querySelector('h2')), u = t.querySelector('.uebers .uebeins'), hoch = Math.round(p - innerHeight * .45); const k = (S.haus || S.smart) && [...t.querySelectorAll('.loes-e~.loes-haupt .loes-ja,.loes-e .loes-ja,.dk .loes .loes-ja,.dk .loes>.fertig,.loesk .loes-ja' + (S.haus ? '' : ',.smart .loes-ja'))].find(e => e.offsetHeight), L3 = !S.haus && t.querySelector('.uebers.ls .ls-k:last-of-type') /* Leitstand: bis unter die dritte Überschrift, höchstens 80 Punkte */, kn = k ? unter(k) + 16 : L3 ? unter(L3) + 6 : 0;   /* Eine Sache ist offen: Das Blatt wächst bis unter ihren vollen Knopf, höchstens 120 Punkte, auf der ganzen Stadt 40 (MA-TELEFON, 25.12.) */
    return (RM = { zeile: Math.min(hoch, Math.max(96, Math.min(h ? h + 14 : 148, 176))), halb: Math.max(200, u ? Math.min(hoch, unter(u) + 76) : Math.min(hoch + (S.haus ? 120 : L3 ? (t.querySelector('.ls-smart') ? 120 : 80) : 40), Math.max(hoch, kn))), gross: p - 8 }); };
  { let q = 0; new MutationObserver(() => { if (!q && (S.haus || S.smart) && RUHET.an() && an()) q = requestAnimationFrame(() => { q = 0; if (!Z) { RM = null; setze(); } }); }).observe($('tafelR'), { childList: true, subtree: true }); }
  const mass = st => { if (RUHET.an()) return ruhig()[st]; const p = platz(); return st === 'zeile' ? 52 + (s.querySelector('.tun>.haupt') ? 68 : 0) : st === 'gross' ? p - 8 : Math.round(Math.min(p - 200, Math.max(280, p * .46))); };
  /* Ein Tipp hat die Tafel neu gebaut: Die Höhe des Blatts wird im selben Bild gestellt, aber erst, wenn der Browser es ohnehin setzt. Mitten im Tipp gemessen, setzt er alles zweimal (am langsamen Telefon rund 30 ms) */
  let BALD = 0; const setzeBald = st => { if (st) S.bl = st; if (!TIPP || !window.FERTIG) return setze(); if (!BALD) BALD = requestAnimationFrame(() => { BALD = 0; if (Z) return; VOLL.still = 1; let neu = 0; try { setze(); } finally { neu = VOLL.still === 2; VOLL.still = 0; } if (neu) { karteBald(); wecken(); } }); };
  /* So hoch ist das Blatt: Nur drei Stellen brauchen die Zahl. Am Rahmen vererbt, rechnete der Browser für sie jedes Element der Seite neu (rund 2.000, am langsamen Telefon 45 ms) */
  const BLH = [$('zeit'), $('meldung'), $('innen')], hoeheAn = v => BLH.forEach(e => { if (v == null) e.style.removeProperty('--blh'); else e.style.setProperty('--blh', v); });
  let zuletzt = '';
  function setze(st, neu = true) {
    if (st) S.bl = st; if (!HOCH.includes(S.bl)) S.bl = 'halb'; const war = r.dataset.blatt || '';
    if (!an()) { if (war) { delete r.dataset.blatt; hoeheAn(null); s.style.height = ''; S.blp = 0; zuletzt = ''; } return; }
    const h = mass(S.bl), hk = Math.min(h, mass('halb')), p = (S.voll ? NAV() : 0) + (da() ? hk : 0), sig = [S.bl, h, p, S.voll].join();
    if (sig === zuletzt) return; zuletzt = sig; r.dataset.blatt = S.bl; s.style.height = h + 'px'; g.setAttribute('aria-label', SATZ[S.bl]); g.setAttribute('aria-expanded', String(S.bl !== 'zeile')); if (S.bl === 'zeile') s.scrollTop = 0;
    if (S.blp !== p || BLH[0].style.getPropertyValue('--blh') !== p + 'px') /* S kommt nach neuen Daten aus der alten Seite mit, der Stil nicht (JUMEAU-3, 25.12.) */ { S.blp = p; hoeheAn(p + 'px'); if (VOLL.still) VOLL.still = 2; else if (neu && window.FERTIG) { lage(); akteure(); if (S.haus) innen(); } }
  }
  /* Am Telefon liegen Ebenen und kurze Meldung über allem, sonst auf der Karte */
  const platzieren = () => { const z = KL.matches ? r : $('stadt'); ['ebenen', 'toast'].forEach(i => { const e = $(i); if (e.parentElement !== z) z.appendChild(e); }); const f = $('fassung'); if (f) (KL.matches ? s : document.body).appendChild(f); };
  /* ---------- Ziehen ---------- */
  let Z = null; const v0 = { t: 0, y: 0, v: 0 };
  s.addEventListener('pointerdown', e => { if (!an() || !e.isPrimary) return; const griff = !!e.target.closest('#griff'); if (!griff && (S.bl === 'gross' || e.pointerType === 'mouse' || e.target.closest('input,select,textarea'))) return; Z = { id: e.pointerId, x: e.clientX, y: e.clientY, h: s.offsetHeight, los: 0 }; v0.t = e.timeStamp; v0.y = e.clientY; v0.v = 0; });
  s.addEventListener('pointermove', e => { if (!Z || e.pointerId !== Z.id) return; if (!Z.los && TAGWAHL.imZug()) { Z = null; return; } const dy = Z.y - e.clientY, dx = Math.abs(e.clientX - Z.x); if (!Z.los) { if (Math.abs(dy) < 8 || Math.abs(dy) < dx) return; Z.los = 1; Z.y -= dy > 0 ? 8 : -8; s.setPointerCapture(e.pointerId); s.classList.add('zieht'); if (S.bl === 'zeile') r.dataset.blatt = 'halb'; }
    const dt = e.timeStamp - v0.t; if (dt > 12) { v0.v = (v0.y - e.clientY) / dt; v0.t = e.timeStamp; v0.y = e.clientY; } Z.z = Math.max(52, Math.min(mass('gross'), Z.h + Z.y - e.clientY)); s.style.height = Z.z + 'px'; });
  const ende = e => { if (!Z || e.pointerId !== Z.id) return; const q = Z; Z = null; if (!q.los) return; s.classList.remove('zieht'); void s.offsetHeight; KEINKL = 1; setTimeout(() => { KEINKL = 0; }, 60); const ruht = e.timeStamp - v0.t > 90, ziel = q.z + (ruht ? 0 : v0.v * 180); zuletzt = ''; 
    /* Wer deutlich zieht, kommt mindestens eine Höhe weiter ; wer weit oder schnell zieht, auch zwei */
    const nah = HOCH.reduce((a, b) => (Math.abs(mass(b) - ziel) < Math.abs(mass(a) - ziel) ? b : a)), k = HOCH.indexOf(S.bl), n = HOCH.indexOf(nah), d = q.z - q.h; setze(HOCH[d > 40 ? Math.min(2, Math.max(n, k + 1)) : d < -40 ? Math.max(0, Math.min(n, k - 1)) : n]); };
  s.addEventListener('pointerup', ende); s.addEventListener('pointercancel', ende);
  g.addEventListener('click', e => { e.stopPropagation(); setze(S.bl === 'halb' ? 'gross' : 'halb'); });
  /* RUHE: Der Griff ist schmal. Ein Tipp auf den Satz der Tafel macht das Blatt auch eine Höhe größer */
  $('tafelR').addEventListener('click', e => { if (RUHET.an() && an() && S.bl !== 'gross' && e.target.closest('h2,.uebeins') && !e.target.closest('button,a')) { e.stopPropagation(); setze(HOCH[HOCH.indexOf(S.bl) + 1]); } });
  g.addEventListener('keydown', e => { const k = HOCH.indexOf(S.bl), n = e.key === 'ArrowUp' ? k + 1 : e.key === 'ArrowDown' ? k - 1 : -1; if (HOCH[n]) { e.preventDefault(); e.stopPropagation(); setze(HOCH[n]); } });
  /* groß und ganz oben: nach unten gezogen wird es wieder halb */
  s.addEventListener('touchstart', e => { if (!an() || S.bl !== 'gross' || s.scrollTop > 0 || e.touches.length !== 1 || e.target.closest('#griff')) return; const z = e.target, x0 = e.touches[0].clientX, y0 = e.touches[0].clientY, los = () => { z.removeEventListener('touchmove', zieh); ['touchend', 'touchcancel'].forEach(n => z.removeEventListener(n, los)); };
    /* am berührten Teil selbst: Baut ein Ergebnis die Tafel währenddessen neu, kommt der Finger trotzdem an */
    const zieh = q => { const t = q.touches[0], dy = t.clientY - y0; if (s.scrollTop > 0) return los(); if (dy > 64 && dy > 1.5 * Math.abs(t.clientX - x0)) { los(); setze('halb'); } };
    z.addEventListener('touchmove', zieh, { passive: true }); ['touchend', 'touchcancel'].forEach(n => z.addEventListener(n, los)); }, { passive: true });
  /* ---------- Die Tafel hat neuen Inhalt ---------- */
  let ort = ''; const tafelAlt = tafelR; tafelR = function (...x) { const o = tafelAlt(...x); if (RUHE.nachTafel) RUHE.nachTafel(); RM = null; if (!an()) return o; const h = $('tafelR').querySelector('h2'); g.firstChild.textContent = h ? h.textContent : '';
    const neu = [S.haus, S.einst, S.auto, S.folgen, S.live ? 1 : 0, S.tour ? 1 : 0].join('|'), war = ort; ort = neu; if (!Z) setzeBald(war && war !== neu ? 'halb' : ''); return o; };   /* ein anderer Ort: halb, damit man die Stadt oder das Haus sieht */
  const um = () => { platzieren(); vergiss(); zuletzt = ''; setze(); }; Q.addEventListener('change', um); KL.addEventListener('change', um); addEventListener('resize', () => { vergiss(); setze(); });
  { const alt = kopf; kopf = function (...x) { const o = alt(...x); if (window.FERTIG && !BALD) setze(); return o; }; }
  um(); setTimeout(platzieren);   /* die Fassung kommt erst mit ende.js */ return { an, setze };
})();
/* ---------- Der Finger wird sofort beantwortet ----------
   :active kommt am Telefon erst nach rund 100 ms, ein kurzes Antippen sieht es nie. Darum leuchtet der Knopf selbst auf, sobald der Finger liegt, noch bevor das Neue entsteht.
   In der Tafel wartet er 45 ms: Wer rollt, soll nichts aufleuchten sehen. */
{
  let e = null, uhr = 0, x = 0, y = 0; const weg = () => { clearTimeout(uhr); if (e) e.classList.remove('druck'); e = null; };
  document.addEventListener('pointerdown', v => { weg(); if (v.pointerType !== 'touch') return; const z = v.target.closest && v.target.closest('button,a,summary,[role="button"],[data-do]'); if (!z || z.disabled) return; e = z; x = v.clientX; y = v.clientY; const an = () => z.classList.add('druck'); if (z.closest('#tafelR,dialog')) uhr = setTimeout(an, 45); else an(); }, { capture: true, passive: true });
  document.addEventListener('pointermove', v => { if (e && Math.hypot(v.clientX - x, v.clientY - y) > 8) weg(); }, { capture: true, passive: true });
  for (const n of ['pointercancel', 'scroll']) document.addEventListener(n, weg, { capture: true, passive: true });
  document.addEventListener('pointerup', () => { const da = e; setTimeout(() => { if (da === e) weg(); }, 180); }, { capture: true, passive: true });
}
