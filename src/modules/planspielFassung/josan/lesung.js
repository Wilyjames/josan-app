// ============================================================
//  JOSAN UND ZWILLING, EIN KOPF · DIE LESUNG (S7-EINS, 23.12.2026) — Josan lit la ville avec ses propres Teile (../direkt/), jamais à côté.
//  Seulement ce que les réponses demandent : D1 (maisons), D2 (cas, semaine, profils), Z_kern (le monde du moteur), et LA mémoire du jumeau (Z_ged, ENTSCHIEDEN). Même session, mêmes droits, même filtre
//  des montants que la page (ohneBetraege.js). Rien n'est écrit, ni en base ni sur l'appareil.
//  Une lecture dure : la dernière de CETTE session part tout de suite, avec SON heure ; la neuve la remplace. Un autre compte n'en voit rien.
//  Clé josan:stadt_bereit_1224 (SRV2, 24.12.2026) : le moteur de la ville est déjà là pour ce compte (préparée, ou quittée il y a peu) → sa lecture, sans une demande de plus.
// ============================================================
import { stadtBereitAn, josanLiestWaehrend } from './bereit.js'
export const FRISCH_MS = 60000
/** Une lecture plus vieille que ça ne reviendra sans doute plus : « Noch einmal » en commence une neuve au lieu d'attendre la même. */
export const HAENGT_MS = 15000
/** Ce que Josan demande ; pour D2, seulement ce que ses réponses montrent (les neuf moteurs, les réglages, les 705 Abläufe restent à la ville). */
export const WILL = Object.freeze(['D1', 'D2', 'Z_kern', 'Z_profil', 'Z_ged', 'ENTSCHIEDEN']), DAZU = Object.freeze({ D2: ['BAU', 'FAELLE', 'DRAN', 'STUNDEOUT', 'PROFILE'], Z_ged: ['CONF2', 'WA'] })

/** Les Teile nécessaires, besoins compris. Pour Z_kern, tout ce qu'il prend volontiers (les distances et les coûts changent un trajet, donc le plan). */
export function teileFuer(teile, will = WILL, dazu = DAZU) {
  const von = new Map(teile.flatMap((t) => t.liefert.map((w) => [w, t]))), da = new Set()
  const geh = (w) => { const t = von.get(w); if (!t || da.has(t)) return; da.add(t); for (const b of t.braucht || []) geh(b) }
  for (const w of will) { geh(w); const t = von.get(w); if (t) for (const g of dazu[w] || t.gern || []) geh(g) }
  return teile.filter((t) => da.has(t))
}
/** Les blocs d'un passage → ce que les réponses lisent. `was` : les mots de ce qui manque. */
export function bloeckeAus(werte, { gelesen, nichtGelesen = [], ich, filter }) {
  const b = filter({ d1: werte.get('D1') || null, d2: werte.get('D2') || null, d3: { kern: werte.get('Z_kern') || null, profil: werte.get('Z_profil') || null, ged: werte.get('Z_ged') || null, entschieden: werte.get('ENTSCHIEDEN') || null } }, ich.k)
  return { D1: b.d1, D2: b.d2, kern: b.d3.kern, ged: b.d3.ged || null, entschieden: b.d3.entschieden || null, liste: (b.d3.profil && b.d3.profil.liste) || [], k: ich.k, gelesen, nichtGelesen, quelle: 'direkt' }
}

/** Ein Durchgang mit genau den Teilen, die Wilys Antworten brauchen ; `K` : der Kontext dessen, der rechnet (Worker oder Seite). */
export async function stadtLesen(K, profil) {
  const [L, I, O, N] = await Promise.all([import('../direkt/lauf.js'), import('../direkt/ich.js'), import('../direkt/ohneBetraege.js'), import('../direkt/nichtGelesen.js')])
  const { teile } = await L.alleTeile(), meine = teileFuer(teile), r = await L.laufen(K, meine, { gleichzeitig: 12 /* mesuré le 23.12 (monde inventé, trois passages) : 7,6 s à 4, 7,5 à 8, 6,8 à 12 ; autant de demandes */ })
  return bloeckeAus(K.werte, { gelesen: K.jetzt, nichtGelesen: N.nichtGelesenListe(r.bericht, meine, new Map()), ich: I.ichVon(profil), filter: O.fuerProfil })
}

