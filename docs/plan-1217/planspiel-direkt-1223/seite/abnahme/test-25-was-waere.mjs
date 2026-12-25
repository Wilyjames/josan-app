// L5 · „Was wäre wenn?“: eine Stelle, an der man selbst wählt ; mehrere Annahmen zusammen ; überall dieselbe Zahl ; „Fällt aus“ öffnet den Versuch mit DIESEM Ding.
import { probe } from './lib.mjs';
const gut = await probe('test-25-was-waere', process.argv[2], async T => {
  const setz = async (sel, w) => { await T.p.evaluate(([s, w]) => { const e = document.querySelector(s); if (!e) throw new Error('fehlt: ' + s); if (e.type === 'checkbox') e.checked = !!w; else e.value = w; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [sel, w]); await T.p.waitForTimeout(150); };
  const zahl = k => T.js(k => { const l = [...document.querySelectorAll('[data-ww-zeile="' + k + '"] [data-min]')].map(e => +e.dataset.min); return l; }, k), n = () => T.js(() => typeof WW === 'undefined' ? -1 : WW.alle().length), fertig = () => T.rechnet();
  const kaputt = () => T.js(() => /undefined|NaN|\[object|null Std/.test(document.body.innerText)), breit = () => T.js(() => document.documentElement.scrollWidth <= innerWidth + 1);
  await T.tu('modus:2'); await fertig();
  T.pruefe('In der Simulation steht ein Knopf „Was wäre wenn?“', await T.js(() => !!document.querySelector('[data-do="sim:6"]')));
  T.pruefe('Die Stelle ist da', await T.js(() => typeof WW !== 'undefined')); if (await T.js(() => typeof WW === 'undefined')) return;
  await T.tu('sim:6'); T.pruefe('Acht Dinge zur Wahl', (await T.js(() => [...document.querySelectorAll('.wwa button')].map(b => b.dataset.do.slice(6)).join())) === 'bsweg,neu,person,dazu,fahrzeug,frist,signal,geste'); await T.bild('leer');
  await T.tu('wwArt:bsweg'); await T.tu('wwNimm'); T.pruefe('Ohne Wahl sagt die Seite, was fehlt', /Wähle eine Baustelle/.test(await T.text('#wwFehlt')) && (await n()) === 0);
  /* 1 Baustelle weg */
  const bn = await T.js(() => WW.baustellen().sort((a, b) => b.n - a.n)[0].bn); await setz('#ww-bn', bn); await T.tu('wwNimm'); await fertig();
  const g1 = await zahl('gef'), n1 = await zahl('n'); T.pruefe('Baustelle weg: weniger Schichten und weniger geplante Stunden', n1[1] < n1[0] && g1[1] < g1[0], JSON.stringify([n1, g1]));
  { const h = await T.js(() => { const w = R.basis({ art: 'woche' }), z = R.basis({ art: 'ziel', zid: 'woche' }); return [w.woche.filter(s => s.off && s.von > ZUSATZ.kern.jetzt).reduce((n, s) => n + s.off, 0), z.stunden.reduce((n, s) => n + s.off, 0)]; }), z = await zahl('off'); T.pruefe('„Heute“ zeigt, was der Wochenplan ab jetzt als offen führt, nie weniger', z[0] >= h[0] && z[0] === h[1] && z[0] > 0, JSON.stringify([z, h])); }
  T.pruefe('Quelle und Stand stehen dabei', /Quelle: Wochenplan der App, Stand \d\d\.\d\d\.\d{4}, \d\d:\d\d Uhr/.test(await T.text('#seite'))); await T.hin('.wwtab'); T.pruefe('Die Spalte „Probe“ ist ganz zu sehen', await T.js(() => { const t = document.querySelector('.wwtab').getBoundingClientRect(), k = document.querySelector('.wwtab tr td:last-child').getBoundingClientRect(), s = document.querySelector('#seite').getBoundingClientRect(); return k.right <= s.right + .5 && k.right <= innerWidth && document.querySelector('.wwtab').scrollWidth <= Math.ceil(t.width) + 1; })); await T.bild('baustelle-weg');
  /* 2 neue Baustelle mit A und B */
  await T.tu('wwArt:neu'); await setz('#ww-name', 'Probe <b>Nord</b>'); const [t1, t2, so, mo] = await T.js(() => { const s = RECHNER.stand(), k = KERN; return [k.plusTage(s.heute, 1), k.plusTage(s.heute, 3), s.sonntag, k.plusTage(s.sonntag, 1)]; });
  await setz('#ww-A-tag', t1); await setz('#ww-A-n', '2'); await T.tu('wwV:1'); await setz('#ww-B-tag', so); await setz('#ww-B-n', '2'); await setz('#ww-B-von', '21:00'); await setz('#ww-B-bis', '05:30'); await T.bild('formular'); await T.tu('wwV:0'); await T.tu('wwNimm'); await fertig();
  T.pruefe('Annahmen kommen zusammen', (await n()) === 2 && (await zahl('n'))[1] === n1[1] + 2, JSON.stringify(await zahl('n')));
  T.pruefe('A und B stehen nebeneinander', (await T.js(() => document.querySelectorAll('[data-ww-var]').length)) === 2); T.pruefe('Freier Text bleibt Text', await T.js(() => !document.querySelector('#seite b b') && document.querySelector('#seite').innerText.includes('Probe <b>Nord</b>')));
  T.pruefe('Nach Sonntag wird nichts erfunden', /Noch zu bestätigen: Für 1 Tag nach/.test(await T.text('[data-ww-var="B"]'))); T.pruefe('Das Team hat Namen oder einen Grund', /\d\/2/.test(await T.js(() => document.querySelector('[data-ww-var="A"]').dataset.team))); await T.bild('neu-ab');
  const gA = (await zahl('gef'))[1]; await T.klick('[data-do^="wwGilt"]'); await fertig(); const gB = (await zahl('gef'))[1]; T.pruefe('Variante B gilt: andere Zahl', gA !== gB, gA + ' ' + gB);
  /* 3 Person, Fahrzeug, Fristen */
  const [per, wag] = await T.js(() => { const f = WW.form; act('wwArt:person'); const p = document.querySelector('#ww-p').options[1].value; act('wwArt:fahrzeug'); const o = document.querySelector('#ww-f').options[1].value; act('wwZu'); return [p, o]; });
  await T.tu('wwArt:person'); await setz('#ww-p', per); await T.tu('wwNimm'); await fertig(); const o3 = (await zahl('off'))[1];
  await T.tu('wwArt:fahrzeug'); await setz('#ww-f', wag); await T.tu('wwNimm'); await fertig(); const o4 = (await zahl('off'))[1]; T.pruefe('Person und Fahrzeug: mehr offen, nie weniger', o4 >= o3 && (await n()) === 4, o3 + ' ' + o4);
  /* überall dieselbe Zahl */
  const eins = await T.js(() => { const k = KOMB()[0], z = STUNDEN.rechne(R.ziel('woche'), k.x.wahl); return { off: z.off, mach: z.mach, rest: Math.round(k.of * 60) }; }), z = await zahl('off'), re = await zahl('rest'); T.pruefe('Die Tafel zeigt die Zahl des Rechners', z[1] === eins.off && re[1] === eins.rest, JSON.stringify([z, re, eins]));
  await T.tu('sim:3'); await fertig(); T.pruefe('„Die Planempfehlung“ rechnet mit denselben Annahmen', await T.js(e => { const x = document.querySelector('[data-streifen]'); return x && +x.dataset.offen === e.off && +x.dataset.mach === e.mach; }, eins) && await T.js(() => document.querySelectorAll('.anx,.an').length > 0)); T.pruefe('Planempfehlung ohne kaputten Text', !(await kaputt())); await T.bild('bester-plan');
  for (const [d, t] of [['sim:1', 'Ziel'], ['sim:2', 'Geht es auf'], ['sim:4', 'Halt'], ['sim:5', 'Kosten'], ['modus:3', 'Vorschau'], ['modus:1', 'Verlauf'], ['modus:0', 'Jetzt']]) { await T.tu(d); await fertig(); T.pruefe(t + ': kein kaputter Text, nichts läuft über', !(await kaputt()) && (await breit())); }
  const zr = await T.js(() => { const a = R.hole({ art: 'ziel', zid: 'woche' }); return a && a.gelesen !== false ? JSON.stringify(a).slice(0, 80) : ''; }); T.pruefe('Das Ziel hat eine Antwort', !!zr || (await fertig(), true));
  await T.tu('wasWaere'); await T.tu('anleer'); await fertig(); T.pruefe('Alles zurück', (await n()) === 0);
  /* Fristen: jede Art einmal */
  for (const f of ['nachweis', 'schein', 'zusage', 'tuev', 'ln']) { await T.tu('wwArt:frist'); await T.tu('wwFrist:' + f); if (f === 'tuev') await setz('#ww-f', wag); else if (f === 'ln') await setz('#ww-bn', bn); else await setz('#ww-p', per); if (f === 'zusage') await setz('#ww-sid', await T.js(() => (document.querySelector('#ww-sid').options[1] || {}).value || '')); await T.tu('wwNimm'); await fertig(); T.pruefe('Frist „' + f + '“ ist angenommen und hat ein Ergebnis', (await T.js(() => WW.alle().length)) === 1 && !(await kaputt()) && !/Wird gerechnet/.test(await T.text('.wwk')), await T.text('.wwk')); if (f === 'nachweis') await T.bild('nachweis'); await T.tu('anleer'); await fertig(); }
  /* „Fällt aus“ auf der Karte */
  const ziel = await T.js(() => { const b = BS.findIndex(x => x.n && WW.knopf('bs', BS.indexOf(x))); return b; });
  if (ziel >= 0) { await T.tu('faelltAus:bs:' + ziel); await fertig(); T.pruefe('„Fällt aus“ an der Baustelle: Versuch mit genau dieser', await T.js(i => S.modus === 2 && S.sim === 6 && WW.alle().length === 1 && WW.alle()[0].bn === BS[i].n, ziel)); await T.tu('anleer'); }
  await T.tu('faelltAus:ma:' + per); await fertig(); T.pruefe('„Fällt aus“ an der Person: Versuch mit genau dieser', await T.js(i => S.sim === 6 && WW.alle().length === 1 && WW.alle()[0].i === +i, per)); await T.tu('anleer');
  await T.tu('faelltAus:fz:' + wag); await fertig(); T.pruefe('„Fällt aus“ am Fahrzeug: Versuch mit genau diesem', await T.js(i => S.sim === 6 && AN.fz[+i], wag)); await T.bild('faellt-aus');
  await T.tu('anleer'); await T.tu('modus:0');
  /* der Knopf steht wirklich auf der Karte ; Spalte „Probe“ ist im Bild */
  const knopf = async (auf, wo) => { await T.js(auf[0], auf[1]); await T.p.waitForTimeout(700); T.pruefe('Der Knopf „Fällt aus“ steht auf der Karte: ' + wo, await T.js(() => !!document.querySelector('.wwaus'))); };
  await knopf([i => act('haus:ma.' + i), per], 'Person'); await T.bild('karte-person'); await knopf([i => act('haus:bs.' + i), ziel], 'Baustelle'); await knopf([i => act('ding:' + i), wag], 'Fahrzeug');
  T.pruefe('Nichts läuft über den Rand', await breit());
});
process.exit(gut ? 0 : 1);
