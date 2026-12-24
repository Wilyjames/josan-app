// Abnahme 62 · Mit der Stadt sprechen (T1, App-Schalter zwilling:stadt_sprechen_1224): Trägt Josans Antwort `zeig`, geht die Stadt von selbst zum Fall und zeigt, was daran hängt; das Fenster bleibt offen.
//   PS_NUR=390 PS_DIREKT=<oeffentlich> PS_APP_DATEN=<daten.json> node abnahme/test-62-stadt-sprechen.mjs       Ausgabe: nur Kennungen und Zahlen.
import { probe, mitD3 } from './lib.mjs';
mitD3.ruhe = true;
await probe('test-62-stadt-sprechen', process.argv[2], async T => {
  const { js, pruefe } = T; await T.p.reload(); await T.warte('window.FERTIG===1'); await js(() => { S.spielt = false; S.ruhig = true; sessionStorage.setItem('josan-planspiel-josan-an', '1'); });
  /* Die Antwort der Probe spricht wie die echte (App: stadtSprechen/antwort.js): derselbe Tag wie die Frage, derselbe Name der Baustelle wie im Knopf „Fall ansehen“, ruhige Zeilen, der beste Weg. */
  const l = await js(() => faelle().map(f => f.id)), ziel = l[1] || l[0];
  const wo = await js(z => { const f = FALL.find(x => x.id === z), t = KLAR.titel(f), m = /(Heute|Morgen|Übermorgen)/.exec(t); return { tag: m ? m[1] : 'Heute', ort: (/^([^:]{2,60}): /.exec(t) || ['', 'die Baustelle'])[1] }; }, ziel);
  const frage = `Zeig mir, was ${wo.tag.toLowerCase()} gefährlich ist.`;
  const antwort = (mehr = {}) => ({ titel: `${wo.tag}: 31 Std. Arbeit in Gefahr, 2 Schichten. Zuerst: ${wo.ort}, 06:00 Uhr.`, saetze: ['Soll ich dort einen Ersatz suchen?'], karten: [{ name: `${wo.ort} · 06:00–14:00 Uhr`, zahl: '16 Std.', zeilen: ['Es fehlt ein Fahrzeug.', 'Daran hängt: Fuhrpark, Einsatzleitung.', 'Dran: Fuhrpark · Frist 06:00 Uhr.', 'Bester Weg: 1 Fahrzeug wechselt (16 Std. gerettet).'] }], grenzen: ['Gerechnet, nicht ausgeführt. Du entscheidest.'], knoepfe: [{ text: 'Öffnen', ziel: { fall: ziel } }], fragen: [{ text: 'Weiter: nächste Schicht', frage: 'Mach weiter' }], quelle: { art: 'gefahr' }, gelesen: null, alt: false, ...mehr });
  const frag = async (a) => { await js(f => JOSAN.schicken(f), frage); await T.p.waitForTimeout(200); const nr = (await T.letzte('josan-hier') || {}).nr; await T.app({ von: 'josan-app', art: 'josan-hier-stand', nr, stand: 'antwort', antwort: a }, 700); return nr; };
  const lage = () => js(() => ({ fall: S.fall, folgen: S.folgen, modus: S.modus, offen: document.getElementById('fenster').open, titel: (document.querySelector('#fenster [data-jo="da"] .sprich') || {}).innerText || '', px: S.px, py: S.py, haus: S.haus }));
  /* 1 · ohne zeig: Die Antwort steht da, die Stadt bleibt, wo sie war */
  await T.tu('fallId:' + l[0]); const vor = await lage(); const nr1 = await frag(antwort()); const a1 = await lage();
  pruefe('Die Frage ging an die App', nr1 > 0); pruefe('ohne zeig: Antwort im Fenster', a1.offen && /31 Std/.test(a1.titel)); pruefe('ohne zeig: Fall und Folgen unverändert', a1.fall === vor.fall && !a1.folgen);
  /* 2 · mit zeig: derselbe Text, und die Stadt geht hin */
  await frag(antwort({ zeig: { fall: ziel } })); const a2 = await lage(); await T.bild('zeig-fall');
  pruefe('mit zeig: der Fall ist gewählt', a2.fall === ziel, a2.fall); pruefe('mit zeig: Was daran hängt ist an', a2.folgen === 1); pruefe('mit zeig: Jetzt', a2.modus === 0); pruefe('mit zeig: das Fenster von Josan bleibt offen', a2.offen && /31 Std/.test(a2.titel));
  const r = await js(() => { const f = document.getElementById('fenster').getBoundingClientRect(), k = document.getElementById('welt').getBoundingClientRect(); return { cls: document.getElementById('fenster').className, frei: innerWidth > 950 ? (f.left - k.left) / k.width : f.top / innerHeight }; });
  pruefe('mit zeig: das Fenster steht am Rand', /josanrand/.test(r.cls)); pruefe('mit zeig: die Stadt bleibt zu sehen (mindestens 45 % frei)', r.frei >= .45, String(Math.round(r.frei * 100)));
  /* 3 · dieselbe Antwort ein zweites Mal geschickt (die Bühne liefert doppelt): kein zweiter Sprung */
  await js(() => { act('folgenZu'); }); const nrX = (await T.letzte('josan-hier')).nr; await T.app({ von: 'josan-app', art: 'josan-hier-stand', nr: nrX, stand: 'antwort', antwort: antwort({ zeig: { fall: ziel } }) }, 400); pruefe('eine Antwort, ein Sprung', (await lage()).folgen === 0);
  /* 4 · ein Fall, den es nicht gibt, und ein Ziel in fremder Form: nichts geschieht, kein Fehler */
  await frag(antwort({ zeig: { fall: 'gibt-es-nicht' } })); const a4 = await lage(); pruefe('unbekannter Fall: die Stadt bleibt', a4.fall === ziel && a4.offen);
  pruefe('fremde Form: false', await js(() => SPRICH.zeig({ irgendwas: 1 }) === false && SPRICH.zeig(null) === false));
  /* 5 · ein Haus: Die Karte fliegt hin, das Haus geht nicht auf */
  const v5 = await lage(); await frag(antwort({ zeig: { haus: 'fuhrpark' } })); const a5 = await lage(); await T.bild('zeig-haus');
  pruefe('Haus: die Karte hat sich bewegt', a5.px !== v5.px || a5.py !== v5.py); pruefe('Haus: kein Haus offen, Fenster offen', !a5.haus && a5.offen);
  /* 6 · „Was wäre, wenn … fehlt?“: Die Annahme steht in der Simulation, die Tafel zeigt Vorher und Nachher (dieselbe Rechnung wie Josans Antwort) ; ein unbekannter Name ändert nichts */
  const wer = await js(() => { const K = ZUSATZ.kern, i = K.p.find(x => x >= 0 && MA[x] && MA.filter(m => m.n === MA[x].n).length === 1); return { i, n: MA[i].n }; });
  await js(() => { AN.leeren(); }); await frag(antwort({ titel: 'Fällt die Person aus, reißt das 8 Std. auf, in 1 Schicht.', zeig: { ausfall: { wie: 'person', name: 'Gibt Es Nicht' } } })); pruefe('Ausfall, unbekannter Name: keine Annahme', await js(() => AN.zahl() === 0));
  await frag(antwort({ titel: 'Fällt die Person aus, reißt das 8 Std. auf, in 1 Schicht.', zeig: { ausfall: { wie: 'person', name: wer.n } } })); await T.rechnet(); const a6 = await js(i => ({ an: !!AN.aus[i], zahl: AN.zahl(), modus: S.modus, sim: S.sim, offen: document.getElementById('fenster').open, cls: document.getElementById('fenster').className }), wer.i); await T.bild('zeig-ausfall');
  pruefe('Ausfall: die Annahme steht', a6.an && a6.zahl === 1); pruefe('Ausfall: Simulation, „Was wäre wenn?“', a6.modus === 2 && a6.sim === 6, a6.modus + '/' + a6.sim); pruefe('Ausfall: die Probe steht an der Tafel, kein Fenster davor', !a6.offen && await js(() => /Probe mit 1 Annahme/.test(document.body.innerText)));
  await js(() => { AN.leeren(); });
  /* 7 · „Zeig mir …“ im Assistenten der App: Das Ziel kommt mit zeig → der Fall UND seine Kette; ohne zeig → nur der Fall, wie bisher */
  await js(() => { document.getElementById('fenster').close(); act('folgenZu'); });
  await js(z => { dispatchEvent(new CustomEvent('ps-app', { detail: { art: 'josan-ziel', ziel: { fall: z } } })); }, ziel); await new Promise(r => setTimeout(r, 700)); const a7 = await lage(); pruefe('Ziel aus der App ohne zeig: der Fall, keine Kette', a7.fall === ziel && !a7.folgen);
  await js(z => { dispatchEvent(new CustomEvent('ps-app', { detail: { art: 'josan-ziel', ziel: { fall: z, zeig: true } } })); }, ziel); await new Promise(r => setTimeout(r, 900)); const a8 = await lage(); await T.bild('zeig-aus-app');
  pruefe('Ziel aus der App mit zeig: der Fall und Was daran hängt', a8.fall === ziel && a8.folgen === 1 && a8.modus === 0);
  await js(() => { document.getElementById('fenster').close(); }); await T.tu('fallId:' + ziel); await T.tu('folgen', 600); await T.bild('kette-ohne-fenster');
  /* 7b · „Simulation“ auf der Startseite von Wily: Die Stadt steht in der Simulation, auch wenn gerade ein Haus offen ist */
  const m7 = await js(() => { document.getElementById('fenster').close(); act('modus:0'); act('haus:fuhrpark'); dispatchEvent(new CustomEvent('ps-app', { detail: { art: 'josan-ziel', ziel: { modus: 'simulation' } } })); return { modus: S.modus, haus: S.haus, an: (document.querySelector('[data-do="modus:2"].an, [data-do="modus:2"][aria-current], [data-do="modus:2"][aria-pressed="true"]') || {}).innerText }; }); await T.bild('start-simulation');
  pruefe('„Simulation“ von der Startseite: Die Stadt steht in der Simulation, kein Haus davor', m7.modus === 2 && !m7.haus, JSON.stringify(m7)); await js(() => act('modus:0'));
  /* 8 · Wily öffnen, während „Das brennt“ an der Tafel steht: sein erster Satz ist der erste Fall der Tafel; mit offenem Fall bleibt er bei diesem */
  for (const p of ['gf', 'el', 'fp']) {
    const r = await js(q => { document.getElementById('fenster').close(); act('profil:' + q); S.modus = 0; S.haus = ''; S.folgen = 0; S.ueb = 1; S.uebw = ''; const l = faelle(); if (!l.length) return null; S.fall = l[l.length - 1].id; malen({ alles: true }); const zeile = document.querySelector('.uebers .uebf'), id = zeile && zeile.dataset.id; act('josan'); const t = (document.querySelector('#fenster .sprich') || {}).innerText || ''; return { id, erster: SPRICH.erster().id, fall: S.fall, passt: !!id && t.trim().startsWith(KLAR.titel(FALL.find(f => f.id === id))), t: t.slice(0, 90) }; }, p);
    pruefe(`Wily beginnt mit dem ersten Fall der Tafel (${p})`, !!r && r.id === r.erster && r.fall === r.id && r.passt, JSON.stringify(r)); if (p === 'gf') await T.bild('wily-erster-fall');
  }
  const o8 = await js(() => { document.getElementById('fenster').close(); act('profil:gf'); const l = faelle(), z = l[l.length - 1].id; fallSetzen(z, null); act('josan'); const t = (document.querySelector('#fenster .sprich') || {}).innerText || ''; return S.fall === z && t.trim().startsWith(KLAR.titel(FALL.find(f => f.id === z))); });
  pruefe('Mit offenem Fall spricht Wily von diesem', o8);
  /* 9 · „Mach das“ im Fenster: der Auftrag geht in den Assistenten; ohne Vorschlag bleibt es eine Frage an die Stadt; „Nein“ schließt */
  await js(() => document.getElementById('fenster').close()); const auftrag = 'Such einen Ersatz für Probe Person am 25.12.2026 in Probestadt', mit = () => antwort({ fragen: [{ text: 'Ja, Ersatz suchen', frage: auftrag }, { text: 'Weiter: nächste Schicht', frage: 'Mach weiter' }] });
  for (const wort of ['Mach das', 'Ja, mach das.', 'ok']) { const vor9 = (await T.letzte('josan-frage') || {}).nr || 0; await frag(mit()); await js(w => { document.getElementById('josanText').value = w; act('josanFrage:eigen'); }, wort); await T.p.waitForTimeout(200); const m = await T.letzte('josan-frage') || {}; pruefe(`„${wort}“: der Auftrag geht in die App`, m.nr > vor9 && m.text === auftrag, JSON.stringify(m)); }
  { const vor9 = (await T.letzte('josan-frage') || {}).nr; await frag(mit()); await js(() => JOSAN.schicken('Nein')); pruefe('„Nein“: das Fenster ist zu, nichts geht hinaus', await js(() => !document.getElementById('fenster').open) && (await T.letzte('josan-frage')).nr === vor9);
    await frag(antwort()); await js(() => JOSAN.schicken('Mach das')); await T.p.waitForTimeout(200); pruefe('ohne Vorschlag: „Mach das“ ist eine Frage wie bisher', (await T.letzte('josan-hier')).text === 'Mach das' && (await T.letzte('josan-frage')).nr === vor9); }
});
