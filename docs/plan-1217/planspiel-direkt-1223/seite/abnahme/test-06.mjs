// Abnahme 06 · Tour und Telefon: das Dokument in der Tour UND beim normalen Abspielen verfolgen ; sechs Halte, Pause,
// Weiterlaufen am selben Augenblick, Ende mit der Ansicht von vorher. Am Rechner (1440×900) und am Telefon (390×844).
// Erwartet (Audit V2, Versuch 04 und Probe 06 ; Heft D, E, G):
//  · EINE Uhr: In der Tour bewegt sich die Figur mit dem Zähler, genau wie beim normalen Abspielen.
//  · An jedem Halt steht die Uhr der Karte, das Gebäude ist offen, der Halt zählt. Danach geht es am selben Augenblick weiter.
//  · Die Bezugsminute: Start bei 4,98 s, Regler 0 bis 60 in Schritten von 0,05, sechs Halte, zusammen 88 s. Schneller abspielen überspringt keinen Halt.
//  · Pause hält alles an. Regler von Hand, Wechsel der Ansicht: Die Tour ist zu Ende. Verdecktes Fenster: Die Uhren stehen.
//  · Ohne Bewegung: von Halt zu Halt mit „Weiter“ und „Zurück“. Am Ende sind Ansicht, Auswahl und Ausschnitt wie vorher.
//  · Seit dem Audit vom 23.12.2026 (Priorität 2) folgt der Ablauf nach der Anfrage aus den Bedingungen. Die Tour läuft zweimal:
//    Variante 1 (so steht es in der App, keine Fahrt bestätigt): Die Person wartet, nichts fährt, kein Nachweis.
//    Variante 2 (mit machbarer Fahrt, in der laufenden Tour gesetzt): Fahrt 36–45 s, zu Fuß 45–49 s, Nachweis 54–60 s.
//    Halte, Uhr des Hefts und 88 Sekunden sind in beiden dieselben. Die Einzelheiten der Ausgänge prüft abnahme/test-12-bezug.mjs.
import fs from 'node:fs'; import path from 'node:path'; import { probe, HIER, direktDa } from './lib.mjs';
/* die Bilder des letzten Laufs dieser Probe wegräumen (nur die eigenen: test-06-<breite>-<nn>-<name>.png) */
{ const d = path.join(HIER, 'bilder'); if (fs.existsSync(d)) for (const f of fs.readdirSync(d)) if (/^test-06-\d+-\d\d-[a-z0-9-]+\.png$/.test(f)) fs.unlinkSync(path.join(d, f)); }
const gut = await probe('test-06', process.argv[2], async (T) => {
  const ms = t => T.p.waitForTimeout(t);
  /* jede Probe mit ihrem Messwert mitschreiben: abnahme/bilder/test-06-<breite>-protokoll.txt (keine Namen von Personen) */
  const zeilen = [], pr0 = T.pruefe; T.pruefe = (was, wahr, mehr = '') => { zeilen.push((wahr ? 'ja   · ' : 'NEIN · ') + was + (mehr ? ' → ' + mehr : '')); pr0(was, wahr, mehr); };
  const schreib = () => fs.writeFileSync(path.join(HIER, 'bilder', `test-06-${T.w}-protokoll.txt`), `Abnahme 06 · ${T.w}×${T.h} · Fassung ${T.fassung}\n` + zeilen.map((z, i) => String(i + 1).padStart(2, '0') + ' ' + z).join('\n') + '\n');
  /* alles, was die Probe sehen muss, in einem Griff */
  const lage = () => T.js(() => {
    const R = S.tour, a = [...document.querySelectorAll('#akteure > g')].filter(g => g.getAttribute('opacity') !== '0').map(g => (/translate\(([-\d.]+) ([-\d.]+)\)/.exec(g.getAttribute('transform') || '') || []).slice(1, 3).map(Number)).filter(q => q.length === 2), k = document.getElementById('folgK');
    return { t: S.t, bt: S.bezug ? S.bezug.t : null, art: R ? R.art : '', z: R ? R.z : null, i: R ? R.i : null, inn: R && R.in ? R.in.t : null, halt: R ? !!R.halt : null, fertig: R ? !!R.fertig : null, n: R ? R.l.length : 0, dauer: R ? R.dauer : 0, z0: R ? R.z0 : null,
      haus: S.haus, raum: S.raum, modus: S.modus, fall: S.fall, profil: S.profil, zoom: S.zoom, px: S.px, py: S.py, spielt: !!S.spielt, tempo: S.tempo, akt: a, zug: +document.getElementById('zug').value, uhr: document.getElementById('uhrZ').textContent, uhrT: document.getElementById('uhrT').textContent,
      zaehler: (document.getElementById('tourUhr') || {}).textContent || '', leiste: (document.getElementById('tourBar') || {}).innerText || '', folgt: document.getElementById('rahmen').classList.contains('kamfolgt'), knopf: k && !k.hidden ? k.innerText.trim() : '' };
  });
  const weit = (a, b) => (a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0);
  const tempo = async v => { for (let k = 0; k < 5 && (await T.js(() => S.tempo)) !== v; k++) await T.tu('tempo', 30); };
  const bis = async (f, t = 30000) => { try { await T.warte(f, t); return true; } catch (e) { return false; } };
  const vorher = () => T.js(() => ({ modus: S.modus, fall: S.fall, t: S.t, zoom: S.zoom, px: S.px, py: S.py, haus: S.haus, profil: S.profil, tour: !!S.tour, bezug: !!S.bezug }));
  const gleich = (a, b) => a.modus === b.modus && a.fall === b.fall && Math.abs(a.t - b.t) < 1e-6 && Math.abs(a.zoom - b.zoom) < 1e-6 && Math.abs(a.px - b.px) < .6 && Math.abs(a.py - b.py) < .6 && a.haus === b.haus && a.profil === b.profil && !b.tour && !b.bezug;
  const B = await T.js(() => (ZUSATZ.bew ? { halte: ZUSATZ.bew.halte, uhr: ZUSATZ.bew.uhr, fz: ZUSATZ.bew.fahrzeug, von: ZUSATZ.bew.zeit.von, bis: ZUSATZ.bew.zeit.bis } : null));
  T.pruefe('Die Bezugsminute ist in der Datei (ZUSATZ.bew mit sechs Halten)', !!B && B.halte.length === 6, B ? B.halte.map(q => q[0]).join(' · ') : 'fehlt');
  if (!B) return schreib();
  await T.tu('profil:gf', 500); await T.rechnet();

  /* ---------- A · normales Abspielen: Figur und Zähler laufen zusammen ---------- */
  const k = await T.js(() => Math.max(0, F().s.findIndex(s => (s.w || []).some(w => !w[4] || w[4] === 'm'))));
  await tempo(1); await T.tu('stufe:' + k, 500); const a1 = await lage(); await bis(`!S.spielt || S.t >= ${a1.t + 1.2}`, 9000); const a2 = await lage();
  T.pruefe('Abspielen: Die Figur bewegt sich', weit(a1.akt[0], a2.akt[0]) > 3, `${Math.round(weit(a1.akt[0], a2.akt[0]))} Einheiten in ${(a2.t - a1.t).toFixed(1).replace('.', ',')} s der Szene`);
  T.pruefe('Abspielen: Der Zähler läuft mit', a2.t > a1.t + .5 && Math.abs(a2.zug - a2.t) < .2, `Zeit ${a1.t.toFixed(2)} → ${a2.t.toFixed(2)}, Regler ${a2.zug.toFixed(2)}`);
  await T.bild('abspielen-unterwegs');
  if (await T.js(() => S.spielt)) await T.tu('los', 200);
  /* Abspielen von Hand: Die Kamera folgt ; „Ganze Stadt“ gibt die Karte zurück */
  await T.tu('stufe:' + k, 60); if (await T.js(() => S.spielt)) await T.tu('los', 100); await T.tu('los', 700); const a3 = await lage(); await ms(900); const a4 = await lage();
  T.pruefe('Abspielen von Hand: Die Kamera folgt der Figur', a3.spielt && a3.folgt && a4.t > a3.t && (Math.abs(a4.px - a3.px) > 1 || Math.abs(a4.py - a3.py) > 1), `Ausschnitt ${Math.round(a3.px)},${Math.round(a3.py)} → ${Math.round(a4.px)},${Math.round(a4.py)}`);
  await T.bild('abspielen-kamera-folgt'); await T.tu('mitte', 300); const a5 = await lage();
  T.pruefe('„Ganze Stadt“ gibt dir die Karte zurück und bietet „Wieder folgen“ an', !a5.folgt && a5.zoom === 1 && a5.knopf === 'Wieder folgen', `Zoom ${a5.zoom}, Knopf „${a5.knopf}“`);
  if (await T.js(() => S.spielt)) await T.tu('los', 200);
  await T.js(() => { act('plus'); S.px = 40; S.py = -30; lage(); }); await ms(200); const v0 = await vorher();
  T.pruefe('Vorher: eigene Ansicht mit eigenem Ausschnitt', v0.zoom > 1.2 && !v0.tour, `Zoom ${v0.zoom.toFixed(2)}, Zeit ${v0.t.toFixed(2)}`);

  /* ---------- B · Tour „Dieser Fall“: dieselbe Uhr (Audit, Versuch 04) ---------- */
  await T.tu('tour', 350); { const tl = await T.js(() => [...document.querySelectorAll('#fenster .pl button')].map(e => e.dataset.do)); T.pruefe('Das Fenster „Geführte Tour“ bietet die vier Touren, auch die Bezugsminute' + (direktDa ? ', und einen Ablauf zum Durchspielen' : ''), ['tourFall', 'tourAlle', 'tourMot', 'tourBezug'].every(q => tl.includes(q)) && tl.length === (direktDa ? 5 : 4), tl.join(' · ')); }
  await T.bild('touren-zur-wahl'); await T.tu('tourFall', 500); const b1 = await lage(); await bis(`!S.tour || S.tour.z >= ${b1.z + 1.2}`, 9000); const b2 = await lage();
  T.pruefe('Tour: Die Figur bewegt sich', b1.art === 'fall' && weit(b1.akt[0], b2.akt[0]) > 3, `${Math.round(weit(b1.akt[0], b2.akt[0]))} Einheiten in ${(b2.z - b1.z).toFixed(1).replace('.', ',')} s der Tour`);
  T.pruefe('Tour: Zähler und Szene haben EINE Uhr', b2.z > b1.z + .5 && Math.abs(b2.z - b2.t) < 1e-6 && b1.zaehler !== b2.zaehler, `Tour ${b1.z.toFixed(2)} → ${b2.z.toFixed(2)}, Szene ${b2.t.toFixed(2)}, Zähler „${b1.zaehler}“ → „${b2.zaehler}“`);
  T.pruefe('Tour: Die Kamera folgt der Figur', b2.folgt && (Math.abs(b2.px - b1.px) > 1 || Math.abs(b2.py - b1.py) > 1), `Ausschnitt ${Math.round(b1.px)},${Math.round(b1.py)} → ${Math.round(b2.px)},${Math.round(b2.py)}`);
  /* Neu (KARTE, 23.12.): Zurücktreten heißt ruhiger, nie halb durchsichtig. Jedes Schild bleibt lesbar: volle Deckung, Kontrast mindestens 4,5. Und auf keinem Schild steht eine Zahl. */
  const sch = await T.js(() => { const rgb = c => (c.match(/[\d.]+/g) || []).map(Number), L = c => { const [r, g, b] = rgb(c).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, kon = e => { const c = getComputedStyle(e), a = L(c.color), b = L(c.backgroundColor); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }, neb = [...document.querySelectorAll('#schilder .s.neb:not(.p)')], klar = [...document.querySelectorAll('#schilder .s:not(.neb):not(.p):not(.h)')];
    return { neben: document.querySelectorAll('#schilder .s.neb').length, klar: document.querySelectorAll('#schilder .s:not(.neb)').length, deck: Math.min(1, ...neb.map(e => +getComputedStyle(e).opacity)), kon: Math.min(99, ...neb.map(kon)), ruhiger: !neb.length || !klar.length || L(getComputedStyle(neb[0]).color) < L(getComputedStyle(klar[0]).color), zahl: [...document.querySelectorAll('#schilder .s .n,#schilder .s em')].filter(e => /\d/.test(e.innerText)).length, wort: [...document.querySelectorAll('#schilder .wl')].map(e => e.innerText.trim()) }; });
  T.pruefe('Ist ein Weg zu sehen, treten die Schilder daneben zurück (keines fehlt), bleiben aber scharf und lesbar, und am Weg steht ein Wort', sch.neben > 0 && sch.klar > 0 && sch.deck >= .7 && sch.kon >= 4.5 && sch.ruhiger && (sch.wort.length > 0 || T.klein), `${sch.klar} klar, ${sch.neben} ruhiger (Deckung ${sch.deck}, Kontrast ${sch.kon.toFixed(1)}), Wort: ${sch.wort.join(', ') || (T.klein ? 'am Telefon nur, was noch nicht passiert ist' : '')}`);
  T.pruefe('Auf keinem Schild steht eine Zahl', sch.zahl === 0, sch.zahl + ' mit Zahl');
  await T.bild('tour-fall-unterwegs');
  /* von Hand ziehen: Die Kamera lässt los, „Wieder folgen“ holt sie zurück */
  { const r = await T.js(() => { const q = document.getElementById('szene').getBoundingClientRect(); return [q.left + q.width * .5, q.top + q.height * .42]; }); await T.p.mouse.move(r[0], r[1]); await T.p.mouse.down(); await T.p.mouse.move(r[0] + 46, r[1] + 24, { steps: 5 }); await T.p.mouse.up(); await ms(250);
    const c1 = await lage(); await ms(500); const c2 = await lage();
    T.pruefe('Ziehen gibt dir die Karte zurück: Die Kamera folgt nicht mehr, die Tour läuft weiter', !c1.folgt && c1.knopf === 'Wieder folgen' && c2.z > c1.z && Math.abs(c2.px - c1.px) < .6, `Knopf „${c1.knopf}“`);
    await T.bild('wieder-folgen'); await T.klick('#folgK', 500); const c3 = await lage(); T.pruefe('„Wieder folgen“: Die Kamera folgt wieder', c3.folgt && c3.knopf === ''); }
  await tempo(4); T.pruefe('Tour: Der erste Halt kommt', await bis('S.tour && S.tour.in', 20000)); await tempo(1); await ms(250);
  const h1 = await lage(); await ms(450); const h2 = await lage();
  T.pruefe('Halt: Die Uhr der Karte steht, das Gebäude ist offen, der Halt zählt', !!h1.haus && h1.t === h2.t && h2.inn > h1.inn, `Gebäude ${h1.haus ? 'offen' : 'zu'}, Karte ${h1.t.toFixed(2)} = ${h2.t.toFixed(2)}, Halt ${h1.inn.toFixed(2)} → ${h2.inn.toFixed(2)} s`);
  const sf = await T.js(() => ({ zf: (hausZustand(S.haus) || {}).fig || '', akt: [...document.querySelectorAll('#akteure > g')].filter(g => g.getAttribute('opacity') !== '0').map(g => g.dataset.fig) }));
  T.pruefe('Tour: Dieselbe Sache auf der Straße und im Raum (was auf der Straße ankommt, steht im Raum)', !!sf.zf && sf.akt.includes(sf.zf), `Figur „${sf.zf}“ im Raum, auf der Straße: ${sf.akt.join(', ') || 'nichts'}`);
  await T.tu('tourHalt', 150); const p1 = await lage(); await ms(450); const p2 = await lage();
  T.pruefe('Pause: Nichts läuft weiter', p1.halt && p1.inn === p2.inn && p1.t === p2.t, `Halt bleibt bei ${p1.inn.toFixed(2)} s`);
  await T.bild('tour-fall-halt-pause'); await T.tu('tourHalt', 300); const p3 = await lage();
  T.pruefe('Weiter abspielen: Der Halt zählt mit der Zeit weiter, die schon vergangen ist', !p3.halt && p3.inn > p2.inn && p3.inn < p2.inn + 3, `${p2.inn.toFixed(2)} → ${p3.inn.toFixed(2)} s`);
  const w0 = await T.js(() => { const z = S.tour.z, i = S.tour.i; act('tourVor'); return { z, i, z2: S.tour ? S.tour.z : null, i2: S.tour ? S.tour.i : null, inn: !!(S.tour && S.tour.in), haus: S.haus, t: S.t }; });
  T.pruefe('„Weiter“ schließt nur den Halt: Die Tour läuft am selben Augenblick weiter', w0.z2 === w0.z && w0.t === w0.z && w0.i2 === w0.i + 1 && !w0.inn && !w0.haus, `Zeit vor ${w0.z.toFixed(2)} = nach ${(w0.z2 || 0).toFixed(2)}`);
  await ms(400); T.pruefe('Danach läuft die Szene weiter', (await lage()).z > w0.z);
  await T.tu('tourEnde', 400); const v1 = await vorher();
  T.pruefe('„Beenden“ gibt Ansicht, Auswahl und Ausschnitt von vorher zurück', gleich(v0, v1), `Zoom ${v1.zoom.toFixed(2)}, Ausschnitt ${Math.round(v1.px)},${Math.round(v1.py)}, Zeit ${v1.t.toFixed(2)}`);

  /* ---------- C · die Bezugsminute: 88 Sekunden, sechs Halte ---------- */
  const var0 = await T.js(() => ({ v: BEZUG.variante(), a: BEZUG.lauf().ausgang }));
  T.pruefe('Bezugsminute: Ohne eigene Annahme gilt Variante 1, so steht es in der App (keine Fahrt bestätigt)', var0.v === 1 && var0.a === 'gescheitert', `Variante ${var0.v}, Ausgang „${var0.a}“`);
  await tempo(1); await T.tu('tourBezug', 60); const s0 = await lage();
  const regler = await T.js(() => { const z = document.getElementById('zug'); return [+z.min, +z.max, +z.step]; });
  T.pruefe('Bezugsminute: Start bei 4,98 s, sechs Halte, zusammen 88 s', s0.art === 'bezug' && s0.z0 === 4.98 && s0.bt >= 4.98 && s0.bt < 5.4 && s0.n === 6 && Math.abs(s0.dauer - 88.02) < .01 && /1:28/.test(s0.zaehler), `Start ${s0.z0} s (erste Messung kurz danach: ${s0.bt.toFixed(2)} s), ${s0.n} Halte, ${s0.dauer.toFixed(2)} s, Zähler „${s0.zaehler}“`);
  T.pruefe('Bezugsminute: Regler von 0 bis 60 in Schritten von 0,05', regler[0] === 0 && regler[1] === 60 && Math.abs(regler[2] - .05) < 1e-9, regler.join(' · '));
  const mk = await T.js(() => [...document.querySelectorAll('.marken [data-do^="bezugT:"]')].map(b => b.textContent.trim()));
  /* Heft: 05:39 bis 05:52 Uhr vor einem Beginn um 06:00 Uhr, der Nachweis zwei Minuten nach dem Ende. Direkt ist es die nächste echte Schicht, mit denselben Abständen. */
  const hm = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), ZEITEN = direktDa ? [...[-21, -17, -12, -8].map(m => hm(B.von + m)), hm(B.bis + 2)] : ['05:39', '05:43', '05:48', '05:52', '13:32'];
  T.pruefe('Bezugsminute: fünf Marken an der Zeitleiste ' + (direktDa ? 'mit den Abständen des Hefts zur echten Schicht' : 'wie im Heft'), mk.join(' · ') === ZEITEN.join(' · '), mk.join(' · '));
  T.pruefe('Bezugsminute: Sie ist als Probe gekennzeichnet', s0.modus === 2 && s0.uhrT === 'Probe' && /Probe/.test(await T.text('#tafelR')), `Ansicht ${s0.modus}, Uhr „${s0.uhrT} ${s0.uhr}“`);
  await ms(700); const d1 = await lage(); await bis(`!S.bezug || S.bezug.t >= ${d1.bt + 1.2}`, 9000); const d2 = await lage();
  T.pruefe('Bezugsminute: Die Figur bewegt sich mit dem Zähler', weit(d1.akt[0], d2.akt[0]) > 3 && d2.bt > d1.bt + .5 && Math.abs(d2.zug - d2.bt) < .1 && d1.zaehler !== d2.zaehler, `${Math.round(weit(d1.akt[0], d2.akt[0]))} Einheiten, Zeit ${d1.bt.toFixed(2)} → ${d2.bt.toFixed(2)} s, Uhr ${d2.uhr}`);
  T.pruefe('Bezugsminute: Die Kamera folgt, die Wege sagen „Probe“', d2.folgt && await T.js(() => [...document.querySelectorAll('#schilder .wl')].some(e => /^Probe/.test(e.innerText.trim()))));
  await T.bild('bezug-unterwegs');
  /* Pause unterwegs: dieselbe Stelle vor und nach der Pause */
  await T.tu('tourHalt', 150); const q1 = await lage(); await ms(500); const q2 = await lage(); const q3 = await T.js(() => { act('tourHalt'); return S.bezug.t; }); await bis(`!S.bezug || S.bezug.t > ${q3}`, 6000); const q4 = await lage();
  T.pruefe('Pause unterwegs: Zeit und Figur stehen', q1.halt && q1.bt === q2.bt && weit(q1.akt[0], q2.akt[0]) === 0, `steht bei ${q1.bt.toFixed(2)} s`);
  T.pruefe('Weiter am selben Augenblick: Zeit vorher = Zeit nachher', q3 === q2.bt && q4.bt > q3 && q4.bt < q3 + 1.5, `vorher ${q2.bt.toFixed(2)} s, nachher ${q3.toFixed(2)} s, dann ${q4.bt.toFixed(2)} s`);
  /* verdecktes Fenster: Die Uhren stehen */
  await T.js(() => { window.__zu = true; Object.defineProperty(document, 'hidden', { configurable: true, get: () => !!window.__zu }); document.dispatchEvent(new Event('visibilitychange')); }); await ms(200); const u1 = await lage(); await ms(600); const u2 = await lage();
  await T.js(() => { window.__zu = false; document.dispatchEvent(new Event('visibilitychange')); }); await bis(`!S.bezug || S.bezug.t > ${u2.bt}`, 6000); const u3 = await lage();
  T.pruefe('Verdecktes Fenster: Die Uhr steht und läuft danach an derselben Stelle weiter', u1.bt === u2.bt && u3.bt > u2.bt && u3.bt < u2.bt + 1.5, `${u1.bt.toFixed(2)} = ${u2.bt.toFixed(2)} s, danach ${u3.bt.toFixed(2)} s`);
  /* Halt 1 bei Tempo 1: Er dauert 5,5 Sekunden */
  await tempo(4); const erster = await bis('S.tour && S.tour.in', 20000); await tempo(1); await ms(150);
  const gang = () => T.js(() => ({ jetzt: performance.now(), inn: S.tour && S.tour.in ? S.tour.in.t : null, d: S.tour && S.tour.in ? S.tour.in.d : null }));
  const e1 = await lage(), g1 = await gang(); await ms(2000); const g2 = await gang(), e2 = await lage(), lauf = (g2.inn - g1.inn) / ((g2.jetzt - g1.jetzt) / 1000);
  T.pruefe('Halt 1: bei ' + String(B.halte[0][0]).replace('.', ',') + ' s, Gebäude offen, Karte steht, Halt zählt', erster && Math.abs(e1.bt - B.halte[0][0]) < 1e-6 && e1.haus === B.halte[0][1] && e1.bt === e2.bt && e2.inn > e1.inn, `${e1.bt} s, ${e1.uhr} Uhr, Leiste „${e1.leiste.replace(/\s+/g, ' ').slice(0, 60)}“`);
  T.pruefe('Ein Halt dauert 5,5 Sekunden (bei Tempo 1 zählt er eine Sekunde je Sekunde)', g1.d === 5.5 && lauf > .8 && lauf < 1.1, `Länge ${g1.d} s, Gang ${lauf.toFixed(2)}`);
  await T.tu('tourHalt', 60); await T.bild('bezug-halt-1'); await T.tu('tourHalt', 60);
  const zu1 = await bis('S.tour && !S.tour.in', 9000), n1 = await lage();
  T.pruefe('Der Halt schließt von selbst', zu1);
  T.pruefe('Nach dem Halt geht es am selben Augenblick weiter', n1.i === 1 && n1.bt >= B.halte[0][0] && n1.bt < B.halte[0][0] + .6 && !n1.haus, `Halt bei ${B.halte[0][0]} s, weiter bei ${n1.bt.toFixed(2)} s`);
  /* die anderen fünf Halte bei Tempo 4: Keiner wird übersprungen */
  await tempo(4); const gez = [[1, e1.bt, e1.haus, e1.uhr]], sach = [], sachen = () => T.js(() => ({ h: S.haus, zf: (hausZustand(S.haus) || {}).fig || '', akt: [...document.querySelectorAll('#akteure > g')].filter(g => g.getAttribute('opacity') !== '0').map(g => ({ fig: g.dataset.fig, gang: g.dataset.gang, von: +g.dataset.von, bis: +g.dataset.bis, ort: (/translate\(([-\d.]+) ([-\d.]+)\)/.exec(g.getAttribute('transform') || '') || []).slice(1, 3).join(' '), bein: g.querySelector('.b1') ? g.querySelector('.b1').getAttribute('d') : '' })) }));
  for (let n = 1; n < 6; n++) {
    const da = await bis(`S.tour && S.tour.in && S.tour.i === ${n}`, 25000); if (!da) break; await ms(120); const x1 = await lage(); await ms(300); const x2 = await lage(); gez.push([n + 1, x1.bt, x1.haus, x1.uhr, x1.bt === x2.bt && x2.inn > x1.inn]); sach.push(await sachen());
    if (n === 2 || n === 4 || n === 5) { await T.tu('tourHalt', 60); await T.bild('bezug-halt-' + (n + 1)); await T.tu('tourHalt', 60); }
    if (n === 3) { await T.tu('tourHalt', 120); const y1 = await lage(); await ms(450); const y2 = await lage(); await T.tu('tourHalt', 120); T.pruefe('Pause im Halt: Der Halt zählt nicht weiter', y1.halt && y1.inn === y2.inn, `bleibt bei ${y1.inn.toFixed(2)} s`); }
    /* einen Raum antippen hält die Tour an ; „Weiter abspielen“ zählt mit der Zeit weiter, die schon vergangen ist */
    if (n === 1) { await tempo(1); await T.klick('#raumtabs button[data-raum]:last-child', 150); const y1 = await lage(); await ms(450); const y2 = await lage(); await T.tu('tourHalt', 250); const y3 = await lage(); await tempo(4);
      T.pruefe('Einen Raum antippen hält die Tour an, danach zählt der Halt mit der vergangenen Zeit weiter', y1.halt && y1.inn === y2.inn && y1.art === 'bezug' && !y3.halt && y3.inn > y2.inn && y3.inn < y2.inn + 2, `steht bei ${y1.inn.toFixed(2)} s, weiter bei ${y3.inn.toFixed(2)} s`); }
    await bis(`S.tour && (!S.tour.in || S.tour.i !== ${n})`, 9000);
  }
  T.pruefe('Sechs Halte gezählt, bei Tempo 4 wird keiner übersprungen', gez.length === 6 && gez.every((q, n) => Math.abs(q[1] - B.halte[n][0]) < 1e-6 && q[2] === B.halte[n][1]), gez.map(q => `${q[0]}: ${q[1]} s ${q[3]}`).join(' · '));
  T.pruefe('An jedem Halt steht die Uhr der Karte und der Halt zählt', gez.slice(1).every(q => q[4]));
  const HEFT = direktDa ? [...[-19, -16, -16, -12, -8].map(m => hm(B.von + m)), hm(B.bis)] : ['05:41', '05:44', '05:44', '05:48', '05:52', '13:30'];   /* Abnahme 06 und Heft, Tabelle D */
  T.pruefe('Die Uhr der Probe folgt der Tabelle des Hefts: ' + HEFT.join(' · '), gez.every((q, n) => q[3] === HEFT[n] && q[3] === (B.uhr.filter(u => u[0] <= B.halte[n][0]).pop() || [])[1]), gez.map(q => q[3]).join(' · '));
  /* jede Sache mit ihrem eigenen Takt ; dieselbe Sache auf der Straße und im Raum */
  const funkDa = await T.js(() => ZUSATZ.bew.funk.lager.length > 0), alleS = sach.flatMap(q => q.akt), hatS = (L, f, g, v, b) => L.some(a => a.fig === f && (!g || a.gang === g) && a.von === v && a.bis === b), beinA = a => Math.abs(+(/L(-?[\d.]+) 0/.exec(a.bein) || [])[1] + 5);
  /* Variante 1 (so steht es in der App): Bett und Funkgerät laufen wie immer. Die Person hat zugesagt, aber sie wartet: nichts fährt, niemand geht, kein Nachweis ist unterwegs. */
  const w4 = ((sach[2] || { akt: [] }).akt.find(a => a.fig === 'helm')) || null, w5 = ((sach[3] || { akt: [] }).akt.find(a => a.fig === 'helm')) || null;
  T.pruefe('Variante 1: Bett und Funkgerät haben ihren eigenen Takt ; nach der Zusage fährt nichts, niemand geht, kein Nachweis ist unterwegs', hatS(alleS, 'bett', '', 28, 34) && (!funkDa || hatS(alleS, 'funk', '', 30, 42)) && !alleS.some(a => a.fig === 'wagen' || a.fig === 'blatt' || a.gang === 'gang'), `Bett 28–34 s · Funkgerät ${funkDa ? '30–42 s' : 'keins im Lager'} · Sachen an den Halten: ${[...new Set(alleS.map(a => a.fig))].join(', ')}`);
  T.pruefe('Variante 1: Die Person wartet an ihrem Ort (bei 36,5 s und bei 46 s dieselbe Stelle), die Beine stehen still', !!w4 && !!w5 && w4.ort === w5.ort && beinA(w4) < 1e-9 && beinA(w5) < 1e-9, w4 && w5 ? `Ort ${w4.ort} = ${w5.ort}, Ausschlag ${beinA(w5).toFixed(1)}` : 'keine wartende Figur');
  const selbe = sach.filter(q => q.zf).map(q => [q.h.startsWith('bs.') ? 'Baustelle' : q.h, q.zf, q.akt.some(a => a.fig === q.zf)]);
  T.pruefe('Bezugsminute: Dieselbe Sache auf der Straße und im Raum', selbe.length >= (funkDa ? 3 : 2) && selbe.every(q => q[2]), selbe.map(q => `${q[0]}: ${q[1]}`).join(' · '));
  const fertig = await bis('S.tour && S.tour.fertig', 15000), f1 = await lage(), fn1 = await T.js(() => BEZUG.stand().X.n);
  T.pruefe('Ende bei 60 s: Die Uhr zeigt ' + ZEITEN[4] + '. Variante 1: kein Nachweis, nichts ist angekommen', fertig && f1.bt === 60 && f1.uhr === ZEITEN[4] && f1.uhr === B.uhr[8][1] && fn1 === 'Kein Nachweis' && f1.akt.length === 0, `${f1.bt} s, ${f1.uhr} Uhr, Schritt „${fn1}“, ${f1.akt.length} Figuren`); await T.bild('bezug-ende');
  const zurueck = await bis('!S.tour && !S.bezug', 9000); await ms(350); const v2 = await vorher();
  T.pruefe('Am Ende der Bezugsminute sind Ansicht, Auswahl und Ausschnitt wie vorher', zurueck && gleich(v0, v2), `Ansicht ${v2.modus}, Zoom ${v2.zoom.toFixed(2)}, Ausschnitt ${Math.round(v2.px)},${Math.round(v2.py)}, Zeit ${v2.t.toFixed(2)}`);
  const tp = await T.js(() => S.tempo); T.pruefe('Auch das Tempo ist wieder das von vorher (in der Tour war es 4)', tp === 1, `Tempo ${tp}`);
  await T.bild('nach-der-tour');

  /* ---------- C2 · dieselbe Tour mit Variante 2 (mit machbarer Fahrt): Die Annahme wird in der laufenden Tour gesetzt ---------- */
  await tempo(1); await T.tu('tourBezug', 400); await T.klick('#tafelR [data-do="bezugVar:2"]', 400);
  const c0 = await T.js(() => ({ L: { N: BEZUG.lauf().N, tA: BEZUG.lauf().tA }, aA: ZUSATZ.bew.zeit.antwortA, v: BEZUG.variante(), a: BEZUG.lauf().ausgang, tour: !!S.tour && S.tour.art === 'bezug', n: S.tour ? S.tour.l.length : 0, d: S.tour ? S.tour.dauer : 0, prot: PROT.l.filter(e => /^Bezugsminute · Variante 2 gesetzt/.test(e.titel)).length }));
  /* ob die kürzeste gemeldete Strecke rechtzeitig ankommt, entscheiden die Daten */
  const zuMin = u => +u.slice(0, 2) * 60 + +u.slice(3, 5), SOLL2 = zuMin(c0.aA) + c0.L.N <= B.von ? 'gelungen' : 'verspaetet', tA = c0.L.tA;
  T.pruefe('Variante 2 in der laufenden Tour gesetzt: Die Tour läuft weiter (sechs Halte, 88 s), die Annahme steht im Protokoll', c0.v === 2 && c0.a === SOLL2 && c0.tour && c0.n === 6 && Math.abs(c0.d - 88.02) < .01 && c0.prot === 1, `Variante ${c0.v}, Ausgang „${c0.a}“, ${c0.n} Halte, ${c0.d.toFixed(2)} s, ${c0.prot} Zeile im Protokoll`);
  await tempo(4); const gez2 = [], sach2 = [];
  for (let n = 0; n < 6; n++) {
    const da = await bis(`S.tour && S.tour.in && S.tour.i === ${n}`, 25000); if (!da) break; await ms(120); const x1 = await lage(); gez2.push([n + 1, x1.bt, x1.haus, x1.uhr]); sach2.push(await sachen());
    if (n === 3 || n === 4) { await T.tu('tourHalt', 60); await T.bild('bezug-v2-halt-' + (n + 1)); await T.tu('tourHalt', 60); }
    await bis(`S.tour && (!S.tour.in || S.tour.i !== ${n})`, 9000);
  }
  T.pruefe('Variante 2: wieder sechs Halte an denselben Stellen, die Uhr folgt dem Heft', gez2.length === 6 && gez2.every((q, n) => Math.abs(q[1] - B.halte[n][0]) < 1e-6 && q[2] === B.halte[n][1] && q[3] === HEFT[n]), gez2.map(q => `${q[0]}: ${q[1]} s ${q[3]}`).join(' · '));
  const alle2 = sach2.flatMap(q => q.akt);
  T.pruefe('Variante 2: Jede Sache hat ihren eigenen Takt: Bett, Funkgerät, Fahrt, Schritt, Nachweis', hatS(alle2, 'bett', '', 28, 34) && (!funkDa || hatS(alle2, 'funk', '', 30, 42)) && hatS(alle2, 'wagen', '', 36, tA - 4) && (tA - 4 > 46 || hatS(alle2, 'helm', 'gang', tA - 4, tA)) && hatS(alle2, 'blatt', '', 54, 60), `Bett 28–34 s · Funkgerät ${funkDa ? '30–42 s' : 'keins im Lager'} · Fahrt mit dem Auto 36–${tA - 4} s · zu Fuß ${tA - 4}–${tA} s · Nachweis 54–60 s`);
  const selbe2 = sach2.filter(q => q.zf).map(q => [q.h.startsWith('bs.') ? 'Baustelle' : q.h, q.zf, q.akt.some(a => a.fig === q.zf)]);
  T.pruefe('Variante 2: Dieselbe Sache auf der Straße und im Raum', selbe2.length >= 4 && selbe2.every(q => q[2]), selbe2.map(q => `${q[0]}: ${q[1]}`).join(' · '));
  const fertig2 = await bis('S.tour && S.tour.fertig', 15000), f2 = await lage(), fn2 = await T.js(() => BEZUG.stand().X.n);
  T.pruefe('Variante 2: Ende bei 60 s, die Uhr zeigt ' + ZEITEN[4] + ', der Nachweis ist eingegangen', fertig2 && f2.bt === 60 && f2.uhr === ZEITEN[4] && fn2 === 'Nachweis eingegangen' && f2.akt.length > 0, `${f2.bt} s, ${f2.uhr} Uhr, Schritt „${fn2}“`); await T.bild('bezug-v2-ende');
  const zurueck2 = await bis('!S.tour && !S.bezug', 9000); await ms(350);
  T.pruefe('Auch nach der Tour mit Variante 2 sind Ansicht, Auswahl und Ausschnitt wie vorher', zurueck2 && gleich(v0, await vorher()));
  /* zu Fuß: die letzten vier Sekunden vor der Ankunft, gemessen eine Sekunde davor */
  await T.tu('bezugFrei:0', 500); await T.tu('bezugT:' + (tA - 1), 400); const geher = (await sachen()).akt.find(q => q.gang === 'gang') || null, ausschlag = geher ? beinA(geher) : NaN;
  T.pruefe('Zu Fuß schwingen die Beine, Ausschlag höchstens 4', !!geher && geher.von === tA - 4 && geher.bis === tA && ausschlag > 0 && ausschlag <= 4.001, geher ? `Ausschlag ${ausschlag.toFixed(1)} bei ${tA - 1} s` : 'keine Figur zu Fuß'); await T.tu('bezugEnde', 400);
  await T.tu('bezugApp', 300); const c9 = await T.js(() => { document.getElementById('toast').hidden = true; return { v: BEZUG.variante(), a: BEZUG.lauf().ausgang }; });   /* der Hinweis „Annahmen gelöst“ soll nicht in den nächsten Bildern stehen */
  T.pruefe('„Zurück auf den Stand der App“: Es gilt wieder Variante 1', c9.v === 1 && c9.a === 'gescheitert', `Variante ${c9.v}, Ausgang „${c9.a}“`);

  /* ---------- D · die Tour verlassen, frei ansehen, ohne Bewegung ---------- */
  await tempo(1); await T.tu('tourBezug', 500);
  const r1 = await T.js(() => { const z = document.getElementById('zug'); z.value = 45; z.dispatchEvent(new Event('input', { bubbles: true })); return { tour: !!S.tour, bezug: !!S.bezug, t: S.bezug ? S.bezug.t : null, spielt: !!S.spielt }; });
  T.pruefe('Der Regler von Hand verlässt die Tour: Du bleibst in der Probe, an der gewählten Stelle', !r1.tour && r1.bezug && r1.t === 45 && !r1.spielt, `Zeit ${r1.t} s`);
  await ms(900); const r2 = await lage(); T.pruefe('Frei bei ' + B.uhr[6][1] + ' Uhr: Die Uhr stimmt, nichts läuft von selbst', r2.uhr === B.uhr[6][1] && r2.bt === 45);
  await T.tu('haus:material', 900); const m = await T.js(() => ({ haus: S.haus, tour: !!S.tour, z: hausZustand('material'), kopf: document.getElementById('innenKopf').innerText, n: HAUS.material.r.map(r => r[0]) }));
  T.pruefe('Von Hand geöffnet (keine Tour): Das Lager zeigt den Zustand von ' + B.uhr[6][1] + ' Uhr', m.haus === 'material' && !m.tour && m.kopf.includes('Probe · ' + B.uhr[6][1]) && (m.z.raum == null || /Baustelle/.test(m.n[m.z.raum])), m.z.raum == null ? 'kein Funkgerät im Lager' : 'Funkgerät in „' + m.n[m.z.raum] + '“');
  await T.bild('frei-lager-von-hand');
  await T.tu('haus:fuhrpark', 900); const fp = await T.text('#tafelR'); T.pruefe('Von Hand geöffnet: Der Fuhrpark sagt ehrlich, was eingetragen ist', B.fz == null ? /kein Fahrzeug eingetragen/.test(fp) : /Fahrzeug/.test(fp), B.fz == null ? '„kein Fahrzeug eingetragen“' : 'Fahrzeug eingetragen');
  await T.bild('frei-fuhrpark-von-hand'); await T.tu('raus', 300); await T.tu('bezugEnde', 400);
  T.pruefe('„Probe beenden“ gibt die Ansicht von vorher zurück', gleich(v0, await vorher()));
  await T.tu('tourBezug', 400); await T.tu('modus:1', 400); const w1 = await vorher(); T.pruefe('Ein Wechsel der Ansicht beendet die Tour', !w1.tour && !w1.bezug && w1.modus === 1); await T.tu('modus:0', 300);
  /* ohne Bewegung: von Halt zu Halt */
  await T.js(() => { const e = document.querySelector('input[data-eb="ruhig"]'); e.checked = true; e.dispatchEvent(new Event('change', { bubbles: true })); }); await ms(300); await T.tu('tourBezug', 500);
  const o = [await lage()]; await ms(500); const o0 = await lage(); for (let n = 0; n < 5; n++) { await T.tu('tourVor', 220); o.push(await lage()); }
  T.pruefe('Ohne Bewegung: sechs Halte mit „Weiter“, nichts zählt von selbst', o.length === 6 && o.every((q, n) => q.inn != null && Math.abs(q.bt - B.halte[n][0]) < 1e-6 && q.haus === B.halte[n][1]) && o0.inn === o[0].inn, o.map(q => q.bt).join(' · '));
  const ob = await T.js(() => { const v = [...document.querySelectorAll('.tun button')].filter(b => b.offsetParent); return { zur: v.some(b => b.dataset.do === 'tourZur'), pause: v.some(b => b.dataset.do === 'tourHalt') }; });
  T.pruefe('Ohne Bewegung: Die Tafel bietet „Einen Halt zurück“ statt „Pause“', ob.zur && !ob.pause);
  await T.bild('ohne-bewegung-halt-6'); await T.tu('tourZur', 250); const oz = await lage(); T.pruefe('Ohne Bewegung: „Zurück“ geht einen Halt zurück', oz.i === 4 && Math.abs(oz.bt - B.halte[4][0]) < 1e-6);
  await T.tu('tourVor', 200); await T.tu('tourVor', 250); const of = await lage(), on1 = await T.js(() => BEZUG.stand().X.n);
  T.pruefe('Ohne Bewegung, Variante 1: Nach dem letzten Halt steht das Ende (60 s): kein Nachweis, nichts ist angekommen', of.fertig && of.bt === 60 && on1 === 'Kein Nachweis' && of.akt.length === 0, `Schritt „${on1}“, ${of.akt.length} Figuren`);
  await T.tu('tourVor', 350);
  /* dasselbe mit Variante 2: Nach dem letzten Halt steht der Zustand der Ankunft */
  await T.tu('bezugVar:2', 250); await T.tu('tourBezug', 500); for (let n = 0; n < 6; n++) await T.tu('tourVor', 220); const of2 = await lage(), on2 = await T.js(() => BEZUG.stand().X.n);
  T.pruefe('Ohne Bewegung, Variante 2: Nach dem letzten Halt steht der Zustand der Ankunft (60 s), der Nachweis ist eingegangen', of2.fertig && of2.bt === 60 && on2 === 'Nachweis eingegangen' && of2.akt.length > 0, `Schritt „${on2}“, ${of2.akt.length} Figuren`);
  await T.bild('ohne-bewegung-v2-ende'); await T.tu('tourVor', 350); await T.tu('bezugApp', 250); await T.js(() => { const e = document.querySelector('input[data-eb="ruhig"]'); e.checked = false; e.dispatchEvent(new Event('change', { bubbles: true })); }); await ms(300);
  T.pruefe('Am Ende wieder die Ansicht von vorher', gleich(v0, await vorher()));
  schreib();
});
process.exit(gut ? 0 : 1);
