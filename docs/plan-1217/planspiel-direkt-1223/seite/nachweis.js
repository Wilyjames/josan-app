/* ---------- Motor 2: der Nachweis für die Disposition ----------
   Ein Blatt mit Zeitstempel: Umfang, Stand, Fassung, geprüfte Bedingungen, Annahmen, erwartete Bestätigungen, Gültigkeit, Verantwortung.
   Die Zeilen sind genau die Zeilen der Wochenrechnung: Die Disposition findet dieselben Schichten im Wochenplan wieder. Nichts wird gespeichert. */
const NACHWEIS = (() => {
  const BT = { gut: 'erfüllt', achtung: 'fehlt noch', rot: 'blockiert' }, z2 = n => String(n).padStart(2, '0');
  const zeile = (z, t, x = '') => `<div class="log oz" style="--t:${TC[z] || C.soft}"><i class="pkt" style="color:${TC[z] || C.soft}"></i><span><b>${t}</b>${x ? `<br><small>${x}</small>` : ''}</span></div>`;
  function daten() {
    const w = R.woche(); if (!w || !w.gelesen) return null;
    const d = w.lage.d, sicher = NEHMEN.sicherIds(), ang = w.gen.filter(q => !sicher.has(q[0])).reduce((n, q) => n + q[1], 0), t = new Date(), jetzt = ZUSATZ.kern.jetzt;
    const offene = w.woche.filter(z => z.off > 0).sort((a, b) => a.von - b.von), naechste = offene.find(z => z.von > jetzt), warten = AN.genommen.flatMap(g => (g.verfallen ? [] : g.per.filter(q => q.stand === 'wartet').map(q => ({ g, q }))));
    const annahmen = [...['ab', 'aus', 'fz'].flatMap(a => Object.keys(AN[a]).map(i => AN.text(a, +i))), ...AN.genommen.map(g => g.kurz + ' übernommen (' + g.kurzwort() + ')')];
    return { w, d, ang, offene, naechste, warten, annahmen, ts: z2(t.getDate()) + '.' + z2(t.getMonth() + 1) + '.' + t.getFullYear() + ', ' + z2(t.getHours()) + ':' + z2(t.getMinutes()) + ':' + z2(t.getSeconds()),
      kopf: [['Erstellt', null], ['Umfang', 'Woche ' + ZUSATZ.kern.wk.replace(/^(\d\d\.\d\d)-(\d\d\.\d\d)\.(\d\d)$/, '$1. bis $2.20$3') + ': ' + zahl(d.n, 'Schicht', 'Schichten') + ' auf ' + zahl(w.bau.length, 'Baustelle', 'Baustellen') + ', ' + stdM(d.gef)], ['Stand des Wochenplans', 'Kopie von ' + AN.stand + ' Uhr'],
        ['Fassung der Probe', AN.nr + (annahmen.length ? ' · mit ' + zahl(annahmen.length, 'Annahme', 'Annahmen') : ' · ohne Annahmen: Das ist der Ausgangsplan')],
        ['Suche', (w.suche.voll ? 'vollständig' : 'begrenzt: Es kann einen besseren Plan geben') + ' · ' + w.suche.knoten.toLocaleString('de-DE') + ' Kombinationen geprüft'],
        ['Gültig', 'bis zur nächsten Änderung des Wochenplans, längstens bis ' + (naechste ? uhrM(naechste.von) + ' Uhr (Beginn der nächsten offenen Schicht)' : 'Sonntag, 24:00 Uhr')], ['Verantwortlich', 'Einsatzleitung']] };
  }
  function zeig() {
    const D = daten(); if (!D) return fenster('Nachweis für die Disposition', `<p>Die Woche wird noch gerechnet. Öffne den Nachweis gleich noch einmal.</p><div class="paar" style="margin-top:14px">${kn('zu', 'Schließen', 'check')}</div>`);
    const { w, d, ang, offene, warten, annahmen } = D; D.kopf[0][1] = D.ts + ' Uhr von ' + (PN[S.profil] || 'Profil');
    fenster('Nachweis für die Disposition', `<p><b>Machbarkeit der ganzen Woche, zusammen gerechnet</b></p><dl class="nw">${D.kopf.map(q => `<dt>${q[0]}</dt><dd>${q[1]}</dd>`).join('')}</dl>
      <div class="kz4 drei"><div class="kz" style="--t:${C.mint}"><b>${stdM(d.ged - ang)}</b><small>gedeckt</small></div><div class="kz" style="--t:${d.off ? C.gelb : C.mint}"><b>${stdM(d.off)}</b><small>offen in ${zahl(d.no, 'Schicht', 'Schichten')}</small></div><div class="kz" style="--t:${ang ? C.gelb : C.ink}"><b>${stdM(ang)}</b><small>übernommen, noch nicht sicher</small></div></div>
      <h3 class="grp">Geprüfte Bedingungen</h3>${w.bed.map(q => zeile(q.d === 'gut' ? 'ok' : q.d === 'rot' ? 'x' : q.d ? 'w' : 'b', q.label, (q.d ? BT[q.d] : 'nicht gelesen') + (q.min ? ' · ' + stdM(q.min) : '') + (q.saetze && q.saetze[0] ? ' · ' + q.saetze[0] : ''))).join('')}
      <p class="kleinp">Zusammen geprüft: Jede Person und jedes Fahrzeug zählt in der ganzen Woche nur einmal. ${w.ng.length ? 'Nicht gelesen: ' + w.ng.join(', ') + '.' : ''} ${d.zub ? stdM(d.zub) + ' der gedeckten Stunden nennt der Rechenkern „noch zu bestätigen“: Eine Bedingung (Fahrzeug, Fahrt, Material oder Unterkunft) ist dort nicht bestätigt oder nicht gelesen.' : ''}</p>
      <h3 class="grp">Annahmen</h3>${annahmen.length ? annahmen.map(t => zeile('w', t, 'gilt in dieser Rechnung')).join('') : '<p class="kleinp">Keine. Gerechnet ist der Wochenplan, wie er in der Kopie steht.</p>'}
      <h3 class="grp">Erwartete Bestätigungen</h3>${warten.length ? warten.map(x => zeile('w', x.q.p >= 0 ? NM(x.q.p) : x.q.rolle || 'Stelle', 'Antwort nötig bis ' + (x.q.bis <= ZUSATZ.kern.jetzt ? 'sofort' : uhrM(x.q.bis)) + ' · ' + x.g.kurz)).join('') : '<p class="kleinp">Keine Anfrage wartet.</p>'}
      <h3 class="grp">Jede Baustelle</h3><table class="tab"><thead><tr><th>Baustelle</th><th>Schichten</th><th>Stunden</th><th>offen</th></tr></thead><tbody>${w.bau.map(q => `<tr><td>${q.b >= 0 ? `<button data-ort="bs.${q.b}">${q.bn}</button>` : q.bn}</td><td>${q.n}</td><td>${stdM(q.min)}</td><td style="color:${q.off ? C.gelb : C.mint}">${q.off ? stdM(q.off) : 'geht'}</td></tr>`).join('')}</tbody></table>
      <h3 class="grp">Offene Schichten (${offene.length})</h3>${offene.slice(0, 16).map(z => zeile('x', z.bn + ' · ' + zeitW(z.von, z.bis), stdM(z.off) + ' offen' + (z.gr.length ? ' · ' + z.gr.slice(0, 2).join(' · ') : ''))).join('') || '<p class="kleinp">Keine Schicht ist offen.</p>'}${offene.length > 16 ? `<p class="kleinp">und ${offene.length - 16} weitere</p>` : ''}
      <p class="hinw">${ico('info')}Dieser Nachweis gilt nur für den genannten Stand. Ändert sich der Wochenplan, wird neu gerechnet. Nichts wird gespeichert oder verschickt.</p><div class="paar" style="margin-top:14px">${kn('nachweisKopie', 'Als Text kopieren', 'memo', 'neben')}${kn('zu', 'Schließen', 'check')}</div>`);
  }
  function text() {
    const D = daten(); if (!D) return ''; const { w, d, ang, offene, warten, annahmen } = D; D.kopf[0][1] = D.ts + ' Uhr von ' + (PN[S.profil] || 'Profil');
    return ['Nachweis für die Disposition: Machbarkeit der ganzen Woche', ...D.kopf.map(q => q[0] + ': ' + q[1]), 'Gedeckt: ' + stdM(d.ged - ang) + ' · offen: ' + stdM(d.off) + ' in ' + zahl(d.no, 'Schicht', 'Schichten') + ' · übernommen, noch nicht sicher: ' + stdM(ang), '', 'Geprüfte Bedingungen:', ...w.bed.map(q => '- ' + q.label + ': ' + (q.d ? BT[q.d] : 'nicht gelesen')), '', 'Annahmen: ' + (annahmen.join('; ') || 'keine'), 'Erwartete Bestätigungen: ' + (warten.map(x => (x.q.p >= 0 ? NM(x.q.p) : 'Stelle') + ' bis ' + (x.q.bis <= ZUSATZ.kern.jetzt ? 'sofort' : uhrM(x.q.bis))).join('; ') || 'keine'), '', 'Baustellen:', ...w.bau.map(q => '- ' + q.bn + ': ' + q.n + ' Schichten, ' + stdM(q.min) + ', ' + (q.off ? stdM(q.off) + ' offen' : 'geht')), '', 'Offene Schichten:', ...offene.map(z => '- ' + z.bn + ', ' + zeitW(z.von, z.bis) + ': ' + stdM(z.off) + ' offen' + (z.gr.length ? ' (' + z.gr.slice(0, 2).join('; ') + ')' : ''))].join('\n');
  }
  function kopie() { const t = text(), fertig = ok => toast(ok ? 'Der Nachweis liegt als Text in der Zwischenablage.' : 'Kopieren ist in diesem Browser gesperrt. Der Nachweis steht im Fenster.'); try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(() => fertig(1), () => fertig(0)); } catch (x) { /* weiter unten */ } fertig(0); }
  ACT.dispoNachweis = zeig; ACT.nachweisKopie = kopie;
  return { zeig, text, daten };
})();
