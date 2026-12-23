// ============================================================
//  JOSAN UND ZWILLING, EIN KOPF · EINE FRAGE NACH EINER SORTE (S1-FRAGEN, 23.12.2026, vu par MA-2). PUR.
//  « Welchem Team fehlt ein Fahrzeug? », « Welche Rechte fehlen? » : la Lage du même profil connaît la réponse, Josan donnait une liste générale.
//  Ici : les entrées de LA liste (liegt.js, zwillingNeu/kern/liste.js) dont la règle est celle de la question. Même nombre que la Lage, rien n'est compté à part.
//  Rien trouvé : « in deiner Lage », jamais « nirgends ». Pas encore lu : dit, jamais 0. Une sorte de plus = une ligne ; jamais une sorte de la paie.
// ============================================================
import { flach } from './frage.js'
import { regelVon } from '../../../lib/entscheidungen.js'
import { DROLE_LABEL } from '../../../lib/roles.js'

const L = (x) => (Array.isArray(x) ? x : []), Z = (n, e, v) => `${n.toLocaleString('de-DE')} ${n === 1 ? e : v}`
export const THEMEN = Object.freeze({
  rechnung_ueberfaellig: { regeln: ['rechnung_ueberfaellig'], wann: /^welche rechnung(en)? (ist|sind)( noch| schon| gerade)* uberfallig$|^(welche|gibt es|haben wir)( noch)? uberfallige[n]? rechnung(en)?$/, beispiel: 'Welche Rechnung ist überfällig?', eins: 'Rechnung ist überfällig', viele: 'Rechnungen sind überfällig', keine: 'keine überfällige Rechnung', gesternFalsch: true },
  fahrzeug_fehlt: { regeln: ['fahrzeug_bedarf'], wann: /^(welche[mrns]? (team|teams|schicht|schichten|einsatz|einsatzen|baustelle|baustellen)|wo|wem) (fehlt|fehlen)( noch| gerade)*( (ein|das|die))? (fahrzeug|fahrzeuge|auto|autos|wagen|bus)$/, beispiel: 'Welchem Team fehlt ein Fahrzeug?', eins: 'Einsatz hat noch kein passendes Fahrzeug', viele: 'Einsätze haben noch kein passendes Fahrzeug', keine: 'kein Einsatz ohne Fahrzeug' },
  projekt_ausgeschoepft: { regeln: ['lv_alarm', 'lv_waechter'], wann: /^(welche[s]? (projekt|projekte|los|lose|auftrag|auftrage) (ist|sind)|ist ein projekt)( bald| fast| schon)* (ausgeschopft|aufgebraucht|verbraucht)$/, beispiel: 'Welches Projekt ist fast ausgeschöpft?', eins: 'Meldung zu fast ausgeschöpften Projekten', viele: 'Meldungen zu fast ausgeschöpften Projekten', keine: 'kein Projekt, das fast ausgeschöpft ist' },
  rechte_fehlen: { regeln: ['traeger_ohne_recht'], wann: /^(welche rechte fehlen|wem (fehlt|fehlen)( noch)?( ein| die)? (recht|rechte)|wo fehl(t|en)( ein| die)? rechte?|(gibt es )?fehlende rechte)$/, beispiel: 'Welche Rechte fehlen?', eins: 'Person kann ihren Schritt nicht öffnen, ihr fehlt das Recht', viele: 'Personen können ihren Schritt nicht öffnen, ihnen fehlt das Recht', keine: 'kein fehlendes Recht', gesternFalsch: true },
})
/** → id de THEMEN, ou null */
export function themaFrage(text) { const n = flach(text); return (n && Object.keys(THEMEN).find((k) => THEMEN[k].wann.test(n))) || null }

/** Sans la mesure du jumeau (zwilling:nach_planspiel_1223 éteinte), une Lage vide n'est pas un « rien » : la réponse d'hier, ou, là où elle disait autre chose que la question, « nicht gelesen ». */
export const themaOhneLage = (id) => (THEMEN[id].gesternFalsch ? { sprache: 'de', art: 'antwort', saetze: [{ text: 'Das ist hier gerade nicht gelesen.', kopf: true }, { text: 'Das heißt nicht, dass es nichts gibt.', grenze: true }], gesten: [] } : null)
const zustaendig = (t) => { const r = regelVon(t.regeln[0]), p = r && r.besitzer; return p && DROLE_LABEL[p] ? `Dein Profil sieht vielleicht nicht alles. Zuständig ist ${DROLE_LABEL[p]}.` : '' }

/** @param l la liste du profil ; @param hilfe { offen(l), karte(e), gesten(l) } de liegt.js → la forme de l'assistant */
export function themaForm(id, l, { offen, karte, gesten, wort, max = 6 }) {
  const t = THEMEN[id], gehoert = (e) => t.regeln.includes(e.regel), da = [...L(l.eintraege), ...L(l.danach)].filter(gehoert), n = da.reduce((s, e) => s + (e.anzahl || 1) - (e.vorab || 0), 0)
  const themen = t.regeln.map((r) => wort(r)).filter(Boolean), ungelesen = L(l.nichtGelesen).filter((x) => themen.includes(x)), laedt = offen(l) || ungelesen.length > 0
  const teil = L(l.gruppen).some((g) => gehoert(g) && /mindestens/.test(g.einheit || '')), kopf = n ? `${laedt ? 'Noch nicht alles gelesen. Bisher: ' : teil ? 'Mindestens ' : ''}${Z(n, t.eins, t.viele)}.` : laedt ? 'Das ist gerade noch nicht gelesen.' : `In deiner Lage steht gerade ${t.keine}.`
  const vorn = da.slice(0, max), spaeter = L(l.vertagt).filter(gehoert).length
  return { sprache: 'de', art: 'antwort', saetze: [{ text: kopf, kopf: true }, ...vorn.map((e) => ({ text: '', block: 'zwilling_thema', karte: karte(e) })),
    ...[da.length > max ? `${Z(da.length - max, 'weitere Zeile steht', 'weitere Zeilen stehen')} in deiner Lage.` : '', teil ? 'Dein Profil sieht hier nicht alles. Es können mehr sein.' : '', spaeter ? `Auf später gelegt: ${spaeter}.` : '', !n && laedt ? `Nicht gelesen: ${(ungelesen.length ? ungelesen : L(l.nichtGelesen)).join(', ') || 'deine Lage'}.` : '', !n && !laedt ? zustaendig(t) : '', 'Quelle: deine Lage.'].filter(Boolean).map((text) => ({ text, grenze: true })),
  ], gesten: gesten({ ...l, vorn }) }
}
