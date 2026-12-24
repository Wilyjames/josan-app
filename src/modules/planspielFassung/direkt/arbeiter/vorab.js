// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT : LE MOTEUR HORS DU FIL DE L'ÉCRAN (Z1, 24.12.2026) — ⑦ les lectures d'avance partent AVANT le code du moteur.
//  Mesuré (appareil vide, 60 ms par demande) : le Worker chargeait et évaluait d'abord ses 5,5 Mo de code, deux secondes, et la première demande ne partait qu'ensuite.
//  Ici, un petit morceau à part (scripts/lib/worker-ohne-netz.mjs#VORAB) : la même liste, les mêmes portes (clés, droits), le même magasin de réponses (klient.js#VORRAT) ;
//  motor.js le trouve plein ou en route. Rien de l'app n'est importé, sauf des feuilles sans réseau : la garde vorab-1224.test.js le tient.
//  Sans l'adresse du serveur dans le message « start » (`netz`), rien ne part ici et motor.js demande lui-même, comme avant.
// ============================================================
import { schalterLeserSetzen, schalterAn } from '../../../../lib/schalterKarte.js'
import { akteurLeserSetzen } from '../../../../lib/akteurKarte.js'
import { setRechteZeilen, setRechteKatalog } from '../../../../lib/rechteSpeicher.js'
import { berlin } from '../kontext.js'
import { lesesicht, leseAkteur } from '../lesesicht.js'
import { AUS_SCHALTER } from './vorrat.js'
import { nurOffene, nurMitRecht } from './vorratTor.js'
import { RUFE } from './vorrat.gen.js'
import { mitAusweis, nurLesen, vorratBereit, VORRAT } from './klient.js'
import { jeton } from './zugang.js'

/** Nur für die Rollen, bei denen die Liste aufgenommen wurde: eine andere fragt, was sie braucht, der Reihe nach wie bisher. */
export const VORAB_ROLLEN = Object.freeze(['chefin', 'master'])
/** Die Rechte-Tabelle und ihr Katalog : geliehen vom Server der Seite, dann fragt sie hier niemand noch einmal. */
export const ohneRechte = (rufe) => rufe.filter(([, pfad]) => !/^\/rest\/v1\/(role_permissions|rechte_katalog)\?/.test(pfad))
/** Was dieser Rolle im Voraus geholt wird ; `ganz` : die Seite hat die ganze Rechte-Tabelle eben vom Server. */
export const vorabRufe = (profil, ganz) => (VORAB_ROLLEN.includes(lesesicht(profil)) ? nurMitRecht(nurOffene(ganz ? ohneRechte(RUFE) : RUFE, schalterAn), VORAB_ROLLEN.includes(profil)) : [])
export function vorabHolen(V, { profil, ganz, schicken }) {
  const rufe = vorabRufe(profil, ganz); if (!rufe.length) return false
  V.vorholen({ rufe, heute: berlin(Date.now()).tag, profil: lesesicht(profil), schicken }).catch((e) => console.warn('[planspiel-fassung] Worker: Vorab-Lesen', e)); return true
}
/** Vor dem Code des Motors. true : unterwegs, motor.js fragt nicht noch einmal. */
export async function vorabStarten({ profil, karte, akteur, rechte = null, netz = null, gelesen = null, sitzung = null }) {
  if (!netz || !netz.url || !netz.key || !karte || !Object.keys(karte).length || karte[AUS_SCHALTER] === 'an') return false
  schalterLeserSetzen(() => karte); akteurLeserSetzen(() => leseAkteur(akteur, profil))
  const voll = (l) => Array.isArray(l) && l.length > 0, ganz = !!(rechte && rechte.vomServer && voll(rechte.zeilen) && voll(rechte.katalog)); if (ganz) { setRechteKatalog(rechte.katalog); setRechteZeilen(rechte.zeilen) }
  const ausweis = await jeton(); if (!ausweis) return false
  const V = vorratBereit(); if (gelesen && gelesen.konto && sitzung && sitzung.user && sitzung.user.id === gelesen.konto) V.leihen(gelesen)   // was die Seite kennt, wird schon hier nur auf Änderung gefragt ; nie für ein anderes Konto
  VORRAT.an = () => true; const hole = nurLesen(V.fetch), basis = String(netz.url).replace(/\/rest\/v1\/?$/, '')
  return vorabHolen(V, { profil, ganz, schicken: (pfad, init) => { const m = mitAusweis(init); return hole(basis + pfad, { ...m, headers: { ...m.headers, apikey: netz.key, authorization: `Bearer ${ausweis}` } }) } })
}
