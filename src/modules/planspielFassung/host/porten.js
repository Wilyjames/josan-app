// PLANSPIEL-FASSUNG · HÔTE — les pièces réelles de l'hôte (Host.jsx) et de la lecture d'avance (vorlesen.js) ; les bancs donnent les leurs.
import { lesesicht } from '../direkt/lesesicht.js'
import { supabase } from '../../../supabase.js'
import { gelesenLeihen } from '../../../lib/nurNeues1224.js'
import { DROLE_LABEL } from '../../../lib/roles.js'
import { rechtOderListe1219 } from '../../../lib/rollenRecht1219.js'
import { alleTeile } from '../direkt/lauf.js'
import { kontextNeu } from '../direkt/kontext.js'
import { leseFehlerListe, aufLeseFehler } from '../../../lib/leseFehler.js'
import { zwillingEchtzeit } from '../../zwillingZustand/echtzeit.js'
import { readFromKarte, schalterAn } from '../../../data/backendFlag.js'
import { queryClient } from '../../../data/queryClient.js'
import { verlaufAkteur } from '../../../lib/verlauf.js'
import { rechteLeihgabe } from '../../../lib/rechte.js'
import { antriebNeu } from './antrieb.js'
import { antriebImArbeiter } from './arbeiter.js'
import { leiheNeu, rechteFuerMotor } from './leihe.js'
import { lebtNeu } from './lebt.js'
import { horchen } from './horchen.js'
import { sitzungVergessen } from './buehne.js'
import { halterNeu } from './halten.js'
import { letzteMitVorab } from './vorab.js'

/** Le moteur attend quelques minutes quand on passe à un autre onglet (halten.js) ; une déconnexion ou un autre compte l'arrête et oublie sa lecture. */
const HALTER = halterNeu()
let wache = false
const wachen = () => { if (wache) return; wache = true; let wer; supabase.auth.onAuthStateChange((_e, s) => { const n = (s && s.user && s.user.id) || null; if (wer !== undefined && n !== wer) { HALTER.weg(); sitzungVergessen() } wer = n }) }

export const PORTEN = {
  // le moteur tourne dans un Worker ; `hier` : le même, sur le fil de l'écran, si le navigateur n'en veut pas
  antrieb: (o, profil) => antriebImArbeiter(o, {
    profil, karte: readFromKarte, akteur: verlaufAkteur, leihe: leiheNeu({ client: queryClient, speicher: () => window.localStorage }), rechte: () => rechteFuerMotor(schalterAn('zwilling:rechte_geliehen_1223') ? rechteLeihgabe() : null), gelesen: gelesenLeihen, huelle: window.Capacitor && window.Capacitor.getPlatform ? window.Capacitor.getPlatform() : null,
    netz: () => ({ url: supabase.rest.url, key: supabase.supabaseKey }),
    sitzung: async () => { const { data } = await supabase.auth.getSession(); return data ? data.session : null },
    aufSitzung: (f) => { const { data } = supabase.auth.onAuthStateChange((_e, s) => f(s)); return () => data.subscription.unsubscribe() },
    hier: () => antriebNeu({ ...o, teile: alleTeile, kontext: (alt) => kontextNeu({ sb: supabase, profil: lesesicht(profil), wer: profil, alt }), leseFehler: { liste: leseFehlerListe, auf: aufLeseFehler }, lebt: lebtNeu(supabase) }),
  }),
  horcher: (o) => horchen({ ...o, speicher: window.storage, zwilling: (f) => zwillingEchtzeit(f, { an: () => true }) }),
  wer: () => { try { return window.storage.kontoId() || null } catch { return null } },
  // le droit de la session, pas le profil regardé dans la page ; le serveur juge de toute façon chaque geste
  mensch: (profil) => ({ name: DROLE_LABEL[profil] || '', darf: rechtOderListe1219('sonder.zwilling_selbst_einstellen', profil, ['chefin']) === true }),
  letzte: (wer, profil) => letzteMitVorab({ sb: supabase, wer, profil }),
  halten: (o) => { wachen(); return HALTER.nehmen(o) },
  mitlesen: (o) => HALTER.mitlesen(o),
  wartet: () => HALTER.wartet() || HALTER.laeuft(),   // ein Motor ist schon da
  lebt: lebtNeu(supabase),
  ruhe: () => schalterAn('planspiel:app_ruht_1223'),
}
