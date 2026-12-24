// ============================================================
//  24.12.2026 · T2 — DEUX GESTES JUGÉS « AVANT / APRÈS » (pas un événement du moteur : rechnen.js#nachherRechnen), avec la même ligne.
//   · « Jour copié », dans le bandeau « Wirkung dieser Änderung » (qui porte « Rückgängig ») : elle ne parle que si la copie laisse des heures
//     ouvertes, et propose alors ce qui les comble ; « Übernehmen » ouvre la feuille de l'app.
//   · « Schichttausch genehmigen » (Anträge) : la place de l'aperçu d'hier (`mehr`, gardé sous « Ansehen »). L'échange n'est pas encore au plan :
//     pas d'« Übernehmen », la solution se lit sous « Ansehen ».
//  Pas lu : l'écran d'hier.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../i18n.js";
import { imLeerlauf } from "../../lib/imLeerlauf.js";
import { besterPlanSicht, gesteAus, namenAus, fahrzeugeAus } from "../einsatzsteuerung/besterPlan/sicht.js";
import { FolgenZeile, rechteJetzt, geldVon } from "./FolgenVorGeste.jsx";
import { ohneAbwesenheitSchritt } from "./kette.js";

const keinEintrag = (x) => !/^Im Wochenplan eintragen/.test(String((x && x.text) || ""));
/** Le calcul après l'affichage, une fois par empreinte. → { e } : undefined (en route) | null (pas lu, ou pas le droit) | { sicht, r, stand, titelVon } */
function useNachher(schluessel, laden, R) {
  const [erg, setErg] = useState({ k: null, e: null }), lauf = useRef(0);
  useEffect(() => {
    if (schluessel == null || !R.lesen) return undefined;
    const nr = ++lauf.current; let lebt = true;
    const halt = imLeerlauf(async () => {
      let e = null;
      try { e = await laden(await geldVon(R.profil)); } catch (x) { console.warn("[folgen] nicht gerechnet", x); }
      if (lebt && nr === lauf.current) setErg({ k: schluessel, e: e || null });
    }, 1500);
    return () => { lebt = false; if (typeof halt === "function") halt(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schluessel, R]);
  const e = !R.lesen || schluessel == null ? null : erg.k === schluessel ? erg.e : undefined;
  const plan = useMemo(() => (e && e.r && e.sicht.art === "folgen" && e.sicht.loesung.da ? besterPlanSicht(e.r, { name: namenAus(e.stand), fahrzeug: fahrzeugeAus(e.stand), titelVon: e.titelVon || ((o) => o.titel) }) : null), [e]);
  // « Im Wochenplan eintragen » : le moteur le dit quand il ne connaît personne à remplacer ; c'est le pas lui-même, déjà nommé au-dessus (et la feuille le fait) — pas une deuxième tâche
  return { e, plan: useMemo(() => (plan ? { ...plan, klaeren: (plan.klaeren || []).filter(keinEintrag), fehlt: (plan.fehlt || []).filter(keinEintrag) } : null), [plan]) };
}

export default function FolgenKopie({ stand, zellen, rechnen = null, rechte = null, uebergeben = null, toast = () => {} }) {
  const R = useMemo(() => rechte || rechteJetzt(), [rechte]), [auf, setAuf] = useState(false);
  const { e, plan } = useNachher(stand, async (geld) => (rechnen || (await import("./rechnen.js")).kopieRechnen)({ woche: String(stand.tag), alt: stand.altWoche, neu: stand.neuWoche, zellen }, { geld }), R);
  const g = useMemo(() => { try { return plan && plan.art === "besser" ? gesteAus(e.r, plan, { ruf: `folgen-${Date.now()}` }) : null; } catch { return null; } }, [e, plan]);
  if (!e || e.sicht.art !== "folgen") return null;
  const nehmen = async () => {
    try { if (!(await (uebergeben || (await import("./rechnen.js")).folgenUebergeben)({ ...ohneAbwesenheitSchritt(g), titel: `${tt("Kopierter Tag")}: ${plan.titel}`.slice(0, 120) }))) toast(tt("Übernehmen ist hier gerade nicht möglich. Der Plan bleibt, wie er ist."), "err"); }
    catch (x) { toast(x && x.message ? x.message : String(x), "err"); }
  };
  return <FolgenZeile sicht={e.sicht} plan={plan} geste="tag_kopiert" auf={auf} onAuf={() => setAuf(!auf)} onNehmen={R.nehmen && g ? nehmen : null} />;
}

export function FolgenTausch({ antrag, mehr = null, rechnen = null, rechte = null }) {
  const R = useMemo(() => rechte || rechteJetzt(), [rechte]), [auf, setAuf] = useState(false);
  const a = antrag || {}, k = JSON.stringify([a.id, a.schichtRef, a.name, a.mitarbeiterId, a.zielMitarbeiterId]);
  const { e, plan } = useNachher(k, async (geld) => (rechnen || (await import("./rechnen.js")).tauschRechnen)(a, { geld }), R);
  if (e === undefined) return <FolgenZeile sicht={{ art: "rechnet" }} geste="tausch" mehr={mehr} />;
  if (!e) return mehr;
  // calme : la phrase au-dessus de l'aperçu d'hier (il dit qui inscrit l'échange, ce qu'elle ne dit pas)
  return <FolgenZeile sicht={e.sicht} plan={plan} geste="tausch" fall="Wenn genehmigt" auf={auf} onAuf={() => setAuf(!auf)} mehr={mehr} />;
}
