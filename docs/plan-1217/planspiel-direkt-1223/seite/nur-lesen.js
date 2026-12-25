/* ---------- Nur ansehen: Wer darf was im Planspiel? ----------
   Auftrag vom 23.12.2026, 14:53 (Vertrag: RECHTE-PLANSPIEL-1223.md): Jedes Profil des Büros liest das ganze Planspiel. Simulieren und übernehmen, einstellen, und das Tiefe (Soll, Abläufe, Schutzregler, Werte der Motoren, Stufen) sind eigene Rechte.
   Die App sagt es mit den Daten:  ZUSATZ.planspielRechte = { lesen, simulieren, einstellen, tief }  (wahr oder falsch, am Server gelesen)
   und bei jeder Änderung durch den Administrator mit der Nachricht  { von: 'josan-app', art: 'rechte', planspiel: { … } }  : Sie gilt sofort und vor dem Stand der Daten.
   Fehlt ein Feld: Administrator, Geschäftsführung und Einsatzleitung wie bisher ; jedes andere Konto nur lesen, bis die App ihre Marke setzt. Ohne angemeldetes Konto (Entwurf) bleibt alles offen.
   Es zählt das Konto, nicht die gewählte Ansicht. Ob wirklich etwas gespeichert wird, prüft immer der Server.
   NURLESEN.uebernehmen() · einstellen() · tief()  → true, wenn das Konto es NICHT darf ; satz = der Grund ; hinweis = derselbe Satz für die Tafel ; haelt(griff) = dieser Griff ist zu ; BEI = was nach einer Änderung neu zu malen ist */
const NURLESEN = (() => {
  const MARKE = { simulieren: 'josan-planspiel-geste-an', einstellen: 'josan-planspiel-einstellen-an' }, WER_BISHER = { simulieren: ['gf', 'ad', 'el'], einstellen: ['gf', 'ad', 'el'], tief: ['gf', 'ad'] }, BEI = []; let neu = null;
  const marke = k => { try { return !!k && sessionStorage.getItem(k) === '1'; } catch (e) { return false; } }, ich = () => (ZUSATZ.profil && ZUSATZ.profil.ich) || null, gemeldet = () => neu || ZUSATZ.planspielRechte || (ich() && ich().planspiel) || null;
  const zu = art => { const r = gemeldet(), i = ich(); if (r && typeof r[art] === 'boolean') return !r[art]; if (!i) return !!r; return !WER_BISHER[art].includes(i.k) && !marke(MARKE[art]); };
  const uebernehmen = () => zu('simulieren'), einstellen = () => zu('einstellen'), tief = () => zu('tief'),
    /* true: Dieses Konto plant nicht (Chef, 25.12.2026, 13:18: nur die Einsatzleitung und der Administrator). Die App sagt es mit planen: false ; fehlt das Feld, gilt es wie bisher. */ planen = () => (gemeldet() || {}).planen === false, satz = 'Nur ansehen. Freigeben kann der Administrator.';
  /* Die Knöpfe fehlen schon in der Tafel ; käme ein Aufruf trotzdem an (Tasten, Suche), tut er nichts und sagt den Grund (wer.js). */
  const TUER = { nehmen: uebernehmen, vorlMerk: uebernehmen, vorlWeg: uebernehmen, ja: uebernehmen, anSetz: uebernehmen, ketteAn: uebernehmen, wahlE: einstellen, dreh: einstellen, empNimm: einstellen, einstJa: einstellen, einstFertig: einstellen, eStd: einstellen, eStdAlle: einstellen, eDreh: einstellen, eWahl: einstellen, eAusf: einstellen, eJa: einstellen, eFertig: einstellen };
  const bild = () => [uebernehmen(), einstellen(), tief(), planen()].join();
  addEventListener('message', e => { const m = e.data; if (e.origin !== location.origin || e.source !== parent || !m || m.von !== 'josan-app' || m.art !== 'rechte' || !m.planspiel || typeof m.planspiel !== 'object') return;
    const vor = bild(); neu = Object.fromEntries(['lesen', 'simulieren', 'einstellen', 'tief', 'planen'].filter(k => typeof m.planspiel[k] === 'boolean').map(k => [k, m.planspiel[k]])); if (bild() === vor || !window.FERTIG) return;
    if ($('fenster').open && document.querySelector('#fenster :is([data-do="ja"],[data-do^="einApp"],[data-do="einstFertig"],[data-do="eFertig"])')) zuF(); tafelR(); BEI.forEach(f => { try { f(); } catch (x) { /* eine Ansicht darf die andere nicht aufhalten */ } }); toast('Der Administrator hat deine Rechte im Planspiel geändert.'); });
  return { uebernehmen, einstellen, tief, planen, satz, hinweis: `<p class="kleinp" data-nurlesen>${satz}</p>`, haelt: a => Object.hasOwn(TUER, a) && TUER[a](), BEI };
})();
