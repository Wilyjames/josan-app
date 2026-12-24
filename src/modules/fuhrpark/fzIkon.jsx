// ============================================================
//  M12 · audit Glocke, lot 3 (05.12.2026) — la clé fuhrpark:glocke_lot3_1205 (AUS à la pose) côté navigateur.
//  F4 : les emoji du module Fuhrpark deviennent les icônes au trait de la maison (LinienIcon), choisies par la table
//  commune secIkonName (gemeinsam/SecIkone.jsx), complétée ici des seuls signes qu'elle ne connaît pas.
//  Clé AUS : l'emoji d'hier, suivi de son espace, au caractère près (même HTML statique). Clé AN : l'icône.
// ============================================================
import LinienIcon from "../gemeinsam/LinienIcon.jsx";
import { secIkonName, secIkone } from "../gemeinsam/SecIkone.jsx";
import { schalterAn } from "../../lib/schalterKarte.js";
import { FUHRPARK_WARN_STUFEN } from "./logic.js";
import { tt } from "../../i18n.js"; import { wartetInSchlange, WARTET_TEXT } from "../../lib/ehrlicheRueckmeldung.js";

export const GLOCKE_LOT3_SCHALTER = "fuhrpark:glocke_lot3_1205";

/** La clé du lot 3 ; toute erreur = AUS. */
export function lot3An() { try { return schalterAn(GLOCKE_LOT3_SCHALTER) === true; } catch { return false; } }

const EIGEN = { "✎": "stift", "➡": "chevron", "⬇": "herunter", "＋": "plus", "➕": "plus", "🖨": "drucker", "👁": "auge", "↩": "zurueck" };

/** Le nom de l'icône au trait d'un emoji (« punkt » si la maison n'en a pas). */
export function fzIkonName(e) {
  const s = String(e == null ? "" : e).replace(/️/g, "");
  return EIGEN[s] || secIkonName(s) || "punkt";
}

/** Devant une étiquette : AUS `e + " "` ; AN l'icône et son espace. `allein` : bouton à icône seule (sans espace). */
export function fzI(e, { allein = false, size = 14 } = {}) {
  if (!lot3An()) return allein ? e : e + " ";
  const ic = <LinienIcon name={fzIkonName(e)} size={size} className="zeile-ic" />;
  return allein ? ic : <>{ic}{" "}</>;
}

/** Un texte qui était `e + " " + t` (une seule chaîne) : AUS la même chaîne ; AN l'icône puis le texte. */
export function fzT(e, t) { return lot3An() ? <>{fzI(e)}{t}</> : e + " " + t; }

/** Une chaîne qui ne peut porter d'icône (toast, titre) : AUS `e + " "` ; AN rien. */
export function fzS(e) { return lot3An() ? "" : e + " "; }

/** Le signe d'un en-tête `.sec-n` : AUS l'emoji ; AN l'icône d'en-tête de la maison (secIkone). */
export function fzSec(e) { return lot3An() ? secIkone(e) : e; }

/** F5 (lot 3) : la règle de la pastille ADAC de la LISTE (FuhrparkBereich, FahrzeugKarte), une seule source.
 *  `heute` : « AAAA-MM-JJ ». gültig → vert ; ≤ 30 jours (FUHRPARK_WARN_STUFEN[1], palier du serveur) → orange ; échu → rouge. */
export function adacStufe(f, heute) {
  const bis = f && f.adacBis ? String(f.adacBis).slice(0, 10) : "";
  const tage = bis ? Math.round((Date.parse(bis) - Date.parse(heute)) / 864e5) : null;
  const farbe = tage == null ? "gruen" : tage < 0 ? "rot" : tage <= FUHRPARK_WARN_STUFEN[1] ? "orange" : "gruen";
  return { bis, tage, farbe };
}

/** Un texte qui ne peut porter d'icône (<option>) et commence par un emoji : AUS tel quel ; AN sans son signe de tête. */
export function ohneEmoji(t) {
  if (!lot3An() || typeof t !== "string") return t;
  return t.replace(/^[\p{Extended_Pictographic}➕＋✎]️? /u, "");
}

/** Un texte traduit qui porte un signe au milieu (« AUTO ↔ MITARBEITER ») : AUS tel quel ; AN le signe devient l'icône. */
export function mitIkone(t, e) {
  if (!lot3An() || typeof t !== "string" || !t.includes(e)) return t;
  return t.split(e).flatMap((teil, i) => (i ? [<span key={i}>{fzI(e, { allein: true })}</span>, teil] : [teil]));
}

// ============================================================
//  M12 · lot 4 « emoji Fuhrpark » (05.12.2026) — clé fuhrpark:emoji_lot4_1205 (AUS à la pose), empilé sur le lot 3.
//  Les emoji que des bancs épinglaient au lot 3 : toasts « ✓ »/« ⚠ », 🗑 ✎ (Ereignis, Versicherung, Kfz-Kosten),
//  ⛔ (puce Sperre), ⚠ (bande fahrzeugWarnung), ★ (meilleur véhicule). Clé AUS : la chaîne / le texte d'hier,
//  au caractère près. Clé AN : l'icône au trait (LinienIcon). Indépendante de la clé du lot 3.
// ============================================================
export const EMOJI_LOT4_SCHALTER = "fuhrpark:emoji_lot4_1205";

/** La clé du lot 4 ; toute erreur = AUS. */
export function lot4An() { try { return schalterAn(EMOJI_LOT4_SCHALTER) === true; } catch { return false; } }

const EIGEN4 = { "✓": "check", "⚠": "alert", "🗑": "kreuz", "✎": "stift", "⛔": "schloss", "★": "stern" };
const name4 = (e) => EIGEN4[String(e == null ? "" : e).replace(/️/g, "")] || fzIkonName(e);

/** Devant une étiquette (lot 4) : AUS `e + " "` (ou `e` seul si `allein`) ; AN l'icône (et son espace). */
export function fz4I(e, { allein = false, size = 14 } = {}) {
  if (!lot4An()) return allein ? e : e + " ";
  const ic = <LinienIcon name={name4(e)} size={size} className="zeile-ic" />;
  return allein ? ic : <>{ic}{" "}</>;
}

/** Le message d'un toast qui était `"e " + t` : AUS la même chaîne, au caractère près ; AN l'icône puis le texte
 *  (le toast commun d'App.jsx rend tel quel ce qui n'est pas une chaîne : `toastText`). */
//  24.12 (Z3) : « ✓ … gespeichert » seulement si c'est au serveur. Le geste est encore dans la file du téléphone : on le dit, rien d'autre
//  (« der Mitarbeiter wurde benachrichtigt » serait faux aussi). `nurHier` : un message qui n'écrit rien (un PDF).
export function fz4Toast(e, t, { nurHier = false } = {}) {
  if (e === "✓" && !nurHier && wartetInSchlange("state:fuhrpark")) return fz4Toast("⚠", tt(WARTET_TEXT));
  if (!lot4An()) return e + " " + t;
  return <><LinienIcon name={name4(e)} size={14} className="zeile-ic" />{" "}{t}</>;
}
