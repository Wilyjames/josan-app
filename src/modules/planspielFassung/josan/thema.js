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
  fahrzeug_fehlt: { regeln: ['fahrzeug_bedarf'], wann: /^(welche[mrns]? (team|teams|schicht|schichten|einsatz|einsatzen|baustelle|baustellen)|wo|wem) (fehlt|fehlen)( noch| gerade)*( (ein|das|die))? (fahrzeug|fahrzeuge|auto|autos|wagen|bus)$|^welche[s]? (fahrzeug|fahrzeuge|auto|autos) (brauchen wir|braucht ein team|brauchen die teams)( noch| heute| morgen| diese woche| nachste woche)*$|^(hat|haben) (jedes team|alle teams|jede baustelle)( heute| morgen| diese woche)? (ein|eine|das)? ?(fahrzeug|auto|wagen)$/, beispiel: 'Welchem Team fehlt ein Fahrzeug?', eins: 'Einsatz hat noch kein passendes Fahrzeug', viele: 'Einsätze haben noch kein passendes Fahrzeug', keine: 'kein Einsatz ohne Fahrzeug' },
  projekt_ausgeschoepft: { regeln: ['lv_alarm', 'lv_waechter'], wann: /^(welche[s]? (projekt|projekte|los|lose|auftrag|auftrage) (ist|sind)|ist ein projekt)( bald| fast| schon)* (ausgeschopft|aufgebraucht|verbraucht)$/, beispiel: 'Welches Projekt ist fast ausgeschöpft?', eins: 'Meldung zu fast ausgeschöpften Projekten', viele: 'Meldungen zu fast ausgeschöpften Projekten', keine: 'kein Projekt, das fast ausgeschöpft ist' },
  // seulement pour un profil sans l'écran TÜV : en Vertretung, sa Lage montre le TÜV, alors Josan le dit ; sinon la réponse d'hier (le refus)
  fahrzeug_tuev: { regeln: ['fahrzeug_tuev_laeuft_ab'], nurOhne: 'fzwartung', wann: /^((bei|an|von) )?(welche[mrns]?( (auto|autos|fahrzeug|fahrzeuge|fahrzeugen|wagen|bus))?|wo|wann)\b.*\btuv\b.*$/, beispiel: 'Bei welchem Auto läuft der TÜV ab?', eins: 'Fahrzeug braucht einen neuen TÜV', viele: 'Fahrzeuge brauchen einen neuen TÜV', ohne: ['Fahrzeug hat kein TÜV-Datum', 'Fahrzeuge haben kein TÜV-Datum'], keine: 'kein Fahrzeug mit fälligem TÜV' },
  rechte_fehlen: { regeln: ['traeger_ohne_recht'], wann: /^(welche rechte fehlen|wem (fehlt|fehlen)( noch)?( ein| die)? (recht|rechte)|wo fehl(t|en)( ein| die)? rechte?|(gibt es )?fehlende rechte)$/, beispiel: 'Welche Rechte fehlen?', eins: 'Person kann ihren Schritt nicht öffnen, ihr fehlt das Recht', viele: 'Personen können ihren Schritt nicht öffnen, ihnen fehlt das Recht', keine: 'kein fehlendes Recht', gesternFalsch: true },
})
/** → id de THEMEN, ou null */
export function themaFrage(text) { const n = flach(text); return (n && Object.keys(THEMEN).find((k) => THEMEN[k].wann.test(n))) || null }

