// ============================================================
//  MIT DER STADT SPRECHEN · DIE ANTWORT (T1, ZWILLING-SMART-1, 24.12.2026, clé zwilling:stadt_sprechen_1224). PUR (le moteur est donné par `rechne`).
//  « Zeig mir, was morgen gefährlich ist. » : le lieu, l'heure, la cause, LA CHAÎNE de ce qui est touché, qui est dran, le meilleur Weg, et un doigt vers la ville.
//  UN SEUL CALCUL : les Schichten sont celles de josan/gefahr.js#gefahrVon, la liste de la tuile « In Gefahr » de la ville, filtrée sur le jour demandé.
//  La somme de tous les jours de la semaine est donc le nombre de « Wie viele Stunden sind in Gefahr? » (essai : __tests__/antwort.test.js).
//  La chaîne n'est pas inventée ici : ce sont les suites du cas (D2.f[…].fo) et ses conditions (bed), les phrases mêmes de la ville.
//  Rien n'est écrit. Pas lu : dit, jamais 0. Une autre semaine : null, Josan répond comme hier.
// ============================================================
import { gefahrVon, summe, sonntagVon, uhr, fkt } from '../josan/gefahr.js'
import { fallVon, faelleVon, PN } from '../josan/stadt.js'
import { wegTitel, std, NUR_GERECHNET } from '../josan/antwort.js'
import { plusTage } from '../josan/frage.js'
import { gefahrMerken } from './frage.js'
import { wegUebernehmen } from './wegUebernehmen.js'

const L = (x) => (Array.isArray(x) ? x : [])
const WT = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'], T = (iso) => { const [j, m, t] = iso.split('-'); return `${t}.${m}.${j}` }, wt = (iso) => new Date(iso + 'T12:00:00Z').getUTCDay()
const zahl = (n, e, v) => `${n.toLocaleString('de-DE')} ${n === 1 ? e : v}`, gross = (t) => String(t).charAt(0).toUpperCase() + String(t).slice(1), klein = (t) => String(t).charAt(0).toLowerCase() + String(t).slice(1)
const ende = (t) => String(t || '').trim().replace(/[.\s]+$/, '') + '.'
const satz = (text) => ({ text, kopf: true }), grenze = (text) => ({ text, grenze: true })
export const BLOCK = 'zwilling_faelle', MAX = 3
/** « heute, Mittwoch, 23.12.2026 » · « morgen, Donnerstag, 24.12.2026 » · « am Freitag, 25.12.2026 » */
export const tagWort = (tag, heute) => `${tag === heute ? 'heute' : tag === plusTage(heute, 1) ? 'morgen' : tag === plusTage(heute, 2) ? 'übermorgen' : 'am'}${tag === heute || tag === plusTage(heute, 1) || tag === plusTage(heute, 2) ? ', ' : ' '}${WT[wt(tag)]}, ${T(tag)}`
/** Une suite du cas qui nomme une Schicht (« Baustelle, Mi 23.12.2026, 22:00–06:00 Uhr: … ») : elle est déjà la carte elle-même. */
const SCHICHT = /, (?:Mo|Di|Mi|Do|Fr|Sa|So) \d\d\.\d\d\.\d{4}, \d\d:\d\d–\d\d:\d\d Uhr/

/**
 * La chaîne d'un cas : ce qu'il fait tomber, profil par profil, dans les mots de la ville. Les lignes qui ne nomment qu'une Schicht n'y sont pas (elles sont le sujet).
 * @returns [{ wer: 'Fuhrpark', text, std: nombre | null, z: 'x' | 'w', haus }]
 */
