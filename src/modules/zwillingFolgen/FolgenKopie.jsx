// ============================================================
//  24.12.2026 · T2 — DEUX GESTES JUGÉS « AVANT / APRÈS » (pas un événement du moteur : rechnen.js#nachherRechnen), avec la même ligne.
//   · « Jour copié », dans le bandeau « Wirkung dieser Änderung » (qui porte « Rückgängig ») : elle ne parle que si la copie laisse des heures
//     ouvertes, et propose alors ce qui les comble ; « Übernehmen » ouvre la feuille de l'app.
//   · « Schichttausch genehmigen » (Anträge) : la place de l'aperçu d'hier (`mehr`). « Übernehmen » met la solution directement à la place
//     de la personne qui rend sa Schicht (tauschGeste) ; l'Antrag reste à décider.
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

/** « Übernehmen » d'un Tausch : l'échange n'est pas au plan, la place porte encore la personne qui veut la rendre. La solution y entre donc À SA PLACE (`faelltAus`), sans passer par le collègue
 *  qui ne peut pas. Seulement quand la solution tient dans cette Schicht-là ; ailleurs, elle se lit. L'Antrag n'est pas touché : c'est à la personne qui décide. */
export function tauschGeste(e, plan, antrag, ruf) {
  const ref = (antrag && antrag.schichtRef) || {}, id = `${ref.weekTag}|${ref.block}|${ref.tag}`, tag = String((e && e.datum) || "");
  if (!plan || plan.art !== "besser" || !tag) return null;
  const g = gesteAus(e.r, plan, { ruf }); if (!g || !g.schichten.length || g.schichten.some((x) => x.id !== id)) return null;
  return { ...ohneAbwesenheitSchritt(g), titel: `${tt("Ersatz")}: ${plan.titel}`.slice(0, 120), faelltAus: [{ name: antrag.name, id: antrag.mitarbeiterId || "", von: tag, bis: tag }] };
}
export function FolgenTausch({ antrag, mehr = null, rechnen = null, rechte = null, uebergeben = null, toast = () => {} }) {
  const R = useMemo(() => rechte || rechteJetzt(), [rechte]), [auf, setAuf] = useState(false);
  const a = antrag || {}, k = JSON.stringify([a.id, a.schichtRef, a.name, a.mitarbeiterId, a.zielMitarbeiterId]);
  const { e, plan } = useNachher(k, async (geld) => (rechnen || (await import("./rechnen.js")).tauschRechnen)(a, { geld }), R);
  const g = useMemo(() => { try { return e && plan ? tauschGeste(e, plan, a, `folgen-${Date.now()}`) : null; } catch { return null; } }, [e, plan]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (e === undefined) return <FolgenZeile sicht={{ art: "rechnet" }} geste="tausch" mehr={mehr} />;
  if (!e) return mehr;
  const nehmen = async () => {
    try { if (!(await (uebergeben || (await import("./rechnen.js")).folgenUebergeben)(g))) toast(tt("Übernehmen ist hier gerade nicht möglich. Der Plan bleibt, wie er ist."), "err"); }
    catch (x) { toast(x && x.message ? x.message : String(x), "err"); }
  };
  const mitWeg = plan && R.nehmen && g ? { ...plan, klaeren: [...plan.klaeren, { text: `„Übernehmen“ trägt den Ersatz direkt für ${a.name} ein. Der Antrag bleibt offen: bitte danach ablehnen.` }] } : plan;
  // une seule voix : dès que cette ligne parle, l'aperçu d'hier se retire (il reste quand rien n'est lu)
  return <FolgenZeile sicht={e.sicht} plan={mitWeg} geste="tausch" fall="Wenn genehmigt" auf={auf} onAuf={() => setAuf(!auf)} onNehmen={R.nehmen && g ? nehmen : null} />;
}
