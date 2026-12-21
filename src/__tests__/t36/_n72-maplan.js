// M8.planung · nuit 21.11.2026 · lot n°72 (la réponse GARDÉE en file n'est pas annoncée en échec) — LES 2 ENDROITS DE
// MaPlan.jsx : l'import de `antwortFehlerMeldung` et le `catch` du geste `antworte` (le toast).
// Comme P18 / J1 / H1115 / NOMS-1 / ZED1118 : E1 ramène ces endroits, et SEULEMENT eux, à leur forme d'avant, puis juge le
// reste octet pour octet contre la fixture de la base — maplan-e1.json n'est PAS régénérée. Chacun doit se trouver exactement 1 fois.
export const N72_MAPLAN_TEXT = [
  { neu: " import { antwortFehlerMeldung } from \"../bestaetigung/kollisionGehalten.js\";",
    alt: "", anzahl: 1 },
  { neu: "catch(err){toast(...antwortFehlerMeldung(err,week,e2,status));return false;}   /* n°72 (21.11) : réponse GARDÉE en file (Kollision veraltet) → la phrase d attente, pas un échec ; toute autre erreur : toast(err.message,\"err\") comme avant */",
    alt: "catch(err){toast(err.message,\"err\");return false;}", anzahl: 1 },
];
