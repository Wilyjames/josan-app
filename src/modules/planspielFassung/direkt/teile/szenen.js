// Les 16 Szenarien de l'app, recalculés sur la semaine en cours (dans la maquette : calcul fait à la main ; aucun script ne le livrait).
// Environ 2 s en tout : une scène à la fois, l'écran respire entre deux.
export const teil = {
  name: 'szenen', braucht: ['EIN'], liefert: ['SZERG'], tabellen: [],
  async rechne(K) {
    const SZ = await import('../../../planspiel1215/host/plan1222/simkern/szenarien.js')
    // une scène qui casse le dit elle-même ; les autres restent
    const eine = (id) => { try { return { r: SZ.szenarioRechnen(id, K.EIN) } } catch (e) { return { r: { id, titel: SZ.SZENARIEN[id], gelesen: false, grund: 'Nicht gerechnet: ' + String((e && e.message) || e).slice(0, 120), schritte: [] } } } }
    const ids = Object.keys(SZ.SZENARIEN), alle = await K.inScheiben(ids, eine)
    return { SZERG: Object.fromEntries(ids.map((id, i) => [id, alle[i]])) }
  },
}
