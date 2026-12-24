// PLANSPIEL-FASSUNG, DIRECT · Fall 26 : « Neuer Auftrag » (C2-UEBUNG O1, 23.12.2026, clé planspiel:neuer_auftrag_1223, livrée AUS).
// L'app met ce fait en tête chez la Projektleitung et le Fuhrpark (« Neuer Auftrag — Baustelle vorbereiten ») ; la ville n'en faisait pas un cas.
// PUR. Le fait ne porte pas de nom, seulement l'empreinte du projet : le nom vient de la maison « Projekte », ou il est dit « nicht gelesen ».
import { eintrag, linkHaus, L, mz } from './hilfe.js'
import { schalterAn } from '../../../../lib/schalterKarte.js'
import { kurzHash } from '../../../zwillingZustand/kurzHash.js'
import { projektKette } from '../../../zwillingZustand/objektSchluessel1213.js'
import { ereignisDef } from '../../../v2/propagation/ereignisse.js'

export const AUFTRAG_SCHALTER = 'planspiel:neuer_auftrag_1223'
const TUT = { einsatzleiter: 'Baustelle im Wochenplan anlegen und besetzen', material: 'Material für den Start planen', unterkunft: 'Prüfen, ob das Team ein Bett braucht', fuhrpark: 'Fahrzeug für den Start bereitstellen', fahrgemeinschaft: 'Fahrt zum Start planen', qm: 'Einweisung vorbereiten', lnb: 'Leistungsnachweis vorbereiten' }
/** L'empreinte que l'app émet pour ce projet (zwillingZustand/n3Emittenten1213.js#projektEreignis, la même formule). */
const spur = (o) => { const id = String(o.id).slice('projekt:'.length); return kurzHash(projektKette(id) || `projekt|${id}`) }

export function neuerAuftrag({ K, FW, H }) {
  if (schalterAn(AUFTRAG_SCHALTER) !== true) return null
  const l = H.nachFrist(FW.fakten('neuer_auftrag')); if (!l.length) return null
  const { startF: start, ORTP } = FW, je = new Map(linkHaus(K, 'projekte').filter((o) => /^projekt:./.test(o.id)).map((o) => [spur(o).toLowerCase(), o]))
  const von = l.map((x) => je.get(String(x.id).split(':').pop().toLowerCase()) || null), da = von.filter(Boolean), eins = l.length === 1 ? von[0] : null
  // qui prépare : la règle de l'app (v2/propagation/ereignisse.js), le Fuhrpark (chaque chantier neuf a besoin d'un véhicule, que le fait le nomme ou non), et ceux que le fait lui-même nomme
  const wer = [...new Set([...L((ereignisDef('anfrage') || {}).reagieren), 'fuhrpark', ...l.flatMap((x) => L(x.inhaber))])].filter((p) => p !== 'projektmanager' && TUT[p] && ORTP[p])
  return {
    id: 'neuer-auftrag', sorte: 'Neuer Auftrag', titel: eins ? `${eins.name}: neuer Auftrag, die Baustelle ist nicht vorbereitet` : l.length === 1 ? '1 neuer Auftrag ist nicht vorbereitet' : `${l.length} neue Aufträge sind nicht vorbereitet`,
    was: `Zuerst entscheidet die Projektleitung, ob ${l.length === 1 ? 'der Auftrag' : 'jeder Auftrag'} machbar ist. Danach bereiten ${wer.length ? 'die anderen Bereiche' : 'alle'} die Baustelle vor.`, ursache: `${mz(l.length, 'Projekt wurde', 'Projekte wurden')} neu angelegt.`,
    ort: 'projektmanager', objekt: da[0] ? da[0].id : null, objekte: da.map((o) => o.id), eintraege: l.map((x, i) => eintrag(von[i] ? von[i].name : 'Projekt nicht gelesen', [H.seitTag(x)], 'offen', von[i] ? von[i].id : null)), baustelle: null, person: null,
    stunden: null, stundenText: 'Noch keine Schicht geplant, darum keine Stunden.', frist: null, fristText: 'ohne Frist', zustaendig: 'projektmanager', seit: H.seitWann(l), zustand: 'offen', signal: 'Neuer Auftrag', ablauf: FW.ablaufMod('neue_baustelle', 1, null),
    folgen: [start('projektmanager', 'Entscheidet, ob der Auftrag machbar ist.', null, 'handelt'), ...wer.map((p) => start(ORTP[p], TUT[p], null, 'wartet'))], optionen: [], ohneOption: { text: 'Kein Vorschlag', gruende: ['Ob der Auftrag machbar ist, entscheidet die Projektleitung.'] },
    gesten: [{ name: 'Projekt öffnen', ziel: { view: 'projekte' } }], ereignisse: H.gemeldet(l[0]),
  }
}
