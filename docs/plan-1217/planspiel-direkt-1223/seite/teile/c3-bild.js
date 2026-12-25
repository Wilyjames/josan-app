/* ---------- Der Takt: EINE Uhr für alles, was sich bewegt ----------
   TAKTE: f(dt, frei) → true, solange sich etwas bewegt (Erweiterungspunkt für die anderen Module).
   Läuft eine Tour, führt sie allein die Szene (tourTakt in teile/c5-tour.js): Die Figuren fahren dann mit derselben Zeit wie beim normalen Abspielen.
   Ist das Fenster verdeckt (anderer Tab), steht jede Uhr ; beim Zurückkommen geht es am selben Augenblick weiter (ZT wird neu gesetzt). */
const TAKTE = [];
/* „Jetzt“ läuft bis zur Gegenwart und bleibt dort stehen: Was noch nicht passiert ist, spielt nur, wer selbst einen späteren Schritt wählt. */
const laufEnde = () => { const f = F(); return (stufe() <= f.j ? f.j + 1 : f.s.length) * DAU - .01; };
let LAUF = 0, ZT = 0; const wecken = () => { if (!LAUF) { ZT = performance.now(); LAUF = requestAnimationFrame(bild); } };
function bild(n) {
  LAUF = 0; const dt = Math.max(0, Math.min(.25, (n - ZT) / 1000)); ZT = n;   /* nie rückwärts (die Zeit des Bildes kann knapp vor dem Wecken liegen) ; bis 4 Bilder je Sekunde läuft die Uhr mit der echten Zeit, damit 88 Sekunden auch auf einem langsamen Gerät 88 Sekunden sind */ let lebt = false; if (document.hidden || KARTE_B) return; /* die Karte wird gleich gezeichnet und weckt danach selbst */ const frei = !$('fenster').open;
  if (S.tour) { if (frei && tourTakt(dt)) lebt = true; }
  else if (S.bezug) { if (frei && BEZUG.takt(dt)) lebt = true; }
  else if (S.live && frei) { const L = S.live; if (!L.halt) { L.ph += dt * S.tempo; if (L.ph >= (L.takt || 2.8)) { if (L.i >= NF - 1) { S.live = null; kopf(); malen({ alles: true, oben: true }); toast(L.h5 ? 'Das waren die letzten 5 Stunden. Jetzt geht es live weiter.' : 'Die ' + WDG + ' ist zu Ende. Letzter Eintrag der Kopie: ' + LETZT_E.tag + ' ' + LETZT_E.z + ' Uhr.'); return; } L.i++; L.ph = 0; const e = FAKT[L.i], drin = S.haus && (e.nach === S.haus || 'bs.' + e.b === S.haus); malen({ innen: !!drin, tafel: !S.haus || drin }); return; } if (!S.haus) stellen(); lebt = true; } }
  else if (S.modus === 0 && S.spielt && !S.folgen && !S.haus && !S.einst && !S.auto && frei && hatFall()) { const v = stufe(), max = laufEnde(); S.t = Math.min(max, S.t + dt * S.tempo); if (S.t >= max) S.spielt = false; if (stufe() !== v) { malen({ innen: false }); return; } stellen(); takt(); lebt = true; }
  else if (S.modus === 0 && S.folgen && !S.haus && S.fz < FAHRT) { S.fz += dt; stellen(); lebt = true; }
  else if (S.modus === 1 && !S.haus && frei) { if (S.ph < FAHRT) { S.ph += dt * S.tempo * 1.6; stellen(); lebt = true; } else if (S.spielt && TAGWAHL.weiter() >= 0) { S.vf = TAGWAHL.weiter(); S.ph = 0; tagNach(); malen({ innen: false }); return; } else if (S.spielt) { S.spielt = false; takt(); } }
  else if (S.modus >= 2 && !S.haus && S.ph < FAHRT) { S.ph += dt; stellen(); lebt = true; if (S.szp && S.ph >= FAHRT) { const l = HALT.s[S.szen][1]; if (S.sz < l.length - 1) { S.sz++; S.ph = 0; malen({ innen: false }); return; } S.szp = 0; } }
  if (frei && kamTakt(dt)) lebt = true;
  for (const f of TAKTE) if (f(dt, frei)) lebt = true;
  if (lebt && !LAUF) LAUF = requestAnimationFrame(bild);   /* !LAUF: malen() hat unterwegs schon geweckt, dann läuft nur EIN Takt weiter */
}
const tagNach = () => { const i = TAGL.findIndex((q, k) => k === TAGL.length - 1 || TAGL[k + 1].i > S.vf); if (i !== S.tag) S.tag = i; };
