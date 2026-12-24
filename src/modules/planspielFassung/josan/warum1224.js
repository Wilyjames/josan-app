// ============================================================
//  JOSAN UND ZWILLING, EIN KOPF · « WARUM STEHT DAS HIER? » (P1, 24.12.2026, clé josan:zwilling_eins_1223). PUR.
//  La vraie raison de chaque chose de LA liste (liegt.js) : celle que le fait porte (zwillingNeu/kern/info.js), jamais devinée ; depuis quand, ce qui
//  arrive sinon, et quand elle part. Puis le geste qui la règle : la phrase de smart/profil/auftrag.js, que Josan prépare et qui attend le « Ja ».
//  « das » : les choses que Josan vient de montrer ; sinon les premières de la liste. Un sujet protégé (paie, absence) : dit, sans raison ni nom.
//  Rien trouvé : null, la réponse d'hier. Aucun ordre neuf, aucun droit élargi.
// ============================================================
import { flach } from './frage.js'
import { karte, gestenVon, nochOffen } from './liegt.js'
import { punktVon } from '../../zwillingNeu/kern/info.js'
import { wortVon } from '../../zwillingNeu/kern/worte.js'
import { auftragFuer } from '../../smart/profil/auftrag.js'
import { regelVon, ZWILLING_GESCHUETZT } from '../../../lib/entscheidungen.js'
import { abschlussBedingung } from '../../../lib/kompass.js'
import { DROLE_LABEL } from '../../../lib/roles.js'
import { istLohn } from '../../planspielFassung/direkt/profile/zaehlen.js'

const L = (x) => (Array.isArray(x) ? x : []), s = (x) => String(x ?? '').trim(), punkt = (t) => s(t).replace(/[.\s]+$/, '') + '.'
export const HOECHSTENS = 3

/** Une Frist proche (`vor`) parle de sa chose. */
const regelIn = (e) => (e.vor ? s(e.vor).split(':')[0] : e.regel)
const geschuetzt = (e) => ZWILLING_GESCHUETZT.includes(regelIn(e)) || istLohn(regelIn(e))
/** Quand la chose part, en mots simples. Sans ligne ici : la condition du Kompass (lib/kompass.js). */
export const WEG_WENN = Object.freeze({
  schicht_problem: 'das Problem der Schicht gelöst ist', schicht_unbestaetigt: 'die Person zu- oder abgesagt hat', schicht_offen: 'die Arbeitszeit eingetragen ist', planaenderung: 'die Betroffenen den neuen Plan bestätigt haben', krankmeldung: 'die Schichten neu besetzt sind',
  ln_abgelehnt: 'eine neue Fassung da ist', ln_unterschrift_fehlt: 'alle Unterschriften und Seiten da sind', ln_ruecklauf_zu_pruefen: 'das LN-Management den Nachweis angenommen oder eine Korrektur verlangt hat', ln_korrektur_angefordert: 'das LN-Management über die Korrektur entschieden hat', ln_zeitbefund_offen: 'die Zeiten geklärt sind', ln_pruefscore: 'die offenen Fragen im Leistungsnachweis geklärt sind',
  rechnung_fehlt: 'die Rechnungs-Nummer am Kasten der Woche steht oder „RE“ angehakt ist', rechnung_ueberfaellig: 'die Rechnung bezahlt oder storniert ist', stunden_ohne_lv: 'ein Nachtrag erfasst ist oder die Funktion ein Soll hat', lv_alarm: 'ein Nachtrag genehmigt ist', lv_waechter: 'ein Nachtrag genehmigt ist',
  kraftstoff_plausibilitaet: 'der Tankvorgang geprüft ist', material_nicht_bereit: 'das Material ausgegeben ist oder das Lager reicht', bestand_niedrig: 'der Bestand wieder über der Mindestmenge liegt', pflicht_vor_einsatz: 'ein gültiger Nachweis für die Einsatztage da ist', nachweis_ablauf: 'ein neuer Nachweis da ist', nachweis_laeuft_ab: 'ein neuer Nachweis da ist, der die Schichten abdeckt',
  dokument_auffaelligkeit: 'die Unklarheit in den Dokumenten behoben ist', bg_anzeige_frist: 'die Unfallanzeige erstattet oder als nicht nötig vermerkt ist', arbeitsunfall: 'über die Unfallanzeige entschieden ist', sicherheitsrisiko: 'die Gefahr beseitigt und die Meldung geschlossen ist', besetzung_abweichung: 'die Besetzung zum Auftrag passt', fahrgemeinschaft_problem: 'die Fahrt wieder einen Fahrer und genug Plätze hat',
  statistik_massnahme: 'die Maßnahme erledigt ist', unterkunft_leerstand: 'die Unterkunft belegt oder gekündigt ist', ausfall: 'die Schicht besetzt ist', posten: 'die Stelle besetzt ist', niemand: 'jemand eingeteilt ist', abgesagt: 'ein Ersatz eingeteilt ist', absage_gemeldet: 'ein Ersatz eingeteilt ist', abwesend: 'ein Ersatz eingeteilt ist', fahrzeug: 'ein passendes Fahrzeug zugeordnet ist',
  panne: 'das Fahrzeug wieder fährt oder ersetzt ist', neuer_auftrag: 'die Baustelle zum Auftrag angelegt ist', baustellenende: 'die Baustelle abgeschlossen ist', aufnahme: 'der Einstieg der Person fertig ist', sperrpause: 'der Einsatz neu geplant ist', chat_problem: 'die Meldung gelesen und beantwortet ist', auftrag_offen: 'jemand den Auftrag übernommen und erledigt hat',
  aufgabe: 'die Aufgabe erledigt ist oder eine neue Frist hat', ablauf: 'der Schritt erledigt ist', kette_schritt_wartet: 'der Schritt erledigt ist', frist_droht: 'die Sache erledigt ist oder eine neue Frist hat', traeger_ohne_recht: 'die Person das Recht hat oder jemand anderes den Schritt übernimmt',
})
export const wegWenn = (regel) => (WEG_WENN[regel] ? `Weg, wenn ${WEG_WENN[regel]}.` : abschlussBedingung(regel) ? `Weg, wenn das erfüllt ist: ${punkt(abschlussBedingung(regel))}` : '')

