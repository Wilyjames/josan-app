/* ---------- AUFBAU: Wer trägt was, was gehört wozu, was ist verbunden (Rezept vom 22.12., Zeilen 2B.3, 8.2, 9.1, 9.5, 9.6, 13.4; C2-SPERRE) ----------
   Vier Blätter in einem Fenster: die Last jedes Profils, die 17 Funktionen von heute, die neun Bereiche, die sieben Verbindungen des Zwillings.
   Quellen: RE.pr.l[p].la = [eigene, für alle, heute, übernommen, abgegeben, geht an, bis, [von], Stand] (die letzten sechs seit h97b, sonst aus der Differenz) ; RE.pr.fu (Funktionen) ; RE.pr.l[p].an (Fenster) ; HAUS „mod.“ (Arbeitsgebiete) ;
   ZUSATZ.einst.key.anschluss = [[Schalter, Wert | null]] (nur Geschäftsführung und Administrator). Was fehlt, heißt „nicht gelesen“. */
const AUFBAU = (() => {
  const L = x => (Array.isArray(x) ? x : []), tsd = n => n.toLocaleString('de-DE'), E = t => String(t == null ? '' : t).replace(/&amp;/g, '&').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const P = c => ((RE.pr || {}).l || {})[c] || null, NG = 'nicht gelesen', st = { tab: 0, p: '', b: -1 };
  /* ---------- 1. Last ---------- */
  function last(c) {
    const p = P(c), q = p && p.la; if (!q || q[2] == null) return null; const eigen = q[0], alle = q[1], heute = q[2], dif = heute - eigen - alle;
    return { c, n: PN[c], eigen, alle, heute, ueber: q[3] != null ? q[3] : Math.max(0, dif), ab: q[4] != null ? q[4] : Math.max(0, -dif), an: q[5] || '', bis: q[6] || '', von: L(q[7]), fehlt: q[8] ? q[8] !== 'da' && q[8] !== 'unbekannt' : heute === 0 && eigen > 0, offen: p.dr ? p.dr.g : null, vt: (/^Vertretung: (.+)$/.exec(p.vt || '') || [])[1] || '' };
  }
  const alleLast = () => Object.keys((RE.pr || {}).l || {}).map(last).filter(Boolean).sort((a, b) => b.heute - a.heute || (a.n < b.n ? -1 : 1));
  const stand = x => (x.fehlt ? `Nicht da${x.bis ? ' bis ' + E(x.bis) : ''}. ${x.an ? `Die Aufgaben sind bei ${PN[x.an]}.` : 'Niemand vertritt.'}` : x.ueber ? `${tsd(x.ueber)} davon übernommen${x.von.length ? ' von ' + x.von.map(c => PN[c]).join(', ') : ''}.` : '');
  /** Fehlt dieses Profil: wie viele Zeilen gehen wohin. Genau nur mit dem Katalog (Geschäftsführung, Administrator) */
  function wechsel(c) {
    const x = last(c), zu = x && Object.keys(PN).find(k => PN[k] === x.vt); if (!x) return null; const K = EMPF.da().filter(z => z.art === 2 && z.w.some(q => q[0] === c)); if (!zu) return { x, zu: '' };
    return { x, zu, n: K.length || x.eigen, schon: K.length ? K.filter(z => z.w.some(q => q[0] === zu || q[0] === 'alle')).length : null };
  }
  function lastT() {
    const l = alleLast(); if (!l.length) return `<p>Die Last der Profile ist ${NG}.</p>`; const mx = Math.max(...l.map(x => x.heute), 1), W = st.p ? wechsel(st.p) : null;
    if (W) {
      const x = W.x, t = !W.zu ? '<p>Für dieses Profil ist keine Vertretung festgelegt. Fehlt es, bleiben seine Aufgaben liegen.</p>' : `<p><b>${tsd(W.n)} Aufgaben gehen an ${PN[W.zu]}.</b>${W.schon == null ? '' : ` ${tsd(W.schon)} davon hat ${PN[W.zu]} schon, ${tsd(W.n - W.schon)} kommen neu dazu.`}</p><p>Kommt der Träger zurück, gehen dieselben Aufgaben am selben Tag zurück.</p>`;
      return `<button class="mini" data-do="aufP:">${ico('back')}Alle Profile</button><h3 class="emh">Wenn ${x.n} fehlt</h3>${x.fehlt ? `<p class="hinw">${ico('warn')}<span>Das ist heute so. ${stand(x)}</span></p>` : ''}${t}<div class="aufz"><div><small>Eigene Aufgaben</small><b>${tsd(x.eigen)}</b></div><div><small>Für alle Profile</small><b>${tsd(x.alle)}</b></div><div><small>Heute zusammen</small><b>${tsd(x.heute)}</b></div><div><small>Offen in der Liste</small><b>${x.offen == null ? NG : tsd(x.offen)}</b></div></div><div class="dinge ohne"><button data-do="aufProf:${st.p}">${ico('user')}<b class="gtext">Die Stadt mit diesen Augen ansehen</b></button></div>`;
    }
    return `<p>So viele Aufgaben und Meldungen der App gehen an jedes Profil. ${tsd(l[0].alle)} davon bekommen alle. Tippe eines an: Du siehst, wohin seine Aufgaben gehen, wenn es fehlt.</p>${l.map(x => `<button class="aufl" data-do="aufP:${x.c}" style="--p:${Math.round(x.heute / mx * 100)}%;--t:${x.fehlt ? C.rot : x.ueber ? C.gelb : C.blau}"><span><b>${x.n}</b><small>${x.offen == null ? 'Offen: ' + NG : tsd(x.offen) + ' offen'}${stand(x) ? '. ' + stand(x) : ''}</small></span><strong>${tsd(x.heute)}</strong><i></i></button>`).join('')}<p class="kleinp">Woher: Katalog der App und Liste jedes Profils, Stand ${UM} Uhr. Mitarbeiter und Sakra haben keine eigene Liste.</p>`;
  }
  /* ---------- 2. Funktionen ---------- */
  const FZ = { 'Träger ist da': 'ok', 'Vertretung trägt heute': 'w', 'Heute trägt niemand': 'x', 'Zwei Träger gleichzeitig': 'x' };
  function funkT() {
    const f = L((RE.pr || {}).fu); if (!f.length) return `<p>Der Vertretungsplan ist ${NG}.</p>`; const ord = { x: 0, w: 1, s: 2, ok: 3 }, l = f.map(q => [q, FZ[q[4]] || 's']).sort((a, b) => ord[a[1]] - ord[b[1]]);
    return `<p>${E((RE.pr || {}).fs) || zahl(f.length, 'Funktion', 'Funktionen')}</p>${l.map(([q, z]) => `<button class="fadl" ${PN[q[1]] && O[oid(q[1])] ? `data-ort="${q[1]}"` : 'disabled'} style="--t:${TC[z] || C.soft}"><i class="pkt"></i><span><b>${E(q[0])}</b><small>${E(q[4])}${q[6] ? `, Träger zurück: ${E(q[6]).replace(/^bis /, 'nach dem ')}` : ''}. ${q[3] ? zahl(q[3], 'Vertretung', 'Vertretungen') + ' festgelegt' : 'Keine Vertretung festgelegt'}${q[5] ? `. Nächste Lücke: ${E(q[5])}` : ''}</small></span><small class="fadr">${PN[q[1]] || 'ohne Profil'}</small></button>`).join('')}<p class="kleinp">Woher: Vertretungsplan der App, Stand ${UM} Uhr. Fehlt der Träger, trägt seine Vertretung. Ist er zurück, trägt er wieder selbst.</p>`;
  }
  /* ---------- 3. Neun Bereiche (Konzept, Kapitel 9): Arbeitsgebiete aus der Stadt, Fenster aus den Menüs der Profile ---------- */
  const BER = [
    ['Planung', ['einsatzsteuerung', 'bestaetigung', 'abwesenheit', 'antraege', 'notation'], ['Bestätigungen', 'Abwesenheiten', 'Anträge', 'Notation & Stellungnahme', 'Baustellen-Postfach']],
    ['Mitarbeiter und Baustelle', ['durchfuehrung', 'zeitbefund', 'zeitMeldung', 'bautagebuch', 'anforderungen', 'arbeitsunfall', 'ma_heute', 'ma_einreichen', 'ma_profil', 'ma_kraftstoff', 'ma_fahrgemeinschaft', 'ma_lesen'], ['Durchführung']],
    ['Abläufe und Koordination', ['ablaeufe', 'ketten', 'koordination', 'aufgaben', 'tagesbericht'], ['Koordination', 'Alle Aufgaben', 'Meine Aufgaben', 'Ziele', 'Überwachung']],
    ['Leistungsnachweise und Projekte', ['ln', 'postfach', 'projekte', 'projektierung', 'anschlaege'], ['Leistungsnachweise', 'Projekte & Nachträge']],
    ['Geld', ['zuordnung', 'kosten', 'wirtschaft', 'defizit', 'monat', 'quartal', 'bilanz', 'lohn', 'abschluss'], ['Zahlen-Cockpit', 'Berichte', 'Monat & Statistik', 'Kosten & Erlöse', 'Rentabilität je Baustelle', 'Kosten-Zuordnung', 'Kostenmodell', 'Wirtschaft', 'Kosten', 'Lohn (automatisch)', 'Lohnabrechnungen', 'Lohn-Monat', 'Stundenlöhne']],
    ['Ressourcen', ['fuhrpark', 'fahrgemeinschaft', 'kraftstoff', 'material', 'unterkunft'], ['Fahrgemeinschaft', 'Unterkunft', 'Kraftstoff', 'Material', 'Material-QR', 'Fahrzeugliste', 'Auto ↔ Mitarbeiter', 'Übergabe-Protokolle', 'Fahrzeugpostfach', 'Führerscheine', 'ADAC', 'TÜV & Wartung', 'Ereignisse', 'Fahrten je Fahrzeug', 'Versicherung', 'Kfz-Kosten', 'Fahrzeuge meines Teams']],
    ['Verwaltung und Nachweise', ['stammdaten', 'datencenter', 'audit', 'rechte_konto', 'verlauf', 'diagnose'], ['Stammdaten', 'Datencenter', 'Dokumentation', 'Verlauf (wer hat was getan)', 'Abweichungen & Maßnahmen', 'QM-Übersicht', 'Audit-Mappe', 'Dokumente & Scheine', 'Schulungen', 'Urlaub', 'Bestätigungen (Personal)', 'PSA & Kleidung', 'Medizin. Unterlagen', 'Speicher', 'System-Health', 'Mein Konto']],
    ['Kommunikation und Wily', ['dispoteam', 'notifications', 'chat', 'assistent', 'erfahrung'], ['WhatsApp', 'Mitteilungen', 'Wily', 'Josan-Assistent' /* so heißt das Fenster in einer älteren Lesung */, 'Showroom']],
    ['Wochenplan und Zentrale', [], ['Wochenplan', 'Wochen-Übersicht', 'Wochenbilanz', 'Cockpit', 'Lage', 'Entscheidungen']],
  ];
  const klar = t => String(t).replace(/&amp;/g, '&');
  function bereiche() {
    const fe = new Map(); Object.values((RE.pr || {}).l || {}).forEach(p => L(p.an).forEach(a => fe.set(klar(a[0]), a[1]))); const mod = Object.keys(HAUS).filter(h => HAUS[h].modul), M = new Set(mod), F = new Set(fe.keys());
    const l = BER.map(([n, m, f]) => ({ n, m: m.map(x => 'mod.' + x).filter(x => M.delete(x)), f: f.filter(x => F.delete(x)) })); if (M.size || F.size) l.push({ n: 'Noch nicht eingeordnet', m: [...M], f: [...F] });
    return { l, mod: mod.length, fen: fe.size };
  }
  function berT() {
    const B = bereiche(), z = h => { const w = STAU.haus(h), s = w.kl.steht.length, a = w.kl.wartet.length; return s ? ['x', zahl(s, 'steht', 'stehen') + ' still'] : a ? ['w', zahl(a, 'wartet', 'warten')] : ['ok', 'nichts offen']; };
    if (st.b >= 0 && B.l[st.b]) { const q = B.l[st.b]; return `<button class="mini" data-do="aufB:-1">${ico('back')}Alle Bereiche</button><h3 class="emh">${q.n}</h3>${q.m.length ? `<h3 class="grp">Arbeitsgebiete, und was der Zwilling dort tut</h3>${q.m.map(h => { const s = z(h); return `<button class="fadl" data-do="haus:${h}" style="--t:${TC[s[0]]}"><i class="pkt"></i><span><b>${HAUS[h].n}</b><small>${HAUS[h].q}</small></span><small class="fadr">${s[1]}</small></button>`; }).join('')}` : ''}${q.f.length ? `<h3 class="grp">Fenster der App</h3><p class="auff">${q.f.map(E).join(', ')}</p><div class="dinge ohne"><button data-do="haus:ort.fenster">${ico('next')}<b class="gtext">Alle Fenster in der Stadt</b></button></div>` : ''}`; }
    return `<p>${B.mod} Arbeitsgebiete und ${B.fen} Fenster der App, in ${zahl(B.l.length, 'Bereich', 'Bereichen')}. Dazu ${AB ? AB.k.length : NG} Abläufe, ${Object.keys((RE.pr || {}).l || {}).length} Profile und ${L((RE.pr || {}).fu).length || NG} Funktionen.</p>${B.l.map((q, i) => { const s = q.m.map(z), x = s.filter(y => y[0] === 'x').length, w = s.filter(y => y[0] === 'w').length; return `<button class="fadl" data-do="aufB:${i}" style="--t:${TC[x ? 'x' : w ? 'w' : q.m.length ? 'ok' : 's']}"><i class="pkt"></i><span><b>${q.n}</b><small>${[q.m.length && zahl(q.m.length, 'Arbeitsgebiet', 'Arbeitsgebiete'), q.f.length && `${q.f.length} Fenster`].filter(Boolean).join(', ')}</small></span><small class="fadr">${x ? `in ${x} steht etwas still` : w ? `in ${w} wartet etwas` : q.m.length ? 'nichts offen' : 'nur Fenster'}</small></button>`; }).join('')}`;
  }
  /* ---------- 4. Die sieben Verbindungen (Konzept 1213, Kapitel 7): vom Turm in der Mitte zu jedem Organ. Voll = Schalter an, gestrichelt = noch nicht ---------- */
  const VERB = [
    ['org.voraus', 'Ein Stand für alle', 'Jeder Bildschirm liest dieselbe Liste vom Server.', ['zwilling:ein_zustand_1213']], ['org.sinne', 'Alle Sinne melden hinein', 'Was ein Assistent findet, steht mit Frist und Stunden in dieser Liste.', ['zwilling:ein_zustand_1213', 'zwilling:alle_sinne_1213']],
    ['org.vorschlag', 'Eine Reihenfolge', 'Alle Vorschläge sind nach ihrer Wirkung auf Bett, Fahrt, Material und Vertrag geordnet.', ['zwilling:raccord_36_1213']], ['org.sim', 'Eine Probe', 'Jede Probe rechnet auf derselben Kopie des Betriebs.', ['zwilling:regler_1213']],
    ['org.haende', 'Eine Hand', 'Wily, Ketten und Abläufe führen dieselben Handgriffe mit denselben Stufen aus.', ['zwilling:alle_sinne_1213', 'concept:v2_ein_ausfuehrer_1219']], ['org.gedaechtnis', 'Ein Gedächtnis', 'Was schon einmal schiefging, zählt bei Plan und Ketten mit.', ['zwilling:raccord_36_1213']],
    ['org.stimme', 'Eine Stimme', 'Wily antwortet mit dem Weg der Stunde, der Vorschau und der Probe.', ['josan:wissen_voll_1213', 'josan:voll_handeln_1213']],
  ];
  function verb() { const a = ((ZUSATZ.einst || {}).key || {}).anschluss, m = Array.isArray(a) ? new Map(a) : null; return VERB.map(([o, n, t, k]) => { const an = m && k.filter(x => m.get(x) === 'an' || m.get(x) === 'ein').length; return { o, n, t, k: k.length, an, z: !m ? 's' : an === k.length ? 'ok' : 'w' }; }); }
  const leiter = () => ['gf', 'ad'].includes(S.profil);
  function verbT() {
    const l = verb(), n = l.filter(x => x.z === 'ok').length, g = l[0].z === 's';
    return `<p>${g ? (leiter() ? `Ob die sieben Teile des Zwillings verbunden sind, ist ${NG}.` : 'Den Stand der Verbindungen sehen Geschäftsführung und Administrator.') : `${n} von 7 Teilen des Zwillings sind verbunden.`} Durchgezogen: verbunden. Gestrichelt: noch nicht.</p>${l.map(x => `<button class="fadl aufv" data-ort="${x.o}" style="--t:${x.z === 'ok' ? C.mint : x.z === 'w' ? C.gelb : C.soft}"><svg viewBox="0 0 36 8" aria-hidden="true"><path d="M2 4H34" stroke="currentColor" stroke-width="3" stroke-linecap="round" ${x.z === 'ok' ? '' : 'stroke-dasharray="2 7"'}/></svg><span><b>${x.n}</b><small>${x.t}</small></span><small class="fadr">${x.z === 'ok' ? 'verbunden' : x.z === 'w' ? (x.an ? 'zum Teil' : 'noch nicht') : NG}</small></button>`).join('')}<p class="kleinp">„Verbunden“ heißt: Der Schalter dafür ist in der App an. Was noch fehlt, steht in der Werkstatt.</p><div class="dinge ohne"><button data-do="haus:ort.umsetzung">${ico('next')}<b class="gtext">Werkstatt öffnen</b></button></div>`;
  }
  /* dieselben Striche in der Stadt, vom Turm zu den sieben Organen */
  { const alt = boden; boden = (...x) => { alt(...x); if (typeof WOCHE !== 'undefined' && WOCHE.an()) return; const l = verb(), m = O['zw.tuerme']; if (!m || l[0].z === 's') return; $('boden').insertAdjacentHTML('beforeend', `<g class="verbz">${l.filter(q => O[q.o]).map(q => { const o = O[q.o]; return `<path data-verb="${q.z}" d="M${m.x.toFixed(1)} ${m.y.toFixed(1)}L${o.x.toFixed(1)} ${o.y.toFixed(1)}" fill="none" stroke="${q.z === 'ok' ? C.mint : C.gelb}" stroke-width="4" stroke-linecap="round" opacity=".7" ${q.z === 'ok' ? '' : 'stroke-dasharray="3 12"'}/>`; }).join('')}</g>`); }; }
  /* ---------- Das Fenster ---------- */
  const TAB = [['Last', lastT], ['Funktionen', funkT], ['Bereiche', berT], ['Verbindungen', verbT]];
  const zeig = () => { fenster('Wer trägt was?', `<div class="emkopf"><div class="emtabs" role="tablist">${TAB.map(([n], i) => `<button role="tab" aria-selected="${st.tab === i}" class="${st.tab === i ? 'an' : ''}" data-do="aufT:${i}">${n}</button>`).join('')}</div></div>${TAB[st.tab][1]()}`, 'empf'); $('fenster').scrollTop = 0; };
  {   /* nach d4-eingabe.js geladen: gleich anmelden, BEW ist schon gelaufen */
    Object.assign(ACT, { aufbau: n => { st.tab = TAB[n] ? n : 0; st.p = ''; st.b = -1; zeig(); }, aufT: n => { st.tab = n; st.p = ''; st.b = -1; zeig(); }, aufP: (n, v) => { st.p = v || ''; zeig(); }, aufB: n => { st.b = n; zeig(); }, aufProf: (n, v) => { zuF(); act('profil:' + v); } });
    [['Wer trägt was? Last jedes Profils', 'Aufgaben und Meldungen je Profil', 0, 'users'], ['Die 17 Funktionen und ihre Vertretung', 'wer heute trägt', 1, 'user'], ['Die neun Bereiche der App', 'Arbeitsgebiete und Fenster', 2, 'city'], ['Die sieben Verbindungen des Zwillings', 'verbunden oder noch nicht', 3, 'route']].forEach(([n, u, i, ic]) => { SUCHL.push([n, u, 'aufbau:' + i, ic, C.blau]); SUCHT.push((n + ' ' + u).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')); });
    LEGX.push(() => `<h3 class="grp">Aufbau des Betriebs</h3><div class="dinge ohne">${[['Last jedes Profils', 'users'], ['17 Funktionen und Vertretung', 'user'], ['Neun Bereiche der App', 'city'], ['Sieben Verbindungen des Zwillings', 'route']].map(([n, i], k) => `<button data-do="aufbau:${k}">${ico(i)}<b class="gtext">${n}</b></button>`).join('')}</div>`);
  }
  return { last, alleLast, wechsel, bereiche, verb, st };
})();
window.AUFBAU = AUFBAU;   // für die Probe (abnahme/test-41)
