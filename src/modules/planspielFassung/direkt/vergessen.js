// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT : ce que l'app garde pour la session est oublié avant une relecture (C2-VITESSE-SERVEUR, 23.12.2026).
//
//  Les écrans d'aujourd'hui gardent certains résultats : les coûts par Baustelle toute la SESSION (wirtschaftLesen1222.js), les prix
//  5 minutes (preise.js), les Belege 1 minute (ville-uploads/lesen.js), Verwaltung, Fuhrpark et Material 30 secondes (queryClient). Pour un
//  écran ouvert et refermé, c'est bien. En direct, une facture changée resterait invisible jusqu'au rechargement, sous une heure de
//  lecture fraîche. Un passage les oublie donc d'abord : lus une fois par passage, jamais d'un passage à l'autre.
//  Seule exception : un passage partiel où rien n'a changé que de quoi ces résultats ne dépendent pas (NEUTRAL).
// ============================================================
/** Des changements fréquents dont ni un coût, ni un prix, ni un Beleg, ni un stock ne dépend. En cas de doute : pas dans cette liste. */
export const NEUTRAL = Object.freeze(['uhr', 'app_state#state:msgs', 'app_state#state:notifv2', 'app_state#state:notifstatus', 'app_state#state:hinweise', 'role_permissions'])
const LADER = Object.freeze({
  wirtschaft: () => import('../../planspiel1215/host/wirtschaftLesen1222.js').then((m) => m._wirtschaftVergessen()),
  preise: () => import('../../planspiel1215/host/plan1222/wirtschaft/preise.js').then((m) => m._preiseVergessen()),
  belege: () => import('../../planspiel1215/host/plan1222/ville-uploads/lesen.js').then((m) => m.belegeVergessen()),
  // périmé seulement : aucun écran ouvert n'est relu à cause de nous
  abfragen: () => import('../../../data/queryClient.js').then((m) => Promise.all(['statistik', 'verwaltung', 'fuhrpark', 'material'].map((k) => m.queryClient.invalidateQueries({ queryKey: [k], refetchType: 'none' })))),
})
/** Les réglages gardés en mémoire (Fristen 10 min, objectifs par profil 5 min, niveaux des Abläufe et plafonds toute la session). Le moteur a SA mémoire : sans cela il recalculait avec l'ancien délai (JUMEAU-2, 25.12.). */
export const EINSTELLUNG = /^(zwilling_(frist|soll|regler_soll|profilziel_soll|schwelle_zahl|stufe5|autonomie|selbststaendigkeit|ablauf_stufe|schutz_regler)|netz_motor_(stufen|einstellungen)|netz_signal_schwellen|app_config)$/
const einstellungenNeu = () => Promise.all([
  import('../../zwillingRegler/leitstand/fristenWirken.js').then((m) => (m.fristenStand() ? m.fristenNeuLesen() : null)),   // jamais lues : le premier qui les demande les lit, comme avant
  import('../../zwillingRegler/eineSeite/sollZiele.js').then((m) => m.profilSollNeu()),
  Promise.all([import('../../../lib/vernetzung/leser.js'), import('../../../lib/vernetzung/leserRpc.js')]).then(([l]) => Promise.all([l.ketteAn() && l.ablaufStufen() ? l.ablaufStufenLaden() : null, l.schutzReglerAn() ? l.schutzReglerLaden() : null])),
])
/** `geaendert` : les tables changées d'un passage partiel, null pour un passage complet. → les noms oubliés ; un module absent n'arrête rien. */
export async function sitzungVergessen(geaendert = null, lader = LADER, einstellungen = einstellungenNeu) {
  if (geaendert && geaendert.every((y) => NEUTRAL.includes(y))) return []
  if (geaendert && geaendert.some((y) => EINSTELLUNG.test(y))) await Promise.resolve().then(einstellungen).catch(() => { /* les valeurs gardées restent */ })
  const aus = await Promise.all(Object.entries(lader).map(([n, f]) => Promise.resolve().then(f).then(() => n, () => null))); return aus.filter(Boolean)
}
