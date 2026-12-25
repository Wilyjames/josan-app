/* ---------- Autopilot: Rechte, drei Zustände, Probe-Uhr, Unterbrechung, Übernahme von Hand, Protokoll ----------
   Echte Regeln der App, hier angewendet (Quelle steht in ZUSATZ.ged.auto.regel.quelle):
   · Frische der Daten (v2/modell/messung.js, achsen62.js): bis 5 Min. frisch, danach „wird alt“. Kein Alter hält ihn an (Anordnung des Chefs, 24.12.2026: keine Grenze von 60 Min. mehr).
   · Takt (plan1222/motor/lauf.js): ein Durchgang alle 15 Minuten.
   · Stufen: je Schritt im Netz 0 Aus · 1 Schlägt vor · 2 Macht es, wenn niemand widerspricht · 3 Macht es sofort ;
     je Ablauf im Katalog 1–5 mit Obergrenze ; Vertrag der Bereiche: bis 2 Vorschlag · 3 nach deinem Ja · ab 4 allein, mit Einspruch.
   · Einspruchsfrist 24 Std., höchstens 25 Aktionen je Durchgang (netz_motor_einstellungen, Fassung 5).
   · Ein Ja gilt nur für die Fassung, für die es gegeben wurde (lib/vernetzung/jaVeraltet1220.js).
   · Das Alter kommt von der wirklichen letzten Lesung (WACHE, autopilot-wache.js). „Neu lesen“ macht dieselbe Kopie nicht jünger.
     Direkt vor jedem Handeln liest er neu (WACHE.vorHandeln) und handelt nur, wenn diese Lesung wirklich gelungen ist. Unvollständig oder nicht neu gelesen: er unterbricht sich.
     Weiter erst nach einer neuen, ganzen Lesung UND der Freigabe eines Menschen ; alles steht in der Spur.
   Anschluss für die verbundene Seite (der Hörer ruft, NACHDEM die neuen Daten gezeigt werden):
     AUTO.lesung({ gelesen: ms, fehlt: [Wörter], da: { Wort: ms }, um: ms, ganz })   · AUTO.mensch({ name, darf })  der angemeldete Mensch und sein echtes Recht   · AUTO.fragen = () => …  neue, vollständige Lesung verlangen ; darf die Antwort als Versprechen { gelesen, fehlt } geben
   Durchsicht 05, Seite 10: Fehlt eine Quelle, bleibt er stehen, bis die App sie mit Namen als gelesen meldet, später als die Lücke, UND ein berechtigter Mensch ihn freigibt.
     Eine Antwort ohne Uhrzeit oder ohne Liste („fehlt“) nimmt keinen Grund weg. Grund, Quelle, Nachweis, Mensch und Zeit stehen zusammen im Protokoll (vorfaelle).
   Audit vom 23.12. (Motor 9, Kontrolle 3), beide Fassungen vereint:
   · EINE Quelle: Alter, Unterbrechung, Freigabe und Spur kommen aus WACHE. Was die Tafel über eine Freigabe sagt (wer, wann, welche Daten, wie alt), steht in ihrem Eintrag.
   · Nicht verbunden ist die Probe-Uhr die Uhr. Eine neuere Kopie ist dann eine Annahme („Probe: Eine neuere Kopie ist angekommen“), oder AUTO.leser meldet einen neueren Stand.
     Verbunden (UHR.echt) gibt es diese Annahme nicht: Nur eine wirklich jüngere Lesung zählt.
   · Abfahrt und Bindung, auch im Direkt: Der Autopilot lässt niemanden losfahren und bindet allein keine Person, kein Fahrzeug und kein Bett. Er schlägt vor und
     schickt, wo seine Stufe es erlaubt, die Anfrage (NEHMEN.los: dieselbe Regel wie für einen Menschen). Zusage, Machbarkeit und Abfahrt bestätigt ein Mensch.
   Die Probe schreibt nichts und sendet nichts. Lohn bleibt geschlossen. */