export function ketteVon(f) {
  const m = new Map()
  for (const q of L(f && f.fo)) { const t = String(q[1] || '').trim(); if (!t || SCHICHT.test(t)) continue; const k = q[0] + '|' + t; if (!m.has(k)) m.set(k, { wer: PN[q[0]] || '', text: fkt(t), std: Number.isFinite(q[2]) ? q[2] : null, z: q[3] === 'x' ? 'x' : 'w', haus: q[4] || '' }) }
  return [...m.values()]
}
/** Le meilleur Weg du cas, en une ligne : le moteur quand il sait le jouer, sinon le Handgriff que l'app nomme. '' : aucun. */
async function besterWeg(f, b, rechne) {
  if (b.kern && b.kern.faelle && b.kern.faelle[f.id]) {
    const r = await rechne({ art: 'fall', id: f.id }).catch(() => null); if (!r || !r.gelesen) return { text: '', grund: r && r.grund ? `Der Weg ist gerade nicht gerechnet: ${ende(r.grund)}` : 'Der Weg ist gerade nicht gerechnet.' }
    const o = L(r.opt)[0]; return o ? { text: `${wegTitel(o)}${Number.isFinite(o.ger) ? ` (${std(o.ger / 60)} gerettet)` : ''}`, grund: '', o } : { text: '', grund: ende((r.ohne && r.ohne.text) || 'Kein Weg gefunden') }
  }
  const o = L(f.opt)[0]; return o ? { text: `${o.n}${o.std ? ` (${std(o.std)})` : ''}`, grund: '' } : { text: '', grund: L(f.oo).length ? ende(L(f.oo).join(' ')) : '' }
}

/**
 * « Mach das » : le meilleur Weg de la première Schicht qui en a un devient UNE phrase d'ordre que Josan sait déjà exécuter (lib/assistent/auftragKatalog.js), avec sa carte « Ja » et son Rückgängig.
 *  · une place libre et une seule personne qui entre : « Plane <Name> am <Datum> in <Baustelle> als <Funktion> » (porte du plan, la ligne libre) ;
 *  · sinon, une personne entre : « Such einen Ersatz am <Datum> in <Baustelle> » (le Planungsassistent, sa Vorschau et son Ja).
 *  · un véhicule seul et la personne qui le conduit, une Schicht : « Weise <Name> das Fahrzeug <Kennzeichen> am <Datum> zu ».
 * Aucun Weg, plusieurs véhicules, ou un nom non lu : null, rien n'est proposé. Rien n'est écrit ici.
 * @returns null | { text: le bouton, frage: la phrase d'ordre, satz: ce que Josan demande }
 */
export function tunVon(s, f, weg, D1) {
  const o = weg && weg.o; if (!s || !f || !o) return null
  const bes = L(o.wahl).flatMap((w) => L(w.bes)).filter((b) => b && b.p >= 0), wo = `am ${T(s.tag)} in ${s.bn}`
  if (!bes.length) {   // un véhicule seul, pour une personne qui conduit, dans une seule Schicht : l'ordre du Fuhrpark (handelnBuero.js « Fahrzeug zuweisen »), avec ses règles (Führerschein, TÜV, déjà vergeben) avant le Ja
    const w = L(o.wahl), z = w.length === 1 && w[0].fz && w[0].fz.art !== 'bleibt' ? w[0].fz : null, wer = z && (L(D1 && D1.ma)[z.fahrer] || {}).n, fz = z && (L(D1 && D1.o)[z.f] || {}).n
    if (!wer || !fz || L(D1.ma).filter((x) => x && x.n === wer).length !== 1) return null
    return { text: `Ja, ${fz} zuweisen`, frage: `Weise ${wer} das Fahrzeug ${fz} am ${T(s.tag)} zu`, satz: `Soll ich ${wer} ${wo} das Fahrzeug ${fz} zuweisen?`, dort: `Soll ich ${wer} dort das Fahrzeug ${fz} zuweisen?` }
  }
  const name = bes.length === 1 && L(o.wahl).length === 1 ? (L(D1 && D1.ma)[bes[0].p] || {}).n : null
  if (name && /^(niemand|posten)(-|$)/.test(String(f.id))) { const fn = String(bes[0].fn || '').trim(); return { text: `Ja, ${name} einplanen`, frage: `Plane ${name} ${wo}${fn ? ` als ${fn}` : ''}`, satz: `Soll ich ${name} ${wo} einplanen?`, dort: `Soll ich ${name} dort einplanen?` } }
  // la personne qui manque se nomme : le Planungsassistent demande sinon « Welche Person meinst du? » (vu au banc, app montée). Un nom en double ou inconnu : pas de nom, il demandera.
  const m = /^(.+?) ist abwesend$/.exec(String(s.grund || '')), weg0 = m && L(D1 && D1.ma).filter((x) => x && x.n === m[1]).length === 1 ? m[1] : null, fuer = weg0 ? ` für ${weg0}` : ''
  return { text: weg0 ? `Ja, Ersatz für ${weg0} suchen` : 'Ja, Ersatz suchen', frage: `Such einen Ersatz${fuer} ${wo}`, satz: `Soll ich${fuer} ${wo} einen Ersatz suchen?`, dort: `Soll ich dort einen Ersatz${fuer} suchen?` }
}

