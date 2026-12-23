// Les 16 Szenarien de l'app, recalculés sur la semaine en cours (dans la maquette : calcul fait à la main ; aucun script ne le livrait).
export const teil = {
  name: 'szenen', braucht: ['EIN'], liefert: ['SZERG'], tabellen: [],
  async rechne(K) {
    const SZ = await import('../../../planspiel1215/host/plan1222/simkern/szenarien.js'), SZERG = {}
    // une scène qui casse le dit elle-même ; les autres restent
    for (const id of Object.keys(SZ.SZENARIEN)) { try { SZERG[id] = { r: SZ.szenarioRechnen(id, K.EIN) } } catch (e) { SZERG[id] = { r: { id, titel: SZ.SZENARIEN[id], gelesen: false, grund: 'Nicht gerechnet: ' + String((e && e.message) || e).slice(0, 120), schritte: [] } } } }
    return { SZERG }
  },
}