/** So lange hat der Motor der Stadt allein ; danach liest Josan selbst mit, und was zuerst da ist, gilt. Der erste ganze Durchgang der Stadt dauert länger als Josans eigene Lesung. */
export const VORSPRUNG_MS = 700
/** `mit` : la lecture du moteur, ou null ; `selbst` : () => la lecture de Josan, lancée seulement s'il le faut. La première qui réussit. */
export function zuerstDa(mit, selbst, { ms = VORSPRUNG_MS } = {}) {
  return new Promise((ok, nein) => {
    let eigen = null; const los = () => { clearTimeout(uhr); if (eigen) return; eigen = Promise.resolve().then(selbst); eigen.then(ok, (e) => m.then((b) => (b ? ok(b) : nein(e)))) }
    const m = Promise.resolve(mit).catch(() => null), uhr = setTimeout(los, ms); m.then((b) => { if (b) { clearTimeout(uhr); ok(b) } else los() })
  })
}
const PORTEN = {
  wer: () => { try { return window.storage.kontoId() || null } catch { return null } },
  jetzt: () => Date.now(),
  /** La dernière lecture rangée par la ville (host/letzte.js) : seulement celle du même code de page, et pour ce compte (règles de la table). */
  async gelegt(profil) {
    const [H, I, O, S] = await Promise.all([import('../host/letzte.js'), import('../direkt/ich.js'), import('../direkt/ohneBetraege.js'), import('../../../supabase.js')])
    const l = await H.letzteNeu(S.supabase).holen(); if (!l) return null
    const auf = async (t) => (typeof t === 'string' ? JSON.parse(/^\s*\{/.test(t) ? t : await H.entpacken(t)) : t), [D1, D2, d3] = await Promise.all([auf(l.d1), auf(l.d2), auf(l.d3)])
    return bloeckeAus(new Map([['D1', D1], ['D2', D2], ['Z_kern', d3.kern], ['Z_profil', d3.profil], ['Z_ged', d3.ged], ['ENTSCHIEDEN', d3.entschieden]]), { gelesen: Date.parse(l.gelesen) || +l.gelesen || null, ich: I.ichVon(profil), filter: O.fuerProfil })
  },
  /** La lecture du moteur de la ville, s'il est là pour ce compte ; null : Josan lit lui-même. Mêmes blocs, même filtre que la lecture gardée. */
  async mitgelesen(profil) {
    try {
      const [P, I, O] = await Promise.all([import('../host/porten.js'), import('../direkt/ich.js'), import('../direkt/ohneBetraege.js')]), wer = P.PORTEN.wer(), s = wer ? await P.PORTEN.mitlesen({ schluessel: `${wer}|${profil}` }) : null
      const b = s && bloeckeAus(s.werte, { gelesen: s.gelesen, nichtGelesen: s.nichtGelesen || [], ich: I.ichVon(profil), filter: O.fuerProfil }); return b && b.D1 && b.D2 && b.kern ? b : null
    } catch (e) { console.warn('[josan] Stand der Stadt nicht übernommen', e); return null }
  },
  lesen: (profil) => (stadtBereitAn() ? zuerstDa(PORTEN.mitgelesen(profil), () => josanLiestWaehrend(() => PORTEN.selbst(profil))) : PORTEN.selbst(profil)),
  /** Im Worker (lesungHinten.js) ; geht er nicht, hier auf der Seite, wie bisher. Vorher rechnete sie immer hier : die Seite stand 4 bis 5 s still, kaum hatte jemand ins Feld getippt (Z2 26.12). */
  async selbst(profil) {
    const b = await import('./lesungHinten.js').then((m) => m.hintenLesen(profil)); if (b) return b
    const [C, S] = await Promise.all([import('../direkt/kontext.js'), import('../../../supabase.js')]); return stadtLesen(C.kontextNeu({ sb: S.supabase, profil }), profil)
  },
}
/** Une lecture où il manque des sources ne vaut que quelques secondes : le serveur est peut-être revenu. */
export const HALB_MS = 5000
const halb = (b) => !b || !b.D1 || (b.nichtGelesen || []).length > 0
/** @returns { holen(profil, zeig) } ; `zeig(bloecke)` : d'abord la dernière lecture (quelle: 'letzte'), puis la promesse rend la neuve. */
export function lesungNeu(porten = PORTEN) {
  let letzte = null, laeuft = null
  const wer = (profil) => { const k = porten.wer(); return k ? k + '|' + profil : null }
  return {
    async holen(profil, zeig = () => {}) {
      const w = wer(profil); if (letzte && letzte.wer !== w) letzte = null
      if (letzte && porten.jetzt() - letzte.b.gelesen < (halb(letzte.b) ? HALB_MS : FRISCH_MS)) return letzte.b
      let da = false; const alt = (b) => { if (!da && b && b.D1 && wer(profil) === w) zeig({ ...b, quelle: 'letzte' }) }
      if (letzte) alt(letzte.b); else if (w && porten.gelegt) porten.gelegt(profil).then(alt, () => {})   // sans lecture de cette session : celle que la ville a rangée
      const neu = () => { const p = porten.lesen(profil), l = { wer: w, p, seit: porten.jetzt() }; laeuft = l; p.then(() => { if (laeuft === l) laeuft = null }, () => { if (laeuft === l) laeuft = null }); return p }
      const mit = laeuft && laeuft.wer === w && porten.jetzt() - laeuft.seit <= HAENGT_MS; let b = await (mit ? laeuft.p.catch(() => null) : neu())
      if (mit && (!b || halb(b))) b = await neu()   // partie avant cette question, et ratée en partie : « Noch einmal » relit vraiment
      da = true; if (wer(profil) !== w) throw new Error('Das Konto hat gewechselt.')   // la ville de l'un ne répond pas à l'autre
      if (w && b.D1) letzte = { wer: w, b }
      return b
    },
    vergessen() { letzte = null; laeuft = null },
  }
}
