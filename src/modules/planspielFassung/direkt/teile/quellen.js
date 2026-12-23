// Les sources du Planspiel de l'app, lues une fois : Q, ST, I, IQ (script d'origine : ausfuhr/s1.js), et QSTAND : ce qui n'est pas lu, avec son motif.
//
// LECTURE SEULE. Deux lectures de l'app écrivent au passage (zwilling_fakten), et une page en direct qui écrit dans une table qu'elle écoute
// se réveille elle-même sans fin. Ici, sans ces deux gestes :
//  · leitstandLesen sans le préavis (zwilling_vorwarnung_melden) : `vorwarnungMelden: null`, comme le fait déjà Josan (assistent/wissen) ;
//  · « Mein Zwilling » par sa lecture pure (zwilling_mein_zwilling_profil_lesen), sans le miroir d'avant (…_spiegeln) : la file telle que l'app l'a laissée.
import { torLaden } from './woche.js'
const LEITSTAND = ['plan_wochen', 'plan_bloecke', 'schichten', 'schicht_zeilen', 'schicht_bestaetigungen', 'zuweisungen', 'ist_zeiten', 'zeitbefunde', 'plan_praesenz', 'ausgangsdokumente', 'wochenplan_versand', 'push_subscriptions', 'ln_mail_einstellungen', 'client_fehler_zaehler']
const ZWILLING = ['zwilling_fakten', 'zwilling_frist', 'zwilling_soll', 'zwilling_regler_soll', 'zwilling_schutz_regler', 'zwilling_selbststaendigkeit', 'zwilling_autonomie', 'zwilling_autonomie_messung', 'zwilling_katalog', 'zwilling_katalog_verlauf', 'zwilling_kette_woche', 'zwilling_messung_geste', 'zwilling_profil_traeger', 'zwilling_szenario', 'zwilling_vertretung', 'zwilling_vertretung_recht']
const NETZ = ['tagesbericht_ablaeufe', 'tagesbericht_auftraege', 'tagesbericht_auftrag_empfang', 'tagesbericht_draht_entscheidungen', 'tagesbericht_fenster', 'tagesbericht_funktionen', 'tagesbericht_funktion_abteilungen', 'tagesbericht_netz_vorschlaege', 'tagesbericht_signale', 'tagesbericht_tage', 'tagesbericht_zuordnungen', 'tagesbericht_absagen', 'n3_ereignis_start', 'netz_eskalation_ketten', 'netz_eskalation_versionen', 'netz_profil_verteilung_versionen', 'netz_motor_stufen', 'netz_motor_einstellungen', 'netz_motor_vorgaenge', 'netz_steuerung_versionen', 'netz_signal_schwellen']
const SCHLUESSEL = ['app:stammdaten', 'plan:*', 'state:conf', 'state:conf2', 'state:ln', 'state:ist', 'state:durchfuehrung', 'state:anwesen', 'state:monatsabschluss', 'state:koordination', 'state:ketten', 'state:nachtraege', 'state:projekte', 'state:rechnreg', 'state:rechnungzuordnung', 'state:sonstige_antraege'].map((k) => 'app_state#' + k)