/**
 * « Was wäre, wenn X ausfällt? » : la réponse nomme qui peut entrer (`f.ersatzFuer`, la liste du Planungsassistent) ; Wily demande s'il cherche l'Ersatz, et « Mach das », « Ja » suffit.
 * La première Schicht qui a quelqu'un, le même ordre que tunVon : la Vorschau du Planungsassistent et son propre Ja viennent après. Personne : rien n'est proposé.
 */
export function mitErsatz(f) {
  const e = f && f.ersatzFuer, s = e && L(e.stellen).find((x) => x && x.iso && x.baustelle && L(x.personen).length); if (!s) return f
  const wo = `am ${T(s.iso)} in ${s.baustelle}`, i = f.saetze.findIndex((x) => x.grenze), frage = { text: `Soll ich für ${e.wer} ${wo} einen Ersatz suchen?`, block: 'loesung' }
  return { ...f, saetze: i < 0 ? [...f.saetze, frage] : [...f.saetze.slice(0, i), frage, ...f.saetze.slice(i)], kurz: true, ohneWort: true, vorschlaege: [{ text: `Ja, Ersatz für ${e.wer} suchen`, frage: `Such einen Ersatz für ${e.wer} ${wo}` }, ...L(f.vorschlaege)] }
}

/** Une Schicht en danger en une carte, CALME : cinq lignes courtes au plus. La cause ; qui en dépend (les noms seulement : les phrases sont dans la ville, « Was daran hängt ») ; ce qui manque ; qui est dran. Le meilleur Weg vient en deuxième, sous la cause. */
function karte(s, f, weg, mitTag) {
  const wer = f ? [...new Set(ketteVon(f).map((q) => q.wer).filter(Boolean))] : [], m = f ? [...new Set(L(f.bed).filter((b) => b[2] === 'x' || b[2] === 'w').map((b) => b[0]))] : [], zeit = `${uhr(s.von)}–${uhr(s.bis)} Uhr`
  const kurz = (l, n) => (l.length > n ? `${l.slice(0, n).join(', ')} und ${l.length - n} weitere` : l.join(', '))
  return { name: `${s.bn} · ${mitTag ? `${WT[wt(s.tag)].slice(0, 2)} ${T(s.tag).slice(0, 6)} · ` : ''}${zeit}`, pastille: s.std == null ? '' : std(s.std), zeile: [
    ende(gross(s.grund)),
    // le Weg juste sous la cause : c'est ce que le lecteur veut savoir d'abord (MA-TELEFON, 24.12.)
    weg && weg.text ? `Bester Weg: ${ende(weg.text)}` : weg && weg.grund ? weg.grund : '',
    wer.length ? `Daran hängt: ${kurz(wer, 4)}.` : '',
    m.length ? `Es fehlt: ${kurz(m, 3)}.` : '',
    f && f.wer && PN[f.wer] ? `Dran: ${PN[f.wer]}${f.bis ? ` · Frist ${ende(f.bis)}` : '.'}` : '',
  ].filter(Boolean).join('\n') }
}

