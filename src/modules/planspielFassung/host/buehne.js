// ============================================================
//  PLANSPIEL-FASSUNG · HÔTE — LE DÉROULEMENT (sans React, testable) :
//   ① la page et le premier passage partent ensemble ; ② la page dit « bereit » : elle reçoit la dernière lecture gardée, datée ;
//   ③ puis chaque passage, en entier, dès qu'il est fini ; ④ un « puls » au moins toutes les 20 s (la page dit « Keine Nachricht » après 90 s).
//  Une pièce qui manque ne ferme pas la page (stuecke.js) ; seuls D1, D2 et Z_kern sont exigés.
//  Un profil qui ne voit pas les montants reçoit des blocs sans montant (direkt/ohneBetraege.js) : retirés ICI, avant tout envoi.
//  Bild (ce que Host.jsx montre) : { phase: 'laden' | 'seite' | 'fehler', src, grund, anteil }   anteil : part du premier passage déjà lue, 0 à 1
// ============================================================
import { harmlos } from "./harmlos.js";
import { nameVon, OHNE_FRAGE } from '../direkt/nachfrage.js'
import { nachricht, vonSeite, startFehlt, oeffnetOhnePlan, bloeckeVon, iso, SEITE, BLOECKE } from './protokoll.js'
import { stueckeFuellen } from './stuecke.js'
import { WIEDER, WIRD } from '../direkt/oeffnen.js'
import { aufAltePlaetze } from './plaetze.js'
import { entpacken } from './letzte.js'
import { textVon } from './texte.js'
import { fuerProfil, siehtBetraege } from '../direkt/ohneBetraege.js'
import { ichVonSeite, profileVonSeite } from '../direkt/ich.js'
import { wegeMessenAnstossen } from '../direkt/wegeMessen1224.js'
import { dranSeite } from '../direkt/dranSeite.js'
import { wegeSeite } from '../direkt/teile/wege.js'
import { ruheAn } from '../direkt/ruheSchalter.js'
import { dossierAn } from '../direkt/dossierSchalter.js'
import { leitstandAn } from '../direkt/leitstandSchalter.js'
import { teamStadtAn } from '../team/schalter.js'
import { filmStromNeu } from './filmStrom.js'
import { filmZielHoeren, filmZielNehmen } from './filmZiel.js'
import { filmAn } from '../direkt/filmSchalter.js'

export const PULS_MS = 20000, GEDULD_MS = 45000, ERST_BILD_MS = 5000, HOLT_MS = 2500, WIEDER_SEITE_MS = 15000
/** « Verbindung unterbrochen » ne se dit que si plus rien ne répond (COORD2, 23.12. : vu en production pendant que l'app lisait, sur un appareil lent).
 *  GUT_MS : un passage réussi depuis moins de ce temps prouve la liaison, même quand le canal rapide de l'app est fermé (horchen.js relit alors tout chaque minute).
 *  FRAGE_MS : le temps laissé au serveur pour répondre à une seule petite question, quand plusieurs clés sont tombées d'un coup. */
export const GUT_MS = 150000, FRAGE_MS = 8000

/** La dernière lecture de CETTE session (même compte, même profil, mêmes droits aux montants) : rouvrir montre la ville tout de suite. Jamais sur le disque.
 *  Quiconque d'autre ouvre la ville l'efface : elle ne reste pas en mémoire sous un autre compte. */
let SITZUNG = null
export const sitzungVergessen = () => { SITZUNG = null }
export const sitzungDa = (wer) => !!(SITZUNG && wer && SITZUNG.wer.startsWith(wer + '|'))

/** @param o.ich  { k, darf } (direkt/ich.js) : le profil connecté dans la langue de la page
 *  @param o.rechte    () => { lesen, simulieren, einstellen, tief } (../rechte/planspielRechte.js) : part avec les données (d3.planspielRechte), donc juste dès le premier affichage
 *  @param o.lebt      () => Promise<boolean> : le serveur répond-il ? (Host.jsx) ; sans lui, cinq clés tombées suffisent à dire « unterbrochen »
 *  @param o.werJetzt  () => le compte connecté MAINTENANT : une lecture finie sous un autre compte (changé dans un autre onglet) n'est ni montrée ni gardée */
