// Das Dossier am Telefon: ein Blatt, Ort + Tag + Ansicht immer zu sehen, Wily im selben Blatt (Schalter zwilling:dossier_1225, dossier-telefon.js). Chef, 25.12.2026.
//   PS_NUR=390|360|1440 PS_DIREKT=… PS_APP_DATEN=… node abnahme/test-66-dossier-telefon.mjs
import { direktDa, mitD3, probe } from './lib.mjs';
if (!direktDa) { console.log('test-66-dossier-telefon: nur mit PS_DIREKT'); process.exit(2); }
const ok = await probe('test-66-dossier-telefon', null, async T => {
  delete mitD3.dossier1225; mitD3.ruhe = true; const { p, js, pruefe, klick } = T, sicht = s => js(s => { const e = document.querySelector(s); return !!e && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().height > 1; }, s);
  const auf = () => js(() => { const f = RE.f.find(x => (x.ob || []).some(d => OBJ[d] && OBJ[d].a === 'schicht')) || RE.f[0]; act('fallId:' + f.id); return f.id; });
  await p.reload(); await p.waitForTimeout(1500); await auf(); await p.waitForTimeout(600); pruefe('ohne Schalter: keine Zeile', !(await js(() => !!document.getElementById('dosTel'))));
  mitD3.dossier1225 = true; await p.reload(); await p.waitForTimeout(1500); pruefe('im Überblick: keine Zeile, die Suche steht da', !(await sicht('#dosTel')));
  const id = await auf(); await p.waitForTimeout(600);
  if (!T.klein) return pruefe('am Schreibtisch: keine Zeile', !(await sicht('#dosTel')));
  const zeile = () => js(() => document.getElementById('dosTel').innerText.split(/\n+/)), oben = () => js(() => { const a = document.getElementById('seite').getBoundingClientRect(), b = document.getElementById('dosTel').getBoundingClientRect(); return b.height > 40 && b.top >= a.top && b.top - a.top < 40 && b.right <= innerWidth; });
  const z0 = await zeile(); pruefe('Ort, Tag und Ansicht', z0.length === 4 && /^(Mo|Di|Mi|Do|Fr|Sa|So) \d\d\.\d\d\./.test(z0[1]) && z0[2] === 'Jetzt' && z0[3] === 'Wily', JSON.stringify(z0.slice(1))); pruefe('eine Zeile, nicht zwei', !(await sicht('#ruheSuche')));
  pruefe('der volle Knopf des Falls ist ohne Rollen zu sehen', await js(() => { const b = document.querySelector('#tafelR .loes-ja,#tafelR .haupt'), r = b && b.getBoundingClientRect(); return !b || r.bottom <= document.getElementById('modi').getBoundingClientRect().top + 1; }));
  const taste = k => js(k => document.getElementById('griff').dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })), k);
  await taste('ArrowDown'); await p.waitForTimeout(350); pruefe('in der kleinsten Höhe zu sehen', await oben()); await taste('ArrowUp'); await taste('ArrowUp'); await p.waitForTimeout(350); await js(() => { document.getElementById('seite').scrollTop = 220; }); await p.waitForTimeout(150); pruefe('beim Rollen zu sehen', await oben()); await T.bild('gerollt');
  const y = await js(() => document.getElementById('seite').scrollTop), lage = () => js(() => JSON.stringify([S.fall, S.modus, S.haus, S.bl, S.opt, document.getElementById('seite').scrollTop])), vor = await lage();
  await klick('#dosTel .dtW', 500); pruefe('Wily: dieselbe Zeile im Fenster', (await js(() => (document.querySelector('#fenster .dosf') || {}).innerText || '')).includes(z0[0])); pruefe('Wily deckt das Blatt ganz zu', await js(() => document.getElementById('fenster').getBoundingClientRect().top <= document.getElementById('seite').getBoundingClientRect().top + 1)); await T.bild('wily');
  await klick('[data-do="dosFrage:0"]', 900); await T.bild('fehlt');
  await js(() => document.getElementById('fenster').close()); await p.waitForTimeout(300); pruefe('Schließen gibt das Dossier zurück, wie es war', (await lage()) === vor && y > 0, await lage());
  await js(() => act('modus:2')); await p.waitForTimeout(700); pruefe('Simulation steht in der Zeile', (await zeile())[2] === 'Simulation'); await js(() => act('haus:' + Object.keys(HAUS)[0])); await p.waitForTimeout(700); pruefe('auch in einem Haus', (await zeile())[0] === z0[0]);
  await klick('#dosTel .dtO', 700); pruefe('ein Tipp auf den Ort: zurück zum Fall', await js(id => S.fall === id && S.modus === 0 && !S.haus && !S.ueb, id)); pruefe('nichts läuft aus dem Bildschirm', await js(() => document.documentElement.scrollWidth <= innerWidth));
});
process.exit(ok ? 0 : 1);
