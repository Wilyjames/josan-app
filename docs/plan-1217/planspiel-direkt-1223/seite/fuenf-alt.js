/* ---------- « Letzte 5 Stunden » ohne den Zeitfilm (JUMEAU-1, 25.12.2026) ----------
   Solange zwilling:zeitfilm_1225 aus ist: Der Knopf neben der Zeit lässt die echten Einträge der letzten fünf Stunden noch einmal durch die Stadt laufen,
   mit der Wiedergabe, die es schon gibt (S.live). Danach steht die Stadt wieder im Jetzt. Mit dem Film macht das film-szene.js. */
BEW.push(() => {
  if (FILM.an) return; const zeit = i => RE.t0 + EVT[i][0] * 1000, erster = () => { if (!NE) return -1; const ab = Date.now() - 5 * 36e5; let i = NF; while (i > 0 && zeit(i - 1) >= ab) i--; return i < NF ? i : -1; };
  ACT.fuenfAlt = () => {
    if (S.live) return act('live'); if (!NE) return toast('Der Verlauf ist hier nicht zu lesen.'); const i = erster(); if (i < 0) return toast(`In den letzten 5 Stunden steht nichts Neues im Verlauf. Der letzte Eintrag: ${LETZT_E.tag} ${LETZT_E.z} Uhr.`);
    act('live'); if (!S.live) return; Object.assign(S.live, { i, von: i, h5: 1, takt: Math.max(1.2, Math.min(2.8, 84 / (NF - i))) }); kopf(); malen({ alles: true, oben: true });
  };
  let b = $('fuenfAlt'); if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'fuenfAlt'; b.dataset.do = 'fuenfAlt'; b.setAttribute('aria-label', 'Letzte 5 Stunden ansehen'); b.innerHTML = '<span>Letzte 5 Stunden</span><i aria-hidden="true">5 Std.</i>'; $('zeit').append(b); const alt = takt; takt = (...a) => { const r = alt(...a); b.hidden = !(S.modus === 0 && !S.bezug && !S.tour); b.classList.toggle('an', !!(S.live && S.live.h5)); return r; }; }
});
