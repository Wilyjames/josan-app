// K5 · « Passation en direct »: bei wem jeder laufende Vorgang gerade liegt. Liest nur die Abläufe, die Aufgaben und die Vertretung,
// damit eine Übergabe in der Stadt steht, ohne auf die großen Lesungen zu warten. Nur lesen.
import { magasin } from '../schluessel.js'
import { dranBauen, uebergaben } from '../dran.js'
import { anlassNamen } from '../../../tagesbericht/anlassName.js'
export const teil = {
  name: 'dran', eilig: true, braucht: [], liefert: ['DRAN'],
  // `state:antraege` : le serveur la lit (une absence change la Vertretung), l'app non ; aucune copie de l'appareil n'est donc en jeu
  tabellen: [...magasin(['state:ketten', 'state:koordination', 'state:antraege']), 'zwilling_vertretung', 'tagesbericht_fenster'],
  schluessel: ['state:ketten', 'state:koordination'], kopieSelbst: ['state:ketten', 'state:koordination', 'state:antraege'],
  async rechne(K) {
    const [{ LESER }, { koordinationRepository }, { leseFehlerFuer }] = await Promise.all([import('../../../planspiel1215/host/quellen.js'), import('../../../koordination/repository.js'), import('../../../../lib/leseFehler.js')])
    const o = { profil: K.profil, heute: K.heute }, still = (f) => Promise.resolve().then(f).then((r) => (r && !r.fehler && !r.leseFehler ? r : null), () => null)
    const [d, u, regler, meinZwilling] = await Promise.all([still(() => LESER.dossiers(o)), still(() => koordinationRepository.uebersicht()), still(() => LESER.regler(o)), still(() => K.sb.rpc('zwilling_mein_zwilling_profil_lesen', {}).then((r) => (r.error ? null : r.data)))])   // die reine Lesung: der Weg der App spiegelt vorher die Schlange, und hier wird nie geschrieben
    const weg = (k) => !!leseFehlerFuer([k])   // eine gefallene Lesung gibt den letzten Stand zurück: der zählt hier nicht als gelesen
    const Q = K.werte.get('Q') || (K.letzte.get('Q') || {}).wert, projekte = Q && Q.leitstand && Q.leitstand.projekte   // der Name des Projekts nur, wenn die Stadt es schon gelesen hat: keine eigene Lesung
    const DRAN = dranBauen({ ketten: d && !weg('state:ketten') ? d.ketten : null, aufgaben: u && !weg('state:koordination') ? u.todos : null, regler, meinZwilling, profil: K.wer ?? K.profil, heute: K.heute, gelesen: new Date(K.jetzt).toISOString(), namen: Array.isArray(projekte) ? anlassNamen(projekte) : null })
    if (DRAN.nichtGelesen.includes('Laufende Abläufe') && DRAN.nichtGelesen.includes('Aufgaben')) throw new Error('Abläufe und Aufgaben nicht gelesen')
    return { DRAN: { ...DRAN, hand: uebergaben(K.werte.get('DRAN'), DRAN) } }   // die Übergaben seit der letzten Lesung, jede einmal
  },
}
