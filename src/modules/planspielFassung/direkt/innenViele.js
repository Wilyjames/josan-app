// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT (23.12.2026) — beaucoup d'intérieurs d'un même domaine, avec UNE lecture des sources.
//  host/innen.js#innenLesen ouvre UN intérieur : il relit toutes les sources à chaque appel. Pour 96 Baustellen et 106 personnes, cela
//  faisait plus de 2 500 requêtes, l'une derrière l'autre (75 s). Ici : les mêmes fonctions, dans le même ordre, mais les sources du domaine
//  (`innenQuellenJe` … `planStandQuellen`) sont lues une fois ; ensuite, par lieu, il ne reste que du calcul.
//  L'égalité avec innenLesen, lieu par lieu, est tenue par __tests__/einzel.test.js : si la chaîne de l'hôte change, ce test rougit.
//  Seulement les domaines dont le bâtiment vient de W1 (Baustelle, Mitarbeiter). Lecture seule.
// ============================================================
import { direktAn } from './schalterDirekt.js'
import { ansichtenVon } from '../../../lib/roles.js'
import { leseAnsichten } from '../../planspiel1215/host/serverSicht1223.js'
import { innenModellAn } from '../../../lib/planspielInnenModell1222.js'
import * as I from '../../planspiel1215/host/innen.js'
import { PLANSPIEL_PROFILE } from '../../planspiel1215/host/schalter.js'
import { namenNachRecht } from '../../planspiel1215/host/namenRecht.js'
import { innenQuellenJe, innenStempel } from '../../planspiel1215/host/innenQuellenJe.js'
import { innenListenQuellen } from '../../planspiel1215/host/innenListen1220.js'
import { innenListenBaustelle } from '../../planspiel1215/host/innenListenBaustelle1220.js'
import { innenBauMaterial1220 } from '../../planspiel1215/host/innenBauMaterial1220.js'
import { innenSignaleQuellen, innenSignaleSektion } from '../../planspiel1215/host/innenSignale1220.js'
import { innenReal1220 } from '../../planspiel1215/host/innenReal1220.js'
import { innenHalten, innenGrundDazu } from '../../planspiel1215/host/plan1222/innen/grund.js'
import { hinweiseImHaus } from '../../planspiel1215/host/plan1222/innen/haus.js'
import { belegeDazu } from '../../planspiel1215/host/plan1222/belege/belege.js'
import { tagesberichteDazu } from '../../planspiel1215/host/plan1222/berichte/summe.js'
import { W1_MODELLE } from '../../planspiel1215/host/innenW1Modell1222.js'
import { innenW1Quellen } from '../../planspiel1215/host/innenW1Lesen1222.js'
import { planStandQuellen } from '../../planspiel1215/host/planStand1222.js'
import { modell1222Fertig } from '../../planspiel1215/host/innenModell1222.js'

export const VIELE_DOMAENEN = Object.freeze(['baustelle', 'mitarbeiter'])

/** Laisse le navigateur dessiner : rend la main dès que `ms` de calcul sont passées. */
export function atemNeu(ms = 12) {
  let seit = Date.now()
  return async () => { if (Date.now() - seit < ms) return; await new Promise((ok) => setTimeout(ok, 0)); seit = Date.now() }
}

/**
 * Lit les sources de `domaene` une fois. → { lies(ziel, { kw }) } : le même résultat que innenLesen({ domaene, ziel }, …).
 * `merk` : la mémoire du passage (host/leseMerk1223.js), partagée avec « bau » ; sans elle, tout est relu.
 * `uhr` (HH:MM, Berlin) et `jetzt` (() => ISO) : l'heure de la lecture du passage ; sans elles, celle de la machine, comme l'hôte.
 * @param {string} domaene 'baustelle' | 'mitarbeiter'
 */
export async function innenViele(domaene, { profil = null, heute = null, q = null, quellen = null, an = direktAn, merk = null, uhr, jetzt } = {}) {
  if (!VIELE_DOMAENEN.includes(domaene)) throw new Error('innenViele: ' + domaene)
  if (!I.innenDomaeneAn(domaene, an)) return { lies: async () => ({ art: 'aus', domaene }) }
  const am = jetzt ? { jetzt } : {}, mod = await I.INNEN_MODULE[domaene](), f = mod[Object.keys(mod).find((k) => /^lesenInnen/.test(k))]
  const basis = quellen || I.innenQuellen(q || {}, { an }), rechte = leseAnsichten(ansichtenVon(profil) || [], basis)
  const qq = innenSignaleQuellen(domaene, await innenHalten(domaene, async () => innenBauMaterial1220(domaene,
    await innenListenBaustelle(domaene, await innenListenQuellen(domaene, await innenQuellenJe(domaene, basis, { mod, rechte, an, profil, ...am }), { rechte, an, ...am }), { rechte, an, ...am }), { an }),
  { basis, rechte, profil, heute, an }), { an, codes: mod.SIGNALE })
  const mitModell = innenModellAn(an)
  const [w1, gelesen] = mitModell ? await Promise.all([W1_MODELLE[domaene](), innenW1Quellen(domaene, qq, { rechte, profil, an, ...am, ...(merk ? { lesen: merk.w1 } : {}) }).then((b) => planStandQuellen(domaene, b, { rechte, an, ...(merk ? { lesen: merk.plan } : {}) }))]) : [null, null]
  const merkW1 = {}   // une lecture, 202 lieux : ce qui ne dépend que d'elle n'est calculé qu'une fois (_w1.js)
  const namen = namenNachRecht(profil, { an }) ?? PLANSPIEL_PROFILE.includes(profil)
  async function lies(ziel, { kw = null } = {}) {
    const e = { art: 'innen', domaene, leser: null, anker: null, filter: null, ziel, hinweis: null }
    const opt = { profil, heute, rechte, namen, kw, selbst: null, ...(domaene === 'mitarbeiter' ? { ma: ziel } : { ziel }) }
    let modell = innenSignaleSektion(domaene, innenStempel(f(qq, opt), qq), qq, { an, ma: opt.ma })
    modell = innenGrundDazu(domaene, await innenReal1220(domaene, ziel, modell, qq, { an, rechte, profil, heute, kw }), qq, { an })
    if (w1 && modell && modell.verweigert !== true) {
      try { const M = w1.modell({ merk: merkW1, gelesen, alt: modell, heute, ...(uhr === undefined ? {} : { uhr }), kw, rechte, profil, selbst: null, ziel }); if (!M.verweigert) modell = { ...modell, modell1222: M } } catch { /* l'intérieur d'hier, comme l'hôte */ }
    }
    modell = tagesberichteDazu(domaene, belegeDazu(domaene, modell, qq, { an, ziel }), qq, { an, rechte })
    if (!modell || typeof modell !== 'object') return { art: 'fehler', domaene }
    if (modell.verweigert !== true && mitModell) {
      try { modell = await modell1222Fertig(e, modell, basis, { profil, heute, kw, rechte, an, selbst: null, ...am, offen: (d) => I.innenDomaeneAn(d, an), stadt: q }) } catch { /* idem */ }
    }
    return { art: modell.verweigert === true ? 'verweigert' : 'innen', domaene, anker: null, filter: null, ziel, hinweis: null, modell: hinweiseImHaus(modell, { ohneGrundWeg: true }) }
  }
  return { lies }
}
