// Abnahme 22 · Durchsicht 05, Seiten 10 und 11: Der Autopilot steht, weil eine Quelle fehlt. Was darf ihn wieder freigeben?
//   node abnahme/test-22-wache.mjs [datei.html]   1440×900 und 390×844
// Gefunden wurde: Fünf Minuten nach der Lücke kam eine Antwort ohne gültige Uhrzeit und ohne Liste. Die Liste galt als leer, und eine Freigabe ging durch.
// Geprüft wird: keine Antwort, leere Antwort, ohne Uhrzeit, ohne Liste, teilweise, Quelle nicht genannt, Quelle zu alt → der Grund bleibt, die Freigabe wird mit Grund abgelehnt ;
//   vollständige Antwort → bereit, aber nur mit dem Ja eines Berechtigten ; das Protokoll nennt Grund, Quelle, seit wann, Nachweis, wer, wann ; kein Alter hält ihn an (59, 60, 72 Min. läuft) ; antwortet die App vor dem Handeln nicht, steht er ; Neuladen nimmt keinen Grund weg.
// An der direkten Seite kommt jede Antwort als Nachricht der App durch die Bühne, sonst über AUTO.lesung. Kein Netz, keine Datenbank, kein Name aus dem Betrieb.
import { probe, direktDa } from './lib.mjs';