/** Une chose → ses phrases. La raison que le fait ne porte pas se dit : « nicht eingetragen ». */
export function grundVon(e, profil, jetzt = Date.now()) {
  if (geschuetzt(e)) return ['Das ist ein geschützter Bereich. Den Grund sagt Josan hier nicht, du siehst ihn dort.']
  const p = punktVon(e, jetzt), an = s(e.dran), warum = s(p.warum), regel = s((regelVon(regelIn(e)) || {}).ursache)
  return [warum ? `Grund: ${punkt(warum)}` : regel ? `Grund: ${punkt(regel)}` : 'Der genaue Grund ist nicht eingetragen.', p.seit ? `Offen seit ${punkt(p.seit.replace(/^seit /, ''))}` : '', p.folge ? `Sonst: ${punkt(p.folge)}` : '', an && an !== profil && DROLE_LABEL[an] ? `Zuständig: ${DROLE_LABEL[an]}.` : '', wegWenn(regelIn(e))].filter(Boolean)
}
const heu = (e) => flach([e.was, (wortVon(regelIn(e)) || {}).thema, (regelVon(regelIn(e)) || {}).text, e.wo, e.person].map(s).join(' ')).split(' ')
const passt = (e, worte) => { const h = heu(e); return worte.every((w) => h.some((x) => x === w || (w.length > 4 && x.length > 4 && (x.startsWith(w.slice(0, Math.max(5, w.length - 2))) || x.includes(w))))) }

/** La forme pour liegt.js#liegtAntwort : l → la réponse de l'assistant. `leer` : rien trouvé, l'appelant garde la réponse d'hier. */
export const warumVon = (frage, profil, { schreibRechte = null, jetzt = Date.now } = {}) => (l) => {
  const alle = [...L(l.vorn), ...L(l.karten), ...L(l.eintraege), ...L(l.danach)].filter((e, i, a) => e && a.findIndex((x) => x.id === e.id) === i), offen = nochOffen(l)
  const eben = frage.karten.length ? alle.filter((e) => { const k = karte(e); return frage.karten.includes(`${k.name}|${k.zeile}`) }) : [], da = frage.wovon ? alle.filter((e) => passt(e, frage.wovon)) : eben.length ? eben : alle.slice(0, 6)
  // une ligne par sorte : trois fois la même raison n'explique rien de plus
  const sorten = [...new Map(da.map((e) => [`${e.regel}|${geschuetzt(e) ? '' : e.was}`, null])).keys()], zeigen = sorten.slice(0, HOECHSTENS).map((k) => { const g = da.filter((e) => `${e.regel}|${geschuetzt(e) ? '' : e.was}` === k); return { e: g[0], mehr: g.length - 1 } })
  if (!zeigen.length) return { leer: true, sprache: 'de', art: 'antwort', saetze: [{ text: offen ? 'Deine Liste ist noch nicht ganz gelesen.' : 'In deiner Lage steht gerade nichts.', kopf: true }], gesten: [] }
  const t = jetzt(), taten = zeigen.map(({ e }) => auftragFuer(profil, geschuetzt(e) ? { ...e, person: null, wo: null, warum: null, dokument: null } : e, { jetzt: t, schreibRechte })), wo = (e) => s(e.person) || s(e.wo)
  const vorschlaege = taten.map((a, i) => a && { art: 'auftrag', text: `${a.wort}${zeigen.length > 1 && wo(zeigen[i].e) ? `: ${wo(zeigen[i].e)}` : ''}`, ...(a.ergaenzen ? { ergaenzen: a.satz } : { frage: a.satz }) }).filter((v, i, x) => v && x.findIndex((y) => y && (y.frage || y.ergaenzen) === (v.frage || v.ergaenzen)) === i)
  const eins = zeigen.length === 1, vorn = zeigen.map((z) => z.e)
  return { sprache: 'de', art: 'antwort', saetze: [
    { text: eins ? 'Darum steht das in deiner Lage:' : frage.wovon || eben.length ? 'Darum stehen diese Sachen in deiner Lage:' : 'Darum stehen die ersten Sachen in deiner Lage:', kopf: true },
    ...zeigen.map(({ e, mehr }) => ({ text: '', block: 'zwilling_warum', karte: { name: e.was, pastille: e.dringend ? 'dringend' : '', zeile: [geschuetzt(e) ? '' : [e.wo, e.wann].filter(Boolean).join(' · '), ...grundVon(e, profil, t), mehr ? `Davon stehen noch ${mehr} in deiner Lage.` : ''].filter(Boolean).join('\n') } })),
    ...[taten.some(Boolean) ? 'Josan bereitet es vor. Es passiert erst etwas nach deinem Ja.' : eins ? 'Das entscheidest du selbst. Der Knopf öffnet die richtige Stelle.' : 'Das entscheidest du selbst. Die Knöpfe öffnen die richtige Stelle.', sorten.length > HOECHSTENS ? 'Frag nach einer Sache, zum Beispiel: Warum steht die Rechnung hier?' : '', offen ? 'Deine Liste ist noch nicht ganz gelesen.' : ''].filter(Boolean).map((text) => ({ text, grenze: true })),
  ], gesten: gestenVon(l, vorn, vorn.length), ...(vorschlaege.length ? { vorschlaege } : {}) }
}