/** « … morgen? » : le jour de la question, ou null */
export const themaTag = (text, heute) => { const m = /\b(heute|morgen)\b/.exec(flach(text) || ''); if (!m) return null; const d = new Date(`${heute}T12:00:00Z`); if (m[1] === 'morgen') d.setUTCDate(d.getUTCDate() + 1); return { iso: d.toISOString().slice(0, 10), wort: m[1] === 'heute' ? 'Heute' : 'Morgen' } }
/** Sans la mesure du jumeau (zwilling:nach_planspiel_1223 éteinte), une Lage vide n'est pas un « rien » : la réponse d'hier, ou, là où elle disait autre chose que la question, « nicht gelesen ». */
export const themaOhneLage = (id) => (THEMEN[id].gesternFalsch ? { sprache: 'de', art: 'antwort', saetze: [{ text: 'Das ist hier gerade nicht gelesen.', kopf: true }, { text: 'Das heißt nicht, dass es nichts gibt.', grenze: true }], gesten: [] } : null)
const zustaendig = (t, profil) => { const r = regelVon(t.regeln[0]), p = r && r.besitzer; return p && p !== profil && DROLE_LABEL[p] ? `Dein Profil sieht vielleicht nicht alles. Zuständig ist ${DROLE_LABEL[p]}.` : '' }

/** @param l la liste du profil ; @param hilfe { offen(l), karte(e), gesten(l) } de liegt.js → la forme de l'assistant */
export function themaForm(id, l, { offen, karte, gesten, wort, max = 6, tag = null, profil = null }) {
  const t = THEMEN[id], gehoert = (e) => t.regeln.includes(e.regel), alle = [...L(l.eintraege), ...L(l.danach)].filter(gehoert)
  // le jour dit : seulement si chaque entrée porte le sien ; une entrée qui en réunit plusieurs ne se découpe pas, et la réponse le dit
  const amTag = tag && alle.every((e) => e.tag && (e.anzahl || 1) === 1), da = amTag ? alle.filter((e) => e.tag === tag.iso) : alle, sonst = alle.length - da.length, zahl = (l) => l.reduce((s, e) => s + (e.anzahl || 1) - (e.vorab || 0), 0), n = zahl(da), leer = t.ohne ? zahl(da.filter((e) => e.zustand === 'ohne')) : 0   // sans date n'est pas « abgelaufen »
  const themen = t.regeln.map((r) => wort(r)).filter(Boolean), ungelesen = L(l.nichtGelesen).filter((x) => themen.includes(x)), laedt = offen(l) || ungelesen.length > 0
  const teil = L(l.gruppen).some((g) => gehoert(g) && /mindestens/.test(g.einheit || '')), vor = amTag ? `${tag.wort}, ${tag.iso.split('-').reverse().join('.')}: ` : '', kopf = n ? `${vor}${laedt ? 'Noch nicht alles gelesen. Bisher: ' : teil ? 'Mindestens ' : ''}${[n - leer ? Z(n - leer, t.eins, t.viele) : '', leer ? Z(leer, ...t.ohne) : ''].filter(Boolean).join(', ')}.` : laedt ? 'Das ist gerade noch nicht gelesen.' : `${vor}In deiner Lage steht ${amTag ? 'für diesen Tag' : 'gerade'} ${t.keine}.`
  const vorn = da.slice(0, max), spaeter = L(l.vertagt).filter(gehoert).length
  return { ...(!n && t.nurOhne ? { leer: true } : {}), sprache: 'de', art: 'antwort', saetze: [{ text: kopf, kopf: true }, ...vorn.map((e) => ({ text: '', block: 'zwilling_thema', karte: karte(e) })),
    ...[amTag && sonst ? `An anderen Tagen: ${sonst}.` : tag && !amTag && n ? 'Gezählt sind alle offenen Tage, nicht nur dieser.' : '', da.length > max ? `${Z(da.length - max, 'weitere Zeile steht', 'weitere Zeilen stehen')} in deiner Lage.` : '', teil ? 'Dein Profil sieht hier nicht alles. Es können mehr sein.' : '', spaeter ? `Auf später gelegt: ${spaeter}.` : '', !n && laedt ? `Nicht gelesen: ${(ungelesen.length ? ungelesen : L(l.nichtGelesen)).join(', ') || 'deine Lage'}.` : '', !n && !laedt && !(amTag && sonst) ? zustaendig(t, profil) : '', 'Quelle: deine Lage.'].filter(Boolean).map((text) => ({ text, grenze: true })),
  ], gesten: gesten({ ...l, vorn }) }
}
