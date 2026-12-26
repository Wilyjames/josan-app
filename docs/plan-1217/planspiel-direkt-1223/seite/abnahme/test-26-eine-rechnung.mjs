// Abnahme 26 · Eine Rechnung, überall dieselbe (Abnahme der vereinten Seite, 23.12.2026: E1, E2, E3)
//   PS_DIREKT=<ordner>/planspiel-fassung PS_APP_DATEN=<daten.json> node abnahme/test-26-eine-rechnung.mjs      1440×900 und 390×844
//   E1  Die Vorschau nennt für eine laufende Schicht dieselbe Ankunft wie die Simulation: Stand plus Fahrzeit, nie „ab jetzt“.
//   E2  „Machbarkeit“: Eine Baustelle, der ein nutzbares Fahrzeug fehlt, heißt nie „geht“. Die Stunden je Baustelle ergeben zusammen die offenen Stunden oben.
//   E3  Wer erst nach dem Ende einer Schicht ankäme, wird für sie nicht gefragt: kein Schritt, keine Fahrt, keine Kosten, in jedem Vorschlag, in „Vom Ziel zum Plan“ und in „Die Planempfehlung“.
//       Trägst du eine kürzere Fahrzeit ein, ist die Schicht wieder dabei.
// Ankunft und Kosten werden hier noch einmal gerechnet. In der Ausgabe steht kein Name und kein Betrag: nur Anzahl, Minuten, wahr oder falsch.
import { probe } from './lib.mjs';
const LANG = 420000;
/* im Fenster: die Regel, hier noch einmal geschrieben. ankunft = Stand + Fahrzeit (oder pünktlich) ; tot = jemand ist nötig, jede Fahrzeit ist da, und der Letzte kommt nach dem Ende */
const HELFER = () => {
  const J = ZUSATZ.kern.jetzt, min = (p, b) => { const a = AN.geld.min[p + '|' + b]; if (a != null) return a; const w = KOSTEN.strecke(p, b); return w.km == null || !AN.kmh ? null : Math.round(w.km / AN.kmh * 60); };
  const an = s => { const l = s.bes.filter(q => q.p >= 0).map(q => { const m = q.fahrt && q.fahrt.min != null && AN.geld.min[q.p + '|' + s.b] == null ? q.fahrt.min : min(q.p, s.b); return m == null ? null : Math.max(J + m, s.von - (m ? 0 : 0)); }); return !l.length ? undefined : l.includes(null) ? null : Math.max(...l); };
  const tot = s => { const a = an(s); return a != null && a >= s.bis; };
  const streif = k => { const e = document.querySelector('#tafelR [data-streifen]'); return e ? +e.dataset[k] : 0; };
  window.P26 = { an, tot, streif, von: w => { let fahrten = 0, bett = 0; const g = KOSTEN.bettRegel(); for (const s of w) for (const q of s.bes) { if (q.p < 0) continue; const k = KOSTEN.strecke(q.p, s.b).km, m = min(q.p, s.b); if ((k != null && k >= g.km) || (m != null && m >= g.min)) bett = 1; fahrten++; } return { fahrten, bett }; } };
};
await probe('test-26', process.argv[2], async (T) => {
  await T.js(() => modus(0)); await T.rechnet(LANG); await T.js(HELFER);
  const flach = t => String(t || '').replace(/\s+/g, ' '), rechne = async (d) => { await T.tu(d, 400); await T.rechnet(LANG); };

  /* ----- E3 · jeder gerechnete Fall ----- */
  const faelleL = await T.js(() => faelle().filter(f => GERECHNET(f.id)).map(f => f.id)); let tote = 0, bunt = []; const schlecht = [], doppelt = [];
  for (const id of faelleL) {
    await T.warte(`!!R.fall(${JSON.stringify(id)})`, LANG);
    const q = await T.js((id) => { const r = R.fall(id); if (!r || !r.gelesen) return null; const l = ALT(r), sig = o => o.x.wahl.map(s => s.id + ':' + s.bes.map(b => b.p).join('+') + ':' + (s.fz && s.fz.art !== 'bleibt' ? s.fz.f : '')).join(';');
      return { roh: r.opt.reduce((n, o) => n + o.wahl.filter(P26.tot).length, 0), l: l.map(o => { const umsonst = o.x.wahl.length > 0 && o.x.wahl.every(P26.tot), lebt = o.x.wahl.filter(s => !P26.tot(s)), v = P26.von(lebt), k = KOSTEN.von(o.x); return { umsonst, tot: o.x.wahl.filter(P26.tot).length, soll: v.fahrten, ist: k.fahrten, bett: v.bett, std: o.std, p: o.x.p.every(p => lebt.some(s => s.bes.some(b => b.p === p))) }; }), sig: l.map(sig) }; }, id);
    if (!q) continue; tote += q.roh; if (q.roh) bunt.push(id);
    q.l.forEach((o, i) => { if ((o.umsonst ? o.std > 0 : o.tot || !o.p) || (!o.bett && o.soll !== o.ist)) schlecht.push(`Fall ${faelleL.indexOf(id) + 1}, Vorschlag ${i + 1}: ${o.tot} zu spät, ${o.ist} statt ${o.soll} Fahrten`); }); if (new Set(q.sig).size !== q.sig.length) doppelt.push(faelleL.indexOf(id) + 1);
  }
  T.pruefe('E3 In den Daten gibt es Schichten, die der Ersatz nicht mehr erreicht (sonst prüft diese Probe nichts)', tote > 0, tote + ' Schritte in ' + bunt.length + ' Fällen');
  T.pruefe('E3 Kein Vorschlag enthält eine Schicht, die nicht mehr zu erreichen ist, und keine Fahrt dafür', !schlecht.length, schlecht.slice(0, 3).join(' | '));
  T.pruefe('E3 Kein Vorschlag steht zweimal da', !doppelt.length, doppelt.length + ' Fälle');

  /* ----- E3 · auf dem Schirm: Karte, Fenster des Ja, und zurück mit einer kürzeren Fahrzeit ----- */
  const id = await T.js((l) => l.find(i => { const r = R.fall(i); return ALT(r).some(o => o.x.wahl.length && !o.x.wahl.every(P26.tot)) && r.opt[0].wahl.some(P26.tot); }) || '', bunt);
  if (id) {
    await T.js((i) => { fallSetzen(i, null, false); }, id); await T.tu('modus:2'); await T.tu('sim:0'); await T.rechnet(LANG); await T.js(() => { S.opt = 0; malen({ alles: true }); }); await T.p.waitForTimeout(300);
    const zahlen = () => T.js(() => { const o = opts()[S.opt]; return { n: o.x.wahl.length, std: o.std, k: KOSTEN.von(o.x).fahrten, feld: !!document.querySelector('#tafelR [data-anf]') }; }), A = await zahlen(); let t = flach(await T.text('#tafelR'));
    T.pruefe('E3 Die Karte sagt weiter, wer zu spät käme, mit dem Feld für die eigene Fahrzeit', A.feld && /nach dem Ende/.test(t)); await T.bild('vorschlag');
    await T.tu('nehmen', 700); t = flach(await T.text('#fenster')); T.pruefe('E3 Das Fenster des Ja fragt niemanden für eine Schicht, die nicht mehr zu erreichen ist', !/(?:springt ein|einspringen)[^|]{0,40}nicht mehr zu erreichen/.test(t) && t.includes(A.n + (A.n === 1 ? ' Schicht' : ' Schichten')), A.n + ' Schichten'); await T.bild('fenster-ja'); await T.js(() => document.getElementById('fenster').close());
    const B = await T.js(() => { const z = document.querySelector('#tafelR [data-anf][data-mach="0"]') || document.querySelector('#tafelR [data-anf]'), i = z && z.querySelector('input'); if (!i) return false; i.value = 5; i.dispatchEvent(new Event('change', { bubbles: true })); return true; }); await T.p.waitForTimeout(500); await T.rechnet(LANG); const C = await zahlen();
    T.pruefe('E3 Mit 5 Minuten Fahrzeit ist die Schicht wieder dabei: ein Schritt und eine Fahrt mehr', B && C.n === A.n + 1 && C.k === A.k + 1 && C.std > A.std, `${A.n} → ${C.n} Schichten, ${A.k} → ${C.k} Fahrten`);
    await T.js(() => { AN.geldLeeren(); AN.geaendert(); }); await T.rechnet(LANG); const D = await zahlen(); T.pruefe('E3 Ohne die Angabe steht wieder der erste Stand da', D.n === A.n && D.k === A.k && D.std === A.std);
  }

  /* ----- E3 · Vom Ziel zum Plan, Die Planempfehlung ----- */
  await rechne('sim:1'); await T.warte(() => { const q = zielSchritte(); return !!q && (q.z.haelt || !!document.querySelector('#tafelR [data-streifen]')); }, LANG); const Z = await T.js(() => { const q = zielSchritte(); return { roh: q.z.s.filter(P26.tot).length, tot: q.n.filter(P26.tot).length, n: q.n.length, soll: P26.von(q.n.filter(s => !P26.tot(s))), ist: KOSTEN.von({ wahl: q.n }).fahrten, moeg: P26.streif('moeg'), mach: P26.streif('mach') }; });
  T.pruefe('E3 „Vom Ziel zum Plan“: kein Schritt und keine Fahrt für eine Schicht, die nicht mehr zu erreichen ist', Z.roh > 0 && !Z.tot && (Z.soll.bett || Z.soll.fahrten === Z.ist), `${Z.roh} im Rechenkern, ${Z.tot} im Vorschlag, ${Z.n} Schritte`); await T.bild('ziel');
  await rechne('sim:3'); await T.warte(() => { const w = R.woche(); return !!w && !!R.ziel('woche') && (!KOMB().length || !!document.querySelector('#tafelR [data-streifen]')); }, LANG); await T.p.waitForTimeout(400); const K = await T.js(() => ({ l: KOMB().map(k => ({ tot: k.x.wahl.filter(P26.tot).length, soll: P26.von(k.x.wahl.filter(s => !P26.tot(s))), ist: KOSTEN.von(k.x).fahrten })), moeg: P26.streif('moeg'), mach: P26.streif('mach') }));
  T.pruefe('E3 „Die Planempfehlung“: ebenso, in jedem Plan', K.l.length > 0 && K.l.every(k => !k.tot && (k.soll.bett || k.soll.fahrten === k.ist)), K.l.map(k => k.tot).join(' / ')); T.pruefe('E3 Beide Ansichten zählen dieselben Minuten', Z.moeg === K.moeg && Z.mach === K.mach, `${Z.moeg}/${K.moeg}, ${Z.mach}/${K.mach}`); await T.bild('plan');

  /* ----- E2 · Machbarkeit ----- */
  await rechne('sim:2'); await T.warte(() => !!document.querySelector('#tafelR [data-streifen]'), LANG); await T.p.waitForTimeout(400);
  const G = await T.js(() => { const T0 = STUNDEN.rechne(R.ziel('woche'), []), je = {}; for (const q of T0.l) je[q.bn] = (je[q.bn] || 0) + q.off; const h = [...document.querySelectorAll('#tafelR h3')].find(e => /Jede Baustelle der Woche/.test(e.textContent)), l = [], gr = h && h.closest('details.kuz') /* am Telefon in einer Gruppe (kurz.js) */; for (let e = gr ? gr.lastElementChild.querySelector('button') : h && h.nextElementSibling; e && e.tagName === 'BUTTON'; e = e.nextElementSibling) l.push({ bn: e.querySelector('b').textContent, wort: e.querySelector('strong').textContent, off: e.dataset.offen == null ? null : +e.dataset.offen }); return { je, l, off: T0.off, fahrzeug: T0.fahrzeug }; });
  const falsch = G.l.filter(q => (G.je[q.bn] > 0) === /^geht$/.test(q.wort)).length;
  T.pruefe('E2 Keine Baustelle mit offenen Stunden heißt „geht“, auch nicht, wenn nur das Fahrzeug fehlt', G.l.length > 0 && G.fahrzeug > 0 && !falsch, `${falsch} von ${G.l.length} falsch, ${G.fahrzeug} Min. ohne Fahrzeug`);
  T.pruefe('E2 Die Stunden der Baustellen ergeben zusammen die offenen Stunden oben', G.l.every(q => q.off != null) && G.l.reduce((n, q) => n + q.off, 0) === G.off, `${G.l.reduce((n, q) => n + (q.off || 0), 0)} von ${G.off} Min.`); await T.bild('geht-es-auf');

  /* ----- E1 · Vorschau, die nächste Stunde ----- */
  await rechne('modus:3'); await T.tu('hor:0', 400); await T.tu('vmehr', 500).catch(() => {}); await T.rechnet(LANG);
  const V = await T.js(() => { return [...document.querySelectorAll('#tafelR .zvk[data-fall][data-o]')].map(e => { const oi = +e.dataset.o, r = R.fall(e.dataset.fall); return { oi, w: r && r.gelesen ? r.opt.flatMap(o => o.wahl).find(s => s.o === oi) : null }; }).filter(z => z.w && z.w.bes.some(b => b.p >= 0) && z.w.von < ZUSATZ.kern.jetzt).map(z => ({ an: P26.an(z.w), bis: z.w.bis, uhr: P26.an(z.w) == null ? '' : KERN.berlinTeile(P26.an(z.w)).uhr, o: z.oi })); });
  const zeilen = await T.js(() => [...document.querySelectorAll('#tafelR .zvk[data-o]')].map(e => ({ o: +e.dataset.o, t: e.innerText.replace(/\s+/g, ' ') }))), oben = flach(await T.text('#tafelR')), jetzt = await T.js(() => KERN.berlinTeile(ZUSATZ.kern.jetzt).uhr);
  T.pruefe('E1 Es gibt laufende Schichten mit einem Ersatz (sonst prüft diese Probe nichts)', V.length > 0 && zeilen.length > 0, V.length + ' Zeilen');
  T.pruefe('E1 Jede Zeile nennt die Ankunft mit der Fahrzeit', V.every(v => { const z = zeilen.find(q => q.o === v.o); return z && (v.an == null ? /Fahrzeit (nicht gelesen|fehlt)/.test(z.t) : z.t.includes(v.uhr) && !/Fahrzeit (nicht gelesen|fehlt)/.test(z.t)); }), V.map(v => v.uhr || 'fehlt').join(', '));
  T.pruefe('E1 Nirgends steht, ein Ersatz beginne schon jetzt', !new RegExp(`Beginn (dann ab|erst um|dann um) ${jetzt}`).test(oben)); T.pruefe('E1 „So rechnet auch die Simulation“ steht nur da, wenn es stimmt', !/So rechnet auch die Simulation/.test(oben) || /plus (die )?Fahrzeit/.test(oben)); await T.bild('vorschau');
});
