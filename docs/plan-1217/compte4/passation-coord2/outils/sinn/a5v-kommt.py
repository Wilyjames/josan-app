# a5v-kommt.py : kommt.js auf ganze Wochen, vier getrennte Zahlen und das datierte Register der App umstellen (Audit Revue 05, Seite 9)
import re,sys
P='/tmp/claude-0/s/431028195639/scratchpad/sinn/a5-voraus/kommt.js'; t=open(P,encoding='utf-8').read()
def tausch(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:90]); t=t.replace(a,b)
# --- Kalendertage der Fristen: der letzte Tag steht dabei
tausch("HKURZ = ['+1 Std.', 'Heute', '7 Tage', '30 Tage', '90 Tage'];\n","""HKURZ = ['+1 Std.', 'Heute', '7 Tage', '30 Tage', '90 Tage'];
/* Fristen und Schichten zählen Kalendertage ab heute: „30 Tage“ reicht genau 30 Tage weit, der letzte Tag steht immer dabei. Stunden schätzt die Regel nur für ganze Wochen: Das sagt FRIST weiter unten. */
const HBIS = i => { const h = i > 1 ? RE.m.kommt.k.h[i] : null; return h && /^\\d\\d\\.\\d\\d\\.\\d{4}$/.test(h.bis || '') ? h.bis : ''; };
""")
tausch("""title="${v.t}: ${VORAUSK.titel(i).replace(/"/g, '')}">${HKURZ[i]}</button>`""","""title="${v.t}${HBIS(i) ? ', bis ' + HBIS(i) : ''}: ${VORAUSK.titel(i).replace(/"/g, '')}">${HKURZ[i]}${HBIS(i) ? `<small> bis ${HBIS(i).slice(0, 6)}</small>` : ''}</button>`""")
tausch("z.setAttribute('aria-valuetext', 'Vorhersage: ' + HKURZ[S.hor]);","z.setAttribute('aria-valuetext', 'Vorhersage: ' + HKURZ[S.hor] + (HBIS(S.hor) ? ', bis ' + HBIS(S.hor) : ''));")
# --- der Kopf des Registers
a=t.index("/* ---------- Motor 6 · Register der Vorhersagen: 7, 30 und 90 Tage"); b=t.index("   Messreihen (ZUSATZ.zeit, gebaut von")
t=t[:a]+"""/* ---------- Motor 6 · Register der Vorhersagen (Audit vom 23.12., Kontrolle 4 ; Revue 05, Seite 9) ----------
   Das Fenster: immer ganze Wochen ab einem Montag, so wie der Wochenplan. Der Name sagt, was gerechnet wird: 1, 4 und 13 Wochen (7, 28 und 91 Tage), nie „30“ oder „90 Tage“.
   Vier Zahlen, nie gemischt:
     abgegeben    = Die App hat die Vorhersage VORHER geschrieben: ihre Wochenvorhersage (ZUSATZ.kom.fest) und ihr datiertes Register (ZUSATZ.kom.dat: einmal je Woche für
                    1, 4 und 13 Wochen, mit Grundlage und Annahmen). Sie wird nie geändert und bleibt auch nach ihrem Ende stehen.
     abgelaufen   = davon ist die ganze Zeit der Vorhersage vorbei.
     vergleichbar = davon ist auch das Ergebnis vollständig gemessen. NUR das misst die Genauigkeit ; ohne einen solchen Fall heißt sie „nicht gemessen“.
     Übung        = heute nachgerechnet: Die Regel der App (KERN.prognoseJeGare) sagt einen vergangenen Montag noch einmal vorher, nur mit den Wochen davor. Damals hat diese Zahl niemand gesehen.
   Arten der Einträge: fest = abgegeben · rueck = Übung, und die Wochen davor standen an dem Montag schon so in der App (Grundlage gesichert) ·
     probe = Übung, aber die Wochen davor kamen erst später in die App oder wurden danach geändert · heute = was dieselbe Regel jetzt ansagt (das Planspiel speichert es nicht).
   Eine Übung zählt nie als Vergleich, auch die gesicherte nicht.
"""+t[b:]
tausch("   Gibt es für eine Frist keinen Vergleich, steht „0 Vergleiche“ da, mit dem Grund und dem Tag des ersten möglichen Vergleichs. Nie eine erfundene Zahl. */","   Gibt es für ein Fenster keinen vergleichbaren Fall, steht „0“ da, mit dem Grund und dem Tag des ersten möglichen Vergleichs. Nie eine erfundene Zahl. */")
tausch("const FRIST = [{ key: '7t', n: 1, t: '7 Tage' }, { key: '30t', n: 4, t: '30 Tage' }, { key: '90t', n: 13, t: '90 Tage' }], REGEL_MIN = 3, IST_AB = .8, TANK_AB = 10;","""const FRIST = [{ key: '7t', n: 1, t: '1 Woche' }, { key: '30t', n: 4, t: '4 Wochen' }, { key: '90t', n: 13, t: '13 Wochen' }], REGEL_MIN = 3, IST_AB = .8, TANK_AB = 10;
/* erst ab so vielen verglichenen Wochen sagt die Seite eine Genauigkeit (dieselbe Zahl wie die Karte der App: MIN_VERGLEICHE) */
const GENAU_AB = 5;
/** Das Fenster mit seinen Tagen: vom Montag bis zum Sonntag der letzten Woche ; fällig am Montag danach. Ohne Angabe: die Woche der Lesung. */
const zfen = (j, T = KOM ? KOM.montagHeute : '') => (T ? { von: T, bis: plusT(T, 7 * FRIST[j].n - 1), faellig: plusT(T, 7 * FRIST[j].n) } : { von: '', bis: '', faellig: '' });
const zvb = (a, b) => deT(a) + ' bis ' + deT(b), zvbK = (a, b) => deK(a) + ' bis ' + deK(b), znoetig = j => REGEL_MIN + FRIST[j].n;
/** Schreibt die App ihr datiertes Register? an · aus (sie schreibt es nicht) · ng (nicht gelesen) */
const zdatStand = () => (!KOM ? 'ng' : KOM.dat && Array.isArray(KOM.dat.horizonte) ? 'an' : (KOM.nichtGelesen || {}).dat ? 'ng' : 'aus');""")
# --- abgegeben: beide Quellen, jede Zeile bleibt
a=t.index("/* Von der App festgehalten: jede Zeile mit ihrem Tag."); b=t.index("/* Zusammenfassung einer Frist (j = 0, 1, 2)")
t=t[:a]+"""/* Von der App VORHER geschrieben: jede Zeile mit ihrem Tag, aus der Wochenvorhersage und aus dem datierten Register. Das Ergebnis kommt erst dazu, wenn die ganze Zeit vorbei und
   gemessen ist. Die Vorhersage selbst bleibt danach stehen. Haben beide Quellen dieselbe Zeit und denselben Bahnhof, zählt nur die ältere (doppelt = 1). „ohne“ = keine Zahl möglich. */
function zfest() {
  if (!KOM) return []; const mh = KOM.montagHeute, tage = (a, b) => Math.round((new Date(b + 'T12:00:00Z') - new Date(a.slice(0, 10) + 'T12:00:00Z')) / 864e5), D = zdatStand() === 'an' ? KOM.dat.horizonte : [];
  const w = KOM.fest.map(([montag, glied, stunden, am]) => { const z = KETTE.find(q => q.montag === montag && q.glied === glied), vorbei = montag < mh, ist = vorbei && z && z.stunden != null ? z.stunden : null;
    return { art: 'fest', q: 'woche', reihe: 'bhf' + glied, glied, tag: am.slice(0, 10), am, j: 0, vorlauf: tage(am, montag), angesagt: stunden, spanne: null, von: montag, bis: montag, ende: plusT(montag, 6), faellig: plusT(montag, 7), ist, abw: ist == null || stunden == null ? null : zr1(ist - stunden),
      gemessen: ist == null ? 0 : 1, annahmen: null, berichtigt: vorbei ? KOM.korr.filter(q => q[0] === montag && q[1] === glied).length : 0, stand: stunden == null ? 'ohne' : ist != null ? 'verglichen' : vorbei ? 'luecke' : 'offen' }; });
  const r = D.flatMap(h => { const j = FRIST.findIndex(F => F.n === h.wochen); return j < 0 ? [] : (h.aufnahmen || []).flatMap(a => (a.zeilen || []).map(z => { const f = z.vergleichAb || plusT(a.bis, 1);
    return { art: 'fest', q: 'register', reihe: 'bhf' + z.glied, glied: z.glied, tag: a.am, am: a.am, j, vorlauf: tage(a.am, a.von), angesagt: z.stunden, spanne: z.von == null || z.bis == null ? null : { von: z.von, bis: z.bis }, von: a.von, bis: plusT(a.von, 7 * (h.wochen - 1)), ende: a.bis, faellig: f, ist: z.ist, abw: z.abw,
      gemessen: z.gemessen || 0, annahmen: z.annahmen || [], berichtigt: f <= mh ? z.berichtigt || 0 : 0, stand: z.stunden == null ? 'ohne' : z.ist != null ? 'verglichen' : f <= mh ? 'luecke' : 'offen' }; })); });
  const da = new Set(), l = [...w, ...r].sort((a, b) => (a.am < b.am ? -1 : a.am > b.am ? 1 : a.glied - b.glied));
  for (const e of l) { const k = e.j + '|' + e.glied + '|' + e.von; e.doppelt = e.angesagt != null && da.has(k) ? 1 : 0; if (e.angesagt != null) da.add(k); } return l;
}
/* Ab wann lässt sich eine VORHER geschriebene Vorhersage dieser Länge zum ersten Mal vergleichen? { tag, da: steht sie schon da?, von } ; tag null = die App schreibt dafür nichts (oder: nicht gelesen) */
function zerster(j, l) {
  const off = l.filter(e => e.stand === 'offen').map(e => e.faellig).sort(); if (off.length) return { tag: off[0], da: 1, von: null }; if (!KOM || zdatStand() !== 'an') return { tag: null, da: 0, von: null };
  const von = plusT(KOM.montagHeute, 7); return { tag: plusT(von, 7 * FRIST[j].n), da: 0, von };
}
"""+t[b:]
# --- die Zusammenfassung
tausch("/* Zusammenfassung einer Frist (j = 0, 1, 2): festgehalten und Rückrechnung getrennt. Die Bahnhöfe der App stehen zusammen in einer Zeile. */","/* Zusammenfassung eines Fensters (j = 0, 1, 2): abgegeben, abgelaufen, vergleichbar ; und getrennt davon die Übungen je Reihe. Die Bahnhöfe der App stehen zusammen in einer Zeile. */")
tausch("const R = zreihen(), F = FRIST[j], fest = zfest().filter(e => e.j === j), fv = fest.filter(e => e.stand === 'verglichen'), app","const R = zreihen(), F = FRIST[j], abL = zfest().filter(e => e.j === j && !e.doppelt), fest = abL.filter(e => e.stand !== 'ohne'), fv = fest.filter(e => e.stand === 'verglichen'), app")
a=t.index("  return { j, frist: F, fest: { n: fest.length"); b=t.index("/* Der Grund, wenn eine Reihe für eine Frist keinen Vergleich hat")
t=t[:a]+"""  const vorbei = fest.filter(e => e.stand !== 'offen'), wochen = new Set(fv.map(e => e.von)).size, uN = su(zeilen, q => q.probe.n), uS = su(zeilen, q => q.n);
  return { j, frist: F, fen: zfen(j), rueck: zeilen, abL,
    /* von der App vorher geschrieben */
    ab: { n: fest.length, abgelaufen: vorbei.length, vergleichbar: fv.length, luecke: vorbei.length - fv.length, ohne: abL.length - fest.length, wochen, erster: zerster(j, fest), genau: wochen >= GENAU_AB ? zstat(fv) : null },
    /* heute nachgerechnet: n = mit Ergebnis ; gesichert = die Wochen davor standen am Vorhersagetag schon so in der App ; spaet = sie kamen später oder wurden geändert (oder es ist nicht belegbar) */
    uebung: { n: uN, gesichert: uS, spaet: uN - uS }, vergleiche: fv.length };
}
/** Die Genauigkeit in einem Satz: k = nicht (kein vergleichbarer Fall) · wenig (unter 5 Wochen) · gemessen. Nur „gemessen“ nennt eine Zahl. */
function zgenau(Z) {
  const A = Z.ab, F = Z.frist, E = A.erster; if (A.genau) return { k: 'gemessen', wort: `im Mittel ${std(A.genau.mittel)} daneben`, satz: `Das sind ${zpct(A.genau.pct)} der Ansage, gemessen an ${zahl(A.vergleichbar, 'Fall', 'Fällen')} aus ${zahl(A.wochen, 'Woche', 'Wochen')}. Größte Abweichung: ${std(A.genau.max)}.` };
  if (A.vergleichbar) return { k: 'wenig', wort: 'noch keine Aussage', satz: `Verglichen ${A.wochen === 1 ? 'ist erst 1' : `sind erst ${A.wochen}`} von ${GENAU_AB} nötigen Wochen. Die Abweichungen stehen bei den abgegebenen Vorhersagen.` };
  const wann = E.tag ? `Erster Vergleich ab ${deT(E.tag)}${E.da ? '' : `: Die App schreibt ihre Vorhersage immer für die Zeit ab dem nächsten Montag, das ist der ${deT(E.von)}`}.` : zdatStand() === 'ng' ? 'Das Register der App ist nicht gelesen.' : `Die App schreibt für ${F.t} noch keine Vorhersage: Darum gibt es noch keinen Tag für den ersten Vergleich.`;
  return { k: 'nicht', wort: 'nicht gemessen', satz: `${A.luecke ? `${zahl(A.luecke, 'Frist ist', 'Fristen sind')} abgelaufen, aber das Ergebnis ist noch nicht vollständig gemessen. ` : ''}Nötig sind ${znoetig(Z.j)} gemessene Wochen: ${REGEL_MIN} vor der Vorhersage und ${F.n} danach. ${wann}` };
}
"""+t[b:]
# --- der Grund bei den Übungen
a=t.index("/* Der Grund, wenn eine Reihe für eine Frist keinen Vergleich hat"); b=t.index("/* Alle Einträge des Registers, neueste zuerst: festgehalten, Rückrechnung, heute. */")
t=t[:a]+"""/* Warum eine Reihe für dieses Fenster keine Übung mit Ergebnis hat, oder warum ihre Übungen nicht gesichert sind. */
function zgrund(q, j) {
  const F = FRIST[j], P = q.probe || { n: 0, ungesichert: 0 }, t = [];
  if (!P.n) t.push(`${zahl(q.wochen, 'gemessene Woche', 'gemessene Wochen')}, nötig sind ${REGEL_MIN + F.n} (${REGEL_MIN} davor, ${F.n} danach)`);
  else if (P.ungesichert) t.push(`${P.n === 1 ? 'Die Daten' : P.ungesichert === P.n ? 'Bei allen ' + P.n + ' kamen Daten' : `Bei ${P.ungesichert} von ${P.n} kamen Daten`} der Wochen davor ${P.n === 1 ? 'kamen ' : ''}erst nach dem Vorhersagetag in die App oder wurden danach geändert`);
  if (q.luecke) t.push(`${zahl(q.luecke, 'Übung hat', 'Übungen haben')} eine gesicherte Grundlage, aber kein Ergebnis: Für die Zielwoche fehlen die Meldungen`);
  if (q.offen) t.push(`${zahl(q.offen, 'Übung', 'Übungen')} mit gesicherter Grundlage ${q.offen === 1 ? 'läuft' : 'laufen'} noch bis ${deT(q.offenAb)}`);
  return t.join('. ');
}
"""+t[b:]
tausch("/* Alle Einträge des Registers, neueste zuerst: festgehalten, Rückrechnung, heute. */","/* Alle Einträge des Registers, neueste zuerst: abgegeben, Übungen, heute. */")
open(P,'w',encoding='utf-8').write(t); print('ok',len(t))
