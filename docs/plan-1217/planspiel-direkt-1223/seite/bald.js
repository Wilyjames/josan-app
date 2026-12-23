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
