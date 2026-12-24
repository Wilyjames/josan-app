// ============================================================
//  JOSAN UND ZWILLING, EIN KOPF · « WAS LIEGT BEI MIR? » (S7-EINS, 23.12.2026) — LA liste du socle (zwillingNeu/kern/liste.js#wasLiegtBei),
//  la même que « Mein Zwilling », la Lage et la bande : mêmes lignes, même ordre, mêmes nombres. Rien n'est compté ici.
//  D'abord ce que l'app tient déjà (aucune lecture), puis les cas calculés dès qu'ils sont là (kern/faelle.js, comme useListe).
// ============================================================
import { listeAusApp } from '../../zwillingNeu/kern/teile.js'
import { berechnetNeu, gemerkt } from '../../zwillingNeu/kern/faelle.js'
import { werVon } from '../../zwillingNeu/kern/konto.js'
import { wortVon } from '../../zwillingNeu/kern/worte.js'
import { themaForm } from './thema.js'
import { bestandVon } from '../../smart/lageStand.js'
import { einfachSatz } from '../../../components/zeilenWorte.js'
import { zwillingEinsAn } from './schalter.js'
import { rechtOderStandard } from '../../../lib/rechteSpeicher.js'
import { regelVon } from '../../../lib/entscheidungen.js'
import { bisKopf } from '../../zwillingNeu/kern/zeit.js'
import { quellenBeobachten, quellenErwarten, quellenFertig } from '../../zwillingNeu/kern/quellenStand.js'
import { abgleichStand, zustandAbonnieren } from '../../zwillingZustand/zustand.js'

const KERN = ['Abgleich mit dem Wochenplan', 'Berechnete Fälle der Woche', 'Laufende Abläufe', 'Aufgaben']
export const WARTEN_MS = 45000, ZEIGEN = 6
const L = (x) => (Array.isArray(x) ? x : []), Z = (n, e, v) => `${n.toLocaleString('de-DE')} ${n === 1 ? e : v}`, punkt = (t) => String(t).trim().replace(/[.\s]+$/, '') + '.'
const zeile = (e) => [[e.wo, e.wann].filter(Boolean).join(' · '), e.bis ? `${bisKopf(e)} ${e.bis}` : '', e.warumDu, e.folge].filter(Boolean).map((t, i) => (i < 2 ? t : punkt(t))).join('\n')

/** Le nom d'un Nachweis peut être une visite médicale : sans le droit de les lire, Josan dit la chose, jamais son nom (la garde de zwillingNeu/kern/liste.js, tenue ici une seconde fois pour chaque chemin vers la réponse). */
const NACHWEIS = /nachweis|pflicht|planbar|dokument|zertifikat|unterlage|schulung/i, darfMedizin = (profil) => rechtOderStandard('dokumente.medizinisch.select', profil, ['master', 'chefin', 'verwaltung'])
const ohneName = (e) => (!e || !NACHWEIS.test(`${e.regel || ''} ${e.id || ''}`) ? e : { ...e, was: (e.anzahl || 1) > 1 && (e.gruppe || /^(?:[^:]+: \d+|\d+ Nachweise [^:]+)$/.test(e.was || '')) ? e.was : (wortVon(e.regel) || {}).was || 'Ein Nachweis ist offen', kurz: undefined, dokument: undefined, warum: (regelVon(e.regel) || {}).ursache || null, lage: null, wo: e.person || e.art === 'fall' || (e.gruppe && e.woArt === 'baustelle') ? e.wo : null })
export const ohneMedizin = (l, profil) => (!l || darfMedizin(profil) ? l : { ...l, ...Object.fromEntries(['eintraege', 'danach', 'vorn', 'vertagt', 'andere', 'karten'].filter((k) => Array.isArray(l[k])).map((k) => [k, l[k].map(ohneName)])) })

