// ============================================================
//  JOSAN UND ZWILLING, EIN KOPF · DIE TÜR FÜR DEN ASSISTENTEN (S7-EINS, 23.12.2026, clé josan:zwilling_eins_1223).
//  `zwillingFragt` dit tout de suite si la question va au jumeau ; `zwillingAntwort` rend la réponse par étapes (`zeig`) puis la dernière.
//  Seulement pour qui peut ouvrir la ville (oeffnen.js#stadtZeigen) : les autres gardent le Josan d'hier, exactement.
// ============================================================
import { zwillingEinsAn } from './schalter.js'
import { frageLesen, flach } from './frage.js'
import { THEMEN, themaFrage, themaOhneLage, themaTag } from './thema.js'
import { istWert } from './werte1226.js'
import { zahlFrage } from './zahlen.js'
import { zwillingNeuAn } from '../../zwillingNeu/kern/schalter.js'
import { stadtZeigen, stadtOeffnen } from './oeffnen.js'
import { ansichtenVon, darfSchreiben, schreibRechteAktuell } from '../../../lib/roles.js'
import { BUERO_PROFILE } from '../../../lib/assistent/wissen/szenario.js'
import { fallNehmen, fallZeigen } from './post.js'
import { besterPlanVorSendenAn } from '../../einsatzsteuerung/besterPlan/schalter.js'   // part P (24.12.) : « Was ist der beste Plan für diese Woche? », même calcul que la carte avant « Plan senden »
import { stadtSprechenAn } from '../stadtSprechen/schalter.js'
import { lesenMit, hinZeigen, mitFaellen } from '../stadtSprechen/frage.js'
import { warumFrage } from './warumFrage1224.js'
import { fassungGesteAn } from '../geste/schalter.js'
import { leitstandAn } from '../direkt/leitstandSchalter.js'
import { aktuellerLeser } from '../../v2/anschluss/sicht.js'
import { motorNamenAn, motorFrage, motorAntwort } from './motorNamen1225.js'

// réponse, lecture et moteur : chargés à la première question pour le jumeau, jamais avant (clé éteinte : jamais)
let TEILE = null
const teile = () => (TEILE = TEILE || Promise.all([import('./antwort.js'), import('./lesung.js'), import('./rechenwerk.js')]).then(([A, L, W]) => ({ ...A, lesung: L.lesungNeu(), werk: W.rechenwerkNeu() })).catch((e) => { TEILE = null; throw e }))
const darf = (kontext) => zwillingEinsAn() && !!kontext && !!kontext.drole && stadtZeigen(kontext.drole)
const buero = (kontext) => zwillingEinsAn() && !!kontext && BUERO_PROFILE.includes(kontext.drole)
/** Qui écrit au plan a le Planungsassistent, avec ou sans la ville : pour « wenn … ausfällt » et « Wer kann … übernehmen? », il lit la même liste. */
const planer = (kontext) => { try { return buero(kontext) && darfSchreiben('plan', kontext.drole, schreibRechteAktuell()) } catch { return false } }
/** Wer die Karte von Smart sieht, bekommt auf « Was ist der beste Plan? » denselben Vorschlag (Leitstand) ; « Übernehmen » bleibt bei dem, der am Plan schreibt. */
const siehtBestenPlan = (kontext) => { try { return planer(kontext) || (leitstandAn() && buero(kontext) && !!aktuellerLeser().darf.plan) } catch { return false } }
const ohneUebernehmen = (f, kontext) => (!f || planer(kontext) ? f : { ...f, gesten: (f.gesten || []).filter((g) => g.id !== 'bester_plan_uebernehmen') })
const hatAnsicht = (drole, v) => { try { return (ansichtenVon(drole) || []).includes(v) } catch { return true } }
const heuteBerlin = (ms) => new Date(ms).toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' })
/** MIT DER STADT SPRECHEN (T1, zwilling:stadt_sprechen_1224) : « Zeig mir, was morgen gefährlich ist. » Clé éteinte : la lecture d'hier, exactement. */
const lesen = lesenMit(frageLesen, stadtSprechenAn, () => heuteBerlin(Date.now()))
export const WARTET = Object.freeze({ sprache: 'de', art: 'antwort', saetze: [{ text: 'Ich schaue in den Zwilling …', kopf: true }], gesten: [] })

