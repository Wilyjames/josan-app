// S6-PLANEN — le juge du brouillon, chargé À LA DEMANDE (clé AN, au clic) : le moteur du Planspiel n'entre pas dans le démarrage du Wochenplan.
// Lecture : l'état que le Wochenplan a déjà déposé (v2/anschluss/appStand.js) et, une fois par 5 minutes au plus, véhicules, logements et
// permis par la porte de l'app (lib/v2Zufuhr.js). Rien n'est écrit. Une lecture qui tombe reste « nicht gelesen ».
// `ersatz` : { weeks, sd, verf, antraege, qualis } déjà lus par l'écran qui demande (Josan, quand aucun Wochenplan n'a été ouvert) ; le plan déposé passe devant.
export async function richterHolen({ matrix = null, jetzt = Math.floor(Date.now() / 60000), ersatz = null } = {}) {
  const zusatz = import("../../../lib/v2Zufuhr.js").then((Z) => Z.v2ZusatzLaden({ an: () => true })).catch(() => null);   // ces sources restent « nicht gelesen »
  const [R, A] = await Promise.all([import("./richter.js"), import("../../v2/anschluss/appStand.js"), zusatz]), W = await import("../../../lib/verfuegbarkeit/wirksam1226.js");
  return R.richterBauen({ stand: A.appStand() || (ersatz ? W.standWirksam({ ...ersatz, ...(A.appStandTeil() || {}) }) : null), matrix, jetzt });
}