/**
 * @param q { art: 'gefahr', tag, zeig } (frage.js#sprechenLesen) ; `b` : les blocs de la ville (josan/lesung.js) ; `rechne` : la question au moteur de la ville
 * @param o.uebernehmen ce profil écrit au plan et la feuille « Übernehmen » est là : le meilleur Weg a son bouton (wegUebernehmen.js)
 * @param o.heute « JJJJ-MM-TT » (Berlin), le jour de la lecture
 * @returns la forme que l'assistant affiche, ou null (un jour hors de la semaine lue : Josan répond comme hier)
 */
export async function gefahrAntwort(q, b, rechne, { heute, uebernehmen = false }) {
  const so = sonntagVon(heute); if (q.tag && (q.tag < heute || q.tag > so)) return null   // la ville joue d'aujourd'hui à dimanche
  const alle = gefahrVon(b)
  if (!alle) return { sprache: 'de', art: 'antwort', saetze: [satz('Der Wochenplan der Stadt ist gerade nicht gelesen. Ich kann nicht sagen, was in Gefahr ist.')], gesten: [], vorschlaege: [{ text: 'Noch einmal lesen', frage: q.roh || 'Was ist diese Woche gefährlich?' }] }
  const l = alle.filter((s) => (q.tag ? s.tag === q.tag : s.tag <= so)), wann = q.tag ? gross(tagWort(q.tag, heute)) : `Ab jetzt bis ${WT[wt(so)]}, ${T(so)}`
  const ohneFaelle = !(b.D2 && Array.isArray(b.D2.f)), sicht = faelleVon(b) || [], ohneRechnung = !ohneFaelle && (b.offenFehlt === true || b.hausFehlt === true) ? [grenze(b.offenFehlt ? 'Die Rechnung der Woche ist gerade nicht gelesen. Es kann mehr sein.' : 'Den Stand der Einsatzleitung lese ich hier für dein Profil nicht. Es kann mehr sein: Im Digitalen Zwilling steht er.')] : []
  const haus = { id: 'zwilling', art: 'zwilling', ziel: { haus: 'wochenplan' }, text: 'Im Digitalen Zwilling öffnen: Wochenplan' }
  if (!l.length) return { sprache: 'de', art: 'antwort', saetze: [satz(`${wann} ist keine Schicht in Gefahr.`), ...(ohneFaelle ? [grenze(b.liestNoch ? 'Ich lese die Fälle noch. Gleich steht hier mehr.' : 'Die Fälle sind gerade nicht gelesen. Es kann mehr sein.')] : []), ...ohneRechnung], gesten: [haus], zeig: q.zeig ? haus.ziel : null }
  // « Mach weiter » (q.ab) : la Schicht suivante de la même liste, une seule carte ; la liste finie se dit
  const ab = q.ab || 0; gefahrMerken({ tag: q.tag, zeig: q.zeig, ab: Math.min(ab, l.length) })
  if (ab >= l.length) return { sprache: 'de', art: 'antwort', saetze: [satz(l.length === 1 ? `Das war die einzige Schicht in Gefahr, ${klein(wann)}.` : `Das waren alle ${l.length} Schichten in Gefahr, ${klein(wann)}.`)], gesten: [haus], zeig: null, vorschlaege: [] }
  const h = summe(l), zeig = l.slice(ab, ab + (ab ? 1 : MAX)), s = [], gesten = [], da = new Set(); let tun = null, nehmen = null
  for (const x of zeig) {
    const f0 = x.fall ? fallVon(b.D2, x.fall) : null, f = f0 && sicht.includes(f0) ? f0 : null   // un cas que ce profil ne voit pas : la Schicht se dit, le cas non
    const weg = f ? await besterWeg(f, b, rechne) : null; if (!tun) { const t = tunVon(x, f, weg, b.D1); if (t) tun = { ...t, satz: x === zeig[0] ? t.dort : t.satz } }   // la première Schicht qui a un Weg : la phrase nomme le jour et le lieu
    if (uebernehmen && !nehmen && weg && weg.o) { const g = wegUebernehmen(f, weg.o, b); if (g) nehmen = { id: 'weg_uebernehmen', art: 'zwilling', ziel: { uebernehmen: g }, text: x === zeig[0] ? 'Besten Weg übernehmen' : `Besten Weg übernehmen: ${x.bn}` } }
    s.push({ text: '', block: BLOCK, karte: karte(x, f, weg, !q.tag) })
    if (f && !da.has(f.id)) { da.add(f.id); gesten.push({ id: 'zwilling', art: 'zwilling', ziel: { fall: f.id }, text: `Im Digitalen Zwilling öffnen: ${f.ti}` }) }
  }
  if (!gesten.length) gesten.push({ id: 'zwilling', art: 'zwilling', ziel: { haus: 'g2', raum: 'Hier hakt es' }, text: 'Im Digitalen Zwilling öffnen: Besetzt' })
  const erste = zeig[0], kopf = h == null
    ? `${wann}: ${zahl(l.length, 'Schicht ist', 'Schichten sind')} in Gefahr. Wie viele Stunden das sind, ist nicht gelesen.`
    : `${wann}: ${std(h)} Arbeit ${ohneFaelle || ohneRechnung.length ? 'mindestens ' : ''}in Gefahr, ${zahl(l.length, 'Schicht', 'Schichten')}.`
  return { sprache: 'de', art: 'antwort', saetze: [
    satz(ab ? `Die nächste Schicht in Gefahr: ${erste.bn}, ${T(erste.tag)}, ${uhr(erste.von)} Uhr.` : `${kopf} Zuerst: ${erste.bn}, ${uhr(erste.von)} Uhr.`), ...s,
    ...(ab ? [{ text: `Das ist Schicht ${ab + 1} von ${l.length}.` }] : []),
    ...(!ab && l.length > zeig.length ? [grenze(`${zahl(l.length - zeig.length, 'weitere Schicht steht', 'weitere Schichten stehen')} im Digitalen Zwilling.`)] : []),
    ...(ohneFaelle ? [grenze(b.liestNoch ? 'Ich lese die Fälle noch. Gleich steht hier mehr.' : 'Die Fälle sind gerade nicht gelesen. Es kann mehr sein.')] : []), ...ohneRechnung,
    ...(tun ? [{ text: tun.satz }] : []),   // la question finit la phrase : dite à voix haute, le micro se rouvre (unterwegs.js#fragtZurueck) et « Mach das » ou « Ja » suffit ; « dort » = la Schicht nommée dans « Zuerst »
    ...(ab ? [] : [grenze('Gezählt sind die Stunden des ganzen Teams: Fehlt einer, kann das Team nicht arbeiten.')]), grenze(NUR_GERECHNET),
  ], gesten: nehmen ? [nehmen, ...gesten] : gesten, zeig: q.zeig ? gesten[0].ziel : null,
    // « Mach das », « Ja », « ok » : unterwegs.js#antwortDarauf prend la première proposition qui commence par « Ja » d'une réponse `kurz`
    ...(tun ? { kurz: true } : {}),
    vorschlaege: [...(tun ? [{ text: tun.text, frage: tun.frage }] : []), ...(ohneFaelle && q.roh && !b.liestNoch ? [{ text: 'Noch einmal lesen', frage: q.roh }] : []), { text: 'Wer kann einspringen?', frage: `Wer kann am ${T(erste.tag)} auf ${erste.bn} einspringen?` }, ...(l.length > ab + 1 ? [{ text: 'Weiter: nächste Schicht', frage: 'Mach weiter' }] : [])] }
}