const gut = await probe('test-22-wache', process.argv[2], async (T) => {
  const flach = (t) => String(t || '').replace(/\s+/g, ' '), tafel = async () => flach(await T.text('#tafelR')), stand = () => T.js(() => AUTO.stand()), jetzt = () => T.js(() => Date.now());
  const GF = { name: 'Geschäftsführung', darf: true }, MIN = 6e4, TAG = /^\d\d\.\d\d\.\d{4}, \d\d:\d\d$/, QU = ['Wochenplan', 'Fahrzeuge', 'Fälle'];
  /* die Antwort der App: derselbe Weg wie in der App (Nachricht → Bühne → Seite) */
  const sag = async (lesung, mensch) => { if (direktDa) await T.app({ art: 'autopilot', ...(lesung === undefined ? {} : { lesung }), ...(mensch === undefined ? {} : { mensch }) }); else await T.js(([l, m]) => { if (m) AUTO.mensch(m); if (l) AUTO.lesung(l); }, [lesung, mensch]); };
  const voll = async (ohne = [], alt = 0) => { const t = (await jetzt()) - alt * MIN; return { gelesen: t, um: t, fehlt: ohne, da: Object.fromEntries(QU.filter((q) => !ohne.includes(q)).map((q) => [q, t])) }; };
  const frei = async () => { await T.js(() => AUTO.frei()); return T.js(() => AUTO.st.meld); }, bed = () => T.js(() => [...document.querySelectorAll('#apWeiter .ap-bed')].map((e) => e.dataset.ok).join(''));
  const spaeter = (min) => T.js((m) => { const D = Date.now.bind(Date); Date.now = () => D() + m * 6e4; }, min), takt = () => T.js(() => { document.dispatchEvent(new Event('visibilitychange')); }), auf = async () => { await T.tu('mauto:0'); await T.tu('apT:0'); };
  /* der eine große Knopf unter der Tafel */
  const gross = async (soll, was) => { await auf(); const l = await T.js(() => [...document.querySelectorAll('#tafelR .tun button.haupt')].map((e) => [e.dataset.do, e.innerText.trim(), e.disabled])); T.pruefe(was, l.length === 1 && l[0][0] === soll && !l[0][2], l.map((q) => q[1]).join(', ')); };
  await T.js(() => sessionStorage.clear()); await T.tu('mauto:0');

  /* ----- die Verbindung fällt aus, bevor die App zum ersten Mal etwas gesagt hat ----- */
  if (direktDa) {
    await T.warte(() => AUTO.verbunden(), 20000); const v0 = await stand(); await T.app({ art: 'puls', verbunden: false }); await T.p.waitForTimeout(300); await T.js(() => AUTO.mensch({ name: 'Geschäftsführung', darf: true })); const mv = await frei(), v1 = await stand();
    T.pruefe('W0 Die Verbindung ist weg, bevor die App etwas gesagt hat: Er hält an und nennt die Verbindung, die Freigabe wird abgelehnt', v0.z === 1 && v1.z === 2 && v1.offen.join() === 'Verbindung zur App' && /^Noch nicht: .*Verbindung zur App/.test(mv), mv);
    await T.app({ art: 'puls', verbunden: true }); await T.p.waitForTimeout(300); await frei(); const v2 = await stand(); T.pruefe('W0a Die Verbindung ist zurück, gelesen ist noch nichts: Er bleibt stehen', v2.z === 2 && v2.offen.join() === 'Verbindung zur App' && !v2.freigaben.length);
    await sag(await voll(), GF); const v3 = await stand(); await frei(); const v4 = await stand(); T.pruefe('W0b Vollständig gelesen und freigegeben: Er läuft, der Vorgang steht im Protokoll', v3.z === 2 && v3.reif && v4.z === 1 && v4.vorfaelle.length === 1 && v4.vorfaelle[0].quellen[0].name === 'Verbindung zur App' && !!v4.vorfaelle[0].quellen[0].da, v4.vorfaelle[0] && v4.vorfaelle[0].beleg[0]);
    await T.js(() => sessionStorage.clear()); await T.p.reload(); await T.warte('window.FERTIG===1', 90000); await T.p.waitForTimeout(400); await T.js(() => sessionStorage.clear()); await T.tu('mauto:0');
  }

  /* ----- er läuft ----- */
  await sag(await voll(), GF); let s = await stand();
  T.pruefe('W1 Alles gelesen: Er läuft, nichts ist offen', s.echt && s.z === 1 && !s.offen.length && !s.vorfaelle.length, s.wort);
  await gross('apLauf', 'W1a Er läuft: Der große Knopf ist der nächste Durchgang');

  /* ----- der Wochenplan fehlt ----- */
  await sag(await voll(['Wochenplan'])); await auf(); s = await stand(); let t = await tafel(); const seit = s.vorfaelle[0] || {};
  T.pruefe('W2 Der Wochenplan fehlt: Er hält sich an, nennt die Quelle und seit wann', s.z === 2 && s.selbst === 'luecke' && s.offen.join() === 'Wochenplan' && seit.offen === true && /Wochenplan/.test(seit.grund) && TAG.test(seit.seit) && seit.quellen[0].name === 'Wochenplan' && /Wochenplan ?Nicht gelesen seit \d\d:\d\d Uhr/.test(t) && (await bed()) === '00', `offen: ${s.offen.join(', ')}`);
  await T.hin('#apWeiter'); await T.bild('wochenplan-fehlt');
  await gross('apLesen', 'W2a Er steht, eine Quelle fehlt: Der große Knopf heißt „Neu lesen“'); await T.hin('#tafelR .tun', 'end'); await T.bild('knopf-neu-lesen');

  /* ----- fünf Minuten später: jede Antwort, die nicht beweist, dass der Wochenplan wieder gelesen ist ----- */
  await spaeter(5); const n = await jetzt(), weg = n - 5 * MIN, NICHT = [
    ['keine Antwort', undefined], ['Antwort ist null', null], ['leere Antwort', {}], ['ohne gültige Uhrzeit und ohne Liste', { gelesen: 'kein Datum' }], ['ohne Uhrzeit, Liste leer', { gelesen: null, fehlt: [] }], ['Uhrzeit ist kein Datum, Liste leer', { gelesen: 'kein Datum', fehlt: [] }],
    ['ohne Liste', { gelesen: n }], ['Liste ist null', { gelesen: n, fehlt: null }], ['Liste ist ein Wort', { gelesen: n, fehlt: 'Fälle' }], ['andere Quellen sind zurück, diese nicht', { gelesen: n, um: n, fehlt: ['Wochenplan'], da: { Fahrzeuge: n, Fälle: n } }],
    ['Liste leer, aber der Wochenplan steht nicht bei den gelesenen', { gelesen: n, um: n, fehlt: [], da: { Fahrzeuge: n, Fälle: n } }], ['der Wochenplan ist genannt, aber von vor der Lücke', { gelesen: weg - MIN, um: n, fehlt: [], da: { Wochenplan: weg - MIN, Fahrzeuge: n, Fälle: n } }]];
  const schlecht = [], gruende = [];
  for (const [name, a] of NICHT) { if (a === undefined) await T.js(() => AUTO.fragen && AUTO.fragen()); else await sag(a); const m = await frei(); s = await stand(); const l = s.spur[s.spur.length - 1] || {}; gruende.push(m); if (!(s.z === 2 && s.freigaben.length === 0 && s.offen.join() === 'Wochenplan' && /^Noch nicht: /.test(m) && /Wochenplan/.test(m) && l.was === 'Freigabe abgelehnt' && s.vorfaelle[0].offen && s.vorfaelle[0].seit === seit.seit && s.vorfaelle[0].grund === seit.grund)) schlecht.push(name + ': ' + m); }
  T.pruefe(`W3 ${NICHT.length} Antworten ohne Beweis, fünf Minuten nach der Lücke: Der Grund bleibt, jede Freigabe wird abgelehnt und nennt den Wochenplan`, !schlecht.length, schlecht.slice(0, 3).join(' | ') || gruende[0]);
  const leer = s.spur.filter((e) => ['unvollständig', 'nicht gelesen'].includes(e.was)).reduce((k, e) => k + (e.mal || 1), 0);   /* mit Uhrzeit, aber ohne Liste: „unvollständig“ ; ohne Uhrzeit: „nicht gelesen“ */
  T.pruefe('W4 Jede Antwort ohne Uhrzeit oder ohne Liste steht als solche in der Spur, keine gilt als Rückkehr der Quelle', leer >= 7 && !s.spur.some((e) => e.wieder), leer + ' Einträge');
  await sag({}); await auf(); t = await tafel();
  T.pruefe('W5 Die Tafel sagt weiter, was fehlt und dass eine Antwort ohne Liste nicht zählt', /Wochenplan ?Nicht gelesen seit/.test(t) && /Zählt erst, wenn die App es wieder als gelesen meldet/.test(t) && (await bed()) === '00');
  await T.js(() => AUTO.lauf()); s = await stand(); T.pruefe('W6 Ein Durchgang führt in dieser Zeit nichts aus', s.z === 2 && s.freigaben.length === 0);

  /* ----- vollständig: bereit, aber erst mit dem Ja eines Berechtigten ----- */
  await sag(await voll()); s = await stand(); await auf(); t = await tafel(); const beleg = s.vorfaelle[0];
  T.pruefe('W7 Vollständige Antwort, der Wochenplan ist als gelesen genannt: Er bleibt stehen, nur die Freigabe fehlt noch', s.z === 2 && s.reif === true && !s.offen.length && s.freigaben.length === 0 && (await bed()) === '10' && /Wieder gelesen: Wochenplan \(\d\d:\d\d Uhr\)/.test(t) && beleg.offen && /^Wochenplan gelesen am \d\d\.\d\d\.\d{4}, \d\d:\d\d Uhr$/.test(beleg.beleg[0]), beleg.beleg[0]);
  await T.hin('#apWeiter'); await T.bild('wieder-gelesen');
  await gross('apFrei', 'W7a Alles ist wieder gelesen: Der große Knopf heißt „Wieder freigeben“');
  await sag(undefined, { name: 'Mitarbeiter', darf: false }); const m1 = await frei(); s = await stand(); T.pruefe('W8 Ohne Recht wird die Freigabe abgelehnt, er bleibt stehen', s.z === 2 && s.freigaben.length === 0 && /Das darfst du mit deinem Profil nicht/.test(m1));
  await sag(undefined, GF); await frei(); s = await stand(); const V = s.vorfaelle[0] || {};
  T.pruefe('W9 Das Ja eines Berechtigten: Er läuft wieder', s.z === 1 && s.freigaben.length === 1 && s.vorfaelle.length === 1);
  T.pruefe('W10 Ein Vorgang im Protokoll: erster Grund, Quelle, seit wann, Nachweis mit Uhrzeit, wer, wann (Tag und Uhrzeit)', V.offen === false && V.grund === seit.grund && V.seit === seit.seit && V.quellen[0].name === 'Wochenplan' && TAG.test(V.quellen[0].da) && /^Wochenplan gelesen am /.test(V.beleg[0]) && V.wer === 'Geschäftsführung' && TAG.test(V.um), `${V.beleg && V.beleg[0]}; ${V.wer}, ${V.um} Uhr`);
  const P = await T.js(() => { const e = PROT.l.filter((q) => q.art === 'autopilot' && /Autopilot/.test(q.titel) && q.daten && q.daten.vorfall).pop() || PROT.l.filter((q) => q.daten && q.daten.vorfall).pop(); return e ? { t: flach(e.titel + ' ' + (e.grund || '')), v: e.daten.vorfall } : null; function flach(t) { return String(t).replace(/\s+/g, ' '); } });
  T.pruefe('W11 Auch das Protokoll der Probe nennt Grund und Nachweis', !!P && /Angehalten am \d\d\.\d\d\.\d{4}, \d\d:\d\d Uhr: .*Wochenplan/.test(P.t) && /Nachweis: Wochenplan gelesen am \d\d\.\d\d\.\d{4}, \d\d:\d\d Uhr/.test(P.t) && P.v.wer === 'Geschäftsführung' && P.t.includes('Freigegeben von Geschäftsführung um ' + V.um.slice(-5) + ' Uhr'), P ? P.t.slice(0, 120) : 'kein Eintrag');
  await T.tu('apT:3'); t = await tafel(); T.pruefe('W12 Die Tafel „Protokoll“ zeigt den Vorgang: Grund, Seit, Nachweis, Freigabe', /Warum er stand, und was ihn weiterlaufen ließ/.test(t) && /wieder freigegeben/.test(t) && /Grund.*Wochenplan.*Seit.*Uhr.*Nachweis.*Wochenplan gelesen am.*Freigabe.*Geschäftsführung, \d\d\.\d\d\.\d{4}, \d\d:\d\d Uhr/.test(t));
  await T.hin('#tafelR .ap-vf'); await T.bild('protokoll');

  /* ----- zwei Quellen fehlen, eine kommt zurück ----- */
  await sag(await voll(['Wochenplan', 'Fahrzeuge'])); await spaeter(2); const n2 = await jetzt(); await sag({ gelesen: n2, um: n2, fehlt: ['Fahrzeuge'], da: { Wochenplan: n2, Fälle: n2 } }); const m2 = await frei(); s = await stand(); await auf(); t = await tafel();
  T.pruefe('W13 Zwei fehlen, eine ist zurück: Die Freigabe bleibt gesperrt, bis auch die zweite belegt ist', s.z === 2 && s.offen.join() === 'Fahrzeuge' && /Fahrzeuge/.test(m2) && !/Wochenplan/.test(m2) && /Wieder gelesen ?Wochenplan \(\d\d:\d\d Uhr\)/.test(t) && /Fahrzeuge ?Nicht gelesen seit/.test(t) && (await bed()) === '100', m2);

  /* ----- Neuladen nimmt keinen Grund weg ----- */
  await T.p.reload(); await T.warte('window.FERTIG===1', 90000); await T.p.waitForTimeout(400); await spaeter(8); await sag({ gelesen: await jetzt() }, GF); const m3 = await frei(); s = await stand();
  T.pruefe('W14 Neu geladen, dann eine Antwort ohne Liste: Er steht weiter, die Freigabe wird abgelehnt', s.z === 2 && s.freigaben.length === 1 && s.offen.includes('Fahrzeuge') && /^Noch nicht: /.test(m3), m3);
  await sag(await voll()); await frei(); s = await stand(); T.pruefe('W15 Danach vollständig und freigegeben: Zwei Vorgänge stehen im Protokoll, der neueste zuerst', s.z === 1 && s.vorfaelle.length === 2 && s.vorfaelle.every((v) => !v.offen && v.wer && TAG.test(v.um)) && s.vorfaelle[0].quellen.map((q) => q.name).sort().join() === 'Fahrzeuge,Wochenplan' && s.vorfaelle[0].quellen.every((q) => TAG.test(q.da)), s.vorfaelle.length + ' Vorgänge');

  /* ----- die ganze Verbindung fällt aus: viele Quellen auf einmal, auf dem Schirm drei und die Zahl, im Protokoll alle ----- */
  const VIELE = ['Wochenplan', 'Fahrzeuge', 'Fälle', 'Abläufe', 'Bestätigungen', 'Nachweise', 'Anwesenheit']; await sag({ gelesen: null, fehlt: VIELE }); const m4 = await frei(); s = await stand(); await auf(); await T.tu('apT:3'); t = await tafel(); const alle = await T.js(() => { const e = document.querySelector('.ap-vf[data-offen="1"] .ap-vfl'); return e ? e.textContent : ''; });
  T.pruefe('W15a Sieben Quellen fehlen: Der Schirm nennt drei und die Zahl der übrigen, das Protokoll alle sieben', s.z === 2 && s.offen.length === 7 && / und 4 weitere\. Erst/.test(m4) && /0 von 7 Quellen wieder gelesen/.test(t) && VIELE.every((q) => alle.includes(q)) && VIELE.every((q) => s.vorfaelle[0].grund.includes(q)), m4);
  await T.hin('#tafelR .ap-vf'); await T.bild('viele-quellen'); { await spaeter(1); const n4 = await jetzt(); await sag({ gelesen: n4, um: n4, fehlt: [], ganz: true, da: Object.fromEntries(VIELE.map((q) => [q, n4])) }); await frei(); s = await stand(); T.pruefe('W15b Alle sieben wieder gelesen und freigegeben: Er läuft', s.z === 1 && s.vorfaelle.length === 3 && s.vorfaelle[0].quellen.every((q) => q.da)); }

  /* ----- das Alter hält ihn nicht mehr an (24.12.) ; er steht, wenn die Lesung direkt vor dem Handeln nicht gelingt ----- */
  await spaeter(59); await takt(); s = await stand(); const z59 = [s.z, s.alter]; await spaeter(1); await takt(); s = await stand(); const z60 = [s.z, s.alter, s.selbst]; await spaeter(12); await takt(); await auf(); s = await stand(); const t72 = await tafel();
  T.pruefe('W16 Alter der Daten: 59, 60 und 72 Min.: Er läuft weiter, kein Alter hält ihn an, die Tafel nennt keine Grenze von 60 Min.', z59[0] === 1 && z59[1] === 59 && z60[0] === 1 && z60[1] === 60 && !z60[2] && s.z === 1 && s.alter === 72 && !s.selbst && !/veraltet|60 Min/.test(t72) && /Kein Alter hält ihn an/.test(t72), `${z59} · ${z60} · ${s.z},${s.alter} · ${(t72.match(/.{0,40}(veraltet|60 Min).{0,30}/) || [''])[0]}`);
  /* ein Schritt ist bereit ; vor dem Handeln fragt er die App, und sie antwortet nicht */
  const getan0 = s.getan, kb = await T.js(() => { const a = AUTO.akt().find((q) => !q.nimmt && !q.bindet && !q.lohn && ['bereit', 'frist', 'wartetJa', 'vorschlag'].includes(q.s)); if (!a) return -1; Object.assign(a, { art: 'sofort', s: 'bereit', ja: null, bis: null }); return a.k; });
  await T.js(() => { AUTO.fragen = () => null; AUTO.lauf(); }); await T.p.waitForTimeout(150); s = await stand(); const m72 = await frei(), t16 = await tafel(); s = await stand();
  T.pruefe('W16a Vor dem Handeln antwortet die App nicht: Er führt nichts aus, steht und sagt es ; die Freigabe wird abgelehnt', kb >= 0 && s.z === 2 && s.selbst === 'lesung' && s.getan === getan0 && /Unterbrochen: Vor dem Handeln nicht neu gelesen/.test(t16) && /Die App hat nicht geantwortet\./.test(s.grund) && /^Noch nicht: Seit der Unterbrechung ist noch nicht wieder ganz gelesen\. Erst neu lesen\./.test(m72), `${s.selbst} · ${s.getan - getan0} ausgeführt · ${m72}`);
  const a72 = []; for (const a of [{}, { gelesen: 'kein Datum', fehlt: [] }, { gelesen: await jetzt() }]) { await sag(a); a72.push(await frei()); } s = await stand();
  T.pruefe('W17 Auch hier: Eine Antwort ohne Uhrzeit oder ohne Liste gilt nicht als neue Lesung, er bleibt stehen', s.z === 2 && s.selbst === 'lesung' && a72.every((m) => /noch nicht wieder ganz gelesen/.test(m)), a72.join(' · '));
  await spaeter(1); await sag(await voll()); await frei(); s = await stand(); const A = s.vorfaelle[0]; T.pruefe('W18 Neue, ganze Lesung nach dem Halt und Freigabe: Er läuft, der Nachweis nennt beide Uhrzeiten', s.z === 1 && A.art === 'lesung' && /^Jüngere Lesung vom \d\d\.\d\d\.\d{4}, \d\d:\d\d Uhr statt \d\d\.\d\d\.\d{4}, \d\d:\d\d Uhr$/.test(A.beleg[0]) && TAG.test(A.um), A.beleg[0]);
  if (direktDa) { const vor = await T.gefragt('lesen'); await T.js(() => AUTO.fragen()); await T.p.waitForTimeout(150); T.pruefe('W19 „Neu lesen“ fragt die App', (await T.gefragt('lesen')) === vor + 1); }
  const breit = await T.js(() => document.documentElement.scrollWidth - innerWidth), netz = await T.fremd(); T.pruefe('W20 Nichts ragt über den Bildschirm hinaus, kein Zugriff auf fremde Rechner', breit <= 0 && netz === 0, `${breit} px, ${netz} Anfragen`);
});
process.exit(gut ? 0 : 1);
