// Weitere Räume für drei Häuser der Stadt (compte 4, C4-LOTS-VILLE, 23.12.2026). Rein. Was die Lose Wirtschaft P2/P3 und Prognose P2/P3 in der bisherigen Ansicht
// zeigen, liegt hier in der neuen Stadt: Finanzen « Weg des Geldes », Statistik « Geplant und erreicht », Zwilling « Was eingetroffen ist » und « Versprochen und gehalten ».
// Kein Betrag und keine Stunde wird hier gerechnet: geldweg.js, wirkung.js, rueckblick.js, promise.js liefern sie ; hier entstehen nur Räume und Zeilen.
// Was vorbei und gemessen ist, wartet auf niemanden: es zählt nie als « wartet » (sonst stiege die Zahl des Hauses, ohne dass jemand etwas tun kann).
// Eine Lesung, die fehlt, macht den Raum leer mit « Nicht gelesen. », nie mit « nichts da ».
import { stufenVon, RAEUME as GELDRAEUME } from '../../../planspiel1215/host/plan1222/wirtschaft/geldweg.js'
import { fehlerText, ohneText } from '../../../planspiel1215/host/plan1222/ville-prognose/rueckhaus.js'
import { gruppiere } from '../../../planspiel1215/host/plan1222/ville-prognose/rueckblick.js'
import { minutenText, zeitText } from '../../../planspiel1215/host/plan1222/ville-prognose/modell.js'
import { euro } from '../../../planspiel1215/lesen/innen/modell1222/domaenen/_w3.js'

const L = (x) => (Array.isArray(x) ? x : []), NG = 'Nicht gelesen.', ZEILEN = 12
const zahl = (n, eins, viele) => `${n.toLocaleString('de-DE')} ${n === 1 ? eins : viele}`
const plus = (n) => (n > 0 ? '+' : '') + euro(n)
const raum = (id, name, moebel, text, leer) => ({ id, name, moebel, text, leer })
/** Name der Baustelle → ihre Kennung in der Stadt: die Zeile führt dorthin. */
const linkVon = (baustellen) => { const m = new Map(L(baustellen).map((b) => [String(b.name).trim().toLowerCase(), 'baustelle:' + b.id])); return (...n) => [...new Set(n.flat().map((x) => m.get(String(x || '').trim().toLowerCase())).filter(Boolean))] }
/** Den ganzen Verlauf liest nicht jedes Profil (Regel des Servers): dann heißt leer nicht « keine Entscheidung ». */
const NUR = ' Du siehst hier, was dein Profil im Verlauf lesen darf.', NUR_LEER = 'Für dein Profil ist hier keine Entscheidung sichtbar.'
const mehrSatz = (n) => (n > 0 ? ` ${zahl(n, 'weitere Zeile ist', 'weitere Zeilen sind')} gezählt, aber nicht gezeigt.` : '')

