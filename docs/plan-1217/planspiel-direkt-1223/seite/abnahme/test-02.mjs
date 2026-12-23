// Abnahme 02 · Weg B und zurück: B wählen, „Übernehmen“, „Ja“, Zustand „Danach“. Dann „Zurücknehmen“, noch einmal spielen, vergleichen.
// Erwartet: Karte, Text, Stunden, Personen, Folgen und Protokoll zeigen denselben Weg B. Nach dem Zurücknehmen ist alles wie davor.
import { probe } from './lib.mjs';
const SIG = () => { const f = F(), d = f.s.find(q => q.art === 'danach'); return JSON.stringify({ an: AN.s(), gew: AN.gewaehlt, S: [S.modus, S.sim, S.opt, S.fall, Math.round(S.t * 10), S.wert, S.zi, S.zh], werte: document.getElementById('werte').innerText, tafel: document.getElementById('tafelR').innerText, meldung: document.getElementById('meldung').innerText, danach: d ? [d.l, d.x, d.d, d.fp, JSON.stringify(d.w), JSON.stringify(d.r)] : null, wege: szene().w.map(w => w.von + '>' + w.nach).sort() }); };
await probe('test-02', process.argv[2], async (T) => {
  await T.tu('profil:gf'); await T.tu('modus:2'); await T.tu('sim:0'); await T.rechnet(); await T.tu('opt:1'); await T.rechnet();
  const B = await T.js(() => { const o = opts()[1]; return o ? { n: o.n, std: o.std, stdT: std(o.std), si: o.si, p: o.x.p, fp: o.x.fp, schichten: o.x.wahl.length } : null; });
  T.pruefe('Vorschlag B ist gerechnet', !!B, B ? B.n : ''); await T.zeig('#tafelR'); await T.bild('weg-b-gewaehlt');
  const davor = await T.js(SIG);
  const lauf = async (nn) => {
    await T.tu('nehmen'); await T.pruefe('Fenster „Das passiert nach deinem Ja“ nennt Vorschlag B', await T.js((n) => { const t = document.getElementById('fenster').innerText; return /Vorschlag B: \S/.test(t) && t.includes(n); }, B.n)); if (nn === 1) await T.bild('fenster-vor-dem-ja');
    await T.tu('ja', 600); await T.rechnet();
    const D = await T.js(() => { const f = F(), d = f.s.find(q => q.art === 'danach'), g = AN.genommen[0], pv = PROT.l.filter(e => e.art === 'vorschlag').pop(), wege = szene().w.map(w => w.von); return { modus: S.modus, stufe: schritt().art, l: d.l, x: d.x, fp: d.fp, gfp: g && g.fp, gtitel: g && g.titel, prot: pv ? pv.titel : '', wege, tafel: document.getElementById('tafelR').innerText, meldung: document.getElementById('meldung').innerText, folgen: d.r.map(r => r.n + ' ' + r.e), sicher: NEHMEN.minuten(g).sicher, offen: NEHMEN.minuten(g).offen, wocheGen: (R.woche() || {}).gen }; });
    T.pruefe('Nach dem Ja steht die Stadt auf „Danach“', D.modus === 0 && D.stufe === 'danach');
    T.pruefe('Text der Tafel: Vorschlag B mit seinem Titel', /(Weg|Vorschlag) B: /.test(D.tafel) && D.tafel.includes('B: ' + B.n), D.l);
    T.pruefe('Die Beschreibung nennt denselben Titel und dieselben Stunden', D.x.includes(B.n) && D.x.includes(B.stdT + ' gerettet') && D.tafel.includes(B.stdT), D.x.slice(0, 110));
    T.pruefe('Meldung unter der Karte: Vorschlag B', /(Weg|Vorschlag) B: /.test(D.meldung) && D.meldung.includes('B: ' + B.n), D.meldung);
    T.pruefe('Protokoll: derselbe Titel', D.prot.includes('Vorschlag B') && D.prot.includes(B.n), D.prot);
    T.pruefe('Der Schritt „Danach“, die Übernahme und Vorschlag B sind derselbe gerechnete Vorschlag', D.fp === B.fp && D.gfp === B.fp);
    T.pruefe('Karte: genau die Personen von Vorschlag B gehen los', B.p.every(p => D.wege.includes('ma.' + p)) && D.wege.filter(v => v.startsWith('ma.')).length === B.p.length, D.wege.filter(v => v.startsWith('ma.')).length + ' Personen-Wege');
    T.pruefe('Sichere Stunden sind 0, solange niemand zugesagt hat', D.sicher === 0 && D.offen > 0, 'angefragt ' + D.offen + ' Min.');
    T.pruefe('Die Folgen kommen aus Vorschlag B (bis Nachweis und Rechnung)', D.folgen.some(t => /Bahnhof 5/.test(t)) && D.folgen.some(t => /Bahnhof 7/.test(t)), D.folgen.join(' | ').slice(0, 160));
    await T.zeig('#tafelR'); if (nn === 1) await T.bild('danach-weg-b'); const sig = await T.js(SIG);
    await T.tu('rueck', 500); await T.rechnet(); return sig;
  };
  const d1 = await lauf(1); const zurueck1 = await T.js(SIG);
  T.pruefe('Nach „Zurücknehmen“ ist alles wie vor dem Ja (Annahmen, Auswahl, Karte, Tafel, Zahlen, Schritt „Danach“)', zurueck1 === davor, zurueck1 === davor ? '' : 'Unterschied bei ' + (() => { const a = JSON.parse(davor), b = JSON.parse(zurueck1); return Object.keys(a).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k])).join(', '); })());
  await T.zeig('#tafelR'); await T.bild('zurueckgenommen');
  const d2 = await lauf(2); const zurueck2 = await T.js(SIG);
  const ohneF = (t) => t.replace(/Fassung \d+ der Probe/g, 'Fassung n der Probe'), fas = (t) => +((/Fassung (\d+) der Probe/.exec(t) || [])[1] || 0);
  T.pruefe('Noch einmal gespielt: derselbe Zustand „Danach“ (bis auf die Nummer der Fassung)', ohneF(d1) === ohneF(d2)); T.pruefe('Die Fassung der Probe zählt weiter: jede Änderung ist eine neue Fassung', fas(d1) >= 1 && fas(d2) > fas(d1), fas(d1) + ' → ' + fas(d2)); T.pruefe('Und wieder vollständig zurück', zurueck2 === davor);
  T.pruefe('Das Protokoll hat beide Übernahmen und beide Rücknahmen behalten', await T.js(() => PROT.l.filter(e => e.art === 'vorschlag').length === 2 && PROT.l.filter(e => e.art === 'zurueck').length === 2));
  await T.tu('protokoll'); await T.bild('protokoll'); await T.tu('zu');
});