const AUTO = (() => {
  const Z = ((typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.ged) || {}).auto || { regel: { vorschlag: 2, nachJa: 3, allein: 4, einspruchStd: 24, taktMin: 15, frischMin: 5, entscheidbar: ['frisch', 'alternd'] }, motor: { stufeMax: 3, einspruchStd: 24, maxAktionen: 25, maxGlocken: 10, maxGlockenTag: 3 }, fall: {}, profile: {}, seite: { global: [null, 'nicht gelesen'] }, schalter: { bereich: {} }, uhr: { zaehler: {} }, auftraege: { status: {}, einspruch: [] }, bereich28: {}, spur: [], regler: {} };
  const DA = !!((typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.ged) || {}).auto, uhrT = t => /\d/.test(t || '') ? t + ' Uhr' : t && !/nicht gelesen/.test(t) ? t : 'nicht gelesen', ZUA = /^nur für|nicht sichtbar|nicht freigegeben/.test(((((typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.ged) || {}).ng || []).find(q => q[0] === 'zwilling') || [])[1] || ''), NG = t => teil(`<h3>${t}</h3><p>${ZUA ? 'Für dich nicht freigegeben.' : 'Nicht gelesen.'}</p>`, 'eng');   // ohne Lesung steht hier nie eine Zahl
  const RG = Z.regel, A = RE.m.selbst.a, M = Z.motor, nehmen = () => { try { return NEHMEN; } catch (x) { return null; } };   // nehmen.js wird nach diesem Modul geladen
  const ROLLE = { einsatzleiter: 'el', fuhrpark: 'fp', verwaltung: 'vw', lnb: 'ln', unterkunft: 'uk', material: 'ma', mitarbeiter: 'mi', teamleiter: 'tl', projektmanager: 'pm', master: 'ad', lohn: 'lo', kraftstoff: 'kr', fahrgemeinschaft: 'fg', chefin: 'gf', statistiker: 'st', qm: 'qm', sakra: 'sa' };
  const WEGSCHRITT = /^(d1_app_ersatz_kette|fahrzeug_nehmen)$/;   // nur bei diesen Abläufen IST der Schritt das Übernehmen eines Weges (Ersatz, Fahrzeug)
  /* Schritte, die etwas binden oder eine Abfahrt betreffen: [Ablauf, was, (nur wenn der Schritt so heißt)] */
  const BINDET = [[/^d1_app_ersatz_kette$/, 'eine Person'], [/^fahrzeug_nehmen$/, 'ein Fahrzeug'], [/^fahrzeug_schaden$/, 'ein Fahrzeug', /ersatzfahrzeug/i], [/^unterkunft/, 'ein Bett', /buch|reserv|bestell|zusag|beleg/i], [/^fahrgemeinschaft/, 'eine Abfahrt', /abfahrt|treffpunkt/i]];
  const bindung = (key, titel) => { const q = BINDET.find(x => x[0].test(key || '') && (!x[2] || x[2].test(titel || ''))); return q ? q[1] : ''; };
  /* Standard (Chef, 25.12.2026): Was etwas bindet und kein „Weg übernehmen“ ist, fragt zuerst. Ist die Stufe dieses Ablaufs eigens eingestellt, gilt sie, auch auf automatisch (rechtMensch) */
  const deckel = (art, key, titel) => (bindung(key, titel) && !WEGSCHRITT.test(key || '') && (art === 'sofort' || art === 'frist')) ? 'ja' : art;
  const MENSCH = 'Standard: Der Autopilot bereitet vor und fragt, bevor jemand losfährt oder eine Person, ein Fahrzeug oder ein Bett fest eingeplant wird. Jeden Ablauf kannst du anders einstellen, auch auf automatisch.';
  const NETZ = ['Aus', 'Schlägt vor', 'Macht es, wenn niemand widerspricht', 'Macht es sofort'], JA_ALT = 'Der Entwurf hat sich geändert: dieses Ja gilt nicht mehr. Bitte den neuen Entwurf prüfen.';
  const pad = n => String(n).padStart(2, '0'), min = t => +t.slice(0, 2) * 60 + +t.slice(3, 5), T0 = min(UM);
  /* Zeit: `UHR.null0` ist Mitternacht des Bezugstages (ms). Nicht verbunden steht die echte Uhr auf der Stunde der Kopie, verbunden läuft sie. Die Probe-Uhr ist sie plus `st.vor`. */
  const STAND_MS = (([d, m, j]) => Date.UTC(+j, m - 1, +d) + T0 * 6e4)(AN.stand.slice(0, 10).split('.'));
  const UHR = { echt: 0, null0: STAND_MS - T0 * 6e4, tz: 'UTC' }, jetztMs = () => UHR.echt ? Date.now() : STAND_MS + st.vor, vorMs = () => UHR.echt ? st.vor : 0;   // nicht verbunden: die Probe-Uhr IST die Uhr, so trägt auch die Spur ihre Zeit
  const tagUhr = ms => { const q = Object.fromEntries(new Intl.DateTimeFormat('de-DE', { timeZone: UHR.tz, hourCycle: 'h23', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(ms)).map(x => [x.type, x.value])); return [`${q.day}.${q.month}.${q.year}`, `${q.hour}:${q.minute}`]; };
  const zeitMs = ms => { const [d, u] = tagUhr(ms); return (d === tagUhr(UHR.null0)[0] ? '' : d + ', ') + u; }, zeit = m => zeitMs(UHR.null0 + m * 6e4), vollMs = (ms, sek) => tagUhr(ms).join(', ') + (sek ? ':' + String(Math.floor(ms / 1e3) % 60).padStart(2, '0') : '');   // im Protokoll steht immer Tag und Uhrzeit
  const stufe5 = n => (A.st.find(q => q[0] === n) || [])[1] || 'nicht gelesen', ich = () => PN[S.profil] || 'du';
  /* Verbunden zählt der angemeldete Mensch mit seinem echten Recht, nicht das Profil, das gerade angesehen wird. */
  let mensch = null; const steuerer = () => UHR.echt ? (mensch ? mensch.name : '') : ich(), darfSteuern = () => UHR.echt ? !!(mensch && mensch.darf === true) : !['mi', 'sa'].includes(S.profil);
  const DARFNICHT = () => UHR.echt ? (mensch ? 'Das darfst du mit deinem Profil nicht.' : 'Noch nicht gelesen, wer du bist. Bitte warte kurz.') : 'Nur das Büro kann den Autopilot steuern.';
  const st = { z: 1, vorher: 1, hand: 0, selbst: '', grund: '', wer: '', seit: T0, vor: 0, get uhr() { return Math.floor((jetztMs() - UHR.null0 + vorMs()) / 6e4); }, get gelesen() { return W.lesung == null ? null : Math.floor((W.lesung + W.vor - UHR.null0) / 6e4); }, get freigaben() { return freigaben(); }, kopieNr: 1, kopieProbe: 0, zuletzt: null, lesN: 0, gleich: 0, naechst: min(A.du.n), lauf: 0, fehler: 0, stoer: 0, tab: 0, filter: '', log: [], akt: null, getan: 0, eigen: 0, meld: '' };
  const GRENZEN = { frischMin: RG.frischMin }, SPUR = 'josan-planspiel-autopilot';
  let W = WACHE.wacheNeu({ jetzt: STAND_MS, lesung: STAND_MS, regel: GRENZEN });
  /* Verbunden übersteht der Stand ein Neuladen in diesem Fenster: Neu laden ist keine Freigabe. */
  /* Ein neuer Eintrag der Spur bekommt beim Schreiben dazu: Alter, Nummer der Kopie, Annahme der Probe. Kein alter Eintrag wird je geändert. */
  const mit = (w, x) => { const n = w.spur[w.spur.length - 1]; return w === W || !n || w.spur === W.spur ? w : { ...w, spur: [...w.spur.slice(0, -1), { ...n, alter: WACHE.alterMin(w, jetztMs(), vorMs()), ...(vorMs() ? { vor: vorMs() } : {}), ...(UHR.echt ? {} : { kopieNr: st.kopieNr, probe: st.kopieProbe ? 1 : 0 }), ...(x || {}) }] }; };
  const merke = (w, immer, x) => { if (w === W && !immer) return; W = mit(w, x); if (UHR.echt) try { sessionStorage.setItem(SPUR, WACHE.wacheText(W)); } catch (x) { /* kein Speicher: gilt bis zum Schließen */ } };
  const alter = () => WACHE.alterMin(W, jetztMs(), vorMs()), frische = () => WACHE.frischeVon(W, jetztMs(), vorMs()), alterT = () => alter() == null ? 'Alter nicht bekannt' : alter() + ' Min.', sindAlt = () => alter() == null ? 'Das Alter der Daten ist nicht bekannt' : `Die Daten sind ${alter()} Min. alt`;
  const gelesenT = () => W.lesung == null ? 'nicht gelesen' : zeitMs(W.lesung + W.vor), WARUM = { lesung: 'Vor dem Handeln nicht neu gelesen', veraltet: 'Daten veraltet', unbekannt: 'Alter der Daten nicht bekannt', luecke: 'Daten unvollständig', fehler: 'Fehler wiederholt' };
  const FW = { frisch: ['frisch', 'mint', 'Die Daten sind frisch.'], alternd: ['wird alt', 'gelb', 'Die Daten werden alt. Vor dem Handeln liest er neu.'], unbekannt: ['Alter nicht bewertbar', 'rot', 'Alter nicht bewertbar.'] };
  const kopieT = () => UHR.echt ? `Lesung von ${gelesenT()} Uhr` : `Kopie ${st.kopieNr} von ${gelesenT()} Uhr${st.kopieProbe ? ' (Probe)' : ''}`, neuDa = () => UHR.echt ? 'neuere Daten da sind' : 'eine neuere Kopie da ist';
  /* Würde eine Freigabe jetzt angenommen? Dieselbe Regel (WACHE.freigeben), nur gefragt: Nichts wird behalten. */
  const reif = () => WACHE.freigeben(W, { wer: 'Frage', darf: true }, jetztMs(), vorMs()).ok;
  const offene = () => WACHE.offeneQuellen(W);
  /* Fällt die Verbindung ganz aus, fehlen zwanzig Quellen auf einmal: Auf dem Schirm stehen drei und die Zahl, im Protokoll alle (aufzuklappen). */
  const kurzT = t => String(t || '').replace(/(Nicht gelesen|Noch nicht bestätigt, dass es wieder gelesen ist|Noch nicht als gelesen bestätigt|Wieder gelesen): ([^.:]*)\./g, (m, a, l) => { const n = l.split(', '); return n.length > 4 ? `${a}: ${n.slice(0, 3).join(', ')} und ${n.length - 3} weitere.` : m; });
  /* Jede Unterbrechung als EIN Vorgang: warum, seit wann, welche Quelle, womit belegt, wer wann freigegeben hat. Die offene steht zuerst. */
  /* Das Protokoll nennt echte Uhrzeiten. Ist die Probe-Uhr vorgestellt, steht sie dabei ; liegen zwei Lesungen in derselben Minute, stehen die Sekunden da. */
  const jungT = (neu, davor) => { const g = davor != null && vollMs(neu) === vollMs(davor); return `Jüngere Lesung vom ${vollMs(neu, g)} Uhr${davor == null ? '' : ` statt ${vollMs(davor, g)} Uhr`}`; }, probeT = f => f.probeUhr ? ` (Probe-Uhr ${f.probeUhr})` : '';
  const belegT = (art, l, neu, davor) => art === 'luecke' ? l.map(q => q.da == null ? `${q.name}: noch nicht als gelesen bestätigt` : `${q.name} gelesen am ${vollMs(q.da)} Uhr`) : art === 'lesung' ? [neu != null && (davor == null || neu > davor) ? jungT(neu, davor) : 'Noch nicht wieder ganz gelesen'] : art === 'veraltet' || art === 'unbekannt' ? [neu == null || (davor != null && neu <= davor) ? 'Noch keine jüngere Lesung' : jungT(neu, davor)] : art === 'fehler' ? ['Ein Mensch hat den Fehler geklärt'] : [];
  function vorfaelle() {
    const zu = W.spur.filter(e => e.was === 'freigegeben' && e.anfang).map(e => ({ offen: false, art: e.anfang.art, grund: e.anfang.grund, seit: vollMs(e.anfang.um), quellen: (e.nachweis || []).map(q => ({ name: q.name, seit: vollMs(q.seit), da: q.da == null ? null : vollMs(q.da) })), beleg: belegT(e.anfang.art, e.nachweis || [], e.lesung, e.anfang.lesung), wer: e.wer, um: vollMs(e.um), probeUhr: e.vor ? zeitMs(e.um + e.vor) : '' })).reverse();
    return W.laeuft ? zu : [{ offen: true, art: W.art, grund: W.grund, seit: vollMs(W.seit), quellen: W.quellen.map(q => ({ name: q.name, seit: vollMs(q.seit), da: q.da == null ? null : vollMs(q.da) })), beleg: W.art === 'fehler' ? ['Steht noch aus: Ein Mensch muss den Fehler klären'] : belegT(W.art, W.quellen, W.lesung, W.lesungBeimStopp), wer: '', um: '', probeUhr: vorMs() ? zeit(st.uhr) : '' }, ...zu];
  }
  const freigaben = () => W.spur.filter(e => e.was === 'freigegeben').map(e => ({ nr: e.nr, wer: e.wer, profil: e.profil || '', um: zeitMs(e.um), kopie: e.lesung == null ? null : zeitMs(e.lesung), kopieNr: e.kopieNr || null, probe: !!e.probe, alter: e.alter != null ? e.alter : (m => m ? +m[1] : null)(/(\d+) Min/.exec(e.grund || '')), nach: e.art || '', probeUhr: e.vor ? zeitMs(e.um + e.vor) : '' }));
  const quelleT = f => f.kopie == null ? 'Lesung nicht bekannt' : f.kopieNr ? `Kopie ${f.kopieNr} von ${f.kopie} Uhr${f.probe ? ' (Probe)' : ''}` : `Lesung von ${f.kopie} Uhr`;
  const kDat = x => Object.assign({ uhr: zeit(st.uhr), kopie: gelesenT(), alter: alter() }, UHR.echt ? {} : { profil: S.profil, kopieNr: st.kopieNr, kopieProbe: !!st.kopieProbe }, x || {});
  const ZW = [['schlägt vor', 'blau', 'Schlägt vor'], ['führt aus', 'mint', 'Führt aus'], ['unterbrochen', 'rot', 'Unterbrochen']];
  const log = (art, text, wer = 'Autopilot', fall) => { st.log.push({ nr: st.log.length + 1, um: st.uhr, z: zeit(st.uhr), art, text: kurzT(text), wer, fall }); };
  const prot = (art, titel, grund, fall, mehr) => PROT.neu(Object.assign({ art, titel, grund, wer: art === 'korrektur' ? 'du' : 'autopilot', daten: { uhr: zeit(st.uhr), profil: art === 'korrektur' ? S.profil : undefined } }, fall ? { fall } : {}, mehr || {}));

  /* ----- was er bei einem Fall darf: die echte Stufe des Schritts, sonst die Stufe und Obergrenze des Ablaufs ----- */
  function recht(f) {
    const q = Z.fall[f.id] || [], ab = f.f.ab, s = ab ? (ab.s.find(x => x[2] === 'jetzt') || ab.s[0]) : null;
    if (f.werc === 'lo' || q[8] === 'lohn') return { art: 'block', stufeT: 'Lohn: Standard ist fragen', quelle: 'Lohn läuft in dieser Probe nicht mit', grund: 'Der Lohn läuft in dieser Probe nicht mit. In der App bereitet der Zwilling ihn vor und fragt. Jeder Ablauf lässt sich dort einstellen, auch auf automatisch.', lohn: 1, s };
    if (!ab || !s) return { art: 'block', stufeT: 'Stufe nicht gelesen', quelle: 'kein Ablauf hinterlegt', grund: 'Für diesen Fall ist kein Ablauf hinterlegt. Ohne gelesene Stufe läuft nichts von allein.', s };
    const n = s[6] != null ? s[6] : q[4];
    if (n != null) { const g = Math.max(0, Math.min(n, M.stufeMax == null ? 3 : M.stufeMax)); return { art: ['block', 'vorschlag', 'frist', 'sofort'][g], stufeT: NETZ[g], quelle: 'Stufe dieses Schritts im Ablauf', grund: g ? '' : 'Dieser Schritt ist für den Zwilling ausgeschaltet.', s }; }
    /* der echte Stopp der App (stopp-app.js): In einem gestoppten Bereich läuft auch in der Probe nichts von allein */
    const halt = q[7] && typeof STOPPAPP !== 'undefined' ? STOPPAPP.gestoppt(q[7]) : null;
    if (halt) return { art: 'block', stufeT: 'Gestoppt', quelle: 'Echter Stopp dieses Bereichs' + (STOPPAPP.seit(halt) ? ' seit ' + STOPPAPP.seit(halt) : ''), grund: `Der Bereich ${halt.name} ist in der App gestoppt. Wieder starten darf nur die Geschäftsführung.`, s };
    if (q[5] != null || q[6] != null) {
      const sei = q[7] === 'projekte' && Z.seite.projekte ? Z.seite.projekte : Z.seite.global;
      /* die Stufe des Bereichs: aus der Probe der Einstellungen (einstell.js), sonst wie gelesen. Ein geteilter Stand. */
      const probeB = q[5] == null && typeof EINST !== 'undefined' && EINST.da && EINST.stufeDom ? EINST.stufeDom(q[7] || '') : null, inProbe = probeB != null && probeB !== sei[0];
      const basis = q[5] != null ? q[5] : probeB != null ? probeB : sei[0], w = basis == null ? null : Math.min(basis, q[6] == null ? 5 : q[6]);
      if (w == null) return { art: 'block', stufeT: 'Stufe nicht gelesen', quelle: 'Regel für alle Bereiche: nicht gelesen', grund: 'Stufe nicht gelesen. Ohne gelesene Stufe läuft nichts von allein.', s };
      if (w <= 0) return { art: 'block', stufeT: 'Stufe 0: aus', quelle: 'Probe der Einstellungen: Der Zwilling ist für diesen Bereich aus', grund: 'In der Probe der Einstellungen ist der Zwilling für diesen Bereich ausgeschaltet.', s };
      return { art: w <= RG.vorschlag ? 'vorschlag' : w === RG.nachJa ? 'ja' : 'frist', stufeT: `Stufe ${w}: ${stufe5(w)}`, quelle: q[6] != null && q[6] < basis ? `Obergrenze dieses Ablaufs: Stufe ${q[6]}. Für alle Bereiche gilt sonst Stufe ${basis} (${inProbe ? 'in der Probe der Einstellungen' : 'seit ' + sei[1]}).` : q[5] != null ? 'eingestellte Stufe dieses Ablaufs' : inProbe ? `Stufe ${basis} aus der Probe der Einstellungen` : `Regel für alle Bereiche (seit ${sei[1]})`, grund: '', s };
    }
    return { art: 'block', stufeT: 'Stufe nicht gelesen', quelle: 'für diesen Ablauf ist keine Stufe hinterlegt', grund: 'Stufe nicht gelesen. Ohne gelesene Stufe läuft nichts von allein.', s };
  }
  const START = { sofort: 'bereit', frist: 'frist', ja: 'wartetJa', vorschlag: 'vorschlag', block: 'block' };
  /* Bindung und Abfahrt: Ist der Schritt kein „Weg übernehmen“ (dort schickt er nur die Anfrage), fragt er zuerst, solange für diesen Ablauf keine eigene Stufe eingestellt ist. */
  function rechtMensch(f) {
    const r = recht(f), q = Z.fall[f.id] || [], offen = !q[0] && !!r.s && r.art !== 'block', b = offen ? 'etwas, das nicht gelesen ist' : r.s ? bindung(q[0], r.s[0]) : '';   // nicht gelesen, was der Schritt betrifft: dann gilt er als bindend, er fragt
    r.bindet = b; r.gedeckelt = 0; r.gewollt = !offen && q[5] != null ? 1 : 0;
    if (offen ? ['sofort', 'frist'].includes(r.art) : !r.gewollt && deckel(r.art, q[0], r.s ? r.s[0] : '') !== r.art) { r.art = 'ja'; r.gedeckelt = 1; r.quelle = (/[.]$/.test(r.quelle) ? r.quelle : r.quelle + '.') + ` Der Schritt betrifft ${b}: Standard ist fragen.`; }
    return r;
  }
  function bauen() {
    st.akt = FALL.map((f, k) => {
      const r = rechtMensch(f), q = Z.fall[f.id] || [], s = r.s, pr = (Z.profile[q[8]] || [])[3];
      return { k, fall: f.id, fallN: f.n, titel: s ? s[0] : f.n, ablauf: f.f.ab ? f.f.ab.n : '', wer: (s && PN[s[5]]) || f.wer, vertr: pr && PN[ROLLE[pr]] ? PN[ROLLE[pr]] : '', frist: s && s[3] ? s[3] : '', art: r.art, stufeT: r.stufeT, quelle: r.quelle, grund: r.grund, lohn: r.lohn || 0, s: START[r.art], bis: null, fassung: AN.nr, nimmt: WEGSCHRITT.test(q[0] || ''), bindet: r.bindet, gedeckelt: r.gedeckelt, gewollt: r.gewollt, ja: null, um: null, fehler: 0, ueb: null };
    });
    abgleich(true);
  }
  const akt = () => { if (!st.akt) bauen(); return st.akt; };
  /* die Stufen der Probe der Einstellungen haben sich geändert: Aktionen, die noch nicht gelaufen sind, bekommen ihr Recht neu */
  function rechteNeu(woher) {
    if (!st.akt) return 0; let n = 0;
    st.akt.forEach((a, k) => { const r = rechtMensch(FALL[k]); if (r.art === a.art && r.stufeT === a.stufeT && r.quelle === a.quelle) return;
      const offen = ['bereit', 'frist', 'wartetJa', 'vorschlag', 'block'].includes(a.s);
      a.art = r.art; a.stufeT = r.stufeT; a.quelle = r.quelle; a.bindet = r.bindet; a.gedeckelt = r.gedeckelt; if (r.art === 'block' || a.s === 'block') a.grund = r.grund;
      if (offen) { a.s = START[r.art]; a.bis = null; a.ja = null; } n++; });
    if (n) log('mensch', `${woher || 'Stufen aus der Probe der Einstellungen'}: ${n === 1 ? '1 Aktion hat' : n + ' Aktionen haben'} ein anderes Recht.`, ich());
    return n;
  }
  /* der Weg, den der Fall JETZT empfiehlt: derselbe wie in der Simulation (Rechenkern mit den Annahmen). genau = auch die Wirkung auf die Woche abwarten */
  function wegVon(a, genau) {
    const e = GED.empfehlung(a.fall, !!genau); if (!e) return { k: -1, text: '', rechnet: false, fp: '', erf: '', n: 0, sackgasse: '', alt: [], pers: [] };
    const w = e.mit >= 0 ? e.liste[e.mit] : null;
    return { k: e.mit, text: w ? 'Vorschlag ' + 'ABCDEFGH'[w.k] + ' · ' + w.n : '', rechnet: e.rechnet || (!!genau && e.vorlaeufig), fp: w ? w.fp : '', erf: e.geaendert ? e.grund : '', n: e.liste.length, sackgasse: e.sackgasse || '', alt: e.liste.filter(x => x !== w).map(x => x.n), pers: w ? w.pers : [] };
  }
  /* Abgleich mit dem geteilten Stand: Hat ein Mensch in der Simulation selbst einen Weg übernommen, ist die Aktion von Hand erledigt.
     Wird die Übernahme zurückgenommen oder verfällt sie nach einer Absage, ist der Fall wieder offen. */
  function abgleich(still) {
    const N = nehmen(); if (!N || !st.akt) return;
    st.akt.forEach(a => {
      const g0 = N.von(a.fall), g = g0 && !g0.verfallen ? g0 : null;
      if (g) {
        if (a.ueb === g) return; a.ueb = g; if (g.wer === 'autopilot') return;
        const selbst = ['bereit', 'frist', 'fehler', 'wartetJa'].includes(a.s); a.s = 'hand'; a.um = zeit(st.uhr); a.ja = null; a.grund = `Von dir in der Simulation übernommen: ${g.kurz} · ${g.titel}.`;
        if (still) return; log('mensch', `Ein Mensch hat selbst gewählt: ${a.titel}. ${g.kurz} ist übernommen.`, ich(), a.fall);
        if (selbst) prot('korrektur', 'Von Hand übernommen statt Autopilot: ' + a.titel, g.kurz + ' · ' + g.titel, a.fall);
      } else if (a.ueb) {
        const war = a.ueb; a.ueb = null; if (a.s !== 'hand' && a.s !== 'getan') return;
        a.s = START[a.art]; a.bis = null; a.um = null; a.wegT = ''; a.ja = null; a.fassung = AN.nr; a.grund = a.art === 'block' ? a.grund : war.verfallen ? 'Die Zusage kam nicht: Der Vorschlag ist verfallen. Der Fall ist wieder offen.' : 'Die Übernahme wurde zurückgenommen. Der Fall ist wieder offen.';
        if (!still) log(war.verfallen ? 'ueberholt' : 'mensch', (war.verfallen ? 'Verfallen nach einer Absage: ' : 'Übernahme zurückgenommen: ') + a.titel + '. Der Fall ist wieder offen.', war.verfallen ? 'Autopilot' : ich(), a.fall);
      }
    });
  }

  /* ----- unterbrechen, übernehmen, freigeben, neu lesen ----- */
  function gestoppt() {                                      // die Wache hat angehalten: hier wird es gesagt
    if (st.z !== 2) st.vorher = st.z; st.z = 2; st.selbst = W.art; st.hand = 0; st.wer = 'der Autopilot selbst'; st.seit = st.uhr;
    st.grund = W.grund + (W.art === 'fehler' ? '' : ` Der Autopilot führt nichts mehr aus. Er bleibt unterbrochen, bis ${W.art === 'luecke' ? 'alles wieder gelesen ist' : W.art === 'lesung' ? 'wieder ganz gelesen ist' : neuDa()} und eine berechtigte Person ihn wieder freigibt.`);
    log('stop', 'Unterbrochen: ' + st.grund); prot('autopilot', 'Autopilot unterbrochen: ' + (WARUM[W.art] || W.art), st.grund, null, { daten: kDat({ grund: W.art }) });
  }
  const wach = () => { merke(WACHE.pruefen(W, jetztMs(), vorMs())); if (W.laeuft || st.z === 2) return false; gestoppt(); return true; };
  function stop(art, grund) { merke(WACHE.aussetzen(W, { art, grund }, jetztMs())); gestoppt(); }
  function hand() {
    if (!darfSteuern()) return melde(DARFNICHT());
    if (st.z !== 2) st.vorher = st.z; const wer = steuerer(), g = st.selbst ? ' Er hatte sich schon selbst unterbrochen.' : ''; st.z = 2; st.hand = 1; st.wer = wer; st.seit = st.uhr;
    st.grund = `Von Hand übernommen von ${wer}.${g} Der Zwilling führt nichts mehr aus, bis er wieder freigegeben wird.`; merke(WACHE.aussetzen(W, { art: 'hand', grund: 'Von Hand übernommen.', wer }, jetztMs()));
    log('mensch', `Von Hand übernommen.${g}`, wer); prot('korrektur', 'Autopilot von Hand übernommen', 'Der Zwilling führt nichts mehr aus, bis er wieder freigegeben wird.'); melde('');
  }
  function frei(ziel) {
    const war = st.selbst, r = WACHE.freigeben(W, { wer: steuerer(), darf: darfSteuern() }, jetztMs(), vorMs()); merke(r.w, 0, { profil: UHR.echt ? '' : S.profil });
    if (!r.ok) {
      const t = r.text;
      log('mensch', 'Freigabe abgelehnt: ' + t, steuerer() || 'unbekannt'); prot('korrektur', 'Freigabe abgelehnt', t, null, { daten: kDat({ wer: steuerer() || 'unbekannt' }) }); return melde(darfSteuern() ? 'Noch nicht: ' + t : DARFNICHT());
    }
    st.z = ziel != null ? ziel : st.vorher || 1; st.hand = 0; st.selbst = ''; st.fehler = 0; st.grund = ''; st.wer = steuerer(); st.seit = st.uhr;
    const f = freigaben().pop() || {}, v = vorfaelle()[0], spur = `Freigegeben von ${st.wer} um ${UHR.echt ? zeitMs(jetztMs()) : zeit(st.uhr)} Uhr${UHR.echt && st.vor ? ` (Probe-Uhr ${zeit(st.uhr)})` : ''}. Grundlage: ${UHR.echt && W.lesung != null ? `Lesung von ${zeitMs(W.lesung)} Uhr` : kopieT()}, ${alterT()} alt (${FW[frische()][0]}).${v ? ` Angehalten am ${v.seit} Uhr: ${v.grund}${v.beleg.length ? ` Nachweis: ${v.beleg.join(', ')}.` : ''}` : ''}`;
    log('frei', `Wieder freigegeben: ${ZW[st.z][0]}. ${spur}${war === 'fehler' ? ' Fehler als geklärt vermerkt.' : ''}`, st.wer); prot('korrektur', 'Autopilot wieder freigegeben: ' + ZW[st.z][0], spur, null, { daten: kDat({ wer: st.wer, nach: f.nach || war || '', vorfall: v }) }); melde('');
  }
  /* „Neu lesen“ verlangt eine Lesung. Jünger werden die Daten erst, wenn wirklich neuere angekommen sind (lesung). */
  let warteLesung = 0;
  function lesen() {
    if (UHR.echt && typeof api.fragen === 'function') {
      if (warteLesung) return; log('lesen', 'Neue Lesung verlangt.', steuerer() || ich()); melde('Die Daten werden neu gelesen …');
      warteLesung = setTimeout(() => { warteLesung = 0; log('hinweis', 'Die neue Lesung ist nicht gekommen.'); melde(`Die neue Lesung ist nicht gekommen. Es gilt weiter die Lesung von ${gelesenT()} Uhr.`); zeigen(); }, 60000);
      const da = x => lesung(Object.assign({}, x, { antwort: 1 })); try { Promise.resolve(api.fragen()).then(x => { if (x) da(x); }, () => da({ gelesen: null, fehlt: W.fehlt })); } catch (x) { da({ gelesen: null, fehlt: W.fehlt }); } return;
    }
    /* Kein Hörer da: Ein Leser (AUTO.leser) kann einen neueren Stand melden, in Minuten seit Mitternacht des Bezugstages. Sonst ist es dieselbe Kopie. */
    let neuer = null; try { neuer = typeof api.leser === 'function' ? api.leser() : null; } catch (x) { neuer = null; }
    if (typeof neuer === 'number' && UHR.null0 + neuer * 6e4 > W.lesung + W.vor) { st.lesN++; return kopieNeu({ um: neuer, echt: true }); }
    st.zuletzt = st.uhr; st.lesN++; st.gleich = 1; merke(WACHE.lesungAn(W, { gelesen: W.lesung, fehlt: W.fehlt }, jetztMs(), vorMs()).w);
    log('lesen', `Neu gelesen: Es ist dieselbe ${kopieT()}. Das Alter bleibt: ${alterT()}`, ich()); prot('korrektur', 'Daten neu gelesen: dieselbe ' + (UHR.echt ? 'Lesung' : 'Kopie'), `${kopieT()}, ${alterT()} alt. Das Alter bleibt.`, null, { daten: kDat() });
    melde(`Es ist dieselbe ${UHR.echt ? 'Lesung' : 'Kopie'} von ${gelesenT()} Uhr: Das Alter bleibt (${alterT()}).${st.z === 2 ? ` Der Autopilot bleibt unterbrochen. Er geht erst weiter, wenn ${neuDa()} und du ihn freigibst.` : ''}`);
  }
  /* Eine neuere Kopie. Ohne o: Annahme der Probe, ihr Stand ist die Probe-Uhr, ihr Inhalt bleibt gleich. Mit { um (Minuten) oder ms, echt: true }: Ein Leser hat wirklich neuere Daten gebracht.
     Verbunden gibt es keine Annahme: Dort zählt nur eine wirkliche Lesung (lesung). In keinem Fall gibt sie ihn frei. */
  function kopieNeu(o) {
    const echt = !!(o && o.echt), ms = o && typeof o.ms === 'number' ? o.ms : o && typeof o.um === 'number' ? UHR.null0 + o.um * 6e4 : jetztMs();
    if (UHR.echt) return echt ? lesung({ gelesen: ms, fehlt: o.fehlt || [], antwort: 1 }) : melde('Die Seite ist verbunden: Hier zählt nur eine wirkliche, jüngere Lesung.');
    if (W.lesung != null && ms <= W.lesung) return melde(echt ? `Es ist dieselbe Kopie von ${gelesenT()} Uhr: Das Alter bleibt (${alterT()}).` : `Die ${kopieT()} ist schon von jetzt. Stelle zuerst die Probe-Uhr weiter.`);
    const davor = { t: gelesenT(), nr: st.kopieNr, a: alter() }; if (ms > jetztMs()) st.vor += ms - jetztMs();
    st.kopieNr++; st.kopieProbe = echt ? 0 : 1; st.zuletzt = st.uhr; st.gleich = 0; st.hinw = null; merke(WACHE.lesungAn(W, { gelesen: ms, fehlt: [] }, jetztMs(), vorMs()).w);
    log('kopie', `${echt ? 'Neuere Daten gelesen' : 'Probe: Eine neuere Kopie ist angekommen'}. ${kopieT()}. Die Kopie davor war von ${davor.t} Uhr und ${davor.a} Min. alt.`, ich());
    prot('korrektur', echt ? 'Neuere Daten gelesen' : 'Neuere Kopie angekommen (Probe)', `${kopieT()}. Davor: Kopie ${davor.nr} von ${davor.t} Uhr, ${davor.a} Min. alt.${echt ? '' : ' In der Probe bleibt der Inhalt gleich: Angenommen ist nur der neue Stand.'}`, null, { daten: kDat({ davor: davor.t, alterDavor: davor.a }) });
    melde(st.z === 2 ? `Die neuere Kopie ist da (Stand ${gelesenT()} Uhr). Der Autopilot bleibt unterbrochen, bis eine berechtigte Person ihn wieder freigibt.` : '');
  }
  /* Eine wirkliche Lesung ist angekommen und wird gezeigt. Sie gibt ihn nie frei. */
  function lesung(d) {
    const j = Date.now(), erste = !UHR.echt, d0 = d || {}, liste = Array.isArray(d0.fehlt);   // ohne Liste weiß niemand, was fehlt: Dann beginnt er angehalten
    if (erste) {
      const vorher = st.uhr; UHR.echt = 1; UHR.tz = 'Europe/Berlin'; UHR.null0 = j - min(tagUhr(j)[1]) * 6e4 - j % 6e4; st.vor = 0; st.kopieProbe = 0; st.gleich = 0;   // ab jetzt gibt es keine Annahme über die Kopie mehr
      const plus = st.uhr - vorher; st.seit += plus; if (st.akt) st.akt.forEach(a => { if (a.bis != null) a.bis += plus; });
      let alt = null; try { alt = WACHE.wacheAus(sessionStorage.getItem(SPUR)); } catch (x) { /* kein Speicher */ }
      if (alt) { alt.regel = Object.assign({}, alt.regel, GRENZEN); alt.vor = 0; }
      const w0 = W; W = alt || WACHE.wacheNeu({ jetzt: j, lesung: liste ? d0.gelesen : null, fehlt: liste ? d0.fehlt : [], regel: GRENZEN }); if (!w0.laeuft && W.laeuft) W = WACHE.aussetzen(W, { art: w0.art, grund: w0.grund, wer: w0.wer }, j);   // schon vor der Verbindung angehalten: bleibt angehalten
      if (!W.laeuft && W.art === 'hand' && st.z !== 2) { st.vorher = st.z; st.z = 2; st.hand = 1; st.wer = W.wer; st.grund = `Von Hand übernommen von ${W.wer}. Der Zwilling führt nichts mehr aus, bis er wieder freigegeben wird.`; }
      setInterval(takt, 15000); document.addEventListener('visibilitychange', () => { if (!document.hidden) takt(); });
    }
    merke(WACHE.pruefen(W, j, st.vor)); const r = WACHE.lesungAn(W, d0, j, st.vor); merke(r.w, erste);
    const verlangt = warteLesung && (r.neuer || r.belegt.length || r.mangel || d0.antwort); if (verlangt) { clearTimeout(warteLesung); warteLesung = 0; }
    if (r.neuer && !erste) datenNeu();
    const halt = wach();
    /* Gesagt wird jede neue Lage einmal: neue Daten, oder welche Teile fehlen. „Keine neueren Daten“ gilt nur bis zur nächsten jüngeren Lesung. */
    const o = offene(), nennt = liste && d0.fehlt.length > 0, mangel = nennt ? '' : r.mangel, neues = r.neuer || r.belegt.length > 0, gut = neues && !W.fehlt.length && !o.length, lage = [W.lesungBeimStopp, W.fehlt.join(), o.join(), mangel].join('|');
    if (verlangt || (st.z === 2 && (neues || r.mangel) && st.gesagt !== lage)) {
      st.gesagt = neues || r.mangel ? lage : ''; const wieder = r.belegt.length ? `Wieder gelesen: ${r.belegt.join(', ')}. ` : '', weiter = st.z === 2 ? ' Der Autopilot bleibt unterbrochen.' : '';
      /* eine Antwort, die nicht sagt, was gelesen ist, nimmt keinen Grund weg: Was fehlte, fehlt weiter */
      const fehltT = W.fehlt.length ? `Nicht gelesen: ${W.fehlt.join(', ')}.` : o.length ? `Noch nicht als gelesen bestätigt: ${o.join(', ')}.` : '';
      log('daten', mangel ? `Unvollständige Antwort. ${mangel}${fehltT ? ' ' + fehltT : ''}` : gut ? `${wieder}Neue Daten gelesen um ${gelesenT()} Uhr.` : fehltT ? wieder + fehltT : `Keine neueren Daten. Es gilt die Lesung von ${gelesenT()} Uhr.`, 'Lesung');
      melde(mangel ? `${mangel} ${fehltT ? fehltT : `Es gilt weiter die Lesung von ${gelesenT()} Uhr.`}${weiter}` : !gut ? (fehltT ? wieder + fehltT : 'Es gibt keine neueren Daten.') + weiter : st.z === 2 ? `${wieder || 'Neue Daten sind da. '}Der Autopilot bleibt unterbrochen, bis du ihn wieder freigibst.` : '');
    }
    if (vorH) { const sd = typeof d0.um === 'number' ? d0.um : d0.gelesen; if (!W.laeuft) { clearTimeout(vorH.t); vorH = null; } else if (d0.antwort || (typeof sd === 'number' && sd >= vorH.ab)) vorEnde(d0); }
    if (halt || verlangt || erste || st.z === 2) zeigen(); else ziffern(); return stand();
  }
  function menschIst(m) { mensch = m && m.name ? { name: String(m.name), darf: m.darf === true } : null; zeigen(); }
  const zeigen = () => { if (S.auto && window.FERTIG) tafelR(); }, ziffern = () => { const f = FW[frische()]; [['apZeitA', alterT()], ['apZeitU', zeit(st.uhr)], ['apZeitG', gelesenT()]].forEach(([i, x]) => { const e = $(i); if (e && e.textContent !== x) e.textContent = x; }); const a = $('apZeitA'); if (a) a.style.color = C[f[1]]; };
  function takt() { if (wach()) zeigen(); else ziffern(); }   // die Runde der Uhr: nur die Ziffern, damit unter dem Finger nichts springt
  /* Die Fälle wurden getauscht: Was gleich geblieben ist, behält seinen Stand ; ein Ja für etwas anderes gilt nicht mehr. */
  function datenNeu() {
    if (!st.akt) return; const alt = new Map(st.akt.map(a => [a.fall, a])); bauen();
    st.akt = st.akt.map(a => { const b = alt.get(a.fall); if (!b) return a; if (b.titel === a.titel && b.stufeT === a.stufeT && b.art === a.art) return Object.assign(b, { k: a.k, fallN: a.fallN, ablauf: a.ablauf, wer: a.wer, vertr: a.vertr, frist: a.frist, nimmt: a.nimmt, bindet: a.bindet, gedeckelt: a.gedeckelt }); if (b.ja) log('ueberholt', `Ja gilt nicht mehr: ${b.titel}. Der Fall hat sich mit den neuen Daten geändert.`, 'Autopilot', a.fall); return a; });
  }
  function zustand(n) {
    if (n === st.z) return; if (n === 2) return hand(); if (st.z === 2) return frei(n); if (wach()) return;
    if (!darfSteuern()) return melde(DARFNICHT());
    st.z = st.vorher = n; st.wer = steuerer(); st.seit = st.uhr; st.grund = '';
    log('mensch', n ? 'Umgestellt: führt wieder aus, was seine Stufe erlaubt.' : 'Umgestellt: schlägt nur noch vor, führt nichts aus.', steuerer()); prot('korrektur', 'Autopilot umgestellt: ' + ZW[n][0], n ? 'führt aus, was seine Stufe erlaubt' : 'führt nichts mehr selbst aus'); melde('');
  }
  const melde = t => { st.meld = kurzT(t); };
  function sprung() { st.vor += M.einspruchStd * 36e5; log('mensch', `Probe-Uhr ${M.einspruchStd} Std. weiter gestellt. ${alter() == null ? sindAlt() : `Die ${kopieT()} ist jetzt ${alterT()} alt`}.`, ich()); prot('korrektur', `Probe-Uhr ${M.einspruchStd} Std. weiter gestellt`, 'damit eine Einspruchsfrist abläuft'); melde(''); wach(); }

  /* ----- Annahmen haben sich geändert: wartende Aktionen sind überholt ----- */
  function annahmen() {
    if (!st.akt) return; abgleich();
    const l = st.akt.filter(a => a !== st.eigen && ['bereit', 'frist', 'fehler'].includes(a.s) && a.fassung !== AN.nr);
    if (st.eigen) return l.forEach(a => { a.fassung = AN.nr; });   // eigene Ausführung: Jeder Vorschlag wird direkt vor dem Handeln neu gelesen, ein Ja wird dort gegen seinen Weg geprüft
    if (!st.lauf) { st.akt.forEach(a => { if (!a.ja) a.fassung = AN.nr; }); if (!l.some(a => a.ja)) return; }   // vor dem ersten Durchgang wartet noch nichts: Die Liste gilt für den neuen Stand ; nur ein schon gegebenes Ja wird ungültig
    l.filter(a => a.fassung !== AN.nr).forEach(a => { a.s = 'ueberholt'; a.grund = `Die Annahmen haben sich seither geändert. ${a.ja ? JA_ALT : 'Diese Aktion wurde für den alten Stand gerechnet.'}`; a.ja = null; log('ueberholt', `Überholt, nicht ausgeführt: ${a.titel}. Neu rechnen?`, 'Autopilot', a.fall); });
    const ue = l.filter(a => a.s === 'ueberholt').length; if (ue) prot('autopilot', `${ue} ${ue === 1 ? 'Aktion' : 'Aktionen'} überholt`, `Die Annahmen haben sich geändert. Nichts davon wird ausgeführt, bis neu gerechnet ist.`);
  }
  function neuRechnen(k) {
    const l = akt().filter(a => a.s === 'ueberholt' && (k == null || a.k === k)); if (!l.length) return;
    l.forEach(a => { a.fassung = AN.nr; a.s = START[a.art]; a.bis = null; a.grund = ''; a.ja = null; });
    log('mensch', `Neu gerechnet mit den jetzigen Annahmen: ${l.length === 1 ? l[0].titel : l.length + ' Aktionen'}.`, ich()); prot('korrektur', 'Neu gerechnet: ' + (l.length === 1 ? l[0].titel : l.length + ' Aktionen'), 'mit den jetzigen Annahmen', l.length === 1 ? l[0].fall : null);
  }

  /* ----- eine Aktion ausführen (nur in der Probe: Protokoll, und der Weg wird übernommen, wenn NEHMEN da ist) ----- */
  function ausfuehren(a) {
    if (a.fassung !== AN.nr) { annahmen(); return false; }
    /* Auch hier: Was eine Person, ein Fahrzeug, ein Bett oder eine Abfahrt betrifft und keine bloße Anfrage ist, fragt zuerst, solange niemand diesen Ablauf eigens anders eingestellt hat. */
    if (a.bindet && !a.nimmt && !a.ja && !a.gewollt) { a.s = 'wartetJa'; a.bis = null; a.grund = ''; log('nichts', `Nicht ausgeführt: ${a.titel}. Der Schritt betrifft ${a.bindet}: Standard ist fragen.`, 'Autopilot', a.fall); return false; }
    const scheitert = warum => { a.s = 'fehler'; a.fehler++; st.fehler++; a.grund = 'Nicht gelungen. Bitte selbst erledigen.'; log('fehler', `Nicht gelungen: ${a.titel}. ${st.fehler === 1 ? 'Der Zwilling versucht es im nächsten Durchgang wieder.' : ''}`, 'Autopilot', a.fall); prot('autopilot', 'Ausführung nicht gelungen: ' + a.titel, warum, a.fall); if (st.fehler >= 2) stop('fehler', 'Zwei Ausführungen nacheinander sind nicht gelungen. Erst klären, dann wieder freigeben.'); return false; };
    if (st.stoer) return scheitert('Störung in der Probe');
    const wie = a.ja ? `Jemand hat vorher Ja gesagt (${a.ja.wer}).` : a.art === 'frist' ? 'Niemand hat widersprochen.' : 'Er durfte es selbst machen.', N = nehmen();
    let w = null, genommen = 0;
    if (a.nimmt) {                                           // dieser Schritt IST das Übernehmen eines Weges: direkt vor dem Handeln neu lesen
      abgleich(); if (a.s === 'hand') return false;
      w = wegVon(a, true);
      if (w.rechnet) { a.grund = 'Die Rechnung läuft noch. Er versucht es im nächsten Durchgang.'; log('nichts', `Wartet auf die Rechnung: ${a.titel}.`, 'Autopilot', a.fall); return false; }
      if (w.k < 0) { a.s = 'vorschlag'; a.ja = null; a.grund = `Kein Vorschlag gerechnet${w.sackgasse ? ': ' + w.sackgasse : '.'} Ein Mensch muss entscheiden.`; log('nichts', `Kein Vorschlag: ${a.titel}. Ein Mensch muss entscheiden.`, 'Autopilot', a.fall); prot('autopilot', 'Nicht ausgeführt, kein Vorschlag: ' + a.titel, w.sackgasse || 'Die App findet dafür keinen Vorschlag.', a.fall); return false; }
      if (a.ja && a.ja.fp && a.ja.fp !== w.fp) { a.s = 'ueberholt'; a.ja = null; a.grund = JA_ALT; log('ueberholt', `Überholt, nicht ausgeführt: ${a.titel}. Der Vorschlag hat sich seit dem Ja geändert.`, 'Autopilot', a.fall); prot('autopilot', 'Nicht ausgeführt, Ja veraltet: ' + a.titel, JA_ALT, a.fall); return false; }
      /* Die Übernahme der Hauptfassung (NEHMEN.los) kennt die Fälle, die der Rechenkern rechnet. Für die Handgriffe der App
         (ohne gerechnete Stunden) steht die Wahl nur im Protokoll, bis NEHMEN.los sie auch annimmt (dann: NEHMEN.los.statisch = true). */
      const kann = N && typeof N.los === 'function' && (GERECHNET(a.fall) || N.los.statisch === true);
      let erg = null; st.eigen = a;
      try { erg = kann ? N.los(a.fall, w.k, { wer: 'autopilot' }) : null; } catch (x) { erg = { ok: false, bruch: String((x && x.message) || x).slice(0, 120) }; }
      st.eigen = 0;
      if (erg && erg.bruch) return scheitert(erg.bruch);
      if (erg && !erg.ok && /läuft noch/.test(erg.grund || '')) { a.grund = 'Die Rechnung läuft noch. Er versucht es im nächsten Durchgang.'; log('nichts', `Wartet auf die Rechnung: ${a.titel}.`, 'Autopilot', a.fall); return false; }
      if (erg && !erg.ok && /schon ein Vorschlag/.test(erg.grund || '')) { abgleich(); return false; }
      genommen = erg && erg.ok ? 1 : 0; if (genommen) a.ueb = N.von(a.fall);
    }
    a.s = 'getan'; a.um = zeit(st.uhr); a.grund = wie; st.getan++; st.fehler = 0; a.wegT = w ? w.text : '';
    log('getan', `Ausgeführt: ${a.titel}.${w ? ' In der Probe übernommen: ' + w.text + '.' + (genommen ? ' Die Anfrage ist geschickt und wartet auf Antwort. Gebunden ist damit noch nichts.' : '') : ' In der Probe nur vermerkt.'} ${wie}`, 'Autopilot', a.fall);
    /* Kennt die Übernahme der Hauptfassung diesen Fall nicht (Handgriffe der App ohne gerechnete Stunden), steht die Wahl hier im Protokoll. */
    if (w && !genommen) { PROT.neu({ art: 'vorschlag', titel: 'Gewählt: ' + w.text, grund: (w.erf ? 'Erfahrung: ' + w.erf + '. ' : 'Erster Vorschlag der App. ') + a.stufeT + '.', fall: a.fall, opt: w.k, alt: w.alt, personen: w.pers, wer: 'autopilot', daten: { uhr: zeit(st.uhr) } }); PROT.neu({ art: 'ausfuehrung', titel: 'In der Probe vermerkt: ' + a.titel, grund: wie, fall: a.fall, opt: w.k, personen: w.pers, wer: 'autopilot', daten: { uhr: zeit(st.uhr) } }); }
    prot('autopilot', 'Autopilot hat ausgeführt: ' + a.titel, a.stufeT + '. ' + wie, a.fall, w ? { opt: w.k } : null);
    return true;
  }

  /* ----- ein Durchgang: die Probe-Uhr geht 15 Minuten weiter ----- */
  const naechster = () => (!UHR.echt && st.uhr < st.naechst ? st.naechst : st.uhr + RG.taktMin);   // der erste Durchgang der Probe ist der nächste echte aus der Kopie, danach alle 15 Minuten
  function lauf() {
    if (vorH) return melde('Er liest gerade neu, bevor er handelt.');
    akt(); st.lauf++; st.vor += (naechster() - st.uhr) * 6e4; st.letzt = zeit(st.uhr); melde('');
    const fr = frische(); log('lauf', `Durchgang ${st.lauf}. Daten ${alterT()} alt: ${FW[fr][0]}.`);
    annahmen();
    const warten = () => st.akt.filter(a => a.s === 'bereit' || a.s === 'fehler').length;
    if (st.z === 2) { log('nichts', `Unterbrochen${st.hand ? ', von Hand übernommen' : ''}: nichts ausgeführt.${warten() ? ' ' + warten() + (warten() === 1 ? ' Aktion wartet.' : ' Aktionen warten.') : ''}`); return; }
    if (wach()) return;
    let neuF = 0; const dran = [];
    for (const a of st.akt) {
      if (a.s === 'frist' && a.bis == null) { a.bis = st.uhr + M.einspruchStd * 60; neuF++; }
      if (a.s === 'frist' && st.uhr >= a.bis) a.s = 'bereit';
      if (a.s !== 'bereit' && a.s !== 'fehler') continue;
      if (st.z === 0) continue;
      if (dran.length >= M.maxAktionen) { a.spaeter = 1; continue; }
      dran.push(a);
    }
    if (neuF) log('frist', `${neuF} ${neuF === 1 ? 'Aktion angekündigt' : 'Aktionen angekündigt'}: Einspruch möglich bis ${zeit(st.uhr + M.einspruchStd * 60)} Uhr (${M.einspruchStd} Std.).`);
    if (st.z === 0 && warten()) log('nichts', `Schlägt nur vor: ${warten()} ${warten() === 1 ? 'Aktion' : 'Aktionen'} nicht ausgeführt.`);
    if (st.z === 1 && !dran.length && !neuF) log('nichts', 'Nichts auszuführen. Vorschläge warten auf einen Menschen.');
    if (!dran.length) { if (fr === 'alternd' && st.hinw !== W.lesung) { st.hinw = W.lesung; log('hinweis', FW.alternd[2]); } return; }
    /* Hat die Lesung vor dem Handeln einen Fall getauscht (datenNeu), gilt die alte Aktion nicht mehr: Die neue wartet auf den nächsten Durchgang. */
    vorFrage(() => { for (const a of dran) { if (!st.akt.includes(a) || (a.s !== 'bereit' && a.s !== 'fehler')) continue; ausfuehren(a); if (st.z === 2) break; } });
  }
  /* Direkt vor dem Handeln neu lesen (Anordnung des Chefs, 24.12.2026). Verbunden liest die App wirklich neu (AUTO.fragen) ; `ab` ist der Augenblick der Frage.
     Die Antwort kommt als Versprechen von AUTO.fragen oder über AUTO.lesung. Nicht verbunden ist es die Annahme der Probe: eine Kopie von jetzt, ihr Inhalt bleibt gleich.
     Gehandelt wird nur, wenn WACHE.vorHandeln es erlaubt. Sonst steht er (Art „lesung“) und sagt, was nicht gelesen wurde. Kommt 60 Sekunden lang keine Antwort, hat die App nicht geantwortet. */
  let vorH = null;
  function vorEnde(d) {
    const h = vorH; if (!h) return; clearTimeout(h.t); vorH = null;
    const r = WACHE.vorHandeln(W, d, jetztMs(), { ab: h.ab, vor: vorMs() }); merke(r.w);
    if (r.darf) { melde(''); h.dann(); } else if (st.z !== 2) gestoppt();
    zeigen();
  }
  function vorFrage(dann) {
    if (!UHR.echt) {
      const j = jetztMs(); vorH = { ab: j, dann, t: 0 }; st.kopieNr++; st.kopieProbe = 1; st.zuletzt = st.uhr; st.gleich = 0; st.hinw = null;
      log('kopie', `Probe: Vor dem Handeln neu gelesen. Kopie ${st.kopieNr} von ${zeit(st.uhr)} Uhr.`); return vorEnde({ gelesen: j, fehlt: [], um: j });
    }
    vorH = { ab: Date.now(), dann, t: setTimeout(() => vorEnde(null), 60000) }; log('lesen', 'Vor dem Handeln neu gelesen: Lesung verlangt.'); melde('Er liest neu, bevor er handelt …');
    const da = x => { if (!vorH) return; if (x && typeof x === 'object') lesung(Object.assign({}, x, { antwort: 1 })); if (vorH && x !== undefined) vorEnde(x && typeof x === 'object' ? x : null); };
    try { if (typeof api.fragen !== 'function') return vorEnde(null); Promise.resolve(api.fragen()).then(da, () => da(null)); } catch (x) { da(null); }
  }

  /* ----- Eingriffe eines Menschen bei einer Aktion ----- */
  function ja(k) {
    const a = akt()[k]; if (!a) return; if (a.lohn) return melde('Der Lohn läuft in dieser Probe nicht mit.'); if (a.s !== 'wartetJa') return melde('Ein Ja braucht der Zwilling nur bei „Er fragt dich“. Hier wählst du selbst oder er wartet die Einspruchsfrist ab.');
    const hi = WACHE.hindernis(W, jetztMs(), vorMs()); if (hi) return melde(`Noch kein Ja: ${hi.text} ${UHR.echt ? 'Erst neu lesen.' : 'Erst muss eine neuere Kopie ankommen.'}`);
    a.ja = { wer: ich(), um: st.uhr, fassung: AN.nr, fp: a.nimmt ? wegVon(a).fp : '' }; a.fassung = AN.nr; a.s = 'bereit'; a.grund = `Ja von ${ich()} um ${zeit(st.uhr)} Uhr. Er führt es im nächsten Durchgang aus.`;
    log('mensch', `Ja gegeben: ${a.titel}.`, ich(), a.fall); prot('korrektur', 'Ja gegeben: ' + a.titel, 'gilt nur mit den Annahmen von jetzt', a.fall); melde('');
  }
  function nein(k) {
    const a = akt()[k]; if (!a || a.s === 'getan' || a.s === 'block' || a.s === 'nein' || a.s === 'hand') return; const ein = a.s === 'frist' || a.s === 'bereit';
    a.s = 'nein'; a.ja = null; a.grund = `${ein ? 'Einspruch' : 'Abgelehnt'} von ${ich()} um ${zeit(st.uhr)} Uhr. Der Zwilling führt es nicht aus.`;
    log('mensch', `${ein ? 'Einspruch' : 'Abgelehnt'}: ${a.titel}.`, ich(), a.fall); prot('korrektur', (ein ? 'Einspruch: ' : 'Abgelehnt: ') + a.titel, 'Der Zwilling führt es nicht aus.', a.fall); melde('');
  }
  function selbst(k) {
    const a = akt()[k]; if (!a || a.s === 'getan' || a.s === 'hand') return; if (a.lohn) return melde('Der Lohn läuft in dieser Probe nicht mit.');
    a.s = 'hand'; a.um = zeit(st.uhr); a.ja = null; a.grund = `Von Hand erledigt von ${ich()} um ${zeit(st.uhr)} Uhr.`;
    log('mensch', `Von Hand erledigt: ${a.titel}.`, ich(), a.fall); prot('korrektur', 'Von Hand erledigt: ' + a.titel, 'statt des Autopiloten', a.fall); melde('');
  }
  function stoerung() { st.stoer = st.stoer ? 0 : 1; log('mensch', st.stoer ? 'Probe-Störung eingeschaltet: Ausführungen gelingen nicht.' : 'Probe-Störung ausgeschaltet.', ich()); prot('korrektur', st.stoer ? 'Probe-Störung eingeschaltet' : 'Probe-Störung ausgeschaltet', 'nur in der Probe'); }

  /* ----- Zahlen für die Probe und für die Abnahme ----- */
  const ST = { getan: ['ausgeführt', 'mint'], hand: ['von Hand erledigt', 'mint'], bereit: ['bereit', 'mint'], frist: ['verzögert', 'gelb'], wartetJa: ['wartet auf dein Ja', 'gelb'], vorschlag: ['vorgeschlagen', 'blau'], block: ['blockiert', 'rot'], ueberholt: ['überholt', 'lila'], fehler: ['nicht gelungen', 'rot'], nein: ['abgelehnt', 'soft'] };
  const GRUPPE = { getan: 'getan', hand: 'getan', bereit: 'verz', frist: 'verz', wartetJa: 'verz', fehler: 'verz', ueberholt: 'verz', vorschlag: 'vor', nein: 'vor', block: 'block' };
  function stand() {
    const l = akt(), z = g => l.filter(a => GRUPPE[a.s] === g).length;
    return { z: st.z, wort: ZW[st.z][0], hand: st.hand, selbst: st.selbst, grund: st.grund, wer: st.wer, uhr: zeit(st.uhr), gelesen: gelesenT(), kopie: gelesenT(), kopieNr: st.kopieNr, kopieProbe: !!st.kopieProbe, zuletzt: st.zuletzt == null ? null : zeit(st.zuletzt), lesN: st.lesN, darf: darfSteuern(), reif: reif(), freigaben: freigaben(), alter: alter(), echt: !!UHR.echt, fehlt: W.fehlt.slice(), offen: offene(), vorfaelle: vorfaelle(), spur: W.spur.map(e => ({ ...e })), mensch: steuerer(), frische: frische(), lauf: st.lauf, letzter: st.lauf ? st.letzt : null, naechster: zeit(naechster()), getan: st.getan, fehler: st.fehler, stoer: st.stoer,
      zahl: { getan: z('getan'), selbst: l.filter(a => a.s === 'getan').length, hand: l.filter(a => a.s === 'hand').length, vorgeschlagen: z('vor'), verzoegert: z('verz'), blockiert: z('block') }, aktionen: l.map(a => ({ k: a.k, fall: a.fall, s: a.s, art: a.art, lohn: a.lohn, weg: wegVon(a).k, nimmt: a.nimmt, bindet: a.bindet || '', gedeckelt: !!a.gedeckelt, uebernommen: !!a.ueb, ja: !!a.ja, bis: a.bis == null ? null : zeit(a.bis) })), protokoll: st.log.map(e => ({ nr: e.nr, um: e.z, art: e.art, text: e.text, wer: e.wer })) };
  }

  /* ----- die Tafel ----- */
  const NAV = ['Steuern', 'Aktionen', 'Rechte', 'Protokoll'], kz = (z, t, c) => `<div class="kz" style="--t:${C[c]}"><b>${z}</b><small>${t}</small></div>`, mk = (d, t, i) => `<button class="mini ap-kn" data-do="${d}">${ico(i)}${t}</button>`;
  const LF = { daten: 'blau', lauf: 'blau', getan: 'mint', frist: 'gelb', stop: 'rot', frei: 'mint', mensch: 'lila', lesen: 'lila', kopie: 'lila', fehler: 'rot', ueberholt: 'lila', nichts: 'soft', hinweis: 'gelb' };
  const SPW = { ausgesetzt: 'Unterbrochen', gelesen: 'Neue Daten gelesen', 'gleiche Kopie': 'Neu gelesen, keine neueren Daten', 'nicht gelesen': 'Lesung nicht gekommen', 'unvollständig': 'Antwort unvollständig', freigegeben: 'Von einem Menschen freigegeben', 'Freigabe abgelehnt': 'Freigabe abgelehnt' }, SPF = { ausgesetzt: 'rot', gelesen: 'blau', freigegeben: 'mint', 'Freigabe abgelehnt': 'gelb', 'nicht gelesen': 'gelb', 'unvollständig': 'gelb' };
  const spurW = e => e.was === 'gelesen' && e.probe ? 'Probe: neuere Kopie angekommen' : e.wieder ? 'Wieder gelesen: ' + e.wieder.map(q => `${q.name} (${zeitMs(q.da)} Uhr)`).join(', ') : SPW[e.was] || e.was, spurQ = e => e.wer + (e.lesung == null ? '' : ' · ' + quelleT({ kopie: zeitMs(e.lesung), kopieNr: e.kopieNr, probe: e.probe }));
  const logZ = e => `<div class="log ap-log" style="--t:${C[LF[e.art] || 'soft']}"><time>${e.z.slice(-5)}</time><i class="pkt" style="color:${C[LF[e.art] || 'soft']}"></i><span>${e.text}<br><small>${e.wer}${e.art === 'mensch' || e.art === 'lesen' || e.art === 'frei' ? ' · Eingriff von Hand' : e.art === 'kopie' && /^Probe/.test(e.text) ? ' · Annahme der Probe' : ''}</small></span></div>`;
  /* zuerst die Antwort: was er darf, was er zuletzt wirklich getan hat, und dass ein Mensch immer das letzte Wort hat */
  const apSatz = () => { const m = /^(\d+) Aktionen von (\d+) macht der Zwilling selbst\.?\s*(.*)$/.exec(A.x), n = v => (+v).toLocaleString('de-DE'); return (m ? `<b>${n(m[1])} von ${n(m[2])}</b> Handgriffen der App darf er allein erledigen. ${m[3]}` : A.x.replace(/\b(\d)(\d{3})\b/g, '$1.$2')) + ' ' + A.x28.replace(/hat der Zwilling nichts selbst gemacht/, 'hat er davon keinen selbst gemacht'); };
  function tafel() {
    const l = akt(); abgleich(); const s = stand(), fw = FW[s.frische], zw = ZW[st.z], band = art => { try { return anBand(art); } catch (x) { return ''; } };
    const kopfT = teil(`<div class="split"><button class="mini" data-do="autoZu">${ico('back')}Zurück</button>${chip(zw[0], C[zw[1]])}</div><div style="margin-top:8px">${chip('Autopilot', C.lila)}</div><h2>Was darf der Zwilling allein?</h2><p>${apSatz()}</p>${funktionen('Alles im Autopilot', [...NAV.map((n, i) => ['mauto:' + i, n, st.tab === i, ['gear', 'hand', 'lock', 'doc'][i], '', i === 1 ? l.length : i === 3 ? st.log.length : 0]), ['apLauf', 'Nächster Durchgang', false, 'play'], ...(st.z === 2 || !darfSteuern() ? [] : [['apHand', 'Selbst übernehmen', false, 'user']]), ['apLesen', 'Neu lesen', false, 'undo']])}`);
    const weiter = kn('apLauf', 'Nächster Durchgang · +' + RG.taktMin + ' Min.', 'next', 'haupt'), frei1 = st.z === 2 && reif() && darfSteuern(),
      /* steht er, führt der große Knopf aus dem Halt hinaus: erst neu lesen, dann wieder freigeben. Ein Durchgang führt jetzt nichts aus und steht darunter */
      gross = st.z !== 2 ? weiter : frei1 ? kn('apFrei', 'Wieder freigeben', 'check', 'haupt') : kn('apLesen', 'Neu lesen', 'undo', 'haupt'), steuer = st.z === 2 ? `<div class="paar">${frei1 ? kn('apLesen', 'Neu lesen', 'undo', 'neben') : kn('apFrei', 'Wieder freigeben', '', 'neben', darfSteuern() ? '' : 'disabled')}${kn('apLauf', 'Nur rechnen', 'next', 'neben')}</div>` : `<div class="paar">${kn('apHand', 'Von Hand übernehmen', '', 'neben', darfSteuern() ? '' : 'disabled')}${kn('apLesen', 'Neu lesen', 'undo', 'neben')}</div>`;
    /* Wer die Regeln des Autopiloten nicht lesen darf, dem sagt diese Seite nicht, ob er steht: Sie weiß es nicht. */
    if (ZUA && !st.tab) return kopfT.replace(chip(zw[0], C[zw[1]]), () => chip('nicht freigegeben', C.soft)) + teil(`<h3>Zustand</h3><p class="hinw">${ico('lock')}<span>Ob der Autopilot gerade arbeitet, was er tut und was auf ein Ja wartet, ist für dich nicht freigegeben. Das sehen Geschäftsführung und Administrator.</span></p><p class="hinw">${ico('info')}<span>Lohn: Der Zwilling bereitet vor und fragt. Jeder Ablauf lässt sich einstellen, auch auf automatisch.</span></p>`, 'eng fuell') + `<div class="tun">${kn('mauto:2', 'Seine Rechte ansehen', 'lock')}</div>`;
    if (st.tab === 1) return kopfT + band('neu') + tAkt(l, s) + `<div class="tun">${gross}${steuer}</div>`;
    if (st.tab === 2) return kopfT + band('echt') + STOPPAPP.block() + tRecht() + `<div class="tun">${kn('einstAlle:4', NURLESEN.einstellen() ? 'Stufen ansehen' : 'Stufen einstellen', 'gear')}</div>`;
    if (st.tab === 3) return kopfT + band('neu') + tProt(s) + `<div class="tun">${gross}${steuer}</div>`;
    const p = Math.min(100, Math.round((s.alter == null ? 2 * RG.frischMin : s.alter) / (2 * RG.frischMin) * 100)), wer = st.z === 2 ? (st.hand ? `Übernommen von ${st.wer}` : 'Unterbrochen vom Autopiloten selbst') + ` um ${zeit(st.seit)} Uhr. Wieder freigeben darf ${UHR.echt ? 'nur, wer den Zwilling einstellen darf' : 'das Büro'}${reif() ? '' : `, sobald ${offene().length ? 'alles wieder gelesen ist' : neuDa()}`}.` : `Verantwortlich: Geschäftsführung (Regel für alle Bereiche: ${Z.seite.global[0] == null ? 'Stufe nicht gelesen' : 'Stufe ' + Z.seite.global[0] + ', seit ' + Z.seite.global[1]}). Den Autopiloten leitet: ${PN[ROLLE[M.leitung] || 'el'] || 'Einsatzleitung'}.`;
    const grund = st.z === 2 ? kurzT(st.grund) : st.z === 1 ? `${!DA ? 'Ob der Hauptschalter an ist, ist nicht gelesen' : Z.schalter.meister === 'an' ? 'Der Hauptschalter ist an' + (/\d/.test(Z.uhr.anSeit || '') ? ' (seit ' + uhrT(Z.uhr.anSeit) + ')' : '') : 'Der Hauptschalter ist aus, diese Probe spielt ihn an'}. ${sindAlt()}. Er führt aus, was seine Stufe erlaubt.` : `Umgestellt von ${st.wer} um ${zeit(st.seit)} Uhr. Er rechnet und schlägt vor, führt aber nichts selbst aus.`;
    return kopfT + band('neu') + teil(`<h3>Zustand</h3><div class="ap-z">${ZW.map((q, i) => `<button class="${st.z === i ? 'an' : ''}" style="--t:${C[q[1]]}" data-do="apZ:${i}" ${darfSteuern() ? '' : 'disabled'}>${ico(['idea', 'play', 'pause'][i])}${q[2]}</button>`).join('')}</div><div class="ap-stand" style="--t:${C[zw[1]]}"><b>${zw[2]}${st.z !== 2 ? '' : st.hand ? ': von Hand übernommen' : WARUM[st.selbst] ? ': ' + WARUM[st.selbst] : ''}</b><p>${grund}</p><p class="kleinp">${wer}</p></div>${st.meld ? `<p class="hinw ap-meld">${ico('warn')}<span>${st.meld}</span></p>` : ''}${weiterT()}${STOPPAPP.hinweis()}<p class="hinw ap-mensch">${ico('lock')}<span>${MENSCH}</span></p>`, 'eng')
      + teil(`<div class="split"><h3>Wie alt sind die Daten?</h3>${chip(fw[0], C[fw[1]])}</div><div class="ap-alter" style="--p:${p}%;--t:${C[fw[1]]}"><i></i><b></b><span class="m5">${RG.frischMin} Min.</span></div><div class="ap-uhr"><div><small>${UHR.echt ? 'gelesen um' : `Kopie ${st.kopieNr} von${st.kopieProbe ? ' (Probe)' : ''}`}</small><b id="apKopieUm"><span id="apZeitG">${gelesenT()}</span></b></div><div><small>${UHR.echt && !st.vor ? 'jetzt' : 'Probe-Uhr'}</small><b id="apZeitU">${zeit(st.uhr)}</b></div><div><small>${UHR.echt ? 'Alter' : 'Alter der Kopie'}</small><b id="apAlter"><span id="apZeitA" style="color:${C[fw[1]]}">${alterT()}</span></b></div></div><p class="kleinp" id="apLesT">${UHR.echt ? 'Das Alter zählt ab der letzten wirklichen Lesung der App.' : st.gleich ? `Zuletzt neu gelesen um ${zeit(st.zuletzt)} Uhr: dieselbe Kopie, das Alter bleibt.` : st.kopieNr > 1 ? `Kopie ${st.kopieNr} ist um ${zeit(st.zuletzt)} Uhr angekommen${st.kopieProbe ? ' (Annahme der Probe)' : ''}.` : 'Neu lesen fragt nach dem Stand der Daten. Ist es derselbe Stand, bleibt das Alter. Frisch werden die Daten nur durch einen neueren Stand.'}</p>${offene().length || W.fehlt.length ? `<p class="hinw">${ico('warn')}<span>${kurzT(`Nicht gelesen: ${[...new Set([...W.fehlt, ...offene()])].join(', ')}.`)}</span></p>` : ''}<p class="kleinp">Regel der App: bis ${RG.frischMin} Min. frisch, danach „wird alt“. Kein Alter hält ihn an: Direkt vor jedem Handeln liest er neu. Gelingt diese Lesung nicht, unterbricht er sich und sagt, was nicht gelesen wurde. Jeder Durchgang stellt die Probe-Uhr ${RG.taktMin} Minuten weiter.</p>${UHR.echt ? '' : `<div style="margin-top:10px">${kn('apKopie', 'Probe: Eine neuere Kopie ist angekommen', 'doc', 'neben')}</div><p class="kleinp">Annahme der Probe: Die neue Kopie trägt den Stand der Probe-Uhr (${zeit(st.uhr)} Uhr). In der Probe bleibt ihr Inhalt gleich.</p>`}<div style="margin-top:10px">${kn('apTag', 'Probe-Uhr ' + M.einspruchStd + ' Std. weiter', 'clock', 'neben')}</div><p class="kleinp">So läuft eine Einspruchsfrist ab. Die Daten sind danach alt. Das hält ihn nicht an: Vor dem Handeln liest er neu.</p>`, 'eng')
      + teil(`<h3>Stand nach ${s.lauf ? s.lauf + (s.lauf === 1 ? ' Durchgang' : ' Durchgängen') : 'dem Lesen'}</h3><div class="kz4">${kz(s.zahl.getan, s.zahl.hand ? 'erledigt, davon ' + s.zahl.hand + ' von Hand' : 'ausgeführt', 'mint')}${kz(s.zahl.vorgeschlagen, 'vorgeschlagen', 'blau')}${kz(s.zahl.verzoegert, 'verzögert oder wartet', 'gelb')}${kz(s.zahl.blockiert, 'blockiert', 'rot')}</div>` + (st.log.length ? st.log.slice(-3).reverse().map(logZ).join('') : '') + `<p class="kleinp">In dieser Probe: ${s.letzter ? 'letzter Durchgang um ' + s.letzter + ' Uhr' : 'noch kein Durchgang'}, der nächste um ${s.naechster} Uhr${st.z === 2 ? ' (unterbrochen: Er führt dann nichts aus)' : ''}.</p><p class="kleinp">Echter Betrieb: ${[A.du.l, A.du.n, A.du.t].some(v => /wird gelesen/i.test(String(v || ''))) ? 'wird gerade gelesen.' : `${A.du.l === '' ? 'noch kein Durchgang' : 'letzter Durchgang ' + (A.du.l || 'nicht gelesen')}, ${A.du.n ? 'nächster um ' + A.du.n : A.du.n === '' ? 'der nächste ist nicht geplant' : 'nächster nicht gelesen'}.${A.du.t ? ' ' + String(A.du.t).replace(/\.+$/, '') + '.' : ''} ${A.du.v == null ? 'Echte Vorschläge: nicht gelesen' : zahl(A.du.v, 'echter Vorschlag wartet', 'echte Vorschläge warten')}.`}</p>`, 'eng')
      + teil(`<h3>Störung proben</h3><button class="ap-haken${st.stoer ? ' an' : ''}" data-do="apStoer"><i></i><span>Probe: Die nächsten Ausführungen gelingen nicht</span></button><p class="kleinp">Gelingen zwei Ausführungen nacheinander nicht, unterbricht er sich selbst und wartet auf einen Menschen.</p><p class="hinw">${ico('info')}<span>${ENTW} Es geht keine Nachricht hinaus. Lohn bleibt geschlossen und wird nie gespielt.</span></p>`, 'eng fuell')
      + `<div class="tun">${gross}${steuer}</div>`;
  }
  /* Unterbrochen: was noch fehlt, bis er weiterläuft (neuere Kopie, dann Freigabe). Danach: die Spur der letzten Freigabe. */
  function weiterT() {
    const gut = reif(), h = WACHE.hindernis(W, jetztMs(), vorMs()), f = freigaben().pop(), zeile = (ok, t, x) => `<div class="ap-bed" data-ok="${ok ? 1 : 0}" style="--t:${ok ? C.mint : C.rot}"><i>${ico(ok ? 'check' : 'close')}</i><span><b>${t}</b><small>${x}</small></span></div>`;
    const spur = f ? `<div class="ap-spur" id="apSpur"><b>Letzte Freigabe</b><span>${f.wer} · ${f.um} Uhr${probeT(f)}</span><small>Grundlage: ${quelleT(f)}, damals ${f.alter == null ? 'Alter nicht bekannt' : f.alter + ' Min. alt'}${f.nach ? ' · nach: ' + (WARUM[f.nach] || (f.nach === 'hand' ? 'von Hand übernommen' : f.nach)) : ''}</small></div>` : '';
    if (st.z !== 2) return spur;
    const luecke = !!h && h.art === 'luecke', was = gut ? 'Die Daten tragen eine Entscheidung' : st.selbst === 'lesung' ? 'Eine neue, ganze Lesung' : UHR.echt ? 'Eine jüngere Lesung' : 'Eine neuere Kopie', da = W.quellen.filter(q => q.da != null), weg = W.quellen.filter(q => q.da == null), wieder = da.slice(0, 3).map(q => `${q.name} (${zeitMs(q.da)} Uhr)`).join(', ') + (da.length > 3 ? ` und ${da.length - 3} weitere` : '');
    /* Fehlt eine Quelle, steht sie hier mit Namen, bis die App sie als gelesen meldet. Viele auf einmal: eine Zeile. */
    const quellen = !luecke ? '' : (da.length ? zeile(true, 'Wieder gelesen', wieder) : '') + (weg.length <= 3 ? weg.map(q => zeile(false, q.name, `Nicht gelesen seit ${zeitMs(q.seit)} Uhr. Zählt erst, wenn die App es wieder als gelesen meldet.`)).join('') : zeile(false, weg.length + ' Quellen fehlen', `${weg.slice(0, 3).map(q => q.name).join(', ')} und ${weg.length - 3} weitere. Zählt erst, wenn die App sie wieder als gelesen meldet.`));
    return `<div class="ap-weiter" id="apWeiter"><b>Was noch fehlt, bis er weiterläuft</b>${luecke ? quellen : zeile(gut, was, gut ? `${kopieT()}, ${alterT()} alt${wieder ? '. Wieder gelesen: ' + wieder : ''}` : `${kopieT()}: ${alter() == null ? 'Alter nicht bekannt' : 'ist ' + alterT() + ' alt'}. ${UHR.echt ? 'Es zählt nur eine wirklich jüngere Lesung.' : 'Neu lesen ändert das nicht.'}`)}${zeile(false, 'Freigabe durch eine berechtigte Person', darfSteuern() ? (gut ? `Du darfst freigeben. Die Freigabe steht dann im Protokoll: wer, wann, welche ${UHR.echt ? 'Lesung' : 'Kopie'}.` : `Erst möglich, wenn ${luecke ? 'alles wieder gelesen ist' : neuDa()}.`) : UHR.echt ? DARFNICHT() : `Dein Profil (${ich()}) darf nicht freigeben. Das Büro darf es.`)}</div>` + spur;
  }
  function tAkt(l, s) {
    const F = [['', 'Alle', l.length], ['getan', s.zahl.hand ? 'erledigt' : 'ausgeführt', s.zahl.getan], ['vor', 'vorgeschlagen', s.zahl.vorgeschlagen], ['verz', 'verzögert', s.zahl.verzoegert], ['block', 'blockiert', s.zahl.blockiert]], zeige = l.filter(a => !st.filter || GRUPPE[a.s] === st.filter), ue = l.filter(a => a.s === 'ueberholt').length, AU = Z.auftraege, e = AU.einspruch[0];
    const karte = a => { const q = a.nimmt && a.s === 'getan' ? [a.ueb ? 'Anfrage geschickt' : 'Wahl vermerkt', 'gelb'] : ST[a.s], kn2 = [], w = a.lohn ? { k: -1, n: 0, text: '', erf: '', rechnet: false } : wegVon(a), N = nehmen(), lebt = a.ueb && N && AN.genommen.includes(a.ueb) ? a.ueb.wort() : '';
      if (a.s === 'vorschlag') kn2.push(...(w.n || w.rechnet ? [mk('gedFall:' + a.fall, 'Vorschläge ansehen', 'sim')] : []), mk('apNein:' + a.k, 'Ablehnen', 'close'));
      if (a.ueb && N && AN.genommen.includes(a.ueb)) kn2.push(mk('nehmenZeig:' + AN.genommen.indexOf(a.ueb), 'Stand ansehen', 'next'));
      if (a.s === 'wartetJa') kn2.push(mk('apJa:' + a.k, 'Ja', 'check'), mk('apNein:' + a.k, 'Nein', 'close'));
      if (a.s === 'frist' || a.s === 'bereit' || a.s === 'fehler') kn2.push(mk('apNein:' + a.k, 'Einspruch', 'close'));
      if (a.s === 'ueberholt') kn2.push(mk('apNeu:' + a.k, 'Neu rechnen', 'undo'));
      if (!a.lohn && !['getan', 'hand', 'nein'].includes(a.s)) kn2.push(mk('apSelbst:' + a.k, 'Selbst erledigen', 'hand'));
      const was = a.s === 'getan' ? `${a.nimmt ? (a.ueb ? 'Anfrage geschickt' : 'Wahl vermerkt') : 'Ausgeführt'} um ${a.um} Uhr. ${a.grund}` : a.s === 'frist' ? (a.bis == null ? `Er kündigt es im nächsten Durchgang an. Danach kannst du ${M.einspruchStd} Std. lang widersprechen.` : `Einspruch möglich bis ${zeit(a.bis)} Uhr (${M.einspruchStd} Std.). Danach führt er aus.`) : a.s === 'bereit' ? (a.grund || (st.z === 0 ? 'Bereit. Der Autopilot schlägt gerade nur vor.' : st.z === 2 ? 'Bereit. Der Autopilot ist unterbrochen: nichts wird ausgeführt.' : 'Er führt es im nächsten Durchgang aus.')) : a.s === 'wartetJa' ? 'Er führt aus, sobald du Ja sagst.' : a.s === 'vorschlag' ? (a.grund && /^(Kein Vorschlag|Die Zusage|Die Übernahme)/.test(a.grund) ? a.grund + ' ' : '') + (w.n ? 'Er zeigt die Vorschläge. Du wählst.' : w.rechnet ? 'Die Vorschläge werden gerechnet …' : 'Er meldet es. Du handelst.') : a.grund;
      const f0 = FALL.find(f => f.id === a.fall), worum = f0 && (' ' + (f0.p || '') + ' ').includes(` ${S.profil} `) && f0.karte ? `<small class="ap-um">${f0.karte[0]}${f0.st ? ` · ${std(f0.st)}` : ''}${f0.bis ? ` · bis ${f0.bis}` : ''}</small>` : '';
      return `<details class="wahl ap-a" data-dt="ap${a.k}" ${a.s === 'wartetJa' || String(S.dt || '').split(',').includes('ap' + a.k) ? 'open' : ''} data-fall="${a.fall}" data-k="${a.k}" style="--t:${C[q[1]]}"><summary><b>${a.titel}</b>${worum}${chip(q[0], C[q[1]])}${a.s === 'frist' && a.bis != null ? `<small>Einspruch möglich bis ${zeit(a.bis)} Uhr</small>` : ''}${ico('next')}</summary><div><p>${was}</p><p class="kleinp">Darf: ${a.stufeT}. ${/[.]$/.test(a.quelle) ? a.quelle : a.quelle + '.'}</p><p class="kleinp">Verantwortlich: ${a.wer}${a.vertr ? ' · Vertretung: ' + a.vertr : ''}${a.frist ? ' · Frist: ' + a.frist : ''}</p>${!a.lohn && (a.nimmt || a.s === 'vorschlag') && !['getan', 'hand', 'nein', 'block'].includes(a.s) ? (w.k >= 0 ? `<p class="kleinp">${a.s === 'vorschlag' ? 'Er empfiehlt' : 'Danach übernimmt er in der Probe'}: ${w.text}${w.erf ? ' · Erfahrung: ' + w.erf : ''}</p>` : w.rechnet ? '<p class="kleinp">Die Vorschläge werden mit den Annahmen dieser Probe neu gerechnet …</p>' : a.nimmt && a.s !== 'vorschlag' ? `<p class="kleinp">Im Moment gibt es dafür keinen gerechneten Vorschlag${w.sackgasse ? ': ' + w.sackgasse.replace(/[.!?…]+$/, '') : ''}. Bleibt es so, entscheidet ein Mensch.</p>` : '') : ''}${a.s === 'getan' && a.wegT ? `<p class="kleinp">In der Probe übernommen: ${a.wegT}. ${lebt ? lebt[0].toUpperCase() + lebt.slice(1) + '.' : 'Die Wahl steht im Protokoll der Probe.'}</p>` : ''}${a.bindet && !a.lohn ? `<p class="kleinp ap-bind">${ico('lock')}Betrifft ${a.bindet}: ${a.nimmt ? 'Er schickt nur die Anfrage. Gebunden ist erst mit der Antwort eines Menschen.' : a.gewollt ? 'Für diesen Ablauf ist eine eigene Stufe eingestellt.' : 'Standard ist fragen.'}</p>` : ''}<div class="ap-kz"><button class="mini" data-do="fallId:${a.fall}">${ico('arrow')}${a.fallN}</button>${kn2.join('')}</div></div></details>`; };
    return teil(`<h3>Was er mit den Fällen von heute vorhat</h3><p class="kleinp">Jede Zeile sagt: was, wie weit er gehen darf, warum, wer verantwortlich ist und bis wann du widersprechen kannst.</p>${auswahl('Zeigen', F.map(q => ['apF:' + q[0], q[1] + ' · ' + q[2], st.filter === q[0]]), 'wApF')}${ue ? `<p class="hinw ap-meld">${ico('warn')}<span>${ue} ${ue === 1 ? 'Aktion ist' : 'Aktionen sind'} überholt: Die Annahmen haben sich geändert. Nichts davon wird ausgeführt.</span></p><div style="margin-top:8px">${kn('apNeu', 'Alle neu rechnen', 'undo', 'neben')}</div>` : ''}${st.meld ? `<p class="hinw ap-meld">${ico('warn')}<span>${st.meld}</span></p>` : ''}` + (zeige.length ? zeige.map(karte).join('') : '<p class="kleinp">Keine Aktion in dieser Gruppe.</p>'), 'eng')
      + (!DA ? NG('Echte Aufträge') : teil(`<h3>Echte Aufträge${AU.von && AU.bis && AU.von.slice(0, 10) === AU.bis.slice(0, 10) ? ' vom ' + AU.bis.slice(0, 10) : ''} (${AU.n})</h3><div class="kz4">${kz(AU.status.vorschlag || 0, 'vorgeschlagen: du wählst', 'blau')}${kz(AU.status.wartet_ja || 0, 'warten auf dein Ja', 'gelb')}${kz(AU.status.einspruch_frist || 0, 'in der Einspruchsfrist', 'gelb')}${AU.status.einspruch_vorbei ? kz(AU.status.einspruch_vorbei, 'Frist vorbei, noch nicht ausgeführt', 'rot') : ''}${kz(AU.ausgefuehrt, 'ausgeführt', 'soft')}</div>` + (e ? `<div class="wahl ap-a" style="--t:${C.gelb}"><div class="split"><b>${e[0]}</b>${chip('verzögert', C.gelb)}</div><p>Einspruch möglich bis ${e[4]} Uhr. Danach führt der Zwilling aus.</p><p class="kleinp">Stufe ${e[2]}: ${stufe5(e[2])}. Angekündigt am ${e[3]} Uhr.</p></div>` : '') + (AU.vorbei || []).map(q => `<div class="wahl" style="--t:${C.rot}"><div class="split"><b>${q[0]}</b>${chip('Frist vorbei', C.rot)}</div><p>Einspruch war möglich bis ${q[4]} Uhr. Der Zwilling hat noch nicht ausgeführt.</p></div>`).join('') + A.du.li.map(q => `<div class="wahl"><div class="split"><b>${q[0]}</b><strong>${q[1]}</strong></div><p>Braucht ${q[2]} · Stufe ${q[3]} · zuletzt ${q[4]}</p></div>`).join('') + `<p class="kleinp">${AU.n ? `Angelegt ${AU.von} bis ${AU.bis} Uhr. ` : ''}${AU.entschieden} entschieden, ${AU.rueck} zurückgenommen, ${AU.jaUngueltig} Ja ungültig geworden.</p>`, 'eng fuell'));
  }
  function tRecht() {
    const mx = Math.max(...A.st.map(q => q[3])), SCH = Z.schalter, B28 = Z.bereich28;
    return teil('<h3>Die Stufen</h3>' + A.st.map(q => `<div class="balken hoch" style="--p:${Math.max(2, Math.round(q[3] / mx * 100))}%;--t:${C.lila}"><span>${q[0]} · ${q[1]}</span><i></i><span>${q[3].toLocaleString('de-DE')}</span></div>`).join('') + `<p class="kleinp">Vertrag der Bereiche: bis Stufe ${RG.vorschlag} schlägt er vor, bei Stufe ${RG.nachJa} wartet er auf dein Ja, ab Stufe ${RG.allein} macht er es allein und du kannst ${RG.einspruchStd} Std. lang widersprechen.</p>`, 'eng')
      + teil('<h3>Nach Bereich</h3>' + A.be.map(q => { const aus = SCH.bereich[q[0]] === 'aus', b = B28[q[0]] || []; return `<div class="wahl"><div class="split"><b>${q[1]}</b><strong${aus ? ` style="color:${C.rot}"` : ''}>${aus ? 'Schalter aus' : q[6] + ' von ' + q[2]}</strong></div><p>${aus ? `Der Schalter dieses Bereichs ist aus: Hier führt der Zwilling nichts selbst aus. ${q[6]} von ${q[2]} Aktionen stünden auf „selbst“.` : `macht er selbst · höchstens Stufe ${q[5]}${q[7] ? ` · ${q[7]} meldet oder fragt er` : ''}`}${q[8] ? ` · Lohn: fragt zuerst (${q[8]})` : ''}</p><p class="kleinp">28 Tage: ${B28 && !B28[q[0]] ? 'nichts ausgeführt' : b[0] == null && b[1] == null && b[2] == null ? 'nicht gelesen' : `${b[0] == null ? 'nicht gelesen' : b[0]} ausgeführt, ${b[1] == null ? 'nicht gelesen' : b[1]} korrigiert, ${b[2] == null ? 'nicht gelesen' : b[2]} Fehler${b[3] ? ', ' + b[3] + ' Versuche' : ''}`}.</p></div>`; }).join(''), 'eng')
      + (!DA ? NG('Schalter und Grenzen') : teil(`<h3>Schalter und Grenzen</h3>` + [['Hauptschalter', SCH.meister === 'an' ? (/\d/.test(Z.uhr.anSeit || '') ? 'an, seit: ' + uhrT(Z.uhr.anSeit) : /nicht gelesen/.test(Z.uhr.anSeit || 'nicht gelesen') ? 'an · seit wann, ist nicht gelesen' : 'an · seit wann, ist nicht eingetragen') : 'aus', SCH.meister === 'an'], ['Betrieb', M.testmodus ? 'Testmodus' : 'echter Betrieb, kein Testmodus', !M.testmodus], ['Höchste Stufe je Schritt', M.stufeMax + ' · ' + NETZ[M.stufeMax], 1], ['Einspruchsfrist', M.einspruchStd + ' Std.', 1], ['Aktionen je Durchgang', 'höchstens ' + M.maxAktionen, 1], ['Meldungen je Durchgang', 'höchstens ' + M.maxGlocken + ', je Person und Tag ' + M.maxGlockenTag, 1], ['Projekte', SCH.projekteDeckel === 'an' ? 'höchstens Stufe 2: Der Zwilling legt nur einen Entwurf vor' : 'ohne eigene Obergrenze', 1], ['Stufe 5', SCH.stufe5 === 'an' ? 'verfügbar' : 'nicht verfügbar', 1]].map(q => `<div class="ap-s"><span>${q[0]}</span><b style="color:${q[2] ? C.ink : C.rot}">${q[1]}</b></div>`).join('') + `<p class="kleinp">Diese Grenzen gelten seit ${M.seit}. Vorher wurden sie ${M.aenderungen} Mal geändert.</p>`, 'eng'))
      + teil('<h3>Diese Regeln gelten</h3>' + A.re.map(q => `<p class="kleinp">${q[0]}: Stufe ${q[1]}, ${q[2]} (seit ${q[3]})</p>`).join('') + `<p class="kleinp">${A.lohn}</p><p class="kleinp">Kein Alter der Daten hält den Autopiloten an. Direkt vor jedem Handeln liest er neu. Gelingt diese Lesung nicht, unterbricht er sich und sagt, was nicht gelesen wurde. Er läuft erst weiter, wenn wieder ganz gelesen ist und eine berechtigte Person ihn freigibt. Fehlt eine Quelle, bleibt er stehen, bis die App sie wieder als gelesen meldet: Ein Ja gilt nur, solange sich die Annahmen nicht ändern.</p><p class="kleinp ap-mensch2">${MENSCH}</p>`, 'eng fuell');
  }
  function tProt(s) {
    const VF = vorfaelle(), vfZ = (n, x) => `<dt>${n}</dt><dd>${x}</dd>`, vfN = v => { const n = v.beleg.length, da = v.quellen.filter(q => q.da), letzte = da.map(q => q.da).sort((a, b) => (a.slice(6, 10) + a.slice(3, 5) + a.slice(0, 2) + a.slice(12)).localeCompare(b.slice(6, 10) + b.slice(3, 5) + b.slice(0, 2) + b.slice(12))).pop(); return n <= 4 ? v.beleg.join('<br>') : `${da.length} von ${n} Quellen wieder gelesen${letzte ? `, zuletzt am ${letzte} Uhr` : ''}<details class="ap-vfl"><summary>Alle ${n} Quellen</summary>${v.beleg.join('<br>')}</details>`; }, vfK = v => `<div class="ap-vf" data-offen="${v.offen ? 1 : 0}" data-art="${v.art}" style="--t:${v.offen ? C.rot : C.mint}"><div class="split"><b>${WARUM[v.art] || (v.art === 'hand' ? 'Von Hand angehalten' : 'Unterbrochen')}</b>${chip(v.offen ? 'noch unterbrochen' : 'wieder freigegeben', v.offen ? C.rot : C.mint)}</div><dl>${vfZ('Grund', kurzT(v.grund))}${vfZ('Seit', v.seit + ' Uhr')}${v.beleg.length ? vfZ('Nachweis', vfN(v)) : ''}${vfZ('Freigabe', v.offen ? 'steht noch aus' : `${v.wer}, ${v.um} Uhr`)}</dl>${v.probeUhr ? `<small>Das sind echte Uhrzeiten. Die Probe-Uhr ${v.offen ? 'steht' : 'stand'} auf ${v.probeUhr} Uhr.</small>` : ''}</div>`;
    const FR = freigaben().reverse(), z = a => st.log.filter(e => a.includes(e.art)).length, U = Z.uhr, sp = Z.spur[0], R0 = Z.regler, sum = k => !DA ? 'nicht gelesen' : Object.values(Z.bereich28).reduce((x, b) => x + (b[k] || 0), 0);
    return (VF.length ? teil(`<h3>Warum er stand, und was ihn weiterlaufen ließ</h3>${VF.slice(0, 5).map(vfK).join('')}${VF.length > 5 ? `<p class="kleinp">Die letzten 5 von ${VF.length} Unterbrechungen.</p>` : ''}`, 'eng') : '') + teil(`<h3>Protokoll dieser Probe</h3><div class="kz4">${kz(s.lauf, s.lauf === 1 ? 'Durchgang' : 'Durchgänge', 'blau')}${kz(z(['getan']), 'ausgeführt', 'mint')}${kz(z(['stop']), z(['stop']) === 1 ? 'Unterbrechung' : 'Unterbrechungen', 'rot')}${kz(z(['mensch', 'lesen', 'frei']), 'Eingriffe von Hand', 'lila')}</div>` + (st.log.length ? st.log.slice().reverse().map(logZ).join('') : '<p class="kleinp">Noch leer. Starte einen Durchgang: Jede Aktion und jeder Eingriff von Hand steht dann hier.</p>') + `<p class="kleinp">Jeder Eingriff von Hand steht auch im Protokoll der Probe (${PROT.l.filter(e => e.art === 'korrektur').length}). ${ENTW}</p>` + (FR.length ? `<h3 class="grp">Freigaben: wer, wann, welche ${UHR.echt ? 'Lesung' : 'Kopie'}</h3>${FR.map(f => `<div class="log ap-log ap-frei" style="--t:${C.mint}"><time>${f.um.slice(-5)}</time><i class="pkt" style="color:${C.mint}"></i><span>${f.wer} hat freigegeben.<br><small>${quelleT(f)}, ${f.alter == null ? 'Alter nicht bekannt' : f.alter + ' Min. alt'}${probeT(f)}${f.nach ? ' · nach: ' + (WARUM[f.nach] || (f.nach === 'hand' ? 'von Hand übernommen' : f.nach)) : ''}</small></span></div>`).join('')}` : ''), 'eng')
      + (W.spur.length ? teil(`<h3>Unterbrochen und freigegeben</h3>` + W.spur.slice(-20).reverse().map(e => `<div class="log ap-log" style="--t:${C[SPF[e.was] || 'soft']}"><time>${zeitMs(e.um).slice(-5)}</time><i class="pkt" style="color:${C[SPF[e.was] || 'soft']}"></i><span>${spurW(e)}${e.mal > 1 ? ` (${e.mal} Mal)` : ''}${e.grund ? ': ' + e.grund : ''}<br><small>${spurQ(e)}${e.was === 'ausgesetzt' && e.alter != null ? ', ' + e.alter + ' Min. alt' : ''}</small></span></div>`).join('') + `<p class="kleinp">${UHR.echt ? 'Diese Spur bleibt, solange dieses Fenster offen ist, auch wenn du die Seite neu lädst.' : 'Diese Spur gilt für diese Probe.'}</p>`, 'eng') : '')
      + teil(`<h3>Echter Verlauf, 28 Tage</h3><div class="kz4">${kz(sum(0), 'ausgeführt', 'soft')}${kz(sum(1), 'von Menschen korrigiert', 'soft')}${kz(sum(2), 'Fehler', 'soft')}${kz(sum(3), 'Versuche', 'blau')}</div><p>${A.x28}</p>${sp ? `<p class="kleinp">${sp[0]} Uhr: ${sp[2]} ${sp[2] === 1 ? 'Glocke' : 'Glocken'} an eine Vertretung (Bereich Kommunikation).</p>` : ''}<p class="kleinp">Uhr des Autopiloten: an seit: ${uhrT(U.anSeit)}, letzter Lauf: ${uhrT(U.letzterLauf)}.${DA && /\d/.test(U.letzterLauf) ? ` Dabei nachgezogen: ${U.zaehler.nachgezogen}, Glocken erloschen: ${U.zaehler.glocken_erloschen}, nicht mehr verfolgt: ${U.zaehler.nicht_mehr_verfolgt}.` : ''}</p><p class="kleinp">Korrektur der Stufen: ${!DA ? 'nicht gelesen' : !R0.n ? 'keine' : R0.n + ', zuletzt am ' + R0.tag + (R0.voreinstellung === R0.n ? ', über die Voreinstellung' : '')}.</p>`, 'eng fuell');
  }
  AN.hoerer.push(() => { const v = st.akt && st.akt.some(a => ['bereit', 'frist', 'fehler'].includes(a.s) && a.fassung !== AN.nr); annahmen(); if (v && S.auto) setTimeout(() => { if (S.auto) tafelR(); }, 0); });
  const satz = () => { const s = stand(); return `${ZW[st.z][2]}${st.z !== 2 ? '' : st.hand ? ', von Hand übernommen' : WARUM[st.selbst] ? ': ' + WARUM[st.selbst] : ''}. ${sindAlt()}. In dieser Probe: ${s.zahl.selbst} selbst ausgeführt, ${s.zahl.hand} von Hand erledigt, ${s.zahl.vorgeschlagen} vorgeschlagen, ${s.zahl.verzoegert} verzögert, ${s.zahl.blockiert} blockiert.`; };
  const api = { verdeckt: ZUA, st, stand, satz, abgleich, tafel, lauf, hand, frei, lesen, zustand, ja, nein, selbst, neuRechnen, stoerung, sprung, frische, alter, zeit, akt, rechteNeu, regel: RG, lesung, vorfaelle, mensch: menschIst, datenNeu, fragen: null, leser: null, kopieNeu, freigaben, verbunden: () => !!UHR.echt, MENSCH, bindung, deckel };
  return api;
})();
window.AUTO = AUTO;
{
  const neu = f => (...a) => { f(...a); tafelR(); };
  ACT.apT = neu(n => { AUTO.st.tab = n; AUTO.st.meld = ''; $('seite').scrollTop = 0; }); ACT.apF = neu((n, v) => { AUTO.st.filter = v || ''; });
  ACT.apLauf = neu(() => AUTO.lauf()); ACT.apLesen = neu(() => AUTO.lesen()); ACT.apKopie = neu(() => AUTO.kopieNeu()); ACT.apHand = neu(() => AUTO.hand()); ACT.apFrei = neu(() => AUTO.frei()); ACT.apZ = neu(n => AUTO.zustand(n)); ACT.apStoer = neu(() => AUTO.stoerung()); ACT.apTag = neu(() => AUTO.sprung());
  ACT.apJa = neu(n => AUTO.ja(n)); ACT.apNein = neu(n => AUTO.nein(n)); ACT.apSelbst = neu(n => AUTO.selbst(n)); ACT.apNeu = neu((n, v) => AUTO.neuRechnen(v === undefined || v === '' ? null : n));
  ACT.mauto = n => { TAFEL_Z = 1; try { modus(0); } finally { TAFEL_Z = 0; } /* die Tafel von „Jetzt“ sähe niemand */ S.auto = 1; if (n >= 0) AUTO.st.tab = n; tafelR(true); };
  MSATZ.selbst = () => AUTO.satz();
  LEGX.push(({ pk }) => `<h3 class="grp">Autopilot</h3><div class="lg">${pk(C.mint, 'Führt aus', 'Der Zwilling macht, was seine Stufe erlaubt.')}${pk(C.blau, 'Schlägt vor', 'Er zeigt Vorschläge. Ein Mensch wählt.')}${pk(C.gelb, 'Verzögert', 'Die Einspruchsfrist läuft, oder er wartet auf ein Ja.')}${pk(C.rot, 'Unterbrochen oder blockiert', 'Daten älter als 60 Minuten oder unvollständig, Fehler wiederholt, von Hand übernommen oder Lohn. Dieselben Daten noch einmal zu lesen, macht sie nicht jünger.')}${AUTO.verbunden() ? '' : pk(C.lila, 'Probe: neuere Kopie', 'Annahme: Eine neuere Kopie ist angekommen. Danach gibt eine berechtigte Person wieder frei.')}${pk(C.soft, 'Abfahrt und Bindung', 'Standard: Der Autopilot fragt zuerst. Je Ablauf einstellbar, auch auf automatisch.')}${pk(C.lila, 'Überholt', 'Die Annahmen haben sich geändert: nicht ausgeführt, neu rechnen.')}</div>`);
}
/* „Prüfen“ meldet sich an, sobald die Liste da ist (sie wird weiter hinten geladen). */
(function autoAn() {
  try {
    PRUEF.push(['Autopilot', [['Steuern: schlägt vor, führt aus, unterbrochen, mit Grund und Verantwortlichem', go(() => act('mauto:0'))], ['Aktionen: ausgeführt, vorgeschlagen, verzögert, blockiert, mit Einspruch', go(() => act('mauto:1'))], ['Rechte: Stufen, Bereiche, Schalter und Grenzen', go(() => act('mauto:2'))], ['Protokoll: jede Aktion und jeder Eingriff von Hand', go(() => act('mauto:3'))]]]);
  } catch (e) { if ((autoAn.n = (autoAn.n || 0) + 1) < 600) setTimeout(autoAn, 5); else console.error('Autopilot: Anmeldung bei „Prüfen“ gescheitert', e); }
})();
