// ============================================================
//  24.12.2026 · LE MEILLEUR PLAN AVANT « PLAN SENDEN » — LE CALCUL, À CÔTÉ ET APRÈS L'AFFICHAGE.
//  Exactement l'appel de la page du Zwilling (planspielFassung/direkt/teile/eingang.js) : l'état que l'app a déjà lu,
//  complété par sa porte « Zusatz » (véhicules, lits, trajets), puis `vorschlagen` (optimum/zwillingModell.js, KOMB).
//  Aucun deuxième moteur : le même nombre aux deux endroits. Rien n'est écrit. Tout est chargé à la demande :
//  l'ouverture du Wochenplan ne porte pas ce code.
// ============================================================
export const WORKER_MAX_MS = 45000;
let fabrik = () => new Worker(new URL("./rechnen.worker.js", import.meta.url), { type: "module" });
/** Pour les essais : la fabrique du Worker ; null = pas de Worker. */
export function _workerFabrik(f) { const alt = fabrik; fabrik = f; return () => { fabrik = alt; }; }
/** La recherche dans un Worker → V, ou null (pas de Worker, entrée qui ne se copie pas, panne, délai) : l'appelant calcule dans la page. */
export async function imHintergrund(EIN, { maxMs = WORKER_MAX_MS } = {}) {
  let w = null, uhr = null;
  try {
    if (!fabrik || typeof Worker === "undefined") return null;
    const [SK, WT] = await Promise.all([import("../../../lib/schalterKarte.js"), import("../../v2/anschluss/werkzeugTor.js")]);
    return await new Promise((ja) => {
      try {
        w = fabrik(); w.onmessage = (e) => { const d = e.data || {}; if (d.nr === 1) ja(d.fehler || !d.wert ? null : d.wert); }; w.onerror = () => ja(null); w.onmessageerror = () => ja(null);
        uhr = setTimeout(() => ja(null), maxMs);
        w.postMessage({ nr: 1, EIN, karte: { ...SK.readFromKarte() }, werkzeuge: Object.keys(WT.v2Werkzeuge()) });
      } catch { ja(null); }
    });
  } catch { return null; } finally { clearTimeout(uhr); if (w) try { w.terminate(); } catch { /* déjà parti */ } }
}
/** @returns {{ V, stand } | null} null : l'état de l'app n'est pas là, la ligne se tait. */
export async function besterPlanRechnen({ jetzt = Date.now(), weeks = null } = {}) {
  const [AS, EI, OZ, TL, KG, ZF, MO] = await Promise.all([import("../../v2/anschluss/appStand.js"), import("../../planspiel1215/host/plan1222/simkern/eingang.js"),
    import("../../planspiel1215/host/plan1222/optimum/zwillingModell.js"), import("../../planspielFassung/direkt/faelle/tuevLuecke.js"),
    import("../../planspiel1215/lesen/ablaeufeKatalog1217.gen.json"), import("../../../lib/v2Zufuhr.js"), import("../../planspielFassung/direkt/teile/motoren.js")]);
  // 25.12.2026 (CSS-BUERO) : « Start » est la page d'accueil ; sans le Wochenplan ouvert, Smart disait « Nicht gelesen: Wochenplan ». On le fait lire par le chemin de la maison.
  if (!AS.appStand()) { try { await (await import("../../v2/anschluss/wocheSelbst1221.js")).wocheSelbstAnstossen({ sofort: true }); } catch (e) { console.warn("[bester-plan] Wochenplan nicht gelesen", e); } }
  try { await ZF.v2ZusatzLaden({ an: () => true, sofort: true }); } catch (e) { console.warn("[bester-plan] Zusatz nicht gelesen", e); }
  const da = AS.appStand(), stand = da && Array.isArray(weeks) ? { ...da, weeks } : da;   // `weeks` : le plan de la coque, quand le dépôt commun n'a pas pu être relu (comme zwillingNacht/rechnen.js)
  if (!stand || !Array.isArray(stand.weeks)) return null;
  const EIN = EI.eingangAusApp({ stand: TL.mitTuevLuecke(stand, jetzt), katalog: KG.default || KG, jetzt });
  let V = await imHintergrund(EIN);                // hors du fil de l'écran : le téléphone ne se fige pas
  if (!V) { await new Promise((ok) => setTimeout(ok, 0)); V = OZ.vorschlagen(EIN); }   // pas de Worker : dans la page, comme le Zwilling
  return { V, stand, titelVon: MO.optionsTitel };
}
/** Dépose le choix pour la feuille « Übernehmen » de l'app et l'ouvre (le chemin des « Entscheidungen »). false : rien n'est déposé. */
export async function besterPlanUebergeben(geste) {
  const A = await import("../../zwillingNeu/entscheidung/anschluss.js");
  return A.uebergeben(geste);
}
