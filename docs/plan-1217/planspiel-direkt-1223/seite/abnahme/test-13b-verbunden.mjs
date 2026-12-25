// Abnahme 13b · Autopilot, wenn die Seite mit der App verbunden ist (Direkt)
//   node abnahme/test-13b-verbunden.mjs [datei.html]   1440×900 und 390×844, Bilder in abnahme/bilder/test-13b-verbunden-<breite>-<nn>-<name>.png
// Die App meldet ihre Lesungen mit AUTO.lesung({ gelesen: ms, fehlt: [Namen] }) und den angemeldeten Menschen mit AUTO.mensch({ name, darf }).
// Geprüft wird: zu alt → unterbrochen ; dieselbe Lesung → bleibt unterbrochen ; jüngere Lesung → bleibt unterbrochen ; Freigabe nur durch einen Berechtigten ;
//   die Spur nennt wer, wann, welche Lesung, wie alt ; verbunden gibt es keine Annahme „neuere Kopie“ ; was bindet, braucht das Ja eines Menschen ; Neuladen gibt nichts frei.
// Kein Netz, keine Datenbank: Die Lesungen dieser Probe sind nur Zeitpunkte. In der Ausgabe steht nie ein Name aus dem Betrieb.
import { probe, direktDa } from './lib.mjs';
const GLEICH = direktDa ? 'gleiche Lesung' : 'gleiche Kopie';   /* die Spur nennt es in der App beim Wort der Lesung */