/** La table des lecteurs de l'app, sans ses deux gestes d'écriture. */
export async function leserOhneSchreiben(K) {
  const [{ LESER }, { haltendeLeser, QUELLE_NAME, quellenHaltenAn, quellenStand }, { warumNull }, { leitstandLesen, leitstandPorten }, { leitstandVorziehen }, { meinZwillingProfilLesen }, { schlangeSchirmeAn }, { tagesberichtRepository }, { vorabGesperrt, bueroSitzung }] = await Promise.all([
    import('../../../planspiel1215/host/quellen.js'), import('../../../planspiel1215/host/plan1222/quellen/halten.js'), import('../../../planspiel1215/host/plan1222/quellen/warum.js'), import('../../../zwillingRegler/leitstand/laden.js'), import('../../../planspiel1215/host/schnell1222.js'),
    import('../../../zwillingRegler/q2/meinZwillingProfil.js'), import('../../../zwillingRegler/q2/useSchlange.js'), import('../../../tagesbericht/repository.js'), import('../../../zwillingRegler/freigabe1216.js')])
  const meinRein = { meinZwillingLesen: () => tagesberichtRepository.meinZwillingLesen(), async meinZwillingProfilLesen() { const { data, error } = await K.sb.rpc('zwilling_mein_zwilling_profil_lesen', {}); return error ? { fehler: String(error.message || 'nicht gelesen'), code: error.code || '' } : data } }
  const eigene = haltendeLeser({
    leitstand: ({ profil, heute }) => leitstandLesen(heute, { profil, vorziehen: leitstandVorziehen, porten: { ...leitstandPorten(), vorwarnungMelden: null } }),
    meinZwilling: () => (vorabGesperrt('tagesbericht_mein_zwilling_lesen', {}, bueroSitzung) || !schlangeSchirmeAn() ? meinRein.meinZwillingLesen() : meinZwillingProfilLesen(meinRein)),
  }, warumNull)
  return { leser: { ...LESER, ...eigene }, warumNull, QUELLE_NAME, quellenHaltenAn, quellenStand }
}

export const teil = {
  name: 'quellen', braucht: [], liefert: ['Q', 'ST', 'I', 'IQ', 'QSTAND'],
  tabellen: [...LEITSTAND, ...ZWILLING, ...NETZ, ...SCHLUESSEL],
  async rechne(K) {
    const [{ quellenLesen }, I, w] = await Promise.all([import('../../../planspiel1215/host/quellen.js'), import('../../../planspiel1215/host/innen.js'), leserOhneSchreiben(K)])
    // la porte de confirmation d'abord en place : sans elle « bestätigt » se calcule faux ; elle tombe, le reste se lit quand même
    const [Q, tor] = await Promise.all([quellenLesen({ profil: K.profil, heute: K.heute, leser: w.leser }), torLaden(K).then(() => null, (e) => e)])
    // « Durchgeführt » se compte dans toute l'app par un état que seul l'écran de la Durchführung pose : sans lui, une maison dirait 0 au lieu de 3 (K9)
    const durch = Q.leitstand && Q.leitstand.wahr && Q.leitstand.wahr.durch
    if (durch) (await import('../../../../lib/woche.js')).setDurchfuehrung(durch)
    const ST = await I.innenStammdatenLesen()
    const IQ = I.innenQuellen(Q, { stammdatenMitarbeiter: ST.mitarbeiter || null, baustellenNamen: ST.carnet || null })
    // ce qui manque, ou ne tient que par sa dernière valeur : dit avec son motif et, s'il y en a une, l'heure de cette valeur
    const gut = ['gelesen', 'leer'], stand = w.quellenHaltenAn() ? new Map(w.quellenStand().map((s) => [s.quelle, s])) : new Map()
    const QSTAND = Object.keys(w.leser).map((n) => {
      const s = stand.get(n); if (s) return gut.includes(s.zustand) ? null : { quelle: n, name: s.name, zustand: s.zustand, grund: s.grund, gelesenAm: s.gelesenAm || null, ...(s.teile ? { teile: s.teile } : {}) }
      if (Q[n] != null) return null
      const m = w.warumNull(n, K.profil); return { quelle: n, name: w.QUELLE_NAME[n] || 'Weitere Daten', zustand: m ? m.zustand : 'nicht_gelesen', grund: m ? m.grund : 'fehler', gelesenAm: null }
    }).filter(Boolean)
    if (!durch && !QSTAND.some((x) => x.quelle === 'leitstand')) QSTAND.push({ quelle: 'durchfuehrung', name: 'Durchführung', zustand: 'nicht_gelesen', grund: 'fehler', gelesenAm: null })
    if (tor) QSTAND.push({ quelle: 'bestaetigung', name: 'Bestätigungen der Schichten', zustand: 'nicht_gelesen', grund: 'fehler', gelesenAm: null })
    return { Q, ST, I, IQ, QSTAND }
  },
}
