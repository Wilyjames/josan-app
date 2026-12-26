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
    await js(() => document.querySelector('.zp-mehr>summary').click()); await w(300); pruefe(`${i}: „Mehr“ geht auf und bleibt offen, wenn neu gezeichnet wird`, await js(() => { act('mkAlle'); return document.querySelector('.zp-mehr').open; })); await T.bild('m' + i);
  }
  await auf(1); pruefe('beim Wechsel ist „Mehr“ wieder zu', await js(() => !document.querySelector('.zp-mehr').open));
  /* Autopilot: nicht gelesen ist nicht „nichts“ (COORD, 25.12.2026) */
  const auto = () => js(() => ({ a: (document.querySelector('.zp.mk .mk-a') || {}).textContent || '', k: !!document.querySelector('.zp-fuss [data-do="mkAuftrag"]') })), NICHTS = /Nichts wartet auf dich/, sagt = (stand, satz) => T.app({ kanal: 'josan-planspiel', v: 1, art: 'antwort-stand', gelesen: stand, um: new Date().toISOString(), gruppen: [], satz }, 700);
  await js(() => { WISSEN.von0 = WISSEN.von; WISSEN.von = i => (i === 8 ? { ...WISSEN.von0(8), tun: '' } : WISSEN.von0(i)); sessionStorage.removeItem('josan-planspiel-antwort-an'); sessionStorage.removeItem('josan-planspiel-antwort-stand'); });
  if (await js(() => ANTWAPP.stand === null)) { await auf(8); const x = await auto(); pruefe('Autopilot, Schalter aus: „nicht gelesen“, nie „Nichts wartet auf dich“, der Knopf bleibt', /nicht gelesen/.test(x.a) && !NICHTS.test(x.a) && x.k, JSON.stringify(x)); }
  await js(() => { sessionStorage.setItem('josan-planspiel-antwort-an', '1'); act('raus'); }); await auf(8); const l = await auto(); pruefe('Autopilot, noch nicht gelesen: „werden gerade gelesen“', /gerade gelesen/.test(l.a) && !NICHTS.test(l.a) && l.k, JSON.stringify(l));
  await sagt(false, 'Kein Netz.'); const f = await auto(); pruefe('Autopilot, Lesung gescheitert: „nicht gelesen“, von selbst', /nicht gelesen/.test(f.a) && !NICHTS.test(f.a) && f.k, JSON.stringify(f));
  await sagt(true, ''); const g = await auto(); pruefe('Autopilot, gelesen und leer: erst jetzt „Nichts wartet auf dich“', NICHTS.test(g.a), JSON.stringify(g)); await js(() => { WISSEN.von = WISSEN.von0; });
  delete mitD3.ruhe; delete mitD3.dossier1225;
});
process.exit(ok ? 0 : 1);
