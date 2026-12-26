// Abnahme 14 · Die nächsten Prüfungen aus der zweiten Durchsicht (23.12.2026): ein Weg mit Bett ohne Preis der Nacht, ein unmögliches Ziel, eine Kostengrenze, dieselbe Person an zwei Baustellen zur selben Zeit.
// Erwartet: Bei gleicher Deckung bleibt die Summe des Weges mit Bett vorläufig („mindestens“), und was fehlt, steht dabei. Ein Ziel über dem Möglichen wird nicht versprochen:
// Die Tafel nennt, was nicht geht, und die kleinste Lockerung. Unter einer Kostengrenze steht, was noch möglich ist. Braucht jede Baustelle für sich dieselbe Person zur selben
// Zeit, ordnet der gemeinsame Plan neu: Niemand steht doppelt (nachgezählt). In der Ausgabe steht kein Name und kein Betrag: Personen, Baustellen und Fälle nur als Nummer.
import { probe, streitSetzen } from './lib.mjs';
const zu = (T, t) => T.js((t) => { const h = [...document.querySelectorAll('#tafelR h3, #tafelR h2, #tafelR p')].find(x => x.textContent.includes(t)); if (h) h.scrollIntoView({ block: 'start' }); if (innerWidth > 950) scrollTo(0, 0); }, t).then(() => T.p.waitForTimeout(220));
const breit = (T) => T.js(() => { const r = document.getElementById('tafelR'); return [...r.querySelectorAll('*')].filter(e => e.getBoundingClientRect().width > 2 && e.getBoundingClientRect().right > r.getBoundingClientRect().right + 2).length; });