export function buehneNeu({ antrieb, horcher, letzte: ablage = null, ursprung, wer = null, werJetzt = () => wer, ich, mensch = null, zeige, schliessen = () => {}, rechte = null, gelernt = null, lebt: serverLebt = null, filmNeu = filmStromNeu, netzDa = () => typeof navigator === 'undefined' || navigator.onLine !== false, planen = (f, ms) => setTimeout(f, ms), abbrechen = (t) => clearTimeout(t) }) {
  // le droit se relit à chaque fois : retiré dans la matrice, la ville gardée avec les montants ne revient pas
  const werIch = () => { if (!wer) return null; const { geld, tank } = ichVonSeite(ich.k); return `${wer}|${ich.k}|${geld}|${tank}${rechte ? '|' + JSON.stringify(rechte()) : ''}` }
  // la clé d'aujourd'hui, jamais celle d'une lecture gardée : éteinte, elle s'éteint aussi sur la dernière ville
  const mitRuhe = (alt) => { const d3 = { ...alt, ruhe: true, dossier1225: true, zeitfilm1225: true, team1225: true, leitstand1226: true }; if (!ruheAn()) delete d3.ruhe; if (!dossierAn()) delete d3.dossier1225; if (!filmAn()) delete d3.zeitfilm1225; if (!leitstandAn()) delete d3.leitstand1226; if (!teamStadtAn()) delete d3.team1225; return d3 }
  // ZWILLING-SMART-4 24.12 (clé zwilling:ein_gedaechtnis_1224) : « n Sachen gelernt » pour la page (ZUSATZ.gelerntEins) ; le nombre d'aujourd'hui, jamais celui d'une lecture gardée ; null : pas de champ
  const mitGelernt = (d3) => { const x = { ...d3 }; delete x.gelerntEins; const g = (() => { try { return typeof gelernt === 'function' ? gelernt() : null } catch { return null } })(); return g && g.an === true && Number.isInteger(g.n) ? { ...x, gelerntEins: { an: true, n: g.n } } : x }
  /** K7 24.12 : le nombre arrive souvent APRÈS la ville. La même lecture avec le nombre d'aujourd'hui ; rien à changer : le même objet, la page ne reçoit rien. */
  const gelerntFrisch = (x) => { if (!x || typeof x.d3 !== 'string') return x; const alt = JSON.parse(x.d3), neu = mitGelernt(alt); return JSON.stringify(alt.gelerntEins || null) === JSON.stringify(neu.gelerntEins || null) ? x : { ...x, d3: JSON.stringify(neu) } }
  const mitR = (d3) => mitGelernt(mitRuhe(rechte ? { ...d3, planspielRechte: rechte() } : d3))
  const fremd = () => { if (!wer) return false; let k; try { k = werJetzt() } catch { k = null } return k !== wer }
  let lebt = true, kannNicht = false, rahmen = null, bereit = false, da = false, H = null, A = null, liest = false, pulsT = null, geduldT = null, erstT = null, runde = 0, letzte = null, misch = null, jetzt = null, dran = null, serverWeg = false, gutAm = 0, antwortAm = 0, frage = null, wiederT = null
  let recht = werIch()
  const hat = {}   // le texte de chaque bloc que la page a déjà
  let bild = { phase: 'laden', src: null, grund: null, anteil: 0 }
  const setz = (x) => { if (!lebt) return; bild = { ...bild, ...x }; zeige(bild) }
  const post = (art, rest) => { const f = rahmen && rahmen.contentWindow; if (!lebt || !f || !bereit) return false; f.postMessage(harmlos(nachricht(art, rest)), ursprung); return true }
  // JUMEAU-1 25.12 : chaque geste neuf du journal joue dans la ville (clé zwilling:zeitfilm_1225, lue à chaque tour)
  const film = filmNeu({ profil: (profileVonSeite(ich.k) || [])[0] || null, schicken: (gesten, mehr) => filmPost({ gesten, ...mehr }) })
  function filmPost(m) { const f = rahmen && rahmen.contentWindow; if (lebt && f && bereit && !fremd()) f.postMessage(harmlos({ von: 'josan-film', ...m }), ursprung) }
  // « In der Stadt ansehen » : la ville va à cette minute (host/filmZiel.js), dès qu'elle est à l'écran
  const filmHin = () => { if (!da) return; const am = filmZielNehmen(); if (am !== null) filmPost({ hin: am }) }, filmZielAb = filmZielHoeren(filmHin)
  const weg = () => { if (!fremd()) return false; if (lebt) schliessen(); return true }   // die Stadt des einen bleibt nicht vor dem anderen stehen
  /** 'live' : chaque changement arrive tout de suite · 'minute' : le canal rapide est fermé, mais l'app lit (chaque minute, tout) · 'weg' : pas de réseau, ou le serveur ne répond pas */
  const netzArt = (n) => (n === 'offline' || serverWeg ? 'weg' : n === 'live' ? 'live' : liest || (gutAm && Date.now() - gutAm < GUT_MS) ? 'minute' : 'weg')
  /** Plusieurs clés sont tombées. Sur un appareil lent, ce sont des réponses arrivées trop tard : on le demande au serveur avant de dire que la liaison est coupée.
   *  Un délai dépassé parce que l'appareil lui-même s'est figé ne compte pas : on attend encore une fois. Une réponse tardive corrige. */
  const serverFragen = () => {
    // aussi quand il est déjà dit coupé : une seule donnée encore tombée ne doit pas garder « unterbrochen » alors qu'il répond de nouveau
    if (frage || (antwortAm && Date.now() - antwortAm < FRAGE_MS)) return
    if (typeof serverLebt !== 'function') { serverWeg = true; return }
    const f = frage = { t: null }, sagen = (da) => { if (!lebt || frage !== f) return; serverWeg = !da; if (da) antwortAm = Date.now(); puls() }
    const warten = (nochmal) => { const t0 = Date.now(); f.t = planen(() => { f.t = null; if (nochmal && Date.now() - t0 > FRAGE_MS * 1.5) warten(false); else sagen(false) }, FRAGE_MS) }
    warten(true)
    Promise.resolve().then(serverLebt).then((ok) => ok === true, () => false).then((da) => { if (frage !== f) return; if (f.t !== null) abbrechen(f.t); f.t = null; sagen(da); frage = null })
  }
  const frageZu = () => { if (frage && frage.t !== null) abbrechen(frage.t); frage = null }
  const puls = () => { if (pulsT !== null) abbrechen(pulsT); pulsT = null; if (weg()) return; pulsT = lebt ? planen(puls, PULS_MS) : null; const z = H && H.zustand(), netz = netzArt(z ? z.netz : 'live'); post('puls', { verbunden: netz !== 'weg', netz, laeuft: liest }) }
  const senden = (x) => {
    if (!x || !bereit) return; const b = {}; for (const k of BLOECKE) if (hat[k] !== x[k]) { b[k] = x[k]; hat[k] = x[k] }
    post('stand', { gelesen: iso(x.gelesen), quelle: x.quelle, ...b, nichtGelesen: x.nichtGelesen, ...(x.da === undefined ? {} : { da: x.da }) }); if (x.quelle === 'direkt') post('autopilot', { lesung: x.lesung, mensch }); if (dran) post('dran', { dran })
  }
  const dranSenden = (d) => { if (!d) return; dran = { ...d, h: [] }; if (SITZUNG && SITZUNG.wer === werIch()) SITZUNG.dran = dran; post('dran', { dran: d }) }   // une passation se montre une fois ; après un rechargement, seulement chez qui c'est
  /** Réouverture : les maisons viennent d'être lues, le reste est encore l'ancienne lecture et le dit, avec son heure. Rien de cela n'est gardé ni rangé. */
  const haeuserNeu = async (p) => {
    if (p.erst !== WIEDER) return; const vor = letzte, w = werIch(); let text, alt
    try { text = vor.d1[0] === '{' ? vor.d1 : await entpacken(vor.d1); alt = JSON.parse(text) } catch (e) { return console.warn('[planspiel-fassung] letzte Stadt nicht lesbar', e) }   // aus der Datenbank kommt sie gepackt
    if (!lebt || weg() || jetzt || letzte !== vor || w !== werIch()) return
    const d1 = aufAltePlaetze(alt, fuerProfil({ d1: p.werte.get('D1'), d2: null, d3: null }, ich.k).d1); if (!d1) return   // une chose d'avant n'est plus là : l'ancienne ville reste entière jusqu'à la fin
    const neu = JSON.stringify(d1)   // nichts hat sich bewegt: derselbe Text wie vorher, dann wechselt die Seite nur die Uhrzeit und baut sich nicht neu auf
    misch = { ...letzte, quelle: 'direkt', gelesen: p.gelesen, lesung: null, d1: neu === text ? vor.d1 : neu, nichtGelesen: p.nichtGelesen.map((x) => (x.grund === WIRD ? { ...x, stand: iso(letzte.gelesen) } : x)) }; senden(misch)
  }
  A = antrieb({
    // le serveur ne répond plus alors que le réseau est là : l'ancienne lecture garde son heure, et la page dit « Verbindung unterbrochen » (puls), pas « Direkt »
    gibAusfall: (x) => { if (!lebt || weg()) return; if (jetzt) senden(jetzt = { ...jetzt, nichtGelesen: x.nichtGelesen }); if (x.weg) serverFragen(); puls() },
    // rien d'une lecture d'avant à l'écran : la ville s'ouvre dès qu'elle tient debout, le reste suit ; elle y est : les maisons neuves d'abord (direkt/oeffnen.js)
    inZweiZeiten: () => (jetzt ? false : letzte ? WIEDER : true),
    gib: (p) => {
      if (!lebt || weg() || (p.erst && jetzt)) return; if (p.erst && letzte) return haeuserNeu(p); if (p.weg) serverFragen(); else { serverWeg = false; frageZu(); if (p.gelesen != null) gutAm = SITZUNG && SITZUNG.von === p ? Math.min(p.gelesen, Date.now()) : Date.now() }   // le « puls » qui suit chaque passage (arbeitet) le dit ; un passage redit par le moteur gardé (halten.js) ne prouve la liaison que pour SON heure
      // ohne Wochenplan: eine leere Bühne öffnet trotzdem (COORD2 23.12.) ; was schon gut dasteht, von jetzt oder von vorher, bleibt
      const fehlt = startFehlt(p.werte), ohnePlan = fehlt.length > 0 && p.gelesen != null && oeffnetOhnePlan(p.werte) && !letzte && (!jetzt || jetzt.ohnePlan === true)
      if (p.gelesen == null || (fehlt.length && !ohnePlan)) { console.warn(`[planspiel-fassung] die Stadt braucht noch: ${startFehlt(p.werte).join(', ')} · ${(p.nichtGelesen || []).map((x) => x.was + (x.grund ? ` (${x.grund})` : '')).join(' · ')}`); if (jetzt) senden(jetzt = { ...jetzt, nichtGelesen: p.nichtGelesen }); return }
      // le moteur attendait (halten.js) et redit ce que cette session a déjà rangé : rien à refaire
      if (!p.erst && SITZUNG && SITZUNG.von === p && SITZUNG.wer === werIch()) { recht = SITZUNG.wer; dran = SITZUNG.dran || dran; jetzt = SITZUNG.stand; misch = null; return senden(jetzt) }
      const b = fuerProfil(bloeckeVon(p.werte, !!p.werte.roh && siehtBetraege(ich.k)), ich.k), { geld, tank } = b.d3.profil.ich; if (!p.werte.has('Z_profil')) delete b.d3.profil   // le filtre pose toujours `profil` : pas lu, il doit rester absent, donc nommé
      const w = werIch(), { d3, ng, rang } = stueckeFuellen({ d1: b.d1, d3: b.d3, ng: p.nichtGelesen, alt: w === recht ? jetzt || letzte : null }); recht = w   // ein anderes Recht seit der letzten Lesung: kein altes Stück
      const ent = p.werte.get('ENTSCHIEDEN')
      b.d3 = { ...mitR(d3), ...(ent ? { entschieden: fuerProfil({ d1: null, d2: null, d3: { entschieden: ent } }, ich.k).d3.entschieden } : {}), profil: { ...d3.profil, ich: { ...ich, geld, tank } } }   // le profil connecté vient d'ici, jamais d'une lecture : sans lui la page ouvrirait toutes les vues (seite/wer.js)
      jetzt = { quelle: 'direkt', gelesen: p.gelesen, nichtGelesen: ng, lesung: p.lesung, rang, ...(p.da === undefined ? {} : { da: p.da }), ...(p.erst ? { erst: true } : {}), ...(ohnePlan ? { ohnePlan: true } : {}) }; misch = null; for (const k of BLOECKE) jetzt[k] = textVon(b[k])
      if (w && !p.erst && !ohnePlan) SITZUNG = { wer: w, stand: jetzt, von: p, dran }
      if (!p.erst && !ohnePlan) wegeMessenAnstossen({ profile: profileVonSeite(ich.k), weiter: () => lebt })   // N8, 24.12. : les distances qui manquent se mesurent après la lecture (clé éteinte : rien)
      if (bild.phase === 'fehler' && bild.grund === 'daten') setz({ phase: da ? 'seite' : 'laden', grund: null })
      senden(jetzt); if (ablage && !p.erst && !p.halb && !ohnePlan) ablage.ablegen(jetzt).catch(() => {})
    },
    fortschritt: (n, von) => { const a = von ? Math.floor((n / von) * 20) / 20 : 0; if (bild.phase === 'laden' && !letzte && a > bild.anteil) setz({ anteil: a }) },
    gibWege: (w) => { if (weg()) return; const wege = wegeSeite(w); if (wege) post('wege', { wege }) },   // une fois, avant le « stand » : la page retient l'échange pendant le parcours ; jamais répété
    gibDran: ({ dran: d, faelle }) => weg() || dranSenden(dranSeite({ dran: d, faelle })),
    arbeitet: (an) => { liest = an; puls(); if (!an && !jetzt && !letzte && bild.phase === 'laden') setz({ phase: 'fehler', grund: 'daten' }) },   // le premier passage est fini et il manque de quoi dessiner : dit, et relu tout seul
  })
  // eine Lesung aus der Datenbank gilt nur für das Profil und die Beträge, mit denen sie gelesen wurde (ein Konto kann mehrere Profile haben) ; nicht lesbar, nicht gezeigt
  const unter = (l) => { if (!l || !l.d3) return null; const d3 = JSON.parse(l.d3), { geld, tank } = ichVonSeite(ich.k), v = (d3.profil && d3.profil.ich) || {}; if (v.k !== ich.k || v.geld !== geld || v.tank !== tank) return null; return { ...l, d3: JSON.stringify({ ...mitR(d3), profil: { ...d3.profil, ich: { ...ich, geld, tank } } }) } }
  const anfangen = () => { if (!lebt) return; A.tabellen().then((t) => { if (lebt && !H) H = horcher({ tabellen: t, wecken: (s) => A.wecken(s), zustand: puls }) }, (e) => console.error(e)); A.wecken() }   // beides lädt die Teile: nie, während sich eine Stadt von vorher aufbaut
  const lesen = () => { if (erstT === null) return; abbrechen(erstT); erstT = null; anfangen() }
  /** La page elle-même n'est pas venue (réseau coupé) : dit avec l'heure de la dernière lecture, puis redemandé tout seul, au retour du réseau (netzWieder) et sinon toutes les 15 s. */
  const seiteFehlt = () => { if (!lebt) return; const l = jetzt || letzte; setz({ phase: 'fehler', grund: 'seite', src: null, stand: l ? l.gelesen : null }); wiederPlanen() }
  const wiederAb = () => { if (wiederT !== null) abbrechen(wiederT); wiederT = null }
  const wiederPlanen = () => { wiederAb(); wiederT = planen(() => { wiederT = null; if (!lebt || bild.phase !== 'fehler' || bild.grund !== 'seite') return; if (netzDa()) nochmal(); else wiederPlanen() }, WIEDER_SEITE_MS) }
  const nochmal = async () => { wiederAb(); da = false; await los() }
  const warten = () => { if (geduldT !== null) abbrechen(geduldT); geduldT = planen(() => { geduldT = null; if (!bereit) seiteFehlt() }, GEDULD_MS) }
  const seite = () => { bereit = false; for (const k of BLOECKE) delete hat[k]; setz({ phase: 'laden', grund: null, src: `${SEITE}?n=${++runde}` }); warten() }
  const los = async () => {
    seite(); if (SITZUNG && SITZUNG.wer !== werIch()) SITZUNG = null
    if (!jetzt && SITZUNG) letzte = { ...SITZUNG.stand, quelle: 'letzte' }
    if (!jetzt && A.weiter) A.weiter()   // le moteur est resté là : son dernier état, tout de suite
    if (!letzte && !jetzt && ablage) { let uhr; await Promise.race([holen(), new Promise((ok) => { uhr = planen(ok, HOLT_MS) })]); abbrechen(uhr); if (lebt && letzte && !jetzt && A.weiter) A.weiter() }
    if (!lebt) return
    // une ville déjà connue s'affiche d'abord, puis on relit : les deux ensemble se gênent (un seul fil)
    if (letzte || jetzt) { if (erstT !== null) abbrechen(erstT); erstT = planen(lesen, ERST_BILD_MS) } else anfangen()
  }
  const holen = async () => {
    try { const l = unter(await ablage.holen()); if (lebt && !fremd() && l && l.gelesen && BLOECKE.every((k) => l[k])) { letzte = { ...l, quelle: 'letzte', nichtGelesen: l.nichtGelesen || [] }; if (!jetzt) { if (bild.grund === 'daten') setz({ phase: 'laden', grund: null }); senden(letzte) } } } catch (e) { console.warn('[planspiel-fassung] letzte Lesung nicht da', e) }
  }
  return {
    los, bild: () => bild,
    /** Host.jsx : le nombre « Sachen gelernt » est lu. La ville déjà montrée le reçoit, la ville de la session aussi (réouverture). */
    gelerntNeu() {
      if (!lebt || weg()) return
      const vor = jetzt || misch || letzte, s = SITZUNG && SITZUNG.wer === werIch() ? SITZUNG.stand : null, sNeu = gelerntFrisch(s)
      if (s && sNeu !== s) SITZUNG = { ...SITZUNG, stand: sNeu }
      jetzt = jetzt === s ? sNeu || jetzt : gelerntFrisch(jetzt); misch = gelerntFrisch(misch); letzte = gelerntFrisch(letzte)
      const nach = jetzt || misch || letzte; if (nach !== vor) senden(nach)
    },
    /** La lecture que la page montre en ce moment (celle de `senden`) : Josan répond avec elle, jamais avec une autre. */
    stand: () => jetzt || misch || letzte,
    nachricht(e) {
      const d = lebt ? vonSeite(e, { ursprung, fenster: rahmen && rahmen.contentWindow }) : null; if (!d) return
      if (d.art === 'bereit') { bereit = true; if (geduldT !== null) { abbrechen(geduldT); geduldT = null } for (const k of BLOECKE) delete hat[k]; puls(); senden(jetzt || misch || letzte) }
      else if (d.art === 'gezeigt') { da = true; film.los(); filmHin(); if (bild.phase !== 'seite') setz({ phase: 'seite', grund: null }); lesen(); if (!d.fragt && !kannNicht) { kannNicht = true; A.wecken(new Set(OHNE_FRAGE)) } }   // une page d'avant ne sait pas demander : tout est lu pour elle, comme avant
      else if (d.art === 'fehler') { console.error('[planspiel-fassung] ' + String(d.grund || '').slice(0, 200)); if (!da) setz({ phase: 'fehler', grund: 'start' }) }   // une page déjà montrée garde l'ancienne lecture et le dit elle-même
      else if (d.art === 'lesen') { const n = nameVon(d); if (n) A.wecken(new Set(n)); else A.wecken() }   // avec un vœu : seulement ce Teil (direkt/nachfrage.js)
      else if (d.art === 'zurueck') schliessen()
    },
    /** L'iframe a fini de charger. La page n'est pas dans ce build : le serveur rend l'app elle-même, elle s'ouvrirait dans son propre cadre. */
    geladen(el) { rahmen = el; let gut; try { gut = !!el.contentWindow.PSBUEHNE } catch { gut = false } if (!gut) { if (geduldT !== null) { abbrechen(geduldT); geduldT = null } seiteFehlt() } },
    rahmenSetzen(el) { rahmen = el },
    nochmal,
    /** Le réseau revient : une page qui n'était pas venue, ou une ville restée sans fichiers, est redemandée tout de suite. */
    netzWieder() { if (lebt && bild.phase === 'fehler' && bild.grund !== 'daten') nochmal() },
    stop() { lebt = false; film.stop(); filmZielAb(); frageZu(); wiederAb(); for (const t of [pulsT, geduldT, erstT]) if (t !== null) abbrechen(t); if (H) H.stop(); A.stop() },
  }
}
