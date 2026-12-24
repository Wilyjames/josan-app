// ============================================================
//  PLANSPIEL-FASSUNG · HÔTE — CE QUE LE MOTEUR REPREND DE L'APP SANS LE RELIRE (C2-PLAN-BILD, 23.12.2026). Dans le Worker, la mémoire des écrans est vide :
//  l'hôte la prête au départ, puis à chaque réveil si elle a changé. Sans cela une valeur connue de l'app deviendrait « nicht gelesen ».
//   · abfragen : le Postfach de l'Abteilung ; sa lecture répare un index en base et la ville n'écrit rien, elle montre ce que la pastille du menu a déjà lu
//     (planspiel1215/host/innenW3Lesen1222.js#postfach) ;
//   · messung : les règles que ce navigateur a déjà mesurées (zwillingZustand/zustand.js) ; pas mesurée → « nicht gelesen », jamais 0 ;
//   · speicher : de petits réglages de l'appareil, nommés un par un : jamais une session, jamais une copie de données.
//   · les droits des profils, au départ : l'app les a lus à son démarrage ;
//  Tout le reste, le moteur le lit lui-même au serveur. Preuve d'égalité : scripts/planspiel-direkt-1223/arbeiter-gleich.mjs.
// ============================================================
import { rechteRoh, setRechteKatalog, setRechteZeilen } from '../../../lib/rechteSpeicher.js'
import { messungJetzt, messungLeihen } from '../../zwillingZustand/zustand.js'

export const ABFRAGEN = Object.freeze(['chat-abt-buero'])
/** Un nom, ou une famille (« x:* ») : les cas mis de côté (« Später »), le dernier rôle, les clés retenues, les envois en attente. */
export const SPEICHER = Object.freeze(['josan:smart:aufschuebe', 'josan:letzteRolle', 'v2:schalter_gemerkt', 'josan:v2:baustelle-sicht-1222', 'material:rueckgaben:*', 'josan:arbeitsunfall:warten:*'])
const passt = (k) => SPEICHER.some((n) => (n.endsWith('*') ? k.startsWith(n.slice(0, -1)) : k === n))
export function speicherVon(s) { const aus = {}; try { for (let i = 0; i < s.length; i++) { const k = s.key(i); if (passt(k)) aus[k] = s.getItem(k) } } catch { /* gesperrt */ } return aus }

/** Les droits des profils, tels que l'app les a déjà lus (lib/rechteSpeicher.js), pour le départ du Worker seulement ; ensuite il les relit à chaque sonnette.
 *  null : pas encore lus, ou seulement ceux d'un rôle (session « Mitarbeiter ») : il les lit lui-même. */
export function rechteLeihen(roh = rechteRoh()) { const z = roh && roh.zeilen; return Array.isArray(z) && new Set(z.map((x) => x && x.rolle)).size > 1 ? { zeilen: z.map((x) => ({ rolle: x.rolle, permission: x.permission })), katalog: roh.katalog || null } : null }
/** K7 (23.12.2026) : `ganz`, la table que cette page a lue en entier au serveur et qui vaut encore (lib/rechte.js#rechteLeihgabe, clé zwilling:rechte_geliehen_1223) ;
 *  elle porte `vomServer`, et le Worker ne la demande pas une seconde fois. Sinon le prêt d'avant : il s'en sert, puis relit au serveur. */
export const rechteFuerMotor = (ganz) => (ganz ? { zeilen: ganz.zeilen, katalog: ganz.katalog, vomServer: true } : rechteLeihen())
/** Côté Worker : vrai si les droits sont là. */
export function rechteGeliehen(r) { if (!r) return false; setRechteKatalog(r.katalog); return setRechteZeilen(r.zeilen) }

/** Côté hôte : → la valeur à prêter, ou null si rien n'a changé depuis le dernier appel. */
export function leiheNeu({ client, speicher }) {
  let vorher = null, mess = null
  return () => {
    const q = ABFRAGEN.flatMap((k) => client.getQueryCache().findAll({ queryKey: [k] }).filter((x) => x.state.data !== undefined)), sp = speicherVon(speicher()), messung = messungJetzt()
    const t = JSON.stringify([q.map((x) => [x.queryKey, x.state.dataUpdatedAt]), sp]); if (t === vorher && messung === mess) return null
    vorher = t; mess = messung; return { abfragen: q.map((x) => [x.queryKey, x.state.data, x.state.dataUpdatedAt]), messung, speicher: sp }
  }
}
/** Côté Worker. Un réglage retiré sur l'appareil l'est ici aussi. */
export function leihen(l, { client, speicher }) {
  if (!l) return; for (const [k, w, um] of l.abfragen || []) client.setQueryData(k, w, { updatedAt: um })
  messungLeihen(l.messung)
  for (const k of Object.keys(speicherVon(speicher))) if (!(k in (l.speicher || {}))) speicher.removeItem(k)
  for (const [k, v] of Object.entries(l.speicher || {})) speicher.setItem(k, v)
}