/** Au plus 5 s sans rien de vrai à montrer : Josan le dit, avec un doigt pour redemander. La réponse, si elle arrive encore, prend la place. */
export const FRIST_MS = 5000
export const NOCH_NICHT = Object.freeze({ sprache: 'de', art: 'praezisierung', saetze: [{ text: 'Die Antwort ist noch nicht gelesen. Kommt sie gleich noch, steht sie hier.', kopf: true }], gesten: [], vorschlaege: [{ art: 'nochmal', text: 'Noch einmal', einsetzen: '' }] })

/** « Wer kann … übernehmen? » sans Schicht ouverte : Josan dit qui est libre, et un doigt mène à la semaine dans la ville. */
const mitWeg = (f, q) => (q && q.nurOffen && f && f.art === 'antwort' ? { ...f, gesten: [...(f.gesten || []), { id: 'zwilling', art: 'zwilling', ziel: { haus: 'wochenplan' }, text: 'Im Digitalen Zwilling öffnen: Wochenplan' }] } : f)

/** « Was muss ich heute noch entscheiden? » chez qui n'a pas la ville : ce qui est à LUI, pas ce qui attend la direction. */
const ENTSCHEIDEN = /^was (muss|soll|darf) ich( heute| jetzt| noch| alles)* entscheiden[ ?!.]*$/

/** « Warum steht das hier? » (warum1224.js) : `zuletzt` = la dernière réponse montrée ; « das » en parle. Pour chaque profil du bureau, comme la liste. */
export const warumSache = (text, kontext, zuletzt = null) => (buero(kontext) ? warumFrage(text, zuletzt) : null)

/** « Öffne die Fristenvorschau », « Was heißt Ausfallsicherheit? » (motorNamen1225.js, clé josan:motor_namen_1225) : la réponse tout de suite ; « öffne » ouvre aussi la vue. Bureau seulement. */
export function motorSagt(text, kontext, oeffne = stadtOeffnen) {
  const q = buero(kontext) && motorNamenAn() ? motorFrage(text) : null; if (!q) return null
  const stadt = darf(kontext), f = motorAntwort(q, { stadt }); if (stadt && q.art === 'auf') oeffne({ motor: q.nr }); return f
}

