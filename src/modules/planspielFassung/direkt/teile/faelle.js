// Les Fälle réunis (script d'origine : ausfuhr/f/f8.js) : l'ordre, la gare et le pont de chaque sorte, les liens vers ce qui existe vraiment.
// Livre FAELLE = { stand, heute, kw, anzahl, legende, faelle: [{ rang, …, bahnhof, bruecke, seitDe }], nichtGelesen: [{ sorte, grund }] }.
// Une sorte sans cas aujourd'hui n'est pas dans la liste ; une sorte qu'on n'a pas pu lire est dans `nichtGelesen`.
// Chaque cas porte `lage` (faelle/lage.js) : les sept réponses d'INFO-STANDARD, la clé `lage.ursache` pour regrouper, `lage.dringend` de 1 à 4 pour ranger.
import { L, komma, runde, tagPlus } from '../faelle/hilfe.js'
import { lageBauer } from '../faelle/lage.js'
import { ohneAdressen } from '../ohneAdresse.js'
import { FOLGE_SCHALTER, wegeOrdnen } from '../wegeFolge.js'
import { schalterAn } from '../../../../lib/schalterKarte.js'
import { alsVorschlag } from '../../vorschlagWort.js'

/** Sorte → [gare du Graph, pont de condition]. L'ordre de cette liste est l'ordre à l'écran. */
export const LAGE = new Map(Object.entries({
  'Niemand eingeteilt': ['g2', 'bed.person_regel'], 'Stelle unbesetzt': ['g2', 'bed.person_regel'], 'Kein passendes Fahrzeug': ['g4', 'bed.fahrzeug'], 'Pflicht vor dem Einsatz': ['g2', 'bed.person_regel'],
  'Zusage fehlt': ['g3', null], 'Zusage abgelehnt': ['g3', 'bed.person_regel'], 'Absage gemeldet': ['g3', 'bed.person_regel'], 'TÜV abgelaufen': ['g4', 'bed.fahrzeug'], 'Leistungsnachweis fehlt': ['g5', null], 'Nachweis abgelaufen': ['g2', 'bed.person_regel'],
  'Antrag offen': ['g2', 'bed.person_regel'], Unterkunft: ['g4', 'bed.unterkunft'], 'Material nicht bereit': ['g4', 'bed.material'], 'Fahrzeug benötigt': ['g4', 'bed.fahrzeug'], 'Panne oder Schaden': [null, 'bed.fahrzeug'],
  'Schicht nicht beendet': ['g4', null], 'Leistungsnachweis zu prüfen': ['g5', null], Planänderung: ['g2', 'bed.fahrt'], 'Tankbeleg fehlt': [null, 'bed.kraftstoff'], 'Tankanfrage offen': ['g4', 'bed.kraftstoff'],
  'Rechnung fehlt': ['g7', null], 'Aufgabe überfällig': [null, 'bed.system'], 'Stunden ohne LV-Position': ['g1', null], 'Dokument-Auffälligkeit': [null, null], 'Rolle ohne Recht': [null, 'bed.system'], 'Neuer Auftrag': ['g1', null], Lohn: ['g6', null],
}))
export const LEGENDE = {
  ablaufArt: { läuft: 'echter laufender Vorgang, Stände gemessen', Modell: 'Schritte aus den Abläufen, „jetzt“ aus der Meldung abgeleitet', Katalog: 'Schritte aus dem Katalog der App, „jetzt“ aus dem Signal' },
  schritt: { fertig: 'gemeldet', davor: 'liegt vor dem jetzigen Schritt, nicht gemessen', jetzt: 'hier wartet es', offen: 'kommt danach' }, optionen: 'gerechnet vom Rechenkern der App (nur Kopie, nichts geschrieben)',
}
const text = (d) => (d && d.toISOString ? d.toISOString() : d || null)
/** Une option sans titre ou sans phrase : on les fait de ses étapes et de ses heures, jamais d'un texte inventé. */
function option(o) {
  const n = { ...o }, st = L(o.schritte)
  if (!n.titel) {
    const ps = new Set(st.flatMap((s) => L(s.personen).map((q) => q.personId || q.person)).filter(Boolean)), fz = new Set(st.map((s) => s.fahrzeug && s.fahrzeug.neu !== false && (s.fahrzeug.name || s.fahrzeug)).filter(Boolean))   // un véhicule que l'équipe a déjà ne « kommt » pas « dazu »
    const a = [], klaeren = st.map((s) => s.fahrzeug && s.fahrzeug.neu !== false && (/noch zu bestätigen: (.+)$/.exec(s.fahrzeug.text || '') || [])[1]).find(Boolean)
    if (ps.size) a.push(ps.size === 1 ? '1 Person könnte einspringen' : `${ps.size} Personen könnten einspringen`)
    if (fz.size) a.push(fz.size === 1 ? `${typeof [...fz][0] === 'string' ? [...fz][0] : '1 Fahrzeug'} käme dazu${klaeren ? ` (noch zu klären: ${klaeren})` : ''}` : `${fz.size} Fahrzeuge kämen dazu`)
    n.titel = a.join(', ') || 'Neu einteilen'
  } else n.titel = alsVorschlag(n.titel)
  if (!n.satz) n.satz = o.gerettet != null ? `${komma(o.gerettet)} Std. gerettet, davon ${komma(o.sicher || 0)} Std. sicher und ${komma(runde(o.gerettet - (o.sicher || 0)))} Std. noch zu bestätigen.` : L(o.warum)[0] || null
  return n
}
/** L'assemblage pur. `da` : les ids qui existent dans BAU ; `traeger` : id du Vorgang → qui le porte. */
export function ordnenFaelle(liste, { da, traeger = new Map(), de = (x) => x, lage = null, folge: neueFolge = false }) {
  // Avec la Lage : l'ordre d'INFO-STANDARD (maintenant, aujourd'hui, cette semaine, plus tard ; puis la plus grande perte, puis l'échéance). Sans elle : l'ordre des sortes.
  const folge = [...LAGE.keys()], platz = (f) => { const i = folge.indexOf(f.sorte); return i < 0 ? folge.length : i }
  const fertig = liste.map((f, i) => [f, i]).sort((a, b) => platz(a[0]) - platz(b[0]) || a[1] - b[1]).map(([f]) => {
    const r = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v === undefined ? null : v])), [bahnhof, bruecke] = LAGE.get(f.sorte) || [null, null], t = r.ablauf && r.ablauf.vorgang ? traeger.get(r.ablauf.vorgang) : null
    if (r.objekt && !da.has(r.objekt) && /^(ergebnis|profil)/.test(r.objekt)) r.objekt = L(r.objekte).find((o) => da.has(o)) || null
    r.objekte = L(r.objekte).filter((o) => o && (da.has(o) || /^(unterkunft|aufgabe):/.test(o)))
    r.optionen = L(r.optionen).map(option); if (neueFolge) r.optionen = wegeOrdnen(r.optionen, r.sorte)
     if (t) r.ablauf = { ...r.ablauf, traeger: { name: t.name, text: t.text } }
    r.seit = text(r.seit)
    // une seule date : quand la Schicht est la vraie limite, la ligne dit la même heure que la Lage
    const g = lage ? lage(r) : null, [tag, uhr] = g && g.vorSchicht ? g.bisUm.split('T') : []; if (tag) { r.frist = `${de(tag)}, ${uhr} Uhr`; r.fristIso = g.bisUm }
    return { rang: 0, ...r, bahnhof, bruecke, seitDe: r.seit ? de(r.seit) : null, ...(lage ? { lage: g } : {}) }
  })
  const wort = (x) => x.lage || { dringend: 5 }, zahl = (x) => (typeof x.stunden === 'number' ? x.stunden : 0)   // sort() garde l'ordre des sortes à égalité
  if (lage) fertig.sort((a, b) => wort(a).dringend - wort(b).dringend || zahl(b) - zahl(a) || String(wort(a).bisUm || '9').localeCompare(String(wort(b).bisUm || '9')))
  return fertig.map((f, i) => ({ ...f, rang: i + 1 }))
}
const teilListe = (x) => (Array.isArray(x) ? { faelle: x, nichtGelesen: [] } : { faelle: L(x && x.faelle), nichtGelesen: L(x && x.nichtGelesen) })
export const teil = {
  name: 'faelle', behaelt: true, braucht: ['FAELLE_A', 'FAELLE_B', 'FW', 'BAU', 'ABL'], gern: ['WO', 'FAKT', 'Q'], liefert: ['FAELLE'], tabellen: [],
  async rechne(K) {
    const a = teilListe(K.FAELLE_A), b = teilListe(K.FAELLE_B)
    const da = new Map(Object.values(K.BAU).flatMap((x) => L(((x && x.m) || {}).objekte).map((o) => [o.id, o]))), traeger = new Map(L(K.ABL.punkte).filter((p) => p.traeger).map((p) => [p.id, p.traeger]))
    const wert = (n) => (K.werte.has(n) ? K.werte.get(n) : null), nichtGelesen = [...a.nichtGelesen, ...b.nichtGelesen], woche = L(((wert('Q') || {}).leitstand || {}).weeks).find((x) => String(x && x.tag) === K.FW.WK) || null, baue = lageBauer({ jetzt: K.jetzt, heute: K.heute, sonntag: tagPlus(K.montag, 6), wk: K.FW.WK, welt: (wert('WO') || {}).welt, fakten: wert('FAKT'), objekte: da, profil: K.profil, plan: woche && ((b, d) => { const x = L(woche.blocks)[b]; return x && x.days ? { tp: (x.days[d] || {}).tp, ap: (x.days[d] || {}).ap } : null }) })
    const lage = (f) => { try { return baue(f) } catch (e) { nichtGelesen.push({ sorte: f.sorte, grund: `Lage: ${String((e && e.message) || e).slice(0, 120)}` }); return null } }   // une Lage qui tombe se dit, le cas reste
    const faelle = ordnenFaelle(ohneAdressen([...a.faelle, ...b.faelle]), { da, traeger, de: K.FW.de, lage, folge: schalterAn(FOLGE_SCHALTER) === true })
    return { FAELLE: { stand: new Date(K.jetzt).toISOString(), heute: K.heute, kw: `KW ${K.kw}`, anzahl: faelle.length, legende: LEGENDE, faelle, nichtGelesen } }
  },
}