/* Finanzen: eine Zeile je Projekt, ihre sechs Schritte als Weg. Über Budget und Defizit zuerst. */
const WEG = { ok: 'ja', offen: 'offen', blockiert: 'nein', ohne: 'ohne' }, NAME = Object.fromEntries(GELDRAEUME.map((r) => [r.id, r.name]))
export function geldRaum({ bild, gebunden = null, baustellen = [] }) {
  const kopf = raum('geldweg', 'Weg des Geldes', 'tresor', 'Jedes Projekt vom Vertrag bis zum Ergebnis: vereinbart, geplant, gebunden, erbracht, Abweichung, Bilanz.', '')
  if (!bild || !Array.isArray(bild.projekte)) return { stufen: [{ ...kopf, leer: NG }], objekte: [] }
  const link = linkVon(baustellen), karten = [...bild.projekte, ...L(bild.ohneProjekt)]
  const zeilen = karten.map((k, i) => {
    const S = stufenVon(k, gebunden, bild.quellen || {}), von = (id) => S.find((s) => s.id === id), rot = S.filter((s) => s.zustand === 'blockiert'), ab = von('abweichung'), bi = von('bilanz')
    const fehlt = [...new Set(S.flatMap((s) => s.fehlt))], halt = rot[0] || S.find((s) => s.zustand === 'offen') || null
    return { rang: (rot.length ? 0 : halt ? 1 : 2) * 1e6 + i, o: {
      id: 'geldweg:' + k.id, art: 'projekt', name: k.titel, stufe: 'geldweg', zustand: rot.length ? 'offen' : halt ? 'ohne' : 'ok',
      unter: rot.length ? rot.map((s) => `${NAME[s.id]}: ${s.kurz}`).join(' · ') : `${NAME.bilanz}: ${bi.kurz}`, kurz: rot.length ? rot[0].kurz : bi.kurz, grund: halt ? `${NAME[halt.id]}: ${halt.grund || halt.kurz}` : '',
      verantwortlich: rot.length ? 'Geschäftsführung' : halt && ['vertrag', 'geplant', 'gebunden'].includes(halt.id) ? 'Projektleitung' : halt ? 'Statistik und Rechnung' : '', frist: null, stunden: null,
      bedingungen: [], weg: S.map((s) => ({ name: NAME[s.id], text: s.kurz, zustand: WEG[s.zustand] || 'ohne' })), links: link(L(k.projektBaustellen), L(k.baustellen)), gesten: [],
      fuenf: { geplant: [['Vertrag', 'vertrag'], ['Budget', 'geplant']].map(([n, i]) => (/fehlt/.test(von(i).kurz) ? von(i).kurz : `${n} ${von(i).kurz}`)).join(', '), getan: von('erbracht').getan || von('erbracht').kurz, beweise: bi.getan || 'Noch kein Erlös gebucht', fehlt: fehlt.join('. ') || 'Nichts',
        geste: rot.length ? `${NAME[rot[0].id]} klären: ${ab.getan || rot[0].grund}` : fehlt.length ? `Eintragen: ${fehlt[0]}` : 'Nichts zu tun' },
    } }
  }).sort((a, b) => a.rang - b.rang)
  // was gebunden ist und zu keinem Projekt gehört, wird genannt: sonst wirkt die Summe vollständig
  const orte = new Set(karten.flatMap((k) => [...L(k.projektBaustellen), ...L(k.baustellen)]).map((b) => String(b).trim().toLowerCase())), frei = gebunden ? [...gebunden.posten, ...gebunden.offen].filter((p) => !p.baustelle || !orte.has(String(p.baustelle).trim().toLowerCase())) : []
  const rest = frei.length ? ` Gebunden, aber keinem Projekt zugeordnet: ${frei.slice(0, 3).map((p) => p.was + (p.betrag != null ? ` ${euro(p.betrag)}` : `, ${p.fehlt} fehlt`)).join('; ')}${frei.length > 3 ? ` und ${frei.length - 3} weitere` : ''}.` : ''
  return { stufen: [{ ...kopf, text: kopf.text + rest + mehrSatz(zeilen.length - ZEILEN), leer: 'Noch ist kein Projekt angelegt.' }], objekte: zeilen.slice(0, ZEILEN).map((z) => z.o) }
}

