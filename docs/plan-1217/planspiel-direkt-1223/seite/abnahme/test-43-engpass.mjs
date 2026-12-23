// Der Engpass steht in der ersten Zeile der Stadt (teile/b2-werte.js), Zeile 11.1 des Rezepts vom 22.12.: Lücke und Engpass im Kopf, sicher/ohne Zusage/in Gefahr daneben, „auf dein Ja“ beim Autopilot
//   node abnahme/test-43-engpass.mjs [datei.html]
import { probe } from './lib.mjs';
await probe('test-43-engpass', '', async T => {
  const { js, pruefe } = T; await T.p.waitForTimeout(800);
  const a = await js(() => { const b = [...document.querySelectorAll('#werte .wert')].find(x => /Engpass/.test(x.innerText)), g = RE.pr.eng; return { t: b && b.innerText.replace(/\s+/g, ' '), d: b && b.dataset.do, soll: (Math.round(g.stunden * 10) / 10).toLocaleString('de-DE') + ' Std.', k: g.bahnhof, zu: !b || b.hidden }; });
  pruefe('Engpass im Kopf, gleich der Zahl der App', a.t && a.t.includes(a.soll) && !a.zu, JSON.stringify(a)); await T.bild('kopf'); pruefe('Lücke, Ampel und Autopilot sind auch da', await js(() => /In Gefahr/.test(document.getElementById('werte').innerText) && /ohne Zusage/.test(document.getElementById('seite').innerText) && /Autopilot/.test(document.body.innerText)));
  await js(() => [...document.querySelectorAll('#werte .wert')].find(x => /Engpass/.test(x.innerText)).click()); await T.p.waitForTimeout(400); { const g = await js(() => ({ auf: document.getElementById('fenster').open, z: (document.querySelector('#fenster .gemeint') || { textContent: '' }).textContent.trim(), kn: !!document.querySelector('#fenster .gemeintT [data-do^="haus:g"]') })); pruefe('Ein Tipp zeigt dieselbe Zahl im Weg der Stunde, umrandet', g.auf && a.soll.startsWith(g.z) && g.z.length > 1, JSON.stringify(g)); await T.bild('umrandet'); }
  await js(() => document.querySelector('#fenster .gemeintT [data-do^="haus:g"]').click()); await T.p.waitForTimeout(400); pruefe('Von dort geht es zum Bahnhof', await js(k => S.haus === k, a.k)); await T.tu('raus');
  pruefe('Kein Engpass: die Baustellen der Woche', await js(() => { const g = RE.pr.eng; RE.pr.eng = null; malen({ alles: true }); const t = document.getElementById('werte').innerText; RE.pr.eng = g; malen({ alles: true }); return /Baustellen/.test(t) && !/Engpass/.test(t); }));
  const u = await js(() => { const w = document.getElementById('werte'); return w.scrollWidth - w.clientWidth; }); pruefe('Nichts läuft über den Rand', u <= 1, u);
});
