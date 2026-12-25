// Les réglages de l'app et leur valeur d'aujourd'hui (script d'origine : ausfuhr/f/e1.js). RKAT : le catalogue ; RQ : ses lectures.
// Une lecture tombée reste « nicht gelesen » dans le catalogue ; rien n'est inventé, rien n'est écrit.
// Les valeurs des réglages sont relues ICI, même si `Q` les porte déjà : quand quelqu'un change une Frist, seuls ces petits Teile
// repassent (une demi-seconde), pas toute la lecture du Planspiel, et la valeur montrée n'est jamais celle d'avant.
export const FRISCH = ['soll', 'regler', 'selbst', 'autonomie', 'katalog', 'modelle', 'netzVerlauf']

export const teil = {
  name: 'einst_katalog', braucht: ['Q'], liefert: ['RKAT', 'RQ'],
  // d'après les fonctions de la base (scripts/planspiel-direkt-1223/gleich-einstellen.mjs), sans les tables que chaque contrôle de droit traverse
  tabellen: ['app_config', 'role_permissions', 'rechte_je_konto', 'zwilling_soll', 'zwilling_soll_verlauf', 'zwilling_regler_soll', 'zwilling_regler_verlauf', 'zwilling_frist', 'zwilling_profilziel_soll', 'zwilling_profil_traeger', 'zwilling_vertretung', 'zwilling_vertretung_recht',
    'zwilling_selbststaendigkeit', 'zwilling_autonomie', 'zwilling_autonomie_messung', 'zwilling_ablauf_stufe', 'zwilling_stufe5', 'zwilling_stufe5_anpassung', 'zwilling_schwelle_zahl', 'zwilling_schutz_regler', 'zwilling_katalog', 'zwilling_katalog_verlauf', 'zwilling_anker',
    'netz_motor_einstellungen', 'netz_motor_stufen', 'netz_motor_aktionen', 'netz_motor_vorgaenge', 'netz_steuerung_versionen', 'netz_eskalation_ketten', 'netz_signal_schwellen', 'netz_schutz_klassen', 'tagesbericht_ablaeufe'],
  async rechne(K) {
    const G = await import('../../../planspiel1215/host/plan1222/regler/index.js')
    const RQ = await G.reglerLesen({ betriebswerte: true, profil: K.profil, heute: K.heute, quellen: { ...K.Q, ...Object.fromEntries(FRISCH.map((n) => [n, null])) } })
    return { RQ, RKAT: G.reglerKatalog({ quellen: RQ, profil: K.profil }) }
  },
}