/* Statistik: Befund, Ursache und Wirkung bleiben drei verschiedene Dinge (wirkung.js). */
export function wirkungRaum({ tabelle: T, baustellen = [] }) {
  const kopf = raum('wirkung', 'Geplant und erreicht', 'tafel', 'Was eine Entscheidung bringen sollte und was danach gemessen wurde. Ein Befund ist noch keine Ursache, eine Ursache noch keine Wirkung in Euro.', '')
  if (!T || T.nichtGelesen.length > 1) return { stufen: [{ ...kopf, leer: NG }], objekte: [] }
  const link = linkVon(baustellen), lohn = T.lohn ? ` ${zahl(T.lohn, 'Eintrag betrifft', 'Einträge betreffen')} den Lohn und ${T.lohn === 1 ? 'steht' : 'stehen'} hier nicht.` : '', ng = T.nichtGelesen.length ? ` ${T.nichtGelesen[0]}: nicht gelesen.` : ''
  const objekte = T.zeilen.slice(0, ZEILEN).map((z) => {
    const { festgestellt: f, ursache: u, veraenderung: v, wirkung: w } = z, gemessen = w.gemessen != null
    return { id: `wirkung:${z.baustelle}:${z.motiv}`, art: 'beleg', name: `${z.baustelle}: ${z.motiv}`, stufe: 'wirkung', zustand: gemessen && (w.abstand == null || w.abstand >= 0) ? 'ok' : 'ohne',
      unter: gemessen ? `${plus(w.gemessen)} je Monat gemessen` : 'Wirkung noch nicht nachgewiesen', kurz: gemessen ? `${plus(w.gemessen)} je Monat` : 'nicht nachgewiesen', grund: w.abstand != null && w.abstand < 0 ? `${euro(-w.abstand)} je Monat weniger als geplant` : '',
      verantwortlich: 'Statistik und Rechnung', frist: null, stunden: null, bedingungen: [], weg: null, links: link(z.baustelle), gesten: [], fuenf: {
        geplant: w.geplant != null ? `${euro(w.geplant)} je Monat` : w.faelle ? 'Ohne Betrag entschieden' : 'Noch keine Entscheidung',
        getan: [f.faelle ? `${zahl(f.faelle, 'Befund', 'Befunde')}${f.betrag != null ? ` über ${euro(f.betrag)}` : ', Betrag unbekannt'}` : 'Kein Befund', w.faelle && `${w.mit} von ${zahl(w.faelle, 'Entscheidung', 'Entscheidungen')} gemessen`].filter(Boolean).join(', '),
        beweise: !u.belegt && !u.vermutet ? 'Ursache nicht erfasst' : !u.belegt ? 'Ursache nur vermutet' : `Ursache mit ${zahl(u.belege, 'Beleg', 'Belegen')} belegt${u.vermutet ? `, ${zahl(u.vermutet, 'Fall', 'Fälle')} nur vermutet` : ''}`,
        fehlt: [w.ohne && `Messung bei ${zahl(w.ohne, 'Entscheidung', 'Entscheidungen')}`, u.vermutet && 'Beleg für die Ursache', v.ohneBeleg && `${zahl(v.ohneBeleg, 'Abschluss', 'Abschlüsse')} ohne belegte Ursache`].filter(Boolean).join('. ') || 'Nichts',
        geste: w.ohne ? 'Wirkung in der Statistik eintragen' : !w.faelle ? 'Über den Befund entscheiden' : u.vermutet ? 'Ursache belegen' : 'Nichts zu tun' } }
  })
  return { stufen: [{ ...kopf, text: kopf.text + lohn + ng + mehrSatz(T.zeilen.length - ZEILEN), leer: 'Noch kein Befund und keine Entscheidung erfasst.' }], objekte }
}

/* Zwilling: die Vorhersage vom Montag gegen das, was kam ; und jede übernommene Entscheidung gegen ihr Versprechen. */
const vergleich = (g, art, link) => {
  const da = g.verglichen > 0, wo = art === 'lage'
  return { id: `rueck:${art}:${g.name}`, art: wo ? 'ablauf' : 'baustelle', name: wo ? `Lage am Montag: ${g.name}` : g.name, stufe: 'eingetroffen', zustand: 'ohne',
    unter: da ? `${minutenText(g.prognose)} Ausfall vorhergesagt, ${minutenText(g.ist)} eingetroffen` : 'Kein Vergleich möglich', kurz: !da ? 'kein Vergleich' : g.uebersehen ? `${g.uebersehen} ohne Warnung` : g.ist ? `${minutenText(g.ist)} verloren` : 'nichts verloren',
    grund: g.uebersehen ? `${zahl(g.uebersehen, 'Schicht', 'Schichten')} ohne Warnung verloren, zusammen ${minutenText(g.uebersehenMinuten)}` : '', verantwortlich: '', frist: null, stunden: null, bedingungen: [], weg: null, links: wo ? [] : link(g.name), gesten: [],
    fuenf: { geplant: da ? `${minutenText(g.prognose)} Ausfall vorhergesagt` : 'Keine Schätzung: zu wenige gleiche Fälle', getan: [da && `${minutenText(g.ist)} verloren`, da && fehlerText(g).replace(/\.$/, ''), ohneText(g)].filter(Boolean).join('. ') || 'Kein Vergleich möglich',
      beweise: `${g.verglichen} von ${zahl(g.faelle, 'Schicht', 'Schichten')} verglichen. ${g.treffer} richtig gewarnt, ${g.fehlalarm} umsonst gewarnt, ${g.uebersehen} ohne Warnung verloren`,
      fehlt: [g.offen && `${zahl(g.offen, 'Ergebnis', 'Ergebnisse')} noch offen`, g.ohne && `${zahl(g.ohne, 'Schicht', 'Schichten')} ohne Schätzung`].filter(Boolean).join('. ') || 'Nichts', geste: 'Nichts zu tun' } }
}
export function eingetroffenRaum({ bilanz: B, baustellen = [] }) {
  const kopf = raum('eingetroffen', 'Was eingetroffen ist', 'radar', 'Die Vorhersage vom Montag, 05:40 Uhr, gegen das, was wirklich kam.', '')
  if (!B) return { stufen: [{ ...kopf, leer: NG }], objekte: [] }
  if (!B.wochen.length) return { stufen: [{ ...kopf, leer: 'Noch keine abgeschlossene Woche gelesen. Ohne sie lässt sich nichts vergleichen.' }], objekte: [] }
  const x = B.gesamt, link = linkVon(baustellen), Z = B.wochen.flatMap((w) => w.zeilen), ort = gruppiere(Z, 'baustelle'), lage = gruppiere(Z, 'grund')
  const text = `${kopf.text} ${zahl(B.wochen.length, 'Woche', 'Wochen')}: ${x.prognose == null ? 'kein Vergleich möglich.' : `${minutenText(x.prognose)} vorhergesagt, ${minutenText(x.ist)} eingetroffen. ${fehlerText(x)}`} ${ohneText(x) || ''} Der Unterschied ist gemessen, die Ursache nicht.`
  return { stufen: [{ ...kopf, text: text.replace(/ {2,}/g, ' ') + mehrSatz(Math.max(0, ort.length - ZEILEN)), leer: 'Nichts zu vergleichen.' }], objekte: [...ort.slice(0, ZEILEN).map((g) => vergleich(g, 'ort', link)), ...lage.slice(0, 8).map((g) => vergleich(g, 'lage', link))] }
}

