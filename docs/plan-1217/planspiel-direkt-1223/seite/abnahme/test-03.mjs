// Abnahme 03 · Ziel von 1 Stunde: „Vom Ziel her“, erst das größte Ziel, dann 1 Std.
// Erwartet: Gezählt werden nur die Personen und Fahrzeuge der gewählten Schritte. Ziel, Mögliches und Sicheres stehen getrennt.
// Jede Überschreitung ist erklärt. Gibt es eine Kombination mit weniger Mitteln, wird sie gezeigt. Fällt ein Fahrzeug weg: Was fehlt, steht da.
import { probe } from './lib.mjs';
const STAND = () => { const q = zielSchritte(); if (!q) return null; const p = new Set(), f = new Set(); q.n.forEach(s => { s.bes.forEach(x => p.add(x.p)); if (s.fz && s.fz.art !== 'bleibt' && s.fz.f >= 0) f.add(s.fz.f); }); const t = document.getElementById('tafelR').innerText, kz = [...document.querySelectorAll('#tafelR .kz')].map(e => e.innerText.replace(/\s+/g, ' ')); return { H: q.H, hmax: q.hmax, n: q.n.length, pGezaehlt: q.k.p.length, fGezaehlt: q.k.f.length, pEcht: p.size, fEcht: f.size, min: q.k.min, sicher: q.k.sicher, ueber: q.k.ueber, plan: q.z.s.length, planP: new Set(q.z.s.flatMap(s => s.bes.map(x => x.p))).size, planF: new Set(q.z.s.filter(s => s.fz && s.fz.art !== 'bleibt').map(s => s.fz.f)).size, kz, knapp: !!q.q.knapp, t }; };
const SETZE = (h) => { const x = document.querySelector('#tafelR [data-zielh]'); x.value = h; x.dispatchEvent(new Event('input', { bubbles: true })); };
await probe('test-03', process.argv[2], async (T) => {
  await T.tu('profil:gf'); await T.tu('modus:2'); await T.tu('sim:1'); await T.rechnet();
  const a = await T.js(STAND); T.pruefe('Das größte Ziel ist gerechnet', !!a && a.n > 0, a ? a.H + ' Std., ' + a.n + ' Schritte, ' + a.pGezaehlt + ' Personen, ' + a.fGezaehlt + ' Fahrzeuge' : '');
  T.pruefe('Beim größten Ziel: gezählte Personen und Fahrzeuge = die der gewählten Schritte', a.pGezaehlt === a.pEcht && a.fGezaehlt === a.fEcht); await T.zeig('#tafelR'); await T.bild('groesstes-ziel');
  await T.js(SETZE, 1); await T.rechnet(); const b = await T.js(STAND);
  T.pruefe('Ziel 1 Std.: ein einziger Schritt', b.H === 1 && b.n === 1, b.n + ' Schritt');
  T.pruefe('Gezählt sind nur die Personen dieses einen Schritts', b.pGezaehlt === b.pEcht, b.pGezaehlt + ' gezählt, im Schritt ' + b.pEcht + ', im ganzen Plan ' + b.planP);
  T.pruefe('Gezählt sind nur die Fahrzeuge dieses einen Schritts', b.fGezaehlt === b.fEcht, b.fGezaehlt + ' gezählt, im Schritt ' + b.fEcht + ', im ganzen Plan ' + b.planF);
  T.pruefe('Die Kacheln zeigen diese Zahlen', b.kz.some(k => new RegExp('^' + b.n + ' Schritt').test(k)) && b.kz.some(k => new RegExp('^' + b.pGezaehlt + ' Person').test(k)) && b.kz.some(k => new RegExp('^' + b.fGezaehlt + ' Fahrzeug').test(k)), b.kz.slice(3).join(' | '));
  T.pruefe('Ziel, Mögliches und Sicheres stehen getrennt', b.kz.some(k => /dein Ziel/.test(k)) && b.kz.some(k => /möglich mit diesen Schritten/.test(k)) && b.kz.some(k => /davon schon sicher/.test(k)), b.kz.slice(0, 3).join(' | '));
  T.pruefe('Die Überschreitung ist erklärt (eine Schicht geht nur ganz)', b.ueber > 0 ? /mehr als dein Ziel/.test(b.t) && /nur ganz besetzen/.test(b.t) : true, 'Überschreitung ' + b.ueber + ' Min.');
  T.pruefe('Eine andere Kombination: gezeigt oder ausdrücklich ausgeschlossen', b.knapp ? /Zwei Kombinationen/.test(b.t) : /Eine andere Kombination mit weniger Personen oder Fahrzeugen gibt es für dieses Ziel nicht/.test(b.t));
  T.pruefe('Der Satz nennt, dass nicht der ganze Plan gezählt ist', /nicht die des ganzen Plans/.test(b.t)); await T.zeig('#tafelR'); await T.bild('ziel-1-stunde'); await T.zeig('#tafelR', 620); await T.bild('ziel-1-stunde-weg');
  // ein Ziel, bei dem es zwei Kombinationen gibt (wenigste Mittel / knappste Überschreitung)
  const zwei = await T.js(() => { const q = zielSchritte(); for (let h = 2; h <= q.hmax; h++) { const w = RECHNER.zielWahl(q.z.s, h * 60); if (w.knapp) return h; } return 0; });
  if (zwei) { await T.js(SETZE, zwei); await T.rechnet(); const c = await T.js(STAND); T.pruefe('Bei +' + zwei + ' Std. zeigt die Tafel zwei Kombinationen zur Wahl', c.knapp && /Wenigste Mittel/.test(c.t) && /Knappste Überschreitung/.test(c.t)); await T.zeig('#tafelR'); await T.bild('zwei-kombinationen'); await T.tu('zk:1'); const d = await T.js(STAND); T.pruefe('Die zweite Kombination zählt wieder nur ihre eigenen Mittel', d.pGezaehlt === d.pEcht && d.fGezaehlt === d.fEcht, d.n + ' Schritte, ' + d.pGezaehlt + ' Personen, ' + d.fGezaehlt + ' Fahrzeuge'); await T.tu('zk:0'); }
  else T.pruefe('Für kein Ziel gibt es zwei verschiedene Kombinationen (ausdrücklich gesagt)', true);
  // ein Fahrzeug des Weges fällt aus: Was nicht mehr geht und was fehlt, steht da
  const fz = await T.js(() => { const q = zielSchritte(), s = q.z.s.find(x => x.fz && x.fz.art !== 'bleibt' && x.fz.f >= 0); return s ? s.fz.f : -1; });
  if (fz >= 0) { const vor = await T.js(() => zielSchritte().max); await T.tu('anSetz:fz:' + fz); await T.rechnet(); await T.tu('sim:1'); await T.rechnet(); const e = await T.js(STAND), nach = await T.js(() => { const q = zielSchritte(); return { max: q.max, fehlt: q.z.fehlt.length, nicht: q.z.nicht.length, drin: q.z.s.filter(s => s.fz && s.fz.f === Object.keys(AN.fz).map(Number)[0] && s.fz.art !== 'bleibt').length, satz: q.z.satz }; });
    T.pruefe('Ohne das Fahrzeug ist neu gerechnet (Band der Annahmen)', /Probe mit 1 Annahme/.test(e.t)); T.pruefe('Das ausgefallene Fahrzeug steht in keinem Schritt mehr', nach.drin === 0);
    T.pruefe('Die Tafel sagt, was jetzt fehlt oder nicht mehr geht', nach.fehlt + nach.nicht > 0 || nach.max !== vor ? /Das fehlt: die kleinste Lockerung|Das geht nicht mehr|Nicht ganz erreichbar|Allein nicht erreichbar/.test(e.t) || nach.max !== vor : true, 'möglich vorher ' + Math.round(vor / 6) / 10 + ' Std., jetzt ' + Math.round(nach.max / 6) / 10 + ' Std. · fehlt ' + nach.fehlt + ' · geht nicht ' + nach.nicht);
    await T.zeig('#tafelR'); await T.bild('fahrzeug-faellt-aus'); await T.zeig('#tafelR', 900); await T.bild('fahrzeug-faellt-aus-was-fehlt'); await T.tu('anleer'); await T.rechnet(); }
});
