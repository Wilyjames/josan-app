// Abnahme 07 · Wiedergabe, bestätigter Stand und Vorhersage sind überall unterscheidbar. Reißt der Datenstrom ab, steht die letzte empfangene Angabe da.
// Erwartet: drei Zustände mit eigenem Wort, eigener Farbe und eigener Linie (durchgezogen oder gepunktet) ; die Wiedergabe läuft weiter ;
//           „Verbindung trennen (Probe)“ hält alles an und nennt Tag und Uhrzeit des letzten empfangenen Eintrags ; „Wieder verbinden“ meldet Neueres,
//           „nachholen“ holt es in einem Schritt ; die Vorschau nennt je Zeitraum Grundlage, Annahmen, Rechenzeit und Unbekanntes, die Uhr steht bei 46 % des Weges ;
//           „Vorhersage gegen Ist“ rechnet eine gemessene Woche mit dem Rechenkern der App noch einmal vor: vorhergesagt, eingetroffen, Abweichung.
//           „+1 Std.“: Jede rote Zeile mit gerechnetem Fall nennt dieselben Stunden und denselben frühesten Beginn wie die Simulation dieses Falls ;
//           mit einer Annahme ändern sich beide zusammen ; die übrigen Zeilen heißen „laut Vorschau der App, auf derselben Kopie gerechnet“ (direkt: „mit demselben Stand“).
// Direkt (PS_DIREKT): Oben steht „Direkt“ mit der Zeit der letzten Lesung statt „Nicht verbunden“, und die Tafel sagt, wann aus der App gelesen wurde.
// Ausgaben: nur Zähler, Daten und Uhrzeiten, kein Name.
import { probe, HIER, probeUhr, direktDa } from './lib.mjs'; import fs from 'node:fs'; import path from 'node:path';
const ALLE = [];
const gut = await probe('test-07', process.argv[2], async (T) => {
  /* jede einzelne Probe mit ihrem Messwert mitschreiben: abnahme/bilder/test-07-proben.txt */
  const zeilen = [], pr = T.pruefe; T.pruefe = (was, wahr, mehr = '') => { zeilen.push((wahr ? 'erfüllt   ' : 'NICHT     ') + was + (mehr ? '   [' + mehr + ']' : '')); pr(was, wahr, mehr); };
  const lage = () => T.js(() => { const q = s => document.querySelector(s), t = s => (q(s) ? q(s).innerText.replace(/\s+/g, ' ').trim() : ''), L = S.live; return { band: t('#zband'), bandK: q('#zband').className, chip: [...document.querySelectorAll('#zband .zchip')].map(e => e.className.replace('zchip ', '')).join(' '), zst: t('#zst'), zstK: q('#zst').dataset.k || '', uhrT: t('#uhrT'), uhrZ: t('#uhrZ'), werte: t('#werte'), i: L ? L.i : -1, halt: L ? !!L.halt : null, aus: L && L.aus ? { bei: L.aus.bei, echt: L.aus.echt, da: !!L.aus.da } : null, n: document.body.innerText.split('Live').length - 1, modiAn: document.querySelectorAll('#modi .an').length, mode: getComputedStyle(document.documentElement).getPropertyValue('--mode').trim().toLowerCase() }; });
  const hin = async (sel) => { const y = await T.js((s) => { const e = document.querySelector(s), a = document.getElementById('seite'); return e && a ? Math.max(0, Math.round(e.getBoundingClientRect().top - a.getBoundingClientRect().top + a.scrollTop - 12)) : 0; }, sel); await T.zeig(sel, T.klein ? 0 : y); if (T.klein) await T.js(() => scrollBy(0, -12)); await T.p.waitForTimeout(120); };
  const still = () => T.warte(`document.getElementById('toast').hidden`, 20000);
  const oben = async () => { await T.js(() => { scrollTo(0, 0); const a = document.getElementById('seite'); if (a) a.scrollTop = 0; }); await T.p.waitForTimeout(150); };
  await T.tu('profil:gf'); await T.tu('modus:0'); await T.rechnet();

  /* ---- 1 · Bestätigter Stand ---- */
  const j = await lage(), U = await probeUhr(T), KOP = direktDa ? `Gelesen aus der App: ${U.datum}, ${U.um} Uhr.` : `Kopie vom ${U.datum}, ${U.um} Uhr`, BEST = `Bestätigter Stand ${U.um} Uhr`;
  /* Neu (KARTE, 23.12.): EINE Zeile zum Stand, oben im Kopf. Verbunden heißt sie „Live · Stand 09:25“, ohne Sekunden, und nur in „Jetzt“. Über den Zahlen steht kein zweiter Stand mehr. */
  T.pruefe(direktDa ? 'Jetzt: oben steht „Live“ und die Uhrzeit der letzten Lesung, ohne Sekunden' : 'Jetzt: oben steht „Nicht verbunden“ und das Datum der Kopie', direktDa ? /^Live/.test(j.band) && j.band.includes('Stand ' + U.um) && !/\d\d:\d\d:\d\d/.test(j.band) : /Nicht verbunden|^Kopie/.test(j.band) && j.band.includes(U.um), j.band);
  T.pruefe('Jetzt: Der Stand steht genau einmal da: eine Zeile, nicht drei', j.chip === 'k-best' && !/Du siehst|Bestätigter Stand/.test(j.band) && await T.js(() => document.getElementById('zst').getClientRects().length === 0), j.chip);
  T.pruefe('Jetzt: Die Zahlen sind der bestätigte Stand', j.zstK === 'best', j.zstK);
  T.pruefe(direktDa ? 'Das Wort „Live“ steht genau einmal da: in dieser Zeile' : 'Das Wort „Live“ steht nirgends', j.n === (direktDa ? 1 : 0), j.n + ' Mal');
  await oben(); await T.bild('bestaetigt');

  /* ---- 2 · Wiedergabe: Sie läuft, alles ändert sich zusammen ---- */
  await T.tu('live'); for (let k = 0; k < 4 && await T.js(() => S.tempo !== 4); k++) await T.tu('tempo', 80);
  const w0 = await lage(), wt = await T.js(() => ({ knopf: document.querySelector('#ebenen .live').innerText.trim(), an: document.querySelector('#ebenen .live').classList.contains('an'), tafel: document.getElementById("tafelR").innerText, n: FAKT.length, von: S.live.von }));
  T.pruefe('Der Knopf unter „Ebenen“, „Andere Ansichten“, heißt „Wiedergabe“ und ist an', wt.knopf === 'Wiedergabe' && wt.an);
  T.pruefe('Wiedergabe: eigener Zustand in der Zeile, über den Zahlen und an der Uhr', w0.chip === 'k-wdg' && w0.zstK === 'wdg' && w0.uhrT === 'Wiedergabe', w0.chip + ' · ' + w0.zstK + ' · ' + w0.uhrT);
  T.pruefe('Wiedergabe: keine der vier Ansichten ist „an“, die Farbe ist das Blau des Vergangenen', w0.modiAn === 0 && w0.mode === '#83baff', w0.modiAn + ' an · ' + w0.mode);
  T.pruefe(direktDa ? 'Die Tafel sagt, wann aus der App gelesen wurde, und dass Neueres nach dem Beenden von selbst erscheint' : `Die Tafel sagt: nicht verbunden, ${KOP}`, wt.tafel.includes(KOP) && (direktDa ? /Neueres erscheint von selbst, sobald du die Wiedergabe beendest\./ : /nicht verbunden/).test(wt.tafel));
  if (direktDa) T.pruefe('Auch in der Wiedergabe steht das Wort „Live“ nirgends', w0.n === 0, w0.n + ' Mal');
  else T.pruefe('„Live“ steht genau einmal da: im Satz, wann die App dieses Wort zeigt', w0.n === 1 && /„Live“ nur, wenn die letzte Synchronisierung geprüft ist/.test(wt.tafel), w0.n + ' Mal');
  await T.warte(`S.live && S.live.i >= ${w0.i + 3}`, 20000); await T.p.waitForTimeout(150);
  const w1 = await lage(), e1 = await T.js(() => ({ z: FAKT[S.live.i].z, zaehler: document.querySelector('#tafelR .split small') ? document.querySelector('#tafelR .split small').innerText : '', liste: document.querySelectorAll('#tafelR .log.lauf').length }));
  T.pruefe('Die Wiedergabe läuft weiter', w1.i >= w0.i + 3, 'Eintrag ' + (w0.i + 1) + ' → ' + (w1.i + 1) + ' von ' + wt.n);
  T.pruefe('Uhr, Zahlen und Liste ändern sich zusammen mit dem Eintrag', w1.uhrZ === e1.z && w1.werte !== w0.werte && w1.werte.replace(/\s+/g, ' ').includes('Eintrag ' + (w1.i - wt.von + 1) + ' von') && e1.zaehler.startsWith(String(w1.i - wt.von + 1) + ' von'), 'Uhr ' + w1.uhrZ + ' · ' + e1.zaehler + ' · ' + e1.liste + ' Zeilen');
  await oben(); await T.bild('wiedergabe');

  /* ---- 3 · Der Datenstrom reißt ab (Probe): Alles bleibt stehen, die letzte empfangene Angabe steht da ---- */
  await T.tu('trennen'); const a0 = await lage(), soll = await T.js(() => { const e = FAKT[S.live.aus.bei]; return { text: e.tag + ' ' + e.z + ' Uhr', z: e.z }; });
  const at = await T.js(() => ({ letzt: document.getElementById('zbLetzt') ? document.getElementById('zbLetzt').innerText.trim() : '', getrennt: document.getElementById('rahmen').classList.contains('getrennt'), tafel: document.getElementById('tafelR').innerText, probe: !!document.querySelector('#zband .zprobe'), knopf: document.querySelector('#zband .zbk') ? document.querySelector('#zband .zbk').innerText.trim() : '', filter: getComputedStyle(document.getElementById('welt')).filter }));
  T.pruefe('Unterbrochen: Die Zeile meldet „Datenstrom unterbrochen“ und nennt es eine Probe', a0.bandK === 'aus' && /Datenstrom unterbrochen/.test(a0.band) && at.probe);
  T.pruefe('Die genannte Uhrzeit ist die des letzten empfangenen Eintrags', at.letzt === soll.text && a0.uhrZ === soll.z, 'Zeile: ' + at.letzt + ' · Uhr: ' + a0.uhrZ + ' · Eintrag: ' + soll.text);
  T.pruefe('In der Zeile steht „Letzte empfangene Angabe“ mit derselben Zeit', a0.zstK === 'aus' && a0.band.includes('Letzte empfangene Angabe') && a0.band.includes(soll.text), a0.band);
  T.pruefe('Die Tafel sagt, was fehlen kann, und dass der letzte Stand bleibt', /Was fehlen kann/.test(at.tafel) && /(Die Kopie|Der letzte Stand) bleibt erhalten/.test(at.tafel) && at.tafel.includes(soll.text));
  T.pruefe('Die Stadt ist als alter Stand zu erkennen (entfärbt)', at.getrennt && /saturate/.test(at.filter), at.filter);
  await T.p.waitForTimeout(3300);
  const a1 = await lage(), seit = await T.js(() => document.getElementById('zbSeit').innerText.trim());
  T.pruefe('Unterbrochen: Der Eintrag bleibt stehen', a1.i === a0.i && a1.i === a0.aus.bei, 'Eintrag ' + (a1.i + 1));
  T.pruefe('Unterbrochen: Uhr und Zahlen bleiben die der letzten empfangenen Angabe', a1.uhrZ === a0.uhrZ && a1.werte === a0.werte, a1.uhrZ);
  T.pruefe('Die Quelle läuft derweil weiter: Es gibt Neueres, das nicht ankommt', a1.aus.echt > a1.aus.bei, (a1.aus.echt - a1.aus.bei) + ' Einträge nicht angekommen');
  T.pruefe('Die Zeile zählt, seit wann nichts mehr ankommt', /^seit 0:0[2-9] Min\.$/.test(seit), seit);
  await T.js(() => { const z = document.getElementById('zug'); z.value = z.max; z.dispatchEvent(new Event('input', { bubbles: true })); }); await T.p.waitForTimeout(250);
  const a2 = await lage(); T.pruefe('Was nicht empfangen wurde, lässt sich auch mit dem Regler nicht ansehen', a2.i === a0.aus.bei && a2.uhrZ === a0.uhrZ, 'Eintrag ' + (a2.i + 1));
  await oben(); await T.bild('datenstrom-unterbrochen');

  /* ---- 4 · Wieder verbinden: Die Kopie bleibt, Neueres wird gemeldet, „nachholen“ holt es in einem Schritt ---- */
  await T.tu('verbinden'); const d0 = await lage(), dt = await T.js(() => ({ neu: document.getElementById('zbNeu') ? document.getElementById('zbNeu').innerText.trim() : '', letzt: document.getElementById('zbLetzt') ? document.getElementById('zbLetzt').innerText.trim() : '', knopf: document.querySelector('#zband .zbk') ? document.querySelector('#zband .zbk').innerText.trim() : '', tafel: document.getElementById('tafelR').innerText })), fehlt = d0.aus.echt - d0.aus.bei;
  T.pruefe('Wieder verbunden: Die Zeile meldet, wie viel Neueres es gibt', d0.bandK === 'da' && /Wieder verbunden/.test(d0.band) && dt.neu.startsWith(fehlt + ' Eintr'), dt.neu);
  T.pruefe('Die Kopie bleibt bis zum Nachholen: Stadt, Uhr und Zahlen zeigen noch den alten Stand', d0.i === a0.aus.bei && dt.letzt === soll.text && d0.uhrZ === a0.uhrZ && d0.werte === a0.werte);
  T.pruefe('Angeboten wird das Nachholen', dt.knopf.includes('nachholen') && /Es gibt Neueres/.test(dt.tafel), dt.knopf);
  await T.p.waitForTimeout(1600); const d1 = await lage(); T.pruefe('Nach dem Verbinden wächst der Rückstand nicht mehr', d1.aus.echt === d0.aus.echt);
  await oben(); await T.bild('wieder-verbunden');
  await T.tu('nachholen', 200); const n0 = await lage(), nt = await T.js(() => ({ karte: document.getElementById('zNach') ? document.getElementById('zNach').innerText.replace(/\s+/g, ' ') : '', marken: document.querySelectorAll('#tafelR .znh').length, z: FAKT[S.live.i].z, toast: document.getElementById('toast').hidden ? '' : document.getElementById('toast').innerText }));
  T.pruefe('Nachholen holt alles in einem Schritt', n0.i === d0.aus.echt && !n0.aus, 'Eintrag ' + (d0.i + 1) + ' → ' + (n0.i + 1));
  T.pruefe('Die Tafel fasst zusammen, was nachgeholt wurde', nt.karte.startsWith('Nachgeholt: ' + fehlt + ' Eintr') && nt.marken === Math.min(fehlt, 9), nt.marken + ' Zeilen „nachgeholt“');
  T.pruefe('Nach dem Nachholen gilt wieder der Zustand „Wiedergabe“, Uhr und Zahlen sind die des neuesten Eintrags', n0.chip === 'k-wdg' && n0.zstK === 'wdg' && n0.uhrZ === nt.z && n0.werte.replace(/\s+/g, ' ').includes('Eintrag ' + (n0.i - wt.von + 1) + ' von'), n0.uhrZ);
  await oben(); await T.bild('nachgeholt');
  await T.warte(`S.live && S.live.i > ${n0.i}`, 20000); T.pruefe('Danach läuft die Wiedergabe weiter', true);
  await T.tu('live'); const e0 = await lage(); T.pruefe(`Beenden: wieder der bestätigte Stand von ${U.um} Uhr`, !(await T.js(() => !!S.live)) && e0.chip === 'k-best' && e0.zstK === 'best' && e0.band.includes(U.um), e0.band);
  await T.warte(`document.getElementById('toast').hidden`, 20000);

  /* ---- 5 · Vorhersage: gepunktet, die Uhr steht ; je Zeitraum Grundlage, Annahmen, Rechenzeit, Unbekanntes ---- */
  /* erste Ansicht: je Zeitraum ein Risiko in klaren Worten, die Einzelheiten hinter „Mehr“ */
  await T.js(() => { S.vk = 0; S.vm = 0; S.hor = 0; }); await T.tu('modus:3'); await T.rechnet(); const erste = [];
  for (let i = 0; i < 5; i++) { await T.tu('hor:' + i, 250); erste.push(await T.js(() => { const an = document.querySelector('#tafelR .vhk.an'); return { t: document.getElementById('tafelR').innerText, k: [...document.querySelectorAll('#tafelR .vhk-k b')].map(e => e.innerText.trim()), an: an ? an.dataset.h : '', tun: [...document.querySelectorAll('#tafelR .tun button')].map(e => e.innerText.trim()), soll: VORAUSK.titel(S.hor), alle: VORAUSK.liste(S.hor).length, einzeln: !!document.querySelector('#tafelR .zdl') }; })); }
  T.pruefe('Vorschau auf einen Blick: fünf Karten, jede nennt ihr wichtigstes Risiko in Worten', erste.every((q, i) => q.k.length === 5 && q.an === String(i) && q.k.every(x => x.length > 12) && q.k[i] === q.soll), erste.map(q => q.alle).join(' · ') + ' Risiken je Zeitraum');
  T.pruefe('Vorschau auf einen Blick: keine internen Wörter und keine bloße Zahl von Fristen', erste.every(q => !/in Sicht|Bahnhof|Kette|Regelkreis|\d+ Fristen|\b\d{3} (?:SI|SA|BAE|HELFER|MO LF|BÜP|HIB)\b/.test(q.t)));
  T.pruefe('Vorschau auf einen Blick: erst der Knopf zum Handeln, dann „Zurück zu Jetzt“ ; die Einzelheiten stehen hinter „Mehr“', erste.every(q => /^(Das jetzt lösen|Zu[mr] \S|Zu den \S|Öffnen: \S)/.test(q.tun[0] || '') && q.tun[1] === 'Zurück zu Jetzt' && !q.einzeln), erste.map(q => q.tun[0]).join(' · '));
  await T.tu('hor:1', 200); await T.tu('vmehr', 200); T.pruefe('„Mehr zur Vorhersage“ öffnet Bestätigten Stand, Vorhersage und Grundlage', await T.js(() => !!document.querySelector('#tafelR .zdl') && !!document.querySelector('#tafelR .zchip.k-best') && !!document.querySelector('#tafelR .vkt')));
  /* Verlauf auf einen Blick: gruppierte Sätze, jeder Eintrag genau einmal, das Büro eingeklappt */
  await T.tu('modus:1', 400); await T.tu('verl:0', 300); const vl = await T.js(() => { const t = document.getElementById('tafelR').innerText, je = TAGL.map((q, i) => { const l = VERLAUFK.vonTag(i), g = VERLAUFK.gruppen(l), alle = [...g.bau, ...g.buero].flatMap(x => x.l.map(e => e.i)); return { n: l.length, z: g.bau.length + g.buero.length, ok: alle.length === l.length && new Set(alle).size === l.length }; }); return { t, je, zeilen: document.querySelectorAll('#tafelR .vc').length, buero: !!document.querySelector('#tafelR [data-do="vbuero"][aria-expanded="false"]'), tage: document.querySelectorAll('#tafelR .vtage [data-do^="tag:"]').length }; });
  T.pruefe('Verlauf auf einen Blick: „Was ist passiert?“, ein Satz zum Tag, Zeilen mit Uhrzeit, Büro und App eingeklappt', /Was ist passiert\?/.test(vl.t) && vl.zeilen > 0 && vl.buero && vl.tage >= 1, vl.zeilen + ' Zeilen, ' + vl.tage + ' Tage zur Wahl');
  T.pruefe('Verlauf: Kein Eintrag geht verloren und keiner steht doppelt, gleiche Sachen sind eine Zeile', vl.je.every(q => q.ok) && vl.je.reduce((n, q) => n + q.z, 0) < vl.je.reduce((n, q) => n + q.n, 0) / 2, vl.je.reduce((n, q) => n + q.n, 0) + ' Einträge in ' + vl.je.reduce((n, q) => n + q.z, 0) + ' Zeilen');
  T.pruefe('Verlauf: keine internen Wörter', !/in Sicht|Bahnhof|Kette|Regelkreis|Eintrag \d+ von|\b\d{3} (?:SI|SA|BAE|HELFER|MO LF|BÜP|HIB)\b/.test(vl.t));
  await oben(); await T.bild('verlauf-auf-einen-blick');
  await T.js(() => { S.vk = 0; S.hor = 2; S.vm = 1; }); await T.tu('modus:3'); await T.rechnet(); const v0 = await lage();
  const vk = await T.js(() => { const q = s => document.querySelector(s), uhr = [...document.querySelectorAll('#komK .zuhr')], weg = [...document.querySelectorAll('#komK .zweg')];
    const ab = weg.map((p, k) => { const u = uhr[k], m = u && /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(u.getAttribute('transform')), L = p.getTotalLength(), z = p.getPointAtLength(L * .46); return m ? Math.hypot(z.x - m[1], z.y - m[2]) : 999; });
    return { zvor: q('#zeit').classList.contains('zvor'), gleis: getComputedStyle(q('#gleis')).backgroundImage.slice(0, 15), marken: [...document.querySelectorAll('#marken button')].map(e => e.innerText.trim()), stand: q('#jetztM').hidden ? '' : q('#jetztM').dataset.t, uhren: uhr.length, bei: [...new Set(uhr.map(u => u.dataset.bei))].join(','), wege: weg.length, strich: [...new Set(weg.map(p => p.getAttribute('stroke-dasharray')))].join('|'), abstand: Math.max(0, ...ab), akteure: getComputedStyle(q('#akteure')).display,
      vorZahl: document.querySelectorAll('#tafelR .zbhf strong.zv').length, bestZahlGepunktet: document.querySelectorAll('#tafelR .kz3 .kz b.zv').length, tafelK: [...new Set([...document.querySelectorAll('#tafelR .zchip')].map(e => e.className.replace('zchip ', '')))].join(' '), ziel: q('#tafelR .tun button') ? q('#tafelR .tun button').innerText.trim() : '' }; });
  T.pruefe('Vorschau: Die Zeile heißt „Vorhersage“, die Zahlen oben links bleiben der bestätigte Stand', v0.chip === 'k-vor' && /^Vorhersage/.test(v0.band) && v0.zstK === 'best' && v0.uhrT === 'Vorhersage', v0.chip + ' · ' + v0.band);
  T.pruefe('Zeitleiste der Vorschau: gepunktet, fünf Zeiträume, links der bestätigte Stand', vk.zvor && /radial/.test(vk.gleis) && vk.marken.join('|') === '+1 Std.|Heute|7 Tage|30 Tage|90 Tage' && vk.stand === 'Stand ' + U.um, vk.marken.join(' · '));
  T.pruefe('Karte: gepunktete Spur, nichts fährt', vk.wege > 0 && vk.strich === '1 15' && vk.akteure === 'none', vk.wege + ' Spuren');
  T.pruefe('Karte: Auf jedem Vorschlag steht eine Uhr bei 46 % der Strecke', vk.uhren === vk.wege && vk.bei === '0.46' && vk.abstand < 3, vk.uhren + ' Uhren · größter Abstand vom 46-%-Punkt ' + vk.abstand.toFixed(2) + ' px');
  T.pruefe('Tafel: „Bestätigter Stand“ und „Vorhersage“ stehen getrennt, jede vorhergesagte Zahl ist gepunktet unterstrichen', /k-best/.test(vk.tafelK) && /k-vor/.test(vk.tafelK) && vk.vorZahl >= 1 && vk.bestZahlGepunktet === 0, vk.vorZahl + ' vorhergesagte Zahlen');
  T.pruefe('Knopf zum betroffenen Bereich oder zum Fall', /^(Das jetzt lösen|Zu[mr] \S|Zu den \S|Öffnen: \S)/.test(vk.ziel), vk.ziel);
  await oben(); await T.bild('vorhersage-7-tage');
  await T.tu('zstand'); const dz = await T.js(() => [...document.querySelectorAll('#fenster .zerkl .zchip')].map(e => { const c = getComputedStyle(e); return [e.querySelector('b').innerText, c.color, c.borderTopStyle]; }));
  T.pruefe('Drei Zustände: drei Wörter, drei Farben, nur die Vorhersage ist gestrichelt', dz.length === 3 && dz.map(q => q[0]).join('|') === 'Bestätigter Stand|Wiedergabe|Vorhersage' && new Set(dz.map(q => q[1])).size === 3 && dz.map(q => q[2]).join('|') === 'solid|solid|dashed', dz.map(q => q[0] + ' ' + q[2]).join(' · '));
  await T.bild('drei-zustaende'); await T.tu('zu');
  const hz = []; for (let i = 0; i < 5; i++) { await T.tu('hor:' + i, 220); hz.push(await T.js(() => ({ dt: [...document.querySelectorAll('#tafelR .zdl dt')].map(e => e.innerText.trim()).join('|'), dd: [...document.querySelectorAll('#tafelR .zdl dd')].map(e => e.innerText.trim().length), ann: document.getElementById('zAnn') ? document.getElementById('zAnn').innerText : '', uhrZ: document.getElementById('uhrZ').innerText.trim(), best: !!document.querySelector('#tafelR .zchip.k-best'), vor: !!document.querySelector('#tafelR .zchip.k-vor') }))); }
  T.pruefe('Jeder der fünf Zeiträume nennt Grundlage, Annahmen, Rechenzeit und Unbekanntes', hz.every(q => q.dt.replace('|Regel', '') === 'Grundlage|Annahmen|Gerechnet|Unbekannt' && q.dd.every(n => n > 10) && q.best && q.vor), hz.map(q => q.uhrZ).join(' · '));
  T.pruefe('Ohne Annahmen steht da: Ausgangsplan', hz.every(q => /Ausgangsplan/.test(q.ann)));
  await T.tu('los', 250); T.pruefe('Der große Knopf geht einen Zeitraum weiter und kehrt nach 90 Tagen zum ersten zurück', await T.js(() => S.hor === 0));
  await T.zeig('#tafelR'); await T.bild('vorhersage-naechste-stunde');
  await T.tu('hor:2'); await hin('#tafelR .zdl'); await T.bild('vorhersage-worauf-das-beruht');
  /* die Annahmen der Probe: geteilter Stand */
  await T.js(() => AN.setze('aus', 7, 1)); await T.p.waitForTimeout(250); const r0 = await T.js(() => ({ ann: document.getElementById('zAnn').innerText, laeuft: R.laeuft, band: !!document.querySelector('#tafelR .anband') }));
  T.pruefe('Mit einer Annahme: Solange gerechnet wird, steht keine alte Zahl da', r0.laeuft === 0 || /Wird neu gerechnet/.test(r0.ann), r0.laeuft ? 'rechnet' : 'schon fertig');
  await T.rechnet(); const r1 = await T.js(() => ({ ann: document.getElementById('zAnn').innerText, probe: document.getElementById('zProbe') ? document.getElementById('zProbe').innerText.replace(/\s+/g, ' ') : '', band: [...document.querySelectorAll('#tafelR .anband')].map(e => e.className).join(' | '), vorZahl: [...document.querySelectorAll('#tafelR .zbhf strong.zv')].map(e => e.innerText).join('|') }));
  T.pruefe('Mit einer Annahme: „mit deiner Annahme“, als lila Probe neben der Vorhersage', /mit deiner Annahme/.test(r1.ann) && /^Probe mit deiner Annahme: In dieser Woche/.test(r1.probe) && /offen in \d+ Schicht/.test(r1.probe), r1.probe.replace(/^Probe /, '').slice(0, 96));
  T.pruefe('Die Karten rechnen mit der Annahme und sagen es ; die Einzelheiten zeigen den echten Stand und sagen es', /anband neu/.test(r1.band) && /anband echt/.test(r1.band), r1.band);
  await hin('#zProbe'); await T.bild('vorhersage-mit-annahme');
  await T.tu('anleer'); await T.rechnet(); const r2 = await T.js(() => ({ ann: document.getElementById('zAnn').innerText, vorZahl: [...document.querySelectorAll('#tafelR .zbhf strong.zv')].map(e => e.innerText).join('|') }));
  T.pruefe('Zurückgesetzt: wieder Ausgangsplan ; die Vorhersage selbst hat sich durch die Probe nie geändert', /Ausgangsplan/.test(r2.ann) && r2.vorZahl === r1.vorZahl && (await T.js(() => AN.zahl() === 0)), r2.vorZahl);

  /* ---- 5b · „+1 Std.“: Stunden und frühester Beginn sind die der Simulation ; mit einer Annahme ändern sich beide zusammen ---- */
  const zuStunde = async () => { await T.js(() => { S.vk = 0; S.hor = 0; }); if (await T.js(() => S.modus !== 3 || !!S.haus)) await T.tu('modus:3'); else await T.tu('hor:0', 200); };
  /* was auf der Tafel der Vorschau steht: je rote Zeile Art, Stunden, Beginn, Bezeichnung, Knöpfe (kein Name) */
  const stunde = () => T.js(() => [...document.querySelectorAll('#tafelR .zvk')].map((e, k) => { const t = e.innerText.replace(/\s+/g, ' '), m = /Ohne Handeln gehen (?:ab (\d\d:\d\d) Uhr )?([\d.,]+ Std\.) verloren\.(?: Die Schicht läuft seit (\d\d:\d\d) Uhr\.)?/.exec(t), q = RE.m.kommt.k.h[0].rot[k];
    return { k, laeuft: /^\s*Schicht läuft/.test(t), art: e.dataset.art, fall: e.dataset.fall || '', o: e.dataset.o == null ? null : +e.dataset.o, schicht: String(q[2]).replace(' Uhr', ''), zahl: e.querySelector('.zvh').innerText.trim(), std: m ? m[2] : '', ab: m ? m[1] || m[3] || '' : '', seit: !!(m && m[3]), satz: (/Die Rechnung (?:findet keinen Vorschlag|sagt): (.+?\.)(?= |$)/.exec(t) || [])[1] || '', app: /laut Vorschau der App, (auf derselben Kopie|mit demselben Stand) gerechnet/.test(t),
      plan: (p => p ? { art: p.dataset.plan, std: p.dataset.std || '', ab: p.dataset.ab || '', knopf: !!e.querySelector('[data-do="vplan"]') } : null)(e.querySelector('.zvplan')),
      wege: [...e.querySelectorAll('[data-do^="vfall:"]')].map(b => b.innerText.trim()).join('|'), zurSchicht: !!e.querySelector('[data-ziel]'), probe: !!e.querySelector('.zprobe'), marke: e.querySelector('.zvq').innerText.replace(/\s+/g, ' ').trim(), appStd: q[4] == null ? '' : (Math.round(q[4] * 10) / 10).toLocaleString('de-DE') + ' Std.', appAb: (/ab (\d\d:\d\d) Uhr/.exec(q[1]) || [])[1] || '' }; }));
  const kurz = z => z.art === 'weg' ? z.zahl + (z.seit ? ', läuft seit ' : ' ab ') + z.ab : z.art === 'app' ? 'App ' + z.zahl : z.zahl, sig = l => l.map(z => z.art + '|' + z.std + '|' + z.ab + '|' + z.zahl).join(' ; ');
  /* dieselbe Schicht in der Simulation, über den Knopf „Wege ansehen“. Gelesen wird der Schritt dieser Schicht, so wie er auf der Tafel steht. */
  const inSim = async (z) => { await zuStunde(); await T.klick(`#tafelR .zvk[data-fall="${z.fall}"][data-o="${z.o}"] [data-do^="vfall:"]`); await T.warte(`S.modus === 2 && S.sim === 0 && S.fall === ${JSON.stringify(z.fall)} && !!R.fall(S.fall)`, 180000); await T.p.waitForTimeout(350);
    const lies = () => T.js((o) => { const r = R.fall(S.fall), w = r.gelesen ? r.opt.map(x => x.wahl.find(y => y.o === o)).find(Boolean) : null, wann = w ? uhrM(w.von) + '–' + KERN.berlinTeile(w.bis).uhr : '', t = document.getElementById('tafelR'), kl = t.querySelector('details[data-dt="schritte"]'); if (kl) kl.open = true;   /* die Schritte stehen in der Klappe „Schritt für Schritt“ */
      const schritt = wann ? [...t.querySelectorAll('button.log')].map(e => e.innerText.replace(/\s+/g, ' ')).find(x => x.includes(wann)) || '' : '', m = /([\d.,]+ Std\.)(?: · Beginn erst (\d\d:\d\d) Uhr)?/.exec(schritt.split(wann)[1] || ''), kein = t.querySelector('div.simn p');
      return { kopf: t.querySelector('h2').innerText.trim(), wege: t.querySelectorAll('button.wahl[data-do^="opt:"]').length, weg: 'ABCDEF'[S.opt] || '', schritt: !!schritt, std: m ? m[1] : '', ab: m ? m[2] || (/, (\d\d:\d\d)–/.exec(wann) || [])[1] || '' : '', spaet: !!(m && m[2]), keinSatz: kein ? kein.innerText.replace(/\s+/g, ' ').trim() : '', profil: S.profil }; }, z.o);
    let s = await lies(); for (let k = 0; k < s.wege && !s.schritt; k++) { await T.tu('opt:' + k, 200); s = await lies(); }   // der Schritt steht im gezeigten Weg ; sonst die anderen Vorschläge der Reihe nach
    return s; };
  const gleich = (z, s) => z.art === 'weg' ? s.schritt && s.std === z.std && s.ab === z.ab && z.zahl.replace('−', '') === z.std && (!z.seit || !s.spaet) : (z.art === 'keinweg' || z.art === 'nichts') && s.wege === 0 && !!z.satz && s.keinSatz === z.satz;
  const simT = s => s.schritt ? 'Weg ' + s.weg + ': ' + s.std + (s.spaet ? ', Beginn erst ' + s.ab : ', Beginn ' + s.ab) : s.wege ? 'Schritt nicht gefunden' : 'kein Vorschlag';
  await zuStunde(); await T.rechnet(); const s0 = await stunde(), ger0 = s0.filter(z => z.art !== 'app');
  T.pruefe('+1 Std.: Jede rote Zeile ist nachgerechnet (mit „Vorschläge ansehen“) oder heißt „laut Vorschau der App, ' + (direktDa ? 'mit demselben Stand' : 'auf derselben Kopie') + ' gerechnet“', s0.length > 0 && s0.every(z => z.zurSchicht && (z.art === 'app' ? z.app && !z.wege : !z.app && /^Vorschläge ansehen/.test(z.wege))) && ger0.length > 0, ger0.length + ' nachgerechnet, ' + (s0.length - ger0.length) + ' laut Vorschau der App');
  /* die Regel, hier unabhängig nachgebaut: Die Schicht der Zeile gehört zum Umfang genau eines gerechneten Falls im Rechenkern */
  const regel = await T.js(() => { const K = ZUSATZ.kern, mein = faelle().map(f => f.id); return RE.m.kommt.k.h[0].rot.map(q => { const o = q[5] ? q[5][2] : null, l = o == null || !/Ohne Handeln gehen ab /.test(q[1]) ? [] : FALL.filter(f => GERECHNET(f.id) && (K.faelle[f.id].ids || []).some(id => K.eo[id] === o)).map(f => f.id); return { soll: l.find(id => mein.includes(id)) || l[0] || '', n: l.length, schichten: l[0] ? K.faelle[l[0]].ids.length : 0, teilt: o == null ? 0 : FALL.filter(f => (f.f.ob || []).includes(o)).length }; }); });
  T.pruefe('Regel der Zuordnung: Die Zeile gehört zu dem gerechneten Fall, dessen Umfang im Rechenkern genau diese Schicht enthält', s0.every((z, k) => z.fall === regel[k].soll) && regel.every(q => q.n <= 1), s0.map((z, k) => 'Schicht ' + z.schicht + ': ' + (regel[k].soll ? 'Fall mit ' + regel[k].schichten + (regel[k].schichten === 1 ? ' Schicht' : ' Schichten') : 'kein gerechneter Fall') + (regel[k].teilt > regel[k].n ? ' (' + regel[k].teilt + ' Fälle nennen die Schicht)' : '')).join(' · '));
  T.pruefe('Nachgerechnete Zeilen nennen Stunden und Beginn der Rechnung, nicht die der App', ger0.every(z => z.art !== 'weg' || (z.zahl === '−' + z.std && z.ab === U.um) || z.ab > U.um) && ger0.some(z => z.art === 'weg'), ger0.map(z => 'Schicht ' + z.schicht + ': App ' + z.appStd + ' ab ' + z.appAb + ' → ' + kurz(z)).join(' · '));
  const rg = await T.js(() => document.getElementById('zRegel') ? document.getElementById('zRegel').innerText.replace(/\s+/g, ' ') : '');
  T.pruefe('„Worauf das beruht“ nennt die Regel: frühester Beginn ist der Stand der Lesung, die Fahrzeit ist nicht gelesen', rg.includes(`Ein Ersatz beginnt frühestens ${direktDa ? 'jetzt' : 'zum Stand der Kopie'}: ${U.um} Uhr.`) && /Fahrzeit ist nicht gelesen: Sie ist nicht eingerechnet\./.test(rg) && /So rechnet auch die Simulation\./.test(rg) && rg.includes(ger0.length + ' von ' + s0.length + ' Zeilen sind nachgerechnet'), rg.slice(0, 120));
  await still(); await hin('#tafelR .zvk'); await T.bild('stunde-nachgerechnet'); await hin('#zRegel'); await T.bild('stunde-regel');
  /* Zeile ohne eigenen Fall: Steht ihre Schicht im besten Plan der Woche, nennt sie diesen Schritt mit denselben Stunden, und der Knopf führt in den besten Plan */
  const appP = s0.filter(z => z.art === 'app' && z.plan && z.plan.art === 'weg'); let planOk = true; const planT = [];
  for (const z of appP) { await zuStunde(); await T.klick(`#tafelR .zvk[data-art="app"][data-o="${z.o}"] [data-do="vplan"]`); await T.warte('S.modus === 2 && S.sim === 3 && !!R.woche()', 180000); await T.p.waitForTimeout(350);
    const p = await T.js((o) => { const r = R.woche(), w = r.gelesen && r.opt.length ? r.opt[0].wahl.find(y => y.o === o) : null, wann = w ? uhrM(w.von) + '–' + KERN.berlinTeile(w.bis).uhr : '', t = document.getElementById('tafelR').innerText.replace(/\s+/g, ' '), i = wann ? t.indexOf(wann) : -1;
      return { kopf: (document.querySelector('#tafelR h2') || {}).innerText || '', wann, da: i >= 0, std: w ? stdM(w.min) : '', imText: i >= 0 && w ? t.slice(i, i + 220).includes(stdM(w.min)) : false }; }, z.o);
    const gut = z.plan.knopf && z.plan.std === z.appStd && p.da && p.imText && p.std === z.plan.std; planOk = planOk && gut; planT.push('Schicht ' + z.schicht + ': Vorschau ' + z.appStd + ' · Plan ' + p.std + (p.da ? '' : ' · Schritt nicht gefunden'));
    if (gut && planT.length === 1) { await T.js((wann) => { const e = [...document.querySelectorAll('#tafelR li, #tafelR button, #tafelR p')].find(x => x.innerText.includes(wann)); if (e) e.scrollIntoView({ block: 'center' }); }, p.wann); await T.p.waitForTimeout(200); await T.bild('stunde-im-besten-plan'); } }
  T.pruefe('+1 Std.: Eine Zeile ohne eigenen Fall nennt den Schritt des besten Plans der Woche mit denselben Stunden, und der Knopf führt dorthin', planOk && s0.filter(z => z.art === 'app').every(z => !z.plan || z.plan.art === 'weg'), appP.length ? planT.join(' · ') : 'keine solche Zeile in dieser Kopie');
  let bildS = 0;
  for (const z of ger0) { const s = await inSim(z); T.pruefe('+1 Std. = Simulation · Schicht ' + z.schicht + ': dieselben Stunden, derselbe früheste Beginn', gleich(z, s) && s.profil === 'gf', 'Vorschau ' + kurz(z) + ' · Simulation ' + simT(s));
    if (!bildS && s.schritt) { bildS = 1; await T.js(() => { const e = [...document.querySelectorAll('#tafelR button.log')].find(x => /Beginn erst/.test(x.innerText)); if (e) e.scrollIntoView({ block: 'center' }); }); await T.p.waitForTimeout(200); await T.bild('stunde-in-der-simulation'); } }
  /* ein anderes Profil sieht dieselben Zahlen ; führt es den Fall nicht selbst, sagt der Knopf, wer ihn zeigt */
  const pr2 = await T.js((ids) => (PROFIL.map(q => q[0]).find(k => !['gf', 'lo'].includes(k) && ids.every(id => !FALL.find(f => f.id === id).p.split(' ').includes(k))) || ''), ger0.map(z => z.fall));
  if (pr2) { await T.tu('profil:' + pr2); await zuStunde(); await T.rechnet(); const sp = await stunde(); await T.klick('#tafelR .zvk[data-fall] [data-do^="vfall:"]'); await T.warte('S.modus === 2 && S.sim === 0', 60000);
    const wer = await T.js(() => ({ da: typeof WER !== 'undefined' && WER.da, p: S.profil, toast: document.getElementById('toast').hidden ? '' : document.getElementById('toast').innerText.replace(/\s+/g, ' '), dran: FALL.find(f => f.id === S.fall) ? FALL.find(f => f.id === S.fall).wer : '' })), name = await T.js((k) => (PROFIL.find(q => q[0] === k) || [])[1] || k, pr2);
    /* in der App wechselt nur eine bewusste Wahl das Profil: Der Knopf nennt, wer dran ist, die Ansicht bleibt, und die Seite sagt es noch einmal */
    if (wer.da) T.pruefe('Jedes Profil sieht dieselben Zahlen ; führt es den Fall nicht selbst, steht am Knopf, wer dran ist, und die Ansicht bleibt beim gewählten Profil', sig(sp) === sig(s0) && sp.filter(z => z.art !== 'app').every(z => /^Vorschläge ansehen \(dran: \S/.test(z.wege)) && wer.p === pr2 && /gehört nicht zu .*Dran: /.test(wer.toast), 'Profil ' + name + ' · dran ' + wer.dran);
    else T.pruefe('Jedes Profil sieht dieselben Zahlen ; führt es den Fall nicht selbst, steht am Knopf, welches Profil ihn zeigt', sig(sp) === sig(s0) && sp.filter(z => z.art !== 'app').every(z => /^Vorschläge ansehen \(Profil Geschäftsführung\)/.test(z.wege)) && wer.p === 'gf', 'Profil ' + name);
    await T.tu('profil:gf'); }
  /* eine Annahme, die eine Zeile wirklich ändert: jemand aus dem Team einer dieser Schichten fällt aus (höchstens vier Versuche, der Reihe nach) */
  const kand = await T.js((l) => { const K = ZUSATZ.kern; return l.flatMap(z => K.welt.personal.zuteilungen.filter(q => K.eo[q.engagementId] === z.o).map(q => ({ m: K.p[+String(q.ressourceId).slice(1)], schicht: z.schicht }))).filter(q => q.m != null); }, ger0);
  let s1 = null, mit = null, alt = true, wartend = 0, zuletzt = null;
  for (const q of kand.slice(0, 4)) { await zuStunde();
    /* gleich nach dem Setzen (zwei Bilder später) lesen: Was noch gerechnet wird, zeigt „wird gerechnet“ und keine Stunde */
    const w = await T.js(async (m) => { AN.setze('aus', m, 1); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); return [...document.querySelectorAll('#tafelR .zvk[data-fall]')].map(e => ({ art: e.dataset.art, zahl: e.querySelector('.zvh').innerText.trim(), text: e.innerText.replace(/\s+/g, ' '), da: R.fall(e.dataset.fall) !== null })); }, q.m);
    alt = alt && w.length > 0 && w.every(x => x.art === 'rechnet' ? x.zahl === 'wird gerechnet' && /Wird neu gerechnet …/.test(x.text) && !/\d Std\./.test(x.text) : x.da); wartend = Math.max(wartend, w.filter(x => x.art === 'rechnet').length);
    await T.rechnet(); s1 = await stunde(); if (sig(s1) !== sig(s0)) { mit = q; break; } zuletzt = q; await T.tu('anleer'); await T.rechnet(); }
  T.pruefe('Mit einer Annahme: Solange gerechnet wird, steht in keiner nachgerechneten Zeile eine alte Stunde', alt && wartend > 0, wartend + ' von ' + ger0.length + ' Zeilen zeigten dabei „wird gerechnet“');
  /* Ändert keine dieser Annahmen eine Zeile, dann darf das nur einen Grund haben: Alle nachgerechneten Schichten laufen schon. Die Regel des Hauses heißt
     „Was schon läuft, läuft zu Ende“ ; sie muss dann auf der Tafel stehen. Die Annahme bleibt gesetzt: Vorschau und Simulation müssen sie trotzdem teilen. */
  const laufen = ger0.length > 0 && ger0.every(z => z.laeuft);
  if (!mit && zuletzt) { await zuStunde(); await T.js((m) => AN.setze('aus', m, 1), zuletzt.m); await T.rechnet(); s1 = await stunde(); }
  const rg1 = await T.js(() => document.getElementById('zRegel') ? document.getElementById('zRegel').innerText.replace(/\s+/g, ' ') : '');
  T.pruefe('Jemand aus dem Team fällt aus: Die Zeile ändert sich, oder ihre Schicht läuft schon. Dann bleibt sie, und der Grund steht da: Was schon läuft, läuft zu Ende', mit ? true : !!zuletzt && laufen && sig(s1) === sig(s0) && /Ein Ausfall aus der Probe gilt für Schichten, die noch nicht begonnen haben: Was schon läuft, läuft zu Ende\./.test(rg1),
    mit ? 'Team der Schicht ' + mit.schicht + ' · ' + kand.length + ' mögliche Annahmen · Zeile geändert' : Math.min(4, kand.length) + ' von ' + kand.length + ' Annahmen versucht · alle ' + ger0.length + ' nachgerechneten Schichten laufen schon: ' + laufen);
  const gesetzt = mit || zuletzt;
  if (gesetzt) { const anders = s1.filter((z, k) => z.art !== 'app' && (z.art + z.std + z.ab + z.zahl) !== (s0[k].art + s0[k].std + s0[k].ab + s0[k].zahl)), bandK = await T.js(() => (document.querySelector('#tafelR .anband') || {}).className || '');
    T.pruefe('Mit der Annahme: Jede nachgerechnete Zeile ist als lila Probe bezeichnet ; eine geänderte nennt, was im Ausgangsplan stand', (mit ? anders.length > 0 : anders.length === 0) && anders.every(z => z.probe && /neu gerechnet · im Ausgangsplan: /.test(z.marke)) && s1.filter(z => z.art !== 'app').every(z => z.probe) && s1.filter(z => z.art === 'app').every(z => !z.probe && z.zahl === s0[z.k].zahl) && /anband neu/.test(bandK), anders.length ? anders.map(z => 'Schicht ' + z.schicht + ': ' + kurz(s0[z.k]) + ' → ' + kurz(z)).join(' · ') : 'keine Zeile geändert, ' + s1.filter(z => z.art !== 'app').length + ' Zeilen als Probe bezeichnet');
    await hin('#tafelR .zvk'); await T.bild('stunde-mit-annahme');
    for (const z of s1.filter(z => z.art !== 'app')) { const s = await inSim(z); T.pruefe('Mit der Annahme · Schicht ' + z.schicht + ': Vorschau und Simulation nennen dasselbe, geändert oder nicht', gleich(z, s), 'Vorschau ' + kurz(z) + ' · Simulation ' + simT(s) + (sig([z]) !== sig([s0[z.k]]) ? ' · vorher ' + kurz(s0[z.k]) : ' · wie vorher')); }
    await zuStunde(); await T.tu('anleer'); await T.rechnet(); }
  await zuStunde(); const s2 = await stunde();
  T.pruefe('Zurückgesetzt: Die nächste Stunde steht wieder da wie am Anfang, ohne Probe', sig(s2) === sig(s0) && s2.every(z => !z.probe) && (await T.js(() => AN.zahl() === 0 && !document.querySelector('#tafelR .anband'))), s2.map(z => 'Schicht ' + z.schicht + ': ' + kurz(z)).join(' · '));
  await T.tu('hor:2');

  /* ---- 6 · Vorhersage gegen Ist: eine gemessene Woche noch einmal vorhersagen, das Spätere ist verdeckt ---- */
  await T.js(() => { S.vkw = -1; S.vka = 0; S.vkh = 0; }); await T.tu('vk:1');
  const rk = await T.js(() => { const K = ZUSATZ.kom, zeilen = K.kette.map(([montag, glied, stunden]) => ({ montag, glied, stunden })), wo = [...new Set(zeilen.map(z => z.montag))].sort(), mo = wo[wo.length - 1], kern = KERN.prognoseJeGare(zeilen, { heute: mo }), r = KOMMT.rueck(mo, 0), k1 = v => (Math.round(v * 10) / 10).toLocaleString('de-DE');
    const soll = [1, 2, 3, 4, 5, 6, 7].map(nr => { const p = ((kern.gares[nr - 1] || {}).horizonte || [])[0], w = p ? p.wert : null, z = zeilen.find(q => q.montag === mo && q.glied === nr), ist = z ? z.stunden : undefined, d = w != null && ist != null ? Math.round((ist - w) * 10) / 10 : null; return [w == null ? 'keine' : k1(w), ist === undefined ? 'nicht gelesen' : ist == null ? 'nicht gemessen' : k1(ist), d == null ? '–' : (d > 0 ? '+' : d < 0 ? '−' : '±') + k1(Math.abs(d))]; });
    const tab = document.querySelector('#tafelR table.zrueck'), ist = [...tab.querySelectorAll('tbody tr')].map(tr => [...tr.children].slice(1).map(td => td.innerText.replace(/\s+/g, ' ').trim()));
    return { mo, kw: tab.dataset.kw, kopf: [...tab.querySelectorAll('th')].map(e => e.innerText.replace(/[\s\u00ad-]+/g, '')).join('|'), soll, ist, vor: r.vor, n: r.n, mittel: r.mittel, urteil: document.getElementById('zUrteil').innerText, wochen: wo.length }; });
  T.pruefe('Rückschau: Tabelle mit Vorhergesagt, Eingetroffen, Abweichung je Bahnhof', rk.kopf === 'Bahnhof|Vorhergesagt|Eingetroffen|Abweichung' && rk.ist.length === 7, 'Woche ab ' + rk.mo.split('-').reverse().join('.') + ' (KW ' + rk.kw + ')');
  T.pruefe('Die Zahlen der Tabelle sind die des Rechenkerns der App, hier gerechnet', JSON.stringify(rk.ist) === JSON.stringify(rk.soll), rk.ist.slice(0, 3).map((q, i) => (i + 1) + ': ' + q.join(' / ')).join(' ; '));
  T.pruefe('Verdeckt: Der Rechenkern sieht nur Wochen vor der gewählten Woche', rk.vor.length > 0 && rk.vor.every(m => m < rk.mo), rk.vor.length + ' Wochen davor von ' + rk.wochen);
  T.pruefe('Das Urteil nennt die mittlere Abweichung und die Zahl der Fälle', rk.n >= 1 && rk.urteil.includes(rk.n + ' Bahnh') && /daneben/.test(rk.urteil), rk.urteil.slice(0, 90));
  const obT = await T.js(() => [...document.querySelectorAll('#tafelR .kz4')][0].innerText.replace(/\s+/g, ' '));
  /* Audit vom 23.12.: Der Kopf zählt die Vergleiche je Frist. Ohne Vergleich steht „0 Vergleiche“ mit dem Grund da, nie eine Abweichung. */
  const nie = await T.js(() => { const v0 = S.vkh | 0; act('vkh:2'); const z = [...document.querySelectorAll('#tafelR .zregl .zreg[data-art]')].map(e => ({ art: e.dataset.art, n: +e.dataset.n, t: e.querySelector('.zreg-t > span').innerText.replace(/\s+/g, ' ') })); act('vkh:' + v0); return z; });
  T.pruefe('Was nie verglichen werden konnte, heißt „0 Vergleiche“ und nennt den Grund, nie eine Abweichung', /0 Vergleiche auf 90 Tage/.test(obT) && nie.length >= 2 && nie.every(q => q.n === 0 && /^Grund: /.test(q.t) && !/daneben/.test(q.t)) && nie.some(q => q.art === 'fest') && nie.some(q => /nötig sind 16 \(3 davor, 13 danach\)/.test(q.t)), obT.slice(0, 110));
  await still(); await T.zeig('#tafelR'); await T.bild('vorhersage-gegen-ist');
  await hin('#tafelR .zkw'); await T.bild('rueckschau-tabelle');
  await T.tu('vka:1'); const rd = await T.js(() => { const tab = document.querySelector('#tafelR table.zrueck'), r = KOMMT.rueck(KOMMT.wochen[KOMMT.wochen.length - 1], 1); return { z: [...tab.querySelectorAll('tbody tr')].slice(0, 3).map(tr => [...tr.children].slice(1).map(td => td.innerText.replace(/\s+/g, ' ').trim()).join(' / ')), vor: r.vor.length, spaeter: r.spaeterDa.length, berichtigt: r.berichtigt.length, text: document.getElementById('tafelR').innerText }; });
  T.pruefe('„Nur das Wissen von damals“: später Nachgetragenes und spätere Berichtigungen sind herausgenommen und genannt', rd.vor + rd.spaeter === rk.vor.length && (rd.spaeter === 0 || /Erst danach festgehalten/.test(rd.text)) && (rd.berichtigt === 0 || /Damals standen noch die alten Werte/.test(rd.text)), rd.vor + ' Wochen damals bekannt, ' + rd.spaeter + ' erst später, ' + rd.berichtigt + ' Berichtigungen · ' + rd.z[0]);
  await hin('#tafelR .zkw'); await T.bild('rueckschau-wissen-von-damals');
  await T.tu('vka:0'); await T.tu('vkw:' + rk.wochen); const rl = await T.js(() => ({ z: [...document.querySelectorAll('#tafelR table.zrueck tbody tr')].slice(0, 3).map(tr => [...tr.children].slice(2).map(td => td.innerText.replace(/\s+/g, ' ').trim()).join(' / ')).join(' ; '), urteil: document.getElementById('zUrteil').innerText }));
  T.pruefe('Die laufende Woche: vorhergesagt, aber noch nicht verglichen („läuft noch“)', /^läuft noch \/ –/.test(rl.z) && /Die Woche läuft noch/.test(rl.urteil), rl.z);
  await T.tu('vkw:' + (rk.wochen - 1));
  /* je Bahnhof und Frist */
  const fr = []; for (let i = 0; i < 3; i++) { await T.tu('vkh:' + i, 200); fr.push(await T.js(() => { const l = [...document.querySelectorAll('#tafelR .zbl')].pop(), z = [...l.querySelectorAll('.zbhf')].map(e => e.innerText.replace(/\s+/g, ' ')); return { n: z.length, nie: z.filter(t => /noch nie nachgerechnet/.test(t)).length, faelle: z.filter(t => /\b[1-9]\d* F[aä]ll/.test(t)).length, seit: z.filter(t => /Seit \d\d\.\d\d\.\d{4}/.test(t)).length, null0: z.filter(t => /im Mittel 0 Std/.test(t)).length }; })); }
  T.pruefe('Je Bahnhof und Frist (7, 30, 90 Tage): Fälle, seit wann, oder „noch nie nachgerechnet“', fr.every(q => q.n === 7 && q.nie + q.faelle === 7 && q.null0 === 0) && fr[0].faelle >= 1 && fr[1].nie === 7 && fr[2].nie === 7, fr.map((q, i) => ['7', '30', '90'][i] + ' Tage: ' + q.faelle + ' mit Fällen, ' + q.nie + ' noch nie').join(' · '));
  await T.tu('vkh:1', 200); await hin('#tafelR .zfr'); await T.bild('je-bahnhof-und-frist-30-tage'); await T.tu('vkh:0', 200);
  /* festgehalten, Warnungen, nicht gelesen */
  const rest = await T.js(() => { const K = ZUSATZ.kom, W = K.warn, t = document.getElementById('tafelR').innerText.replace(/\s+/g, ' '), kz = [...document.querySelectorAll('#tafelR .kz4')].pop().innerText.replace(/\s+/g, ' ');
    return { fest: /Festgehalten und nie geändert/.test(t) && /festgehalten am \d\d\.\d\d\.\d{4}, \d\d:\d\d Uhr/.test(t), festN: K.fest.length, aufn: K.n3.n, summe: W.zu + W.ueber + W.inFrist + W.ohneFrist === W.n, kz, w: [W.zu, W.ueber, W.inFrist + W.ohneFrist, W.spaet, W.n], kzPasst: kz.startsWith(W.zu + ' mit Folge') && kz.includes(W.ueber + ' ohne Folge') && kz.includes(W.spaet + ' erst nach der Frist gemeldet'), nicht: /Was nicht vorhergesehen wurde/.test(t) && /Nicht gelesen/.test(t), lohn: /Lohn bleibt außen/.test(t), meld: K.meld.n }; });
  T.pruefe('Die festgehaltene Vorhersage steht mit ihrem Datum da und wird nicht geändert', rest.fest && rest.festN >= 1, rest.festN + ' festgehaltene Werte, ' + rest.aufn + ' Aufnahmen');
  T.pruefe('Warnungen: mit Folge, ohne Folge, zu spät gemeldet ; die Summe geht auf', rest.summe && rest.kzPasst && rest.lohn, rest.w[0] + ' mit Folge · ' + rest.w[1] + ' ohne Folge · ' + rest.w[2] + ' offen (Frist läuft oder keine) · ' + rest.w[3] + ' zu spät · zusammen ' + rest.w[4]);
  T.pruefe('Was nicht vorhergesehen wurde und was nicht gelesen ist, steht eigens da', rest.nicht);
  await hin('#tafelR .zfestk'); await T.bild('festgehalten'); await hin('#tafelR .zwarnT'); await T.bild('warnungen-und-mitteilungen'); await hin('#tafelR .znichtT'); await T.bild('nicht-vorhergesehen-nicht-gelesen');
  await T.tu('vwarn'); T.pruefe('Fenster: alle Arten von Warnungen mit ihrer Folge', await T.js(() => document.querySelectorAll('#fenster table tbody tr').length === ZUSATZ.kom.warn.regeln.length && !/lohn|gehalt|vorschuss/i.test(document.getElementById('fenster').querySelector('tbody').innerText)), (await T.js(() => ZUSATZ.kom.warn.regeln.length)) + ' Arten, ohne Lohn'); await T.bild('fenster-warnungen'); await T.tu('zu');
  const ende = await lage(); T.pruefe('Am Ende: „Live“ steht nirgends außer in dem einen Satz der Wiedergabe', ende.n === 0, ende.n + ' Mal in der Vorschau');
  await T.tu('vk:0'); await T.tu('modus:0');
  ALLE.push('== test-07 · ' + T.w + ' × ' + T.h + ' · Fassung ' + T.fassung + ' · ' + zeilen.filter(z => z.startsWith('erfüllt')).length + ' von ' + zeilen.length + ' erfüllt\n' + zeilen.join('\n'));
});
fs.writeFileSync(path.join(HIER, 'bilder', 'test-07-proben.txt'), ALLE.join('\n\n') + '\n'); console.log('Einzelne Proben mit Messwert: abnahme/bilder/test-07-proben.txt');
process.exit(gut ? 0 : 1);