const URTEIL = { offen: ['ohne', 'kommt noch'], gehalten: ['ohne', 'gehalten'], teilweise: ['ohne', 'zum Teil gehalten'], nicht: ['ohne', 'nicht gehalten'], ohne: ['ohne', 'nicht vergleichbar'] }, REIHE = ['nicht', 'teilweise', 'offen', 'gehalten', 'ohne']
export function versprochenRaum({ versprechen: v, tage, teil = false }) {
  const kopf = raum('versprochen', 'Versprochen und gehalten', 'runde', `Übernommene Entscheidungen der letzten ${tage} Tage: versprochene Stunden gegen das, was nach der Schicht gearbeitet war. Auch anderes kann gewirkt haben: Der Vergleich zeigt das Ergebnis, nicht die Ursache.`, '')
  if (!v) return { stufen: [{ ...kopf, leer: NG }], objekte: [] }
  const l = [...v.faelle].sort((a, b) => REIHE.indexOf(a.urteil) - REIHE.indexOf(b.urteil) || (b.ts || 0) - (a.ts || 0))   // garde:null-ok tri seulement
  const objekte = l.slice(0, ZEILEN).map((f) => { const [zustand, wort] = URTEIL[f.urteil]
    return { id: 'versprechen:' + f.id, art: 'antrag', name: f.titel, stufe: 'versprochen', zustand, unter: f.ts == null ? 'Zeitpunkt nicht gelesen' : `entschieden am ${zeitText(f.ts)}`, kurz: f.geliefert != null ? `${minutenText(f.geliefert)} von ${minutenText(f.versprochen)}` : wort, grund: f.grund || '', verantwortlich: '', frist: null, stunden: null, bedingungen: [], links: [], gesten: [],
      weg: [{ name: 'Versprochen', text: f.versprochen == null ? 'keine Stunden genannt' : minutenText(f.versprochen), zustand: f.versprochen == null ? 'ohne' : 'ja' }, { name: 'Schicht vorbei', text: f.bis ? `erst am ${zeitText(f.bis)}` : '', zustand: f.bis ? 'offen' : f.schichten ? 'ja' : 'ohne' }, { name: 'Gehalten', text: wort, zustand: { gehalten: 'ja', nicht: 'nein', teilweise: 'nein' }[f.urteil] || 'ohne' }],
      fuenf: { geplant: f.versprochen == null ? 'Keine Stunden versprochen' : `${minutenText(f.versprochen)} weniger verloren`, getan: f.urteil === 'offen' ? `Noch offen bis ${zeitText(f.bis)}` : f.verloren == null ? 'Nicht gelesen' : f.verloren ? `${minutenText(f.verloren)} von ${minutenText(f.minuten)} gingen verloren` : f.grund || `Alle ${minutenText(f.minuten)} wurden gearbeitet`,
        beweise: L(f.wo).join('. ') || 'Schicht nicht gespeichert', fehlt: f.grund || (f.urteil === 'offen' ? 'Das Ende der Schicht' : 'Nichts'), geste: 'Nichts zu tun' } } })
  const lehre = v.lehren.slice(0, 2).map((x) => ` ${x.satz} ${x.vorschlag}`).join('')
  return { stufen: [{ ...kopf, text: kopf.text + lehre + (v.unvollstaendig ? ' Der Verlauf ist nicht vollständig gelesen.' : '') + (teil && l.length ? NUR : '') + mehrSatz(l.length - ZEILEN), leer: teil ? NUR_LEER : 'In dieser Zeit wurde keine Entscheidung zu einer Schicht übernommen.' }], objekte }
}

