// Les coûts du moteur, en direct (script d'origine : bauer/welt-bauen.py, km, tarif, vertrag, huellen). Livre KOSTENWELT ; le Bauer `kern` y change
// seulement les identifiants. Le calcul est dans ../kosten/kostenWelt.js. Lecture seule. Une lecture tombée est nommée dans `fehlt`, son montant reste null.
import * as W from '../kosten/kostenWelt.js'
import { magasin } from '../schluessel.js'
import { torLaden } from './woche.js'
import { merkVon } from '../hilfe/innenLauf.js'

const SCHLUESSEL = ['app:stammdaten', 'plan:*', 'state:antraege', 'state:durchfuehrung', 'state:monatsabschluss', 'state:conf', 'state:conf2', 'state:wa', 'state:fuhrpark', 'state:unterkunft_entscheidung_regeln', 'state:distanzmatrix', 'state:nachtraege', 'state:kundenkataloge', 'state:statistik_entscheidungen', 'state:statistik_wirtschaftregeln', 'state:unterkunft_entscheidungen', 'state:projekte', 'state:fuelreq', 'state:rechnreg', 'state:rechnungzuordnung', 'state:verwaltung', 'state:material', 'state:finanzen', 'state:erloeszuordnung', 'state:statistik', 'state:tankbelegzuordnung', 'state:unterkunft', 'state:unterkunft_zuordnungen', 'state:unterkunft_vertraege', 'state:unterkunft_zahlungen', 'state:ist', 'state:fuelwk', 'state:personalakte']
export const teil = {
  name: 'kosten', behaelt: true, braucht: [], gern: ['Q'], liefert: ['KOSTENWELT'],   // `quellen` pose la Durchführung et la porte des confirmations (lib/woche.js) : calculés avant lui, les coûts sont faux
  tabellen: [...magasin(SCHLUESSEL), 'app_config', 'mitarbeiter', 'kraftstoff_kv_eintraege', 'fuhrpark_kv_eintraege', 'fahrzeuge', 'planung_kv_eintraege', 'unterkunft_kv_eintraege', 'unterkunft_entscheidungen', 'unterkunft_kandidaten',
    'statistik_kv_eintraege', 'rechnung_kv_eintraege', 'rest_kv_eintraege', 'kraftstoff_wochen', 'ist_zeiten', 'lohnkosten_kv_perioden', 'bestaetigung_kv_eintraege', 'schicht_bestaetigungen', 'plan_wochen', 'schichten', 'schicht_zeilen'],
  // les clés qu'il lit vraiment, relevées sur le monde inventé (gleich.mjs) et dans le code : une autre clé tombée ne le touche pas.
  // `state:lohnkosten` (somme par Baustelle) manque ici exprès : la garde de la paie (rechte.test.js) ne l'admet pas encore partout ; à décider par ses propriétaires
  // les Zusagen (`state:conf`, `state:conf2`, `state:wa`) : les heures d'un chantier, donc sa part de Kraftstoff et d'Umlage, comptent d'après elles
  schluessel: SCHLUESSEL,
  async rechne(K) {
    // la porte des Zusagen, partagée par le passage : sans elle le montant changeait selon que `quellen` était passé avant ou après ; non lue → erreur.
    // Une app qui n'a encore aucun plan n'a pas de Zusagen : ce n'est pas une panne
    try { await torLaden(K) } catch (e) { const P = await import('../../../../data/repositories/planung.js'); if ((await P.planungRepository.listWeeks()) != null || P.kvPanneFuer('plan:index')) throw e }
    const [{ schluesselLesen, oder }, E, UR, UE, TG, ES, ER, BA, FR, KL, PL, WG, WL, SG] = await Promise.all([
      import('../../../statistik/baustellenKosten1222.js'), import('../../../unterkunft/entscheidung.js'), import('../../../unterkunft/repository.js'), import('../../../unterkunft/erfahrung.js'), import('../../../unterkunft/tankgeld.js'),
      import('../../../einsatzsteuerung/logic.js'), import('../../../einsatzsteuerung/repository.js'), import('../../../../lib/baustellen-adresse.js'), import('../../../kraftstoff/fuelreqRein.js'), import('../../../kraftstoff/logic.js'),
      import('../../../projekte/logic.js'), import('../../../planspiel1215/host/wirtschaftGeld1222.js'), import('../../../planspiel1215/host/wirtschaftLesen1222.js'), import('../../../projekte/sollLvGruppen1212.js')])
    const sicht = WG.betraegeSicht(K.profil).darf === true, kv = (k, leer) => oder(() => schluesselLesen(k, leer))
    const [regeln, sd, fp, tank, uk, matrix, projekte, kataloge, wirt] = await Promise.all([oder(() => UR.unterkunftEntscheidungRegelnRepository.lesen()), kv('app:stammdaten', null), kv('state:fuhrpark', {}), kv('state:fuelreq', {}),
      kv(UR.UNTERKUNFT_ENTSCHEIDUNG_KEY, {}), kv(ER.DISTANZ_KEY, {}), kv(PL.PROJEKTE_KEY, []), kv(PL.KATALOG_KEY, {}), K.einmal(`wirtschaft:${sicht}`, () => oder(async () => WL.wirtschaftLesen({ heute: K.heute, gleich: (await merkVon(K)).gleich, kosten: sicht })))])
    const S = sd || {}, einst = (fp && fp.einstellungen) || {}, adressen = S.baustellenAdr || {}, eintraege = (matrix && matrix.eintraege) || null
    const satz = await oder(async () => (await import('../../../standardwerte/repository.js')).standardLaden())
    const gelesen = regeln ? E.regelMitKraftstoff(regeln, { verbrauchL100: Number(einst.verbrauchAuto) > 0 ? einst.verbrauchAuto : S.verbrauch, preisEurL: S.preis }) : null, R = satz ? (await import('../../../standardwerte/katalog.js')).fahrtMitStandard(gelesen, satz) : gelesen
    const anfragen = tank ? FR.leitstandAus(FR.norm(tank)).anfragen : null, entscheidungen = uk ? liste(uk.entscheidungen) : null
    const orte = [...new Set([...Object.keys(adressen), ...liste(projekte).flatMap((p) => liste(p && p.baustellen))].map((x) => String(x).trim()).filter(Boolean))]
    const km = W.kmAusAnfragen(anfragen), tarif = W.tarifAus(R, { toleranzGelesen: !!tank }), vertrag = W.vertraegeAus(projekte, wirt && wirt.bild, { kataloge, lvVon: (p) => { try { return SG.sollLvGruppen(p) } catch { return null } } })
    // les lieux que l'app a déjà placés sur la carte (geo:, route:) : une route mesurée compte comme la matrice ; une simple estimation n'entre pas dans le calcul
    // une Baustelle qui n'est que dans le Wochenplan a aussi sa distance mesurée, sous l'adresse écrite dans le plan (25.12.2026, épreuve des moteurs : la ville disait « ohne Entfernung »)
    const ziele = await oder(async () => (await import('../../../planspiel1215/host/innenWege1223.js')).zieleAus(((K.Q || {}).leitstand || {}).weeks, adressen, orte))
    const gemessen = kmMatrixVon(S, orte, km, eintraege, W, ES, BA, ziele), auf = await oder(async () => { const G = await import('../../../planspiel1215/host/innenWege1223.js'), karte = await G.karteLesen(); return karte && ziele ? G.wegeAufKarte({ personen: S.mitarbeiter, orte: [...ziele.keys()], ziele, karte }) : null })
    const da = new Set([...km, ...gemessen].map(([p, b]) => JSON.stringify([p, b.toLowerCase()]))), kmMatrix = [...gemessen, ...liste(auf).filter((x) => x.art === 'karte' && !da.has(JSON.stringify([x.id, x.ort.toLowerCase()]))).map((x) => [x.id, x.ort, x.km])]
    // aucune semaine rendue : la lecture de l'index dit si elle est tombée (elle lève) ou s'il n'y a encore rien
    const ohnePlan = !!(wirt && wirt.bild && wirt.bild.quellen && wirt.bild.quellen.Wochenplan === false)
    const plan = ohnePlan && await oder(async () => { const P = await import('../../../../data/repositories/planung.js'), tags = await P.planungRepository.listWeeks(); return tags == null && !P.kvPanneFuer('plan:index') ? 'leer' : null }) || ''
    const welt = {
      sicht: true, kmLuecken: W.kmLuecken({ gelesen: tank && sd && matrix, personen: S.mitarbeiter, orte: [...new Set([...orte, ...liste(S.baustellen).map((b) => String((b && typeof b === 'object' ? b.name || b.id : b) || '').trim()).filter(Boolean)])], adresse: (o) => BA.baustellenAdresse(adressen, o) }), km, kmMatrix, tarif, vertrag, huellen: W.huellenAus(vertrag),
      nacht: entscheidungen ? orte.map((ort) => { const u = UE.bekannteUnterkuenfte({ entscheidungen, baustelle: ort, baustellenAdr: adressen }).find((x) => x.preisProNacht != null); return u ? [ort, u.preisProNacht, UE.NAEHE_TEXT[u.naehe] || '', u.preisVom || null] : null }).filter(Boolean) : [],
      vergleich: { fahrt: W.vergleichFahrt(anfragen, { genehmigt: KL.istGenehmigt, ortVon: TG.tankBaustelle }), nacht: W.vergleichNacht(entscheidungen) },
      fehlt: [...[[tank, 'Tankanfragen'], [sd, 'Stammdaten'], [fp, 'Fuhrpark'], [matrix, 'Gemessene Strecken'], [auf, 'Entfernungen aus der Karte'], [uk, 'Entscheidungen zur Unterkunft'], [projekte, 'Projekte'], [wirt, 'Kosten der Projekte']].filter(([x]) => x == null).map(([, w]) => `${w}: nicht gelesen`), ...W.wirtschaftFehlt(wirt && wirt.bild, { sicht, plan }), ...tarif.fehlt],
    }
    // C2-EINSTELLEN W8 : prix standard d'une nuit et d'un véhicule, à part (jamais mêlés à `nacht`, les prix payés) ; clé éteinte : rien de plus
    return { KOSTENWELT: !sicht ? W.ohneBetraege(welt) : satz ? { ...welt, standard: { nacht: satz.nacht.wert, fahrzeug: satz.fahrzeug.wert } } : welt }
  },
}
const liste = (x) => (Array.isArray(x) ? x : [])
/** La matrice du Wochenplan, là où aucune Tankanfrage n'existe. */
function kmMatrixVon(S, orte, km, eintraege, W, ES, BA, ziele) {
  if (!eintraege) return []
  const adressen = S.baustellenAdr || {}, klein = new Set(orte.map((o) => o.toLowerCase())), alle = [...orte, ...[...(ziele ? ziele.keys() : [])].filter((o) => !klein.has(String(o).toLowerCase()))]
  const messen = (von, ort) => { for (const nach of [BA.baustellenAdresse(adressen, ort), ...liste(ziele && ziele.get(String(ort).trim().toLowerCase())), ort]) { const d = nach ? ES.planungsDistanz(eintraege, { art: ES.MATRIX_ART.MA_BAU, von, nach }) : null; if (d && d.rankfaehig) return d } return null }
  return W.kmAusMatrix({ personen: S.mitarbeiter, orte: alle, km, messen })
}
