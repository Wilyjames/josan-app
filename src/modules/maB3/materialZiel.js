// ============================================================
//  11.11.2026 · M1.ba-01 (Vidéo V-14, MAJEUR, aussi en prod) — Material : ouvrir une carte depuis l'APERÇU (Baustelle,
//  « bei mir », feuilles) affichait « Dieser QR-Code wurde ersetzt — bitte das neue Etikett verwenden » et n'ouvrait
//  rien, pour tout article qui porte une Kennung (matQrKennung). La porte (MaterialMaBereich → matDeepZiel) lit
//  `openId` comme un QR scanné : l'id nu y vaut un QR sans Kennung, donc « ersetzt ». Un tap dans l'app n'est pas un
//  scan : il ouvre avec le QR EN VIGUEUR de l'article (« id~KENNUNG », la forme de matLinkTeile). Le contrôle
//  « ersetzt » reste entier pour les vrais scans (MaterialScan) et les liens `?mat=`. Pur.
// ============================================================
import { matQrKennung } from "../material/logic.js";

/** L'`openId` d'un tap sur un article de l'aperçu : son QR en vigueur, ou l'id nu s'il n'a pas de Kennung. */
export function artOeffnenId(id, artikel) {
  const k = artikel ? matQrKennung(artikel) : "";
  return id && k ? `${id}~${k}` : id;
}