/* Zwilling: jede entschiedene Schicht mit ihren sieben Schritten, jeder nach SEINER Quelle (ville-passation/wirkung.js, AU-8.7). Eine gelungene Eingabe beweist nur sich selbst. */
const SCHRITT = { fertig: 'ja', hier: 'offen', offen: 'offen', fehlt: 'nein', ungelesen: 'ohne' }
export function schritteRaum({ faelle: F, baustellen = [], teil = false }) {
  const kopf = raum('entschieden', 'Entschieden', 'akten', 'Jede entschiedene Schicht von der Probe bis zum Nachweis, Schritt für Schritt.', '')
  if (!F) return { stufen: [{ ...kopf, leer: NG }], objekte: [] }
  const link = linkVon(baustellen), l = [...F.faelle].sort((a, b) => b.eng - a.eng)
  const objekte = l.slice(0, ZEILEN).map((f) => {
    const fehlt = f.raeume.find((r) => r.stand === 'fehlt'), jetzt = fehlt || f.raeume.find((r) => r.stand === 'hier') || f.raeume.find((r) => r.stand === 'offen') || null, R = f.rest
    return { id: 'entschieden:' + f.id, art: 'schicht', name: f.titel, stufe: 'entschieden', zustand: fehlt ? 'offen' : f.raeume.slice(0, 6).every((r) => r.stand === 'fertig') ? 'ok' : 'ohne', unter: [f.zeit, jetzt && `${jetzt.titel}: ${jetzt.text}`].filter(Boolean).join(' · '), kurz: `${f.fertig} von ${f.raeume.length} Schritten`, grund: fehlt ? fehlt.text : '', verantwortlich: 'Einsatzleitung', frist: null, stunden: null, bedingungen: [], links: [...(f.objekt ? link(f.titel.replace(/, [^,]*$/, '')) : [])], gesten: [],
      weg: f.raeume.map((r) => ({ name: r.titel, text: r.text, zustand: SCHRITT[r.stand] || 'ohne' })),
      fuenf: { geplant: f.raeume[0].text, getan: f.raeume[1].text, beweise: f.raeume[5].text, fehlt: R ? [R.fehler.length && `Nicht gegangen: ${R.fehler.join(', ')}`, R.still.length && `Nicht begonnen: ${R.still.join(', ')}`].filter(Boolean).join('. ') || 'Nichts' : fehlt ? fehlt.text : 'Nichts', geste: R ? 'Den Rest der Entscheidung noch einmal ausführen' : jetzt ? `Als Nächstes: ${jetzt.titel}` : 'Nichts zu tun' } }
  })
  return { stufen: [{ ...kopf, text: kopf.text + (F.ohneSchicht ? ` ${zahl(F.ohneSchicht, 'Entscheidung nennt', 'Entscheidungen nennen')} keine Schicht.` : '') + (teil && l.length ? NUR : '') + mehrSatz(l.length - ZEILEN), leer: teil ? NUR_LEER : 'In den letzten Tagen wurde keine Schicht entschieden.' }], objekte }
}

