// ============================================================
//  M12 · lot 5 « emoji des composants communs » (05.12.2026) — clé client ui:emoji_gemeinsam_1205 (AUS à la pose).
//  Les emoji des composants COMMUNS : la loupe 🔍 (ListenFilter, ModulSuche, ModulNavigation, suche/FilterSuche),
//  « 🔗 Verbunden » (smart/VerbundenKnopf) et le badge 🚗 du QR à l'écran du sheet de protocole (le badge IMPRIMÉ
//  des étiquettes ne change pas : QrCode.jsx et druckeQrEtiketten ne sont pas touchés).
//  Clé AUS : l'emoji d'hier, au caractère près (même HTML statique, sur chaque écran qui monte ces composants).
//  Clé AN : l'icône au trait de la maison (LinienIcon). Aucune CSS commune touchée.
// ============================================================
import LinienIcon from "./LinienIcon.jsx";
import { schalterAn } from "../../lib/schalterKarte.js";

export const EMOJI_GEMEINSAM_SCHALTER = "ui:emoji_gemeinsam_1205";

/** La clé du lot 5 ; toute erreur = AUS. */
export function gemeinsamEmojiAn() { try { return schalterAn(EMOJI_GEMEINSAM_SCHALTER) === true; } catch { return false; } }

const NAME = { "🔍": "suche", "🔗": "link", "🚗": "auto" };

/** AUS : `e` (ou `e + " "` devant une étiquette, `vor`) ; AN : l'icône (et son espace). */
export function gemI(e, { vor = false, size = 14 } = {}) {
  if (!gemeinsamEmojiAn()) return vor ? e + " " : e;
  const ic = <LinienIcon name={NAME[e] || "punkt"} size={size} className="zeile-ic" />;
  return vor ? <>{ic}{" "}</> : ic;
}
