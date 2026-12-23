// Abnahme 13b · Autopilot, wenn die Seite mit der App verbunden ist (Direkt)
//   node abnahme/test-13b-verbunden.mjs [datei.html]   1440×900 und 390×844, Bilder in abnahme/bilder/test-13b-verbunden-<breite>-<nn>-<name>.png
// Die App meldet ihre Lesungen mit AUTO.lesung({ gelesen: ms, fehlt: [Namen] }) und den angemeldeten Menschen mit AUTO.mensch({ name, darf }).
// Geprüft wird: zu alt → unterbrochen ; dieselbe Lesung → bleibt unterbrochen ; jüngere Lesung → bleibt unterbrochen ; Freigabe nur durch einen Berechtigten ;
//   die Spur nennt wer, wann, welche Lesung, wie alt ; verbunden gibt es keine Annahme „neuere Kopie“ ; was bindet, braucht das Ja eines Menschen ; Neuladen gibt nichts frei.
// Kein Netz, keine Datenbank: Die Lesungen dieser Probe sind nur Zeitpunkte. In der Ausgabe steht nie ein Name aus dem Betrieb.
import { probe, direktDa } from './lib.mjs';
const GLEICH = direktDa ? 'gleiche Lesung' : 'gleiche Kopie';   /* die Spur nennt es in der App beim Wort der Lesung */