/* Geschäftsführung: Kritisches einer abwesenden Person geht direkt an die Leitung (ville-passation/traeger.js#eilige, AU-10.C11). Der Vorgang bleibt bei EINEM Träger. */
export function eilRaum({ matrix, ketten, eilige, wort = (p) => p }) {
  const kopf = raum('eilt', 'Eilt, Zuständige fehlen', 'telefon', 'Kritische Aufgaben, deren zuständige Person heute abwesend ist. Sie warten nicht auf die Vertretung.', '')
  if (!Array.isArray(matrix) || !Array.isArray(ketten)) return { stufen: [{ ...kopf, leer: NG }], objekte: [] }
  const weg = matrix.filter((m) => m && m.abwesend === true && m.profil !== 'chefin' && m.profil !== 'lohn'), ng = matrix.filter((m) => m && m.abwesend == null).length
  const objekte = weg.flatMap((m) => eilige(ketten, m.profil).map((e) => ({ id: 'eilt:' + e.id, art: 'ablauf', name: `${e.name}: ${e.schritt}`, stufe: 'eilt', zustand: 'blockiert', unter: `${wort(m.profil)} ist heute abwesend`, kurz: 'eilt', grund: m.vertretung ? `${wort(m.profil)} fehlt, Vertretung: ${wort(m.vertretung)}` : `${wort(m.profil)} fehlt, ohne Vertretung`, verantwortlich: 'Geschäftsführung', frist: null, stunden: null, bedingungen: [], weg: null, links: [], gesten: [],
    fuenf: { geplant: `Schritt „${e.schritt}“ von ${wort(m.profil)}`, getan: 'Noch offen', beweise: 'Aufgabe mit Priorität kritisch, Person heute abwesend', fehlt: 'Jemand, der heute handelt', geste: 'Aufgabe heute selbst übernehmen oder zuweisen' } })))
  return { stufen: [{ ...kopf, text: kopf.text + (ng ? ` Bei ${zahl(ng, 'Profil', 'Profilen')} ist die Abwesenheit nicht gelesen.` : '') + mehrSatz(objekte.length - ZEILEN), leer: 'Keine kritische Aufgabe liegt bei einer abwesenden Person.' }], objekte: objekte.slice(0, ZEILEN) }
}

/* Zwilling: was der Server nach zwei Fehlern hintereinander angehalten hat (zwilling:aussetzen_1222, AU-6.9). Der Raum ist nur da, wenn etwas ausgesetzt ist ; wieder einstellen kann es die Geschäftsführung in der App.
   Der Satz „Vom Server angehalten“ ist auch das Zeichen für die Seite (seite/autopilot.js, WIEDER): daran erkennt sie die Karte. */
export function ausgesetztRaum(ausgesetzt) {
  const l = L(ausgesetzt); if (!l.length) return { stufen: [], objekte: [] }
  const kopf = raum('ausgesetzt', 'Ausgesetzt', 'tafel', 'Zweimal hintereinander nicht gelungen: Der Zwilling schlägt es nur noch vor und macht es nicht mehr selbst.', '')
  return { stufen: [{ ...kopf, text: kopf.text + mehrSatz(l.length - ZEILEN) }], objekte: l.slice(0, ZEILEN).map((a) => {
    const seit = a.geaendertAm == null ? 'Zeitpunkt nicht gelesen' : `seit ${zeitText(Math.floor(a.geaendertAm / 60000))}`, vorher = a.vorher == null ? 'Stufe davor nicht gelesen' : `Stufe ${a.vorher}`
    return { id: 'ausgesetzt:' + a.id, art: 'ablauf', name: a.titel, stufe: 'ausgesetzt', zustand: 'offen', unter: `${seit} · schlägt nur noch vor`, kurz: 'ausgesetzt', grund: 'Zweimal hintereinander nicht gelungen', verantwortlich: 'Geschäftsführung', frist: null, stunden: null, bedingungen: [], weg: null, links: [], gesten: [{ name: 'Zwilling-Steuerung öffnen' }],
      fuenf: { geplant: a.vorher == null ? vorher : `${vorher}, bevor er ausgesetzt wurde`, getan: 'Zwei Versuche hintereinander, beide nicht gelungen', beweise: `Vom Server angehalten, ${seit}`, fehlt: 'Der Grund des Fehlers', geste: 'Fehler klären, den Schritt bis dahin selbst machen, dann die Stufe wieder einstellen' } }
  }) }
}

/** Die Räume an das Haus der App hängen: die eigenen bleiben, wie sie sind, und behalten ihre Nummer. */
export const mitPlus = (m, p) => (m && m.achse && p && p.stufen.length ? { ...m, achse: { ...m.achse, stufen: [...m.achse.stufen, ...p.stufen] }, objekte: [...L(m.objekte), ...p.objekte] } : m)
export const zusammen = (...l) => ({ stufen: l.flatMap((x) => x.stufen), objekte: l.flatMap((x) => x.objekte) })