export const karte = (e) => ({ name: e.was, pastille: e.dringend ? 'dringend' : '', zeile: zeile(e) })
export const nochOffen = (l) => L(l.laedt).length > 0 || L(l.nichtGelesen).some((x) => KERN.includes(x))   // une source entière manque ou arrive, ou ce poste a mesuré plus que la file n'en montre : un nombre provisoire se dit provisoire
export const gestenVon = (l, vorn, n, wege = new Set()) => [...(n ? [{ id: 'zwilling_liste', art: 'navigation', ziel: { view: 'lage' }, text: 'Zur Lage' }] : []), ...vorn.filter((e) => e.ziel && e.ziel.view && e.ziel.view !== 'lage' && !wege.has(e.ziel.pfad + e.geste) && wege.add(e.ziel.pfad + e.geste)).slice(0, 3).map((e) => ({ id: 'zwilling_liste', art: 'navigation', ziel: { view: e.ziel.view, ...(e.ziel.anker ? { anker: e.ziel.anker } : {}), ...(e.ziel.reiter ? { reiter: e.ziel.reiter } : {}) }, text: e.geste || 'Öffnen' }))]
/** Une question sur une sorte (thema.js) : la même liste, seulement ses entrées. */
export const themaVon = (id, tag = null, profil = null) => (l) => themaForm(id, l, { tag, profil, offen: nochOffen, karte, gesten: (x) => gestenVon(x, x.vorn, x.vorn.length), wort: (r) => (wortVon(r) || {}).thema })

/** La liste du socle → la forme de l'assistant. `zahlen.offen` null : pas lu, et dit. */
export function liegtForm(l) {
  // le nombre est celui de la Lage (le bouton y mène) ; « von dir » : ce que ce profil porte (meins), le reste, il le voit seulement
  const n = l.eintraege.length, fremd = l.eintraege.filter((e) => e.meins === false).length, wessen = !fremd ? (n === 1 ? 'von dir' : 'alle von dir') : fremd === n ? 'keine von dir, du siehst sie nur' : `${n - fremd} von dir, ${fremd} bei anderen im Betrieb`, dringend = l.eintraege.filter((e) => e.dringend).length, vorn = L(l.vorn).length ? l.vorn : l.eintraege.slice(0, ZEIGEN), lohn = (l.zahlen || {}).lohn, rest = n - vorn.length
  const nochAb = nochOffen(l)
  // Z0 24.12 (COORD) : dieselbe Phrase wie im Kopf von « Mein digitaler Zwilling » und in der Lage, mit den Zahlen der Lage (Zeilen), dann wie viele davon von dir sind
  const best = zwillingEinsAn() && !nochAb ? bestandVon(l) : null, einfach = n && best && best.offen ? einfachSatz(best) : '', zeilen = L(l.karten).length ? l.karten : l.eintraege, mein = einfach ? Math.min(best.offen, zeilen.filter((e) => e.meins !== false).length) : 0
  const vonDir = !einfach ? '' : !fremd || mein === best.offen ? 'Alle sind von dir.' : mein === 0 ? 'Keine davon ist von dir, du siehst sie nur.' : mein === 1 ? 'Eine davon ist von dir.' : `${mein} davon sind von dir.`
  const kopf = einfach ? `${einfach} ${vonDir}` : n ? `${nochAb ? 'Noch nicht alles gelesen. Bisher in deiner Lage:' : 'In deiner Lage:'} ${Z(n, 'Sache', 'Sachen')}, ${wessen}${dringend ? `, ${dringend} dringend` : ''}.` : (l.zahlen || {}).offen == null ? 'Was bei dir liegt, ist gerade nicht gelesen.' : nochAb ? 'Noch nicht alles gelesen. Bisher liegt nichts bei dir.' : 'Bei dir liegt gerade nichts.'
  return { sprache: 'de', art: 'antwort', saetze: [
    { text: kopf, kopf: true }, ...vorn.map((e) => ({ text: '', block: n && fremd === n ? 'zwilling_sieht' : 'zwilling_liegt', karte: karte(e) })),
    ...[l.hinweis, rest > 0 ? `${Z(rest, 'weitere Sache steht', 'weitere Sachen stehen')} in deiner Liste.` : '', lohn ? `Dazu ${Z(lohn, 'Punkt', 'Punkte')} aus dem Lohn. Dazu sagt Wily hier nichts.` : '', L(l.andere).length ? `Eilig bei anderen: ${l.andere.length}. Zuerst: ${punkt(l.andere[0].was)}` : '', L(l.vertagt).length ? `Auf später gelegt: ${l.vertagt.length}.` : '',
      l.nichtGelesen.length ? `Nicht gelesen: ${l.nichtGelesen.join(', ')}.` : '', l.stand && l.stand.text ? punkt(l.stand.text) : ''].filter(Boolean).map((text) => ({ text, grenze: true })),
  ], gesten: gestenVon(l, vorn, n) }
}

