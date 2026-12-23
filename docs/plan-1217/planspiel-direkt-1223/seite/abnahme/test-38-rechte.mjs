// Wer darf was im Planspiel (RECHTE-PLANSPIEL-1223.md): lesen, Einsatzleitung, Leitung, Administrator ; dazu: das Feld fehlt. 1440 und 390.
//   PS_DIREKT=<ordner>/planspiel-fassung PS_APP_DATEN=<daten.json> node abnahme/test-38-rechte.mjs
import fs from 'node:fs'; import zlib from 'node:zlib'; import { probe, direktDa } from './lib.mjs';
const ST = { lesen: { lesen: true, simulieren: false, einstellen: false, tief: false }, einsatzleitung: { lesen: true, simulieren: true, einstellen: true, tief: false }, leitung: { lesen: true, simulieren: true, einstellen: true, tief: false }, administrator: { lesen: true, simulieren: true, einstellen: true, tief: true } };
const AUGEN = { lesen: 'gf', einsatzleitung: 'el', leitung: 'gf', administrator: 'ad' }, SATZ = 'Nur ansehen. Freigeben kann der Administrator.', TIEF = 'stellt der Administrator ein';
const PROBEKNOPF = '[data-do^="nehmen:"],[data-do="nehmen"],input[data-zielh],input[data-deckel],input[data-geld],input[data-an],[data-do="sim:6"],[data-do^="ww"],[data-do="apLauf"],[data-do="apHand"],[data-do^="apZ:"],[data-do^="apJa"],[data-do^="apNein"],[data-do="uebung"],[data-do="wasWaere"],[data-do^="kmh:"]', EINKNOPF = '[data-do^="eDreh:"],[data-do^="eWahl:"],[data-do^="eStd"],[data-do="eJa"],[data-do^="dreh:"],[data-do^="wahlE:"],[data-do="einstJa"]';
const ANSICHT = [['Dieser Fall', 'modus:2', 'sim:0'], ['Vom Ziel her', 'modus:2', 'sim:1'], ['Der beste Plan', 'modus:2', 'sim:3'], ['Was kostet es?', 'modus:2', 'sim:5'], ['Vorschau', 'modus:3', 'hor:1'], ['Verlauf', 'modus:1', 'verl:0'], ['Steuern', 'mauto:0'], ['Aktionen', 'mauto:1']];
await probe('test-38-rechte', null, async T => {
  const sicht = s => T.js(s => [...document.querySelectorAll('#tafelR :is(' + s + ')')].filter(e => e.getClientRects().length).map(e => e.dataset.do || Object.keys(e.dataset)[0]), s), text = () => T.text('#tafelR'), oft = (t, s) => t.split(s).length - 1;
  const setz = async q => { if (direktDa) await T.app({ art: 'rechte', planspiel: q }, 400); else { await T.js(q => RECHTP.setze(q), q); await T.p.waitForTimeout(300); } };
  /* Das Feld fehlt: Leitung, Administrator, Einsatzleitung wie bisher ; jedes andere angemeldete Profil liest nur ; ohne bekanntes Profil bleibt alles, wie es war */
  const F = await T.js(() => { const alt = ZUSATZ.profil.ich, o = {}; for (const k of ['gf', 'ad', 'el', 'fp', 'tl', 'qm', '']) { ZUSATZ.profil.ich = k ? { k, darf: [k] } : undefined; o[k] = [RECHTP.sim(), RECHTP.ein(), RECHTP.tief()].map(Number).join(''); } ZUSATZ.profil.ich = alt; return o; });
  T.pruefe('Das Feld fehlt: Niemand wird eingeschlossen, die anderen lesen', F.gf === '111' && F.ad === '111' && F.el === '110' && F.fp === '000' && F.tl === '000' && F.qm === '000' && F[''][0] === '1', JSON.stringify(F));
  /* Die Rechte liegen schon in den Daten, wenn die Seite aufgeht: Sie muss für jede Stufe aufgehen (am 23.12. tat sie es ohne „simulieren“ nicht) */
  if (direktDa) {
    const R = JSON.parse(fs.readFileSync(process.env.PS_APP_DATEN, 'utf8')), o = JSON.parse(zlib.inflateRawSync(Buffer.from(R.d3, 'base64')).toString('utf8')); let n = 0;
    for (const [name, r] of [['lesen', ST.lesen], ['Einsatzleitung', ST.einsatzleitung], ['Administrator', ST.administrator]]) {
      const vor = await T.gefragt('gezeigt'), schief = await T.gefragt('fehler'), d3 = zlib.deflateRawSync(Buffer.from(JSON.stringify({ ...o, planspielRechte: r }))).toString('base64');
      await T.app({ art: 'stand', quelle: 'direkt', gelesen: new Date(o.kern.jetzt * 6e4 + ++n * 60000).toISOString(), d1: R.d1, d2: R.d2, d3 }, 200);
      for (let i = 0; i < 300 && (await T.gefragt('gezeigt')) <= vor && (await T.gefragt('fehler')) <= schief; i++) await T.p.waitForTimeout(100);
      const auf = (await T.gefragt('gezeigt')) > vor; T.pruefe(`Die Seite geht auf, wenn die Rechte „${name}“ schon in den Daten stehen`, auf && (await T.gefragt('fehler')) === schief, auf ? '' : JSON.stringify(await T.letzte('fehler'))); if (!auf) return;
      await T.p.waitForTimeout(400); await T.warte('window.FERTIG===1', 60000); T.pruefe(`… und „${name}“ gilt gleich`, await T.js(r => RECHTP.sim() === r.simulieren && RECHTP.ein() === r.einstellen && RECHTP.tief() === r.tief, r));
    }
  }
  const zahlen = {};
  for (const [n, r] of Object.entries(ST)) {
    await T.tu('zu', 50); await T.tu('profil:' + AUGEN[n], 250); await setz(r); await T.rechnet(); const N = n + ': ', da = [], ohne = [];
    for (const [name, ...d] of ANSICHT) {
      await T.js(() => { act('zu'); S.auto = 0; S.einst = ''; S.dt = ''; }); for (const x of d) await T.tu(x, 120); await T.rechnet(); const t = await text(), k = await sicht(PROBEKNOPF), hier = /Fall|Ziel|Plan|kostet|Steuern/.test(name);
      if (r.simulieren) { if (hier && !k.length) ohne.push(name); if (t.includes(SATZ)) ohne.push(name + ' trägt den Satz'); } else { if (k.length) da.push(name + ': ' + k.slice(0, 4)); if (oft(t, SATZ) > 1 || (hier && oft(t, SATZ) !== 1)) ohne.push(`${name} trägt den Satz ${oft(t, SATZ)}-mal`); }
      if ((n === 'lesen' || n === 'leitung') && name !== 'Steuern' /* dort steht eine Zahl auf einem Knopf der Probe: „Probe-Uhr 24 Std. weiter“ */) (zahlen[name] || (zahlen[name] = {}))[n] = [...new Set((t.replace(/\u00a0/g, ' ').match(/\d+(,\d+)? (Std\.|€)/g) || []))].sort().join('|');
    }
    T.pruefe(N + (r.simulieren ? 'Simulieren ist ganz offen, kein Satz „Nur ansehen“' : 'Kein Regler, kein Übernehmen, genau ein Satz im Kopf'), !da.length && !ohne.length, [...da, ...ohne].join(' · '));
    if (!r.simulieren) { const m = await T.js(() => { const o = []; for (const s of [1, 3, 5]) { act('zu'); act('modus:2'); act('sim:' + s); for (const e of document.querySelectorAll('#tafelR .mvf button')) if (e.getClientRects().length) o.push(e.querySelector('span').innerText.trim()); } return o; }), f = m.filter(x => /ändern|festlegen|setzen|proben/.test(x)); T.pruefe(N + 'Die Felder der Motoren führen nur zu Ergebnissen', m.length > 8 && !f.length, m.length + ' Felder' + (f.length ? ', zu viel: ' + f.join() : '')); }
    /* der Wächter: ein Befehl von anderswo (Taste, alter Knopf) */
    await T.js(() => { act('zu'); S.auto = 0; S.einst = ''; }); await T.tu('modus:2'); await T.tu('sim:0'); await T.rechnet(); await T.tu('nehmen:0', 400); const auf = await T.js(() => document.getElementById('fenster').open); await T.tu('zu', 50);
    await T.tu('sim:6', 250); const wenn = await T.js(() => S.sim === 6);
    T.pruefe(N + (r.simulieren ? '„Übernehmen“ und „Was wäre wenn?“ gehen auf' : '„Übernehmen“ und „Was wäre wenn?“ bleiben zu, auch als Befehl'), auf === r.simulieren && wenn === r.simulieren, `Übernehmen ${auf}, Was wäre wenn ${wenn}`);
    /* Einstellen: eine einfache Frist, eine Stufe, ein Soll */
    const E = await T.js(async () => { const R0 = EINST.Z.r, ix = f => R0.findIndex(f), frist = ix(r => r[1] === 'frist' && r[15] && r[5] === 'zahl' && typeof r[6] === 'number' && (r[12] == null || r[6] + (r[13] || 1) <= r[12])), soll = ix(r => r[1] === 'profilziel' && r[15] && typeof r[6] === 'number' && (r[12] == null || r[6] + (r[13] || 1) <= r[12])), stufe = ix(r => r[0] === 'selbst.global'), o = [];
      act('zu'); act('modus:0'); for (const [i, tab] of [[frist, 3], [soll, 1], [stufe, 4]]) { act('einstAlle'); act('eTab:' + tab); EINST.st.mehr = 999; act('eAuf:r' + i); const t = document.getElementById('tafelR'), z = [...t.querySelectorAll('.ez')].find(e => e.querySelector(`[data-do="eAuf:r${i}"]`)); const regler = z ? [...z.querySelectorAll('[data-do^="eDreh:"],[data-do^="eWahl:"]')].filter(e => e.getClientRects().length).length : -1, wert = z ? /Gilt heute|In der App/.test(z.innerText) : false, schl = z ? /stellt der Administrator ein/.test(z.innerText) && !!z.querySelector('.schl') : false, kopf = t.innerText.split('Nur ansehen. Freigeben kann der Administrator.').length - 1;
        const vor = JSON.stringify(EINST.P.w); act(EINST.Z.r[i][5] === 'zahl' ? `eDreh:${i}:1` : `eWahl:${i}:0`); const neu = JSON.stringify(EINST.P.w) !== vor; for (const k in EINST.P.w) delete EINST.P.w[k]; o.push({ regler, wert, schl, neu, kopf, fest: !EINST.Z.r[i][15] }); }   /* fest: Die App lässt diesen Wert von diesem Konto gar nicht stellen (Stufe 0 bis 3 gehört der Geschäftsführung) */  act('eTab:0'); return o; });
    const [F, SO, SG] = E, gut = r.einstellen ? F.regler > 0 && F.neu && !F.schl : F.regler === 0 && !F.neu, tiefOk = [SO, SG].every(q => (q.fest ? q.regler === 0 && !q.neu : r.tief ? q.regler > 0 && q.neu && !q.schl : q.regler === 0 && !q.neu && q.schl));
    T.pruefe(N + (r.einstellen ? 'Eine Frist lässt sich stellen' : 'Eine Frist ist nur zu lesen'), gut && F.wert, JSON.stringify(F)); T.pruefe(N + (r.tief ? 'Soll und Stufe lassen sich stellen' : `Soll und Stufe: Wert zu lesen, Schloss, „${TIEF}“`), tiefOk && SO.wert && SG.wert, JSON.stringify([SO, SG]));
    T.pruefe(N + 'Der Satz im Kopf von „Einstellen“ steht ' + (r.einstellen ? 'nicht da' : 'genau einmal da'), E.every(q => q.kopf === (r.einstellen ? 0 : 1)), E.map(q => q.kopf).join());
    await T.tu('einstAlle', 200); const ek = await sicht(EINKNOPF), frei = await T.js(() => { const e = document.querySelector('#tafelR [data-do="rpFrei"]'); return !!e && e.getClientRects().length > 0; });
    T.pruefe(N + (r.tief ? '„Freigabe für Profile“ steht im Kopf' : 'keine „Freigabe für Profile“'), frei === r.tief && (r.einstellen || !ek.length), ek.join());
    if (r.tief && direktDa) { await T.tu('rpFrei', 400); const m = await T.letzte('geste-oeffnen'); T.pruefe(N + 'Der Knopf fragt die App nach dem Bildschirm', !!m && m.pfad === '/planspiel_freigabe', JSON.stringify(m)); }
    /* Einstellen in einem Haus */
    const H = await T.js(() => { act('zu'); act('haus:fuhrpark'); act('einst:fuhrpark'); const t = document.getElementById('tafelR'); return { l: t.querySelectorAll('.wahl').length, k: [...t.querySelectorAll('[data-do^="dreh:"],[data-do^="wahlE:"],[data-do="einstJa"]')].filter(e => e.getClientRects().length).length, s: t.querySelectorAll('.nurA:not(.nurA-kopf)').length }; });
    T.pruefe(N + 'Einstellen im Gebäude folgt derselben Regel', H.l > 0 && (r.einstellen ? H.k > 0 : H.k === 0) && (r.tief ? H.s === 0 : true), JSON.stringify(H));
    if (n !== 'leitung') { await T.tu('einstAlle', 100); await T.tu('eTab:4', 200); await T.bild(n + '-einstellen'); await T.js(() => { act('zu'); S.einst = ''; }); await T.tu('modus:2'); await T.tu('sim:0', 300); await T.bild(n + '-simulation'); }
    T.pruefe(N + 'Nichts läuft über', await T.js(() => document.documentElement.scrollWidth <= innerWidth + 1));
  }
  const anders = Object.entries(zahlen).filter(([, q]) => q.lesen !== q.leitung).map(([k, q]) => k + ': ' + q.lesen.slice(0, 160) + ' ≠ ' + q.leitung.slice(0, 160)); T.pruefe('Wer nur liest, sieht dieselben Zahlen wie die Leitung', !anders.length, anders.join(' ; '));
  await setz({ lesen: true, simulieren: false, einstellen: false, tief: false }); await T.tu('modus:2'); await T.tu('sim:0', 300); T.pruefe('Weggenommen gilt sofort: Es bleibt das Lesen', (await sicht(PROBEKNOPF)).length === 0 && (await text()).includes(SATZ));
});
