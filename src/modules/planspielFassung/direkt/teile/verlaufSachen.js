// Les noms derrière les numéros du Verlauf : quelle Fahrt, quel véhicule, quel article, quelle Aufgabe, quelle Kette (ordre du Chef, 23.12., 18:42, point 3).
// Lecture seule, par la porte de l'app : ce que cette personne ne peut pas lire reste absent, et la phrase s'en passe. Rien de ceci n'est envoyé à la page tel quel.
import { magasin } from '../schluessel.js'
export const KEYS = { kraftstoff: 'state:fuelreq', fuhrpark: 'state:fuhrpark', material: 'state:material', koordination: 'state:koordination', ketten: 'state:ketten', fahrgemeinschaften: 'state:fahrgemeinschaften', unterkunft: 'state:unterkunft', projekte: 'state:projekte' }
export const teil = {
  name: 'verlaufSachen', braucht: [], liefert: ['SACHEN'], tabellen: [...magasin(Object.values(KEYS)), 'profiles'], kopieSelbst: Object.values(KEYS),
  async rechne(K) {
    const SG = await import('../../../../lib/storage.js'), lies = async (k) => { try { const r = await SG.sGetStand(k, null); return r.gefallen ? null : r.wert } catch { return null } }
    const konten = (async () => { try { const { data, error } = await K.sb.from('profiles').select('id,name'); return error ? null : data } catch { return null } })()   // à qui est un accès : la base ne donne que les comptes que cette personne peut voir
    return { SACHEN: { ...Object.fromEntries(await Promise.all(Object.entries(KEYS).map(async ([n, k]) => [n, await lies(k)]))), zugaenge: await konten } }
  },
}
