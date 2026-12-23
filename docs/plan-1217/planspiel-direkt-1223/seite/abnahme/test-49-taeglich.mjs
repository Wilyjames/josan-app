// Die häufigsten Handgriffe des Alltags: von der Probe aus ein Klick bis zum Ergebnis, mit wer fehlt, Stunden, Fahrt, Bett, Kosten (taeglich.js). Als Einsatzleitung, nichts wird geschrieben.
import { probe } from './lib.mjs';
const gut = await probe('test-49-taeglich', process.argv[2], async T => {
  const ruhe = async () => { await T.p.waitForTimeout(150); await T.warte('R.laeuft===0', 60000); await T.p.waitForTimeout(300); }, P = T.pruefe;
  const feld = () => T.js(() => Object.fromEntries([...document.querySelectorAll('[data-tg-folgen]>div')].map(d => [d.dataset.tg, d.querySelector('dd').innerText.trim()]))), stand = () => T.js(() => JSON.stringify([AN.s(), AN.genommen.length]));
  await T.js(() => { S.ruhig = true; profil('gf'); modus(2); act('sim:0'); }); await ruhe(); const vor = await stand();
  P('Alle 15 Handgriffe hängen an einer Zeile des Katalogs', await T.js(() => SPIEL.zeilen().tag.length === TAEGLICH.T.length && TAEGLICH.T.length === 15));
  P('Der häufigste steht oben', await T.js(() => TAEGLICH.T.every((t, i, l) => !i || l[i - 1].z >= t.z) && /Schicht bestätigen/.test(document.querySelector('.tgk .emz').innerText)));
  P('Sie stehen in „Dieser Fall“', await T.js(() => document.querySelectorAll('.tgk .emz').length === 15)); await T.hin('.tgk', 'start'); await T.bild('liste');
  const n = await T.js(() => SPIEL.zeilen().tag.map(q => [q.k, q.n, q.a, q.tg.w || '']));
  for (const [k, name, a, w] of n) {
    await T.js(() => { modus(0); modus(2); act('sim:0'); }); await ruhe(); await T.klick(`.tgk [data-do="spAuf:${k}"]`); await ruhe();   /* Klick 1: Probe, Klick 2: Handgriff */
    const f = await feld(), t = await T.text('.spiel'); if (process.env.PS_LAUT) console.log(name, JSON.stringify(f), (await T.text('.sps')).slice(0, 220));
    P(`${name}: das Ergebnis steht da, mit allen sieben Folgen`, ['Wer', 'Stunden', 'Fahrt', 'Bett', 'Kosten', 'Jetzt'].every(x => f[x]) && t.includes(name) && !/undefined|NaN|\[object/.test(t));
    P(`${name}: Fahrt, Bett und Kosten sind gerechnet oder begründet`, (/km hin/.test(f.Fahrt) || /fehlt|nicht gelesen|nicht zu rechnen/.test(f.Fahrt)) && (/€|fehlt/.test(f.Kosten) || /nicht zu rechnen/.test(f.Kosten)) && !/^0 €|^0,00 €/.test(f.Kosten));
    if (w === 'sp') P(`${name}: gerechnet wird nur die gewählte Person`, !/\n/.test(f.Fahrt) && await T.js(() => !!document.querySelector('#sp-p')));
    if (a === 'einmal') P(`${name}: Ersatz genannt oder „niemand gefunden“`, /Vorschlag: |niemand gefunden/.test(f.Ersatz || f.Neue));
    if (name === 'Person einplanen') await T.bild('einplanen');
  }
  /* Nachgerechnet: Kosten einer Fahrt aus KOSTEN, dieselbe Zahl auf dem Schirm */
  await T.js(() => act('spAuf:' + SPIEL.zeilen().tag.find(q => q.n === 'Kraftstoff anfragen').k)); await ruhe();
  P('Kraftstoff: Kilometer und Betrag gleich dem Rechenkern', await T.js(() => { const s = WW.ohne().w.woche.find(x => x.id === SPIEL.st.sid), k = KOSTEN.von({ wahl: [{ ...s, bes: [{ p: +SPIEL.st.p, fn: '' }], fz: null }] }), t = document.querySelector('[data-tg-folgen]').innerText.replace(/\s/g, ' '); return k.eur > 0 && t.includes(KOSTEN.eu(k.eur).replace(/\s/g, ' ')) && t.includes(KOSTEN.kmT(k.z[0].einfach).replace(/\s/g, ' ')); }));
  P('Wer keine Beträge sehen darf, sieht hier keinen', await T.js(async () => { profil('el'); modus(2); act('spAuf:kt7'); await new Promise(r => setTimeout(r, 600)); const e = document.querySelector('[data-tg="Kosten"]'); return KOSTEN.darf() ? /€|fehlt/.test(e.innerText) : !!e && !/\d\s*€/.test(e.innerText); }));
  await T.js(() => act('spZu')); await T.p.waitForTimeout(300); P('Auch unter „Was wäre wenn?“, Handgriff: dieselbe Gruppe zuerst', /^Im Alltag am häufigsten/.test((await T.text('#spListe')).trim()));
  await T.p.fill('#sp-such', 'tankbeleg'); await T.p.waitForTimeout(200); P('Die Suche filtert auch diese Gruppe', await T.js(() => document.querySelectorAll('#spListe [data-do^="spAuf:kt"]').length === 4));
  P('Nichts angenommen, nichts übernommen', (await stand()) === vor); P('Nichts läuft über', await T.js(() => document.documentElement.scrollWidth <= innerWidth + 1));
});
process.exit(gut ? 0 : 1);
