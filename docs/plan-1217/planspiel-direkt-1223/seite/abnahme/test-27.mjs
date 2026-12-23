// Abnahme 27 · Die neun Motoren stehen vorn (motoren-vorn.js).
//   A  Neun Schilder, sofort da ; jedes mit Name, Ergebnis und Zustand ; nichts abgeschnitten.
//   B  Ein Klick öffnet die Ansicht, und die Zahl des Schildes steht dort (aus dem Text der Ansicht gelesen oder dort gezählt, nicht aus dem Schild).
//   C  Jede Funktion ist nach dem Schild noch genau einen Klick entfernt und kommt an.
//   D  Tastatur, Finger (44), keine Bildschleife, Stadt bleibt sichtbar.   E  Eine Annahme ändert Schild und Ansicht zugleich.   F  Fehlt etwas, sagt das Schild warum.
// Aufruf: node abnahme/test-27.mjs [datei.html]
import { probe } from './lib.mjs';
const LANG = 60000;
const schilder = T => T.js(() => [...document.querySelectorAll('#motoren button')].map(e => ({ n: e.querySelector('.mvn').innerText.trim(), z: (e.querySelector('.mvz>b') || e.querySelector('.mvz nb-z') || { innerText: '' }).innerText, t: e.querySelector('.mvz').innerText.replace(/\s+/g, ' ').trim(), s: e.querySelector('.mvs').innerText.trim(), d: e.dataset.z })));
const fertig = async T => { await T.warte('MOTV.fertig&&!document.querySelector(\'#motoren [data-z="rechnet"]\')', LANG); await T.p.waitForTimeout(300); };
/* ein echter Klick mit der Maus oder dem Finger, nicht nur ein Befehl */
const klickSchild = async (T, i) => { await T.js(i => { const e = document.querySelectorAll('#motoren button')[i]; e.scrollIntoView({ block: 'nearest', inline: 'center' }); }, i); await T.p.waitForTimeout(80); await T.js(i => { const e = document.querySelectorAll('#motoren button')[i], r = e.getBoundingClientRect(), o = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!e.contains(o)) throw new Error('Schild ' + (i + 1) + ' ist verdeckt'); e.click(); }, i); await T.p.waitForTimeout(250); };
/* die Zahl, in der Ansicht selbst gesucht oder gezählt: Text der Tafel, Zeilen einer Liste, Kacheln */
const inAnsicht = (T, i) => T.js(i => {
  const e = document.getElementById('tafelR'), kopie = e.cloneNode(true); kopie.querySelectorAll('.mvf').forEach(x => x.remove()); const t = kopie.textContent.replace(/\s+/g, ' '), z = r => { const m = r.exec(t); return m ? m.slice(1) : null; };
  if (i === 0) return z(/(\d+) Schritte?: .*?rettet (?:bis zu )?([\d.,]+ Std\.)/);
  if (i === 1) { const l = [...kopie.querySelectorAll('[data-dt="stunden"] .stw[data-st]')]; return [String(l.length), String(l.filter(q => /Person fehlt/.test(q.textContent)).length)]; }
  if (i === 2) return z(/([\d.]+) Ereignisse? (?:haben|hat) gerade Folgen\. ([\d.]+) Vorg/);
  if (i === 3) return z(/([\d.,]+ Std\.) von .*?([\d.,]+ Std\.) bleiben offen/);
  if (i === 4) return z(/(\d+) (?:Ausfälle reißen|Ausfall reißt) Schichten auf, der größte ([\d.,]+ Std\.(?: \d+ Min\.)?)/);
  if (i === 6) return z(/([\d.]+,\d\d €) für/);
  if (i === 7) return z(/(\d+) Personen haben zuletzt/);
  if (i === 8) { const k = [...kopie.querySelectorAll('.kz')], f = w => { const q = k.find(x => x.textContent.includes(w)); return q ? q.querySelector('b').textContent : null; }; return [f('vorgeschlagen'), f('blockiert')]; }
  return null;
}, i);
/* Vorschau: jeden Zeitraum öffnen und zählen, was er zeigt (eins in der Karte, der Rest darunter) */
const vorschau = async T => { let n = 0, st = 0; for (const h of [0, 1, 2]) { await T.tu('hor:' + h, 200); await T.js(() => { if (document.querySelector('[data-do="vralle"]')) act('vralle'); }); await T.p.waitForTimeout(150); const k = await T.js(() => { const w = VORAUSK.wahl(S.hor); return (w ? 1 : 0) + document.querySelectorAll('#tafelR [data-do^="vri:"]').length; }); n += k; if (!h) st = k; } return [String(n), String(st)]; };
await probe('test-27', null, async T => {
  /* ---------- A ---------- */
  const A0 = await T.js(() => ({ n: document.querySelectorAll('#motoren button').length, namen: [...document.querySelectorAll('#motoren .mvn')].every(e => e.innerText.trim()) }));
  T.pruefe('A1 Neun Schilder stehen beim Öffnen da, jedes mit Namen', A0.n === 9 && A0.namen);
  await fertig(T); const S1 = await schilder(T); console.log(S1.map(q => `   ${q.n}: ${/€/.test(q.t) ? '(Betrag)' : q.t} · ${q.s}`).join('\n'));
  T.pruefe('A2 Jedes Schild trägt ein Ergebnis und einen Zustand', S1.every(q => q.t.length > 3 && /^(ruft dich|ruhig|rechnet|fehlt: .+)$/.test(q.s)));
  const eng = await T.js(() => [...document.querySelectorAll('#motoren button, #motoren .mvn, #motoren .mvz')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).length);
  T.pruefe('A3 Kein Text ist abgeschnitten', eng === 0, eng + ' Stellen');
  const stadt = await T.js(() => { const r = document.getElementById('stadt').getBoundingClientRect(), b = document.getElementById('motoren').getBoundingClientRect(); return { h: Math.min(innerHeight, r.bottom) - r.top, b: b.height, quer: document.documentElement.scrollWidth - innerWidth }; });
  T.pruefe('A4 Die Stadt bleibt sichtbar, die Seite wird nicht breiter', stadt.h >= (T.klein ? 380 : 560) && stadt.b <= 115 && stadt.quer <= 0, JSON.stringify(stadt));
  await T.bild('band');
  /* ---------- B und C ---------- */
  const F = await T.js(() => MOTV.FKT.map(l => l.map(f => f[1])));
  for (let i = 0; i < 9; i++) {
    await T.js(() => { act('zu'); S.ruhig = true; }); await T.tu('modus:0', 150); await klickSchild(T, i); await T.rechnet(LANG); const q = (await schilder(T))[i];
    T.pruefe(`B${i + 1} „${q.n}“: Ein Klick öffnet die Ansicht, das Schild ist markiert`, await T.js(i => MOTV.offen() === i && document.querySelectorAll('#motoren [aria-current]').length === 1 && document.querySelectorAll('#motoren button')[i].hasAttribute('aria-current'), i));
    const v = i === 5 ? await vorschau(T) : await inAnsicht(T, i), sauber = x => String(x).replace(/\s+/g, ' ');
    T.pruefe(`B${i + 1} „${q.n}“: Die Zahlen des Schildes stehen in der Ansicht`, !!v && v.every(x => x != null && sauber(q.t).includes(sauber(x))) && sauber(q.t).startsWith(sauber(v[0])), i === 6 ? 'Betrag' : q.t + ' ↔ ' + JSON.stringify(v));
    if (i === 1 || i === 4) await T.bild('ansicht-' + (i + 1));
    const da = []; for (let k = 0; k < F[i].length; k++) {
      await T.js(() => { act('zu'); S.vk = 0; S.art4 = 0; }); await T.tu('modus:0', 60); await klickSchild(T, i); const r = await T.js(([i, k]) => { const b = [...document.querySelectorAll('#tafelR .mvf button, #tafelR .fkt button')].find(e => e.querySelector('span') && e.querySelector('span').innerText.trim() === MOTV.FKT[i][k][1] || e.innerText.trim().startsWith(MOTV.FKT[i][k][1])); if (!b) return { ohne: 1 }; window.V0 = document.getElementById('tafelR').innerHTML.length + '|' + S.modus + S.sim + S.auto + S.hor + S.verl; const h = b.getBoundingClientRect().height; const zu = b.dataset.do, an = b.classList.contains('an'); b.click(); return { zu, an, h }; }, [i, k]);
      if (r.ohne) { da.push([F[i][k], 'steht in diesem Stand nicht da']); continue; } await T.p.waitForTimeout(120);
      /* angekommen: die Stelle ist markiert, oder ein Fenster ist offen, oder die Ansicht ist gewechselt, oder die Funktion war schon die gezeigte */
      const an = await T.js(() => ({ ziel: !!document.querySelector('.mvda'), auf: document.getElementById('fenster').open, neu: document.getElementById('tafelR').innerHTML.length + '|' + S.modus + S.sim + S.auto + S.hor + S.verl !== window.V0, toast: !document.getElementById('toast').hidden && /gibt es in diesem Stand/.test(document.getElementById('toast').innerText) }));
      da.push([F[i][k], (r.zu.startsWith('mvz') ? an.ziel : an.auf || an.neu || r.an || r.zu === 'wert:0') && !an.toast && r.h >= 44 ? '' : `kam nicht an (${r.zu}, ${Math.round(r.h)})`]);
    }
    const nein = da.filter(q => q[1] && !/steht in diesem Stand nicht/.test(q[1])), weg = da.filter(q => /steht in diesem/.test(q[1])); if (weg.length) console.log(`   ${q.n}: in diesem Stand nicht da: ${weg.map(x => x[0]).join(', ')}`);
    T.pruefe(`C${i + 1} „${q.n}“: jede Funktion mit dem zweiten Klick erreicht (${da.length - weg.length} von ${da.length} stehen da)`, !nein.length && da.length - weg.length >= 5, nein.map(x => x.join(': ')).join('; '));
  }
  /* ---------- D ---------- */
  await T.js(() => act('zu')); await T.tu('modus:0', 200);
  await T.js(() => document.querySelector('#motoren button').focus()); await T.p.keyboard.press('ArrowRight'); await T.p.keyboard.press('ArrowRight'); await T.p.keyboard.press('ArrowRight'); const wo = await T.js(() => document.activeElement.dataset.motor); await T.p.keyboard.press('Enter'); await T.p.waitForTimeout(300);
  T.pruefe('D1 Tastatur: Pfeile gehen von Schild zu Schild, Enter öffnet', wo === '3' && await T.js(() => MOTV.offen() === 3 && document.activeElement.dataset.motor === '3'));
  await T.tu('modus:0', 200); T.pruefe('D2 Zurück zu Jetzt: kein Schild ist mehr markiert', await T.js(() => !document.querySelector('#motoren [aria-current]')));
  await T.rechnet(LANG); await fertig(T);
  const ruhig = await T.js(async () => { const E = document.getElementById('motoren'); let n = 0; const m = new MutationObserver(l => { n += l.length; }); m.observe(E, { subtree: true, childList: true, attributes: true, characterData: true }); await new Promise(r => setTimeout(r, 1500)); m.disconnect(); return n + '|' + E.getAnimations({ subtree: true }).length; });
  T.pruefe('D3 In Ruhe ändert sich im Band nichts, und keine Bewegung läuft', ruhig === '0|0', ruhig);
  /* ---------- E ---------- */
  await T.js(() => { S.ruhig = false; }); const vor = await schilder(T); await T.js(() => { const x = R.halt().p.find(q => q.art !== 'fahrzeug'); AN.setze('aus', x.i, 1); }); await T.rechnet(LANG); await fertig(T); const nachher = await schilder(T);
  await klickSchild(T, 3); await T.rechnet(LANG); const v4 = await inAnsicht(T, 3);
  T.pruefe('E1 Ein Ausfall ändert das Schild „Der beste Plan“, und die Ansicht sagt dasselbe', nachher[3].t !== vor[3].t && (!v4 || v4.every(x => nachher[3].t.includes(x.replace(/\s+/g, ' ')))), vor[3].t + ' → ' + nachher[3].t);
  await T.js(() => AN.leeren()); await T.rechnet(LANG); await fertig(T); const wieder = await schilder(T); T.pruefe('E2 Annahme gelöst: Alle Schilder stehen wieder wie zuvor', JSON.stringify(wieder.map(q => q.t)) === JSON.stringify(vor.map(q => q.t)));
  /* ---------- F: ohne Fall ---------- */
  await T.tu('modus:0', 100); const lo = await T.js(async () => { profil('lo'); await new Promise(r => setTimeout(r, 900)); return [...document.querySelectorAll('#motoren button')].map(e => [e.dataset.z, e.innerText.replace(/\s+/g, ' ')]); });
  T.pruefe('F1 Ein Profil ohne Beträge sieht im Band keinen Betrag, und das Schild sagt warum', !lo.some(q => /\d €/.test(q[1])) && (lo[6][0] !== 'fehlt' || /fehlt: dein Profil/.test(lo[6][1])), lo[6][1]);
  await T.js(() => profil('gf'));
});