/** null : la question d'hier, la réponse d'hier. Sinon { q, fall } ; q null : seulement le cas apporté par la page, dit après la réponse d'hier. */
export function zwillingFragt(text, kontext, zuletzt = null) {
  if (/rechnung/i.test(String(text || '')) && /überfällig|offen|verzug/i.test(String(text || '')) && /\s(?:mehr|länger|über|seit)\s+(?:als\s+|wie\s+)?\S+\s+tage/i.test(String(text || ''))) return null   // S2 25.12 (Z0) : eine Zahl von Tagen rechnet der Leser der Rechnungen, das Thema ließ sie weg
  const warum = warumSache(text, kontext, zuletzt); if (warum) return { q: { art: 'warum', frage: warum }, fall: null }
  if (/^⇢(?:(?:frei|sm)-|fuel-f20 |\S+ #)/.test(String(text || ''))) { const fall = darf(kontext) ? fallZeigen() : null; return fall ? { q: null, fall } : null }   // S1 24.12 : la question libre a son lecteur, sans attendre la ville (5 s)
  if (besterPlanVorSendenAn() && siehtBestenPlan(kontext) && /\b(beste[rnm]?|bessere[rnm]?) (wochen)?plan\b/.test(flach(text)) && !(darf(kontext) && istWert(zahlFrage(flach(text))))) return { q: { art: 'besterPlan', roh: String(text) }, fall: null }
  const wahl = buero(kontext) ? themaFrage(text) : null, thema = wahl && THEMEN[wahl].nurOhne && (!zwillingNeuAn() || hatAnsicht(kontext.drole, THEMEN[wahl].nurOhne)) ? null : wahl; if (thema && !(darf(kontext) && frageLesen(text)) && (zwillingNeuAn() || themaOhneLage(thema))) return { q: { art: 'thema', thema, tag: themaTag(text, heuteBerlin(Date.now())) }, fall: null }   // une sorte que la Lage de ce profil connaît ; une question à un nombre reste à la ville
  if (!darf(kontext)) { const q = buero(kontext) ? frageLesen(text) : null; return q && (q.art === 'liegt' || q.art === 'brennt') || (buero(kontext) && ENTSCHEIDEN.test(flach(text))) ? { q: { art: 'liegt' }, fall: null } : q && (q.art === 'wenn' || q.nurOffen) && planer(kontext) ? { q, fall: null, ohneStadt: true } : null }   // LA liste est à chaque profil du bureau, aussi pour « Was brennt heute? » (sans elle, Josan y voyait un ordre) ; le reste, à qui ouvre la ville
  const g = lesen(text), q = g && g.art === 'wenn' ? { ...g, roh: String(text) } : g, fall = fallZeigen(); return q || fall ? { q, fall } : null
}

/** « Was ist der beste Plan? » und « Wie viele Stunden sind in Gefahr? » : dafür gibt es genau eine Rechnung, die auch Smart und die Stadt zeigen. Kein anderer Leser deutet solche Sätze um (« in Gefahr » wurde sogar als Ort gelesen : « Soll gegen Ist bei Gefahr »)
 *  (26.12.2026, gesehen in Team : rechts « +7,5 Stunden mehr möglich », in der Mitte die Liste der Woche ; für « in Gefahr » die Stunden der Projekte). Rechte und Schalter wie bei zwillingFragt. */
export const hatEineRechnung = (text, kontext) => { try { const q = (zwillingFragt(text, kontext) || {}).q; return !!q && (q.art === 'besterPlan' || q.art === 'gefahr' || (q.art === 'zahl' && (q.id === 'stunden_gefahr' || istWert(q.id)))) } catch { return false } }

/** Absences, disponibilités et pièces arrivent après l'écran : on les attend un peu, plutôt que de dire « nicht gelesen » trop tôt. */
export async function weltMitPlan(plan, maxMs = 8000) {
  for (let t = 0; ; t += 400) { const w = plan(); if ((w && typeof w.ctxFuer === 'function') || t >= maxMs) return w; await new Promise((r) => setTimeout(r, 400)) }
}

/**
 * @param v ce que zwillingFragt a rendu ; `alt` : () => la réponse d'hier (si la ville ne sait pas répondre)
 * @param zeig (f) => void : la réponse sur la dernière lecture, avec son heure, pendant que la neuve arrive
 */
export async function zwillingAntwort(v, kontext, o = {}) {
  let da = false; const zeig = o.zeig || (() => {}), uhr = setTimeout(() => { if (!da) zeig(NOCH_NICHT) }, o.fristMs || FRIST_MS)
  const mitTun = v.q && v.q.art === 'wenn' && stadtSprechenAn() ? await import('../stadtSprechen/antwort.js').then((A) => A.mitErsatz, () => (f) => f) : (f) => f   // « Mach das » après « Was wäre, wenn … ausfällt? » (stadtSprechen, T1)
  try { return mitTun(await antwortHolen(v, kontext, { ...o, zeig: (f) => { da = true; clearTimeout(uhr); zeig(mitTun(f)) } })) } finally { da = true; clearTimeout(uhr) }
}
/** « Was passiert, wenn … ausfällt? » : le temps laissé à la ville avant de montrer la réponse rapide du Wochenplan. */
const SCHNELL_MS = 1500
async function antwortHolen(v, kontext, { alt, oeffne = stadtOeffnen, pauseMs = null, schnellMs = SCHNELL_MS, plan = null, zeig = () => {}, lesung = null, werk = null, jetzt = Date.now, sofort = async (d) => (await import('./liegt.js')).liegtSofort(d) } = {}) {
  if (v.q && v.q.art === 'besterPlan') { try { return ohneUebernehmen(await (await import('../../einsatzsteuerung/besterPlan/josan.js')).besterPlanAntwort({ text: v.q.roh, jetzt: jetzt() }), kontext) } catch { return alt() } }
  if (v.q && v.q.art === 'genehmigen') { try { return await (await import('../stadtSprechen/genehmigen.js')).genehmigenAntwort(v.q) } catch { return alt() } }   // T2 lot 4 : la phrase de la carte avant le geste (zwillingFolgen/), sans attendre la ville
  if (v.q && v.q.art === 'liegt') { try { return await (await import('./liegt.js')).liegtAntwort(kontext.drole, { zeig }) } catch { return alt() } }
  if (v.q && v.q.art === 'warum') { try { const [M1, M2] = await Promise.all([import('./liegt.js'), import('./warum1224.js')]), f = await M1.liegtAntwort(kontext.drole, { zeig: (g) => { if (!g.leer) zeig(g) }, form: M2.warumVon(v.q.frage, kontext.drole, { schreibRechte: schreibRechteAktuell(), jetzt }) }); return f.leer ? alt() : f } catch { return alt() } }
  if (v.q && v.q.art === 'thema') { if (!zwillingNeuAn()) return themaOhneLage(v.q.thema) || alt(); try { const M1 = await import('./liegt.js'); const f = await M1.liegtAntwort(kontext.drole, { zeig: (g) => { if (!g.leer) zeig(g) }, form: M1.themaVon(v.q.thema, v.q.tag, kontext.drole) }); return f.leer ? alt() : f } catch { return alt() } }
  // qui remplace qui : la liste du Planungsassistent, sur la semaine que l'app a déjà lue
  const liste = plan ? async (f) => { const E = await import('../../assistent/handelnErsatz.js'); return E.ersatzLesen({ welt: await weltMitPlan(plan), ...f, jetzt: new Date(jetzt()), ...(f.posten ? { stellen: E.stellenFuer(f.posten) } : f.ids ? { stellen: E.offeneStellen(f.ids) } : {}) }) } : null
  if (v.q && v.q.nurOffen && liste) { const f = await import('./antwort.js').then((A) => A.postenAntwort(v.q, liste, { heute: heuteBerlin(jetzt()) })).catch(() => null); if (f) return v.ohneStadt ? f : mitWeg(f, v.q) }
  if (v.ohneStadt) { const w = plan && plan(), sd = (w && w.data && w.data.stammdaten) || {}, f = liste && v.q.art === 'wenn' ? await import('./antwort.js').then((A) => A.wennOhneStadt(v.q, liste, alt, { heute: heuteBerlin(jetzt()), namen: (sd.mitarbeiter || []).filter((m) => m && m.name && !m.archiviert).map((m) => m.name) })).catch(() => null) : null; return f || alt() }
  let nr = 0, M = null, erst = null, schnell = null, uhr = null   // schnell : la réponse rapide, une fois à l'écran ; elle attend SCHNELL_MS que la ville réponde d'elle-même
  // S1 24.12 (ordre « optimisé et performant ») : la première lecture de la ville prend 6 à 12 s. « Was passiert, wenn … ausfällt? » et « Wer springt ein? » ont déjà une réponse vraie
  //  dans le plan que l'app tient (la liste du Planungsassistent) : elle se montre tout de suite, la ville la remplace quand elle arrive, et elle reste si la ville ne vient pas.
  if (v.q && !v.fall && liste && v.q.art === 'wenn') { const w = plan && plan(), sd = (w && w.data && w.data.stammdaten) || {}; import('./antwort.js').then((A) => A.wennOhneStadt(v.q, liste, alt, { heute: heuteBerlin(jetzt()), namen: (sd.mitarbeiter || []).filter((m) => m && m.name && !m.archiviert).map((m) => m.name) })).then((f) => { if (nr === 0 && f) { erst = f; uhr = setTimeout(() => { if (nr === 0) { schnell = f; zeig(f) } }, schnellMs) } }, () => {}) }
  else if (v.q && !v.fall && v.q.art === 'einspringen') Promise.resolve().then(alt).then((f) => { if (nr === 0 && f && f.art === 'antwort') { erst = f; zeig(f) } }, () => {})
  // rien de gardé : la ville se lit en 6 à 8 s. La liste que l'app a déjà se montre tout de suite ; la lecture la remplace, jamais l'inverse
  if (v.q && v.q.art === 'brennt' && !v.fall) sofort(kontext.drole).then((f) => { if (nr === 0) zeig(f) }, () => {})
  const bau = async (b0) => {
    const b = leitstandAn() ? await (await import('./offen1226.js')).mitOffen(v.q, b0, (f, b1 = b0) => (werk || M.werk).frage(b1, f)) : b0   // Leitstand : une seule liste « in Gefahr » pour la ville et Wily
    const { antwortAus, mitFall, mitStand, mitStadtZeile } = M, rechne = (f) => (werk || M.werk).frage(b, f), heute = (b.kern && b.kern.heute) || heuteBerlin(jetzt()), stadt = v.q ? await (v.q.art === 'gefahr' ? (await import('../stadtSprechen/antwort.js')).gefahrAntwort : antwortAus)(v.q, b, rechne, { heute, echt: heuteBerlin(jetzt()), fallOffen: v.fall || fallNehmen(jetzt()), liste, uebernehmen: fassungGesteAn() && planer(kontext) }) : null
    const f = await mitFall(stadt || mitWeg(alt(), v.q), v.fall, b, rechne), g = stadt || v.fall ? mitStand(f, b) : f; return schnell ? mitStadtZeile(schnell, g) : g
  }
  try {
    M = await teile(); const b = await (lesung || M.lesung).holen(kontext.drole, (b0) => { const n = ++nr; bau(b0).then((f) => { if (n === nr && !f.ohneFaelle) zeig(f) }, () => {}) })
    nr++; const f = v.q && v.q.art === 'gefahr' ? await mitFaellen(b, { hole: () => (lesung || M.lesung).holen(kontext.drole), bau, zeig }, { ...(pauseMs == null ? {} : { pauseMs }) }) : await bau(b)   // la ville sans ses cas : Wily relit tout seul (stadtSprechen, T1)
    // S1 24.12 (N1) : die Stadt hat ihre Fälle nicht gelesen ; « Was brennt? » hat trotzdem eine wahre Antwort, die Liste der Lage dieses Profils (dieselbe wie « Was liegt bei mir? »)
    if (f && f.ohneFaelle && !v.fall) { try { return await (await import('./liegt.js')).liegtAntwort(kontext.drole, { zeig }) } catch { return f } }
    hinZeigen(v.q, f, oeffne); return f   // « zeig mir » (stadtSprechen, T1 ; clé éteinte : jamais de q.zeig)
  } catch (e) {
    nr++; if (erst) return erst; const f = alt(); return { ...f, saetze: [...f.saetze, { text: `Der Zwilling ist gerade nicht gelesen: ${String((e && e.message) || e).slice(0, 160).replace(/[.\s]+$/, '')}.`, grenze: true }] }
  }
}
/** La personne touche le champ : la lecture part déjà, sa première question n'attend pas. Clé éteinte ou sans la ville : rien ne part. */
export function zwillingWaermen(kontext) { if (darf(kontext)) teile().then((M) => M.lesung.holen(kontext.drole)).catch(() => {}) }
/** Le geste « Im Planspiel öffnen ». Rend la forme de lib/assistent/geste.js. */
export function zwillingOeffnen(geste, kontext) { if (geste && geste.ziel && geste.ziel.uebernehmen && planer(kontext)) { import('../../einsatzsteuerung/besterPlan/josan.js').then((M) => M.besterPlanGeste(geste.ziel.uebernehmen)).catch((e) => console.error(e)); return { ok: true, art: 'navigation', ziel: { view: 'mein_zwilling' } } }
  return darf(kontext) && !geste.ziel.uebernehmen && stadtOeffnen(geste.ziel) ? { ok: true, art: 'navigation', ziel: { view: 'mein_zwilling' } } : { ok: false, art: 'zwilling', refus: { code: 'stadt_zu', text: 'Der Digitale Zwilling lässt sich gerade nicht öffnen.' } } }
