/* ---------- RUHE, der Schalter (zwilling:ruhe_1224): Die App schickt ZUSATZ.ruhe === true mit jeder Lesung, auch mit der gemerkten. Ohne ihn bleibt die Seite genau, wie sie war ----------
   Diese Datei steht früh, weil schon Karte und Überblick fragen. Die ruhige Seite selbst: ruhe.js (Schreibtisch, JUMEAU-1) und ruhe-telefon.js (Telefon, MA-TELEFON). */
/* ---------- Die neun Motoren: Name und was er sagt (Chef, 25.12.2026, 0:34) ----------
   DIE EINE Liste. Band, Fenster, Tour, Verlauf und jeder Verweis lesen sie ; die Namen der App (REST.m) gelten hier nicht. Reihenfolge wie motor:0 bis motor:8. */
const MOTN = [
  ['Vom Ziel zum Plan', 'Du sagst, was besetzt sein soll. Der Zwilling sagt, wer dafür einspringen könnte und bis wann du entscheidest.', 'Ziel'],
  ['Machbarkeit', 'Prüft Person, Qualifikation, Ruhezeit, Fahrzeug, Unterkunft und Material für jede Schicht.', 'Machbarkeit'],
  ['Auswirkungen', 'Welche Vorgänge im Betrieb an einem Ereignis hängen und wer als Nächstes dran ist.', 'Wirkung'],
  ['Planempfehlung', 'Der beste Plan für alle offenen Schichten zusammen, mit Personen und Fahrzeugen.', 'Empfehlung'],
  ['Ausfallsicherheit', 'Was passiert, wenn eine Person, ein Fahrzeug oder eine Unterkunft ausfällt, und wo der Ersatz fehlt.', 'Absicherung'],
  ['Fristenvorschau', 'Was in der nächsten Stunde, heute und in den nächsten 7, 30 und 90 Tagen fällig wird.', 'Fristen'],
  ['Mehrkosten', 'Was die Planempfehlung zusätzlich kostet: Fahrten, Unterkunft und Fahrzeugwechsel.', 'Mehrkosten'],
  ['Erfahrungswerte', 'Was aus früheren Zusagen, Absagen und Entscheidungen in die Vorschläge einfließt.', 'Erfahrung'],
  ['Autopilot-Freigaben', 'Was der Zwilling selbst vorbereitet hat und auf dein Ja wartet.', 'Autopilot'],
];
/* Der Schalter zwilling:dossier_1225 (DOSSIER-SMART-1225.md): Die App schickt ZUSATZ.dossier1225 === true. DOS.fall() = der Fall, den die Person geöffnet hat, sonst null (der erste Fall der Liste ist keine Wahl). */
const DOS = (() => { const an = (typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.dossier1225) === true; if (an) document.documentElement.classList.add('dos'); let hand = null; return { an, setzen: id => { hand = id || null; }, fall: () => (an && hand && hand === S.fall && hatFall() ? S.fall : null),
  /* Das eine Dossier (dossier.js, LOTS-VILLE ; Vertrag: src/lib/zwilling/dossier1225.js) oder null ; aus: die abgewählten Dinge, tage: die Tage, die noch gewählt sind (null: alle) */
  dossier: () => { try { return an && typeof DOSSIER !== 'undefined' && DOSSIER.jetzt ? DOSSIER.jetzt() || null : null; } catch (e) { return null; } },
  tage: () => { const d = DOS.dossier(), l = d && Array.isArray(d.dinge) ? d.dinge : []; if (!l.some(x => x.gewaehlt === false) || l.some(x => !x.tag)) return null; return new Set(l.filter(x => x.gewaehlt !== false).map(x => x.tag)); } }; })();
/* Der Leitstand (ZWILLING-LEITSTAND-1226.md ; Schalter zwilling:leitstand_1226): Die App schickt ZUSATZ.leitstand1226 === true mit jeder Lesung. Ein Schalter für alle Teile ; <html> trägt dann die Klasse „leit“. Ohne ihn bleibt die Seite, wie sie war. */
const LEIT = { an: (typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.leitstand1226) === true }; if (LEIT.an) document.documentElement.classList.add('leit');
const LEITKN = f => (LEIT.an && typeof LEITK !== 'undefined' && LEITK.an ? f(LEITK) : false);   /* leitstand-karte.js, wenn sie da ist */
/* Die Leiste sagt ein kurzes Wort (Chef, 25.12.2026, ULTRA-PREMIUM-1225.md) ; der ganze Name und sein Satz stehen im Feld beim Zeigen und beim langen Druck. Ohne Schalter bleibt der ganze Name. */
const MOTW = i => MOTN[i][DOS.an ? 2 : 0];
['ziel', 'geht', 'folgen', 'plan', 'halt', 'kommt', 'kosten', 'gelernt', 'selbst'].forEach((id, i) => { const m = RE.m && RE.m[id]; if (m) { m.n = MOTW(i); m.macht = MOTN[i][1]; } });
const RUHE = (() => {
  const Z = typeof ZUSATZ !== 'undefined' && ZUSATZ ? ZUSATZ : {}, an = Z.ruhe === true, T = matchMedia('(max-width:950px)');
  if (an) document.documentElement.classList.add('ruhe');
  return { an, tel: () => an && T.matches, wort: MOTW,
    weg: () => false /* true = dieses Schild bleibt von Weitem weg */, karte: () => 1 /* so viel größer liegt die Stadt */, oben: () => 62 /* Platz der Zahlen am Telefon */ };
})();
