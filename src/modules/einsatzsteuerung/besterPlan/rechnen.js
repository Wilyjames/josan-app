// ============================================================
//  24.12.2026 · LE MEILLEUR PLAN AVANT « PLAN SENDEN » — LE CALCUL, À CÔTÉ ET APRÈS L'AFFICHAGE.
//  Exactement l'appel de la page du Zwilling (planspielFassung/direkt/teile/eingang.js) : l'état que l'app a déjà lu,
//  complété par sa porte « Zusatz » (véhicules, lits, trajets), puis `vorschlagen` (optimum/zwillingModell.js, KOMB).
//  Aucun deuxième moteur : le même nombre aux deux endroits. Rien n'est écrit. Tout est chargé à la demande :
//  l'ouverture du Wochenplan ne porte pas ce code.
// ============================================================
/** @returns {{ V, stand } | null} null : l'état de l'app n'est pas là, la ligne se tait. */
export async function besterPlanRechnen({ jetzt = Date.now() } = {}) {
  const [AS, EI, OZ, TL, KG, ZF, MO] = await Promise.all([import("../../v2/anschluss/appStand.js"), import("../../planspiel1215/host/plan1222/simkern/eingang.js"),
    import("../../planspiel1215/host/plan1222/optimum/zwillingModell.js"), import("../../planspielFassung/direkt/faelle/tuevLuecke.js"),
    import("../../planspiel1215/lesen/ablaeufeKatalog1217.gen.json"), import("../../../lib/v2Zufuhr.js"), import("../../planspielFassung/direkt/teile/motoren.js")]);
  try { await ZF.v2ZusatzLaden({ an: () => true, sofort: true }); } catch (e) { console.warn("[bester-plan] Zusatz nicht gelesen", e); }
  const stand = AS.appStand();
  if (!stand || !Array.isArray(stand.weeks)) return null;
  await new Promise((ok) => setTimeout(ok, 0));   // l'écran respire avant la recherche
  const V = OZ.vorschlagen(EI.eingangAusApp({ stand: TL.mitTuevLuecke(stand, jetzt), katalog: KG.default || KG, jetzt }));
  return { V, stand, titelVon: MO.optionsTitel };
}
/** Dépose le choix pour la feuille « Übernehmen » de l'app et l'ouvre (le chemin des « Entscheidungen »). false : rien n'est déposé. */
export async function besterPlanUebergeben(geste) {
  const A = await import("../../zwillingNeu/entscheidung/anschluss.js");
  return A.uebergeben(geste);
}
