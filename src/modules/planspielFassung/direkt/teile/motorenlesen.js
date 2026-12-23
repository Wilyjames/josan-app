// La mémoire du Zwilling pour les moteurs 6, 8 et 9 : Vorschläge, réglages changés, cas résolus, heures par semaine, règle par Bereich.
// Les tables sont fermées à la session (42501) : une seule fonction serveur les compte (migration 20261223020000, lecture seule, sans personne).
// Sans elle, seules les heures par semaine se lisent encore (fonction existante) ; le reste est « nicht gelesen », jamais zéro.
const L = (x) => (Array.isArray(x) ? x : null)
export const teil = {
  name: 'motorenlesen', braucht: [], liefert: ['MOTLES'],
  tabellen: ['zwilling_auftraege', 'zwilling_regler_verlauf', 'zwilling_fakten', 'zwilling_kette_woche', 'zwilling_selbststaendigkeit'],
  async rechne(K) {
    const { data, error } = await K.sb.rpc('planspiel_motoren_lesen_1223')
    if (!error && data) return { MOTLES: { auftraege: L(data.auftraege), regler: L(data.regler), geloest: data.geloest || null, entscheidungen: data.entscheidungen ?? null, kette: L(data.kette), selbst: L(data.selbst), grund: null } }
    const k = await K.sb.rpc('zwilling_kette_woche_lesen')
    return { MOTLES: { auftraege: null, regler: null, geloest: null, entscheidungen: null, kette: k.error ? null : L((k.data || {}).zeilen), selbst: null, grund: String((error && (error.message || error.code)) || 'keine Antwort').slice(0, 160) } }
  },
}
