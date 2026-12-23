// Script d'origine : ausfuhr/f/m6.js (deuxième partie). Ce que l'autopilote a fait et ses réglages (AUTO), et ses trois modules (AM, AT, AA).
// Chaque lecture peut tomber seule : elle vaut alors null dans AUTO, « nicht gelesen ». Direction seulement, comme dans l'app.
export const teil = {
  name: 'autopilot', braucht: ['Q'], liefert: ['AM', 'AT', 'AA', 'AUTO'],
  tabellen: ['zwilling_selbststaendigkeit', 'zwilling_autonomie', 'zwilling_autonomie_stufen', 'zwilling_katalog', 'zwilling_regler_soll', 'zwilling_regler_verlauf', 'zwilling_fakten', 'netz_motor_aktionen', 'netz_motor_vorgaenge', 'autopilot_planung_spur', 'autopilot_terrain_1214_journal', 'komm_autopilot_1214_spur', 'tagesbericht_weitergaben', 'event_log'],
  async rechne(K) {
    const [AL, AM, AT, AA] = await Promise.all([import('../../../planspiel1215/host/plan1222/ville-autopilot/lesen.js'), import('../../../planspiel1215/host/plan1222/ville-autopilot/modell.js'),
      import('../../../planspiel1215/host/plan1222/ville-autopilot/treppe.js'), import('../../../planspiel1215/host/plan1222/ville-autopilot/aufstieg.js')])
    return { AM, AT, AA, AUTO: await AL.autopilotLesen({ profil: K.profil, schon: K.Q }) }
  },
}
