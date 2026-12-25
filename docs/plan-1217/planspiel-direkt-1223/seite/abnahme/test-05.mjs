// Abnahme 05 · Kosten und Machbarkeit: zwei Wege mit gleichen Stunden ; Mehrkosten aus Fahrt und Bett ; fehlt ein Preis, sind die Kosten unvollständig
// (nie 0 €, nie „der günstigste“). Dazu: die Entscheidungskarte mit den sechs Prüfungen, der Erlös aus dem Vertrag, die Rollen.
import { probe } from './lib.mjs';
const zu = (T, t) => T.js((t) => { const h = [...document.querySelectorAll('#tafelR h3, #tafelR h2')].find(x => x.textContent.includes(t)); if (h) h.scrollIntoView({ block: 'start' }); }, t).then(() => T.p.waitForTimeout(200));
const lage = (T) => T.js(() => { const l = opts(), k = l.map(o => KOSTEN.bilanz(o.x)); return { n: l.length, std: l.map(o => o.std), eur: k.map(q => q.k.eur), unv: k.map(q => q.k.unvoll), fehlt: k.map(q => q.k.fehlt.join('; ')), naechte: k.map(q => q.k.naechte), wechsel: k.map(q => q.k.wechsel), bett: k.map(q => q.k.bettEur), erl: k.map(q => q.e.eur), sicher: k.map(q => q.sicher), t: document.getElementById('tafelR').innerText, band: (document.querySelector('#tafelR .anband') || { innerText: '' }).innerText }; });
await probe('test-05', process.argv[2], async (T) => {
  // --- A · Ein Fall mit mehreren Wegen zu gleichen Stunden
  await T.tu('profil:gf'); await T.tu('fallId:~abgesagt'); await T.tu('modus:2'); await T.tu('sim:5'); await T.rechnet();
  const A = await lage(T);
  T.pruefe('Mindestens zwei Wege retten gleich viele Stunden', A.n >= 2 && A.std.every(s => Math.abs(s - A.std[0]) < .05), A.n + ' Wege zu je ' + A.std[0] + ' Std.');
  T.pruefe('Jeder Vorschlag zeigt eigene Mehrkosten für die Fahrt', A.eur.every(e => e > 0) && /für \d+ Fahrt/.test(A.t));
  T.pruefe('Das Bett steht da: Nächte gezählt, der Preis fehlt', A.naechte.some(n => n > 0) && /N(acht|ächte) ohne Bettpreis/.test(A.t) && /Preis fehlt/.test(A.t), 'Nächte je Weg: ' + A.naechte.join(', '));
  T.pruefe('Fehlt ein Preis, heißen die Kosten „unvollständig“ und nie 0 €', A.unv.every(Boolean) && /Kosten unvollständig/.test(A.t) && A.eur.every(e => e > 0));
  T.pruefe('Kein Vorschlag gilt als „der günstigste“, solange ein Betrag fehlt', !/Am günstigsten ist/.test(A.t));
  T.pruefe('Der Unterschied der Wege ist benannt, ohne erfundenen Betrag', /(in keinem Punkt teurer|Ein sicherer Kostenvergleich ist nicht möglich)/.test(A.t) && /Ein fehlender Betrag zählt nicht als 0 €/.test(A.t), A.wechsel.map((w, i) => 'Vorschlag ' + 'ABC'[i] + ': ' + w + ' Fahrzeugwechsel').join(', '));
  T.pruefe('Der Erlös kommt aus dem Vertrag des Projekts: Position und Preis der Funktion', A.erl.every(e => e > 0) && /Position 01\.0\d\.0010/.test(A.t) && /Vertrag /.test(A.t));
  T.pruefe('„Erlös minus Mehrkosten“ steht nicht als sicherer Betrag da, solange etwas fehlt', A.sicher.every(s => !s) && /nicht sicher/.test(A.t) && /Darum steht unter dem Strich kein sicherer Betrag/.test(A.t));
  T.pruefe('Lohn ist in keinem Betrag enthalten und so benannt', /Der Lohn bleibt geschlossen/.test(A.t));
  await T.bild('gleiche-stunden-kosten-je-weg'); await zu(T, 'die Fahrten'); await T.bild('fahrten-bett-erloes'); await zu(T, 'Das Projekt dahinter'); await T.bild('projekt-vertrag-position');
  T.pruefe('Das Projekt dahinter: Vertrag, Positionen, gearbeitete Stunden, Budget, Unbekanntes', /Positionen/.test(A.t) && /Gearbeitet/.test(A.t) && /Budget (eingehalten|zu bestätigen|überschritten)\./.test(A.t) && /Unbekannt im Projekt/.test(A.t));
  /* dieselbe Regel wie bei der Grenze (Audit Revue 05, Seite 2): eingehalten nur, wenn alles einen Preis hat */
  const BU = await T.js(() => { const e = document.querySelector('#tafelR [data-budget]'), o = opts()[S.opt] || opts()[0]; return e ? { u: e.dataset.budget, offen: KOSTEN.von(o.x).offen, t: e.innerText.replace(/\s+/g, ' ') } : null; });
  T.pruefe('Das Budget des Projekts folgt derselben Regel: „eingehalten“ nur, wenn alles einen Preis hat, sonst steht da, was fehlt', !!BU && (BU.offen === 0 || BU.u !== 'haelt') && (BU.u !== 'offen' || /Es fehlt: \S/.test(BU.t)), BU ? BU.u + ', ' + BU.offen + ' Posten ohne Preis' : 'kein Budget gelesen');
  // --- B · Die Entscheidungskarte: Machbarkeit und Kosten auf einem Blatt
  await T.tu('ekarte', 500); const K = await T.text('#fenster');
  T.pruefe('Entscheidungskarte: Vorfall, Frist, „ohne Handeln“, alle Vorschläge', /gehen ohne Handeln verloren/.test(K) && /entscheiden bis/.test(K) && /Vorschl(ag|äge) gerechnet/.test(K));
  T.pruefe('Entscheidungskarte: sechs Prüfungen der Machbarkeit je Weg', ['Zeiten', 'Qualifikation', 'Weg', 'Fahrzeug und Plätze', 'Material', 'Unterkunft'].every(t => K.includes(t)));
  T.pruefe('Entscheidungskarte: Das nötige Bett macht die Unterkunft „fehlt“ (nötig und kein Bett vergeben), und die Abfahrt bleibt gesperrt', /Unterkunft: fehlt/.test(K) && /Die Abfahrt bleibt gesperrt, bis das geklärt ist/.test(K));
  T.pruefe('Entscheidungskarte: Empfehlung mit Grund und das Restrisiko', /Empfehlung und Grund/.test(K) && /Geprüft wird in dieser Reihenfolge/.test(K) && /Was als Risiko bleibt/.test(K) && /Bis zur Zusage ist keine Stunde gesichert/.test(K) && /Auch danach erst, wenn der Einsatz machbar ist/.test(K));
  T.pruefe('Entscheidungskarte: je Weg ein Vorschlag (bevorzugen, Rückfall, verwerfen)', /Bevorzugen/.test(K) && /(Als Rückfall vorbereiten|Möglich|Verwerfen)/.test(K));
  await T.bild('entscheidungskarte'); await T.tu('zu');
  // --- C · Verdeckter Tarif: Der Kraftstoffpreis fehlt
  await T.tu('ohnePreis', 400); const C = await lage(T);
  T.pruefe('Verdeckter Kraftstoffpreis: Der Betrag fehlt und wird nicht zu 0 €', C.fehlt.every(f => f.includes('Kraftstoffpreis fehlt')) && /Betrag fehlt/.test(C.t) && !/0,00 €/.test(C.t.split('Das Projekt dahinter')[0].split('Vorschlag A: der Erlös')[0]), C.fehlt[0]);
  T.pruefe('… und kein Vorschlag wird dadurch zum günstigsten', !/Am günstigsten ist/.test(C.t));
  T.pruefe('Das Band nennt die Annahme „Kraftstoffpreis fehlt“', /Kraftstoffpreis fehlt/.test(C.band));
  await T.zeig('#tafelR'); await T.bild('kraftstoffpreis-fehlt'); await T.tu('ohnePreis', 300);
  // --- D · Ein angenommener Bettpreis: vollständig nur, wo sonst nichts fehlt ; die Annahme ist gekennzeichnet
  await zu(T, 'Annahmen der Probe zum Geld'); await T.js(() => { const i = document.querySelector('[data-geld="bett"]'); i.value = '80'; i.dispatchEvent(new Event('change', { bubbles: true })); }); await T.p.waitForTimeout(400);
  const D = await lage(T), ohneW = D.wechsel.findIndex(w => w === 0), mitW = D.wechsel.findIndex(w => w > 0);
  T.pruefe('Mit angenommenem Bettpreis ist der Weg ohne Fahrzeugwechsel vollständig', ohneW >= 0 && !D.unv[ohneW] && D.bett[ohneW] === D.naechte[ohneW] * 80, 'Vorschlag ' + 'ABC'[ohneW] + ': ' + D.naechte[ohneW] + ' Nächte');
  T.pruefe('Die Annahme steht dabei: „mit deiner Annahme“ und im Band', /mit deiner Annahme/.test(D.t) && /Bettpreis 80 € je Nacht/.test(D.band));
  T.pruefe('Jetzt steht „Erlös minus Mehrkosten“ als Betrag da, ohne Lohn', ohneW >= 0 && D.sicher[ohneW] && /\(ohne Lohn\)/.test(D.t));
  T.pruefe('Ein Weg mit Fahrzeugwechsel bleibt unvollständig', mitW < 0 || (D.unv[mitW] && /Fahrzeugwechsel ohne Betrag/.test(D.fehlt[mitW])), mitW < 0 ? 'kein Vorschlag mit Fahrzeugwechsel' : 'Vorschlag ' + 'ABC'[mitW]);
  await T.zeig('#tafelR'); await T.bild('bettpreis-als-annahme'); await T.tu('geldLeer', 300);
  // --- E · Gegenprobe „billiger, aber unvollständig“: Eine eigene, kurze Entfernung macht einen Weg bei den bekannten Beträgen billiger.
  //         Er hat aber einen unbekannten Posten mehr (Fahrzeugwechsel ohne Betrag): Er darf nicht als der günstigste gelten.
  const suche = () => { const l = opts(), k = l.map(o => KOSTEN.von(o.x)); for (let i = 0; i < l.length; i++) for (let j = 0; j < l.length; j++) { if (i === j || !k[i].U.some((u, n) => u > k[j].U[n])) continue; const km = q => q.reduce((n, y) => n + (y.km || 0), 0), z = k[i].z.find(q => !l[j].x.p.includes(q.p) && km(k[i].z.filter(y => y !== q)) + 60 * q.fahrten < km(k[j].z)) /* mit 30 km wird er wirklich billiger */; if (z) return { i, j, p: z.p, b: z.b, km: 30, wo: i }; const y = k[j].z.find(q => !l[i].x.p.includes(q.p)); if (y) return { i, j, p: y.p, b: y.b, km: 2000, wo: j }; /* oder der andere wird mit einer langen Fahrt teurer */ } return null; };
  /* Gibt es so ein Paar nicht von allein, sagen in der Probe Personen ab, Fall für Fall, bis es eins gibt */
  let X = await T.js(suche); const faelleN = await T.js(() => faelle().map(f => f.id).filter(id => GERECHNET(id)));
  for (const id of faelleN) { if (X) break; await T.tu('anleer'); await T.tu('fallId:' + id); await T.tu('modus:2'); await T.tu('sim:5'); await T.rechnet();
    for (let r = 0; r < 3 && !(X = await T.js(suche)); r++) { const wer = await T.js(() => [...new Set(opts().flatMap(o => o.x.p))].pop() ?? -1); if (wer < 0) break; await T.tu('anSetz:ab:' + wer, 500); await T.rechnet(); await T.p.waitForFunction(() => !!opts(), null, { timeout: 120000 }); } }
  T.pruefe('Es gibt zwei Wege für die Gegenprobe: einer mit einem unbekannten Posten mehr und einer eigenen Person', !!X);
  if (X) { await T.tu('opt:' + X.wo); await zu(T, 'die Fahrten'); await T.js(([k, km]) => { const i = document.querySelector('[data-geld="km:' + k + '"]'); i.value = String(km); i.dispatchEvent(new Event('change', { bubbles: true })); }, [X.p + '|' + X.b, X.km]); await T.p.waitForTimeout(400);
    const E = await lage(T);
    T.pruefe('Der Weg hat jetzt weniger bekannte Kosten als der andere', E.eur[X.i] < E.eur[X.j], 'Vorschlag ' + 'ABC'[X.i] + ' gegen Weg ' + 'ABC'[X.j]);
    T.pruefe('Er bleibt unvollständig und gilt NICHT als der günstigste', E.unv[X.i] && !/Am günstigsten ist/.test(E.t) && !new RegExp('ist Weg ' + 'ABC'[X.i] + ' in keinem Punkt teurer').test(E.t) && /(Ein sicherer Kostenvergleich ist nicht möglich|in keinem Punkt teurer)/.test(E.t), E.fehlt[X.i]);
    T.pruefe('Die eigene Entfernung ist als Annahme gekennzeichnet', /deine Annahme/.test(E.t) && /eigene Entfernung/.test(E.band));
    await T.zeig('#tafelR'); await T.bild('billiger-aber-unvollstaendig'); await zu(T, 'die Fahrten'); await T.bild('eigene-entfernung-als-annahme'); }
  // --- F · Rollen: Ein anderes Profil sieht Fahrten und was fehlt, aber keine Beträge
  await T.tu('geldLeer', 300); await T.tu('profil:el'); await T.tu('fallId:~niemand'); await T.tu('modus:2'); await T.tu('sim:5'); await T.rechnet(); const F = await T.text('#tafelR');
  T.pruefe('Einsatzleitung: keine Beträge, aber Fahrten, Kilometer und der Stand der Kosten', !/\d,\d\d €/.test(F.split('So rechnet die App die Fahrt')[0]) && /Beträge (sieht|sehen) hier nur [^.]*Geschäftsführung/.test(F) && /\d+ Fahrt/.test(F) && /km/.test(F));
  await T.zeig('#tafelR'); await T.bild('einsatzleitung-ohne-betraege');
  await T.tu('profil:gf'); await T.tu('anleer'); await T.rechnet(); T.pruefe('Zurücksetzen: keine Annahme zum Geld bleibt', await T.js(() => AN.geldZahl() === 0 && AN.zahl() === 0));
  // --- Entscheidungskarte jedes gerechneten Falls: Was ohne Handeln an Erlös fehlt, passt zu dem, was die Wege zeigen (eine Schicht mit Vertrag ist nicht „nicht gelesen“)
  await T.tu('anleer', 400); await T.rechnet(); const EA = await T.js(async () => { act('profil:gf'); const aus = []; for (const f of faelle()) { if (!GERECHNET(f.id)) continue; act('fallId:' + f.id); entscheidungsKarte(f.id); await new Promise(r => setTimeout(r, 120)); const F = document.getElementById('fenster'), e = F.querySelector('[data-ohne]'), r = R.fall(f.id), l = r && r.gelesen ? ALT(r) : [], mitV = l.some(o => KOSTEN.bilanz(o.x).e.minMit > 0);
    if (e) aus.push({ ohne: +e.dataset.ohne, erl: +e.dataset.erl0, mitV, nichtGelesen: /nicht gelesen/.test(e.innerText), satz: +e.dataset.ohne ? /werden nicht gearbeitet/.test(e.innerText) : /keine Stunde verloren/.test(e.innerText) }); act('zu'); } return aus; });
  T.pruefe('Entscheidungskarte jedes Falls: Fehlt ohne Handeln Erlös und hat die Schicht einen Vertrag, steht der Betrag da, nicht „nicht gelesen“', EA.length >= 8 && EA.every(q => q.satz && (!q.ohne || !q.mitV || (q.erl === q.ohne && !q.nichtGelesen))), EA.length + ' Fälle, ' + EA.filter(q => q.ohne && q.mitV).length + ' mit Vertrag');
});
