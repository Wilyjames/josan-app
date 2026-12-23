/* ---------- Erste Öffnung: Die Stadt steht, der Rest ist unterwegs (BALD) ----------
   Die App liest beim ersten Öffnen in zwei Teilen (App: direkt/oeffnen.js). Nach dem ersten steht die Stadt mit dem Wochenplan. Fälle, Verlauf, Vorschläge und Vorschau kommen mit dem zweiten.
   Bis dahin sagt ein Reiter, der den Rest braucht, WAS gerade gelesen wird und was schon da ist: keine halbe Zahl, keine Rechnung ohne Fälle, nie „nichts zu entscheiden“.
   Kommt der zweite Teil, tauscht die Bühne die Seite und derselbe Reiter ist offen (teile/e1-direkt.js, frei: In diesem Zustand läuft keine Probe).
   Ist alles gelesen, tut diese Datei nichts. */
const BALDT = { 0: ['Die Fälle werden gerade gelesen', 'Fälle', 'Was gerade offen ist und was der Zwilling dafür vorschlägt.'], 1: ['Der Verlauf wird gerade gelesen', 'Verlauf', 'Was in den letzten Tagen passiert ist, Eintrag für Eintrag.'], 2: ['Die Vorschläge werden gerade gelesen', 'Vorschläge', 'Zu jedem Fall die Möglichkeiten zum Durchrechnen.'], 3: ['Die Vorschau wird gerade gelesen', 'Vorschau', 'Was in der nächsten Stunde, heute und in den nächsten Wochen kommt.'] };
/* Ein Reiter wartet: nur die Leitung und die Profile mit Fällen. Der Lohn zeigt seinen eigenen Satz. */
const baldAn = () => BALD && S.modus > 0 && !S.live && !S.tour && !S.bezug && !(typeof WOCHE !== 'undefined' && WOCHE.an());
const baldTafel = () => { const t = BALDT[S.modus], w = KLAR.woche(), n = w.reduce((s, q) => s + q.n, 0);
  return teil(chip('Wird gelesen', C.gelb) + `<h2>${t[0]}</h2><p>Gleich steht hier: ${t[2]}</p><p class="kleinp">Du musst nichts tun. Die Seite füllt sich von selbst, und du bleibst in diesem Reiter.</p><div class="baldz" role="status" aria-label="${t[0]}"><i></i><i></i><i></i></div>`)
    + teil(`<h3>Schon da</h3><p>Die Stadt mit ${zahl(AKTIV.length, 'Baustelle', 'Baustellen')} und ${zahl(MA.length, 'Person', 'Personen')}${n ? `, dazu der Wochenplan mit ${zahl(n, 'Schicht', 'Schichten')}` : ''}. Tippe ein Haus an, um hineinzusehen.</p>`, 'eng fuell') + `<div class="tun">${kn('modus:0', 'Zurück zu Jetzt', 'live')}</div>`; };
if (BALD) TAFEL.unshift([() => baldAn() && !S.haus && !S.einst && !S.auto, baldTafel]);
/* ---------- Der Rest kommt nicht (COORD4, 23.12.2026): Nach 40 Sekunden ist „wird gelesen“ nicht mehr wahr ----------
   Dann heißt es überall „nicht gelesen“, und unten in der Tafel steht ein Knopf zum neuen Lesen. Kommt der Rest doch noch, tauscht die Bühne die Seite wie immer (teile/e1-direkt.js fragt REST.wird, nicht BALD). */
const RESTFEHLT = () => !!REST.wird && !BALD, BALDGED = 40000;
if (REST.wird) {
  let uhr = 0; const RAUMT = new Map(), um = () => { baldWorte(); for (const h in HAUS) for (const r of HAUS[h].r) if (/^Wird (gerade )?gelesen\.$/.test(r[7] || '')) RAUMT.set(r, r[7]); for (const [r, t] of RAUMT) r[7] = BALD ? t : 'Nicht gelesen. Ob hier etwas liegt, ist deshalb nicht bekannt.'; if (window.FERTIG) { kopf(); malen({ alles: true }); if (typeof zband === 'function') zband(); } };
  const warte = () => { clearTimeout(uhr); uhr = setTimeout(() => { BALD = false; um(); }, +window.BALDGED || BALDGED); }; warte();
  BEW.push(() => { ACT.baldNeu = () => { let ging = false; try { if (typeof BUEHNE !== 'undefined' && BUEHNE) { BUEHNE.anApp({ art: 'lesen' }); ging = true; } } catch (e) { /* ohne App */ } if (!ging) return toast('Neu lesen geht nur in der App.'); BALD = true; um(); warte(); }; });
  const alt = tafelR; tafelR = function (...x) { const o = alt(...x); if (RESTFEHLT()) { const t = $('tafelR'), z = t.querySelector('.tun') || t.appendChild(Object.assign(document.createElement('div'), { className: 'tun' })); if (!z.querySelector('[data-do=baldNeu]')) z.insertAdjacentHTML('afterbegin', kn('baldNeu', 'Erneut lesen', 'live', z.querySelector('.haupt') ? 'neben' : '')); } return o; };
}
