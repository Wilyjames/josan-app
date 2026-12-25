// „Einstellungen“ nach Themen (einst-themen.js ; REGLER-100-1225.md Nr. 4 ; Schalter zwilling:dossier_1225). Ausgegeben werden nur Zahlen und Kennungen, nie Namen.
//   PS_NUR=1440 PS_DIREKT=… PS_APP_DATEN=… node abnahme/test-75-einst-themen.mjs
import { mitD3, probe } from './lib.mjs';
if (!process.env.PS_DIREKT) { console.log('Diese Probe läuft an der direkten Seite: PS_DIREKT und PS_APP_DATEN setzen'); process.exit(2); }
const ok = await probe('test-75-einst-themen', null, async T => {
  const { p, js, pruefe } = T, w = ms => p.waitForTimeout(ms);
  mitD3.ruhe = true; delete mitD3.dossier1225; await p.reload(); await w(1500); await js(() => act('einstAlle'));
  pruefe('ohne Schalter bleibt „Alle Einstellungen“', await js(() => !EINTHEMA.an && !document.querySelector('#tafelR .et') && /Alle Einstellungen/.test(document.getElementById('tafelR').innerText)));
  mitD3.dossier1225 = true; await p.reload(); await w(1500); await js(() => act('einstAlle')); await w(200);
  const A = await js(() => { const B = EINTHEMA.bau(), l = B.flat(2), Z = EINST.Z, k = l.map(q => q.a + (q.a === 'r' ? q.x[0] : q.i)); return { n: l.length, soll: Z.r.length + Z.kat.length + (BETR.da ? BETR.n - EINTHEMA.nDoppelt : 0), ein: new Set(k).size, themen: document.querySelectorAll('#tafelR .ett:not(.klein) button').length, voll: B.filter(t => t.flat().length).length, wege: [...document.querySelectorAll('#tafelR .ett.klein button')].map(b => b.dataset.do) }; });
  pruefe('jede Einstellung steht genau einmal in einem Thema', A.n === A.soll && A.ein === A.n, `${A.n} ${A.soll} ${A.ein}`); pruefe('jedes Thema mit Werten steht da', A.themen === A.voll && A.voll > 8, `${A.themen} ${A.voll}`); pruefe('die Ansichten nach Art bleiben erreichbar', [1, 2, 3, 4, 5, 6, 7, 8].every(i => A.wege.includes('eTab:' + i)), A.wege.join());
  pruefe('„Stunden in der Bilanz“ steht bei Geld und Bilanz, wie in der App', await js(() => { const i = EINTHEMA.bau().findIndex(t => t.flat().some(q => q.a === 'r' && q.x[0] === 'soll.glied.7')); return i >= 0 && EINTHEMA.THEMA[i][0] === 'Geld und Bilanz'; }));
  const C = await js(async () => { const o = { leer: 0, wort: [], null0: [], breit: 0, offen: 0, zahl: 0, wirkt: 0 }, t = document.getElementById('tafelR'), warte = ms => new Promise(r => setTimeout(r, ms));
    for (let i = 0; i < EINTHEMA.THEMA.length; i++) { act('eThema:' + i); const teile = [...t.querySelectorAll('[data-do^="eTeil"]')].map(b => b.dataset.do); for (const d of ['', ...teile]) { if (d) act(d); await warte(5);
      for (const z of t.querySelectorAll('.etk')) { o.zahl++; const n = z.querySelector('strong').textContent.trim(), v = z.querySelector('b').textContent.trim(), s = (z.querySelector('small') || {}).textContent || ''; if (!n || !v) o.leer++; if (/undefined|NaN|\[object/.test(n + v + s)) o.wort.push(i); if (/betrifft 0|(^| )0 Schicht/.test(s)) o.null0.push(i); if (/betrifft|darunter|warte/.test(s)) o.wirkt++; }
      if (t.scrollWidth > t.clientWidth + 1) o.breit++; } } return o; });
  pruefe('jede Zeile hat Name und Wert', C.zahl > 200 && !C.leer && !C.wort.length, `${C.zahl} Zeilen, ${C.leer} leer`); pruefe('nie „betrifft 0“', !C.null0.length && C.wirkt > 5, `${C.wirkt} mit Wirkung`); pruefe('nichts läuft aus der Tafel', !C.breit, C.breit);
  const D = await js(async () => { const R = EINST.Z.r, r = R.find(x => x[0] === 'frist.vorwarnung.fahrzeug_tuev_laeuft_ab#1'), i = R.indexOf(r), t = document.getElementById('tafelR'), warte = () => new Promise(x => setTimeout(x, 40)), z = () => t.querySelector('.etz.auf'); act('eThema:5'); act('eAuf:r' + i); await warte();
    const o = { satz: !!z().querySelector('.etd p'), knoepfe: z().querySelectorAll('[data-do^="eDreh"]').length, vor: EINTHEMA.betrifft(r[0], r[6]), viel: EINTHEMA.betrifft(r[0], 4000) }; const auf = () => z().querySelector('[data-do$=":1"][data-do^="eDreh"]'); for (let k = 0; k < 3 && auf() && !auf().disabled; k++) auf().click(); await warte();
    o.neu = Object.keys(EINST.P.w).length; o.wert = z().querySelector('.etk b').textContent; o.heute = z().querySelector('.etk small').textContent.includes('heute ' + r[7]); const b = z().querySelector('[data-do^="eWeg"]'); o.rueck = !!b; if (b) b.click(); await warte(); o.danach = Object.keys(EINST.P.w).length; o.wieder = z().querySelector('.etk b').textContent === r[7]; o.war = r[7]; return o; });
  pruefe('eine offene Zeile: ein Satz, weniger und mehr', D.satz && D.knoepfe >= 2, `${D.knoepfe}`); pruefe('ändern zeigt sofort neuen Wert und den von heute', D.neu === 1 && D.wert !== D.war && D.heute, `${D.war} → ${D.wert}`); pruefe('die Wirkung rechnet mit dem neuen Wert', D.vor !== D.viel, `${D.vor} | ${D.viel}`); pruefe('„Rückgängig“ holt den Wert zurück', D.rueck && !D.danach && D.wieder);
  await js(() => act('einstAlle')); await p.fill('#tafelR [data-esuch]', 'bestätigung'); await w(500);
  const S1 = await js(() => ({ n: document.querySelectorAll('#tafelR .etk').length, da: document.activeElement.matches('[data-esuch]') })); pruefe('die Suche findet über alle Themen und behält das Feld', S1.n > 3 && S1.da, S1.n);
  await p.fill('#tafelR [data-esuch]', 'qqqzz'); await w(500); pruefe('nichts gefunden: ein Satz', await js(() => /keine Einstellung/.test(document.getElementById('tafelR').innerText)));
  await js(() => act('eThema:0')); await w(100); pruefe('ein Thema öffnen schließt die Tastatur', await js(() => !document.activeElement.matches('[data-esuch]')));
  await js(() => act('eTab:8')); await w(100); pruefe('Stand und Herkunft stehen noch da', await js(() => /Alle Einstellungen/.test(document.getElementById('tafelR').innerText) && !!document.querySelector('#tafelR [data-do^="einseite"]')));
  await js(() => { act('einstAlle'); }); await T.bild('themen');
});
process.exit(ok ? 0 : 1);