await probe('test-14', process.argv[2], async (T) => {
  await T.tu('profil:gf');
  /* ---------- K · Seite 3: gleiche Deckung, ein Weg braucht ein Bett, der Preis der Nacht fehlt ---------- */
  // ein Fall mit zwei Wegen zu gleichen Stunden, in dem eine Person nur in EINEM Weg steht und ihre Entfernung nicht aus einer eigenen Tankanfrage kommt
  const faelle = await T.js(() => FALL.map((f, i) => i).filter(i => GERECHNET(FALL[i].id)));
  let K = null;
  for (const i of faelle) {
    await T.js((i) => act('fallId:' + FALL[i].id), i); await T.p.waitForTimeout(150); await T.tu('modus:2'); await T.tu('sim:5'); await T.rechnet();
    K = await T.js((i) => { const l = opts(); if (l.length < 2 || l.some(o => o.x.statisch)) return null;
      for (let a = 0; a < l.length; a++) for (let b = 0; b < l.length; b++) { if (a === b || Math.abs(l[a].std - l[b].std) > .05) continue;
        const pb = new Set(l[b].x.wahl.flatMap(s => s.bes.map(q => q.p))), z = KOSTEN.von(l[a].x).z.find(q => !pb.has(q.p) && q.art !== 'eigen' && !q.bett && q.n >= 1); if (z && !KOSTEN.von(l[b].x).naechte) return { fall: i, a, b, p: z.p, bs: z.b, n: z.n, std: l[a].std }; }
      return null; }, i);
    if (K) break;
  }
  T.pruefe('K · Es gibt einen Fall mit zwei Wegen zu gleichen Stunden, in dem eine Person nur in einem Weg steht', !!K, K ? 'Fall Nr. ' + K.fall + ', Wege ' + 'ABC'[K.a] + ' und ' + 'ABC'[K.b] + ', je ' + K.std + ' Std.' : 'keiner gefunden');
  if (K) {
    await T.tu('opt:' + K.a); await T.rechnet();
    const vor = await T.js((K) => { const l = opts(), k = l.map(o => KOSTEN.von(o.x)); return { na: k[K.a].naechte, nb: k[K.b].naechte, bett: AN.geld.bett }; }, K);
    T.pruefe('K · Vorher braucht keiner der beiden Wege ein Bett, und die App kennt keinen Preis für die Nacht', vor.na === 0 && vor.nb === 0 && vor.bett == null);
    // 500 km einfach für diese eine Person: im echten Feld der Tafel
    const feld = await T.js((K) => { const x = document.querySelector(`#tafelR [data-geld="km:${K.p}|${K.bs}"]`); if (!x) return false; x.scrollIntoView({ block: 'center' }); x.value = '500'; x.dispatchEvent(new Event('change', { bubbles: true })); return true; }, K);
    await T.p.waitForTimeout(500); await T.rechnet();
    T.pruefe('K · Die Entfernung von 500 km ist im Feld der Tafel eingetragen (deine Annahme)', feld);
    const N = await T.js((K) => { const l = opts(), k = l.map(o => KOSTEN.von(o.x)), t = document.getElementById('tafelR').innerText, karten = [...document.querySelectorAll('#tafelR button.wahl[data-do^="opt:"]')].map(e => e.innerText.replace(/\s+/g, ' '));
      const vgl = [...document.querySelectorAll('#tafelR p')].map(e => e.innerText).filter(x => /Gleich viele Stunden|verschieden viele Stunden/.test(x)).join(' ');
      return { gleich: Math.abs(l[K.a].std - l[K.b].std) < .05, na: k[K.a].naechte, nb: k[K.b].naechte, erwartet: k[K.a].z.filter(q => q.bett).reduce((n, q) => n + q.n, 0), unvA: k[K.a].unvoll, fehltA: k[K.a].fehlt, eurA: k[K.a].eur, bettEur: k[K.a].bettEur, karteA: karten[K.a] || '', vgl, t, guenstig: /Am günstigsten ist Weg|der günstigste Vorschlag/i.test(t), null0: /\b0,00 €/.test(karten[K.a] || '') }; }, K);
    T.pruefe('K · Die Deckung bleibt gleich: Beide Wege retten gleich viele Stunden', N.gleich);
    T.pruefe('K · Jetzt braucht nur dieser eine Vorschlag ein Bett: Die Nächte sind gezählt (eine je Schicht der Person)', N.na > 0 && N.na === N.erwartet && N.nb === 0, N.na + (N.na === 1 ? ' Nacht' : ' Nächte') + ', der andere Weg: ' + N.nb);
    T.pruefe('K · Der Preis der Nacht fehlt: Die Kosten heißen „unvollständig“, und was fehlt, steht mit der Zahl der Nächte da', N.unvA && N.bettEur == null && N.fehltA.some(x => /ohne Bettpreis/.test(x) && x.startsWith(String(N.na))) && /Kosten unvollständig: [^\n]*ohne Bettpreis/.test(N.karteA));
    T.pruefe('K · Die Summe bleibt vorläufig: Die bekannten Kosten stehen als „mind.“ da, nie als 0 € und nie als fertiger Betrag', N.eurA > 0 && /mind\. /.test(N.karteA) && !N.null0);
    T.pruefe('K · Der Vergleich nennt den Unterschied, ohne einen Betrag zu erfinden: kein Vorschlag heißt „der günstigste“', /Gleich viele Stunden/.test(N.vgl) && !N.guenstig && /Nacht ohne Bettpreis|Nächte ohne Bettpreis/.test(N.vgl + N.t) && /zählt nicht als 0 €/.test(N.vgl + N.t));
    await zu(T, 'Gleich viele Stunden'); await T.bild('k-bett-ohne-preis-vergleich'); await zu(T, 'die Fahrten'); await T.bild('k-bett-ohne-preis-fahrten');
    T.pruefe('K · Nichts ragt über den Rand der Tafel', (await breit(T)) === 0);
    // Gegenprobe: mit einem angenommenen Preis der Nacht ist dieser Posten bekannt, und er ist als Annahme gekennzeichnet
    await T.js(() => { const x = document.querySelector('#tafelR [data-geld="bett"]'); x.scrollIntoView({ block: 'center' }); x.value = '80'; x.dispatchEvent(new Event('change', { bubbles: true })); }); await T.p.waitForTimeout(500);
    const M = await T.js((K) => { const k = KOSTEN.von(opts()[K.a].x); return { bettEur: k.bettEur, na: k.naechte, fehlt: k.fehlt, ann: k.annahmen, band: (document.querySelector('#tafelR .anband') || { innerText: '' }).innerText }; }, K);
    T.pruefe('K · Gegenprobe: Mit einem angenommenen Preis der Nacht ist das Bett gerechnet (Nächte × Preis) und als deine Annahme gekennzeichnet', M.bettEur === Math.round(M.na * 80 * 100) / 100 && !M.fehlt.some(x => /ohne Bettpreis/.test(x)) && M.ann.some(x => /Bettpreis/.test(x)) && /Bettpreis/.test(M.band));
    await T.tu('geldLeer'); const leer = await T.js(() => AN.geldZahl()); T.pruefe('K · „Annahmen zum Geld lösen“: keine Annahme zum Geld bleibt', leer === 0);
  }
  /* ---------- M1 · Ein Ziel über dem Möglichen, und eine Kostengrenze ---------- */
  await T.tu('sim:1'); await T.rechnet();
  const SETZE = (h) => { const x = document.querySelector('#tafelR [data-zielh]'); if (!x) return false; x.value = h; x.dispatchEvent(new Event('input', { bubbles: true })); return true; };
  const Z = () => { const q = zielSchritte(); if (!q) return null; const m = q.z.min, t = document.getElementById('tafelR').innerText; return { H: q.H, hmax: q.hmax, max: q.max, n: q.n.length, plan: q.z.s.filter(s => !ANFAHRT.zuSpaet(s)).length /* was nicht mehr zu erreichen ist, ist kein Schritt (test-26) */, offen: m.offen, mitUns: m.mitUns, zus: m.mitZusatz || 0, unerr: Math.max(0, m.offen - m.mitUns - (m.mitZusatz || 0)), nicht: q.z.nicht.length, fehlt: q.z.fehlt.length, satz: q.z.satz, ...(() => { const je = new Map(q.z.s.map(s => [s.id, s.min])), rest = q.z.stunden.reduce((n, x) => n + x.off - Math.min(x.off, je.get(x.id) || 0), 0), lauf = !!q.z.nicht.length && !q.z.fehlt.length && q.z.nicht.every(x => q.z.s.some(s => s.o === x.o)); /* läuft die Schicht schon, rettet ein Schritt ihren Rest: Dann ist nur die verstrichene Zeit verloren, nicht die ganze Schicht */ return { rest, lauf, hatSatz: lauf ? t.includes('Die übrigen ' + ANFAHRT.dauer(rest) + ' sind schon verstrichen') : t.includes(q.z.satz) }; })(), t, kPos: KOSTEN.von({ wahl: q.n }).eur > 0, kEur: KOSTEN.von({ wahl: q.n }).eur, D: q.q.deckel || null }; };
  // das Ziel, bei dem am meisten unerreichbar bleibt
  const ziele = await T.js(() => ZIELE().length); let best = -1, bestU = -1;
  for (let i = 0; i < ziele; i++) { await T.tu('ziel:' + i); await T.rechnet(); const z = await T.js(Z); if (z && z.unerr + z.zus > bestU) { bestU = z.unerr + z.zus; best = i; } }
  await T.tu('ziel:' + Math.max(0, best)); await T.rechnet(); const A = await T.js(Z);
  const stdT = m => (Math.round(m / 6) / 10).toLocaleString('de-DE');
  T.pruefe('M1 · Es gibt ein Ziel, das mit eigenen Leuten und Fahrzeugen nicht ganz erreichbar ist', !!A && bestU > 0, A ? 'Ziel Nr. ' + best + ': offen ' + stdT(A.offen) + ' Std., erreichbar ' + stdT(A.mitUns) + ' Std.' : '');
  if (A && bestU > 0) {
    T.pruefe('M1 · Die Tafel verspricht es nicht: Sie nennt, wie viele Stunden unerreichbar bleiben, mit derselben Zahl wie gerechnet', A.hatSatz && (A.lauf || !A.unerr || A.satz.includes(stdT(A.unerr))) && /Nicht ganz erreichbar|Allein nicht erreichbar|nicht erreichbar/.test(A.satz), A.lauf ? A.rest + ' Min. sind verstrichen, der Rest der laufenden Schicht ist zu retten' : stdT(A.unerr) + ' Std. bleiben offen');
    T.pruefe('M1 · Was nicht geht, steht einzeln da, mit dem Grund ; was fehlt, heißt „die kleinste Lockerung“', (A.nicht ? /Das geht nicht mehr/.test(A.t) : true) && (A.fehlt ? /Das fehlt: die kleinste Lockerung/.test(A.t) : true) && A.nicht + A.fehlt > 0, A.nicht + ' geht nicht, ' + A.fehlt + ' fehlt');
    // mehr verlangen, als möglich ist: Der Regler endet beim Möglichen
    await T.js(SETZE, A.hmax + 50); await T.rechnet(); const B = await T.js(Z);
    T.pruefe('M1 · Mehr als das Mögliche lässt sich nicht einstellen: Der Regler endet bei dem, was erreichbar ist, und die Tafel sagt es', Math.round(B.H * 60) === B.max && B.hmax === A.hmax && B.n === B.plan && /Das ist alles, was mit eigenen Leuten und Fahrzeugen möglich ist/.test(B.t), '+' + stdT(B.max) + ' Std., genau das Mögliche');
    await zu(T, 'So viele Stunden willst du retten'); await T.bild('m1-ziel-ueber-dem-moeglichen'); await zu(T, A.nicht ? 'Das geht nicht mehr' : 'Das fehlt: die kleinste Lockerung'); await T.bild('m1-was-nicht-geht');
    // die Kostengrenze: 0 € ist immer zu tief, sobald das Ziel bekannte Mehrkosten hat
    const deckel = async (v) => { await T.js((v) => { const x = document.querySelector('#tafelR [data-deckel]'); x.scrollIntoView({ block: 'center' }); x.value = v == null ? '' : String(v); x.dispatchEvent(new Event('change', { bubbles: true })); }, v); await T.p.waitForTimeout(600); await T.rechnet(); };
    T.pruefe('M1 · Das Ziel hat bekannte Mehrkosten: Eine Kostengrenze lässt sich prüfen', B.kPos);
    if (B.kPos) {
      await deckel(0); const C1 = await T.js(Z);
      T.pruefe('M1 · Kostengrenze 0 €: nie „eingehalten“ für das ganze Ziel ; die Tafel sagt, dass es vollständig berechnet nicht passt oder noch kein Preis da ist', !!C1.D && !C1.D.haelt && /Vollständig berechnet passt dein Ziel nicht unter 0,00 €|Keine Auswahl für dieses Ziel hat schon alle Preise/.test(C1.t) && !C1.D.wege.some(w => w.offen && w.urteil === 'haelt'), C1.D ? stdT(C1.D.wahl.min) + ' Std. unter der Grenze statt ' + C1.H + ' Std.' : 'keine Grenze gelesen');
      T.pruefe('M1 · Die kleinste Lockerung der Grenze ist genannt, oder es steht da, dass dafür noch ein Preis fehlt', !!C1.D && (C1.D.zielKosten != null ? /Das ist die kleinste Lockerung der Grenze/.test(C1.t) : /Was das ganze Ziel kostet, ist offen: Dafür fehlt noch ein Preis/.test(C1.t)));
      await zu(T, 'Höchstens an Mehrkosten'); await T.bild('m1-kostengrenze-null');
      const preis = async (v) => { for (const k of ['wechsel', 'bett']) { await T.js(([k, v]) => { const x = document.querySelector('#tafelR [data-geld="' + k + '"]'); if (!x) return; x.value = v == null ? '' : String(v); x.dispatchEvent(new Event('change', { bubbles: true })); }, [k, v]); await T.p.waitForTimeout(500); await T.rechnet(); } };
      await preis(1); await deckel(Math.ceil(B.kEur) + 1000); const C2 = await T.js(Z);
      T.pruefe('M1 · Gegenprobe: Hat alles einen Preis und liegt die Grenze darüber, ist sie eingehalten, und das ganze Ziel bleibt', !!C2.D && C2.D.haelt && /Grenze eingehalten\./.test(C2.t));
      await preis(null); await deckel(null);
    }
    T.pruefe('M1 · Nichts ragt über den Rand der Tafel', (await breit(T)) === 0);
  }
  /* ---------- M4 · Zwei Baustellen brauchen dieselbe Person zur selben Zeit ---------- */
  if (await T.js(() => { const e = R.einzeln(); return !!e && !!e.doppelt && !e.doppelt.length; })) await streitSetzen(T);   // die Musterwoche hat keinen Streit mehr: ein Ausfall schafft ihn
  await T.tu('sim:2'); await T.rechnet(); await T.warte('!!(R.einzeln() && R.woche())', 180000); await T.p.waitForTimeout(400);
  const E = await T.js(() => { document.querySelectorAll('#tafelR details').forEach(d => { d.open = true; }); const e = R.einzeln(), w = R.woche(), t = document.getElementById('tafelR').innerText; if (!e || !e.gelesen || !w || !w.gelesen) return null;
    const o = w.opt[0], je = new Map(); for (const s of (o ? o.wahl : [])) for (const q of s.bes) { if (q.p < 0) continue; const l = je.get(q.p) || []; l.push([s.von, s.bis, s.b]); je.set(q.p, l); }
    let kreuz = 0; for (const l of je.values()) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (l[i][0] < l[j][1] && l[j][0] < l[i][1]) kreuz++;
    const d = e.doppelt[0] || null, mehrBs = d ? d.bn.length : 0, imPlan = d ? (je.get(d.p) || []).length : 0, bsPlan = d ? new Set((je.get(d.p) || []).map(x => x[2])).size : 0;
    return { nd: e.doppelt.length, mehrBs, satz: d ? /Einzeln gerechnet st[üe]nde[^\n]* in derselben Zeit in /.test(t) : false, nenntAlle: d ? d.bn.every(n => t.includes(n)) : false, um: /Zusammen gerechnet plant der Zwilling um: Niemand steht doppelt/.test(t), kreuz, imPlan, bsPlan, personen: je.size, summe: e.summe, zusammen: e.zusammen, naiv: e.naiv.summe, naivWeg: e.naiv.weg, zusDoppelt: +e.zusDoppelt || 0, papier: /nur auf dem Papier/.test(t), voll: e.voll, sagtGrenze: /Die Suche war vollständig|Die Suche wurde begrenzt/.test(t) }; });
  T.pruefe('M4 · Für sich allein gerechnet brauchen mehrere Baustellen dieselbe Person zur selben Zeit', !!E && E.nd >= 1 && E.mehrBs >= 2, E ? E.nd + ' Person(en), die erste an ' + E.mehrBs + ' Baustellen zugleich' : 'nicht gelesen');
  if (E && E.nd >= 1) {
    T.pruefe('M4 · Die Tafel nennt die Person und jede dieser Baustellen', E.satz && E.nenntAlle);
    T.pruefe('M4 · Der gemeinsame Plan ordnet neu: Im Plan steht keine Person in zwei Schichten zur selben Zeit (nachgezählt)', E.um && E.kreuz === 0, E.personen + ' Personen im Plan, 0 Überschneidungen');
    T.pruefe('M4 · Was der erste Zugriff den anderen nähme, ist beziffert, und der gemeinsame Plan rettet nicht weniger', E.zusammen >= E.naiv && E.naiv + E.naivWeg === E.summe && (E.naivWeg > 0 ? E.papier : true) && E.zusDoppelt === 0, 'einzeln ' + stdT(E.summe) + ' Std. · erster Zugriff ' + stdT(E.naiv) + ' Std. (' + stdT(E.naivWeg) + ' Std. nur auf dem Papier) · zusammen ' + stdT(E.zusammen) + ' Std.');
    T.pruefe('M4 · Die Grenze der Suche ist gesagt', E.sagtGrenze);
    await zu(T, 'Einzeln möglich, zusammen auch?'); await T.bild('m4-dieselbe-person-zwei-baustellen');
  }
  /* „Wer bekommt die Person?“: ausdrücklich, Schicht für Schicht, und am gemeinsamen Plan nachgelesen */
  const W = await T.js(() => { const e = R.einzeln(), w = R.woche(), k = document.querySelector('.wbek'); if (!e || !e.streit || !w || !w.gelesen || !k) return null;
    const gem = new Map((w.opt[0] ? w.opt[0].wahl : []).map(x => [x.id, x])), t = k.innerText;
    let zeilen = 0, hatFalsch = 0, stattFalsch = 0, doppeltVergeben = 0, unentschieden = 0;
    for (const s of e.streit) { zeilen += s.l.length;
      for (const x of s.l) { const z = gem.get(x.id), drin = !!(z && z.bes.some(q => q.p === s.p));
        if (x.hat !== drin) hatFalsch++;
        if (!x.hat && x.statt.some(q => q.p === s.p || !z || !z.bes.some(r => r.p === q.p))) stattFalsch++;
        if ([x.hat, !x.hat && x.statt.length > 0, x.offen, x.ohne].filter(Boolean).length !== 1) unentschieden++; }
      const hat = s.l.filter(x => x.hat); for (let i = 0; i < hat.length; i++) for (let j = i + 1; j < hat.length; j++) if (hat[i].bn !== hat[j].bn && hat[i].von < hat[j].bis + 660 && hat[j].von < hat[i].bis + 660) doppeltVergeben++; }
    return { nd: e.doppelt.length, karten: k.querySelectorAll('.wbk').length, zeilen, li: k.querySelectorAll('.wbk li').length, bek: k.querySelectorAll('.wbk li.hat').length, statt: k.querySelectorAll('.wbk li.statt').length, offen: k.querySelectorAll('.wbk li.offen, .wbk li.ohne').length,
      hatFalsch, stattFalsch, doppeltVergeben, unentschieden, nennt: e.streit.every(s => t.includes(MA[s.p].n)), titel: /Wer bekommt die Person\?/.test(t), grund: /überschneiden sich|11 Std\. sind Pflicht/.test(t), summe: t.includes(stdM(e.zusammen)) }; });
  T.pruefe('M4 · „Wer bekommt die Person?“ steht da: für jede doppelt verlangte Person, mit dem Grund (Überschneidung oder fehlende Ruhe)', !!W && W.titel && W.karten === W.nd && W.nennt && W.grund, W ? W.karten + ' Person(en), ' + W.li + ' strittige Schichten' : 'der Abschnitt fehlt');
  if (W) {
    T.pruefe('M4 · Jede strittige Schicht ist entschieden: Sie bekommt die Person, sie bekommt jemand anderen, oder sie bleibt offen', W.li === W.zeilen && W.li > 0 && W.unentschieden === 0 && W.bek + W.statt + W.offen === W.li, W.bek + ' bekommen die Person · ' + W.statt + ' bekommen jemand anderen · ' + W.offen + ' bleiben offen');
    T.pruefe('M4 · Die Entscheidung stimmt mit dem gemeinsamen Plan überein (Schicht für Schicht nachgelesen)', W.hatFalsch === 0 && W.stattFalsch === 0);
    T.pruefe('M4 · Niemand bekommt die Person an zwei strittigen Stellen zugleich (11 Std. Ruhe eingerechnet)', W.doppeltVergeben === 0);
    T.pruefe('M4 · Die Summe des gemeinsamen Plans steht dabei', W.summe);
    await T.hin('.wbek', 'start'); await T.bild('m4-wer-bekommt-die-person');
  }
  T.pruefe('M4 · Nichts ragt über den Rand der Tafel', (await breit(T)) === 0);
  await T.tu('anleer'); const ende = await T.js(() => AN.zahl() + AN.geldZahl()); T.pruefe('Am Ende gilt wieder der Ausgangsplan: keine Annahme', ende === 0);
});
