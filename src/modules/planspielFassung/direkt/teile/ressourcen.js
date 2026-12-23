// Ressourcen en direct (ligne 32) : véhicule, trajet, lit, matériel, carburant, et les maisons où ils ouvrent ou ferment une Schicht.
// Même calcul et même forme que s2.js, pour ces huit entrées seulement : { fuhrpark: { art, ms, m, alt }, … }. Le Bauer des maisons pose RESS par-dessus BAU.
// BAU relit 34 maisons ; celles-ci suffisent pour que la ville suive un changement de ressource sans attendre le reste.
import { RESSOURCEN_TABELLEN } from '../ressourcen.js'
import { innenLeser, grundVon, tankZeuge } from '../hilfe/innenLauf.js'
export const RESS_HAEUSER = Object.freeze(['fuhrpark', 'fahrgemeinschaft', 'unterkunft', 'material', 'kraftstoff', 'mitarbeiter', 'baustelle', 'profil/einsatzleiter'])
export const teil = {
  name: 'ressourcen', eilig: true, braucht: ['Q', 'I', 'IQ'], liefert: ['RESS'], tabellen: RESSOURCEN_TABELLEN,
  kopieSelbst: ['state:fuelreq'],   // les lecteurs des maisons le disent eux-mêmes (tankZeuge)
  async rechne(K) {
    const tankGefallen = tankZeuge(K), lesen = await innenLeser(K), eins = async (k) => {
      const t = Date.now(), [domaene, ziel = null] = k.split('/')
      try {
        const r = await lesen({ domaene, ziel }), a = r && r.modell
        return { art: r && r.art, ms: Date.now() - t, m: (a && a.modell1222) || null, alt: a ? { titel: a.titel, stand: a.stand, n: (a.objekte || []).length, ng: a.nichtGelesen, ablaeufe: a.ablaeufe, signale: a.signale, links: a.links } : null }
      } catch (e) { return { fehler: grundVon(e) } }   // une maison qui échoue se dit, les autres restent
    }
    const werte = await Promise.all(RESS_HAEUSER.map(eins)), RESS = Object.fromEntries(RESS_HAEUSER.map((k, i) => [k, werte[i]]))
    await tankGefallen()
    if (werte.every((w) => w.fehler)) throw new Error('Ressourcen: ' + werte[0].fehler)
    return { RESS }
  },
}
