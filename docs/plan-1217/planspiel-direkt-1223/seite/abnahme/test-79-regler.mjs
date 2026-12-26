// Abnahme 79 · Der Regler der Motoren: Jede Einstellung ändert, was man sieht, sie steht oben unter der Antwort, und ein Druck bringt genau den Ausgang zurück. Auftrag des Chefs über COORD, 26.12.2026.
//   PS_NUR=390|1440 PS_DIREKT=<ordner> PS_APP_DATEN=<daten.json> node abnahme/test-79-regler.mjs        Daten: erfundene Musterwoche.
import { direktDa, mitD3, probe } from './lib.mjs';
if (!direktDa) { console.log('test-79-regler: nur mit PS_DIREKT'); process.exit(2); }
mitD3.dossier1225 = true;
/* [Motor, Name, Griff, ändert es die Rechnung in dieser Woche?]  do: = Druck ; sonst Feld:Wert ; „halb“ = die Mitte des Reglers */
const F = [
  [0, 'Stunden', '[data-zielh]', 'halb', 1], [0, 'Obergrenze der Mehrkosten', '[data-deckel]', '50', 1], [0, 'Person fällt aus', 'do', '^anSetz:aus:', 1], [0, 'Fahrzeug fällt aus', 'do', '^anSetz:fz:', 1], [0, 'eigene Fahrzeit', '[data-geld^="min:"]', '600', 1], [0, 'Preis eines Wechsels', '[data-geld="wechsel"]', '25', 1],
  [1, 'eigene Fahrzeit', '[data-geld^="min:"]', '600', 1], [3, 'Plan B', 'do', '^wert:1$', 1], [3, 'Plan C', 'do', '^wert:2$', 1], [3, 'eigene Fahrzeit', '[data-geld^="min:"]', '600', 1], [3, 'Vorliebe', 'vorl', '', 0], [4, 'Ausfall als Annahme', 'do', '^anSetz:aus:', 1],
  [6, 'eigene Entfernung', '[data-geld^="km:"]', '500', 1], [6, 'Bettpreis', '[data-geld="bett"]', '55', 1], [6, 'Obergrenze der Mehrkosten', '[data-deckel]', '50', 1], [6, 'Preis eines Wechsels', '[data-geld="wechsel"]', '25', 1], [6, 'Tempo', 'do', '^kmh:40$', 1], [6, 'kein Kraftstoffpreis', '[data-do-check="ohnePreis"]', 'um', 1],
];
await probe('test-79-regler', null, async T => {
  const { js, pruefe, p } = T;
  const ruhig = async () => { let v = null; for (let k = 0; k < 80; k++) { await p.waitForTimeout(200); const t = await js(() => (R.laeuft ? '…' : '') + document.querySelector('#tafelR').textContent + document.querySelector('#motoren').textContent); if (t === v && t[0] !== '…' && k > 2) return; v = t; } };
  const lies = () => js(() => { const t = document.querySelector('#tafelR'), k = t.cloneNode(true); k.querySelectorAll('.rg-z,.anband').forEach(x => x.remove()); const s = k.querySelector('.zp'); k.querySelectorAll('.zp-mehr').forEach(x => { x.dataset.w = 1; }); const mehr = k.textContent, m = s && s.cloneNode(true); if (m) m.querySelectorAll('.zp-mehr').forEach(x => x.remove()); const n = x => (x || '').replace(/\s+/g, ' ').trim(); return { vorn: n(m && m.textContent), alles: n(mehr), leiste: n(document.querySelector('#motoren').textContent), band: n((t.querySelector('.rg-z .anl') || {}).textContent), hoch: Math.min(...[...t.querySelectorAll('.rg-z button')].map(b => b.getBoundingClientRect().height)), breit: t.scrollWidth <= t.clientWidth + 1 }; });
  const auf = async i => { await js(i => act('motor:' + i), i); await ruhig(); if (i === 0) { await js(() => act('zielA:0')); await ruhig(); } };
  await ruhig();
  for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8]) { await auf(i); pruefe(`Motor ${i}: Ist nichts verstellt, steht oben kein Band`, (await lies()).band === ''); }
  for (const [i, n, wo, wert, rechnet] of F) {
    await auf(i); const v = await lies();
    const ok = await js(([wo, wert]) => { const t = document.querySelector('#tafelR'), feuer = (e, w) => { if (w === 'um') { e.click(); return true; } if (e.tagName === 'SELECT') e.selectedIndex = 1; else e.value = w === 'halb' ? String(Math.round((+e.min + +e.max) / 2)) : w; ['input', 'change'].forEach(a => e.dispatchEvent(new Event(a, { bubbles: true }))); return true; };
      if (wo === 'do') { const e = [...t.querySelectorAll('[data-do]')].find(x => !x.disabled && new RegExp(wert).test(x.dataset.do)); if (!e) return false; act(e.dataset.do); return true; }
      if (wo === 'vorl') { const e = t.querySelector('#vorl-name'); if (!e) return false; feuer(e); act('vorlNeu'); return true; } const e = t.querySelector(wo); return !!e && !e.disabled && feuer(e, wert); }, [wo, wert]);
    if (!ok) { pruefe(`Motor ${i}, ${n}: Der Regler ist da`, false); continue; }
    await ruhig(); const h = await lies();
    if (rechnet) pruefe(`Motor ${i}, ${n}: Das Ergebnis ändert sich`, h.vorn !== v.vorn || h.alles !== v.alles, 'gleich geblieben');
    pruefe(`Motor ${i}, ${n}: Die Einstellung steht oben, die Knöpfe sind groß genug`, h.band.length > 3 && h.breit && (!T.klein || h.hoch >= 44), `${h.band.length} Zeichen, ${Math.round(h.hoch)} hoch`);
    await js(() => { const b = document.querySelector('#tafelR .rg-z [data-do="rgZur:alle"]'); if (b) b.click(); }); await ruhig(); const z = await lies();
    pruefe(`Motor ${i}, ${n}: Ein Druck, und Antwort und Leiste sind wieder genau wie vorher`, z.vorn === v.vorn && z.leiste === v.leiste && z.band === '', [z.vorn === v.vorn ? '' : 'Antwort anders', z.leiste === v.leiste ? '' : 'Leiste anders', z.band].filter(Boolean).join(', '));
  }
  /* zwei zugleich: eine Einstellung allein lösen lässt die andere stehen */
  await auf(6); await js(() => { for (const [q, w] of [['[data-deckel]', '50'], ['[data-geld="bett"]', '55']]) { const e = document.querySelector('#tafelR ' + q); e.value = w; e.dispatchEvent(new Event('change', { bubbles: true })); } }); await ruhig(); const a = await lies(); await js(() => act('rgZur:zd')); await ruhig(); const b = await lies();
  pruefe('Zwei Einstellungen: Eine lösen lässt die andere stehen', /Höchstens/.test(a.band) && /Bettpreis/.test(a.band) && !/Höchstens/.test(b.band) && /Bettpreis/.test(b.band));
  /* Am Telefon eine Zeile, die der Finger schiebt: niedrig, „Zurücksetzen“ immer zu sehen, die neue Einstellung kommt von selbst ins Bild und bleibt es nach dem Neumalen */
  await js(() => { for (const [q, w] of [['[data-deckel]', '50'], ['[data-geld="wechsel"]', '25']]) { const e = document.querySelector('#tafelR ' + q); e.value = w; e.dispatchEvent(new Event('change', { bubbles: true })); } }); await ruhig();
  pruefe('Mehrkosten über der Grenze stehen in der Warnfarbe', await js(() => { const e = document.querySelector('#tafelR .zp-warn'); return !!e && /mehr als deine Grenze/.test(e.textContent) && getComputedStyle(e).color !== getComputedStyle(document.querySelector('#tafelR .mk-a')).color; }));
  if (T.klein) {
    const z0 = () => js(() => { const b = document.querySelector('#tafelR .rg-z'), l = b.querySelector('.anl'), r = l.getBoundingClientRect(), u = b.querySelector('.mini').getBoundingClientRect(); return { hoch: b.offsetHeight, rollt: l.scrollWidth > l.clientWidth + 1, x: l.scrollLeft, fest: u.left >= r.right - 1 && u.right <= innerWidth, da: [...l.children].map(e => { const k = e.getBoundingClientRect(); return [e.textContent, k.left >= r.left - 1 && k.left < r.right - 40]; }) }; });
    await js(() => { const e = document.querySelector('#tafelR [data-geld="bett"]'); e.value = '57'; e.dispatchEvent(new Event('change', { bubbles: true })); }); await ruhig(); await p.waitForTimeout(700); const z1 = await z0(), n = z1.da.find(x => /57/.test(x[0]));
    pruefe('Telefon: eine Zeile, höchstens 56 hoch, „Zurücksetzen“ steht fest daneben', z1.hoch <= 56 && z1.rollt && z1.fest, JSON.stringify(z1)); pruefe('Telefon: Die neue Einstellung ist im Bild', !!n && n[1], JSON.stringify(z1.da));
    pruefe('Telefon: Die Zeile öffnet am Anfang, die neue Einstellung steht vorn und ganz da', z1.x === 0 && /57/.test(z1.da[0][0]), JSON.stringify(z1.da)); pruefe('Die Zeile heißt für den Vorleser „Eingestellt“', await js(() => document.querySelector('#tafelR .rg-z .anl').getAttribute('aria-label') === 'Eingestellt'));
    /* echter Finger auf einen halb sichtbaren Knopf: Er kommt ins Bild und nimmt nichts zurück ; der zweite Druck nimmt ihn zurück */
    const griff = () => js(() => { const l = document.querySelector('#tafelR .rg-z .anl'), r = l.getBoundingClientRect(), f = frameElement ? frameElement.getBoundingClientRect() : { left: 0, top: 0 }, e = [...l.children].map(e => [e, e.getBoundingClientRect()]).find(([, k]) => k.right > r.right - 23 && k.left < r.right - 6); if (!e) return null; e[0].dataset.probe = 1; return { t: e[0].textContent, x: f.left + (Math.max(e[1].left, r.left) + r.right) / 2, y: f.top + e[1].top + 22, n: l.children.length }; });
    const g = await griff(); if (g) { await p.mouse.click(g.x, g.y); await p.waitForTimeout(700); const d = await js(t => { const l = document.querySelector('#tafelR .rg-z .anl'), r = l.getBoundingClientRect(), e = [...l.children].find(e => e.textContent === t), k = e && e.getBoundingClientRect(), f = frameElement ? frameElement.getBoundingClientRect() : { left: 0, top: 0 }; return { n: l.children.length, ganz: !!k && k.right <= r.right && k.left >= r.left - 1, x: k ? f.left + k.right - 14 : 0, y: k ? f.top + k.top + 22 : 0 }; }, g.t);
      pruefe('Telefon: Ein halb sichtbarer Knopf kommt erst ins Bild und nimmt nichts zurück', d.n === g.n && d.ganz, JSON.stringify([g, d])); await p.mouse.click(d.x, d.y); await ruhig(); pruefe('Telefon: Der zweite Druck nimmt ihn zurück', await js(t => { const l = document.querySelector('#tafelR .rg-z .anl'); return !!l && ![...l.children].some(e => e.textContent === t); }, g.t), g.t);
      await js(() => { const e = document.querySelector('#tafelR [data-geld="wechsel"]'); e.value = '26'; e.dispatchEvent(new Event('change', { bubbles: true })); const f = document.querySelector('#tafelR [data-deckel]'); f.value = '50'; f.dispatchEvent(new Event('change', { bubbles: true })); }); await ruhig(); } else pruefe('Telefon: Ein Knopf ragt halb heraus', false, JSON.stringify(z1.da));
    await js(() => { document.querySelector('#tafelR .rg-z .anl').scrollLeft = 60; }); await js(() => act('mkAlle')); await p.waitForTimeout(300); const z2 = await z0(); pruefe('Telefon: Nach dem Neumalen steht die Zeile, wo sie stand', Math.abs(z2.x - 60) <= 1, String(z2.x));
  }
  if (!T.klein) pruefe('Simulation: „Jetzt | Danach“ steht unter den Farben, nicht darauf', await js(() => { const a = document.querySelector('#legL'), b = document.querySelector('#wandel'); if (!a.offsetHeight || !b || !b.offsetHeight) return false; return b.getBoundingClientRect().top >= a.getBoundingClientRect().bottom; }));
  await T.bild('band'); await js(() => act('rgZur:alle'));
});
