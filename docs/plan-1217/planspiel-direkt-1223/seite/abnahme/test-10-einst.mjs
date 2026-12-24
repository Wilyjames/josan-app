// Abnahme 10 · Alle Einstellungen: Jeder Wert hat seine Herkunft und seinen Standard. Was fehlt, wird mit dem Standard gefüllt.
// Die Stufen sagen, was der Zwilling allein macht. Erwartet: Alle Zahlen stimmen mit den gelesenen Daten überein, die Probe rechnet neu,
// „Zurück“ stellt alles wieder her, wer nicht einstellen darf, sieht nur.
import { probe, mitName } from './lib.mjs';
const T0 = () => document.getElementById('tafelR').innerText;
const gut = await probe('test-10', process.argv[2], async (T) => {
  await T.tu('profil:gf'); await T.tu('einstAlle:0', 500);
  const D = await T.js(() => { const Z = EINST.Z, z = EINST.zahlen(), b = EINST.bild(); return { z, b: b.z, bn: b.n, regler: Z.r.length, kat: Z.kat.length, fehlt: Z.fehlt.length, laeuft: Z.pult.laeuft, auf: Z.auf, summe: Z.pult.summe, key: Z.key, netz: Z.netz, schritte: [Z.pult.schritteN, Z.pult.schritteDeckel['1']], t: document.getElementById('tafelR').innerText }; });
  const de = n => Number(n).toLocaleString('de-DE');
  // A · Überblick (Standard zuerst: Was in der App leer ist, füllt der Entwurf mit dem Standard)
  T.pruefe('Alle Einstellungen: Katalog und Aufgaben zusammen', D.z.n === D.regler + 2 * D.kat && D.t.includes(de(D.z.n) + ' Einstellungen'), de(D.z.n));
  T.pruefe('Von allein + von der Leitung + in der App leer = alle', D.z.auto + D.z.hand + D.z.fehlt0 === D.z.n && D.z.fehlt0 === D.fehlt, `${D.z.auto} + ${D.z.hand} + ${D.z.fehlt0}`);
  T.pruefe('Standard zuerst: Der Entwurf füllt die leeren Werte der App mit dem Standard und sagt es', D.z.fehlt === 0 && D.z.gefuellt === D.fehlt && D.z.stdN === D.fehlt && D.t.includes('Alle haben einen Wert') && D.t.includes(`${D.fehlt} davon ${mitName('füllt das Planspiel mit dem Standard')}`) && D.t.includes('In der App sind sie noch leer') && (D.t.match(/in der App noch leer/g) || []).length >= D.fehlt, D.fehlt + ' mit dem Standard gefüllt');
  T.pruefe('Jeder fehlende Wert hat einen Vorschlag für den Standard', await T.js(() => EINST.Z.fehlt.every(f => f[3] && f[4] && f[5])));
  const L = Object.fromEntries(D.laeuft);
  T.pruefe('Die Stufen: dieselben Zahlen wie das Pult der App', D.b.allein === L['Handelt allein, mit Einspruchsfrist und Rückgängig'] && D.b.ja === L['Bereitet vor und wartet auf Ja'] && D.b.vorschlag === L['Bereitet einen Vorschlag vor'] && D.b.signal === L['Signal: ein Mensch handelt'] && D.b.aus + D.b.lohn === L['Ausführer für diesen Bereich aus: nur Signal'], JSON.stringify(D.b));
  T.pruefe('Die Summe der Abläufe stimmt', D.bn === D.laeuft.reduce((a, q) => a + q[1], 0) && D.bn - D.b.lohn === D.summe.ablaeufe, D.bn + ' Abläufe');
  T.pruefe('Der Text nennt dieselben Zahlen', D.t.includes(`${de(D.b.allein)} von ${de(D.summe.ablaeufe)} Abläufen erledigt er allein`) && D.t.includes(`${de(D.summe.amMaximum)} von ${de(D.summe.ablaeufe)}`) && D.t.includes(`${de(D.schritte[1])} von ${de(D.schritte[0])} Schritten`));
  T.pruefe('Was wartet: Summe der Aufträge und nichts als erledigt ausgegeben', D.auf.status.reduce((a, q) => a + q[1], 0) === D.auf.n && D.t.includes(de(D.auf.n) + ' Aufträge') && D.t.includes('Ausgeführt: ' + D.auf.ausgefuehrt), D.auf.n + ' Aufträge');
  T.pruefe('Was der App fehlt, steht dabei (kein Betrag wird zu 0 €)', D.t.includes('Preis für eine Nacht') && D.t.includes('nie zu 0 €'));
  await T.zeig('#tafelR'); await T.bild('ueberblick');
  // B · Stand der App zeigen, dann wieder mit dem Standard füllen
  const b0 = JSON.stringify(D.b), prot0 = await T.js(() => PROT.l.length);
  await T.tu('eStdAus', 500);
  const E0 = await T.js(() => ({ z: EINST.zahlen(), t: document.getElementById('tafelR').innerText }));
  T.pruefe('„Stand der App zeigen“: Die fehlenden Werte stehen als Zahl und als Liste da', E0.z.fehlt === D.fehlt && E0.z.mitWert === E0.z.n - D.fehlt && E0.t.includes(de(D.fehlt) + ' fehlen') && E0.t.includes(`Diese ${D.fehlt} Werte fehlen in der App`) && (E0.t.match(/kein Wert/g) || []).length >= D.fehlt, D.fehlt + ' fehlen in der App');
  await T.zeig('#tafelR'); await T.bild('stand-der-app');
  await T.tu('eStdAlle', 500);
  const E = await T.js(() => ({ z: EINST.zahlen(), b: JSON.stringify(EINST.bild().z), t: document.getElementById('tafelR').innerText, prot: PROT.l.length, w: Object.keys(EINST.P.w).length, werte: EINST.Z.fehlt.map(f => EINST.text(EINST.rid(f[0]))) }));
  T.pruefe('Nach „Alle mit Standard füllen“ fehlt kein Wert mehr', E.z.fehlt === 0 && E.z.mitWert === E.z.n && E.t.includes('mit dem Standard gefüllt'), E.z.mitWert + ' von ' + E.z.n);
  T.pruefe('Jeder gefüllte Wert zeigt seinen Standard und die Marke „in der App noch leer“', E.w === 0 && E.werte.every(w => /Werktag|%/.test(w)) && (E.t.match(/in der App noch leer/g) || []).length >= D.fehlt, E.werte.slice(0, 3).join(' · '));
  T.pruefe('Das Füllen ändert nichts an den Stufen', E.b === b0);
  T.pruefe('Beides steht im Protokoll der Probe', E.prot === prot0 + 2);
  const fi = await T.js(() => EINST.Z.r.findIndex(r => r[0] === EINST.Z.fehlt[1][0]));
  await T.tu('eAuf:r' + fi, 400);
  T.pruefe('Die Zeile erklärt: in der App leer, im Entwurf der Standard, mit Grund', await T.hat('#tafelR', mitName('Im Planspiel')) && await T.hat('#tafelR', 'In der App steht kein Wert') && await T.hat('#tafelR', 'Vorschlag für den Standard'));
  await T.hin('#tafelR .ez.auf', 'start'); await T.bild('standard-gefuellt');
  await T.tu(`eDreh:${fi}:1`, 400);
  T.pruefe('Ein eigener Wert in der Probe steht neben dem, was vorher galt', await T.hat('#tafelR', 'In der Probe') && await T.hat('#tafelR', 'statt ohne Frist') && await T.js(() => Object.keys(EINST.P.w).length === 1));
  await T.tu('eJa', 500);
  T.pruefe('Vor dem Übernehmen: Liste der Änderungen und ihre Wirkung', await T.hat('#fenster', 'Diese Einstellungen übernehmen?') && await T.hat('#fenster', 'ändert das nichts') && await T.hat('#fenster', 'Grund'));
  await T.bild('vor-dem-uebernehmen'); await T.tu('eFertig', 500);
  T.pruefe('Übernommen heißt im Entwurf: nichts gespeichert, zurücknehmbar', /(Im \S+|In der Probe) übernommen/.test(await T.text('#toast')) && await T.hat('#toast', 'Zurücknehmen') && await T.js(() => EINST.P.fest.length === 1));
  await T.tu('eRueck', 500);
  const Fz = await T.js(() => ({ z: EINST.zahlen(), w: Object.keys(EINST.P.w).length, fest: EINST.P.fest.length }));
  T.pruefe('Nach „Zurücknehmen“ gilt wieder der Entwurf: kein eigener Wert, nichts fehlt', Fz.z.fehlt === 0 && Fz.z.stdN === D.fehlt && Fz.w === 0 && Fz.fest === 0, Fz.z.stdN + ' mit dem Standard');
  // C · Stufen
  await T.tu('eTab:4', 500);
  const G = await T.js(() => { const Z = EINST.Z, g = EINST.rid('selbst.global'), p = EINST.rid('selbst.bereich.projekte'); const folgt = Z.r.filter(r => r[1] === 'ablauf' && r[20] && r[20][7] === 0 && Z.zust[r[17]] !== 'zu'); return { g: [g[6], g[7]], p: [p[6], p[7]], gi: Z.r.indexOf(g), go: Z.opt[g[14]].map(o => o[0]), folgt4: folgt.filter(r => r[20][0] >= 4 && Z.doml[r[20][4]][0] !== 'projekte').length, folgt3: folgt.filter(r => r[20][0] === 3).length, folgt2: folgt.filter(r => r[20][0] === 2).length, t: document.getElementById('tafelR').innerText }; });
  T.pruefe('Überall gilt die gelesene Stufe, Projekte haben ihre eigene', G.g[0] === 4 && G.t.includes(G.g[1]) && G.p[0] === 2, `überall ${G.g[0]}, Projekte ${G.p[0]}`);
  await T.zeig('#tafelR'); await T.bild('stufen');
  /* Die Stufen stellt in der App nur die Geschäftsführung ein. Ist die Lesung die eines anderen Kontos (Administrator), sagt jede Zeile das, statt Knöpfe zu zeigen, die nichts tun. */
  const stellt = await T.js(() => !!EINST.rid('selbst.global')[15]);
  if (!stellt) {
    await T.tu('eAuf:r' + G.gi, 400);
    const Ns = await T.js(() => { const z = document.querySelector('.ez.auf'); return { t: z ? z.innerText : '', k: z ? z.querySelectorAll('[data-do^="eWahl:"],[data-do^="eDreh:"]').length : -1, abl: EINST.Z.r.filter(r => r[1] === 'ablauf' && r[15]).length }; });
    T.pruefe('Dieses Konto stellt keine Stufen ein: Die Zeile sagt, wer es darf, und zeigt keinen Knopf ohne Wirkung', Ns.t.includes('Hier nicht einstellbar: Das stellt nur die Geschäftsführung ein') && Ns.k === 0 && Ns.abl === 0, Ns.k + ' Knöpfe, ' + Ns.abl + ' Abläufe einstellbar');
    await T.tu(`eWahl:${G.gi}:${G.go.indexOf(1)}`, 400);
    T.pruefe('Auch ein Aufruf ohne Recht ändert nichts', await T.js((b) => JSON.stringify(EINST.bild().z) === b && !Object.keys(EINST.P.w).length, b0));
    await T.tu('eAuf:r' + G.gi, 200);
  }
  if (stellt) {
  await T.tu(`eWahl:${G.gi}:${G.go.indexOf(3)}`, 500);
  const H = await T.js(() => ({ b: EINST.bild().z, n: EINST.bild().n, t: document.getElementById('tafelR').innerText }));
  T.pruefe('Probe „überall Stufe 3“: Wer dem Bereich folgt, wartet jetzt auf ein Ja', H.b.allein === D.b.allein - G.folgt4 && H.b.ja === D.b.ja + G.folgt4 && H.n === D.bn, `allein ${D.b.allein} → ${H.b.allein}, nach Ja ${D.b.ja} → ${H.b.ja}`);
  T.pruefe('Die Tafel zeigt den Vergleich mit heute', H.t.includes('Probe') && (G.folgt4 === 0 || H.t.includes(`(heute ${D.b.allein})`)));
  await T.tu(`eWahl:${G.gi}:${G.go.indexOf(1)}`, 500);
  const I = await T.js(() => ({ b: EINST.bild().z, n: EINST.bild().n }));
  T.pruefe('Probe „überall Stufe 1“: Wer dem Bereich folgt, meldet nur noch', I.b.allein === D.b.allein - G.folgt4 && I.b.signal === D.b.signal + G.folgt4 + G.folgt3 + G.folgt2 && I.n === D.bn, JSON.stringify(I.b));
  await T.zeig('#tafelR'); await T.bild('stufen-probe');
  await T.tu(`eWahl:${G.gi}:${G.go.indexOf(4)}`, 400);
  const a0 = await T.js(() => { AUTO.akt(); return { n: AUTO.st.akt.length, s: JSON.stringify(AUTO.st.akt.map(a => [a.art, a.s, a.stufeT, a.quelle])) }; });
  await T.tu(`eWahl:${G.gi}:${G.go.indexOf(1)}`, 500);
  const a1 = await T.js(() => ({ probe: AUTO.st.akt.filter(a => /Probe der Einstellungen/.test(a.quelle)).length, glob: EINST.stufeGlobal(), hoeher: AUTO.st.akt.filter(a => /Probe der Einstellungen/.test(a.quelle) && !['vorschlag', 'block'].includes(a.art)).length }));
  T.pruefe('Probe „überall Stufe 1“: Der Autopilot folgt der Probe der Einstellungen (ein geteilter Stand)', a1.glob === 1 && a1.probe > 0 && a1.hoeher === 0, `${a1.probe} von ${a0.n} Aktionen folgen der Stufe des Bereichs`);
  await T.tu(`eWahl:${G.gi}:${G.go.indexOf(4)}`, 400);
  T.pruefe('Zurück auf den Wert der App: wieder die Zahlen von heute', await T.js((b) => JSON.stringify(EINST.bild().z) === b && !Object.keys(EINST.P.w).length, b0));
  T.pruefe('Zurück auf den Wert der App: Der Autopilot steht wieder wie vorher', await T.js((s) => JSON.stringify(AUTO.st.akt.map(a => [a.art, a.s, a.stufeT, a.quelle])) === s, a0.s));
  }
  const W = await T.js(() => { const P = EINST.Z.pult; act('eFam:2'); return { n: P.schritteN, frei: P.frei, fam: P.fam.map(f => [f[0], f[3]]), og: Object.values(P.ohneGrund).reduce((a, b) => a + b, 0), plan: P.technikPlan, t: document.getElementById('tafelR').innerText }; });
  T.pruefe('Warum nicht mehr von allein läuft: Jeder Schritt steht in genau einer Gruppe', W.frei + W.og + W.fam.reduce((a, f) => a + f[1], 0) === W.n && W.t.includes('Warum nicht mehr von allein läuft'), `${W.frei} frei + ${W.fam.map(f => f[1]).join(' + ')} + ${W.og} = ${W.n}`);
  T.pruefe('Die Gruppe „noch kein Schreibweg“ nennt ihre Gründe und sagt: Arbeit an der App, keine Einstellung', W.t.includes('Schritte ·') && W.t.includes('Arbeit an der App, keine Einstellung') && W.t.includes(`davon ${W.plan} rund um den Wochenplan`) && !/Porte|App\.jsx|setMsgs/.test(W.t));
  await T.js(() => { const e = document.querySelector('.efam[aria-expanded="true"]'); if (e) e.scrollIntoView({ block: 'start' }); }); await T.p.waitForTimeout(250); await T.bild('warum-nicht-allein'); await T.tu('eFam:2', 200);
  // ein Ablauf mit Obergrenze: mehr als die Obergrenze lässt sich nicht einstellen
  if (stellt) {
  const A = await T.js(() => { const Z = EINST.Z, i = Z.r.findIndex(r => r[1] === 'ablauf' && r[20] && r[20][0] === 3 && r[15] && Z.pult.schritte[r[0].slice(7)] && Z.pult.schritte[r[0].slice(7)].some(q => q[2] >= 0)); return { i, id: Z.r[i][0], opt: Z.opt[Z.r[i][14]].map(o => o[0]) }; });
  await T.tu('eAuf:r' + A.i, 400);
  const At = await T.js(() => document.querySelector('.ez.auf') ? document.querySelector('.ez.auf').innerText : '');
  T.pruefe('Ein Ablauf zeigt seine Obergrenze, seine Schritte und den Grund', At.includes('Obergrenze') && At.includes('Stufe 3') && At.includes('höchstens Stufe'), At.slice(0, 60).replace(/\n/g, ' · '));
  T.pruefe('Über die Obergrenze hinaus gibt es keine Wahl', Math.max(...A.opt.filter(v => typeof v === 'number')) <= 3 || await T.js(() => [...document.querySelectorAll('.ez.auf .chips button')].filter(b => !b.disabled).length <= 4), 'Wahl: ' + A.opt.join(', '));
  await T.js(() => { const e = document.querySelector('.ez.auf'); if (e) e.scrollIntoView({ block: 'start' }); }); await T.p.waitForTimeout(250); await T.bild('ablauf-obergrenze');
  }
  // Projekte
  await T.tu('eTab:0', 400); await T.tu('eAusf:projekte', 500);
  const Pj = await T.js(() => { const b = EINST.bild(); return { aus: b.z.aus, p: b.d.projekte, t: document.getElementById('tafelR').innerText }; });
  T.pruefe('Probe „Projekte von allein“: Die Obergrenze der Schritte bleibt', Pj.aus === 0 && Pj.p.allein === 0 && Pj.p.vorschlag + Pj.p.signal + Pj.p.ja === D.b.aus && Pj.t.includes('Mehr lässt die Obergrenze der Schritte nicht zu'), JSON.stringify(Pj.p));
  await T.tu('eLeer', 400);
  T.pruefe('„Probe leeren“: wieder der Stand der App', await T.js((b) => JSON.stringify(EINST.bild().z) === b && !Object.keys(EINST.P.ausf).length, b0));
  // D · Listen
  await T.tu('eTab:3', 500);
  const Li = await T.js(() => ({ n: EINST.Z.r.filter(r => r[2] === 2).length, t: document.getElementById('tafelR').innerText }));
  T.pruefe('Regeln und Fristen: alle stehen in der Liste', Li.t.includes('Regeln und Fristen · ' + Li.n) && Li.t.includes('Weitere 40 zeigen'), Li.n + ' Einstellungen');
  await T.tu('eFil:std', 400);
  T.pruefe('Filter „In der App noch leer“ zeigt genau die Fristen, die der Entwurf mit dem Standard füllt', await T.js(() => { const n = EINST.Z.fehlt.filter(f => f[0].startsWith('frist.')).length, z = [...document.querySelectorAll('#eliste .ez')]; return n > 0 && z.length === n && z.every(e => /in der App noch leer/.test(e.innerText)); }));
  await T.zeig('#tafelR'); await T.bild('filter-in-der-app-leer');
  await T.tu('eFil:fehlt', 400);
  T.pruefe('Filter „Ohne Wert“ ist leer: Im Entwurf fehlt kein Wert', await T.js(() => document.querySelectorAll('#eliste .ez').length === 0 && EINST.zahlen().fehlt === 0));
  await T.tu('eFil:alle', 300);
  await T.js(() => { const f = document.querySelector('[data-esuch]'); f.value = 'TÜV'; f.dispatchEvent(new Event('input', { bubbles: true })); }); await T.p.waitForTimeout(600);
  T.pruefe('Suche „TÜV“ findet die drei Warnungen', await T.js(() => document.querySelectorAll('#eliste .ez').length === EINST.Z.r.filter(r => r[2] === 2 && (r[3] + ' ' + r[7]).toLowerCase().includes('tüv')).length && document.querySelectorAll('#eliste .ez').length >= 3));
  await T.zeig('#tafelR'); await T.bild('fristen-suche');
  await T.tu('eTab:5', 500);
  const Ka = await T.js(() => ({ n: EINST.Z.kat.length, ber: EINST.Z.ber.map((b, i) => EINST.Z.kat.filter(k => k[2] === i).length).reduce((a, b) => a + b, 0), t: document.getElementById('tafelR').innerText }));
  T.pruefe('Aufgaben: alle Zeilen, nach Bereich geordnet', Ka.ber === Ka.n && Ka.t.includes('Aufgaben · ' + de(Ka.n)) && Ka.t.includes('bekommt:'), de(Ka.n));
  await T.zeig('#tafelR'); await T.bild('aufgaben');
  await T.tu('eTab:7', 500);
  const Sc = await T.js(() => document.getElementById('tafelR').innerText);
  T.pruefe('Schalter: an + aus + andere = alle ; die bewusst ausgeschalteten sind gezählt', D.key.an + D.key.aus + D.key.andere === D.key.n && Sc.includes('Schalter · ' + de(D.key.n)) && Sc.includes(`${D.key.aus} Schalter sind bewusst aus`), `${D.key.an} an, ${D.key.aus} aus`);
  T.pruefe('Stufen des Netzes und die Uhr stehen mit Datum da', Sc.includes('Wie viel er selbst darf') && Sc.includes('letzter Durchgang') && Sc.includes('Zuletzt geändert') && Sc.includes('Geld läuft nicht von allein'));
  await T.zeig('#tafelR'); await T.bild('schalter-und-uhr');
  // E · Rechte
  /* Ordnung vom 23.12., 14:53: Einstellen hängt am Recht, nicht mehr am Profil (test-38-rechte prüft alle Stufen). Hier: ohne das Recht */
  await T.tu('profil:el'); await T.js(() => RECHTP.setze({ lesen: true, simulieren: true })); await T.tu('einstAlle:0', 500);
  const Re = await T.js(() => { const n = Object.keys(EINST.P.w).length; act('eStdAus'); return { t: document.getElementById('tafelR').innerText, w: Object.keys(EINST.P.w).length, n, std: EINST.st.mitStd, knopf: !!document.querySelector('[data-do="eStdAus"],[data-do="eStdAlle"]') }; });
  T.pruefe('Ohne das Recht sind die Werte zu lesen, gestellt wird nichts', Re.t.includes('Nur ansehen. Freigeben kann der Administrator.') && !Re.knopf && Re.w === 0 && Re.std === true);
  await T.bild('rechte-einsatzleitung'); await T.js(() => RECHTP.setze({ simulieren: true, einstellen: true, tief: true }));
  await T.tu('profil:lo'); await T.tu('einstAlle:0', 500);
  T.pruefe('Lohn: nichts zu sehen außer dem Hinweis', await T.hat('#tafelR', 'Lohn stellst du im Lohnbereich ein') && !(await T.hat('#tafelR', 'mit dem Standard gefüllt')) && !(await T.hat('#tafelR', 'Betriebswerte')));
  // F · je Gebäude
  await T.tu('profil:gf'); await T.tu('haus:fuhrpark', 500); await T.tu('einst:fuhrpark', 500);
  const Hn = await T.js(() => ({ n: EINST.jeHaus('fuhrpark'), t: document.getElementById('tafelR').innerText }));
  T.pruefe('Im Gebäude: die wichtigsten Einstellungen mit Wirkung und der Weg zu allen', Hn.n > 6 && Hn.t.includes(`Alle ${de(Hn.n)} Einstellungen zu diesem Gebäude`), Hn.n + ' zu Fuhrpark');
  await T.tu('einstAlle:fuhrpark', 500);
  T.pruefe('Alle Einstellungen des Gebäudes öffnen sich', await T.hat('#tafelR', 'Einstellen: Fuhrpark') && await T.js(() => document.querySelectorAll('#tafelR .ez').length > 6));
  await T.zeig('#tafelR'); await T.bild('gebaeude-fuhrpark');
  await T.tu('eZu', 400);
  T.pruefe('„Zurück“ führt wieder in das Gebäude', await T.hat('#tafelR', 'Einstellen') && await T.js(() => S.einst === 'fuhrpark'));
  // G · Betriebswerte: womit die App rechnet und erinnert (außerhalb des Katalogs des Zwillings)
  await T.tu('profil:gf'); await T.tu('einstAlle:0', 500);
  const B0 = await T.js(() => { const z = BETR.zahlen(); return { z, w: BETR.Z.w.map(w => [w[0], w[5], w[3], w[4]]), gr: BETR.Z.gr.map(g => g[1]), bett: BETR.bett(), app: BETR.mitApp(), anders: BETR.anders.map(q => [q.k, q.app, q.std]), t: document.getElementById('tafelR').innerText, jeUk: BETR.jeHaus('unterkunft') }; });
  T.pruefe('Überblick nennt die Betriebswerte und zählt sie nach Zustand', B0.z.je.reduce((a, b) => a + b, 0) === B0.z.n && B0.t.includes(`${B0.z.n} Betriebswerte`) && B0.t.includes('Betriebswerte ansehen'), B0.z.n + ' Betriebswerte: ' + B0.z.je.join(' · '));
  const kmQ = B0.anders.find(q => q[0] === 'bettKm'), miQ = B0.anders.find(q => q[0] === 'bettMin');
  T.pruefe('Standard zuerst: Die Probe rechnet mit dem Standard der App', !B0.app && (!kmQ || B0.bett.km === kmQ[2]) && (!miQ || B0.bett.min === miQ[2]), `Bett ab ${B0.bett.km} km oder ${B0.bett.min} Min.`);
  await T.tu('eTab:6', 500);
  const B1 = await T.js(() => document.getElementById('tafelR').innerText);
  T.pruefe('Reiter „Betriebswerte“: jede Gruppe, jeder Wert neben seinem Standard', B1.includes('Betriebswerte · ' + B0.z.n) && B0.gr.every(g => B1.includes(g)) && B1.includes('Standard der App') && B1.includes('Rechte · '));
  T.pruefe('Auffällige Werte stehen oben, mit dem Wert der App und dem Standard', B0.z.auff === 0 || (B1.includes(`Auffällig: bitte prüfen · ${B0.z.auff}`) && B0.w.filter(w => w[1] === 3).every(w => B1.includes(w[2]) && B1.includes(w[3]))), B0.z.auff + ' auffällig');
  T.pruefe('Was fehlt, heißt „fehlt“ oder „leer“, nie 0 €', B0.w.filter(w => w[1] === 2).every(w => /fehlt|leer/.test(w[2])) && B1.includes('setzt nie 0 € ein'), B0.z.fehlt + ' ohne Wert');
  T.pruefe('Lohn steht ohne Wert da', B0.w.filter(w => w[1] === 5).length === B0.z.lohn && B0.w.filter(w => w[1] === 5).every(w => w[2] === 'im Lohnbereich'));
  await T.zeig('#tafelR'); await T.bild('betriebswerte');
  if (kmQ) {
    const bi = await T.js(() => BETR.Z.w.findIndex(w => w[0] === 'uk.kandidatAbKm'));
    await T.tu('bAuf:' + bi, 400);
    const B2 = await T.js(() => (document.querySelector('.ez.auf') ? document.querySelector('.ez.auf').innerText : ''));
    T.pruefe('Die Zeile erklärt Wert der App, Standard, Folge und womit die Probe rechnet', B2.includes('In der App') && B2.includes('Standard der App') && B2.includes('Folge') && B2.includes('Die Probe rechnet mit') && B2.includes('dem Standard der App'), B2.slice(0, 80).replace(/\n/g, ' · '));
    await T.js(() => { const e = document.querySelector('.ez.auf'); if (e) e.scrollIntoView({ block: 'start' }); }); await T.p.waitForTimeout(250); await T.bild('betriebswert-auffaellig');
    const v1 = await T.js(() => ({ prot: PROT.l.length, nr: AN.nr }));
    await T.tu('bApp', 500);
    const B3 = await T.js(() => ({ bett: BETR.bett(), app: BETR.mitApp(), prot: PROT.l.length, nr: AN.nr, t: document.getElementById('tafelR').innerText }));
    T.pruefe('Probe „mit den Werten der App“: Die Regel wechselt, der geteilte Stand zählt weiter, es steht im Protokoll', B3.app && B3.bett.km === kmQ[1] && B3.bett.min === miQ[1] && B3.nr === v1.nr + 1 && B3.prot === v1.prot + 1 && B3.t.includes('So wird nie ein Bett geprüft'), `Bett ab ${B3.bett.km} km oder ${B3.bett.min} Min.`);
    await T.bild('betriebswerte-wert-der-app');
    await T.tu('bApp', 500);
    T.pruefe('Zurück auf den Standard der App', await T.js((k) => !BETR.mitApp() && BETR.bett().km === k, kmQ[2]));
    await T.tu('bApp', 300); await T.tu('eLeer', 400);
    T.pruefe('„Probe leeren“ stellt auch die Betriebswerte zurück', await T.js(() => !BETR.mitApp()));
    await T.tu('profil:el'); await T.js(() => RECHTP.setze({ simulieren: true, einstellen: true })); await T.tu('einstAlle:6', 500);
    const B4 = await T.js(() => { act('bApp'); return { app: BETR.mitApp(), haken: !!document.querySelector('[data-do-check="bApp"]'), t: document.getElementById('tafelR').innerText }; });
    T.pruefe('Einsatzleitung sieht die Betriebswerte, stellt die Probe aber nicht um', !B4.app && !B4.haken && B4.t.includes('Umstellen kann die Geschäftsführung oder der Administrator')); await T.js(() => RECHTP.setze({ simulieren: true, einstellen: true, tief: true }));
  }
  await T.tu('profil:gf'); await T.tu('einstAlle:unterkunft', 500);
  T.pruefe('Im Gebäude Unterkunft stehen seine Betriebswerte', B0.jeUk >= 20 && await T.hat('#tafelR', 'Betriebswerte · ' + B0.jeUk), B0.jeUk + ' zu Unterkunft');
  await T.js(() => { const h = [...document.querySelectorAll('#tafelR h3')].find(x => x.textContent.startsWith('Betriebswerte')); if (h) h.scrollIntoView({ block: 'start' }); }); await T.p.waitForTimeout(250); await T.bild('betriebswerte-unterkunft');
  await T.tu('eZu', 300);
  T.pruefe('Nichts ragt über den Rand', await T.js(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await T.tu('einstZu', 300); await T.tu('raus', 300);
  // H · Das Geld rechnet mit demselben Betriebswert wie die Einstellungen (Bett-Regel)
  if (await T.js(() => BETR.da && BETR.anders.length > 0)) {
    await T.tu('profil:gf'); await T.tu('fallId:~abgesagt'); await T.tu('modus:2'); await T.tu('sim:5'); await T.rechnet();
    const G0 = await T.js(() => ({ r: BETR.bett(), satz: BETR.bettSatz(), t: document.getElementById('tafelR').innerText }));
    T.pruefe('„Was kostet es?“ nennt die Bett-Regel des Standards', G0.r.km === 400 && G0.r.min === 180 && G0.satz.length > 20 && G0.t.includes(G0.satz), G0.satz);
    await T.tu('bApp', 400); await T.tu('sim:5', 300); await T.rechnet();
    const G1 = await T.js(() => ({ r: BETR.bett(), satz: BETR.bettSatz(), t: document.getElementById('tafelR').innerText }));
    T.pruefe('Mit den Werten der App wechselt die Bett-Regel im Geld mit', G1.r.km > G0.r.km && G1.satz !== G0.satz && G1.t.includes(G1.satz) && !G1.t.includes(G0.satz), G1.satz);
    await T.zeig('#tafelR'); await T.bild('geld-mit-wert-der-app');
    await T.tu('bApp', 400); await T.tu('sim:5', 300); await T.rechnet();
    T.pruefe('Zurück: Das Geld rechnet wieder mit dem Standard', await T.js((s) => !BETR.mitApp() && document.getElementById('tafelR').innerText.includes(s), G0.satz));
    await T.tu('anleer', 300); await T.tu('modus:0', 300);
  }
});
process.exit(gut ? 0 : 1);