const gut = await probe('test-13b-verbunden', process.argv[2], async (T) => {
  let netz = 0;
  const flach = (t) => String(t || '').replace(/\s+/g, ' '), tafel = async () => flach(await T.text('#tafelR')), stand = () => T.js(() => AUTO.stand()), da = (d) => T.js((d) => !!document.querySelector(`#tafelR [data-do="${d}"]`), d);
  const lies = (vorMin, fehlt = []) => T.js(([m, f]) => { const g = Date.now() - Math.round(m * 6e4); AUTO.lesung({ gelesen: g, fehlt: f }); return g; }, [vorMin, fehlt]), wer = (m) => T.js((m) => AUTO.mensch(m), m);
  const frei = async () => { await T.js(() => AUTO.frei()); return T.js(() => AUTO.st.meld); }, GF = { name: 'Geschäftsführung', darf: true };
  /* Ein Durchgang. Direkt vor dem Handeln fragt er die App (AUTO.fragen) ; hier antwortet die Probe: 'neu' = eben ganz gelesen ; { um: 'jetzt' } = eben neu gelesen, die älteste Lesung bleibt ; sonst genau diese Antwort. */
  const laufMit = async (antwort) => { await T.js((a) => { AUTO.fragen = () => (a === 'neu' ? ((g) => ({ gelesen: g, fehlt: [], um: g }))(Date.now()) : a && a.um === 'jetzt' ? { ...a, um: Date.now() } : a); AUTO.lauf(); }, antwort); await T.p.waitForTimeout(120); };
  const bereit = () => T.js(() => { const a = AUTO.akt().find((q) => !q.nimmt && !q.bindet && !q.lohn && ['bereit', 'frist', 'wartetJa', 'vorschlag'].includes(q.s)); if (!a) return -1; Object.assign(a, { art: 'sofort', s: 'bereit', ja: null, bis: null }); return a.k; });
  await T.js(() => sessionStorage.clear()); await T.tu('mauto:0');

  /* ----- vor der Verbindung ----- */
  T.pruefe('V1 Nicht verbunden: Die Annahme „Probe: Eine neuere Kopie ist angekommen“ wird angeboten', (await da('apKopie')) && !(await T.js(() => AUTO.verbunden())));

  const jw = await T.js(() => { const [d, m, j] = AN.stand.slice(0, 10).split('.').map(Number), q = new Date(Date.UTC(j, m - 1, d + 10)), z = (n) => String(n).padStart(2, '0'); return [AUTO.zeit(1440 * 10 + 5), `${z(q.getUTCDate())}.${z(q.getUTCMonth() + 1)}.${q.getUTCFullYear()}, 00:05`]; });
  T.pruefe('V1a Die Probe-Uhr nennt zehn Tage später den richtigen Tag, auch über Monat und Jahr hinweg', jw[0] === jw[1], jw[0]);

  /* ----- kein Alter hält ihn an (24.12.) ; er steht erst, wenn die Lesung direkt vor dem Handeln nicht gelingt ----- */
  await wer(GF); const g1 = await lies(72); let s = await stand(), t = await tafel(); const getan0 = s.getan;
  T.pruefe('V2 Die wirkliche Lesung ist 72 Min. alt: Er läuft weiter, kein Alter hält ihn an, und die Tafel nennt keine Grenze von 60 Min. mehr', s.echt && s.z === 1 && !s.selbst && s.alter === 72 && !/veraltet|60 Min/.test(t) && /Kein Alter hält ihn an: Direkt vor jedem Handeln liest er neu\./.test(t), `${s.wort}, ${s.alter} Min.`);
  T.pruefe('V3 Verbunden gibt es den Knopf für die Annahme nicht mehr', !(await da('apKopie')) && !/Probe: Eine neuere Kopie/.test(t));
  const kb = await bereit(); await laufMit({ gelesen: g1, fehlt: [] }); s = await stand(); t = await tafel();
  T.pruefe('V3a Vor dem Handeln antwortet die App mit der Lesung von vorher: Er führt nichts aus, unterbricht sich selbst und sagt warum', kb >= 0 && s.z === 2 && s.selbst === 'lesung' && s.getan === getan0 && s.alter >= 72 && /Unterbrochen: Vor dem Handeln nicht neu gelesen/.test(t) && /Die Antwort ist die Lesung von vorher\./.test(t) && /bis wieder ganz gelesen ist und eine berechtigte Person ihn wieder freigibt/.test(t), `${s.wort}, ${s.selbst}, ${s.getan - getan0} ausgeführt`);
  await T.bild('unterbrochen'); const alt1 = s.alter;   /* der Durchgang hat die Probe-Uhr weiter gestellt: Die Daten sind mit gealtert */

  /* ----- dieselbe Lesung, und die Annahme von außen ----- */
  await T.js((g) => AUTO.lesung({ gelesen: g, fehlt: [] }), g1); let m = await frei(); s = await stand();
  T.pruefe('V4 Dieselbe Lesung noch einmal: Das Alter bleibt, er bleibt unterbrochen, die Freigabe wird abgelehnt', s.z === 2 && s.alter === alt1 && s.freigaben.length === 0 && /^Noch nicht: Seit der Unterbrechung ist noch nicht wieder ganz gelesen\. Erst neu lesen\./.test(m) && s.spur.some((e) => e.was === GLEICH) && s.spur[s.spur.length - 1].was === 'Freigabe abgelehnt');
  const n0 = s.spur.length; await T.js(() => AUTO.kopieNeu()); m = await T.js(() => AUTO.st.meld); s = await stand();
  T.pruefe('V5 Die Annahme einer neueren Kopie wirkt verbunden nicht: Alter, Zustand und Spur bleiben', s.z === 2 && s.alter === alt1 && s.spur.length === n0 && s.kopieProbe === false && /nur eine wirkliche, jüngere Lesung/.test(m));

  /* ----- jünger, aber nicht vollständig ----- */
  await lies(0.2, ['Fälle']); m = await frei(); s = await stand();
  T.pruefe('V6 Eine jüngere Lesung, bei der ein Teil fehlt, genügt nicht', s.z === 2 && s.freigaben.length === 0 && s.fehlt.length === 1 && /Nicht gelesen: Fälle\./.test(m));

  /* ----- jünger und vollständig ----- */
  const g3 = await lies(0); s = await stand(); t = await tafel(); const bed = await T.js(() => [...document.querySelectorAll('#apWeiter .ap-bed')].map((e) => e.dataset.ok).join(''));
  T.pruefe('V7 Eine jüngere, vollständige Lesung ist da: Alter 0 Min., aber er bleibt unterbrochen, nur die Freigabe fehlt noch', s.z === 2 && s.alter === 0 && s.reif === true && s.freigaben.length === 0 && bed === '10' && /Freigabe durch eine berechtigte Person/.test(t), 'Bedingungen ' + bed);
  await T.js(() => AUTO.lauf()); s = await stand();
  T.pruefe('V8 Ein Durchgang ohne Freigabe führt nichts aus', s.z === 2 && s.getan === getan0);

  /* ----- wer darf ----- */
  await wer({ name: 'Mitarbeiter', darf: false }); m = await frei(); const zu = await T.js(() => { const e = document.querySelector('#tafelR [data-do="apFrei"]'); return !!e && e.disabled; }); s = await stand();
  await wer(null); const m0 = await frei(), s0 = await stand();
  T.pruefe('V9 Ohne Recht, oder ohne bekannten Menschen: Der Knopf ist gesperrt, die Freigabe wird abgelehnt, die Ablehnung steht in der Spur', s.z === 2 && zu && /Das darfst du mit deinem Profil nicht/.test(m) && s.spur[s.spur.length - 1].was === 'Freigabe abgelehnt' && s.spur[s.spur.length - 1].wer === 'Mitarbeiter' && s0.z === 2 && /wer du bist/.test(m0) && s0.spur[s0.spur.length - 1].wer === 'unbekannt' && s0.freigaben.length === 0);
  await wer(GF); await frei(); s = await stand(); const F = s.freigaben[0] || {}, E = s.spur[s.spur.length - 1];
  T.pruefe('V10 Jüngere Lesung UND Freigabe eines Berechtigten: Er führt wieder aus', s.z === 1 && !s.selbst && !s.hand && s.freigaben.length === 1);
  T.pruefe('V11 Die Freigabe nennt wer, wann, welche Lesung, wie alt und nach welcher Unterbrechung', E.was === 'freigegeben' && E.wer === 'Geschäftsführung' && E.lesung === g3 && typeof E.um === 'number' && F.wer === 'Geschäftsführung' && /\d\d:\d\d$/.test(F.um) && /\d\d:\d\d$/.test(F.kopie) && F.kopieNr === null && F.alter === s.alter && F.nach === 'lesung', `${F.alter} Min. alt, nach „${F.nach}“`);
  const folge = s.spur.map((e) => e.was), i = [folge.indexOf('ausgesetzt'), folge.indexOf(GLEICH), folge.indexOf('Freigabe abgelehnt'), folge.lastIndexOf('gelesen'), folge.lastIndexOf('Freigabe abgelehnt'), folge.lastIndexOf('freigegeben')];
  T.pruefe('V12 Die Spur ist vollständig und in der richtigen Reihenfolge, jeder Eintrag hat Zeit und Urheber', i[0] === 0 && i.every((k, j) => k >= 0 && (!j || k > i[j - 1])) && s.spur.every((e, j) => e.wer && typeof e.um === 'number' && (!j || e.nr === s.spur[j - 1].nr + 1)), folge.length + ' Einträge');
  await T.tu('apT:3'); t = await tafel();
  T.pruefe('V13 Die Tafel „Protokoll“ zeigt die Spur und die Freigabe', /Freigaben: wer, wann, welche Lesung/.test(t) && /Geschäftsführung hat freigegeben\./.test(t) && /Lesung von \d\d:\d\d Uhr/.test(t) && /Unterbrochen und freigegeben/.test(t) && /Von einem Menschen freigegeben/.test(t) && !/Kopie \d+ von/.test(t));
  await T.hin('#tafelR .ap-frei'); await T.bild('spur');

  /* ----- was bindet, läuft auch verbunden nie von allein ----- */
  const g14 = await lies(0); const k = await T.js(() => { const a = AUTO.akt().find((q) => !q.nimmt && !q.bindet && ['bereit', 'frist', 'wartetJa', 'vorschlag'].includes(q.s)); if (!a) return -1; Object.assign(a, { art: 'sofort', s: 'bereit', bindet: 'ein Bett', ja: null, bis: null }); return a.k; });
  const vor = (await stand()).getan; await laufMit({ gelesen: g14, fehlt: [], um: 'jetzt' }); s = await stand(); const a1 = s.aktionen[k] || {}, b1 = s.protokoll.some((e) => /^Nicht ausgeführt: .*Standard ist fragen\.$/.test(e.text));
  await T.js((k) => AUTO.ja(k), k); await laufMit({ gelesen: g14, fehlt: [], um: 'jetzt' }); const a2 = (await stand()).aktionen[k] || {};
  { const G = await T.js(() => { const z = ZUSATZ.ged.auto.fall, alt = JSON.stringify(z), lies = st => { for (const id in z) Object.assign(z[id], { 0: 'unterkunft', 4: null, 5: st, 6: null }); AUTO.rechteNeu(); const l = AUTO.akt().filter(a => a.bindet && !a.nimmt); return [l.length, l.filter(a => a.art === 'frist').length]; }; const titel = FALL.map(f => (f.f.ab && f.f.ab.s || []).map(s => s[0])); FALL.forEach(f => (f.f.ab && f.f.ab.s || []).forEach(s => { s[0] = 'Unterkunft buchen'; })); const r = [lies(4), lies(null)]; FALL.forEach((f, i) => (f.f.ab && f.f.ab.s || []).forEach((s, k) => { s[0] = titel[i][k]; })); Object.assign(z, JSON.parse(alt)); AUTO.rechteNeu(); return r; });
    T.pruefe('V14a Was bindet: Standard ist fragen ; eigens auf Stufe 4 gestellt, läuft es nach seiner Frist', G[0][0] > 0 && G[0][1] > 0 && G[1][1] === 0, JSON.stringify(G)); }
  T.pruefe('V14 Verbunden: Ein Schritt, der ein Bett bindet, läuft trotz höchster Stufe nicht allein, erst nach dem Ja eines Menschen', k >= 0 && a1.s === 'wartetJa' && b1 && a2.s === 'getan' && a2.ja === true);
  s = await stand(); T.pruefe('V15 Kein ausgeführter Schritt bindet etwas ohne Ja: Eine Übernahme ist nur eine Anfrage', s.getan > vor && s.aktionen.every((a) => a.s !== 'getan' || !a.bindet || a.nimmt || a.ja));

  /* Ist nicht gelesen, was ein Schritt betrifft (ein Teil fehlt), gilt er als bindend: Er fragt. */
  const U = await T.js(() => { const z = ZUSATZ.ged.auto.fall, alt = JSON.stringify(z), arten = () => AUTO.akt().filter((a) => ['sofort', 'frist'].includes(a.art)).length, vorher = arten(); for (const i in z) z[i][0] = ''; AUTO.rechteNeu(); const ohne = arten(), text = AUTO.akt().filter((a) => /nicht gelesen ist: Standard ist fragen/.test(a.quelle)).length; Object.assign(z, JSON.parse(alt)); AUTO.rechteNeu(); return { vorher, ohne, text, nachher: arten() }; });
  T.pruefe('V15a Ist nicht gelesen, was ein Schritt betrifft, läuft keiner von allein: Er fragt', U.vorher >= 1 && U.ohne === 0 && U.text >= U.vorher && U.nachher === U.vorher, `${U.vorher} liefen allein, ohne Angabe ${U.ohne}`);

  /* ----- Neuladen ----- */
  await T.js(() => AUTO.hand()); await T.p.reload(); await T.warte('window.FERTIG===1', 90000); await T.p.waitForTimeout(400); await wer(GF); await lies(0); s = await stand(); const R0 = s.freigaben[0] || {};
  T.pruefe('V16 Neu laden gibt nichts frei: Er bleibt angehalten, und die alte Freigabe steht mit ihrem Alter noch da', s.z === 2 && s.freigaben.length === 1 && R0.wer === 'Geschäftsführung' && R0.alter === F.alter && R0.kopie === F.kopie);
  await frei(); s = await stand(); T.pruefe('V17 Danach gibt ein Berechtigter wieder frei: Er läuft, zwei Freigaben stehen in der Spur', s.z === 1 && s.freigaben.length === 2 && s.freigaben[1].nach === 'hand');
  const breit = await T.js(() => document.documentElement.scrollWidth - innerWidth); netz = await T.fremd(); T.pruefe('V18 Nichts ragt über den Bildschirm hinaus, kein Zugriff auf fremde Rechner', breit <= 0 && netz === 0, `${breit} px, ${netz} Anfragen`);
});
process.exit(gut ? 0 : 1);
