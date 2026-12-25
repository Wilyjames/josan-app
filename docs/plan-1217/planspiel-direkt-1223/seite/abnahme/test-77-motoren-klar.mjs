// Die acht anderen Motoren in der Form von „Vom Ziel zum Plan“ (motoren-klar.js ; Chef, 25.12.2026, 12:45 ; Schalter zwilling:dossier_1225): oben die Frage, darunter die Antwort, höchstens EIN voller Knopf, der Rest unter „Mehr“.
//   PS_NUR=390 PS_DIREKT=… PS_APP_DATEN=… node abnahme/test-77-motoren-klar.mjs
import { mitD3, probe } from './lib.mjs';
if (!process.env.PS_DIREKT) { console.log('Diese Probe läuft an der direkten Seite: PS_DIREKT und PS_APP_DATEN setzen'); process.exit(2); }
const JARGON = /Restschicht|Lockerung|Überschreitung|Kombination|Schritt gerechnet|\+\d+([.,]\d+)? Std|undefined|NaN|null/, I = [1, 2, 3, 4, 5, 6, 7, 8];
const ok = await probe('test-77-motoren-klar', null, async T => {
  const { p, js, pruefe } = T, w = ms => p.waitForTimeout(ms), auf = async i => { await js(i => act('motor:' + i), i); await p.waitForFunction(i => MOTV.offen() === i, i, { timeout: 30000 }).catch(() => 0); await w(1500); await T.warte(() => { const s = document.querySelector('.zp.mk'); return !s || !s.hasAttribute('data-wartet'); }, 120000).catch(() => 0); await T.warte(() => !R.laeuft, 120000).catch(() => 0) /* beide Male alles gerechnet: Sonst fehlen Griffe, die erst mit einer späten Antwort kommen */; await w(300); };
  const griffe = () => js(() => [...new Set([...document.querySelectorAll('#tafelR [data-do]')].map(e => e.dataset.do))]);
  mitD3.ruhe = true; delete mitD3.dossier1225; await p.reload(); await w(1500); const alt = {}; for (const i of I) { await auf(i); alt[i] = await griffe(); }
  pruefe('ohne Schalter bleiben die alten Ansichten', Object.values(alt).every(l => l.length > 3) && await js(() => !document.querySelector('.zp.mk')));
  mitD3.dossier1225 = true; await p.reload(); await w(1500);
  for (const i of I) {
    await auf(i); const z = await js(() => { const t = document.getElementById('tafelR'), s = t.querySelector('.zp.mk'), m = s && s.querySelector('.zp-mehr'), sicht = e => e.checkVisibility(); return { i: s ? +s.dataset.mk : -1, h: (t.querySelector('h2') || {}).textContent, a: ((s && s.querySelector('.mk-a')) || {}).textContent || '', t: s ? [...s.children].filter(e => e !== m).map(e => e.innerText).join('\n') : '', voll: [...t.querySelectorAll('.zp-fuss .haupt,.mk-k .haupt,.loes-ja')].filter(sicht).length, zu: !!m && !m.open, breit: t.scrollWidth > t.clientWidth + 1 }; });
    pruefe(`${i}: die Frage oben, endet mit „?“`, z.i === i && z.h === await js(i => MKLAR.FRAGE[i], i) && /\?$/.test(z.h), z.h); pruefe(`${i}: die Antwort in höchstens drei Sätzen, kein Fachwort`, z.a.length > 5 && z.a.length < 170 && !JARGON.test(z.t), z.a);
    pruefe(`${i}: höchstens ein voller Knopf, „Mehr“ ist zu, nichts läuft hinaus`, z.voll <= 1 && z.zu && !z.breit, `${z.voll} ${z.zu} ${z.breit}`); const da = await griffe(), weg = alt[i].filter(d => !da.includes(d) && !/^(legende|loesung|opt:|dingX:)/.test(d)); pruefe(`${i}: unter „Mehr“ fehlt kein Griff von früher`, !weg.length, weg.join());
    if ([1, 2, 3, 5].includes(i)) { const q = await js(() => { const J = ZUSATZ.kern.jetzt, heute = [0, 1].flatMap(k => VORAUSK.liste(k)).filter(r => !(r.l || []).length || r.l.some(x => !x.bis || x.bis > J)), z = [...document.querySelectorAll('#tafelR .mk-z')], frei = z.filter(e => !e.closest('details') && e.checkVisibility()).map(e => e.innerText.trim()), oben = document.querySelector('.zp.mk').innerText, weg = heute.filter(r => !frei.includes(r.t)); return { n: heute.length, weg: weg.map(r => r.t), plan: weg.filter(r => (r.l || []).length && oben.includes(r.bn)).length, tot: z.filter(e => e.disabled).length }; });
      pruefe(`${i}: was heute gefährlich ist oder abläuft, steht nie unter „Mehr“ und öffnet sich mit einem Druck`, !q.tot && q.weg.length === q.plan && (i === 3 || q.weg.length <= 1), `${q.n} heute, oben genannt: ${q.weg.join(' | ')}`); }
    await js(() => document.querySelector('.zp-mehr>summary').click()); await w(300); pruefe(`${i}: „Mehr“ geht auf und bleibt offen, wenn neu gezeichnet wird`, await js(() => { act('mkAlle'); return document.querySelector('.zp-mehr').open; })); await T.bild('m' + i);
  }
  await auf(1); pruefe('beim Wechsel ist „Mehr“ wieder zu', await js(() => !document.querySelector('.zp-mehr').open));
  delete mitD3.ruhe; delete mitD3.dossier1225;
});
process.exit(ok ? 0 : 1);
