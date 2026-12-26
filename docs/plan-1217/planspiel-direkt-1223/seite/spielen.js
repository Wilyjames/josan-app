/* ---------- DURCHSPIELEN: ein Signal oder einen Handgriff wählen und sehen, was er bewirkt (C2-SIM-FREI, 23.12.2026) ----------
   Punkte 6.3 und 6.5 der Abnahme. Steht in „Was wäre wenn?“ (was-waere.js): Kachel „Signal kommt“ oder „Handgriff“, dann eine Zeile. Zwei Klicks bis zum Ergebnis:
   Schicht, Person oder Fahrzeug sind vorgewählt (das Nächste im Plan) und lassen sich ändern.
   Was ein Signal wegnimmt, sagt die Tabelle der App (signal-wirkung.js). Beim Handgriff sagt es kein Feld der App: Es wird aus seinem Namen hergeleitet, und das steht da.
   Gerechnet wird mit demselben Kern wie überall (WW.lese), immer gegen heute und ohne die Annahmen. Geschrieben und angenommen wird nichts, bis jemand „Als Annahme dazunehmen“ drückt. */
const SPIEL = (() => {
  const L = x => (Array.isArray(x) ? x : []), rein = t => String(t == null ? '' : t).replace(/&amp;/g, '&').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), roh = t => String(t || '').replace(/&amp;/g, '&'), klar = t => rein(t).replace(/ — /g, ': ').replace(/^[^\p{L}\p{N}„]+/u, '');
  const um = t => String(t).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss'), K = () => NAECHSTE.kern(), st = { k: '', such: '', auf: 40, p: '', f: '', sid: '', was: '' };
  /* ---------- Wirkungen: jede Art einmal. w = was man dafür wählt ; hilft = der Handgriff verhindert den Ausfall, sonst löst er ihn aus ---------- */
  const ARTW = {
    person: { n: 'Eine Person fällt aus', w: 'p' }, einmal: { n: 'Eine Person fehlt in einer Schicht', w: 'sp' }, nachweis: { n: 'Ein Nachweis gilt nicht mehr', w: 'p' }, schein: { n: 'Ein Führerschein gilt nicht mehr', w: 'p' },
    fz: { n: 'Ein Fahrzeug fällt aus', w: 'f' }, tuev: { n: 'Ein Fahrzeug fällt aus', w: 'f' }, zusage: { n: 'Zusagen fehlen', w: 's' }, einteil: { n: 'Ein Platz ist nicht besetzt', w: 's' },
    haengt: { n: 'Eine Schicht hängt', w: 's' }, weg: { n: 'Eine Schicht fällt weg', w: 's' }, ln: { n: 'Leistungsnachweis und Rechnung', w: 's' }, nichts: { n: 'Kostet keine Schicht', w: '' },
  };
  const BED = { fahrzeug: 'ein Fahrzeug da ist', fahrt: 'die Mitfahrt geklärt ist', unterkunft: 'das Bett geklärt ist', einweisung: 'die Einweisung gemacht ist', material: 'das Material da ist', plan: 'das Team die Änderung bestätigt hat' };
  /** Zeile der App-Tabelle → unsere Art und Bedingung */
  const ausApp = (art, glied, bed) => (!art ? ['nichts'] : art === 'krank' || art === 'ausfall' ? ['person'] : art === 'panne' ? ['fz'] : art === 'tuev_ab' ? ['tuev'] : art === 'fuehrerschein_ab' ? ['schein'] : art === 'nachweis_ab' ? ['nachweis'] : art === 'unterkunft_weg' ? ['haengt', 'unterkunft'] : art === 'material_fehlt' ? ['haengt', 'material'] : art === 'plan_aenderung' ? ['haengt', 'plan'] : art === 'ln_abgelehnt' || glied >= 5 ? ['ln'] : glied === 2 ? ['einteil'] : glied === 3 ? ['zusage'] : ['haengt', bed || '']);
  /* Handgriffe: [Muster im Namen, Art, hilft, Bedingung, nur in diesen Gebäuden]. Die erste Zeile, die passt, gilt. */
  const HAND = [
    [/vorschuss|tankbeleg|kraftstoff|tankung|lohn|gespräch|csv|pdf|drucken|\bmiete|miet|zahlung|kaution|push|passwort|zugang|konto|kosten|versicherung|bußgeld|lohnabzug|wiederherstellen$|archivieren$|\bqr|vorlage|nicht stören|bericht schreiben|fiche|absender|anspruch|\bpsa\b|protokoll|formular|toleranz|verwaist|medizinisch|rückmeldung zu|artikel anlegen|noch draußen|entkoppeln|au nachreichen|au-bescheinigung|au eingegangen|unfallanzeige|ln-modus/i, 'nichts'],
    [/panne: erledigt|neues tüv|reparatur freigeben|panne gemeldet/i, 'fz', 1], [/panne|tüv|schaden oder unfall|fahrzeug löschen|fahrzeug-problem/i, 'fz', 0], [/führerschein/i, 'schein', 1],
    [/(kann nicht|doch nicht) mitfahren|mitfahrt absagen|fahrt löschen|fahrgemeinschaft beenden/i, 'haengt', 0, 'fahrt'], [/fahrgemeinschaft|mitfahr|mitfahrt|fahrer|treffpunkt|^fahrt /i, 'haengt', 1, 'fahrt'],
    [/fahrzeug.*(zuordn|benötigt|anfrag|bedarf)|anfrage: zuordnen|mit auto setzen/i, 'haengt', 1, 'fahrzeug'],
    [/schicht löschen|baustelle.*(löschen|storniert|entfallen)|baustelle entfallen|tag deaktivieren|schicht-status setzen|„nicht durchgeführt“/i, 'weg', 0],
    [/ablehnen.*schicht bleibt|absage zurück/i, 'einmal', 1], [/krank|abwesen|urlaub|\bau\b|arbeitsunfall|austritt|einsatz-freigabe zurück/i, 'person', 0],
    [/tausch/i, 'einmal', 0], [/\bkann nicht\b|absage einer schicht|schicht ablehnen|aus schicht entfernen|einsatzplanung entfernen|aus der schicht|mitarbeiter entfernt/i, 'einmal', 0],
    [/kandidat einplanen|freie person|ersatz|ersetzen|mitarbeiter einplanen|vorschlag übernehmen \/ alle|tages-vorschlag|schicht vorschlagen|optimierungs-vorschlag übernehmen|zwilling starten|soll festlegen/i, 'einteil', 1, '', 'einsatzleitung wochenplan signale baustelle'],
    [/schicht bestätigen|woche bestätigen|wochenplan bestätigen|erinnern|unsicher|rückmeldung|plan senden|check-in|vor ort|anwesen|neue schicht|schicht geändert|zuweisung|präsenz|status: unterwegs/i, 'zusage', 1, '', 'einsatzleitung wochenplan signale baustelle mitarbeiter sakra antraege'],
    [/uhrzeit \/ ort/i, 'haengt', 0, 'plan'], [/(leistungsnachweis|\bln|unterschrift) entfernen|ist-zeiten ablehnen/i, 'ln', 0], [/leistungsnachweis|\bln\b|lnw|ist-zeit|unterschrift|unterschreib|unterschrieben|rechnung zuordnen|\bre setzen|durchgeführt|stunden abrechnen|planzeiten|reklam|nachmeld|nachtrag|zeiten bestreiten/i, 'ln', 1],
    [/einweisung|unterweisung/i, 'haengt', 1, 'einweisung'], [/unterkunft suchen|einquartieren|unterkunft zuweisen|problem in der unterkunft|unterkunft-problem|unterkunft-bedarf|unterkunft einer baustelle|bett doppelt|problem übernehmen|unterkunft ankreuzen/i, 'haengt', 1, 'unterkunft'], [/unterkunft löschen|bett freigeben|vertrag beenden/i, 'haengt', 0, 'unterkunft'],
    [/material (ausgeben|per scan)|material-position|material transfer|übergabe bestätigen|nicht erhalten|mindestbestand|sammel-ausgabe|alles annehmen|mitnehmen/i, 'haengt', 1, 'material'], [/verlust|ausgabe stornieren|artikel entfernen/i, 'haengt', 0, 'material'],
    [/problem auf (der|dieser) baustelle|schicht auf problem/i, 'haengt', 1, ''], [/nachweis (hinterlegen|eingereicht)|nachweis hinzufügen|dokument (prüfen|hinzufügen|anfordern|läuft ab)|einsatz-freigabe entscheiden|funktionen (der person|von hand)|bestätigte funktionen/i, 'nachweis', 1], [/dokument (als un|löschen|ungültig)|nachweis entfernen|funktion zurücknehmen|sperre setzen/i, 'nachweis', 0],
  ];
  const HW = new Map(), handW = x => { const k = x.h + '|' + x.q[1]; let v = HW.get(k); if (!v) HW.set(k, v = handN(x)); return v; };
  const handN = x => { const n = roh(x.q[1]), h = /^(kraftstoff|statistiker|lohn)$/.test(x.h) ? null : HAND.find(q => q[0].test(n) && (!q[4] || q[4].split(' ').includes(x.h))); return h ? [h[1], h[3] || '', h[2] || 0] : ['nichts', '', 0]; };
  /* ---------- Die Regel der App ----------
     Die Sätze stehen einmal in raum-lage.js (FOLGE) und sind gegen den Code der App geprüft (C2-FOLGE-SAETZE, 23.12.2026). ART → Satz.
     HAEUFIG: die Handgriffe, die am häufigsten gebraucht werden, einzeln zugeordnet, mit ihrem genauen Namen im Katalog ; bei allen anderen kommt die Zuordnung aus dem Namen, und das steht da. */
  const HAEUFIG = new Map([['Schicht bestätigen', 'zusage'], ['Wochenplan bestätigen (alle offenen Schichten)', 'zusage'], ['Einzelnen Mitarbeiter erinnern', 'zusage'], ['Alle erinnern', 'zusage'], ['Ganze Woche bestätigen', 'zusage'], ['Schicht ablehnen (Grund Pflicht)', 'absage'], ['Kann nicht — Einsatzleitung informieren (Absage)', 'absage'], ['Plan senden (an alle, die ihn noch nicht haben)', 'plan'],
    ['Kandidat einplanen', 'person'], ['Freie Person einem offenen Posten zuweisen', 'person'], ['Ersatz vorschlagen / Ersetzen', 'person'], ['Sakra des Tages bestimmen', 'sakra'], ['Schicht als „Durchgeführt“ feststellen', 'durch'], ['LN anfordern / Erneut erinnern', 'ln'], ['Leistungsnachweis hochladen', 'ln'], ['Unterschrift anfordern (Anfrage senden / Text kopieren)', 'ln'], ['Dokument anfordern', 'nachweis'], ['＋ Nachweis hinzufügen', 'nachweis'], ['Dokument prüfen: ✓ geprüft', 'nachweis'],
    ['Panne melden', 'fahrzeug'], ['Neues TÜV-Datum eintragen', 'fahrzeug'], ['Fahrzeug einem Mitarbeiter zuordnen / entziehen (sofort)', 'fahrzeug'], ['Mitarbeiter einquartieren (Bett, von–bis)', 'bett'], ['Material ausgeben (Empfänger, Baustelle, Menge; persönlich oder abgelegt mit Foto)', 'lager'], ['Fahrt von Hand anlegen / bearbeiten', 'fahrt']]);
  const JEART = { person: 'abwesend', einmal: 'absage', nachweis: 'nachweis', fz: 'fahrzeug', tuev: 'fahrzeug', zusage: 'zusage', einteil: 'person', ln: 'ln' }, JEBED = { unterkunft: 'bett', material: 'lager', fahrt: 'fahrt', plan: 'plan', fahrzeug: 'fahrzeug' };
  const FEST = { zusage: ['zusage', '', 1], absage: ['einmal', '', 0], plan: ['zusage', '', 1], person: ['einteil', '', 1], sakra: ['einteil', '', 1], durch: ['ln', '', 1], ln: ['ln', '', 1], nachweis: ['nachweis', '', 1], bett: ['haengt', 'unterkunft', 1], lager: ['haengt', 'material', 1], fahrt: ['haengt', 'fahrt', 1] };
  const genau = q => (q.tg ? q.tg.r || '' : q.k[0] === 'k' ? HAEUFIG.get(roh(q.x.q[1])) || '' : ''), regel = q => (RAUML.FOLGE[genau(q) || (q.a === 'haengt' ? JEBED[q.b] : JEART[q.a]) || ''] || '');
  /* ---------- Die Zeilen ---------- */
  let ALLES = null; const NACH = new Map();
  function zeilen() {
    if (ALLES) return ALLES; const e = EMPF.alle(), s = [], g = [];
    for (const x of e) { if (x.art === 0) { const q = SI.l[+x.k.slice(1)], z = SIGNALW.heute[roh(q[0])] || []; const [a, b] = ausApp(...z); s.push({ k: x.k, n: x.n, x, a, b, hilft: 0, warten: q[8] || 0, such: x.n }); } else if (x.art === 2) { const m = handW(x), f = FEST[HAEUFIG.get(roh(x.q[1]))], [a, b, h] = f && m[0] === 'nichts' ? f : m; g.push({ k: x.k, n: x.n, x, a, b, hilft: h, such: x.n }); } }
    for (const [c, n, p, a0, gl, bd] of SIGNALW.regeln) { const [a, b] = ausApp(a0, gl, bd); s.push({ k: 'r' + c, n: klar(n), x: null, p, a, b, hilft: 0, warten: 0, such: n }); }
    ALLES = { signal: s, geste: g, tag: TAEGLICH.zeilen(g) }; s.concat(g, ALLES.tag).forEach(q => NACH.set(q.k, q)); return ALLES;
  }
  /* Das Verzeichnis der Handgriffe entsteht in ruhigen Augenblicken nach dem Öffnen, in Stücken von höchstens 8 ms. Sonst wartete der erste Tipp auf „Simulation“ darauf (am langsamen Telefon 75 ms) */
  { let i = 0; const ruht = f => (window.requestIdleCallback ? requestIdleCallback(f) : setTimeout(f, 60)), stueck = () => { if (ALLES) return; if (!window.FERTIG || MAL.wartet) { setTimeout(() => ruht(stueck), 700); return; } try { const e = EMPF.alle(), t = performance.now(); for (; i < e.length && performance.now() - t < 8; i++) if (e[i].art === 2) handW(e[i]); if (i < e.length) ruht(stueck); else zeilen(); } catch (x) { /* entsteht dann beim ersten Tipp */ } }; setTimeout(() => ruht(stueck), 1800); }
  const nimm = k => (zeilen(), NACH.get(k)), ORDN = Object.keys(ARTW), wer = q => (q.x ? [...new Set(q.x.w.map(y => y[0]))] : [q.p]).filter(Boolean).map(c => PN[c] || EMPF.pname(c)), werT = q => { const l = wer(q); return l.length ? l.slice(0, 3).join(', ') + (l.length > 3 ? ` und ${l.length - 3} weitere` : '') : 'Empfänger nicht genannt'; };
  /* ---------- Was man wählen kann ---------- */
  const eng = () => L(K().welt.engagements), zut = () => L(K().welt.personal.zuteilungen), pIdx = id => { const i = K().p[+String(id).slice(1)]; return i == null ? -1 : i; };
  const teamVon = sid => [...new Set(zut().filter(z => z.engagementId === sid).map(z => pIdx(z.ressourceId)))].filter(i => i >= 0 && MA[i]);
  const kommt = r0 => (r0 && r0.gelesen ? r0.w.woche.filter(s => s.von > K().jetzt).sort((a, b) => a.von - b.von) : []);
  const leute = r0 => { const m = new Map(); for (const s of kommt(r0)) for (const i of teamVon(s.id)) m.set(i, (m.get(i) || 0) + 1); return [...m]; };
  const wagen = () => L((K().welt.fahrzeug || {}).belegt).filter(b => b.rolle === 'zuordnung' && b.personId).map(b => [K().f[+String(b.ressourceId).slice(1)], pIdx(b.personId)]).filter(q => q[0] >= 0);
  /** Vorwahl: das Nächste, bei dem die Wahl auch etwas bewirkt */
  function vorwahl(q, r0) {
    const w = q.w || ARTW[q.a].w, l = kommt(r0); if (!l.length) return;
    if (/s/.test(w) && !l.some(s => s.id === st.sid)) st.sid = ((q.a === 'einteil' ? l.find(s => s.off > 0) : l.find(s => s.min > s.off && teamVon(s.id).length)) || l[0]).id;
    if (w === 'sp') { const t = teamVon(st.sid); if (!t.includes(+st.p) || st.p === '') st.p = t.length ? t[0] : ''; }
    if (w === 'p') { const t = leute(r0); if (st.p === '' || !t.some(x => x[0] === +st.p)) st.p = t.length ? t[0][0] : ''; }
    if (w === 'f') { const t = wagen(), fahren = new Set(leute(r0).map(x => x[0])); if (st.f === '' || !t.some(x => x[0] === +st.f)) { const x = t.find(y => fahren.has(y[1])) || t[0]; st.f = x ? x[0] : ''; } }
  }
  const opt = (v, t, an) => `<option value="${rein(v)}"${String(an) === String(v) ? ' selected' : ''}>${rein(t)}</option>`, feld = (k, t, l) => `<label class="wwf"><span>${t}</span><select id="sp-${k}" data-sp="${k}">${l.map(q => opt(q[0], q[1], st[k])).join('')}</select></label>`;
  const schichtT = s => `${s.bn}, ${zeitW(s.von, s.bis)}`;
  function felder(w, r0) {
    const l = kommt(r0), t = []; if (/s/.test(w)) t.push(feld('sid', 'Welche Schicht?', l.map(s => [s.id, schichtT(s) + (s.off ? ' · ' + stdM(s.off) + ' offen' : '')])));
    if (w === 'sp') { const p = teamVon(st.sid); t.push(p.length ? feld('p', 'Wer aus dem Team?', p.map(i => [i, NM(i)])) : '<p class="kleinp">In dieser Schicht ist noch niemand eingeteilt.</p>'); }
    if (w === 'p') t.push(feld('p', 'Wer?', leute(r0).sort((a, b) => NM(a[0]).localeCompare(NM(b[0]), 'de')).map(([i, n]) => [i, NM(i) + ' · ' + zahl(n, 'Schicht', 'Schichten')])));
    if (w === 'f') t.push(feld('f', 'Welches Fahrzeug?', wagen().map(([f, p]) => [f, FZN(f) + (p >= 0 && MA[p] ? ' · fährt ' + NM(p) : '')])));
    return t.join('');
  }
  /* ---------- Die Wirkung ---------- */
  const heute = () => K().heute, frage = (a, p, f, sid) => (a === 'person' ? { ...R.AN0, aus: [+p] } : a === 'fz' ? { ...R.AN0, fz: [+f] } : { ...R.AN0, wenn: annahmen(a, p, f, sid, 'sp') });
  function annahmen(a, p, f, sid, id) { return a === 'tuev' ? [{ id, art: 'tuev', f: +f, ab: heute() }] : a === 'schein' ? [{ id, art: 'schein', p: +p, ab: heute() }] : a === 'nachweis' ? [{ id, art: 'nachweis', p: +p, fn: '', ab: heute() }] : a === 'einmal' ? [{ id, art: 'zusage', p: +p, sid }] : a === 'zusage' ? teamVon(sid).map((i, n) => ({ id: id + (n || ''), art: 'zusage', p: i, sid })) : []; }
  const koepfe = (m, s) => Math.max(1, Math.round(m / Math.max(1, RECHNER.arbeitAb(s.von, s.bis, s.von))));
  /** → null (wird gerechnet) | { grund } | { off, rest, sch, tage, leute, ohneRe, l: [[Schicht, Minuten, Ersatz]] } : die Woche, wenn das Schlechte eintritt */
  function schlecht(q, a, r0) {
    const s = kommt(r0).find(x => x.id === st.sid), leer = { off: r0.off, rest: r0.rest, sch: 0, tage: 0, leute: 0, ohneRe: 0, l: [] }, tagV = x => KERN.tagVon(x.von);
    if (a === 'nichts') return leer; if (!kommt(r0).length) return { grund: NAECHSTE.an() ? 'In der nächsten Woche steht keine Schicht im Plan.' : 'In dieser Woche steht keine Schicht mehr im Plan.' };
    if (a === 'einteil') { if (!s.off) return { ...leer, voll: 1 }; const w = r0.o && r0.o.wahl.find(x => x.id === s.id); return { ...leer, o: r0.o, sch: 1, tage: 1, leute: koepfe(s.off, s), eint: s.off, ers: w ? WW.planText(r0.o, s.id) : '', l: [[s, s.off, '']] }; }
    if (['haengt', 'weg', 'ln'].includes(a)) { const m = s.min - s.off; if (!m) return { ...leer, unbesetzt: 1, l: [[s, 0, '']] }; return a === 'ln' ? { ...leer, sch: 1, tage: 1, leute: teamVon(s.id).length, ohneRe: m, l: [[s, m, '']] } : a === 'weg' ? { ...leer, off: r0.off - s.off, rest: r0.rest - ((r0.T.l || []).filter(x => x.id === s.id).reduce((n, x) => n + x.off - x.mach - x.wartet, 0)), sch: 1, tage: 1, leute: teamVon(s.id).length, wegM: s.min, l: [[s, s.min, '']] } : { ...leer, off: r0.off + m, rest: r0.rest + m, sch: 1, tage: 1, leute: teamVon(s.id).length, l: [[s, m, '']] }; }
    if ((ARTW[a].w === 'f' ? st.f : /p/.test(ARTW[a].w) ? st.p : 0) === '') return { grund: ARTW[a].w === 'f' ? 'Keinem Fahrzeug ist ein Fahrer zugeordnet.' : 'In dieser Schicht ist niemand eingeteilt.' };
    if (a === 'zusage' && !teamVon(st.sid).length) return { ...leer, unbesetzt: 1, l: [[s, 0, '']] };
    const r = NAECHSTE.lese(frage(a, st.p, st.f, st.sid)); if (!r) return null; if (!r.gelesen) return { grund: r.grund };
    const l = WW.anders(r0, r).filter(x => x.wie === 'offen');
    return { o: r.o, off: r.off, rest: r.rest, sch: l.length, tage: new Set(l.map(x => tagV(x.s))).size, leute: l.reduce((n, x) => n + koepfe(x.m, x.s), 0), ohneRe: 0, l: l.map(x => [x.s, x.m, WW.planText(r.o, x.s.id)]) };
  }
  const std = m => stdM(m), dinge = (q, a) => { const w = ARTW[a].w; return w === 'f' ? FZN(+st.f) : w === 'p' || w === 'sp' ? NM(+st.p) : ''; };
  /** Was passiert: ein Satz mit Schichten, Tagen, Stunden und dem, was der Plan auffängt */
  function satz(q, a, z, r0) {
    const s = z.l[0] && z.l[0][0], m = z.l.reduce((n, x) => n + x[1], 0), gut = Math.max(0, m - Math.max(0, z.rest - r0.rest));
    if (a === 'nichts') return 'Keine Schicht fällt aus und keine Stunde geht verloren. Es wartet nur auf die Person, die dran ist.';
    if (z.unbesetzt) return `In dieser Schicht ist noch niemand eingeteilt. Deshalb ändert sich hier nichts.`;
    if (a === 'einteil') return z.voll ? 'Diese Schicht ist schon voll besetzt. Es fehlt niemand.' : `${zahl(z.leute, 'Person fehlt', 'Personen fehlen')}, ${std(z.eint)} sind offen. ${z.ers ? 'Die Planempfehlung schlägt vor: ' + z.ers + '.' : 'Die Planempfehlung findet dafür gerade niemanden.'}`;
    if (a === 'haengt') return `${zahl(z.leute, 'Person', 'Personen')} mit ${std(m)} hängen, bis ${BED[q.b] || 'die Ursache geklärt ist'}. Klärt es niemand vor Beginn, fallen diese Stunden aus.`;
    if (a === 'weg') return `${std(z.wegM)} Auftrag fallen weg.${teamVon(s.id).length ? ` Dadurch frei: ${teamVon(s.id).slice(0, 4).map(NM).join(', ')}${z.leute > 4 ? ` und ${z.leute - 4} weitere` : ''}.` : ''}`;
    if (a === 'ln') return `Die Schicht findet statt. Aber für ${std(z.ohneRe)} gibt es keine Rechnung, bis der Leistungsnachweis stimmt.`;
    if (!z.sch) { const mehr = z.rest - r0.rest, f = ARTW[a].w === 'f';   /* Die Person oder das Fahrzeug war im besten Plan der Ersatz für andere: Dann sagt der Satz auch das, sonst widerspricht ihm die Tabelle */
      return `${rein(dinge(q, a))}: Keine Schicht ${NAECHSTE.an() ? 'der nächsten' : 'dieser'} Woche ändert sich dadurch.${mehr > 0 ? ` Aber die Planempfehlung setzt ${f ? 'dieses Fahrzeug' : 'diese Person'} als Ersatz ein. Ohne ${f ? 'das Fahrzeug' : 'sie'} bleiben ${std(mehr)} mehr offen.` : ''}`; }
    return `${zahl(z.sch, 'Schicht verliert', 'Schichten verlieren')} ${std(m)} an ${zahl(z.tage, 'Tag', 'Tagen')}. ${gut >= m ? 'Die Planempfehlung kann das ganz auffangen, wenn alle zusagen.' : gut > 0 ? `Die Planempfehlung fängt ${std(gut)} auf, ${std(m - gut)} bleiben offen.` : 'Die Planempfehlung findet dafür keinen Ersatz.'}`;
  }
  const zell = m => stdM(m).replace(/ Std\.$/, '');
  function tabelle(q, a, z, r0) {
    const h = a === 'einteil' && z.eint ? { off: r0.off - (z.ers ? z.eint : 0), rest: r0.rest, ohneRe: 0, sch: 0, leute: z.ers ? 0 : z.leute } : { off: r0.off, rest: r0.rest, ohneRe: 0, sch: 0, leute: 0 };
    const paar = q.k[0] === 'k', jetztT = NAECHSTE.an() ? 'Geplant' : 'Heute', gutS = a === 'einteil' ? h : { ...h }, sp = paar ? (q.hilft ? [['Du machst es', gutS], ['Bleibt liegen', z]] : [[jetztT, h], ['Du machst es', z]]) : a === 'einteil' ? [['Mit Ersatz', h], ['Ohne Ersatz', z]] : [[jetztT, h], ['Danach', z]];
    const re = [[NAECHSTE.an() ? 'Offene Stunden der Woche' : 'Offene Stunden ab jetzt', 'off', 1], ['Bleibt mit der Planempfehlung offen', 'rest', 1], ['Stunden ohne Rechnung', 'ohneRe', 1], ['Betroffene Schichten', 'sch', 0], [a === 'ln' || a === 'weg' ? 'Personen im Team' : 'Betroffene Plätze im Team', 'leute', 0]].filter(x => x[1] !== 'ohneRe' || a === 'ln');
    return `<table class="tab wwtab"><thead><tr><th></th>${sp.map(x => `<th>${x[0]}</th>`).join('')}</tr></thead><tbody>${re.map(([t, k, m]) => `<tr data-sp-zeile="${k}"><td>${t}</td>${sp.map((x, i) => `<td data-min="${x[1][k]}"${i && x[1][k] !== sp[0][1][k] ? ' class="anders"' : ''}>${m ? zell(x[1][k]) : x[1][k]}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  /* Ein Handgriff lässt sich an einer Schicht oder an einem Fahrzeug spielen, auch wenn er dort nichts bewirkt: Dann steht genau das da. */
  function ding(q) { const w = ARTW[q.a].w; return q.tg ? q.tg.w || w || 's' : q.k[0] !== 'k' ? w : (st.was || (w === 'f' ? 'f' : 's')) === 'f' ? 'f' : w === 'f' || !w ? 's' : w; }
  const passt = (q, w) => !(w === 'f' ? ARTW[q.a].w !== 'f' && !(q.a === 'haengt' && q.b === 'fahrzeug') : ARTW[q.a].w === 'f');
  function wen(q) {
    if (!q.x) return `<h4>Wer bekommt es</h4>${EMPF.wer1(q.p)}<p class="kleinp">Dieser Fall steht in den Regeln des Zwillings. Er ist heute noch kein eigenes Signal: Er erscheint in der Liste dieses Profils und klingelt nicht.</p>`;
    if (q.k[0] === 'k') return `<h4>Wer bekommt es</h4>${EMPF.detail(q.x)}`;
    return `<h4>Wer bekommt es</h4>${EMPF.detail(q.x)}`;
  }
  function dran(q) { const g = q.k[0] === 's' ? SI.l[+q.k.slice(1)] : null, fach = g ? g[4] : q.p, p = PN[fach] || wer(q)[0]; if (q.k[0] === 'k') return ''; const s = g && g[7] && g[7][3] ? klar(g[7][3]) : ''; return p ? `<p class="spd">${ico('user')}<span><b>Dran: ${p}</b>${s ? `<br>Erster Schritt: ${s}` : ''}${g && g[5] ? `<br>Frist: ${klar(g[5])}` : ''}</span></p>` : ''; }
  function ergebnis(q) {
    const r0 = NAECHSTE.grund() ? { gelesen: false, grund: rein(NAECHSTE.grund()) } : NAECHSTE.ohne(), art = q.k[0] === 'k' ? 'geste' : 'signal', w = ding(q);
    const kopf = `<div class="split spk"><h3 id="spName" tabindex="-1">${q.n}</h3><button class="mini" data-do="spZu">${ico('back')}${art === 'geste' ? 'Anderer Handgriff' : 'Anderes Signal'}</button></div><p class="spw">${ico('users')}<span>Bekommen: ${werT(q)}</span></p>` + NAECHSTE.wahl();
    if (!r0) return kopf + warteT('Die Woche wird gerechnet …'); if (!r0.gelesen) return kopf + `<p>${r0.grund}</p>` + wen(q);
    vorwahl({ ...q, w }, r0); const was = art === 'geste' && !q.tg ? `<div class="chips spwas"><button class="${w !== 'f' ? 'an' : ''}" data-do="spWas:s" aria-pressed="${w !== 'f'}">An einer Schicht</button><button class="${w === 'f' ? 'an' : ''}" data-do="spWas:f" aria-pressed="${w === 'f'}">An einem Fahrzeug</button></div>` : '';
    let a = q.a, mitte; const falsch = art === 'geste' && a !== 'nichts' && !passt(q, w); if (falsch) a = 'nichts'; if (w === 'f' && q.a === 'haengt' && !falsch) a = 'fz';
    const z = schlecht(q, a, r0);
    if (!z) mitte = warteT('Die Woche wird mit diesem Fall gerechnet …'); else if (z.grund) mitte = `<p>${z.grund}</p>`;
    else {
      const vor = art === 'geste' && a !== 'nichts' ? (q.hilft ? 'Bleibt er liegen: ' : 'Machst du ihn: ') : '';
      mitte = `<p class="sps" data-sp-art="${a}" role="status">${falsch ? `Dieser Handgriff ändert ${w === 'f' ? 'an einem Fahrzeug' : 'an einer Schicht'} nichts. ${w === 'f' ? 'Er wirkt an einer Schicht.' : 'Er wirkt an einem Fahrzeug.'}` : (vor ? `<b>${vor}</b>` : '') + (q.tg && q.tg.s ? q.tg.s : satz(q, a, z, r0))}</p>` + (a === 'nichts' ? '' : tabelle(q, a, z, r0))
        + (z.l.length > 1 || (z.l[0] && z.l[0][2]) ? z.l.slice(0, 5).map(([s, m, e]) => `<p class="kleinp"><b>${rein(schichtT(s))}</b>: ${std(m)}. ${e ? 'Ersatz: ' + rein(e) : 'Kein Ersatz gefunden.'}</p>`).join('') + (z.l.length > 5 ? `<p class="kleinp">und ${z.l.length - 5} weitere</p>` : '') : '')
        + (['person', 'fz', 'tuev', 'schein', 'nachweis', 'einmal', 'zusage'].includes(a) && z.sch && RECHTP.sim() && !NAECHSTE.an() ? `<div class="paar eng">${kn('spDazu:' + a, 'Als Annahme dazunehmen', 'plus', 'neben')}</div>` : '')
        + (falsch ? '' : TAEGLICH.folgen(q, a, z, /s/.test(w) ? kommt(r0).find(x => x.id === st.sid) : null, st.p, /s/.test(w) ? teamVon(st.sid) : [], kommt(r0)));
    }
    const rg = falsch || (a === 'nichts' && !q.tg) ? '' : regel(q);
    const s0 = /s/.test(w) && !falsch ? kommt(r0).find(x => x.id === st.sid) : null, selbst = !s0 ? '' : q.tg && q.tg.mehr ? SELBST.feld(q, s0, st.p) + SELBST.tage(q, s0, st.p, kommt(r0)) : a === 'einteil' && s0.off ? SELBST.feld(q, s0, null) : a === 'einmal' && st.p !== '' ? SELBST.feld(q, s0, st.p) : '';
    return kopf + was + felder(w, r0) + selbst + mitte + (rg ? `<p class="spr" data-sp-regel><b>Regel der App:</b> ${rein(rg)}</p>` : '') + dran(q) + `<div class="spwer">${wen(q)}</div><p class="kleinp">${art !== 'geste' ? '' : genau(q) ? 'Welche Regel für diesen Handgriff gilt, ist in der App nachgesehen. ' : 'Was der Handgriff bewirkt, ist aus seinem Namen hergeleitet. Die App nennt es nicht. '}${NAECHSTE.an() ? 'Gerechnet für die nächste Woche, gegen ihren Plan von heute. Deine Annahmen gelten für diese Woche und zählen hier nicht mit.' : 'Gerechnet ab jetzt bis Sonntag, gegen den Plan von heute.'} Es wird nichts gesendet und nichts geschrieben.</p>`;
  }
  /* ---------- Die Liste ---------- */
  const zeile = q => `<button class="emz" data-do="spWahl:${q.k}"><span><strong>${q.n}</strong><small>${werT(q)}${q.warten ? ' · ' + zahl(q.warten, 'wartet', 'warten') + ' jetzt' : ''}</small></span>${ico('next')}</button>`;
  function liste(art) {
    const A = zeilen()[art], w = um(st.such).split(/\s+/).filter(Boolean), l = w.length ? A.filter(q => { const t = um(roh(q.n) + ' ' + wer(q).join(' ')); return w.every(x => t.includes(x)); }) : A;
    if (!A.length) return `<p>${art === 'geste' ? 'Die Handgriffe' : 'Die Signale'} sind nicht gelesen.</p>`; if (!l.length) return '<p class="leersuche"><b>Nichts gefunden.</b> Versuche nur einen Teil des Wortes oder den Namen eines Profils.</p>';
    let rest = st.auf; const gr = ORDN.map(a => [ARTW[a].n, l.filter(q => q.a === a)]).filter(x => x[1].length), zus = new Map(); gr.forEach(([n, x]) => zus.set(n, [...(zus.get(n) || []), ...x]));
    const h = [...zus].map(([n, x]) => { x.sort((a, b) => (b.warten || 0) - (a.warten || 0)); const je = Math.min(rest, w.length ? x.length : Math.max(st.auf > 40 ? st.auf : 6, 0)), t = x.slice(0, je); rest -= t.length; return t.length ? `<h4 class="spg">${n} <small>${x.length}</small></h4>${t.map(zeile).join('')}` : ''; }).join('');
    const gez = (h.match(/class="emz"/g) || []).length; const tag = art === 'geste' ? ALLES.tag.filter(q => w.every(x => um(q.such).includes(x))) : []; return `${TAEGLICH.gruppe(tag)}<p class="kleinp">${zahl(l.length, art === 'geste' ? 'Handgriff' : 'Signal', art === 'geste' ? 'Handgriffe' : 'Signale')}${w.length ? ' gefunden' : ''}</p>${h}${l.length > gez ? `<button class="mini emm" data-do="spMehr">Mehr zeigen, noch ${(l.length - gez).toLocaleString('de-DE')}</button>` : ''}`;
  }
  function form(art) {
    if (st.k) { const q = nimm(st.k); if (q && (st.k[0] === 'k') === (art === 'geste')) return `<div class="spiel" data-spiel="${rein(q.k)}">${ergebnis(q)}</div>`; st.k = ''; }
    return `<div class="spiel">${NAECHSTE.wahl()}${NAECHSTE.grund() ? `<p>${rein(NAECHSTE.grund())}</p>` : ''}<label class="wwf"><span>${art === 'geste' ? 'Welcher Handgriff?' : 'Welches Signal?'}</span><input id="sp-such" type="search" value="${rein(st.such)}" placeholder="${art === 'geste' ? 'z. B. Ersatz, Panne, bestätigen' : 'z. B. Absage, TÜV, Unterkunft'}" autocomplete="off"></label><div id="spListe" class="spl">${liste(art)}</div></div>`;
  }
  const zeig = () => { tafelR(); const e = document.querySelector('.spiel'); if (e) e.scrollIntoView({ block: 'start' }); };
  const leer = () => { NAECHSTE.diese(); Object.assign(st, { k: '', such: '', auf: 40, p: '', f: '', sid: '', was: '' }); };
  Object.assign(ACT, {
    spWahl: (n, v, w, s) => { Object.assign(st, { k: s.slice(7), p: '', f: '', sid: '', was: '' }); zeig(); const e = $('spName'); if (e) e.focus({ preventScroll: true }); }, spZu: () => { st.k = ''; zeig(); }, spWas: (n, v) => { st.was = v; tafelR(); },
    spMehr: () => { st.auf += 60; const e = $('spListe'); if (e) e.innerHTML = liste(WW.form.art); },
    /* von der Karte eines Signals oder einer Aufgabe: direkt zum Ergebnis */
    spAuf: (n, v, w, s) => { const k = s.slice(6); if (!WW.da()) return toast('Der Wochenplan ist nicht gelesen.'); if (!nimm(k)) return; leer(); st.k = k; WW.spielAuf(k[0] === 'k' ? 'geste' : 'signal'); zeig(); },
    spDazu: (n, a) => { if (NAECHSTE.an()) return; if (NURLESEN.uebernehmen()) return toast(NURLESEN.satz); if (a === 'person') AN.setze('aus', +st.p, 1); else if (a === 'fz') AN.setze('fz', +st.f, 1); else annahmen(a, st.p, st.f, st.sid, '').forEach(q => WW.dazu(q)); leer(); WW.formZu(); $('seite').scrollTop = 0; },
  });
  document.addEventListener('change', e => { const d = (e.target && e.target.dataset) || {}; if (!d.sp) return; st[d.sp] = e.target.value; if (d.sp === 'sid') st.p = ''; tafelR(); const x = $('sp-' + d.sp); if (x) x.focus({ preventScroll: true }); });
  document.addEventListener('input', e => { if (e.target && e.target.id === 'sp-such') { st.such = e.target.value; st.auf = 40; $('spListe').innerHTML = liste(WW.form.art); } });
  return { neueWoche: () => Object.assign(st, { p: '', f: '', sid: '' }), HAEUFIG, regel, genau, form, leer, zeilen, nimm, st, knopf: k => (WW.da() && RECHTP.sim() && nimm(k) ? `<button class="mini spkn" data-do="spAuf:${k}">${ico('sim')}Durchspielen: Was passiert dann?</button>` : '') };
})();
window.SPIEL = SPIEL;