// une question n'écrit rien : la garde du compte est lue, jamais rangée (c'est « Mein Zwilling » qui la range)
export const nurLesen = (p) => ({ ...p, ablage: p.ablage && { holen: p.ablage.holen, ablegen: async () => {} } })
const PORTEN = async (profil) => (await import('../../zwillingNeu/kern/anschluss.js')).berechnetPorten(profil)
const NOCH = { BERECHNET: { gelesen: null, frisch: false, rechnet: true } }
const mit = (b) => (b ? { ...(b.FAELLE ? { FAELLE: b.FAELLE } : {}), ...(b.DRAN ? { DRAN: b.DRAN } : {}), BERECHNET: { gelesen: b.gelesen, frisch: b.frisch, rechnet: b.rechnet } } : NOCH)
/** « Was brennt heute? », la première seconde : la liste que l'app tient déjà, et la phrase qui dit que la suite arrive (kopf.js). Aucune lecture. */
export const liegtSofort = (profil, liste = listeAusApp) => { const f = liegtForm(ohneMedizin(liste(profil, { dazu: mit(gemerkt(werVon(profil))) }), profil)); return { ...f, saetze: [...f.saetze, { text: 'Das ist deine Liste. Die Fälle im Betrieb werden noch gelesen, das dauert ein paar Sekunden.', grenze: true }] } }
/** S5 24.12 : dieselbe Geduld wie die Lage (kern/useListe.js). Ohne sie stand hier « 37 Sachen », eine Sekunde bevor die letzte Quelle da war, und dort 38. @returns stopp() */
const QUELLEN = async (profil, dann) => { const [{ queryClient }, { messungIstGanz }] = await Promise.all([import('../../../data/queryClient.js'), import('../../zwillingZustand/zustand.js')]); return quellenBeobachten(profil, queryClient.getQueryCache(), () => { messungIstGanz(); dann() }) }
/** S5 24.12 : ein Fall, der gleich nach der Antwort dazukommt (der Wächter legt beim Öffnen einen ab), steht in der Lage sofort ; die Antwort zog nicht nach. So lange zieht sie nach, still, nur wenn sich ihr erster Satz ändert. */
export const NACH_MS = 120000
function nachziehen(letzte, neu, zeig) { let satz = letzte.saetze[0].text; const halt = zustandAbonnieren(() => { if (abgleichStand() === 'laeuft') return; try { const f = neu(); if (f && f.saetze && f.saetze[0].text !== satz) { satz = f.saetze[0].text; zeig(f, { still: true }) } } catch { halt() } }); const t = setTimeout(halt, NACH_MS); if (t && t.unref) t.unref(); return letzte }
export async function liegtAntwort(profil, { zeig = () => {}, quellen = QUELLEN, porten = PORTEN, liste = listeAusApp, wartenMs = WARTEN_MS, form = liegtForm } = {}) {
  // une nouvelle question relit : jusqu'au nouveau résultat, le dernier entier de cette session reste (C4-ABNAHME-2 : 29 → 24 → 29)
  const alt = gemerkt(werVon(profil))
  const aus = (b) => form(ohneMedizin(liste(profil, { dazu: mit(b) }), profil))
  quellenErwarten(profil); zeig(aus(alt)); let B = null, uhr = null, ab = null, zu = null
  try {
    B = berechnetNeu(nurLesen(await porten(profil)))
    const b = await new Promise((gib) => { const sieh = () => { const s = B.stand(); if ((s.frisch || !s.rechnet) && abgleichStand() !== 'laeuft' && quellenFertig(profil)) return gib(s); if (s.gelesen != null) zeig(aus(s)) }; uhr = setTimeout(() => gib({ ...B.stand(), rechnet: false }), wartenMs); B.abonnieren(sieh); ab = zustandAbonnieren(sieh); quellen(profil, sieh).then((h) => { zu = h; sieh() }, sieh); sieh() }), f = aus(b)
    return f && f.saetze && f.saetze[0] ? nachziehen(f, () => aus(b), zeig) : f
  } catch { return aus({ FAELLE: null, DRAN: null, gelesen: null, ...alt, frisch: false, rechnet: false }) } finally { clearTimeout(uhr); if (ab) ab(); if (zu) zu(); if (B) B.halt() }
}
