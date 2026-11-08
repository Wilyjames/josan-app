// 08.11.2026 · LAUF 4 · B2 — la classe des pastilles, donnée par la navigation
// qui les place (MaNav : « mx-bdg » / « mx-bdg g ») et lue par Pastille
// (maHeute/components/TabBadges.jsx). Sans fournisseur : null → « tab-badge »,
// l'ancienne barre ne change pas. Passer par un contexte garde le texte des
// pastilles dans App.jsx tel qu'il était (banc ma-cablage-barre-schicht).
import { createContext } from "react";

export const PastilleKlasseKontext = createContext(null);
