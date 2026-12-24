// ============================================================
//  JOSAN · NOCH ZWANZIG FRAGEN JE PROFIL, WIE MAN SPRICHT (S1-FRAGEN, 24.12.2026 ; clé josan:zwilling_eins_1223 : gesprochen.js la connaît). PUR.
//  Un bloc par métier, lu avant les listes de gesprochen.js. Les outils (B, P, Z, ZEIT …) viennent de là : une seule écriture des mots du temps.
//  Une question dont la donnée n'existe pas dans l'app va à koo-f7 : la réponse le dit, au lieu d'une réponse à côté.
// ============================================================
export const mehrFragen = ({ B, P, Z, ZEIT, LEUTE }) => [
  // Teamleiter
  P(`(?:kann|könnte|darf|soll) (.+?)${ZEIT} (?:arbeiten|kommen|einspringen|eingeplant werden)`, Z("plan-f17", "〔$1〕$2"), 1),
  P(`ist (.+?)${ZEIT}(?: schon| noch| wieder)? (?:auf (?:der|einer) baustelle|auf (?:der )?arbeit|im dienst|eingeteilt)${ZEIT}`, Z("plan-f17", "〔$1〕$2$3"), 1),
  B(`(?:welche baustelle ist|was ist unsere)${ZEIT}(?: die| am)? größte(?:n)?(?: baustelle)?${ZEIT}`, Z("plan-f25", "$1$2")),
  B(`(?:welche baustelle|wo) (?:hat|braucht|haben wir|sind|arbeiten)${ZEIT}(?: die| am)? (?:meisten|wenigsten) ${LEUTE}${ZEIT}`, Z("plan-f25", "$1$2")),
  B(`wer (?:kommt|ist|fängt|startet)${ZEIT}(?: bald)? neu(?: bei uns| im team| ins team| dabei| dazu| an)*${ZEIT}`, Z("pers-f10", "$1$2")),
];
