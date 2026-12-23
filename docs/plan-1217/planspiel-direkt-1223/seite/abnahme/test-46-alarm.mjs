// Unfall-Alarm (alarm.js): bei der Geschäftsführung ganz oben, nie mit Person oder Verletzung. Zeile 4.8 des Rezepts vom 22.12.
//   node abnahme/test-46-alarm.mjs [datei.html]
import { probe } from './lib.mjs';
await probe('test-46-alarm', '', async T => {
  const { js, pruefe } = T, da = () => js(() => ({ band: !!document.getElementById('alarmb'), karte: !!document.querySelector('.alarmk'), oben: !!document.querySelector('#tafelR > .alarmk:first-child') }));
  await js(() => { S.spielt = false; S.ruhig = true; }); await T.tu('profil:gf', 900); let d = await da(); pruefe('Ohne offenen Unfall: kein Alarm', !d.band && !d.karte);
  await T.tu('alarmP:1', 700); d = await da(); pruefe('Probe: Band in der Stadt und Karte ganz oben', d.band && d.karte && d.oben, JSON.stringify(d)); pruefe('Sie heißt „Probe“', await js(() => /Probe/.test(document.querySelector('.alarmk').innerText) && /Probe/.test(document.getElementById('alarmb').innerText))); await T.bild('probe');
  pruefe('Das Band liegt frei in der Stadt', await js(() => { const b = document.getElementById('alarmb'), a = b.getBoundingClientRect(), s = document.getElementById('szene').getBoundingClientRect(); b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return a.left >= s.left - 1 && a.right <= s.right + 1 && a.width > 120 && b.contains(e); }));
  await T.tu('alarmP:0', 500); d = await da(); pruefe('Probe beendet: beides weg', !d.band && !d.karte);
  /* ein echter Eintrag, so wie die App ihn schickt (erfunden) */
  await js(() => { window.__n = OBJ.length; const o = JSON.parse(JSON.stringify(OBJ[0])); Object.assign(o, { a: 'pruefung', n: 'Unfall – Baustelle Muster', u: '', z: 'w', g: 'Gemeldet, noch nicht bearbeitet', v: 'Verwaltung', f: '', q: ['', 'Gemeldet, Tag des Unfalls 21.12.2026', 'Eintrag im Verbandbuch', 'Bearbeitung', ''], b: [], w: [], h: [], l: [], s: null, k: '' }); OBJ.push(o); malen({ alles: true }); }); await T.p.waitForTimeout(500);
  d = await da(); const t = await T.text('.alarmk'); pruefe('Offener Unfall: Alarm bei der Geschäftsführung, ganz oben', d.band && d.oben && /Baustelle Muster/.test(t) && /21\.12\.2026/.test(t) && /Verwaltung/.test(t), t); await T.bild('alarm');
  await T.tu('profil:fp', 900); d = await da(); pruefe('Fuhrpark: kein Alarm', !d.band && !d.karte); await T.tu('profil:vw', 900); d = await da(); pruefe('Verwaltung, die ihn bearbeitet: Alarm', d.band && d.karte);
  await js(() => { OBJ[window.__n].z = 'ok'; malen({ alles: true }); }); await T.p.waitForTimeout(300); d = await da(); pruefe('Bearbeitet: Alarm weg', !d.band && !d.karte); await js(() => { OBJ.length = window.__n; });
  await T.tu('profil:gf', 900); await T.tu('alarmP:1', 500); await js(() => document.querySelector('.alarmk [data-do="alarmW"]').click()); await T.p.waitForTimeout(900); pruefe('„Was jetzt zu tun ist“ spielt den Ablauf zur BG-Unfallanzeige', await js(() => S.tour && S.tour.art === 'ablauf' && /BG-Unfallanzeige/.test(S.tour.n))); await js(() => { act('tourEnde'); act('alarmP:0'); });
  pruefe('In der Suche', await js(() => SUCHL.some(q => q[2] === 'alarmP:1')));
});