const gut = await probe('test-13b-verbunden', process.argv[2], async (T) => {
  let netz = 0; T.p.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) netz++; });
  const flach = (t) => String(t || '').replace(/\s+/g, ' '), tafel = async () => flach(await T.text('#tafelR')), stand = () => T.js(() => AUTO.stand()), da = (d) => T.js((d) => !!document.querySelector(`#tafelR [data-do="${d}"]`), d);
  const lies = (vorMin, fehlt = []) => T.js(([m, f]) => { const g = Date.now() - Math.round(m * 6e4); AUTO.lesung({ gelesen: g, fehlt: f }); return g; }, [vorMin, fehlt]), wer = (m) => T.js((m) => AUTO.mensch(m), m);
  const frei = async () => { await T.js(() => AUTO.frei()); return T.js(() => AUTO.st.meld); }, GF = { name: 'Geschäftsführung', darf: true };
  await T.js(() => sessionStorage.clear()); await T.tu('mauto:0');

  /* ----- vor der Verbindung ----- */
  T.pruefe('V1 Nicht verbunden: Die Annahme „Probe: Eine neuere Kopie ist angekommen“ wird angeboten', (await da('apKopie')) && !(await T.js(() => AUTO.verbunden())));

  const jw = await T.js(() => { const [d, m, j] = AN.stand.slice(0, 10).split('.').map(Number), q = new Date(Date.UTC(j, m - 1, d + 10)), z = (n) => String(n).padStart(2, '0'); return [AUTO.zeit(1440 * 10 + 5), `${z(q.getUTCDate())}.${z(q.getUTCMonth() + 1)}.${q.getUTCFullYear()}, 00:05`]; });
  T.pruefe('V1a Die Probe-Uhr nennt zehn Tage später den richtigen Tag, auch über Monat und Jahr hinweg', jw[0] === jw[1], jw[0]);

  /* ----- zu alt ----- */
  await wer(GF); const g1 = await lies(72); let s = await stand(), t = await tafel(); const getan0 = s.getan;
  T.pruefe('V2 Die wirkliche Lesung ist 72 Min. alt: Er unterbricht sich selbst und sagt, was fehlt', s.echt && s.z === 2 && s.selbst === 'veraltet' && s.alter === 72 && /Unterbrochen: Daten veraltet/.test(t) && /Die Daten waren 72 Min\. alt\. Erlaubt sind weniger als 60 Min\./.test(t) && /bis neuere Daten da sind und eine berechtigte Person ihn wieder freigibt/.test(t), `${s.wort}, ${s.alter} Min.`);
  T.pruefe('V3 Verbunden gibt es den Knopf für die Annahme nicht mehr', !(await da('apKopie')) && !/Probe: Eine neuere Kopie/.test(t));
  await T.bild('unterbrochen');

  /* ----- dieselbe Lesung, und die Annahme von außen ----- */
  await T.js((g) => AUTO.lesung({ gelesen: g, fehlt: [] }), g1); let m = await frei(); s = await stand();
  T.pruefe('V4 Dieselbe Lesung noch einmal: Das Alter bleibt, er bleibt unterbrochen, die Freigabe wird abgelehnt', s.z === 2 && s.alter === 72 && s.freigaben.length === 0 && /^Noch nicht: Die Daten sind 72 Min\. alt/.test(m) && s.spur.some((e) => e.was === GLEICH) && s.spur[s.spur.length - 1].was === 'Freigabe abgelehnt');
  const n0 = s.spur.length; await T.js(() => AUTO.kopieNeu()); m = await T.js(() => AUTO.st.meld); s = await stand();
  T.pruefe('V5 Die Annahme einer neueren Kopie wirkt verbunden nicht: Alter, Zustand und Spur bleiben', s.z === 2 && s.alter === 72 && s.spur.length === n0 && s.kopieProbe === false && /nur eine wirkliche, jüngere Lesung/.test(m));

  /* ----- jünger, aber nicht vollständig ----- */
  await lies(0.2, ['Fälle']); m = await frei(); s = await stand();
  T.pruefe('V6 Eine jüngere Lesung, bei der ein Teil fehlt, genügt nicht', s.z === 2 && s.freigaben.length === 0 && s.fehlt.length === 1 && /Nicht gelesen: Fälle\./.test(m));

  /* ----- jünger und vollständig ----- */
  const g3 = await lies(0.05); s = await stand(); t = await tafel(); const bed = await T.js(() => [...document.querySelectorAll('#apWeiter .ap-bed')].map((e) => e.dataset.ok).join(''));
  T.pruefe('V7 Eine jüngere, vollständige Lesung ist da: Alter 0 Min., aber er bleibt unterbrochen, nur die Freigabe fehlt noch', s.z === 2 && s.alter === 0 && s.reif === true && s.freigaben.length === 0 && bed === '10' && /Freigabe durch eine berechtigte Person/.test(t), 'Bedingungen ' + bed);
  await T.js(() => AUTO.lauf()); s = await stand();
  T.pruefe('V8 Ein Durchgang ohne Freigabe führt nichts aus', s.z === 2 && s.getan === getan0);

  /* ----- wer darf ----- */
  await wer({ name: 'Mitarbeiter', darf: false }); m = await frei(); const zu = await T.js(() => { const e = document.querySelector('#tafelR [data-do="apFrei"]'); return !!e && e.disabled; }); s = await stand();
  await wer(null); const m0 = await frei(), s0 = await stand();
  T.pruefe('V9 Ohne Recht, oder ohne bekannten Menschen: Der Knopf ist gesperrt, die Freigabe wird abgelehnt, die Ablehnung steht in der Spur', s.z === 2 && zu && /Das darfst du mit deinem Profil nicht/.test(m) && s.spur[s.spur.length - 1].was === 'Freigabe abgelehnt' && s.spur[s.spur.length - 1].wer === 'Mitarbeiter' && s0.z === 2 && /wer du bist/.test(m0) && s0.spur[s0.spur.length - 1].wer === 'unbekannt' && s0.freigaben.length === 0);
  await wer(GF); await frei(); s = await stand(); const F = s.freigaben[0] || {}, E = s.spur[s.spur.length - 1];
  T.pruefe('V10 Jüngere Lesung UND Freigabe eines Berechtigten: Er führt wieder aus', s.z === 1 && !s.selbst && !s.hand && s.freigaben.length === 1);
  T.pruefe('V11 Die Freigabe nennt wer, wann, welche Lesung, wie alt und nach welcher Unterbrechung', E.was === 'freigegeben' && E.wer === 'Geschäftsführung' && E.lesung === g3 && typeof E.um === 'number' && F.wer === 'Geschäftsführung' && /\d\d:\d\d$/.test(F.um) && /\d\d:\d\d$/.test(F.kopie) && F.kopieNr === null && F.alter === s.alter && F.nach === 'veraltet', `${F.alter} Min. alt, nach „${F.nach}“`);
  const folge = s.spur.map((e) => e.was), i = [folge.indexOf('ausgesetzt'), folge.indexOf(GLEICH), folge.indexOf('Freigabe abgelehnt'), folge.lastIndexOf('gelesen'), folge.lastIndexOf('Freigabe abgelehnt'), folge.lastIndexOf('freigegeben')];
  T.pruefe('V12 Die Spur ist vollständig und in der richtigen Reihenfolge, jeder Eintrag hat Zeit und Urheber', i[0] === 0 && i.every((k, j) => k >= 0 && (!j || k > i[j - 1])) && s.spur.every((e, j) => e.wer && typeof e.um === 'number' && (!j || e.nr === s.spur[j - 1].nr + 1)), folge.length + ' Einträge');
  await T.tu('apT:3'); t = await tafel();
  T.pruefe('V13 Die Tafel „Protokoll“ zeigt die Spur und die Freigabe', /Freigaben: wer, wann, welche Lesung/.test(t) && /Geschäftsführung hat freigegeben\./.test(t) && /Lesung von \d\d:\d\d Uhr/.test(t) && /Unterbrochen und freigegeben/.test(t) && /Von einem Menschen freigegeben/.test(t) && !/Kopie \d+ von/.test(t));
  await T.hin('#tafelR .ap-frei'); await T.bild('spur');

  /* ----- was bindet, läuft auch verbunden nie von allein ----- */
  await lies(0); const k = await T.js(() => { const a = AUTO.akt().find((q) => !q.nimmt && !q.bindet && ['bereit', 'frist', 'wartetJa', 'vorschlag'].includes(q.s)); if (!a) return -1; Object.assign(a, { art: 'sofort', s: 'bereit', bindet: 'ein Bett', ja: null, bis: null }); return a.k; });
  const vor = (await stand()).getan; await T.js(() => AUTO.lauf()); s = await stand(); const a1 = s.aktionen[k] || {}, b1 = s.protokoll.some((e) => /^Nicht ausgeführt: .*Das bestätigt immer ein Mensch\.$/.test(e.text));
  await T.js((k) => AUTO.ja(k), k); await T.js(() => AUTO.lauf()); const a2 = (await stand()).aktionen[k] || {};
  T.pruefe('V14 Verbunden: Ein Schritt, der ein Bett bindet, läuft trotz höchster Stufe nicht allein, erst nach dem Ja eines Menschen', k >= 0 && a1.s === 'wartetJa' && b1 && a2.s === 'getan' && a2.ja === true);
  s = await stand(); T.pruefe('V15 Kein ausgeführter Schritt bindet etwas ohne Ja: Eine Übernahme ist nur eine Anfrage', s.getan > vor && s.aktionen.every((a) => a.s !== 'getan' || !a.bindet || a.nimmt || a.ja));

  /* Ist nicht gelesen, was ein Schritt betrifft (ein Teil fehlt), gilt er als bindend: Er fragt. */
  const U = await T.js(() => { const z = ZUSATZ.ged.auto.fall, alt = JSON.stringify(z), arten = () => AUTO.akt().filter((a) => ['sofort', 'frist'].includes(a.art)).length, vorher = arten(); for (const i in z) z[i][0] = ''; AUTO.rechteNeu(); const ohne = arten(), text = AUTO.akt().filter((a) => /nicht gelesen ist: Das bestätigt immer ein Mensch/.test(a.quelle)).length; Object.assign(z, JSON.parse(alt)); AUTO.rechteNeu(); return { vorher, ohne, text, nachher: arten() }; });
  T.pruefe('V15a Ist nicht gelesen, was ein Schritt betrifft, läuft keiner von allein: Er fragt', U.vorher >= 1 && U.ohne === 0 && U.text >= U.vorher && U.nachher === U.vorher, `${U.vorher} liefen allein, ohne Angabe ${U.ohne}`);

  /* ----- Neuladen ----- */
  await T.js(() => AUTO.hand()); await T.p.reload(); await T.warte('window.FERTIG===1', 90000); await T.p.waitForTimeout(400); await wer(GF); await lies(0); s = await stand(); const R0 = s.freigaben[0] || {};
  T.pruefe('V16 Neu laden gibt nichts frei: Er bleibt angehalten, und die alte Freigabe steht mit ihrem Alter noch da', s.z === 2 && s.freigaben.length === 1 && R0.wer === 'Geschäftsführung' && R0.alter === F.alter && R0.kopie === F.kopie);
  await frei(); s = await stand(); T.pruefe('V17 Danach gibt ein Berechtigter wieder frei: Er läuft, zwei Freigaben stehen in der Spur', s.z === 1 && s.freigaben.length === 2 && s.freigaben[1].nach === 'hand');
  const breit = await T.js(() => document.documentElement.scrollWidth - innerWidth); T.pruefe('V18 Nichts ragt über den Bildschirm hinaus, kein Zugriff auf das Netz', breit <= 0 && netz === 0, `${breit} px, ${netz} Anfragen`);
});
process.exit(gut ? 0 : 1);
