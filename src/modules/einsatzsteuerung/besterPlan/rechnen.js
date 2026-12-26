// ============================================================
//  24.12.2026 · LE MEILLEUR PLAN AVANT « PLAN SENDEN » — LE CALCUL, À CÔTÉ ET APRÈS L'AFFICHAGE.
//  Exactement l'appel de la page du Zwilling (planspielFassung/direkt/teile/eingang.js) : l'état que l'app a déjà lu,
//  complété par sa porte « Zusatz » (véhicules, lits, trajets), puis `vorschlagen` (optimum/zwillingModell.js, KOMB).
//  Aucun deuxième moteur : le même nombre aux deux endroits. Rien n'est écrit. Tout est chargé à la demande :
//  l'ouverture du Wochenplan ne porte pas ce code.
// ============================================================
import { leitstandAn } from "../../planspielFassung/direkt/leitstandSchalter.js";
import { planAbJetzt } from "./abJetzt1226.js"; import { planNachAnfahrt } from "./anfahrt1226.js";
export const WORKER_MAX_MS = 45000;
let fabrik = () => new Worker(new URL("./rechnen.worker.js", import.meta.url), { type: "module" });
/** Pour les essais : la fabrique du Worker ; null = pas de Worker. */
export function _workerFabrik(f) { const alt = fabrik; fabrik = f; return () => { fabrik = alt; }; }
/** La recherche dans un Worker → V, ou null (pas de Worker, entrée qui ne se copie pas, panne, délai) : l'appelant calcule dans la page. */
export async function imHintergrund(EIN, { maxMs = WORKER_MAX_MS, montag = null, zuLang = null } = {}) {
  let w = null, uhr = null;
  try {
    if (!fabrik || typeof Worker === "undefined") return null;
    const [SK, WT] = await Promise.all([import("../../../lib/schalterKarte.js"), import("../../v2/anschluss/werkzeugTor.js")]);
    return await new Promise((ja) => {
      try {
        w = fabrik(); w.onmessage = (e) => { const d = e.data || {}; if (d.nr === 1) ja(d.fehler || !d.wert ? null : d.wert); }; w.onerror = () => ja(null); w.onmessageerror = () => ja(null);
        uhr = setTimeout(() => { if (zuLang) zuLang(); ja(null); }, maxMs);
        w.postMessage({ nr: 1, EIN, ...(montag ? { montag } : {}), karte: { ...SK.readFromKarte() }, werkzeuge: Object.keys(WT.v2Werkzeuge()) });
      } catch { ja(null); }
    });
  } catch { return null; } finally { clearTimeout(uhr); if (w) try { w.terminate(); } catch { /* déjà parti */ } }
}
/** `montag` (JJJJ-MM-TT) : eine kommende Woche ; ohne : die laufende, wie immer. @returns {{ V, stand } | null} null : l'état de l'app n'est pas là, la ligne se tait. */
export async function besterPlanRechnen({ jetzt = Date.now(), weeks = null, montag = null } = {}) {
  const [WS, EI, OZ, TL, KG, ZF, MO, NW] = await Promise.all([import("../../v2/anschluss/wocheSelbst1221.js"), import("../../planspiel1215/host/plan1222/simkern/eingang.js"),
    import("../../planspiel1215/host/plan1222/optimum/zwillingModell.js"), import("../../planspielFassung/direkt/faelle/tuevLuecke.js"),
    import("../../planspiel1215/lesen/ablaeufeKatalog1217.gen.json"), import("../../../lib/v2Zufuhr.js"), import("../../planspielFassung/direkt/teile/motoren.js"), import("./nachweise1226.js")]);
  // « Start » est la page d'accueil : sans le Wochenplan ouvert, standMitWoche le fait lire (CSS-BUERO et Z1, 25.12.2026).
  try { await ZF.v2ZusatzLaden({ an: () => true, sofort: true }); } catch (e) { console.warn("[bester-plan] Zusatz nicht gelesen", e); }
  const da = await WS.standMitWoche(), stand = da && Array.isArray(weeks) ? { ...da, weeks } : da;   // `weeks` : le plan de la coque, quand le dépôt commun n'a pas pu être relu (comme zwillingNacht/rechnen.js)
  if (!stand) return null;
  const PL = await import("../../planspielFassung/direkt/kosten/preiseLesen.js"), preise = await PL.preiseLesen(stand.weeks), wege = leitstandAn() ? PL.wegeLesen(stand.weeks, { preise }) : null;
  const EIN = EI.eingangAusApp({ stand: TL.mitTuevLuecke(await NW.nachweiseFuerPlan(stand, { jetzt, ...(montag ? { montag } : {}) }), jetzt), katalog: KG.default || KG, jetzt, preise });
  let lang = false, V = await (montag ? imHintergrund(EIN, { montag, zuLang: () => { lang = true; } }) : imHintergrund(EIN));   // hors du fil de l'écran : le téléphone ne se fige pas
  if (lang) return null;   // eine kommende Woche, die nebenan zu lange braucht : die Karte schweigt, der Bildschirm friert nicht ein
  if (!V) { await new Promise((ok) => setTimeout(ok, 0)); V = montag ? OZ.vorschlagenFuer(EIN, montag) : OZ.vorschlagen(EIN); }   // pas de Worker : dans la page, comme le Zwilling
  if (leitstandAn()) V = planNachAnfahrt(V, await wege, montag ? { um: Math.floor(jetzt / 60000) } : {});
  if (!montag && leitstandAn()) V = planAbJetzt(V);   // die laufende Woche : was niemand mehr erreicht, rettet nichts ; was vorbei ist, bleibt nicht « offen » (die Stadt zählt genauso)
  return { V, stand, titelVon: MO.optionsTitel, ...(montag ? { montag } : {}) };
}
/** Dépose le choix pour la feuille « Übernehmen » de l'app et l'ouvre (le chemin des « Entscheidungen »). false : rien n'est déposé. */
export async function besterPlanUebergeben(geste) {
  const A = await import("../../zwillingNeu/entscheidung/anschluss.js");
  return A.uebergeben(geste);
}
