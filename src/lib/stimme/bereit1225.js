// 25.12.2026 (Chef, 17:02 : « Normalement je ne devrais pas avoir besoin de télécharger quelque chose. Il doit déjà être prêt. ») — josan:stimme_bereit_1225.
// "an" : Hören und Stimme von Wily kommen nach dem Öffnen der App von selbst auf das Gerät (bereitHalten1225.js) ; kein Knopf, kein Prozent. Wer vorher spricht,
// spricht sofort, der Ton wartet. Sonst : alles wie bisher.
import { schalterAn } from "../schalterKarte.js";
export const BEREIT_SCHALTER = "josan:stimme_bereit_1225";
export const bereitAn = () => { try { return schalterAn(BEREIT_SCHALTER) === true; } catch { return false; } };
